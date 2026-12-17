begin;
create schema aura_billing;
revoke all on schema aura_billing from public,anon,authenticated;

-- Commercial switches are independent of permission checks. No paid defaults.
create table aura_billing.rollout(
 singleton boolean primary key default true check(singleton),
 trials boolean not null default false, prices boolean not null default false,
 metering boolean not null default false, subscriptions boolean not null default false,
 grace_days integer check(grace_days>=0), hold_seconds integer not null default 300 check(hold_seconds>0)
);
insert into aura_billing.rollout default values;
create table aura_billing.plan(
 code text primary key, kind text not null check(kind in ('creator','brand','agency')),
 label text not null, position int not null, trial_days int check(trial_days>0),
 unique(kind,position)
);
insert into aura_billing.plan(code,kind,label,position) values
 ('creator_free','creator','Creator Free',0),('creator_pro','creator','Creator Pro',1),
 ('brand_free','brand','Brand Free',0),('brand_growth','brand','Brand Growth',1),
 ('brand_pro','brand','Brand Pro',2),('brand_enterprise','brand','Brand Enterprise',3),
 ('agency_basic','agency','Agency Basic',0),('agency_pro','agency','Agency Pro',1),
 ('agency_enterprise','agency','Agency Enterprise',2);
create table aura_billing.price(
 id uuid primary key default gen_random_uuid(), plan text not null references aura_billing.plan,
 cadence text not null check(cadence in ('monthly','annual')), currency text not null default 'INR' check(currency ~ '^[A-Z]{3}$'),
 effective timestamptz not null, until_at timestamptz check(until_at>effective),
 amount bigint not null check(amount>0), discount bigint not null default 0 check(discount between 0 and amount),
 tax bigint not null check(tax>=0), renewal bigint not null check(renewal>0),
 unique(plan,cadence,currency,effective)
);
create table aura_billing.subscription(
 workspace_id uuid primary key references aura_identity.workspace, plan text not null references aura_billing.plan,
 state text not null check(state in ('trial','active','grace','ending','expired')),
 starts timestamptz not null, ends timestamptz not null check(ends>starts), price_id uuid references aura_billing.price,
 external_ref text unique, last_event bigint, check(state='trial' or state='expired' or (price_id is not null and external_ref is not null))
);
create table aura_billing.trial(
 workspace_id uuid primary key references aura_identity.workspace, actor uuid not null references auth.users,
 plan text not null references aura_billing.plan, started timestamptz not null default now(), unique(actor,plan)
);
create table aura_billing.interest(
 workspace_id uuid primary key references aura_identity.workspace, actor uuid not null references auth.users,
 plan text not null references aura_billing.plan, cadence text not null check(cadence in ('monthly','annual')),
 updated timestamptz not null default now()
);
create table aura_billing.entitlement(
 plan text references aura_billing.plan, capability text check(capability in ('ai','reports','storage','campaigns','clients','seats','analytics','outreach')),
 units bigint not null check(units>=0), primary key(plan,capability)
);
create table aura_billing.exception(
 id uuid primary key default gen_random_uuid(), workspace_id uuid not null references aura_identity.workspace,
 capability text not null, units bigint not null check(units>=0), issued_by uuid not null references auth.users,
 reason text not null check(length(trim(reason)) between 3 and 300), starts timestamptz not null, ends timestamptz not null check(ends>starts),
 unique(workspace_id,capability,starts)
);
create table aura_billing.activity(
 id bigint generated always as identity primary key, workspace_id uuid not null references aura_identity.workspace,
 actor uuid references auth.users, action text not null, plan text references aura_billing.plan, at timestamptz not null default now()
);
create index billing_timeline on aura_billing.activity(workspace_id,id desc);
create table aura_billing.statement(
 workspace_id uuid not null references aura_identity.workspace, provider text not null, event_id text not null,
 sequence_no bigint not null, external_ref text not null, price_id uuid not null references aura_billing.price,
 kind text not null check(kind in ('paid','failed','ending','expired','refund')),
 amount bigint not null check(amount>=0), reference text not null check(length(reference) between 1 and 100),
 starts timestamptz not null, ends timestamptz not null, received timestamptz not null default now(),
 primary key(provider,event_id),unique(workspace_id,sequence_no)
);
create table aura_billing.cost(
 operation text primary key, units integer not null check(units>0)
);
create table aura_billing.usage(
 workspace_id uuid references aura_identity.workspace, request_id uuid, operation text not null references aura_billing.cost,
 period date not null, units integer not null check(units>0), status text not null check(status in ('held','used','released')),
 expires timestamptz not null, primary key(workspace_id,request_id)
);
create index billing_period on aura_billing.usage(workspace_id,period);
do $$ declare t text;begin
 foreach t in array array['rollout','plan','price','subscription','trial','interest','entitlement','exception','activity','statement','cost','usage']
 loop execute format('alter table aura_billing.%I enable row level security',t); end loop;
end $$;
revoke all on all tables in schema aura_billing from public,anon,authenticated;

create function aura_billing.current_plan(w uuid) returns text language sql stable set search_path='' as $$
 select coalesce((select s.plan from aura_billing.subscription s join aura_billing.plan p on p.code=s.plan
 where s.workspace_id=w and s.state<>'expired' and s.starts<=now() and s.ends>now() and p.kind=b.kind),
 (select code from aura_billing.plan where kind=b.kind and position=0))
 from aura_identity.workspace b where b.id=w
$$;
create function aura_billing.allowance(w uuid,k text) returns bigint language sql stable set search_path='' as $$
 select coalesce((select units from aura_billing.exception where workspace_id=w and capability=k and starts<=now() and ends>now() order by starts desc limit 1),
 (select units from aura_billing.entitlement where plan=aura_billing.current_plan(w) and capability=k))
$$;

-- Trusted AI worker only. A user cannot declare a cost or attest to their own output.
create function public.aura_credit_event(p_workspace uuid,p_request uuid,p_operation text,p_action text)
returns text language plpgsql security definer set search_path='' as $$
declare w uuid:=p_workspace; r aura_billing.usage; bucket date:=date_trunc('month',now() at time zone 'UTC')::date;
 cost int; cap bigint; cfg aura_billing.rollout;
begin
 select * into strict cfg from aura_billing.rollout;
 perform pg_advisory_xact_lock(hashtextextended('billing:'||w,0));
 select * into r from aura_billing.usage where workspace_id=w and request_id=p_request for update;
 if found then
  if r.operation is distinct from p_operation then raise exception 'Request conflict'; end if;
  if r.status='held' and (r.expires<=clock_timestamp() or p_action in ('success','failure')) then
   update aura_billing.usage set status=case when p_action='success' and expires>clock_timestamp() then 'used' else 'released' end
    where workspace_id=w and request_id=p_request returning * into r;
  end if;
  return r.status;
 end if;
 if p_action is distinct from 'hold' then raise exception 'Unknown request'; end if;
 if not cfg.metering then return 'disabled'; end if;
 if not exists(select from aura_identity.workspace where id=w and status='open') then raise exception 'Unavailable'; end if;
 select units into cost from aura_billing.cost where operation=p_operation;
 cap:=aura_billing.allowance(w,'ai');
 if cost is null or cap is null then return 'unconfigured'; end if;
 if cost+(select coalesce(sum(units),0) from aura_billing.usage where workspace_id=w and period=bucket and
 (status='used' or (status='held' and expires>clock_timestamp())))>cap then return 'exhausted'; end if;
 insert into aura_billing.usage values(w,p_request,p_operation,bucket,cost,'held',clock_timestamp()+make_interval(secs=>cfg.hold_seconds));
 return 'held';
end $$;

-- Internal adapter boundary. Only a trusted service after provider verification
-- and owner-authorized subscription setup may reconcile the existing reference.
create function public.aura_billing_reconcile(p_workspace uuid,p_provider text,p_event text,p_seq bigint,p_ref text,p_price uuid,p_kind text,
 p_amount bigint,p_reference text,p_start timestamptz,p_end timestamptz)
returns text language plpgsql security definer set search_path='' as $$
declare w uuid:=p_workspace; sub aura_billing.subscription; item aura_billing.price; cfg aura_billing.rollout; prior aura_billing.statement;
begin
 select * into strict cfg from aura_billing.rollout;
 if not cfg.subscriptions or nullif(trim(p_provider),'') is null or nullif(trim(p_event),'') is null then raise exception 'Billing disabled'; end if;
 perform pg_advisory_xact_lock(hashtextextended('billing:'||w,0));
 select * into prior from aura_billing.statement where provider=p_provider and event_id=p_event;
 if found then
  if row(prior.workspace_id,prior.sequence_no,prior.external_ref,prior.price_id,prior.kind,prior.amount,prior.reference,prior.starts,prior.ends)
   is distinct from row(w,p_seq,p_ref,p_price,p_kind,p_amount,p_reference,p_start,p_end) then raise exception 'Event conflict'; end if;
  return 'duplicate';
 end if;
 select * into strict sub from aura_billing.subscription where workspace_id=w and external_ref=p_ref and price_id=p_price for update;
 select * into strict item from aura_billing.price where id=p_price and plan=sub.plan;
 if p_seq<=coalesce(sub.last_event,-1) or p_start>=p_end or (p_kind='paid' and p_amount<>item.amount-item.discount+item.tax)
 or (p_kind='failed' and cfg.grace_days is null)
 or (p_kind='refund' and (p_amount=0 or p_amount>(select coalesce(sum(case when kind='paid' then amount when kind='refund' then -amount else 0 end),0)
    from aura_billing.statement where workspace_id=w and external_ref=p_ref and price_id=p_price and provider=p_provider))) or (p_kind in ('failed','expired','ending') and p_amount<>0)
 then raise exception 'Event needs review'; end if;
 insert into aura_billing.statement(workspace_id,provider,event_id,sequence_no,external_ref,price_id,kind,amount,reference,starts,ends)
 values(w,p_provider,p_event,p_seq,p_ref,p_price,p_kind,p_amount,p_reference,p_start,p_end);
 update aura_billing.subscription set last_event=p_seq,
 state=case p_kind when 'paid' then 'active' when 'failed' then case when cfg.grace_days=0 then 'expired' else 'grace' end when 'refund' then sub.state else p_kind end,
 starts=case when p_kind='paid' then p_start else sub.starts end,
 ends=case p_kind when 'paid' then p_end when 'failed' then greatest(sub.ends,p_start+make_interval(days=>cfg.grace_days)) else sub.ends end
 where workspace_id=w;
 insert into aura_billing.activity(workspace_id,action,plan) values(w,p_kind,sub.plan);
 return 'recorded';
end $$;

create function public.aura_billing_workspace(p_workspace uuid,p_action text default 'read',p_plan text default null,p_cadence text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare w uuid:=p_workspace; u uuid:=aura_identity.eligible(); b aura_identity.workspace; member_role text;
 cfg aura_billing.rollout; sub aura_billing.subscription; selected aura_billing.plan; current_code text;
 month_start date:=date_trunc('month',now() at time zone 'UTC')::date; usage_rows jsonb; can_trial boolean; request_limit int; request_count int;
begin
 select * into b from aura_identity.workspace where id=w and status='open' for share;
 select role into member_role from aura_identity.membership where user_id=u and workspace_id=w and active for share;
 if b.id is null or member_role is null or member_role not in ('owner','admin') or (b.kind='creator' and member_role<>'owner')
 then raise exception 'Unavailable' using errcode='42501'; end if;
 select * into strict cfg from aura_billing.rollout;
 if p_action<>'read' then
  if member_role<>'owner' then raise exception 'Owner required' using errcode='42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended('billing:'||w,0));
 end if;
 select * into sub from aura_billing.subscription where workspace_id=w;
 select * into selected from aura_billing.plan where code=p_plan and kind=b.kind and position>0;
 if p_action='interest' then
  if selected.code is null or p_cadence is null or p_cadence not in ('monthly','annual') then raise exception 'Invalid plan'; end if;
  insert into aura_billing.interest(workspace_id,actor,plan,cadence) values(w,u,p_plan,p_cadence)
   on conflict(workspace_id) do update set actor=u,plan=p_plan,cadence=p_cadence,updated=now()
   where (interest.plan,interest.cadence) is distinct from (p_plan,p_cadence);
 elsif p_action='clear' then delete from aura_billing.interest where workspace_id=w;
 elsif p_action='trial' then
  if not cfg.trials or selected.trial_days is null or sub.external_ref is not null or (sub.ends>now() and sub.state<>'expired')
   or not exists(select from aura_billing.entitlement where plan=p_plan)
   then raise exception 'Trial unavailable'; end if;
  insert into aura_billing.trial(workspace_id,actor,plan) values(w,u,p_plan);
  insert into aura_billing.subscription(workspace_id,plan,state,starts,ends)
   values(w,p_plan,'trial',now(),now()+make_interval(days=>selected.trial_days))
   on conflict(workspace_id) do update set plan=p_plan,state='trial',starts=excluded.starts,ends=excluded.ends,price_id=null;
  insert into aura_billing.activity(workspace_id,actor,action,plan) values(w,u,'trial',p_plan);
 elsif p_action='end_trial' then
  if sub.state is distinct from 'trial' or sub.plan is distinct from p_plan or sub.ends<=now() then raise exception 'Trial unavailable'; end if;
  update aura_billing.subscription set state='expired' where workspace_id=w;
  insert into aura_billing.activity(workspace_id,actor,action,plan) values(w,u,'end_trial',sub.plan);
 elsif p_action is distinct from 'read' then raise exception 'Invalid command'; end if;
 select * into sub from aura_billing.subscription where workspace_id=w and state<>'expired' and starts<=now() and ends>now();
 current_code:=aura_billing.current_plan(w);
 can_trial:=cfg.trials and member_role='owner' and sub.workspace_id is null and not exists(select from aura_billing.trial where workspace_id=w)
  and not exists(select from aura_billing.subscription where workspace_id=w and external_ref is not null);
 if b.kind='creator' then
  select monthly_requests into request_limit from aura_growth.policy where singleton;
  select used into request_count from aura_growth.usage where workspace_id=w and period=month_start;
 elsif b.kind='brand' then
  request_limit:=aura_brand_ai.setting_int('monthly_requests');
  select used into request_count from aura_brand_ai.usage where workspace_id=w and period=month_start;
 end if;
 select coalesce(jsonb_agg(jsonb_build_object('key',metric,'used',n,'limit',maximum)),'[]') into usage_rows from (
  select 'seats' metric,count(*) n,aura_billing.allowance(w,'seats') maximum from (
    select user_id from aura_identity.membership where workspace_id=w and active
    union select member from aura_team.seat s where workspace_id=w and aura_team.valid(s)) people
  union all select 'accounts',count(*),aura_social.account_limit(w) from aura_creator.social_account where workspace_id=w and lifecycle in ('active','disconnected') having b.kind='creator'
  union all select 'campaigns',count(*),aura_billing.allowance(w,'campaigns') from aura_market.campaign where workspace_id=w and status='published' having b.kind='brand'
  union all select 'clients',count(*),aura_billing.allowance(w,'clients') from aura_agency.relationship r where r.agency_ws=w and r.status='active'
   and exists(select from aura_agency.grant_ g where g.relationship_id=r.id and g.ended_at is null and g.expires_at>now()) having b.kind='agency'
  union all select 'requests',coalesce(request_count,0),request_limit where request_limit>0
  union all select 'credits',coalesce(sum(units),0),aura_billing.allowance(w,'ai') from aura_billing.usage where workspace_id=w and period=month_start and status='used'
   having cfg.metering and aura_billing.allowance(w,'ai') is not null
 ) counts;
 return jsonb_build_object('id',w,'name',b.name,'kind',b.kind,'owner',member_role='owner','plan',current_code,
  'state',coalesce(sub.state,'free'),'ends',sub.ends,'usage',usage_rows,'reset',(month_start+interval '1 month') at time zone 'UTC',
  'interest',(select jsonb_build_object('plan',i.plan,'cadence',i.cadence) from aura_billing.interest i where i.workspace_id=w),
  'plans',(select jsonb_agg(jsonb_build_object('code',p.code,'label',p.label,'free',p.position=0,
   'trial',case when can_trial and exists(select from aura_billing.entitlement where plan=p.code)
    and not exists(select from aura_billing.trial where actor=u and plan=p.code) then p.trial_days end,
   'prices',(select coalesce(jsonb_agg(to_jsonb(v)),'[]') from (
    select distinct on (a.cadence) a.cadence,a.amount,a.tax,a.discount,a.renewal from aura_billing.price a where cfg.prices and a.plan=p.code and a.currency='INR'
    and a.effective<=now() and coalesce(a.until_at>now(),true) order by a.cadence,a.effective desc) v)
  ) order by p.position) from aura_billing.plan p where p.kind=b.kind),
  'activity',(select coalesce(jsonb_agg(h order by h.at desc),'[]') from (select action,plan,at from aura_billing.activity where workspace_id=w order by id desc limit 60) h),
  'statements',(select coalesce(jsonb_agg(z order by z.at desc),'[]') from (select s.reference,s.kind,s.amount,s.received as at,p.currency,p.plan from aura_billing.statement s
   join aura_billing.price p on p.id=s.price_id where s.workspace_id=w and s.kind in ('paid','refund') order by s.sequence_no desc limit 60) z));
end $$;

-- Enabled plans add allowances only. This API never confers membership or resource access.
create function public.aura_entitlements(p_workspace uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=aura_identity.eligible(); w uuid:=p_workspace;
begin
 if not exists(select from aura_identity.workspace b join aura_identity.membership m on m.workspace_id=b.id
  where b.id=w and b.status='open' and m.user_id=u and m.active and (b.kind<>'creator' or m.role='owner'))
 then raise exception 'Unavailable' using errcode='42501'; end if;
 return jsonb_build_object('plan',aura_billing.current_plan(w),'allowances',
 (select jsonb_strip_nulls(jsonb_object_agg(k,aura_billing.allowance(w,k))) from unnest(array['ai','reports','storage','campaigns','clients','seats','analytics','outreach']) k));
end $$;
revoke all on all functions in schema aura_billing from public,anon,authenticated;
revoke all on function public.aura_billing_workspace(uuid,text,text,text),public.aura_entitlements(uuid),
 public.aura_credit_event(uuid,uuid,text,text),public.aura_billing_reconcile(uuid,text,text,bigint,text,uuid,text,bigint,text,timestamptz,timestamptz) from public,anon,authenticated;
grant execute on function public.aura_billing_workspace(uuid,text,text,text),public.aura_entitlements(uuid) to authenticated;
grant execute on function public.aura_credit_event(uuid,uuid,text,text),
 public.aura_billing_reconcile(uuid,text,text,bigint,text,uuid,text,bigint,text,timestamptz,timestamptz) to service_role;
create function public.aura_metering_enabled() returns boolean language sql stable security definer set search_path='' as $$
 select metering from aura_billing.rollout where singleton
$$;
revoke all on function public.aura_metering_enabled() from public,anon;
grant execute on function public.aura_metering_enabled() to authenticated;

-- M25 sees only owner-safe, actionable events. Never copy provider payloads.
alter function aura_notice.source(uuid,uuid,text,boolean,boolean,date,text) rename to source_before_billing;
create function aura_notice.source(w uuid,u uuid,k text,manager boolean,finance boolean,today date,zone text)
returns table(id text,category text,priority text,title text,stamp timestamptz,path text,thread text)
language sql stable set search_path='' as $$
 select * from aura_notice.source_before_billing(w,u,k,manager,finance,today,zone)
 union all
 select 'billing:'||a.id,'Payments','high',case a.action when 'failed' then 'Subscription payment needs attention'
 when 'ending' then 'Your subscription will end this period' when 'expired' then 'Your subscription has ended'
 when 'refund' then 'A subscription refund was recorded' end,a.at,'/billing?w='||w,null
 from aura_billing.activity a join aura_identity.membership m on m.workspace_id=w and m.active and m.user_id=u and m.role='owner'
 where a.workspace_id=w and a.action in ('failed','ending','expired','refund')
$$;
revoke all on function aura_notice.source(uuid,uuid,text,boolean,boolean,date,text) from public,anon,authenticated;

-- Separate from tenant administration. No ability to turn on payments via this function.
create function public.aura_billing_override(p_workspace uuid,p_capability text,p_units bigint,p_until timestamptz,p_reason text)
returns uuid language plpgsql security definer set search_path='' as $$
declare actor_id uuid:=aura_identity.eligible(); override_id uuid;
begin
 if not public.aura_is_admin() or not aura_team.recent(actor_id) or exists(select from aura_identity.membership where user_id=actor_id and workspace_id=p_workspace and active)
 then raise exception 'Independent approval required' using errcode='42501'; end if;
 if p_capability not in ('ai','reports','storage','campaigns','clients','seats','analytics','outreach')
 or not isfinite(p_until) or p_until<=now() or not exists(select from aura_identity.workspace where id=p_workspace and status='open')
 then raise exception 'Invalid override'; end if;
 perform pg_advisory_xact_lock(hashtextextended('billing:'||p_workspace,0));
 insert into aura_billing.exception(workspace_id,capability,units,issued_by,reason,starts,ends)
 values(p_workspace,p_capability,p_units,actor_id,p_reason,now(),p_until) returning id into override_id;
 return override_id;
end $$;
revoke all on function public.aura_billing_override(uuid,text,bigint,timestamptz,text) from public,anon;
grant execute on function public.aura_billing_override(uuid,text,bigint,timestamptz,text) to authenticated;
commit;
