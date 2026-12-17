-- Disposable database only. Use tests/db/fixtures and the full migration chain.
begin;
do $$
declare u uuid:=gen_random_uuid(); w uuid:=gen_random_uuid(); n uuid:=gen_random_uuid(); r jsonb;
begin
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'session_id',u,'role','authenticated')::text,true);
 insert into auth.users(id,email_confirmed_at) values(u,now());
 insert into auth.sessions(id,user_id) values(u,u);
 insert into aura_identity.profile(user_id,full_name,country) values(u,'Test','IN');
 insert into aura_identity.workspace(id,founder,request_id,kind,name,onboarding) values(w,u,gen_random_uuid(),'creator','Test','completed');
 insert into aura_identity.membership(workspace_id,user_id,role) values(w,u,'owner');
 insert into aura_creator.creator_profile(workspace_id,activated_at) values(w,now());
 insert into aura_apply.notification(id,workspace_id,kind,title,link) values(n,w,'message','Test','/creator/applications/'||n);
 r:=public.aura_notifications(w);
 assert jsonb_array_length(r->'items')=1;
 assert not (r->'items'->0 ? 'path');
 r:=public.aura_notifications(w,'open',jsonb_build_object('ids',jsonb_build_array('apply:'||n)));
 assert r->>'destination'='/creator/applications/'||n and (r#>>'{items,0,seen}')::boolean;
 r:=public.aura_notifications(w,'mute',jsonb_build_object('ids',jsonb_build_array('apply:'||n)));
 insert into aura_apply.notification(workspace_id,kind,title,link) values(w,'message','Test 2','/creator/applications/'||n);
 assert jsonb_array_length(public.aura_notifications(w)->'items')=1;
 r:=public.aura_notifications(w,'settings','{"zone":"Asia/Kolkata","cadence":"weekly","disabled":[],"start":"22:00","end":"07:00"}');
 insert into auth.audit_log_entries(id,payload,created_at) values(gen_random_uuid(),jsonb_build_object('action','login','actor_id',u),now());
 insert into aura_apply.notification(workspace_id,kind,title) values(w,'message','New');
 assert jsonb_array_length(public.aura_notifications(w)->'items')=2;
 assert (select count(*) from aura_notice.receipt where user_id=u)=2;
 assert not has_table_privilege('authenticated','aura_notice.receipt','select');
 assert not has_function_privilege('anon','public.aura_notifications(uuid,text,jsonb)','execute');
 begin perform public.aura_notifications(w,'settings','{"zone":"UTC","cadence":"instant","disabled":["Security"]}');
 raise exception 'Security disabled'; exception when raise_exception then if sqlerrm<>'Invalid settings' then raise; end if; end;
 assert (select aura_notice.release_at('2026-12-01 18:00+00','high',p) from aura_notice.preference p where user_id=u)='2026-12-02 01:30+00'::timestamptz;
 perform public.aura_notifications(w,'settings','{"zone":"UTC","cadence":"instant","disabled":[]}');
 update aura_pilot.configuration set niche='fixture',trend_min_accounts=2,trend_min_confidence=.7,
 trend_max_age_hours=48,trend_min_interval_hours=6,trend_source_refs=array['test'];
 insert into aura_pilot.trend_signal(source_key,source_ref,niche,title,observed_at,expires_at,confidence,examples,limitations)
 select 'test'||i,'test','fixture','Test signal',now()-interval '1 hour',now()+interval '1 day',.8,
 '[{"account":"A"},{"account":"B"}]'::jsonb,'Fixture' from generate_series(1,2) i;
 perform public.aura_notifications(w);
 assert not exists(select from aura_pilot.trend_alert where workspace_id=w);
 perform public.aura_pilot_alert_preferences(w,true,24);
 perform public.aura_notifications(w);
 r:=public.aura_notifications(w);
 assert (select count(*) from aura_pilot.trend_alert where workspace_id=w and latency_seconds=3600)=1;
 assert (select count(*) from jsonb_array_elements(r->'items') i where i->>'category'='Trends')=1;
 perform public.aura_pilot_alert_preferences(w,false,24);
 assert not exists(select from jsonb_array_elements(public.aura_notifications(w)->'items') i where i->>'category'='Trends');
 perform public.aura_pilot_alert_preferences(w,true,24);
 update aura_pilot.trend_signal set expires_at=now() where source_ref='test';
 assert not exists(select from jsonb_array_elements(public.aura_notifications(w)->'items') i where i->>'category'='Trends');
 update aura_identity.workspace set status='suspended' where id=w;
 begin perform public.aura_notifications(w); raise exception 'Access leak'; exception when insufficient_privilege then null; end;
end $$;
do $$
declare u uuid:=gen_random_uuid(); w uuid:=gen_random_uuid(); a uuid:=gen_random_uuid(); rel uuid:=gen_random_uuid(); owner_id uuid:=gen_random_uuid(); r jsonb;
begin
 perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'session_id',u,'role','authenticated')::text,true);
 insert into auth.users(id,email_confirmed_at) values(u,now()),(owner_id,now());
 insert into auth.sessions(id,user_id) values(u,u);
 insert into aura_identity.profile(user_id,full_name,country) values(u,'Test','IN');
 insert into aura_identity.workspace(id,founder,request_id,kind,name,business_kind)
 values(w,owner_id,gen_random_uuid(),'brand','Test','company'),(a,owner_id,gen_random_uuid(),'agency','Test',null);
 insert into aura_identity.membership(workspace_id,user_id,role) values(w,u,'member'),(a,u,'member');
 insert into aura_finance.event(workspace_id,actor,command,request_id) values(w,owner_id,'{"type":"invoice"}',gen_random_uuid());
 assert jsonb_array_length(public.aura_notifications(w)->'items')=0;
 insert into aura_finance.permission values(w,u,array['view']);
 r:=public.aura_notifications(w);
 assert jsonb_array_length(r->'items')=1;
 delete from aura_finance.permission where user_id=u;
 begin perform public.aura_notifications(w,'open',jsonb_build_object('ids',jsonb_build_array(r#>>'{items,0,id}')));
 raise exception 'Finance access leak'; exception when insufficient_privilege then null; end;
 insert into aura_agency.verification(workspace_id,status) values(a,'verified');
 insert into aura_agency.relationship(id,agency_ws,client_ws,client_kind,accepted_by) values(rel,a,w,'brand',owner_id);
 insert into aura_agency.grant_(relationship_id,scopes,expires_at,granted_by,granted_at) values(rel,array['view'],now()+interval '1 hour',owner_id,now());
 insert into aura_agency.assignment(relationship_id,user_id,role,assigned_by) values(rel,u,'viewer',owner_id);
 insert into aura_agency.activity(agency_ws,client_ws,actor,action,scope,at) values(a,w,owner_id,'test','view',now());
 assert jsonb_array_length(public.aura_notifications(a)->'items')=1;
 delete from aura_agency.assignment where user_id=u;
 assert jsonb_array_length(public.aura_notifications(a)->'items')=0;
 update aura_identity.membership set active=false where user_id=u and workspace_id=a;
 begin perform public.aura_notifications(a); raise exception 'Membership access leak'; exception when insufficient_privilege then null; end;
end $$;
rollback;

