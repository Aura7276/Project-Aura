begin;
create schema aura_care;
revoke all on schema aura_care from public,anon,authenticated;

-- Purpose notices are separate from legal documents. No legal terms or policy dates are seeded.
create table aura_care.notice(
 purpose text check(purpose in ('marketing','creator_ai','brand_ai','privacy','terms','cookies','acceptable_use','subscriptions')),
 version text, body text not null check(length(trim(body))>0), effective timestamptz not null, primary key(purpose,version),unique(purpose,effective)
);
insert into aura_care.notice values
 ('marketing','1','Receive occasional product news by email. Security and service messages stay on.',now()),
 ('creator_ai','1','Send your brief, recent conversation and enabled personalization to the configured AI provider when you ask for a draft. Turn off to continue writing manually.',now()),
 ('brand_ai','1','Send your prompt and selected Brand context to the configured AI provider when you ask for help. Turn off to continue writing manually.',now());
create table aura_care.choice(
 seq bigint generated always as identity primary key, actor uuid not null references auth.users,
 purpose text not null, version text not null, enabled boolean not null, at timestamptz not null default clock_timestamp(),
 foreign key(purpose,version) references aura_care.notice
);
create index choice_lookup on aura_care.choice(actor,purpose,seq desc);
create table aura_care.request(
 id uuid primary key default gen_random_uuid(),actor uuid not null references auth.users,
 workspace uuid references aura_identity.workspace, category text not null check(category in
 ('access','correction','erasure','portability','restriction','objection','grievance','deactivate','delete','close','account','verification','social','ai','campaign','billing','privacy','security','technical')),
 area text not null check(area in ('support','finance','security','privacy','verification','moderation')),
 title text not null check(length(trim(title)) between 3 and 100),
 status text not null default 'open' check(status in ('open','assigned','waiting','escalated','resolved')),
 priority text not null check(priority in ('normal','high','urgent')),
 revision int not null default 1,assigned uuid references auth.users,created_at timestamptz not null default clock_timestamp(),
 updated_at timestamptz not null default clock_timestamp(),due_at timestamptz, rating integer check(rating between 1 and 5)
);
create index care_inbox on aura_care.request(area,status,priority,updated_at);
create index care_user on aura_care.request(actor,updated_at desc);
create unique index care_closure on aura_care.request(actor,category,coalesce(workspace,actor)) where status<>'resolved' and category in ('delete','deactivate','close');
create table aura_care.message(
 seq bigint generated always as identity primary key,request uuid not null references aura_care.request,author uuid not null references auth.users,
 staff boolean not null, body text not null check(length(trim(body)) between 3 and 2000),at timestamptz not null default clock_timestamp()
);
create index care_history on aura_care.message(request,seq);
create table aura_care.event(
 seq bigint generated always as identity primary key,actor uuid not null references auth.users,action text not null,target text not null,at timestamptz not null default clock_timestamp()
);
-- Explicit extra duties for provisioned M28 security administrators. No automatic privacy access.
create table aura_care.duty(
 actor uuid references aura_identity.platform_admin(user_id) on delete cascade,environment text,
 area text check(area in ('privacy','governance')),until_at timestamptz not null,primary key(actor,environment,area)
);
create table aura_care.register(
 id uuid,version integer,environment text not null,kind text not null check(kind in
 ('processing','vendor','incident','risk','control','recovery','retention','hold','obligation','finding','policy')),
 title text not null check(length(trim(title)) between 3 and 100),responsible text not null check(length(trim(responsible)) between 2 and 100),
 classification text not null check(classification in ('Public','Internal','Confidential','Restricted')),
 state text not null check(state in ('planned','open','review','evidenced','closed')),
 detail text not null check(length(trim(detail)) between 3 and 2000),evidence text check(length(evidence)<=250),
 review_on date,actor uuid not null references auth.users,at timestamptz not null default clock_timestamp(),
 primary key(id,version),check(state not in ('closed','evidenced') or coalesce(length(trim(evidence)),0)>=3)
);
do $$ declare t text;begin
 foreach t in array array['notice','choice','request','message','event','duty','register'] loop
  execute format('alter table aura_care.%I enable row level security',t);
  if t not in ('request','duty') then execute format('create trigger immutable before update or delete on aura_care.%I for each row execute function aura_control.immutable()',t);end if;
 end loop;
end $$;
revoke all on all tables in schema aura_care from public,anon,authenticated;

create function aura_care.current_notice(p text) returns text language sql stable set search_path='' as $$
 select version from aura_care.notice where purpose=p and effective<=now() order by effective desc limit 1
$$;
create function aura_care.enabled(u uuid,p text) returns boolean language sql stable set search_path='' as $$
 select coalesce((select enabled from aura_care.choice where purpose=p and actor=u and version=aura_care.current_notice(p) order by seq desc limit 1),false)
$$;
create function public.aura_ai_permission(p_purpose text) returns boolean language sql stable security definer set search_path='' as $$
 select p_purpose in ('creator_ai','brand_ai') and aura_care.enabled(aura_identity.eligible(),p_purpose)
$$;

create function aura_care.permitted(u uuid,a text) returns boolean language sql stable set search_path='' as $$
 select case when a in ('privacy','governance') then aura_control.allowed(u,'security')
  and exists(select from aura_care.duty where actor=u and environment=aura_control.env() and area=a and until_at>clock_timestamp())
  else a in ('support','security','finance','verification','moderation') and aura_control.allowed(u,a) end
$$;
create function aura_care.thread(r aura_care.request) returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('id',r.id,'category',r.category,'status',r.status,'title',r.title,'revision',r.revision,'priority',r.priority,
  'created',r.created_at,'updated',r.updated_at,'due',r.due_at,'rating',r.rating,'area',r.area,
  'workspace',(select name from aura_identity.workspace where id=r.workspace and exists(select from aura_identity.membership where user_id=r.actor and workspace_id=r.workspace and active)),
  'messages',(select coalesce(jsonb_agg(jsonb_build_object('staff',staff,'body',body,'at',at) order by seq),'[]') from aura_care.message where request=r.id))
$$;

create function public.aura_privacy(p_action text default 'read',p_data jsonb default '{}') returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=aura_identity.eligible();p text:=p_data->>'purpose';v text:=p_data->>'version';w uuid:=nullif(p_data->>'workspace','')::uuid;
 t uuid:=nullif(p_data->>'id','')::uuid;cat text:=p_data->>'category';msg text:=trim(p_data->>'body');a text;r aura_care.request;
 info jsonb;history jsonb;kind_ text;current_ boolean;
begin
 if p_action='choice' then
  if v is distinct from aura_care.current_notice(p) or v is null or p_data->>'enabled' not in ('true','false') or
   (p not in ('marketing','creator_ai','brand_ai') and p_data->>'enabled'<>'true') then raise exception 'Notice changed';end if;
  perform pg_advisory_xact_lock(hashtextextended(u::text||p,0));
  current_:=aura_care.enabled(u,p);
  if current_=(p_data->>'enabled')::boolean then raise exception 'Already recorded';end if;
  insert into aura_care.choice(actor,purpose,version,enabled) values(u,p,v,(p_data->>'enabled')::boolean);
 elsif p_action in ('social','audience','kit','disconnect','unpublish','memory') then
  select b.kind into strict kind_ from aura_identity.workspace b join aura_identity.membership m on m.workspace_id=b.id
   where b.id=w and m.user_id=u and m.active and m.role='owner' and b.status='open';
  if p_action='social' then perform public.aura_social_revoke_share(w,t);
  elsif p_action='audience' then perform public.aura_analytics_revoke_audience(w,t);
  elsif p_action='kit' then perform public.aura_profile_revoke_share(w,t);
  elsif p_action='disconnect' then perform public.aura_social_disconnect(w,t);
  elsif p_action='unpublish' and kind_='creator' then perform public.aura_profile_publish(w,false,false);
  elsif p_action='unpublish' and kind_='brand' then perform public.aura_brand_publish(w,false);
  elsif p_action='memory' and kind_='creator' then perform public.aura_growth_memory(w,false,'',true,'off');
  elsif p_action='memory' and kind_='brand' then
   perform public.aura_brand_ai_settings(w,false,'',true,coalesce((select sources from aura_brand_ai.context_pref where workspace_id=w),array['profile','products','audiences','guidelines','goals','plan']));
  else raise exception 'Unavailable';end if;
 elsif p_action='create' then
  a:=case when cat in ('access','correction','erasure','portability','restriction','objection','grievance','deactivate','delete','close','privacy') then 'privacy'
    when cat='security' then 'security' when cat='billing' then 'finance' when cat='verification' then 'verification' else 'support' end;
  if cat in ('delete','deactivate','close') and p_data->>'confirm' is distinct from cat then raise exception 'Confirm scope';end if;
  if (cat='close' and w is null) or (cat in ('delete','deactivate','access','correction','erasure','restriction','objection','portability') and w is not null) then raise exception 'Invalid scope';end if;
  if w is not null and not exists(select from aura_identity.membership m join aura_identity.workspace b on b.id=m.workspace_id where b.id=w and m.active and m.user_id=u
   and (cat<>'close' or (b.kind in ('brand','agency') and m.role='owner'))) then raise exception 'Denied' using errcode='42501';end if;
  insert into aura_care.request(actor,workspace,category,area,title,priority) values(u,w,cat,a,trim(p_data->>'title'),
   case when cat='security' then 'urgent' when cat in ('billing','campaign','grievance','account') then 'high' else 'normal' end) returning * into r;
  insert into aura_care.message(request,author,staff,body) values(r.id,u,false,msg);t:=r.id;
 elsif p_action in ('reply','escalate','rate') then
  select * into strict r from aura_care.request where id=t and actor=u for update;
  if r.revision is distinct from (p_data->>'revision')::int then raise exception 'Stale';end if;
  if p_action='rate' and r.status='resolved' and r.rating is null and p_data->>'rating' is not null then
   update aura_care.request set rating=(p_data->>'rating')::int,revision=revision+1 where id=t;
  elsif p_action='reply' and r.status<>'resolved' then
   insert into aura_care.message(request,author,staff,body) values(t,u,false,msg);
   update aura_care.request set status=case when status='waiting' then 'assigned' else status end,revision=revision+1,updated_at=clock_timestamp() where id=t;
  elsif p_action='escalate' and r.status<>'escalated' then
   insert into aura_care.message(request,author,staff,body) values(t,u,false,msg);
   update aura_care.request set priority='urgent',status='escalated',assigned=null,revision=revision+1,updated_at=clock_timestamp() where id=t;
  else raise exception 'Unavailable';end if;
 elsif p_action not in ('read','export') or p_action is null then raise exception 'Invalid action';end if;
 if p_action<>'read' then insert into aura_care.event(actor,action,target) values(u,p_action,coalesce(t::text,w::text,p,'account'));end if;
 select coalesce(jsonb_agg(jsonb_build_object('purpose',purpose,'version',version,'enabled',enabled,'at',at) order by seq desc),'[]') into history from aura_care.choice where actor=u;
 if p_action='export' then
  select jsonb_build_object('name',full_name,'country',country,'date_of_birth',date_of_birth,'mobile',mobile,'email',(select email from auth.users where id=u)) into info from aura_identity.profile where user_id=u;
  return jsonb_build_object('download',jsonb_build_object('profile',info,'choices',history,'generated',clock_timestamp()));
 end if;

 return jsonb_build_object(
 'name',(select full_name from aura_identity.profile where user_id=u),
 'choices',(select coalesce(jsonb_agg(jsonb_build_object('purpose',purpose,'version',version,'body',body,'enabled',aura_care.enabled(u,purpose),'effective',effective) order by purpose),'[]')
  from aura_care.notice n where n.version=aura_care.current_notice(n.purpose)),
 'history',history,
 'tickets',(select coalesce(jsonb_agg(aura_care.thread(x) order by updated_at desc),'[]') from aura_care.request x where actor=u),
 'spaces',(select coalesce(jsonb_agg(jsonb_build_object('id',b.id,'name',b.name,'kind',b.kind,'owner',m.role='owner','open',b.status='open') order by b.name),'[]')
   from aura_identity.workspace b join aura_identity.membership m on m.workspace_id=b.id and m.user_id=u and m.active),
 'grants',(select coalesce(jsonb_agg(g order by g.label),'[]') from (
  select x.id,x.workspace_id workspace,'social' op,'Social metrics' label,x.purpose detail from aura_social.share_grant x where status='active' and (valid_until is null or valid_until>now())
  union all select id,workspace_id,'audience','Audience insights',purpose from aura_analytics.audience_grant where status='active' and (valid_until is null or valid_until>now())
  union all select id,workspace_id,'kit','Media kit',coalesce(label,kind) from aura_profile.kit_share where revoked_at is null and (expires_at is null or expires_at>now())
  union all select id,workspace_id,'disconnect',initcap(platform),'@'||handle from aura_creator.social_account where connection='connected'
  union all select workspace_id,workspace_id,'unpublish','Public profile',username from aura_profile.profile where published
  union all select workspace_id,workspace_id,'unpublish','Brand profile',slug from aura_brand.profile where published
  union all select workspace_id,workspace_id,'memory','Creator memory',case when enabled then 'On' else 'Off' end from aura_growth.memory where enabled or preferences<>''
  union all select workspace_id,workspace_id,'memory','Brand memory',case when enabled then 'On' else 'Off' end from aura_brand_ai.memory where enabled or coalesce(preferences,'')<>''
 ) g where exists(select from aura_identity.membership m join aura_identity.workspace b on b.id=m.workspace_id where b.id=g.workspace and b.status='open' and m.user_id=u and m.active and m.role='owner'))
 );
end $$;

create function public.aura_care_desk(p_environment text,p_action text default 'read',p_data jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=aura_identity.eligible();e text:=aura_control.env();areas text[];why text:=trim(p_data->>'reason');msg text:=trim(p_data->>'body');
 t uuid:=nullif(p_data->>'id','')::uuid;rev int:=(p_data->>'revision')::int;r aura_care.request;g aura_care.register;a text;
begin
 if e is null or p_environment is distinct from e or not public.aura_is_admin() then raise exception 'Denied' using errcode='42501';end if;
 select array_agg(x) into areas from unnest(array['support','privacy','finance','security','moderation','verification','governance']) x where aura_care.permitted(u,x);
 if areas is null or coalesce(length(why),0) not between 3 and 300 then raise exception 'Purpose and permission required' using errcode='42501';end if;
 if p_action in ('claim','respond','resolve','route','schedule') then
  select * into strict r from aura_care.request where id=t and area=any(areas) and actor<>u for update;
  if r.status='resolved' or r.revision is distinct from rev or exists(select from aura_identity.membership where user_id=u and active and workspace_id=r.workspace)
   or (r.assigned is not null and r.assigned<>u and aura_care.permitted(r.assigned,r.area))
   or (p_action<>'claim' and r.assigned is distinct from u) then raise exception 'Unavailable' using errcode='42501';end if;
  if p_action='claim' then
   update aura_care.request set assigned=u,status=case when assigned=u then status else 'assigned' end,revision=revision+1 where id=t returning * into r;
   perform aura_control.log('care open',t::text,why);
   return jsonb_build_object('thread',aura_care.thread(r));
  elsif p_action='route' then
   a:=p_data->>'area';
   if a not in ('privacy','security','moderation','verification','finance') or r.area in ('privacy','security') or a=r.area then raise exception 'Invalid transfer';end if;
   update aura_care.request set area=a,assigned=null,status='escalated',priority='urgent',revision=revision+1,updated_at=clock_timestamp() where id=t;
  elsif p_action='schedule' then
   if not isfinite((p_data->>'due')::timestamptz) or (p_data->>'due')::timestamptz<=now() or p_data->>'due' is null then raise exception 'Invalid date';end if;
   update aura_care.request set due_at=(p_data->>'due')::timestamptz,revision=revision+1,updated_at=clock_timestamp() where id=t;
  else
   if p_action='resolve' and r.area in ('security','privacy','finance') and not aura_team.recent(u) then raise exception 'Verify MFA' using errcode='42501';end if;
   insert into aura_care.message(request,author,staff,body) values(t,u,true,msg);
   update aura_care.request set status=case when p_action='resolve' then 'resolved' else 'waiting' end,revision=revision+1,updated_at=clock_timestamp() where id=t;
  end if;
 elsif p_action='record' then
  if not ('governance'=any(areas)) or not aura_team.recent(u) then raise exception 'Denied' using errcode='42501';end if;
  if t is not null then
   select * into strict g from aura_care.register where id=t and environment=e order by version desc limit 1 for update;
   if rev is distinct from g.version or g.kind is distinct from p_data->>'kind' then raise exception 'Stale';end if;
  else t:=gen_random_uuid();rev:=0;end if;
  insert into aura_care.register(id,version,environment,actor,kind,title,responsible,classification,state,detail,evidence,review_on)
   values(t,rev+1,e,u,p_data->>'kind',trim(p_data->>'title'),trim(p_data->>'responsible'),p_data->>'classification',p_data->>'state',msg,
    nullif(trim(p_data->>'evidence'),''),nullif(p_data->>'review','')::date);
 elsif p_action is distinct from 'read' then raise exception 'Unknown command';end if;
 perform aura_control.log('care '||p_action,coalesce(t::text,'queue'),why);
 return jsonb_build_object('areas',areas,
 'queue',(select coalesce(jsonb_agg(x),'[]') from (
  select id,category,priority,status,revision,area,created_at as created,due_at as due from aura_care.request q
   where area=any(areas) and actor<>u and status<>'resolved' and (assigned is null or assigned=u or not aura_care.permitted(assigned,area))
    and not exists(select from aura_identity.membership where user_id=u and active and workspace_id=q.workspace)
   order by priority='urgent' desc,priority='high' desc,due_at nulls last,created_at) x),
 'records',(select coalesce(jsonb_agg(x order by at desc),'[]') from (
  select id,version as revision,kind,title,responsible,classification,state,detail as body,evidence,review_on as review,at
   from aura_care.register where environment=e and 'governance'=any(areas)) x));
end $$;

alter function aura_notice.source(uuid,uuid,text,boolean,boolean,date,text) rename to source_before_care;
create function aura_notice.source(w uuid,u uuid,k text,manager boolean,finance boolean,today date,zone text)
returns table(id text,category text,priority text,title text,stamp timestamptz,path text,thread text)
language sql stable set search_path='' as $$
 select * from aura_notice.source_before_care(w,u,k,manager,finance,today,zone)
 union all
 select 'care:'||q.id||':'||q.revision,'Security','high','A private request has an update',q.updated_at,'/account/support',null
 from aura_care.request q where q.actor=u and q.status in ('waiting','resolved') and (q.workspace=w or (q.workspace is null and k='creator'))
$$;
revoke all on function aura_notice.source(uuid,uuid,text,boolean,boolean,date,text) from public,anon,authenticated;
revoke all on all functions in schema aura_care from public,anon,authenticated;
revoke all on function public.aura_privacy(text,jsonb),public.aura_care_desk(text,text,jsonb),public.aura_ai_permission(text) from public,anon;
grant execute on function public.aura_privacy(text,jsonb),public.aura_care_desk(text,text,jsonb),public.aura_ai_permission(text) to authenticated;
commit;
