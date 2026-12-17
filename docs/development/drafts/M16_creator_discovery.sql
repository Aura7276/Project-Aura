begin;
create schema aura_discovery;
revoke all on schema aura_discovery from public,anon,authenticated;
create table aura_discovery.saved(
 brand_workspace uuid not null references aura_identity.workspace,
 creator_id uuid not null,
 note text not null default '' check(length(note)<=3000),
 revision integer not null default 1,
 updated_at timestamptz not null default now(),
 primary key(brand_workspace,creator_id)
);
create table aura_discovery.event(
 brand_workspace uuid not null references aura_identity.workspace,request_id uuid not null,
 actor uuid not null references auth.users,command jsonb not null,at timestamptz not null default now(),
 primary key(brand_workspace,request_id)
);
alter table aura_discovery.saved enable row level security;
alter table aura_discovery.event enable row level security;
revoke all on all tables in schema aura_discovery from public,anon,authenticated;

-- Integration boundary: M09 supplies current workspace-aware published projections.
-- An absent adapter makes the source unavailable, never a fabricated success.
create function aura_discovery.catalog(p_brand uuid) returns jsonb language plpgsql stable set search_path='' as $$
declare ws jsonb:=aura_brand_home.access(p_brand); raw jsonb; p jsonb; result jsonb:='[]'; accounts jsonb; portfolio jsonb;
begin
 if to_regprocedure('public.aura_m09_discovery_projection(uuid)') is null then return null;end if;
 execute 'select public.aura_m09_discovery_projection($1)' into raw using p_brand;
 if jsonb_typeof(raw) is distinct from 'array' then return null;end if;
 for p in select value from jsonb_array_elements(raw) loop
 if p->'published' is distinct from 'true'::jsonb or p->'discoveryAllowed' is distinct from 'true'::jsonb
 or p->'blocked' is distinct from 'false'::jsonb or p->'excluded' is distinct from 'false'::jsonb then continue;end if;
 perform (p->>'id')::uuid;
 if p->>'id' is null then continue;end if;
 -- Allowlisted public fields only. Each account must itself be publishable.
 select coalesce(jsonb_agg(jsonb_build_object('platform',a->>'platform','handle',a->>'handle','followers',a->'followers',
 'individual',a->'individual','ownership',a->>'ownership','source',a->>'source','observed',coalesce(a->>'observed',''))),'[]')
 into accounts from jsonb_array_elements(p->'accounts') a where a->'published'='true'::jsonb;
 if p->'ugc' is distinct from 'true'::jsonb and not exists(select from jsonb_array_elements(accounts) a where a->'individual'='true'::jsonb and (a->>'followers')::numeric>=100) then continue;end if;
 select coalesce(jsonb_agg(jsonb_build_object('title',a->>'title','format',a->>'format','url',a->>'url')),'[]')
 into portfolio from jsonb_array_elements(p->'portfolio') a where a->'published'='true'::jsonb;
 result:=result||jsonb_build_array(jsonb_build_object(
 'id',p->>'id','slug',p->>'slug','name',p->>'name','headline',coalesce(p->>'headline',''),'bio',coalesce(p->>'bio',''),
 'location',coalesce(p->>'location',''),'niches',p->'niches','languages',p->'languages','formats',p->'formats',
 'capabilities',p->'capabilities','ugc',p->'ugc','accounts',accounts,'portfolio',portfolio));
 end loop;
 return result;
end $$;
create function aura_discovery.with_saved(p_brand uuid,p_profile jsonb) returns jsonb language sql stable set search_path='' as $$
 select p_profile||jsonb_build_object('saved',s.creator_id is not null,'note',coalesce(s.note,''),'savedRevision',coalesce(s.revision,0))
 from (select 1) one left join aura_discovery.saved s on s.brand_workspace=p_brand and s.creator_id=(p_profile->>'id')::uuid
$$;
create function public.aura_discovery_search(p_brand uuid,p_filters jsonb) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare catalog jsonb:=aura_discovery.catalog(p_brand); result jsonb:='[]'; p jsonb; f jsonb:=coalesce(p_filters,'{}'); page integer; min_count numeric; max_count numeric; facets jsonb; enriched jsonb;
begin
 if catalog is null then return '{"available":false,"items":[],"total":0,"facets":{"niches":[],"locations":[],"languages":[],"platforms":[],"formats":[],"capabilities":[]}}';end if;
 page:=greatest(1,least(10000,coalesce((f->>'page')::integer,1)));
 if coalesce(f->>'band','Any')<>'Any' then
 case f->>'band' when '100–999' then min_count:=100;max_count:=999;
 when '1k–10k' then min_count:=1000;max_count:=9999;
 when '10k–100k' then min_count:=10000;max_count:=99999;
 when '100k+' then min_count:=100000;max_count:=1000000000000;
 else raise exception 'Invalid follower band';end case;end if;
 for p in select value from jsonb_array_elements(catalog) order by lower(value->>'name'),value->>'id' loop
 if coalesce(f->>'mode','All Creators')='UGC' and p->'ugc' is distinct from 'true'::jsonb then continue;end if;
 if f->>'mode'='Influencer' and not exists(select from jsonb_array_elements(p->'accounts') a where a->'individual'='true'::jsonb and (a->>'followers')::numeric>=100 and (coalesce(f->>'platform','')='' or a->>'platform'=f->>'platform')) then continue;end if;
 if coalesce(f->>'query','')<>'' and strpos(lower(concat_ws(' ',p->>'name',p->>'headline',p->>'location',p->'niches'::text,p->'capabilities'::text)),lower(f->>'query'))=0 then continue;end if;
 if coalesce(f->>'niche','')<>'' and not(p->'niches' ? (f->>'niche')) then continue;end if;
 if coalesce(f->>'location','')<>'' and p->>'location'<>f->>'location' then continue;end if;
 if coalesce(f->>'language','')<>'' and not(p->'languages' ? (f->>'language')) then continue;end if;
 if coalesce(f->>'format','')<>'' and not(p->'formats' ? (f->>'format')) then continue;end if;
 if coalesce(f->>'capability','')<>'' and not(p->'capabilities' ? (f->>'capability')) then continue;end if;
 if coalesce(f->>'platform','')<>'' and not exists(select from jsonb_array_elements(p->'accounts') a where a->>'platform'=f->>'platform') then continue;end if;
 if min_count is not null and not exists(select from jsonb_array_elements(p->'accounts') a where a->'individual'='true'::jsonb and (a->>'followers')::numeric between min_count and max_count and (coalesce(f->>'platform','')='' or a->>'platform'=f->>'platform')) then continue;end if;
 enriched:=aura_discovery.with_saved(p_brand,p);
 if f->'saved'='true'::jsonb and enriched->'saved' is distinct from 'true'::jsonb then continue;end if;
 result:=result||jsonb_build_array(enriched);
 end loop;
 facets:=jsonb_build_object(
 'niches',(select coalesce(jsonb_agg(v order by v),'[]') from(select distinct jsonb_array_elements_text(p->'niches') v from jsonb_array_elements(catalog) p) x),
 'locations',(select coalesce(jsonb_agg(v order by v),'[]') from(select distinct p->>'location' v from jsonb_array_elements(catalog) p where coalesce(p->>'location','')<>'') x),
 'languages',(select coalesce(jsonb_agg(v order by v),'[]') from(select distinct jsonb_array_elements_text(p->'languages') v from jsonb_array_elements(catalog) p) x),
 'formats',(select coalesce(jsonb_agg(v order by v),'[]') from(select distinct jsonb_array_elements_text(p->'formats') v from jsonb_array_elements(catalog) p) x),
 'capabilities',(select coalesce(jsonb_agg(v order by v),'[]') from(select distinct jsonb_array_elements_text(p->'capabilities') v from jsonb_array_elements(catalog) p) x),
 'platforms',(select coalesce(jsonb_agg(v order by v),'[]') from(select distinct a->>'platform' v from jsonb_array_elements(catalog) p cross join lateral jsonb_array_elements(p->'accounts') a) x));
 return jsonb_build_object('available',true,'total',jsonb_array_length(result),'facets',facets,
 'items',(select coalesce(jsonb_agg(value),'[]') from(select value from jsonb_array_elements(result) with ordinality order by ordinality limit 24 offset (page-1)*24) x));
end $$;
create function public.aura_discovery_profile(p_brand uuid,p_creator uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare catalog jsonb:=aura_discovery.catalog(p_brand); p jsonb;
begin
 select value into p from jsonb_array_elements(catalog) where value->>'id'=p_creator::text;
 if p is null then return null;end if;
 return aura_discovery.with_saved(p_brand,p);
end $$;
create function public.aura_discovery_save(p_brand uuid,p_creator uuid,p_saved boolean,p_note text,p_expected integer,p_request uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare access jsonb:=aura_brand_home.access(p_brand,true); current_profile jsonb; existing aura_discovery.saved;
 cmd jsonb:=jsonb_build_object('creator',p_creator,'saved',p_saved,'note',p_note,'revision',p_expected);
 previous aura_discovery.event; actor uuid:=aura_identity.eligible();
begin
 if p_creator is null or p_saved is null or p_request is null or p_expected is null or p_expected<0 or p_note is null or length(p_note)>3000 then raise exception 'Invalid saved candidate';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_brand::text||p_creator::text,0));
 select * into previous from aura_discovery.event where brand_workspace=p_brand and request_id=p_request;
 if found then
 if previous.actor<>actor or previous.command<>cmd then raise exception 'Request conflict';end if;
 return public.aura_discovery_profile(p_brand,p_creator);
 end if;
 select * into existing from aura_discovery.saved where brand_workspace=p_brand and creator_id=p_creator;
 if coalesce(existing.revision,0)<>p_expected then raise exception 'Revision conflict' using errcode='40001';end if;
 if p_saved then
 current_profile:=public.aura_discovery_profile(p_brand,p_creator);
 if current_profile is null then raise exception 'Profile no longer available';end if;
 insert into aura_discovery.saved(brand_workspace,creator_id,note) values(p_brand,p_creator,p_note)
 on conflict(brand_workspace,creator_id) do update set note=excluded.note,revision=aura_discovery.saved.revision+1,updated_at=now();
 else delete from aura_discovery.saved where brand_workspace=p_brand and creator_id=p_creator;end if;
 insert into aura_discovery.event(brand_workspace,request_id,actor,command) values(p_brand,p_request,actor,cmd);
 return public.aura_discovery_profile(p_brand,p_creator);
end $$;
revoke all on all functions in schema aura_discovery from public,anon,authenticated;
revoke all on function public.aura_discovery_search(uuid,jsonb),public.aura_discovery_profile(uuid,uuid),public.aura_discovery_save(uuid,uuid,boolean,text,integer,uuid) from public,anon;
grant execute on function public.aura_discovery_search(uuid,jsonb),public.aura_discovery_profile(uuid,uuid),public.aura_discovery_save(uuid,uuid,boolean,text,integer,uuid) to authenticated;
commit;
