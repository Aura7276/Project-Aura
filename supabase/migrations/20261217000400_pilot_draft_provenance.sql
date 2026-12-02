begin;
create function aura_pilot.check_draft_origin() returns trigger language plpgsql set search_path='' as $$
declare previous jsonb;
begin
 select document into previous from aura_studio.content_version where workspace_id=new.workspace_id and item_id=new.item_id order by revision desc limit 1;
 if previous is not null and previous->>'sourceReview' is distinct from new.document->>'sourceReview' then
  raise exception 'Draft origin is immutable';
 end if;
 if new.document->>'sourceReview' is not null and not exists(select 1 from aura_pilot.reel_review where workspace_id=new.workspace_id and id=(new.document->>'sourceReview')::uuid) then
  raise exception 'Review unavailable';
 end if;
 return new;
end $$;
revoke all on function aura_pilot.check_draft_origin() from public,anon,authenticated;
create trigger pilot_draft_origin before insert on aura_studio.content_version for each row execute function aura_pilot.check_draft_origin();
commit;
