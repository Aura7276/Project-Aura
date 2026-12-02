begin;
create function aura_pilot.enforce_application_cap() returns trigger language plpgsql set search_path='' as $$
declare config aura_pilot.configuration; n integer;
begin
 if new.status not in ('submitted','review','clarification','shortlisted','waitlisted','selected') then return new; end if;
 if tg_op='UPDATE' and old.status in ('submitted','review','clarification','shortlisted','waitlisted','selected') then return new; end if;
 select * into config from aura_pilot.configuration where singleton;
 if not config.enabled then return new; end if;
 perform pg_advisory_xact_lock(hashtextextended('pilot-app:'||new.creator_workspace_id::text,0));
 if config.active_application_cap is null then raise exception 'Pilot limits not configured' using errcode='54000'; end if;
 select count(*) into n from aura_apply.application where creator_workspace_id=new.creator_workspace_id and id<>new.id and status in ('submitted','review','clarification','shortlisted','waitlisted','selected');
 if n>=config.active_application_cap then raise exception 'Pilot active application limit reached' using errcode='54000'; end if;
 return new;
end $$;
create function aura_pilot.enforce_outreach_cap() returns trigger language plpgsql set search_path='' as $$
declare config aura_pilot.configuration; n integer;
begin
 if new.status not in ('sent','interested') then return new; end if;
 if tg_op='UPDATE' and old.status in ('sent','interested') then return new; end if;
 select * into config from aura_pilot.configuration where singleton;
 if not config.enabled then return new; end if;
 perform pg_advisory_xact_lock(hashtextextended('pilot-outreach:'||new.brand_workspace_id::text,0));
 if config.active_outreach_cap is null then raise exception 'Pilot limits not configured' using errcode='54000'; end if;
 select (select count(*) from aura_apply.invitation where brand_workspace_id=new.brand_workspace_id and id<>new.id and status in ('sent','interested') and expires_at>now())+
 (select count(*) from aura_apply.enquiry where brand_workspace_id=new.brand_workspace_id and id<>new.id and status in ('sent','interested')) into n;
 if n>=config.active_outreach_cap then raise exception 'Pilot active outreach limit reached' using errcode='54000'; end if;
 return new;
end $$;
revoke all on function aura_pilot.enforce_application_cap(),aura_pilot.enforce_outreach_cap() from public,anon,authenticated;
create trigger pilot_application_cap before insert or update on aura_apply.application for each row execute function aura_pilot.enforce_application_cap();
create trigger pilot_invitation_cap before insert or update on aura_apply.invitation for each row execute function aura_pilot.enforce_outreach_cap();
create trigger pilot_enquiry_cap before insert or update on aura_apply.enquiry for each row execute function aura_pilot.enforce_outreach_cap();
commit;
