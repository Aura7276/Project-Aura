begin;
create schema aura_control;
revoke all on schema aura_control from public,anon,authenticated;

-- Populate separately per Supabase project, never by public registration.
create table aura_control.installation(
 singleton boolean primary key default true check(singleton),
 environment text not null check(environment in ('development','staging','production'))
);
create table aura_control.assignment(
 user_id uuid references aura_identity.platform_admin(user_id) on delete cascade,
 environment text check(environment in ('development','staging','production')),
 role text not null check(role in ('owner','administrator','support','verification','moderator','finance','security','product','analyst')),
 expires_at timestamptz, revoked_at timestamptz, primary key(user_id,environment,role)
);
create table aura_control.permission(role text, area text, primary key(role,area));
insert into aura_control.permission
select role,unnest(areas) from (values
 ('owner',array['overview','directory','operations','approval','audit']),
 ('administrator',array['overview','directory','operations','approval']),
 ('support',array['directory','support']),
 ('verification',array['verification']),
 ('moderator',array['moderation','campaigns']),
 ('finance',array['finance','approval']),
 ('security',array['directory','operations','security','approval','audit']),
 ('product',array['overview','campaigns','product','approval']),
 ('analyst',array['overview'])) as p(role,areas);
create table aura_control.ticket(
 id uuid primary key default gen_random_uuid(),environment text not null, area text not null check(area in ('support','moderation','operations')),
 title text not null check(length(trim(title)) between 3 and 120),
 priority text not null check(priority in ('routine','high','urgent')),
 status text not null default 'open' check(status in ('open','assigned','escalated','resolved')),
 assigned uuid references auth.users, opened_by uuid not null references auth.users,
 version int not null default 1, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index control_queue on aura_control.ticket(environment,area,status,updated_at desc);
create table aura_control.note(
 id bigint generated always as identity primary key,ticket uuid not null references aura_control.ticket,
 actor uuid not null references auth.users, body text not null check(length(trim(body)) between 3 and 500),at timestamptz not null default now()
);
create table aura_control.audit(
 id bigint generated always as identity primary key,environment text not null, actor uuid not null references auth.users,
 action text not null, target text not null, purpose text not null, outcome text not null, at timestamptz not null default clock_timestamp()
);
create function aura_control.immutable() returns trigger language plpgsql set search_path='' as $$
begin raise exception 'Protected history';end $$;
create trigger protected_history before delete or update on aura_control.audit for each row execute function aura_control.immutable();

-- Flags are kill switches only. Restoring a switch never enables a missing provider,
-- bypasses eligibility or opts a workspace into a pilot.
create table aura_control.switch(
 environment text not null, code text not null check(code in ('creator_ai','brand_ai','pilot_trends')),
 enabled boolean not null, version int not null,primary key(environment,code)
);
create table aura_control.proposal(
 id uuid primary key default gen_random_uuid(),environment text not null,
 kind text not null check(kind in ('switch','workspace','session','allowance','pilot')),
 target text not null, previous text not null, desired text not null, version int not null,
 author uuid not null references auth.users, reason text not null check(length(trim(reason)) between 3 and 500),
 status text not null default 'pending' check(status in ('pending','approved','declined','cancelled')),
 reviewer uuid references auth.users, decision text, decided_at timestamptz, created_at timestamptz not null default now(),
 check(reviewer is null or reviewer<>author)
);
create unique index control_pending on aura_control.proposal(environment,kind,target) where status='pending';
-- Receipt ingestion belongs to a trusted monitoring pipeline. Never accept provider costs from the browser.
create table aura_control.ai_receipt(
 environment text not null,provider text not null,request_id text not null,model text not null,observed_at timestamptz not null,
 tokens bigint check(tokens>=0),duration_ms int check(duration_ms>=0),failed boolean not null,
 currency text check(currency ~ '^[A-Z]{3}$'),cost numeric(18,8) check(cost>=0),
 check((cost is null)=(currency is null)),primary key(environment,provider,request_id)
);
create index control_receipts on aura_control.ai_receipt(environment,observed_at);
create table aura_control.telemetry(
 environment text, service text, state text not null check(state in ('healthy','degraded','down','unknown')),
 observed_at timestamptz not null, valid_until timestamptz not null check(valid_until>observed_at),
 primary key(environment,service)
);
do $$ declare t text;begin
 foreach t in array array['installation','assignment','permission','ticket','note','audit','switch','proposal','telemetry','ai_receipt']
 loop execute format('alter table aura_control.%I enable row level security',t);end loop;
end $$;
revoke all on all tables in schema aura_control from public,anon,authenticated;
create function aura_control.env() returns text language sql stable set search_path='' as $$
 select environment from aura_control.installation where singleton
$$;
create function aura_control.allowed(u uuid,section text) returns boolean language sql stable set search_path='' as $$
 select exists(select from aura_control.assignment a join aura_control.permission p using(role)
 join aura_identity.platform_admin pa on pa.user_id=a.user_id
 join aura_identity.profile pr on pr.user_id=a.user_id and pr.enabled
 where a.user_id=u and a.environment=aura_control.env() and p.area=section and a.revoked_at is null
 and (a.expires_at is null or a.expires_at>clock_timestamp()))
$$;
create function aura_control.require_access(section text,step_up boolean default false) returns uuid language plpgsql set search_path='' as $$
declare u uuid:=aura_identity.eligible();
begin
 if not public.aura_is_admin() or not aura_control.allowed(u,section) then raise exception 'Unavailable' using errcode='42501';end if;
 if step_up and not aura_team.recent(u) then raise exception 'Verify MFA' using errcode='42501';end if;
 return u;
end $$;
create function aura_control.log(op text,subject text,why text,result text default 'completed') returns void language sql set search_path='' as $$
 insert into aura_control.audit(environment,actor,action,target,purpose,outcome) values(aura_control.env(),auth.uid(),op,subject,why,result)
$$;
create function aura_control.enabled(feature text) returns boolean language sql stable set search_path='' as $$
 select coalesce((select enabled from aura_control.switch where environment=aura_control.env() and code=feature),true)
$$;

create table aura_control.review_access(
 session_id uuid,environment text,actor uuid not null,resource text,reason text not null,opened_at timestamptz not null,
 primary key(session_id,environment,resource)
);
alter table aura_control.review_access enable row level security;
revoke all on aura_control.review_access from public,anon,authenticated;
create function aura_control.review_purpose(resource_ text) returns text language plpgsql stable set search_path='' as $$
declare why text;
begin
 select reason into why from aura_control.review_access x,aura_team.policy p where x.actor=auth.uid()
  and x.session_id=(auth.jwt()->>'session_id')::uuid and x.resource=resource_ and x.environment=aura_control.env()
  and x.opened_at>=now()-make_interval(secs=>p.recent_seconds);
 if why is null then raise exception 'Open review from Control Centre' using errcode='42501';end if;
 return why;
end $$;

-- The uploader path stays independent of reviewer access. Storage SELECT also checks the review session.
create or replace function public.aura_social_can_read_evidence(p_name text) returns boolean language plpgsql stable security definer set search_path='' as $$
declare e aura_social.verification_evidence;
begin
 select * into e from aura_social.verification_evidence where storage_path=p_name;
 if e.id is null then return false;end if;
 begin perform aura_social.actor(e.workspace_id,false);if e.uploaded_by=auth.uid() then return true;end if;exception when others then null;end;
 perform aura_social.reviewer_check();
 if aura_control.env() is not null then
  perform aura_control.require_access('verification');
  perform aura_control.review_purpose('/admin/social-review');
 end if;
 return e.scan_status='clean';
exception when others then return false;
end $$;

-- Keep the original reviewer functions and their independent resource checks.
-- After the environment is provisioned, direct API calls also require the M28 role.
do $migration$
declare f record; args text; guard text; body text;
begin
 for f in select p.oid,p.proname,pg_get_function_arguments(p.oid) declarations,pg_get_function_identity_arguments(p.oid) signature,
   pg_get_function_result(p.oid) output,p.pronargs from pg_proc p join pg_namespace n on n.oid=p.pronamespace
   where n.nspname='public' and p.proname in ('aura_social_review_queue','aura_social_review_claim','aura_social_decide',
   'aura_brand_review_queue','aura_brand_review_case','aura_brand_review_decide','aura_agency_review_queue','aura_agency_review_decide',
   'aura_profile_moderation_queue','aura_profile_moderate','aura_apply_report_queue','aura_apply_decide_report',
   'aura_market_review_queue','aura_market_verify_brand','aura_market_moderate','aura_market_decide_report',
   'aura_growth_reserve','aura_brand_ai_reserve','aura_pilot_alert_inbox','aura_billing_override')
 loop
  select coalesce(string_agg('$'||i,',' order by i),'') into args from generate_series(1,f.pronargs) i;
  execute format('alter function public.%I(%s) set schema aura_control',f.proname,f.signature);
  execute format('revoke all on function aura_control.%I(%s) from public,anon,authenticated',f.proname,f.signature);
  if f.proname in ('aura_growth_reserve','aura_brand_ai_reserve') then
   guard:=format('if not aura_control.enabled(%L) then return false;end if;',case f.proname when 'aura_growth_reserve' then 'creator_ai' else 'brand_ai' end);
  elsif f.proname='aura_pilot_alert_inbox' then
   guard:='if not aura_control.enabled(''pilot_trends'') then perform aura_creator.own($1,true);return jsonb_build_object(''items'',''[]''::jsonb,''opted_in'',coalesce((select opted_in from aura_pilot.alert_preference where workspace_id=$1),false),''interval_hours'',coalesce((select interval_hours from aura_pilot.alert_preference where workspace_id=$1),24),''paused'',true);end if;';
  elsif f.proname='aura_billing_override' then
   guard:='if aura_control.env() is not null then raise exception ''Independent review required'' using errcode=''42501'';end if;';
  else
   guard:=format('if aura_control.env() is not null then perform aura_control.require_access(%L,%L);perform aura_control.log(%L,%s,aura_control.review_purpose(%L));end if;',
     case when f.proname ~ '^aura_(brand|agency|social)_' or f.proname='aura_market_verify_brand' then 'verification' else 'moderation' end,
     f.proname ~ '(moderate|decide|verify_brand)',f.proname,case when f.pronargs>0 then 'coalesce($1::text,''unknown'')' else '''queue''' end,
     case split_part(f.proname,'_',2)
      when 'social' then '/admin/social-review' when 'brand' then '/admin/verification' when 'agency' then '/admin/agencies'
      when 'profile' then '/admin/profile-reviews' when 'apply' then '/admin/applications' else '/admin/marketplace' end);
  end if;
  body:=format('begin %s return aura_control.%I(%s);end',guard,f.proname,args);
  execute format('create function public.%I(%s) returns %s language plpgsql security definer set search_path='''' as %L',f.proname,f.declarations,f.output,body);
  execute format('revoke all on function public.%I(%s) from public,anon',f.proname,f.signature);
  execute format('grant execute on function public.%I(%s) to authenticated',f.proname,f.signature);
 end loop;
end $migration$;

-- AURA session denies use the same gate as every eligible identity. Never edit auth.users.
create table aura_control.blocked_session(id uuid primary key, proposal_id uuid not null references aura_control.proposal);
alter table aura_control.blocked_session enable row level security;
revoke all on aura_control.blocked_session from public,anon,authenticated;
alter function aura_identity.actor() rename to actor_before_control;
create function aura_identity.actor() returns uuid language plpgsql stable set search_path='' as $$
declare u uuid:=aura_identity.actor_before_control();
begin
 if exists(select from aura_control.blocked_session where id=(auth.jwt()->>'session_id')::uuid)
 then raise exception 'Session unavailable' using errcode='42501';end if;
 return u;
end $$;
revoke all on function aura_identity.actor() from public,anon,authenticated;

create function aura_control.area(k text) returns text language sql immutable set search_path='' as $$
 select case k when 'pilot' then 'product' when 'switch' then 'product' when 'allowance' then 'finance' when 'workspace' then 'security' when 'session' then 'security' end
$$;

create function aura_control.change_request(op text,d jsonb) returns void language plpgsql set search_path='' as $$
declare u uuid:=aura_identity.eligible(); e text:=aura_control.env(); q aura_control.proposal;
 k text:=d->>'kind'; t text:=d->>'target'; v text:=d->>'value'; why text:=trim(d->>'reason');
 previous_ text; ver int:=0; subject uuid; decision_ text;
begin
 if coalesce(length(why),0) not between 3 and 300 then raise exception 'Reason required';end if;
 if op='propose' then
  perform aura_control.require_access(aura_control.area(k),true);
 else
  select * into strict q from aura_control.proposal where id=(d->>'id')::uuid and environment=e and status='pending' for update;
  k:=q.kind;t:=q.target;v:=q.desired;
  perform aura_control.require_access(aura_control.area(k),true);
  if op='cancel' and q.author=u then
   update aura_control.proposal set status='cancelled',decision=why,decided_at=now() where id=q.id;
   perform aura_control.log(op,q.id::text,why);return;
  end if;
  if q.author=u or op not in ('approve','decline') then raise exception 'Independent decision required' using errcode='42501';end if;
  if op='decline' then
   update aura_control.proposal set status='declined',decision=why,reviewer=u,decided_at=now() where id=q.id;
   perform aura_control.log(op,q.id::text,why);return;
  end if;
  if not aura_control.allowed(q.author,aura_control.area(k)) then raise exception 'Invalid author' using errcode='42501';end if;
 end if;
 perform pg_advisory_xact_lock(hashtextextended('control:'||k||t,0));
 if k='switch' then
  if t not in ('creator_ai','brand_ai','pilot_trends') or v not in ('true','false') then raise exception 'Invalid switch';end if;
  previous_:=aura_control.enabled(t)::text;
  ver:=coalesce((select version from aura_control.switch where environment=e and code=t),0);
 elsif k='pilot' then
  if t not in ('niche','active_application_cap','active_outreach_cap') or t is null or v is null
    or (v<>'unset' and case when t='niche' then not exists(select from aura_creator.niche_ref where code=v and active)
          else v !~ '^[1-9][0-9]{0,8}$' end) then raise exception 'Invalid pilot setting';end if;
  select coalesce(to_jsonb(c)->>t,'unset') into strict previous_ from aura_pilot.configuration c where singleton for update;
  select count(*) into ver from aura_control.proposal where environment=e and kind='pilot' and target=t and status='approved';
 elsif k in ('workspace','allowance') then
  subject:=t::uuid;
  select status into strict previous_ from aura_identity.workspace where id=subject for update;
  if exists(select from aura_identity.membership where workspace_id=subject and active and user_id in (u,q.author)) then raise exception 'Conflict of interest' using errcode='42501';end if;
  if k='workspace' and v not in ('open','restricted','suspended') then raise exception 'Invalid state';end if;
  if k='allowance' then
   if previous_<>'open' or v !~ '^[0-9]{1,9}/[1-9][0-9]{0,2}$' then raise exception 'Invalid allowance';end if;
   previous_:=coalesce(aura_billing.allowance(subject,'ai')::text,'unset');
  end if;
 elsif k='session' then
  subject:=t::uuid;
  if v<>'block' or not exists(select from aura_identity.profile where user_id=subject)
   or exists(select from aura_identity.platform_admin where user_id=subject) then raise exception 'Unavailable' using errcode='42501';end if;
  previous_:='existing sessions';
 else raise exception 'Unknown proposal';end if;
 if previous_=v then raise exception 'No change';end if;
 if op='propose' then
  insert into aura_control.proposal(environment,kind,target,previous,desired,version,author,reason)
  values(e,k,t,previous_,v,ver,u,why) returning * into q;
 else
  if previous_<>q.previous or ver<>q.version then raise exception 'Stale request';end if;
  if k='switch' then
   insert into aura_control.switch values(e,t,v::boolean,ver+1)
    on conflict(environment,code) do update set version=excluded.version,enabled=excluded.enabled;
  elsif k='pilot' then
   if t='niche' then update aura_pilot.configuration set niche=nullif(v,'unset') where singleton;
   elsif t='active_application_cap' then update aura_pilot.configuration set active_application_cap=nullif(v,'unset')::int where singleton;
   else update aura_pilot.configuration set active_outreach_cap=nullif(v,'unset')::int where singleton;end if;
  elsif k='workspace' then
   update aura_identity.workspace set status=v where id=subject;
  elsif k='session' then
   insert into aura_control.blocked_session select id,q.id from auth.sessions where user_id=subject and created_at<=q.created_at on conflict do nothing;
  else
   perform aura_control.aura_billing_override(subject,'ai',split_part(v,'/',1)::bigint,now()+make_interval(days=>split_part(v,'/',2)::int),why);
  end if;
  update aura_control.proposal set status='approved',reviewer=u,decision=why,decided_at=now() where id=q.id;
 end if;
 perform aura_control.log(op||' '||k,t,why,q.id::text);
end $$;

create function public.aura_control_centre(p_environment text,p_action text default 'read',p_data jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=aura_identity.eligible(); e text:=aura_control.env(); areas text[]; roles text[]; a text; ticket_ aura_control.ticket;
 term text:=trim(p_data->>'query'); why text:=trim(p_data->>'reason'); result jsonb; metrics jsonb:='[]'; series jsonb:='[]';
 queue jsonb:='[]'; finance jsonb:='[]'; jobs jsonb:='[]'; reviewer boolean;
begin
 if e is null or p_environment is distinct from e or not public.aura_is_admin() then raise exception 'Unavailable' using errcode='42501'; end if;
 select array_agg(distinct p.area),array_agg(distinct r.role) into areas,roles from aura_control.assignment r join aura_control.permission p using(role)
 where r.user_id=u and r.environment=e and r.revoked_at is null and (r.expires_at is null or r.expires_at>clock_timestamp());
 if areas is null then raise exception 'Unavailable' using errcode='42501';end if;
 reviewer:=exists(select from aura_social.reviewer where user_id=u and revoked_at is null);
 if p_action='review' then
  a:=p_data->>'target';
  if a is null or a not in ('/admin/social-review','/admin/verification','/admin/agencies','/admin/applications','/admin/marketplace','/admin/profile-reviews')
   or (not reviewer and a<>'/admin/agencies') or coalesce(length(why),0) not between 3 and 300 then raise exception 'Review unavailable' using errcode='42501';end if;
  perform aura_control.require_access(case when a in ('/admin/social-review','/admin/verification','/admin/agencies') then 'verification' else 'moderation' end);
  insert into aura_control.review_access values((auth.jwt()->>'session_id')::uuid,e,u,a,why,now())
   on conflict(session_id,environment,resource) do update set reason=excluded.reason,opened_at=excluded.opened_at,actor=excluded.actor;
  perform aura_control.log('open review',a,why);
  return jsonb_build_object('review',a);
 elsif p_action='search' then
  a:=p_data->>'area';
  if a not in ('people','workspaces','campaigns','finance') or a is null or coalesce(length(why),0) not between 3 and 300
    or coalesce(length(term),0) not between 2 and 80 then raise exception 'Purpose and search required';end if;
  perform aura_control.require_access(case when a in ('people','workspaces') then 'directory' else a end,false);
  if a='people' then
   select coalesce(jsonb_agg(r),'[]') into result from (
    select p.user_id as id,p.full_name as name,'Account' as kind,case when p.enabled then 'Enabled' else 'Restricted' end as status
    from aura_identity.profile p where (strpos(lower(p.full_name),lower(term))>0 or p.user_id::text=term)
     and not exists(select from aura_identity.platform_admin where user_id=p.user_id) order by p.full_name,p.user_id limit 40) r;
  elsif a='campaigns' then
   select coalesce(jsonb_agg(r),'[]') into result from (
    select c.id,c.slug as name,c.category as kind,c.status from aura_market.campaign c
    where strpos(lower(c.slug),lower(term))>0 or c.id::text=term order by c.created_at desc limit 40) r;
  else
   select coalesce(jsonb_agg(r),'[]') into result from (
    select w.id,w.name,w.kind,case when a='finance' then aura_billing.current_plan(w.id) else w.status end as status
    from aura_identity.workspace w where strpos(lower(w.name),lower(term))>0 or w.id::text=term order by w.name,w.id limit 40) r;
  end if;
  perform aura_control.log('search',a,why,jsonb_array_length(result)::text||' results');
  return jsonb_build_object('results',result);
 elsif p_action in ('propose','approve','decline','cancel') then
  perform aura_control.change_request(p_action,p_data);
 elsif p_action in ('create','claim','escalate','resolve','note') then
  if coalesce(length(why),0) not between 3 and 500 then raise exception 'Note required';end if;
  if p_action='create' then
   a:=p_data->>'area';perform aura_control.require_access(a,false);
   insert into aura_control.ticket(environment,area,title,priority,opened_by)
   values(e,a,trim(p_data->>'title'),p_data->>'priority',u) returning * into ticket_;
  else
   select * into strict ticket_ from aura_control.ticket where id=(p_data->>'id')::uuid and environment=e for update;
   perform aura_control.require_access(ticket_.area,false);
   if ticket_.version is distinct from (p_data->>'version')::int or ticket_.status='resolved'
    or (p_action='claim' and ticket_.assigned is not null) or (p_action<>'claim' and ticket_.assigned is distinct from u)
    then raise exception 'Case changed' using errcode='42501';end if;
   update aura_control.ticket set status=case p_action when 'claim' then 'assigned' when 'escalate' then 'escalated' when 'resolve' then 'resolved' else status end,
    priority=case when p_action='escalate' then 'urgent' else priority end,
    assigned=case when p_action='claim' then u when p_action='escalate' then null else assigned end,version=version+1,updated_at=clock_timestamp() where id=ticket_.id;
  end if;
  insert into aura_control.note(ticket,actor,body) values(ticket_.id,u,why);
  perform aura_control.log(p_action,ticket_.id::text,ticket_.area||' case');
 elsif p_action='case' then
  select * into strict ticket_ from aura_control.ticket where id=(p_data->>'id')::uuid and environment=e;
  perform aura_control.require_access(ticket_.area,false);
  if ticket_.assigned is distinct from u or coalesce(length(why),0) not between 3 and 300 then raise exception 'Assigned access required' using errcode='42501';end if;
  perform aura_control.log('read notes',ticket_.id::text,why);
  return jsonb_build_object('notes',(select coalesce(jsonb_agg(jsonb_build_object('body',n.body,'at',n.at,'name',p.full_name) order by n.id desc),'[]')
   from aura_control.note n join aura_identity.profile p on p.user_id=n.actor where n.ticket=ticket_.id));
 elsif p_action is distinct from 'read' then raise exception 'Invalid operation'; end if;

 if 'overview'=any(areas) then
  select jsonb_agg(r) into metrics from (values
    ('Workspaces',(select count(*) from aura_identity.workspace)),
    ('Activated creators',(select count(*) from aura_creator.creator_profile where activated_at is not null)),
    ('Live campaigns',(select count(*) from aura_market.campaign where status='published')),
    ('Applications',(select count(*) from aura_apply.application where submitted_at is not null)),
    ('People',(select count(*) from aura_identity.profile)),
    ('Suspended spaces',(select count(*) from aura_identity.workspace where status='suspended')),
    ('First audits',(select count(distinct workspace_id) from aura_pilot.reel_review)),
    ('Repeat auditors',(select count(*) from (select workspace_id from aura_pilot.reel_review group by 1 having count(*)>1) t))
  ) r(label,total);
  with days as (select (now() at time zone 'Asia/Kolkata')::date-i as day from generate_series(0,29) i),
  reviews as (select (created_at at time zone 'Asia/Kolkata')::date as day,count(*) n from aura_pilot.reel_review where created_at>=now()-interval '31 days' group by 1),
  apps as (select (submitted_at at time zone 'Asia/Kolkata')::date as day,count(*) n from aura_apply.application where submitted_at>=now()-interval '31 days' group by 1)
  select jsonb_agg(jsonb_build_object('day',d.day,'audits',coalesce(r.n,0),'applications',coalesce(b.n,0)) order by d.day)
  into series from days d left join reviews r using(day) left join apps b using(day);
 end if;
 select coalesce(jsonb_agg(r),'[]') into queue from (
  select area,label,href,total from (values
   ('verification','Social ownership','/admin/social-review',(select count(*) from aura_social.ownership_claim where state in ('disputed','under_review')),reviewer),
   ('verification','Brand identity','/admin/verification',(select count(*) from aura_brand.verification_case where status='submitted'),reviewer),
   ('verification','Agency evidence','/admin/agencies',(select count(*) from aura_agency.verification where status='submitted'),true),
   ('moderation','Marketplace','/admin/marketplace',(select count(*) from aura_market.report where status='open')+(select count(*) from aura_market.campaign where status='in_review' or (cardinality(risk_flags)>0 and draft_version>coalesce(published_version,0))),reviewer),
   ('moderation','Applications','/admin/applications',(select count(*) from aura_apply.report where status='open'),reviewer),
   ('moderation','Testimonials','/admin/profile-reviews',(select count(*) from aura_profile.testimonial where status in ('pending','disputed')),reviewer)
  ) q(area,label,href,total,permitted) where permitted and area=any(areas)
 ) r;
 if 'finance'=any(areas) then
  select coalesce(jsonb_agg(r),'[]') into finance from (
   select 'Subscriptions · '||state label,count(*) total from aura_billing.subscription group by state
   union all select 'Provider events · '||kind,count(*) from aura_billing.statement group by kind
  ) r;
 end if;
 if 'operations'=any(areas) then
  select coalesce(jsonb_agg(r),'[]') into jobs from (select 'Social sync · '||status label,count(*) total from aura_social.refresh_job
   where requested_at>=now()-interval '24 hours' group by status) r;
 end if;
 perform aura_control.log('view','control','Role overview');
 return jsonb_build_object(
  'environment',e,'areas',areas,'roles',roles,'recent',aura_team.recent(u),'name',(select full_name from aura_identity.profile where user_id=u),
  'metrics',metrics,'series',series,'queue',queue,'finance',finance,'jobs',jobs,
  'tickets',(select coalesce(jsonb_agg(r),'[]') from (select id,title,status,priority,version,area,coalesce(assigned=u,false) mine,updated_at,created_at
    from aura_control.ticket where environment=e and area=any(areas) order by status='resolved',priority='urgent' desc,priority='high' desc,updated_at desc limit 200) r),
  'proposals',(select coalesce(jsonb_agg(r),'[]') from (select p.id,p.kind,p.target,p.previous,p.desired,p.reason,p.author=u mine,p.status,p.created_at,f.full_name as name
    from aura_control.proposal p join aura_identity.profile f on f.user_id=p.author where p.environment=e and aura_control.area(p.kind)=any(areas)
    order by p.status='pending' desc,p.created_at desc limit 200) r),
  'switches',(select coalesce(jsonb_agg(r),'[]') from (select code,aura_control.enabled(code) enabled from unnest(array['creator_ai','brand_ai','pilot_trends']) code where 'product'=any(areas)) r),
  'usage',case when 'product'=any(areas) then jsonb_build_array(
    jsonb_build_object('label','Creator usage','total',(select coalesce(sum(used),0) from aura_growth.usage)),
    jsonb_build_object('label','Brand usage','total',(select coalesce(sum(used),0) from aura_brand_ai.usage)),
    jsonb_build_object('label','Brand errors','total',(select count(*) from aura_brand_ai.turn where status='error')),
    jsonb_build_object('label','Credits spent','total',(select coalesce(sum(units),0) from aura_billing.usage where status='used'))) else '[]'::jsonb end,
  'pilot',case when 'product'=any(areas) then
    (select jsonb_build_object('enabled',enabled,'niche',niche,'active_application_cap',active_application_cap,'active_outreach_cap',active_outreach_cap,
      'choices',(select jsonb_agg(jsonb_build_object('code',code,'label',label) order by label) from aura_creator.niche_ref where active))
     from aura_pilot.configuration where singleton) end,
  'receipts',(select coalesce(jsonb_agg(r),'[]') from (
    select provider,model,currency,sum(cost)::text amount,sum(tokens) tokens,round(avg(duration_ms)) latency,count(*) requests,count(*) filter(where failed) failures
    from aura_control.ai_receipt where 'product'=any(areas) and environment=e and observed_at between now()-interval '30 days' and now()
    group by provider,model,currency order by 1,2,3) r),
  'revenue',(select coalesce(jsonb_agg(r),'[]') from (
    select p.currency,s.kind,sum(s.amount)::text amount from aura_billing.statement s join aura_billing.price p on s.price_id=p.id
     where 'finance'=any(areas) and s.kind in ('paid','refund') and s.received between now()-interval '30 days' and now()
     group by p.currency,s.kind order by 1,2) r),
  'services',(select coalesce(jsonb_agg(r),'[]') from (select service,case when valid_until>now() and observed_at<=now() then state else 'unknown' end state,observed_at
    from aura_control.telemetry where environment=e and 'operations'=any(areas) order by service) r),
  'access',(select coalesce(jsonb_agg(r),'[]') from (select f.full_name as name,g.role,g.expires_at,g.revoked_at from aura_control.assignment g join aura_identity.profile f using(user_id)
    where g.environment=e and 'security'=any(areas) order by g.revoked_at nulls first,g.expires_at) r),
  'audit',(select coalesce(jsonb_agg(r),'[]') from (select h.id,h.action,h.target,h.outcome,h.at,f.full_name as name
    from aura_control.audit h join aura_identity.profile f on f.user_id=h.actor where h.environment=e and 'audit'=any(areas) order by h.id desc limit 100) r)
 );
end $$;
revoke all on all functions in schema aura_control from public,anon,authenticated;
revoke all on function public.aura_control_centre(text,text,jsonb) from public,anon;
grant execute on function public.aura_control_centre(text,text,jsonb) to authenticated;
commit;
