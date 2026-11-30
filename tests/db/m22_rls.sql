-- Disposable database only. Auth/storage fixtures are test stand-ins, not hosted Supabase.
\set ON_ERROR_STOP on
begin;
insert into auth.users(id,email,email_confirmed_at) values('22000000-0000-4000-8000-000000000001','finance-owner@example.test',now());
insert into auth.mfa_factors(id,user_id,status) values('22000000-0000-4000-8000-000000000002','22000000-0000-4000-8000-000000000001','verified');
insert into auth.sessions(id,user_id,factor_id) values('22000000-0000-4000-8000-000000000003','22000000-0000-4000-8000-000000000001','22000000-0000-4000-8000-000000000002');
insert into aura_identity.profile(user_id,full_name,country) values('22000000-0000-4000-8000-000000000001','Finance fixture','IN');
insert into aura_identity.workspace(id,founder,request_id,kind,name,business_kind) values('22000000-0000-4000-8000-000000000004','22000000-0000-4000-8000-000000000001',gen_random_uuid(),'brand','Finance fixture','company');
insert into aura_identity.membership values('22000000-0000-4000-8000-000000000004','22000000-0000-4000-8000-000000000001','owner',true);
select set_config('request.jwt.claims','{"sub":"22000000-0000-4000-8000-000000000001","session_id":"22000000-0000-4000-8000-000000000003","role":"authenticated","aal":"aal2"}',true);
set local role authenticated;
do $$
declare ws uuid:='22000000-0000-4000-8000-000000000004'; d jsonb;b text;o text;p text; req uuid:=gen_random_uuid();cmd jsonb; denied boolean;
begin
 d:=public.aura_finance_read(ws);
 if d->>'revision'<>'0' then raise exception 'Expected empty ledger';end if;
 cmd:='{"type":"budget","title":"Marketing","category":"UGC","amount":"100","currency":"INR","start":"2026-01-01","end":"2026-12-31","parent":"","reason":"Test plan"}';
 d:=public.aura_finance_command(ws,req,0,cmd);b:=d->'budgets'->0->>'id';
 d:=public.aura_finance_command(ws,req,0,cmd);
 if d->>'revision'<>'1' then raise exception 'Idempotency failed';end if;
 d:=public.aura_finance_command(ws,gen_random_uuid(),1,jsonb_build_object('type','approve','id',b,'reason','Test approval'));
 d:=public.aura_finance_command(ws,gen_random_uuid(),2,jsonb_build_object('type','obligation','budget',b,'title','External cost','party','Test supplier','amount','80','due','2026-12-01','category','UGC','basis','External fixture agreement','reason','Test obligation'));o:=d->'obligations'->0->>'id';
 denied:=false;
 begin perform public.aura_finance_command(ws,gen_random_uuid(),3,jsonb_build_object('type','revise','id',b,'amount','79','reason','Test underspend'));exception when check_violation then denied:=true;end;
 if not denied then raise exception 'Budget constraint bypassed';end if;
 d:=public.aura_finance_command(ws,gen_random_uuid(),3,jsonb_build_object('type','payment','title','External payment','date','2026-01-01','reference','TEST-REF','reason','Test payment','allocations',jsonb_build_array(jsonb_build_object('obligation',o,'amount','30'))));p:=d->'payments'->0->>'id';
 denied:=false;
 begin perform public.aura_finance_command(ws,gen_random_uuid(),4,jsonb_build_object('type','payment','title','Duplicate allocation','date','2026-01-01','reference','TEST-REF-2','reason','Test duplicate allocation','allocations',jsonb_build_array(jsonb_build_object('obligation',o,'amount','30'),jsonb_build_object('obligation',o,'amount','30'))));exception when check_violation then denied:=true;end;
 if not denied then raise exception 'Allocation constraint bypassed';end if;
 d:=public.aura_finance_command(ws,gen_random_uuid(),4,jsonb_build_object('type','reverse','id',p,'reason','Test reversal'));
 if d->'payments'->0->>'reversed'<>'true' then raise exception 'Reversal missing';end if;
 denied:=false;
 begin perform public.aura_finance_read(gen_random_uuid());exception when insufficient_privilege then denied:=true;end;
 if not denied then raise exception 'Wrong workspace allowed';end if;
 denied:=false;
 begin execute 'select * from aura_finance.ledger';exception when insufficient_privilege then denied:=true;end;
 if not denied then raise exception 'Direct private data exposed';end if;
end $$;
reset role;
set local role anon;
do $$declare denied boolean:=false;begin
 begin perform public.aura_finance_read('22000000-0000-4000-8000-000000000004');exception when insufficient_privilege then denied:=true;end;
 if not denied then raise exception 'Anonymous read allowed';end if;
end $$;
rollback;
