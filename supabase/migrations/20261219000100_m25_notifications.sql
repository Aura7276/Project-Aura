begin;
create schema aura_notice;
revoke all on schema aura_notice from public,anon,authenticated;

create table aura_notice.preference (
 workspace_id uuid, user_id uuid, zone text not null, quiet_start time, quiet_end time,
 cadence text not null check(cadence in ('instant','daily','weekly')),
 disabled text[] not null, muted text[] not null default '{}',
 primary key(workspace_id,user_id),
 foreign key(workspace_id,user_id) references aura_identity.membership on delete cascade
);
-- First in-app release doubles as a minimal delivery record. No event bodies or destinations copied.
create table aura_notice.receipt (
 workspace_id uuid, user_id uuid, event_key text, delivered_at timestamptz not null default now(),
 seen boolean not null default false, saved boolean not null default false, opened_at timestamptz,
 primary key(workspace_id,user_id,event_key),
 foreign key(workspace_id,user_id) references aura_identity.membership on delete cascade
);
create table aura_notice.access_change (
 id bigint generated always as identity primary key, workspace_id uuid not null, user_id uuid not null,
 at timestamptz not null default now(),
 foreign key(workspace_id,user_id) references aura_identity.membership on delete cascade
);
create index notice_access_by_member on aura_notice.access_change(workspace_id,user_id);
create function aura_notice.changed() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into aura_notice.access_change(workspace_id,user_id) values(new.workspace_id,new.user_id);
 return new;
end $$;
create trigger notice_role after update of role,active on aura_identity.membership
 for each row when (new.active and (old.role<>new.role or not old.active)) execute function aura_notice.changed();
alter table aura_notice.access_change enable row level security;
alter table aura_notice.preference enable row level security;
alter table aura_notice.receipt enable row level security;
revoke all on all tables in schema aura_notice from public,anon,authenticated;

create function aura_notice.release_at(stamp timestamptz, priority text, pref aura_notice.preference)
returns timestamptz language plpgsql stable set search_path='' as $$
declare t timestamp:=stamp at time zone pref.zone;
begin
 if priority='critical' then return stamp; end if;
 if priority='normal' and pref.cadence<>'instant' then
  t:=case when pref.cadence='weekly' then date_trunc('week',t)+interval '1 week' else date_trunc('day',t)+interval '1 day' end;
 end if;
 if pref.quiet_start<pref.quiet_end and t::time>=pref.quiet_start and t::time<pref.quiet_end then
  t:=t::date+pref.quiet_end;
 elsif pref.quiet_start>pref.quiet_end then
  if t::time>=pref.quiet_start then t:=(t::date+1)+pref.quiet_end;
  elsif t::time<pref.quiet_end then t:=t::date+pref.quiet_end; end if;
 end if;
 return greatest(stamp,t at time zone pref.zone);
end $$;

-- Rebuild visibility on every read and mutation, including deep-link opens.
create function aura_notice.source(w uuid,u uuid,k text,manager boolean,finance boolean,today date,zone text)
returns table(id text,category text,priority text,title text,stamp timestamptz,path text,thread text)
language sql stable set search_path='' as $$
 with collaborations as (
  select c.*, manager or p.can_review as reviewer
  from aura_collaboration.workspace c
  left join aura_collaboration.participant p on p.collaboration_id=c.id and p.user_id=u and p.active and p.side=k
  where w in (c.creator_workspace,c.brand_workspace) and (manager or p.user_id is not null)
  and not exists(select from aura_identity.membership m where m.user_id=u and m.active
   and m.workspace_id in(c.creator_workspace,c.brand_workspace) and m.workspace_id<>w)
 ), assigned as (
  select r.*,g.scopes,g.contracting,g.granted_at,a.assigned_at,a.role
  from aura_agency.relationship r join aura_agency.assignment a on a.relationship_id=r.id and a.user_id=u
  join aura_agency.grant_ g on g.relationship_id=r.id and g.ended_at is null and g.expires_at>now()
  join aura_identity.workspace client on client.id=r.client_ws and client.status='open'
  where k='agency' and r.agency_ws=w and r.status='active'
  and exists(select from aura_agency.verification v where v.workspace_id=w and v.status='verified')
 )
 select 'auth:'||e.id,'Security','critical',case e.payload->>'action'
  when 'login' then 'New sign-in to your account' when 'user_recovery_requested' then 'Password recovery requested'
  when 'factor_enrolled' then 'Two-step verification added' when 'factor_unenrolled' then 'Two-step verification removed'
  else 'Your sign-in details changed' end,e.created_at,'/security',null::text
 from auth.audit_log_entries e where e.payload->>'actor_id'=u::text
 and e.payload->>'action' in ('login','user_recovery_requested','factor_enrolled','factor_unenrolled','user_modified')
 and e.id is not null and e.created_at is not null
 union all
 select 'role:'||e.id,'Security','critical','Your workspace access changed',e.at,'/workspaces',null
 from aura_notice.access_change e where e.workspace_id=w and e.user_id=u
 union all
 select 'delegation:'||g.id||case when g.ended_at is not null then ':ended' when g.expires_at<=now() then ':expired' else ':active' end,'Security','critical',
 case when g.ended_at is not null then 'Agency access changed' when g.expires_at<=now() then 'Agency access expired' else 'Agency access granted' end,
 coalesce(g.ended_at,case when g.expires_at<=now() then g.expires_at else g.granted_at end),
 '/'||k||'/agencies'||case when k='brand' then '?w='||w else '' end,null
 from aura_agency.grant_ g join aura_agency.relationship r on r.id=g.relationship_id
 where r.client_ws=w and manager
 union all
 select 'client-review:'||a.id,'Collaborations','high','Agency work awaiting your approval',
 a.internal_at,'/'||k||'/agencies'||case when k='brand' then '?w='||w else '' end,null
 from aura_agency.approval a join aura_agency.relationship r on r.id=a.relationship_id
 where r.client_ws=w and manager and r.status='active' and a.client_status='pending' and a.internal_status='approved'
 and exists(select from aura_agency.grant_ g where g.relationship_id=r.id and g.ended_at is null and g.expires_at>now())
 union all
 select 'agreement:'||c.id,'Collaborations','high','Agreement ready to review',c.created_at,'/collaborations/'||c.id,null
 from collaborations c where manager and c.document->>'status'='Agreement pending'
 and not exists(select from jsonb_array_elements(c.document->'agreements'->-1->'acceptances') x where x->>'side'=k)
 union all
 select 'apply:'||n.id,'Opportunities',case when n.kind in ('deadline','proposal') then 'high' else 'normal' end,
 left(n.title,200),n.created_at,
 case when n.link ~ '^(/creator/(applications|invitations|enquiries)|/brand/applications)/[a-f0-9-]{36}$' and split_part(n.link,'/',2)=k then n.link
 when k='brand' then '/brand/inbox' else '/creator/applications' end || case when k='brand' then '?w='||w else '' end,
 case when n.link ~ '/[a-f0-9-]{36}$' then 'apply:'||md5(n.link) end
 from aura_apply.notification n where n.workspace_id=w and manager and k in ('creator','brand')
 union all
 select 'market:'||n.id,'Opportunities','normal',case n.kind when 'new_match' then 'New campaign activity'
 when 'campaign_closed' then 'A campaign has closed' else 'Campaign details changed' end,n.created_at,
 '/creator/marketplace/alerts','market:'||n.campaign_id
 from aura_market.notification n where n.workspace_id=w and k='creator'
 union all
 select 'signal:'||a.id,'Trends','normal',s.title,a.delivered_at,'/creator/trends',null
 from aura_pilot.trend_alert a join aura_pilot.trend_signal s on s.id=a.signal_id
 join aura_pilot.alert_preference b on b.workspace_id=a.workspace_id and b.opted_in
 join aura_pilot.configuration cfg on cfg.singleton and cfg.enabled and cfg.niche=s.niche
 where k='creator' and a.workspace_id=w and s.expires_at>now() and s.source_ref=any(cfg.trend_source_refs)
 and s.confidence>=cfg.trend_min_confidence and s.observed_at>=now()-make_interval(hours=>cfg.trend_max_age_hours)
 and (select count(distinct x->>'account') from jsonb_array_elements(s.examples) x)>=cfg.trend_min_accounts
 union all
 select 'actions:'||d.local_date,'Growth','normal',case when count(*)=1 then 'One action left today' else count(*)||' actions left today' end,
 min(d.created_at),'/creator/actions',null from aura_studio.daily_action d
 where k='creator' and d.workspace_id=w and d.status='pending' and d.local_date=today group by d.local_date
 union all
 select 'milestone:'||m.code,'Milestones','normal',case m.code when 'first_action_completed' then 'First action complete'
 when 'first_observation_recorded' then 'First progress update logged' when 'first_idea_captured' then 'First idea saved'
 else 'Your studio is ready' end,m.achieved_at,'/creator/progress',null
 from aura_studio.milestone_event m where k='creator' and m.workspace_id=w
 and not exists(select from aura_studio.dashboard_pref p where p.workspace_id=w and p.user_id=u and not p.gamification_enabled)
 union all
 select 'work:'||c.id||':'||e.request_id,'Collaborations',
 case when e.command->>'type' in ('dispute','accept','change','respond','resolve','confirmResolution','evidence') then 'high' else 'normal' end,
 case e.command->>'type' when 'submit' then 'A submission is ready for review' when 'review' then coalesce(e.command->>'decision','Review received')
 when 'message' then 'New collaboration message' when 'accept' then 'Agreement accepted' when 'change' then 'Agreement change proposed'
 when 'respond' then 'Response to a proposed change' when 'dispute' then 'A dispute was opened'
 when 'resolve' then 'Resolution proposed' when 'confirmResolution' then 'Resolution confirmed'
 when 'fulfil' then 'Delivery recorded' else 'Collaboration updated' end,
 e.at,'/collaborations/'||c.id,'work:'||c.id
 from collaborations c join aura_collaboration.event e on e.collaboration_id=c.id
 where e.actor<>u and (e.command->>'type'<>'submit' or c.reviewer)
 union all
 select 'due:'||c.id||':'||(d->>'id')||':'||(d->>'due')||':'||least(today-(d->>'due')::date,1),
 'Collaborations','high',case when d->>'review'='Revision requested' then 'Revision' else 'Deliverable' end||
 case when d->>'due'<today::text then ' overdue' when d->>'due'=today::text then ' due today' else ' due tomorrow' end,
 greatest(c.created_at,least(today,(d->>'due')::date+1)::timestamp at time zone zone),'/collaborations/'||c.id,null
 from collaborations c cross join lateral jsonb_array_elements(c.document->'deliverables') d
 where c.document->>'status'='Active' and d->>'fulfilment' is null and d->>'due'<=(today+1)::text and d->>'id' is not null
 union all
 select 'payment:'||c.id||':'||e.request_id,'Payments','high',case e.command->>'decision'
 when 'Confirmed' then 'Payment confirmed' when 'Disputed' then 'Payment disputed' else 'Payment report updated' end,
 e.at,'/collaborations/'||c.id||'/payments',null
 from collaborations c join aura_commercial.report_event e on e.collaboration_id=c.id where manager and e.actor<>u
 union all
 select 'agency:'||e.id,'Clients','normal','Client workspace updated',e.at,'/agency/clients/'||r.id||'?w='||w,'client:'||r.id
 from assigned r join aura_agency.activity e on e.agency_ws=w and e.client_ws=r.client_ws
 where e.at>=greatest(r.granted_at,r.assigned_at) and e.scope=any(r.scopes) and (not e.contracting or r.contracting) and e.actor<>u
 union all
 select 'approval:'||a.id,'Clients','high','Client work awaiting review',a.requested_at,'/agency/approvals?w='||w,null
 from assigned r join aura_agency.approval a on a.relationship_id=r.id where a.internal_status='pending'
 and a.requested_by<>u and a.requested_at>=greatest(r.granted_at,r.assigned_at) and r.role='manager' and manager
 union all
 select 'hold:'||h.id,'Opportunities','high','A reserved place expires soon',
 greatest(h.created_at,h.expires_at-interval '1 day'),'/'||k||'/applications/'||h.application_id||case when k='brand' then '?w='||w else '' end,null
 from aura_selection.hold h where w in(h.brand_workspace_id,h.creator_workspace_id) and manager
 and h.status='held' and h.expires_at>now() and h.expires_at<=now()+interval '1 day'
 union all
 select 'social:'||date_trunc('week',today::timestamp)::date,'Growth','normal','Refresh your social metrics',
 date_trunc('week',today::timestamp) at time zone zone,'/creator/socials',null
 where case when k='creator' then jsonb_array_length(public.aura_social_reminders(w)->'due')>0 else false end
 union all
 select 'verification:'||v.id,'Security','high',case v.decision when 'approved' then 'Social account verified'
 when 'needs_evidence' then 'Verification needs more evidence' when 'revoked' then 'Verification revoked' else 'Verification declined' end,
 v.decided_at,'/creator/socials/'||c.account_id||'/verify',null
 from aura_social.review_decision v join aura_social.ownership_claim c on c.id=v.claim_id
 where k='creator' and c.workspace_id=w and c.claimant=u
 union all
 select 'schedule:'||v.item_id||':'||(v.document->>'day'),'Growth','normal',
 case when v.document->>'day'=today::text then 'Content scheduled for today' else 'Content scheduled for tomorrow' end,
 greatest(v.saved_at,((v.document->>'day')::date-1)::timestamp at time zone zone),'/creator/content',null
 from (select distinct on(item_id) * from aura_studio.content_version where workspace_id=w and k='creator' order by item_id,revision desc) v
 where v.document->>'day' in (today::text,(today+1)::text) and coalesce(v.document->>'published','')=''
 union all
 select 'invoice:'||e.request_id,'Payments','high',case e.command->>'type' when 'issue' then 'Invoice issued' else 'Invoice cancelled' end,
 e.at,'/creator/invoices',null from aura_commercial.event e where k='creator' and e.workspace_id=w and e.command->>'type' in ('issue','cancelInvoice')
 union all
 select 'bill:'||e.request_id,'Payments','high',case e.command->>'type' when 'invoice' then 'Invoice received' else 'Invoice review completed' end,
 e.at,'/brand/finance?w='||w,null from aura_finance.event e where finance and e.workspace_id=w and e.command->>'type' in ('invoice','invoiceReview')
 union all
 select 'balance:'||(o->>'id')||':'||(o->>'due')||':'||least(today-(o->>'due')::date,1),'Payments','high',
 case when o->>'due'<today::text then 'External payment overdue' when o->>'due'=today::text then 'External payment due today' else 'External payment due tomorrow' end,
 least(today,(o->>'due')::date+1)::timestamp at time zone zone,case when k='brand' then '/brand/finance?w='||w else '/creator/earnings' end,null
 from (select document from aura_commercial.ledger where k='creator' and workspace_id=w
 union all select document from aura_finance.ledger where finance and workspace_id=w) l
 cross join lateral jsonb_array_elements(l.document->'obligations') o
 where o->>'due' between '1900-01-01' and (today+1)::text and pg_input_is_valid(o->>'due','date')
 and case when k='brand' then (o->>'amount')::numeric>aura_finance.paid(l.document,o->>'id')
 else aura_commercial.balance(l.document,o->>'id')>0 end
 union all
 select 'budget:'||(b->>'id')||':'||(l.document#>>'{settings,alert}'),'Payments','high','Budget threshold reached',
 e.at,'/brand/finance?w='||w,null from aura_finance.ledger l cross join lateral jsonb_array_elements(l.document->'budgets') b
 cross join lateral (select max(at) as at from aura_finance.event where workspace_id=w) e
 where finance and l.workspace_id=w and b->>'status'='Approved' and (b->>'amount')::numeric>0
 and (select coalesce(sum((o->>'amount')::numeric),0) from jsonb_array_elements(l.document->'obligations') o where o->>'budget'=b->>'id')
 + (select coalesce(sum((d->>'amount')::numeric),0) from jsonb_array_elements(l.document->'budgets') d where d->>'parent'=b->>'id' and d->>'status'='Approved')
 >= (b->>'amount')::numeric*(l.document#>>'{settings,alert}')::numeric/100
$$;

create function public.aura_notifications(p_workspace uuid,p_action text default 'list',p_payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=aura_identity.eligible(); w uuid:=p_workspace; k text; mgr boolean; pref aura_notice.preference;
 items jsonb; ids text[]; destination text; topic text; initial_zone text; local_day date;
begin
 select b.kind,m.role in ('owner','admin') into k,mgr from aura_identity.workspace b
 join aura_identity.membership m on m.workspace_id=b.id and m.user_id=u and m.active
 where b.id=w and b.status='open' and (b.kind<>'creator' or m.role='owner')
 for share of m,b;
 if not found then raise exception 'Unavailable' using errcode='42501'; end if;
 if k='creator' then
  perform aura_studio.own(w,false);
  select timezone into initial_zone from aura_studio.dashboard_pref where workspace_id=w and user_id=u;
 end if;
 insert into aura_notice.preference(workspace_id,user_id,zone,cadence,disabled)
 values(w,u,coalesce(initial_zone,'Asia/Kolkata'),'instant','{}') on conflict do nothing;
 select * into strict pref from aura_notice.preference where workspace_id=w and user_id=u for update;
 if p_action='settings' then
  if not exists(select from pg_timezone_names where name=p_payload->>'zone') or jsonb_typeof(p_payload->'disabled') is distinct from 'array'
    or jsonb_array_length(p_payload->'disabled')>5 then raise exception 'Invalid settings'; end if;
  pref.zone:=p_payload->>'zone';
  pref.cadence:=p_payload->>'cadence';
  pref.disabled:=array(select jsonb_array_elements_text(p_payload->'disabled'));
  pref.quiet_start:=nullif(p_payload->>'start','')::time;
  pref.quiet_end:=nullif(p_payload->>'end','')::time;
  if not (pref.disabled <@ array['Growth','Milestones','Opportunities','Collaborations','Clients'])
   or (pref.quiet_start is null)<>(pref.quiet_end is null) or pref.quiet_start=pref.quiet_end then raise exception 'Invalid settings'; end if;
  update aura_notice.preference set zone=pref.zone,cadence=pref.cadence,quiet_start=pref.quiet_start,quiet_end=pref.quiet_end,
   disabled=pref.disabled where user_id=u and workspace_id=w;
 elsif p_action='unmute' then
  pref.muted:=array_remove(pref.muted,p_payload->>'thread');
  update aura_notice.preference set muted=pref.muted where user_id=u and workspace_id=w;
 elsif p_action not in ('read','unread','save','unsave','open','mute','list') then raise exception 'Invalid operation';
 end if;
 local_day:=(now() at time zone pref.zone)::date;
 if k='creator' and p_action='list' and exists(select from aura_pilot.alert_preference where workspace_id=w and opted_in)
 then perform public.aura_pilot_alert_inbox(w); end if;
 select coalesce(jsonb_agg(to_jsonb(s)),'[]') into items
 from aura_notice.source(w,u,k,mgr,k='brand' and (mgr or exists(select from aura_finance.permission f where f.workspace_id=w and f.user_id=u and 'view'=any(f.capabilities))),local_day,pref.zone) s
 left join aura_notice.receipt r on r.workspace_id=w and r.user_id=u and r.event_key=s.id
 where s.stamp<=now() and (r.event_key is not null or (
   (s.priority<>'normal' or (s.category<>all(pref.disabled) and coalesce(s.thread,'')<>all(pref.muted)))
   and aura_notice.release_at(s.stamp,case when s.id like 'social:%' or s.id like 'actions:%' or s.id like 'schedule:%' then 'timed' else s.priority end,pref)<=now()));
 insert into aura_notice.receipt(workspace_id,user_id,event_key)
 select w,u,x->>'id' from jsonb_array_elements(items) x on conflict do nothing;
 if p_action in ('read','unread','save','unsave','mute','open') then
  ids:=array(select jsonb_array_elements_text(p_payload->'ids'));
  if cardinality(ids) not between 1 and 500 or (p_action not in ('read','unread') and cardinality(ids)<>1)
    or (select count(*) from jsonb_array_elements(items) x where x->>'id'=any(ids))<>cardinality(ids)
    then raise exception 'Unavailable' using errcode='42501'; end if;
  if p_action='mute' then
   select x->>'thread' into topic from jsonb_array_elements(items) x where x->>'id'=ids[1] and x->>'priority'='normal';
   if topic is null then raise exception 'Cannot mute this alert'; end if;
   if topic<>all(pref.muted) then
    pref.muted:=array_append(pref.muted,topic);
    update aura_notice.preference set muted=pref.muted where user_id=u and workspace_id=w;
   end if;
  else
   if p_action='open' then select x->>'path' into destination from jsonb_array_elements(items) x where x->>'id'=ids[1]; end if;
   update aura_notice.receipt set seen=case when p_action in ('read','open') then true when p_action='unread' then false else seen end,
    saved=case when p_action='save' then true when p_action='unsave' then false else saved end,
    opened_at=case when p_action='open' then now() else opened_at end
    where workspace_id=w and user_id=u and event_key=any(ids);
  end if;
 end if;
 return jsonb_build_object('destination',destination,'kind',k,'settings',jsonb_build_object(
  'zone',pref.zone,'cadence',pref.cadence,'disabled',pref.disabled,'muted',pref.muted,
  'start',coalesce(to_char(pref.quiet_start,'HH24:MI'),''),'end',coalesce(to_char(pref.quiet_end,'HH24:MI'),'')),
  'items',(select coalesce(jsonb_agg((x-'path')||jsonb_build_object('seen',r.seen,'saved',r.saved)
  order by (x->>'stamp')::timestamptz desc,x->>'id'),'[]')
  from jsonb_array_elements(items) x join aura_notice.receipt r on r.event_key=x->>'id' and r.workspace_id=w and r.user_id=u));
end $$;
revoke all on all functions in schema aura_notice from public,anon,authenticated;
revoke all on function public.aura_notifications(uuid,text,jsonb) from public,anon;
grant execute on function public.aura_notifications(uuid,text,jsonb) to authenticated;
commit;
