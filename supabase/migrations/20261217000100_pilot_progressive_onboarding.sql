-- M03 pilot: activate a private workspace without manufacturing a growth plan or profile answers.
begin;
create function public.aura_creator_pilot_start(p_workspace uuid) returns void
language plpgsql security definer set search_path='' as $$
declare u uuid := aura_creator.own(p_workspace, true);
begin
 perform public.aura_creator_begin(p_workspace);
 update aura_creator.creator_profile set activated_at=coalesce(activated_at,now()),updated_at=now() where workspace_id=p_workspace;
 update aura_identity.workspace set onboarding='completed',next_step='dashboard' where id=p_workspace;
 insert into aura_identity.event(user_id,event) values(u,'creator_pilot_started');
end $$;
revoke all on function public.aura_creator_pilot_start(uuid) from public,anon;
grant execute on function public.aura_creator_pilot_start(uuid) to authenticated;
commit;
