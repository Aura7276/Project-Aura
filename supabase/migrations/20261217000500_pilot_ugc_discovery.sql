begin;
create table aura_pilot.configuration (
 singleton boolean primary key default true check(singleton), enabled boolean not null default true,
 niche text, active_application_cap integer check(active_application_cap>0), active_outreach_cap integer check(active_outreach_cap>0)
);
insert into aura_pilot.configuration(singleton) values(true);
alter table aura_pilot.configuration enable row level security;
revoke all on aura_pilot.configuration from public,anon,authenticated;
-- Operational settings are intentionally unset until selected by the owner.
alter function public.aura_market_feed(uuid,jsonb) rename to aura_market_feed_pre_pilot;
revoke all on function public.aura_market_feed_pre_pilot(uuid,jsonb) from public,anon,authenticated;
create function public.aura_market_feed(p_workspace uuid,p_filters jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare config aura_pilot.configuration; result jsonb; items jsonb;
begin
 select * into config from aura_pilot.configuration where singleton;
 if not config.enabled then return public.aura_market_feed_pre_pilot(p_workspace,p_filters); end if;
 result:=public.aura_market_feed_pre_pilot(p_workspace,coalesce(p_filters,'{}')||'{"category":"ugc","money_only":true}');
 select coalesce(jsonb_agg(item),'[]') into items from jsonb_array_elements(result->'items') item
 where coalesce((item->'compensation'->'money'->>'min')::numeric,0)>0
 and config.niche is not null and exists (
  select 1 from aura_market.campaign c where c.id=(item->>'id')::uuid
  and ((aura_market.content(c.id,c.published_version)->'requirements'->'niches') ? config.niche
   or (aura_market.content(c.id,c.published_version)->'preferred'->'niches') ? config.niche)
 );
 return result||jsonb_build_object('items',items,'pilot_configured',config.niche is not null);
end $$;
revoke all on function public.aura_market_feed(uuid,jsonb) from public,anon;
grant execute on function public.aura_market_feed(uuid,jsonb) to authenticated;
commit;
