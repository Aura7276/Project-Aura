begin;
create table aura_pilot.reel_review (
 id uuid primary key default gen_random_uuid(), workspace_id uuid not null references aura_identity.workspace(id),
 source text not null check(source ~ '^https://(www\.)?instagram\.com/reel/[A-Za-z0-9_-]+/?$'),
 observations jsonb not null check(jsonb_typeof(observations)='object' and octet_length(observations::text)<16000),
 hypothesis text not null check(length(hypothesis) between 1 and 2000),
 next_test text not null check(length(next_test) between 1 and 2000),
 limitations text not null check(length(limitations) between 1 and 2000),
 created_at timestamptz not null default now()
);
alter table aura_pilot.reel_review enable row level security;
revoke all on aura_pilot.reel_review from public,anon,authenticated;
create function public.aura_pilot_review_save(p_workspace uuid,p_source text,p_observations jsonb,p_hypothesis text,p_next_test text,p_limitations text) returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=aura_creator.own(p_workspace,true); i uuid;
begin
 insert into aura_pilot.reel_review(workspace_id,source,observations,hypothesis,next_test,limitations)
 values(p_workspace,p_source,p_observations,p_hypothesis,p_next_test,p_limitations) returning id into i;
 return i;
end $$;
create function public.aura_pilot_reviews(p_workspace uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=aura_creator.own(p_workspace,false); r jsonb;
begin
 select coalesce(jsonb_agg(to_jsonb(x)-'workspace_id'),'[]') into r from
 (select * from aura_pilot.reel_review where workspace_id=p_workspace order by created_at desc limit 100) x;
 return r;
end $$;
revoke all on function public.aura_pilot_review_save(uuid,text,jsonb,text,text,text),public.aura_pilot_reviews(uuid) from public,anon;
grant execute on function public.aura_pilot_review_save(uuid,text,jsonb,text,text,text),public.aura_pilot_reviews(uuid) to authenticated;
commit;
