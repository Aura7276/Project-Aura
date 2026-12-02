begin;
create schema if not exists aura_pilot;
revoke all on schema aura_pilot from public,anon,authenticated;
create table aura_pilot.reel_upload (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references aura_identity.workspace(id),
 path text unique not null,
 status text not null default 'pending_scan' check(status in ('pending_scan','clean','quarantined','removed')),
 created_at timestamptz not null default now()
);
alter table aura_pilot.reel_upload enable row level security;
revoke all on aura_pilot.reel_upload from public,anon,authenticated;
create function public.aura_pilot_reserve_upload(p_workspace uuid) returns text
language plpgsql security definer set search_path='' as $$
declare u uuid := aura_creator.own(p_workspace,true); p text;
begin
 perform 1 from aura_identity.workspace where id=p_workspace for update;
 if (select count(*) from aura_pilot.reel_upload where workspace_id=p_workspace and created_at>now()-interval '1 day')>=5 then raise exception 'Upload limit' using errcode='54000'; end if;
 p:=p_workspace::text||'/'||gen_random_uuid()::text||'.mp4';
 insert into aura_pilot.reel_upload(workspace_id,path) values(p_workspace,p);
 return p;
end $$;
create function public.aura_pilot_upload_allowed(p_path text) returns boolean
language plpgsql security definer set search_path='' as $$
declare w uuid;
begin
 select workspace_id into w from aura_pilot.reel_upload where path=p_path and status='pending_scan' and created_at>now()-interval '15 minutes';
 if w is null then return false; end if;
 perform aura_creator.own(w,true);
 return true;
exception when insufficient_privilege then return false;
end $$;
revoke all on function public.aura_pilot_reserve_upload(uuid),public.aura_pilot_upload_allowed(text) from public,anon;
grant execute on function public.aura_pilot_reserve_upload(uuid),public.aura_pilot_upload_allowed(text) to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('creator-reel-originals','creator-reel-originals',false,52428800,array['video/mp4']);
create policy pilot_original_insert on storage.objects for insert to authenticated
with check(bucket_id='creator-reel-originals' and public.aura_pilot_upload_allowed(name));
-- No client SELECT or UPDATE policy: quarantine is not a media-serving bucket.
commit;
