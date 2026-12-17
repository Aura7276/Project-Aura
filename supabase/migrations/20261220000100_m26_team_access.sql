begin;
create schema aura_team;
revoke all on schema aura_team from public,anon,authenticated;

-- An assignment never creates a general M02 membership. Existing access guards
-- must not interpret a guest editor as a workspace-wide reader.
create table aura_team.policy (
 singleton boolean primary key default true check(singleton),
 invitation_days int not null check(invitation_days>0),
 recent_seconds int not null check(recent_seconds>0)
);
insert into aura_team.policy values(true,7,600);
create table aura_team.catalog (
 code text primary key, resources text[] not null, actions text[] not null, version int not null default 1
);
insert into aura_team.catalog(code,resources,actions) values
 ('member',array['Workspace'],array['membership']),
 ('marketing',array['Campaign','Content'],array['view','comment']),
 ('campaign',array['Campaign','Collaboration'],array['view','comment']),
 ('content',array['Content'],array['view','comment','suggest']),
 ('finance',array['Budget','Invoice'],array['view','comment']),
 ('analyst',array['Campaign'],array['view']),
 ('reviewer',array['Campaign','Content','Collaboration'],array['view','comment','review']),
 ('viewer',array['Campaign','Content','Collaboration','Client'],array['view']),
 ('manager',array['Client','Collaboration','Campaign'],array['view','comment']),
 ('assistant',array['Content','Collaboration'],array['view','comment']);
create table aura_team.seat (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references aura_identity.workspace,
 email text not null check(length(email)<=254 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
 member uuid references auth.users,
 inviter uuid not null references auth.users,
 role text not null references aura_team.catalog,
 department text not null check(length(department)<=64),
 resource uuid not null, kind text not null,
 state text not null check(state in ('review','invited','active','suspended','revoked','declined','joined')),
 created_at timestamptz not null default now(), deadline timestamptz not null,
 expires timestamptz, accepted_at timestamptz, revision int not null default 1
);
create unique index team_pending on aura_team.seat(workspace_id,email,role,resource) where state in ('invited','review','active','suspended');
create index team_user on aura_team.seat(member,workspace_id);
create index team_email on aura_team.seat(email) where state='invited';
create table aura_team.request (
 id uuid primary key default gen_random_uuid(), workspace_id uuid not null references aura_identity.workspace,
 author uuid not null references auth.users, recipient uuid references auth.users,
 seat_id uuid references aura_team.seat, kind text not null check(kind in ('transfer','caption')),
 body text check(length(body)<=2200), version int not null,
 status text not null default 'pending', created_at timestamptz not null default now(), decided_at timestamptz
);
create unique index team_transfer on aura_team.request(workspace_id) where kind='transfer' and status='pending';
create table aura_team.history(
 id bigint generated always as identity primary key, workspace_id uuid not null references aura_identity.workspace,
 actor uuid not null references auth.users, subject uuid not null, action text not null, reason text check(length(reason)<=400),
 details jsonb not null default '{}', at timestamptz not null default now()
);
create index team_history on aura_team.history(workspace_id,id desc);
alter table aura_team.policy enable row level security;
alter table aura_team.catalog enable row level security;
alter table aura_team.seat enable row level security;
alter table aura_team.request enable row level security;
alter table aura_team.history enable row level security;
revoke all on all tables in schema aura_team from public,anon,authenticated;

create function aura_team.recent(u uuid) returns boolean language sql stable set search_path='' as $$
 select aura_identity.strong(u) and exists(select from jsonb_array_elements(auth.jwt()->'amr') v,aura_team.policy p
 where v->>'method' in ('totp','mfa/totp','webauthn','mfa/webauthn')
 and to_timestamp((v->>'timestamp')::double precision) between now()-make_interval(secs=>p.recent_seconds) and now())
$$;
create function aura_team.manager(w uuid,u uuid) returns boolean language sql stable set search_path='' as $$
 select exists(select from aura_identity.membership m join aura_identity.workspace b on b.id=m.workspace_id
 where m.workspace_id=w and m.user_id=u and m.active and b.status='open'
 and (m.role='owner' or (m.role='admin' and b.kind<>'creator')))
$$;

-- Curated projections only. Never expose private observations, chats, credentials,
-- applicant details, client documents or an unfiltered ledger to a team guest.
create function aura_team.resources(w uuid) returns table(resource uuid,kind text,title text,summary text,version int)
language sql stable set search_path='' as $$
 select b.id,'Workspace',b.name,b.kind,1 from aura_identity.workspace b where b.id=w and b.kind in ('brand','agency')
 union all
 select c.id,'Campaign',coalesce(v.content->>'title',c.slug),c.status,c.draft_version
 from aura_market.campaign c join aura_market.campaign_version v on v.campaign_id=c.id and v.version=c.draft_version
 where c.workspace_id=w and c.status<>'removed'
 union all
 select i.id,'Content',i.title,coalesce(i.caption,''),i.version from aura_brand_content.item i where i.workspace_id=w and i.stage<>'archived'
 union all
 select v.item_id,'Content',v.document->>'title',coalesce(v.document->>'caption',''),v.revision
 from (select distinct on(item_id) * from aura_studio.content_version where workspace_id=w order by item_id,revision desc) v
 where v.document->>'title' is not null and coalesce(v.document->>'published','')=''
 union all
 select c.id,'Collaboration',coalesce(c.document->>'title','Collaboration '||left(c.id::text,8)),c.document->>'status',c.revision
 from aura_collaboration.workspace c where w in(c.creator_workspace,c.brand_workspace)
 union all
 select r.id,'Client',b.name,r.client_kind,1 from aura_agency.relationship r join aura_identity.workspace b on b.id=r.client_ws and b.status='open'
 join aura_agency.grant_ g on g.relationship_id=r.id and g.ended_at is null and g.expires_at>now() and 'view'=any(g.scopes)
 join aura_identity.workspace agency on agency.id=r.agency_ws and agency.verification='verified'
 where r.agency_ws=w and r.status='active'
 union all
 select (v->>'id')::uuid,'Budget',v->>'title',concat(v->>'currency',' ',v->>'amount'),l.revision
 from aura_finance.ledger l cross join lateral jsonb_array_elements(l.document->'budgets') v where l.workspace_id=w
 union all
 select (v->>'id')::uuid,'Invoice',coalesce(v->>'number','Invoice'),v->>'status',l.revision
 from aura_commercial.ledger l cross join lateral jsonb_array_elements(l.document->'invoices') v where l.workspace_id=w
$$;
create function aura_team.valid(s aura_team.seat) returns boolean language sql stable set search_path='' as $$
 select s.state='active' and (s.expires is null or s.expires>now())
 and aura_team.manager(s.workspace_id,s.inviter)
 and exists(select from aura_team.catalog c where c.code=s.role and s.kind=any(c.resources))
 and exists(select from aura_team.resources(s.workspace_id) x where x.resource=s.resource and x.kind=s.kind)
$$;
create function aura_team.log(w uuid,subject uuid,op text,reason text,details jsonb default '{}') returns void language sql set search_path='' as $$
 insert into aura_team.history(workspace_id,actor,subject,action,reason,details) values(w,auth.uid(),subject,op,reason,details)
$$;
-- Stop stale delegated capabilities returning on reactivation.
create function aura_team.offboard() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if old.role='owner' and (not new.active or new.role<>'owner') then
  perform 1 from aura_identity.workspace where id=old.workspace_id for update;
  if not exists(select from aura_identity.membership where workspace_id=old.workspace_id and user_id<>old.user_id and active and role='owner')
   then raise exception 'Workspace requires an owner'; end if;
 end if;
 if not new.active then
  delete from aura_finance.permission where workspace_id=new.workspace_id and user_id=new.user_id;
  delete from aura_agency.assignment a using aura_agency.relationship r where r.id=a.relationship_id and r.agency_ws=new.workspace_id and a.user_id=new.user_id;
  update aura_collaboration.participant p set active=false from aura_collaboration.workspace c where c.id=p.collaboration_id and p.user_id=new.user_id
  and new.workspace_id=case p.side when 'creator' then c.creator_workspace else c.brand_workspace end;
  update aura_team.seat set state='revoked',revision=revision+1 where workspace_id=new.workspace_id and (member=new.user_id or inviter=new.user_id
    or email=(select lower(email) from auth.users where id=new.user_id)) and state in('invited','review','active','suspended');
  update aura_identity.invitation set revoked=true where workspace_id=new.workspace_id and accepted_by is null and lower(recipient_email)=(select lower(email) from auth.users where id=new.user_id);
  update aura_team.request set status='cancelled',decided_at=now() where workspace_id=new.workspace_id and status='pending' and new.user_id in(author,recipient);
 end if;
 return new;
end $$;
create trigger team_offboard before update of active,role on aura_identity.membership for each row execute function aura_team.offboard();

create function public.aura_team_index() returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=aura_identity.eligible(); mail text:=(select lower(email) from auth.users where id=u);
begin
 return jsonb_build_object('teams',(select coalesce(jsonb_agg(jsonb_build_object('id',w.id,'name',w.name,'kind',w.kind) order by w.name),'[]')
 from aura_identity.workspace w where w.status='open' and (exists(select from aura_identity.membership m where m.workspace_id=w.id and m.user_id=u and m.active)
 or exists(select from aura_team.seat s where s.workspace_id=w.id and s.member=u and aura_team.valid(s)))),
 'invitations',(select coalesce(jsonb_agg(jsonb_build_object('id',s.id,'workspace',w.id,'name',w.name,'role',s.role,'kind',s.kind,'deadline',s.deadline,'expires',s.expires)),'[]')
 from aura_team.seat s join aura_identity.workspace w on w.id=s.workspace_id
 where s.email=mail and s.state='invited' and s.deadline>now() and coalesce(s.expires>now(),true) and aura_team.manager(w.id,s.inviter)));
end $$;

create function public.aura_team(p_workspace uuid,p_action text default 'list',p_data jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 w uuid:=p_workspace; u uuid:=aura_identity.eligible(); op text:=p_action;
 target uuid:=(p_data->>'id')::uuid; b aura_identity.workspace; m aura_identity.membership;
 mail text:=(select lower(email) from auth.users where id=u);
 mgr boolean; own boolean; s aura_team.seat; q aura_team.request; x record;
 reason text:=nullif(trim(p_data->>'reason'),''); role_code text:=p_data->>'role'; days int;
 expiry timestamptz:=(p_data->>'expires')::timestamptz; document_ jsonb; caps text[]; result jsonb;
begin
 if op='list' then select * into b from aura_identity.workspace where id=w and status='open';
 else select * into b from aura_identity.workspace where id=w and status='open' for update; end if;
 if b.id is null then raise exception 'Unavailable' using errcode='42501'; end if;
 select * into m from aura_identity.membership where workspace_id=w and user_id=u and active;
 mgr:=aura_team.manager(w,u); own:=coalesce(m.role='owner',false);
 select invitation_days into days from aura_team.policy;
 if op in ('accept','decline') then
  select * into s from aura_team.seat where id=target and workspace_id=w and state='invited' and email=mail and deadline>now() and member is null for update;
  if s.id is null or s.inviter=u or not aura_team.manager(w,s.inviter) or s.expires<=now() or
   not exists(select from aura_team.resources(w) r where r.resource=s.resource and r.kind=s.kind) then raise exception 'Invitation unavailable' using errcode='42501'; end if;
  if s.role in ('finance','member') and not exists(select from aura_identity.membership where workspace_id=w and user_id=s.inviter and active and role='owner')
   then raise exception 'Unavailable' using errcode='42501'; end if;
  if op='accept' and s.role='member' then
   if b.kind='creator' or s.expires is not null then raise exception 'Unavailable'; end if;
   insert into aura_identity.membership(workspace_id,user_id,role,active) values(w,u,'member',true)
   on conflict(workspace_id,user_id) do update set role='member',active=true where not aura_identity.membership.active;
   if not found then raise exception 'Already a member'; end if;
  end if;
  if op='accept' and s.role='finance' and not aura_identity.strong(u) then raise exception 'Verify MFA'; end if;
  update aura_team.seat set state=case when op='accept' and role='member' then 'joined' when op='accept' then 'active' else 'declined' end,member=u,accepted_at=now(),revision=revision+1 where id=target;
  perform aura_team.log(w,target,op,null,jsonb_build_object('role',s.role,'resource',s.resource));
  return jsonb_build_object('accepted',op='accept');
 end if;
 if m.user_id is null and not exists(select from aura_team.seat t where t.workspace_id=w and t.member=u and aura_team.valid(t)) then
   raise exception 'Unavailable' using errcode='42501'; end if;
 if op not in ('list','comment','review','suggest','acceptTransfer','rejectTransfer') then
  if not mgr then raise exception 'Unavailable' using errcode='42501'; end if;
  if not aura_identity.strong(u) then raise exception 'Verify MFA'; end if;
 end if;
 if op in ('transfer','acceptTransfer','finance','remove','promote','demote','approveInvite','resume') or (op='invite' and role_code in ('finance','member')) then
  if not aura_team.recent(u) then raise exception 'Verify MFA'; end if;
 end if;
 if op in ('approveInvite','rejectInvite','remove','finance','transfer','acceptTransfer','rejectTransfer','promote','demote','review','comment','suspend','revoke','approve','reject') and reason is null then raise exception 'Reason required'; end if;
 if op='invite' then
  if (p_data->>'review')::boolean and not exists(select from aura_identity.membership a join auth.users person on person.id=a.user_id
    where a.workspace_id=w and a.user_id<>u and a.active and a.role in ('owner','admin') and lower(person.email)<>lower(trim(p_data->>'email')))
    then raise exception 'No second approver'; end if;
  select * into x from aura_team.resources(w) r where r.resource=target and r.kind=p_data->>'kind';
  if not found or not exists(select from aura_team.catalog c where c.code=role_code and x.kind=any(c.resources))
   or (role_code in ('finance','member') and not own) or (role_code='member' and expiry is not null) or expiry<=now() or lower(trim(p_data->>'email'))=mail then raise exception 'Invalid assignment'; end if;
  update aura_team.seat set state='revoked',revision=revision+1 where workspace_id=w and email=lower(trim(p_data->>'email')) and resource=target and role=role_code and
   (expires<=now() or (state='invited' and deadline<=now()));
  insert into aura_team.seat(workspace_id,email,inviter,role,department,resource,kind,state,deadline,expires)
   values(w,lower(trim(p_data->>'email')),u,role_code,trim(coalesce(p_data->>'department','')),target,x.kind,
   case when (p_data->>'review')::boolean then 'review' else 'invited' end,now()+make_interval(days=>days),expiry) returning * into s;
  perform aura_team.log(w,s.id,op,reason,jsonb_build_object('role',s.role,'resource',s.resource,'expires',s.expires,'state',s.state));
 elsif op in ('approveInvite','rejectInvite','resend','cancel','suspend','resume','revoke') then
  select * into s from aura_team.seat where workspace_id=w and id=target for update;
  if s.id is null or s.revision is distinct from (p_data->>'revision')::int or s.member=u or (s.role='finance' and not own and op not in ('approveInvite','rejectInvite'))
   or (op in ('approveInvite','rejectInvite') and (s.state<>'review' or s.inviter=u or s.email=mail))
   or (op='resend' and s.state<>'invited') or (op='cancel' and s.state not in ('review','invited'))
   or (op='suspend' and s.state<>'active') or (op='resume' and s.state<>'suspended')
   or (op='revoke' and s.state not in ('active','suspended'))
   or (op in ('resume','approveInvite','resend') and (s.expires<=now() or not aura_team.manager(w,s.inviter)))
   then raise exception 'Unavailable' using errcode='42501'; end if;
  update aura_team.seat set state=case op when 'approveInvite' then 'invited' when 'resend' then 'invited' when 'suspend' then 'suspended' when 'resume' then 'active' else 'revoked' end,
   deadline=case when op in ('resend','approveInvite') then now()+make_interval(days=>days) else deadline end,revision=revision+1 where id=target;
  perform aura_team.log(w,target,op,reason,jsonb_build_object('revision',s.revision,'role',s.role,'resource',s.resource));
 elsif op in ('remove','finance','promote','demote','transfer') then
  if not own or u=target or b.kind='creator' or not exists(select from aura_identity.membership where workspace_id=w and user_id=target and active and role<>'owner')
   then raise exception 'Unavailable' using errcode='42501'; end if;
  if op='remove' then update aura_identity.membership set active=false where workspace_id=w and user_id=target;
  elsif op='finance' then
   caps:=array(select jsonb_array_elements_text(p_data->'caps'));
   if cardinality(caps)>0 and not ('view'=any(caps)) then raise exception 'View required'; end if;
   perform public.aura_finance_permissions(w,target,caps);
  elsif op='transfer' then
   insert into aura_team.request(workspace_id,author,recipient,kind,version) values(w,u,target,'transfer',1);
  else
   if op='promote' and not exists(select from auth.mfa_factors where user_id=target and status='verified') then raise exception 'Recipient MFA required'; end if;
   update aura_identity.membership set role=case when op='promote' then 'admin' else 'member' end where workspace_id=w and user_id=target;
  end if;
  perform aura_team.log(w,target,op,reason,jsonb_build_object('caps',caps));
 elsif op in ('acceptTransfer','rejectTransfer','withdraw') then
  select * into q from aura_team.request where id=target and workspace_id=w and kind='transfer' and status='pending' for update;
  if q.id is null or m.user_id is null or (op='withdraw' and q.author<>u) or (op<>'withdraw' and q.recipient<>u) or b.kind='creator'
   or not exists(select from aura_identity.membership where workspace_id=w and user_id=q.author and role='owner' and active)
   then raise exception 'Unavailable' using errcode='42501'; end if;
  if op='acceptTransfer' then
   update aura_identity.membership set role='owner' where workspace_id=w and user_id=u;
   delete from aura_finance.permission where workspace_id=w and user_id=q.author;
   update aura_identity.membership set role='member' where workspace_id=w and user_id=q.author;
  end if;
  update aura_team.request set status=op,decided_at=now() where id=target;
  perform aura_team.log(w,target,op,reason,jsonb_build_object('from',q.author,'to',q.recipient));
 elsif op in ('comment','review','suggest') then
  select * into s from aura_team.seat t where t.id=target and t.workspace_id=w and t.member=u and aura_team.valid(t);
  if s.id is null or not exists(select from aura_team.catalog where code=s.role and op=any(actions))
   or (s.role='finance' and not aura_identity.strong(u)) then raise exception 'Unavailable' using errcode='42501'; end if;
  select * into x from aura_team.resources(w) r where r.resource=s.resource and r.kind=s.kind;
  if x.version is distinct from (p_data->>'revision')::int then raise exception 'Version changed'; end if;
  if op='suggest' then
   if b.kind<>'creator' or nullif(trim(p_data->>'body'),'') is null then raise exception 'Invalid draft'; end if;
   insert into aura_team.request(workspace_id,author,seat_id,kind,body,version) values(w,u,s.id,'caption',p_data->>'body',x.version);
  end if;
  perform aura_team.log(w,target,op,reason,jsonb_build_object('version',x.version,'resource',s.resource));
 elsif op in ('approve','reject') then
  select * into q from aura_team.request where id=target and workspace_id=w and status='pending' and kind='caption' and author<>u for update;
  if q.id is null then raise exception 'Unavailable'; end if;
  if op='approve' then
   select * into s from aura_team.seat t where t.id=q.seat_id and t.workspace_id=w and t.member=q.author and aura_team.valid(t);
   if s.id is null or not own or b.kind<>'creator' then raise exception 'Unavailable'; end if;
   select document into document_ from aura_studio.content_version where workspace_id=w and item_id=s.resource and revision=q.version;
   perform public.aura_content_save(w,jsonb_set(document_,'{caption}',to_jsonb(q.body)),q.version);
  end if;
  update aura_team.request set status=op,decided_at=now() where id=target;
  perform aura_team.log(w,target,op,reason,jsonb_build_object('version',q.version,'seat',q.seat_id));
 elsif op is distinct from 'list' then raise exception 'Invalid action';
 end if;
 if op<>'list' then return jsonb_build_object('changed',true); end if;

 select jsonb_build_object('id',w,'name',b.name,'kind',b.kind,'me',u,'manager',mgr,'owner',own,'strong',aura_identity.strong(u),'recent',aura_team.recent(u),
 'catalog',(select jsonb_agg(to_jsonb(c) order by code) from aura_team.catalog c),
 'resources',case when mgr then (select coalesce(jsonb_agg(to_jsonb(r)-'summary' order by r.title),'[]') from aura_team.resources(w) r where own or r.kind not in ('Budget','Invoice','Workspace')) else '[]'::jsonb end,
 'members',(select coalesce(jsonb_agg(jsonb_build_object('id',a.user_id,'name',p.full_name,'role',a.role,
 'caps',case when own and b.kind='brand' then coalesce(f.capabilities,'{}') else '{}'::text[] end) order by a.role='owner' desc,p.full_name),'[]')
 from aura_identity.membership a join aura_identity.profile p on p.user_id=a.user_id
 left join aura_finance.permission f on f.workspace_id=w and f.user_id=a.user_id
 where a.workspace_id=w and a.active and (mgr or a.user_id=u)),
 'seats',(select coalesce(jsonb_agg(jsonb_build_object('id',t.id,'name',coalesce(p.full_name,t.email),'email',t.email,'role',t.role,'department',t.department,
 'kind',t.kind,'title',coalesce(r.title,'Unavailable'),'state',case when t.state in ('revoked','declined') then t.state
 when t.expires<=now() or (t.state='invited' and t.deadline<=now()) then 'expired'
 when t.state='active' and not aura_team.valid(t) then 'blocked' else t.state end,
 'member',t.member,'inviter',t.inviter,'revision',t.revision,'deadline',t.deadline,'expires',t.expires,
 'mine',t.member=u,'canReview',t.inviter<>u and t.email<>mail and mgr,
 'summary',case when t.member=u and aura_team.valid(t) then r.summary end,'version',r.version) order by t.created_at desc),'[]')
 from aura_team.seat t left join aura_identity.profile p on p.user_id=t.member
 left join aura_team.resources(w) r on r.resource=t.resource and r.kind=t.kind
 where t.workspace_id=w and t.state not in ('joined','revoked','declined') and (mgr or (t.member=u and aura_team.valid(t) and (t.role<>'finance' or aura_identity.strong(u))))),
 'requests',(select coalesce(jsonb_agg(jsonb_build_object('id',a.id,'name',p.full_name,'kind',a.kind,'author',a.author,'recipient',a.recipient,'body',a.body,
 'title',coalesce(r.title,b.name),'version',a.version) order by a.created_at desc),'[]') from aura_team.request a
 join aura_identity.profile p on p.user_id=a.author left join aura_team.seat t on t.id=a.seat_id
 left join aura_team.resources(w) r on r.resource=t.resource and r.kind=t.kind
 where a.workspace_id=w and a.status='pending' and (own or a.recipient=u)),
 'history',case when mgr then (select coalesce(jsonb_agg(h order by h.id desc),'[]') from
 (select e.id,e.action,e.at,e.reason,e.details,p.full_name as name,coalesce(t.email,other.full_name) as subject from aura_team.history e
 join aura_identity.profile p on p.user_id=e.actor left join aura_team.seat t on t.id=e.subject left join aura_identity.profile other on other.user_id=e.subject
 where e.workspace_id=w order by e.id desc limit 100) h) else '[]'::jsonb end) into result;
 return result;
end $$;
revoke all on all functions in schema aura_team from public,anon,authenticated;
revoke all on function public.aura_team_index(),public.aura_team(uuid,text,jsonb) from public,anon;
grant execute on function public.aura_team_index(),public.aura_team(uuid,text,jsonb) to authenticated;
-- Only direct members can enter M25. Guest-only invitations stay in the verified Teams inbox.
alter function aura_notice.source(uuid,uuid,text,boolean,boolean,date,text) rename to source_before_teams;
create function aura_notice.source(w uuid,u uuid,k text,manager boolean,finance boolean,today date,zone text)
returns table(id text,category text,priority text,title text,stamp timestamptz,path text,thread text)
language sql stable set search_path='' as $$
 select * from aura_notice.source_before_teams(w,u,k,manager,finance,today,zone)
 union all
 select 'team:request:'||q.id,case when q.kind='transfer' then 'Security' else 'Collaborations' end,'high',
 case q.kind when 'transfer' then 'Workspace ownership offered to you' else 'A caption suggestion needs review' end,
 q.created_at,'/team?w='||w,null
 from aura_team.request q where q.workspace_id=w and q.status='pending' and q.author<>u
 and ((q.kind='transfer' and q.recipient=u) or (q.kind='caption' and manager and k='creator'
 and exists(select from aura_team.seat t where t.id=q.seat_id and aura_team.valid(t))))
 union all
 select 'team:invite:'||s.id,'Security','high','A team invitation needs approval',s.created_at,'/team?w='||w,null
 from aura_team.seat s where s.workspace_id=w and manager and s.state='review' and s.inviter<>u
 and coalesce(s.expires>now(),true) and s.email<>(select lower(email) from auth.users where id=u)
 and aura_team.manager(w,s.inviter)
$$;
revoke all on function aura_notice.source(uuid,uuid,text,boolean,boolean,date,text) from public,anon,authenticated;
commit;
