begin;
alter table aura_pilot.configuration add column trend_min_accounts integer check(trend_min_accounts>=2),
 add column trend_min_confidence numeric check(trend_min_confidence between 0 and 1),
 add column trend_max_age_hours integer check(trend_max_age_hours>0),
 add column trend_min_interval_hours integer check(trend_min_interval_hours>0),
 add column trend_source_refs text[] not null default '{}';
create table aura_pilot.trend_signal (
 id uuid primary key default gen_random_uuid(), source_key text unique not null, source_ref text not null,
 niche text not null, title text not null check(length(title) between 1 and 180),
 observed_at timestamptz not null, expires_at timestamptz not null,
 confidence numeric not null check(confidence between 0 and 1),
 examples jsonb not null check(jsonb_typeof(examples)='array' and jsonb_array_length(examples) between 2 and 30),
 limitations text not null check(length(limitations) between 1 and 3000), created_at timestamptz not null default now(),
 check(expires_at>observed_at)
);
create table aura_pilot.alert_preference (
 workspace_id uuid primary key references aura_identity.workspace(id), opted_in boolean not null default false,
 interval_hours integer not null default 24 check(interval_hours between 1 and 8760), last_delivered_at timestamptz,
 updated_at timestamptz not null default now()
);
create table aura_pilot.trend_alert (
 id uuid primary key default gen_random_uuid(), workspace_id uuid not null references aura_identity.workspace(id),
 signal_id uuid not null references aura_pilot.trend_signal(id), delivered_at timestamptz not null default now(),
 latency_seconds numeric not null, unique(workspace_id,signal_id)
);
alter table aura_pilot.trend_signal enable row level security;
alter table aura_pilot.alert_preference enable row level security;
alter table aura_pilot.trend_alert enable row level security;
revoke all on aura_pilot.trend_signal,aura_pilot.alert_preference,aura_pilot.trend_alert from public,anon,authenticated;
-- Only a trusted ingestion worker may submit signals; permission references must be operationally allowlisted.
create function public.aura_pilot_ingest_trend(p_signal jsonb) returns uuid language plpgsql security definer set search_path='' as $$
declare cfg aura_pilot.configuration; i uuid;
begin
 select * into cfg from aura_pilot.configuration where singleton;
 if not cfg.enabled or cfg.niche is null or cfg.trend_min_accounts is null or cfg.trend_min_confidence is null or cfg.trend_max_age_hours is null
 or coalesce(p_signal->>'niche','')<>cfg.niche or not coalesce(p_signal->>'source_ref'=any(cfg.trend_source_refs),false)
 then raise exception 'Trend source not configured'; end if;
 if (p_signal->>'observed_at')::timestamptz>now() or (p_signal->>'observed_at')::timestamptz<now()-make_interval(hours=>cfg.trend_max_age_hours)
 or (p_signal->>'expires_at')::timestamptz<=now() or (p_signal->>'expires_at')::timestamptz>(p_signal->>'observed_at')::timestamptz+make_interval(hours=>cfg.trend_max_age_hours)
 or (p_signal->>'confidence')::numeric<cfg.trend_min_confidence then raise exception 'Signal is stale or below threshold'; end if;
 if jsonb_typeof(p_signal->'examples')<>'array' or (select count(distinct x->>'account') from jsonb_array_elements(p_signal->'examples') x where length(trim(x->>'account'))>0)<cfg.trend_min_accounts
 or exists(select 1 from jsonb_array_elements(p_signal->'examples') x where coalesce(x->>'url','') !~ '^https://(www\.)?instagram\.com/reel/[A-Za-z0-9_-]+/?$')
 then raise exception 'Independent supporting examples required'; end if;
 insert into aura_pilot.trend_signal(source_key,source_ref,niche,title,observed_at,expires_at,confidence,examples,limitations)
 values(p_signal->>'source_key',p_signal->>'source_ref',p_signal->>'niche',p_signal->>'title',(p_signal->>'observed_at')::timestamptz,(p_signal->>'expires_at')::timestamptz,(p_signal->>'confidence')::numeric,p_signal->'examples',p_signal->>'limitations')
 on conflict(source_key) do nothing returning id into i;
 return coalesce(i,(select id from aura_pilot.trend_signal where source_key=p_signal->>'source_key'));
end $$;
revoke all on function public.aura_pilot_ingest_trend(jsonb) from public,anon,authenticated;
grant execute on function public.aura_pilot_ingest_trend(jsonb) to service_role;
create function public.aura_pilot_alert_preferences(p_workspace uuid,p_opted_in boolean,p_interval integer) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=aura_creator.own(p_workspace,true);
begin
 insert into aura_pilot.alert_preference(workspace_id,opted_in,interval_hours) values(p_workspace,p_opted_in,p_interval)
 on conflict(workspace_id) do update set opted_in=excluded.opted_in,interval_hours=excluded.interval_hours,updated_at=now();
end $$;
create function public.aura_pilot_alert_inbox(p_workspace uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=aura_creator.own(p_workspace,true); cfg aura_pilot.configuration; pref aura_pilot.alert_preference; signal aura_pilot.trend_signal; items jsonb;
begin
 select * into cfg from aura_pilot.configuration where singleton;
 select * into pref from aura_pilot.alert_preference where workspace_id=p_workspace for update;
 if cfg.enabled and pref.opted_in and cfg.trend_min_interval_hours is not null and cfg.trend_max_age_hours is not null and cfg.trend_min_accounts is not null and cfg.trend_min_confidence is not null
 and (pref.last_delivered_at is null or pref.last_delivered_at<=now()-make_interval(hours=>greatest(pref.interval_hours,cfg.trend_min_interval_hours))) then
  select s.* into signal from aura_pilot.trend_signal s where s.niche=cfg.niche and s.source_ref=any(cfg.trend_source_refs) and s.expires_at>now()
  and s.observed_at>=now()-make_interval(hours=>cfg.trend_max_age_hours) and s.confidence>=cfg.trend_min_confidence
  and (select count(distinct x->>'account') from jsonb_array_elements(s.examples) x)>=cfg.trend_min_accounts
  and not exists(select 1 from aura_pilot.trend_alert a where a.workspace_id=p_workspace and a.signal_id=s.id)
  order by s.observed_at desc limit 1;
  if signal.id is not null then
   insert into aura_pilot.trend_alert(workspace_id,signal_id,latency_seconds) values(p_workspace,signal.id,extract(epoch from now()-signal.observed_at));
   update aura_pilot.alert_preference set last_delivered_at=now() where workspace_id=p_workspace;
  end if;
 end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',a.id,'title',s.title,'observed_at',s.observed_at,'expires_at',s.expires_at,'confidence',s.confidence,'examples',s.examples,'limitations',s.limitations,'delivered_at',a.delivered_at,'latency_seconds',a.latency_seconds) order by a.delivered_at desc),'[]') into items
 from aura_pilot.trend_alert a join aura_pilot.trend_signal s on s.id=a.signal_id
 where a.workspace_id=p_workspace and s.expires_at>now() and s.source_ref=any(cfg.trend_source_refs) and cfg.enabled;
 return jsonb_build_object('opted_in',coalesce(pref.opted_in,false),'interval_hours',coalesce(pref.interval_hours,24),'items',items);
end $$;
revoke all on function public.aura_pilot_alert_preferences(uuid,boolean,integer),public.aura_pilot_alert_inbox(uuid) from public,anon;
grant execute on function public.aura_pilot_alert_preferences(uuid,boolean,integer),public.aura_pilot_alert_inbox(uuid) to authenticated;
create function aura_pilot.check_alert_origin() returns trigger language plpgsql set search_path='' as $$
declare previous jsonb;
begin
 select document into previous from aura_studio.content_version where workspace_id=new.workspace_id and item_id=new.item_id order by revision desc limit 1;
 if previous is not null and previous->>'sourceAlert' is distinct from new.document->>'sourceAlert' then raise exception 'Alert origin is immutable'; end if;
 if new.document->>'sourceAlert' is not null then
  if not exists(select 1 from aura_pilot.trend_alert a where a.workspace_id=new.workspace_id and a.id=(new.document->>'sourceAlert')::uuid) then raise exception 'Alert unavailable'; end if;
  if previous is null and not exists(select 1 from aura_pilot.trend_alert a join aura_pilot.trend_signal s on s.id=a.signal_id join aura_pilot.configuration c on c.singleton where a.workspace_id=new.workspace_id and a.id=(new.document->>'sourceAlert')::uuid and s.expires_at>now() and s.source_ref=any(c.trend_source_refs) and c.enabled) then raise exception 'Alert expired'; end if;
 end if;
 return new;
end $$;
revoke all on function aura_pilot.check_alert_origin() from public,anon,authenticated;
create trigger pilot_alert_origin before insert on aura_studio.content_version for each row execute function aura_pilot.check_alert_origin();
create function public.aura_pilot_alert_outcomes(p_workspace uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=aura_creator.own(p_workspace,false); result jsonb;
begin
 select coalesce(jsonb_agg(jsonb_build_object('alert',a.id,'latency_seconds',a.latency_seconds,'draft',v.item_id,'published',v.document->>'published','observations',v.document->>'observation','recorded_at',v.saved_at)),'[]') into result
 from aura_pilot.trend_alert a join lateral (select distinct on(item_id) * from aura_studio.content_version where workspace_id=p_workspace order by item_id,revision desc) v on v.document->>'sourceAlert'=a.id::text
 where a.workspace_id=p_workspace;
 return result;
end $$;
revoke all on function public.aura_pilot_alert_outcomes(uuid) from public,anon;
grant execute on function public.aura_pilot_alert_outcomes(uuid) to authenticated;
commit;
