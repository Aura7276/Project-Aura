begin;
create schema aura_finance;
revoke all on schema aura_finance from public,anon,authenticated;
create table aura_finance.ledger(
 workspace_id uuid primary key references aura_identity.workspace,
 revision integer not null default 0,
 document jsonb not null default '{"budgets":[],"obligations":[],"payments":[],"invoices":[],"benefits":[],"events":[],"settings":{"fyStart":4,"alert":80}}'
);
create table aura_finance.permission(
 workspace_id uuid not null references aura_identity.workspace,user_id uuid not null references auth.users,
 capabilities text[] not null check(capabilities <@ array['view','create','approve','edit','reconcile','export']),
 primary key(workspace_id,user_id)
);
create table aura_finance.event(
 workspace_id uuid not null references aura_identity.workspace,request_id uuid not null,
 actor uuid not null references auth.users,command jsonb not null,at timestamptz not null default now(),result_id uuid,
 primary key(workspace_id,request_id)
);
alter table aura_finance.ledger enable row level security;
alter table aura_finance.permission enable row level security;
alter table aura_finance.event enable row level security;
revoke all on all tables in schema aura_finance from public,anon,authenticated;
create function aura_finance.access(p_workspace uuid,p_capability text default 'view') returns jsonb language plpgsql stable set search_path='' as $$
declare ws jsonb:=aura_brand_home.access(p_workspace); u uuid:=aura_identity.eligible();
begin
 if p_capability<>'view' and ws->>'status'<>'open' then raise exception 'Workspace read only' using errcode='42501';end if;
 if ws->>'role' not in('owner','admin') and not exists(select from aura_finance.permission where workspace_id=p_workspace and user_id=u and capabilities @> array['view',p_capability]) then raise exception 'Finance access denied' using errcode='42501';end if;
 if p_capability<>'view' and not aura_identity.strong(u) then raise exception 'Finance requires MFA' using errcode='42501';end if;
 return ws;
end $$;
create function aura_finance.amount(v text) returns numeric language plpgsql immutable set search_path='' as $$
begin
 if v is null or v !~ '^(0|[1-9][0-9]{0,11})(\.[0-9]{1,6})?$' then raise exception 'Invalid amount';end if;
 return v::numeric;
end $$;
create function aura_finance.paid(doc jsonb,oid text) returns numeric language sql immutable set search_path='' as $$
 select coalesce(sum((a->>'amount')::numeric),0) from jsonb_array_elements(doc->'payments') p cross join lateral jsonb_array_elements(p->'allocations') a where p->'reversed'='false'::jsonb and a->>'obligation'=oid
$$;
-- All budget and balance invariants are checked inside the same workspace lock.
create function aura_finance.validate(doc jsonb) returns void language plpgsql set search_path='' as $$
declare b jsonb;o jsonb;parent jsonb;used numeric;
begin
 for o in select value from jsonb_array_elements(doc->'obligations') loop
 if aura_finance.paid(doc,o->>'id')>aura_finance.amount(o->>'amount') then raise exception 'Payment exceeds obligation' using errcode='23514';end if;
 end loop;
 for b in select value from jsonb_array_elements(doc->'budgets') where value->>'status'='Approved' loop
 select coalesce(sum((value->>'amount')::numeric),0) into used from jsonb_array_elements(doc->'obligations') where value->>'budget'=b->>'id';
 used:=used+(select coalesce(sum((value->>'amount')::numeric),0) from jsonb_array_elements(doc->'budgets') where value->>'parent'=b->>'id' and value->>'status'='Approved');
 if used>aura_finance.amount(b->>'amount') then raise exception 'Budget exceeded' using errcode='23514';end if;
 if b->>'parent'<>'' then
 select value into parent from jsonb_array_elements(doc->'budgets') where value->>'id'=b->>'parent';
 if parent is null or parent->>'status'<>'Approved' or parent->>'currency'<>b->>'currency' or b->>'start'<parent->>'start' or b->>'end'>parent->>'end' then raise exception 'Parent budget unavailable';end if;
 end if;
 end loop;
end $$;
create function public.aura_finance_read(p_workspace uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare ws jsonb:=aura_finance.access(p_workspace); l aura_finance.ledger;
begin
 select * into l from aura_finance.ledger where workspace_id=p_workspace;
 return coalesce(l.document,'{"budgets":[],"obligations":[],"payments":[],"invoices":[],"benefits":[],"events":[],"settings":{"fyStart":4,"alert":80}}')||jsonb_build_object('revision',coalesce(l.revision,0));
end $$;
create function public.aura_finance_export(p_workspace uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare ws jsonb:=aura_finance.access(p_workspace,'export');
begin
 insert into aura_finance.event(workspace_id,request_id,actor,command,at) values(p_workspace,gen_random_uuid(),aura_identity.eligible(),jsonb_build_object('type','export'),now());
 return public.aura_finance_read(p_workspace);
end $$;
create function public.aura_finance_permissions(p_workspace uuid,p_user uuid,p_capabilities text[]) returns void language plpgsql security definer set search_path='' as $$
declare ws jsonb:=aura_finance.access(p_workspace,'approve'); u uuid:=aura_identity.eligible();
begin
 if ws->>'role'<>'owner' or p_user is null or p_capabilities is null or not(p_capabilities <@ array['view','create','approve','edit','reconcile','export']) then raise exception 'Owner authorization required' using errcode='42501';end if;
 if not exists(select from aura_identity.membership where workspace_id=p_workspace and user_id=p_user and active) then raise exception 'Active membership required';end if;
 insert into aura_finance.permission values(p_workspace,p_user,p_capabilities) on conflict(workspace_id,user_id) do update set capabilities=excluded.capabilities;
 insert into aura_finance.event(workspace_id,request_id,actor,command,at) values(p_workspace,gen_random_uuid(),u,jsonb_build_object('type','permission','user',p_user,'capabilities',p_capabilities),now());
end $$;
create function public.aura_finance_command(p_workspace uuid,p_request uuid,p_expected integer,p_command jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare cmd text:=p_command->>'type'; cap text; ws jsonb; u uuid:=aura_identity.eligible(); l aura_finance.ledger; prior aura_finance.event;
 doc jsonb; item jsonb; b jsonb; o jsonb;a jsonb; idx integer; id uuid:=gen_random_uuid(); total numeric:=0; curr text; amt numeric;
begin
 cap:=case cmd when 'approve' then 'approve' when 'revise' then 'approve' when 'transfer' then 'approve' when 'invoiceReview' then 'approve' when 'reverse' then 'reconcile' when 'adjust' then 'edit' when 'settings' then 'approve' else 'create' end;
 ws:=aura_finance.access(p_workspace,cap);
 if p_request is null or p_expected is null or p_expected<0 or jsonb_typeof(p_command) is distinct from 'object' or length(p_command::text)>16000 or coalesce(length(trim(p_command->>'reason')),0) not between 1 and 2000 then raise exception 'Invalid command';end if;
 perform pg_advisory_xact_lock(hashtextextended('brand-finance:'||p_workspace::text,0));
 insert into aura_finance.ledger(workspace_id) values(p_workspace) on conflict do nothing;
 select * into l from aura_finance.ledger where workspace_id=p_workspace for update;
 select * into prior from aura_finance.event where workspace_id=p_workspace and request_id=p_request;
 if found then
 if prior.actor<>u or prior.command<>p_command then raise exception 'Request conflict';end if;
 return public.aura_finance_read(p_workspace);
 end if;
 if l.revision<>p_expected then raise exception 'Revision conflict' using errcode='40001';end if;
 doc:=l.document;
 case cmd
 when 'budget' then
 amt:=aura_finance.amount(p_command->>'amount');
 if amt<=0 or coalesce(length(trim(p_command->>'title')),0) not between 1 and 180 or coalesce(length(trim(p_command->>'category')),0) not between 1 and 180 or coalesce(p_command->>'currency','')!~'^[A-Z]{3}$' then raise exception 'Invalid budget';end if;
 if p_command->>'start' is null or p_command->>'end' is null or (p_command->>'start')::date>(p_command->>'end')::date then raise exception 'Invalid budget period';end if;
 if coalesce(p_command->>'parent','')<>'' and not exists(select from jsonb_array_elements(doc->'budgets') where value->>'id'=p_command->>'parent' and value->>'status'='Approved') then raise exception 'Parent budget unavailable';end if;
 item:=jsonb_build_object('id',id,'title',trim(p_command->>'title'),'category',p_command->>'category','amount',amt::text,'currency',p_command->>'currency','start',p_command->>'start','end',p_command->>'end','parent',coalesce(p_command->>'parent',''),'status','Draft','reason',p_command->>'reason');
 doc:=jsonb_set(doc,'{budgets}',doc->'budgets'||jsonb_build_array(item));
 when 'approve','revise' then
 select value,ordinality::integer-1 into item,idx from jsonb_array_elements(doc->'budgets') with ordinality where value->>'id'=p_command->>'id';
 if item is null then raise exception 'Budget unavailable';end if;
 if cmd='approve' then
 if item->>'status'<>'Draft' then raise exception 'Already approved';end if;
 item:=item||'{"status":"Approved"}';
 else
 amt:=aura_finance.amount(p_command->>'amount');
 if amt<=0 then raise exception 'Invalid budget';end if;
 item:=item||jsonb_build_object('amount',amt::text);
 end if;
 item:=item||jsonb_build_object('reason',p_command->>'reason');
 doc:=jsonb_set(doc,array['budgets',idx::text],item);
 when 'transfer' then
 select value,ordinality::integer-1 into item,idx from jsonb_array_elements(doc->'budgets') with ordinality where value->>'id'=p_command->>'from';
 select value into b from jsonb_array_elements(doc->'budgets') where value->>'id'=p_command->>'to';
 amt:=aura_finance.amount(p_command->>'amount');
 if item is null or b is null or item->>'id'=b->>'id' or item->>'status'<>'Approved' or b->>'status'<>'Approved' or item->>'currency'<>b->>'currency' or item->>'parent'<>b->>'parent' or amt<=0 or amt>(item->>'amount')::numeric then raise exception 'Invalid budget transfer';end if;
 doc:=jsonb_set(doc,array['budgets',idx::text,'amount'],to_jsonb(((item->>'amount')::numeric-amt)::text));
 select ordinality::integer-1 into idx from jsonb_array_elements(doc->'budgets') with ordinality where value->>'id'=p_command->>'to';
 doc:=jsonb_set(doc,array['budgets',idx::text,'amount'],to_jsonb(((b->>'amount')::numeric+amt)::text));
 when 'obligation' then
 select value into b from jsonb_array_elements(doc->'budgets') where value->>'id'=p_command->>'budget' and value->>'status'='Approved';
 amt:=aura_finance.amount(p_command->>'amount');
 if b is null or amt<=0 or coalesce(length(trim(p_command->>'title')),0) not between 1 and 180 or coalesce(length(trim(p_command->>'party')),0) not between 1 and 180 or coalesce(length(trim(p_command->>'basis')),0) not between 1 and 2000 or coalesce(length(trim(p_command->>'category')),0) not between 1 and 180 or p_command->>'due' is null then raise exception 'Invalid obligation';end if;
 perform (p_command->>'due')::date;
 item:=jsonb_build_object('id',id,'budget',p_command->>'budget','title',p_command->>'title','party',p_command->>'party','amount',amt::text,'due',p_command->>'due','category',p_command->>'category','basis',p_command->>'basis','source','External');
 doc:=jsonb_set(doc,'{obligations}',doc->'obligations'||jsonb_build_array(item));
 when 'payment' then
 if jsonb_typeof(p_command->'allocations') is distinct from 'array' or jsonb_array_length(p_command->'allocations') not between 1 and 50 or coalesce(length(trim(p_command->>'title')),0) not between 1 and 180 or coalesce(length(trim(p_command->>'reference')),0) not between 1 and 180 or p_command->>'date' is null or (p_command->>'date')::date>current_date then raise exception 'Invalid external payment';end if;
 if exists(select from jsonb_array_elements(doc->'payments') where lower(value->>'reference')=lower(trim(p_command->>'reference')) and value->'reversed'='false'::jsonb) then raise exception 'Duplicate payment reference' using errcode='23505';end if;
 item:='[]';
 for a in select value from jsonb_array_elements(p_command->'allocations') loop
 select value into o from jsonb_array_elements(doc->'obligations') where value->>'id'=a->>'obligation';
 if o is null then raise exception 'Obligation unavailable';end if;
 select value into b from jsonb_array_elements(doc->'budgets') where value->>'id'=o->>'budget';
 if curr is not null and curr<>b->>'currency' then raise exception 'Currencies differ';end if;
 curr:=b->>'currency';amt:=aura_finance.amount(a->>'amount');
 if amt<=0 then raise exception 'Invalid allocation';end if;
 total:=total+amt;
 item:=item||jsonb_build_array(jsonb_build_object('obligation',o->>'id','amount',amt::text));
 end loop;
 item:=jsonb_build_object('id',id,'title',p_command->>'title','date',p_command->>'date','reference',trim(p_command->>'reference'),'currency',curr,'amount',total::text,'allocations',item,'reversed',false,'reason',p_command->>'reason');
 doc:=jsonb_set(doc,'{payments}',doc->'payments'||jsonb_build_array(item));
 when 'reverse' then
 select value,ordinality::integer-1 into item,idx from jsonb_array_elements(doc->'payments') with ordinality where value->>'id'=p_command->>'id';
 if item is null or item->'reversed'<>'false'::jsonb then raise exception 'Payment unavailable';end if;
 doc:=jsonb_set(doc,array['payments',idx::text],item||jsonb_build_object('reversed',true,'reason',p_command->>'reason'));
 when 'adjust' then
 select value,ordinality::integer-1 into item,idx from jsonb_array_elements(doc->'obligations') with ordinality where value->>'id'=p_command->>'id';
 if item is null then raise exception 'Obligation unavailable';end if;
 amt:=aura_finance.amount(p_command->>'amount');
 doc:=jsonb_set(doc,array['obligations',idx::text],item||jsonb_build_object('amount',amt::text,'basis',p_command->>'reason'));
 when 'invoice' then
 if not exists(select from jsonb_array_elements(doc->'obligations') where value->>'id'=p_command->>'obligation') or coalesce(length(trim(p_command->>'number')),0) not between 1 and 180 or coalesce(length(trim(p_command->>'supplier')),0) not between 1 and 180 or length(coalesce(p_command->>'tax',''))>2000 or p_command->>'date' is null then raise exception 'Invalid invoice';end if;
 perform (p_command->>'date')::date;
 if exists(select from jsonb_array_elements(doc->'invoices') where lower(value->>'supplier')=lower(trim(p_command->>'supplier')) and lower(value->>'number')=lower(trim(p_command->>'number'))) then raise exception 'Duplicate invoice' using errcode='23505';end if;
 item:=jsonb_build_object('id',id,'obligation',p_command->>'obligation','supplier',trim(p_command->>'supplier'),'number',trim(p_command->>'number'),'date',p_command->>'date','tax',coalesce(p_command->>'tax',''),'reason',p_command->>'reason','status','Pending');
 doc:=jsonb_set(doc,'{invoices}',doc->'invoices'||jsonb_build_array(item));
 when 'invoiceReview' then
 select value,ordinality::integer-1 into item,idx from jsonb_array_elements(doc->'invoices') with ordinality where value->>'id'=p_command->>'id';
 if item is null or coalesce(p_command->>'status','') not in('Approved','Correction requested','Rejected') then raise exception 'Invalid invoice review';end if;
 doc:=jsonb_set(doc,array['invoices',idx::text],item||jsonb_build_object('status',p_command->>'status','reason',p_command->>'reason'));
 when 'benefit' then
 amt:=aura_finance.amount(p_command->>'value');
 if coalesce(length(trim(p_command->>'title')),0) not between 1 and 180 or coalesce(length(trim(p_command->>'party')),0) not between 1 and 180 or coalesce(p_command->>'kind','') not in('Barter','Reimbursement','Affiliate') or coalesce(p_command->>'status','') not in('Expected','Received','Returned','Pending','Approved','Rejected') or coalesce(p_command->>'currency','')!~'^[A-Z]{3}$' or p_command->>'date' is null then raise exception 'Invalid benefit';end if;
 perform (p_command->>'date')::date;
 item:=jsonb_build_object('id',id,'title',p_command->>'title','party',p_command->>'party','value',amt::text,'currency',p_command->>'currency','kind',p_command->>'kind','status',p_command->>'status','date',p_command->>'date','reason',p_command->>'reason');
 doc:=jsonb_set(doc,'{benefits}',doc->'benefits'||jsonb_build_array(item));
 when 'settings' then
 if (p_command->>'fyStart')::integer not between 1 and 12 or (p_command->>'alert')::integer not between 1 and 100 or p_command->>'fyStart' is null or p_command->>'alert' is null then raise exception 'Invalid settings';end if;
 doc:=jsonb_set(doc,'{settings}',jsonb_build_object('fyStart',(p_command->>'fyStart')::integer,'alert',(p_command->>'alert')::integer));
 else raise exception 'Unsupported finance action';
 end case;
 perform aura_finance.validate(doc);
 doc:=jsonb_set(doc,'{events}',jsonb_build_array(jsonb_build_object('id',id,'action',cmd,'reason',p_command->>'reason','actor',u,'at',now()))||doc->'events');
 insert into aura_finance.event(workspace_id,request_id,actor,command,result_id) values(p_workspace,p_request,u,p_command,id);
 update aura_finance.ledger set revision=revision+1,document=doc where workspace_id=p_workspace;
 return public.aura_finance_read(p_workspace);
end $$;
revoke all on all functions in schema aura_finance from public,anon,authenticated;
revoke all on function public.aura_finance_read(uuid),public.aura_finance_export(uuid),public.aura_finance_permissions(uuid,uuid,text[]),public.aura_finance_command(uuid,uuid,integer,jsonb) from public,anon;
grant execute on function public.aura_finance_read(uuid),public.aura_finance_export(uuid),public.aura_finance_permissions(uuid,uuid,text[]),public.aura_finance_command(uuid,uuid,integer,jsonb) to authenticated;
insert into aura_brand.reserved_slug(word) values ('finance') on conflict do nothing;
commit;
