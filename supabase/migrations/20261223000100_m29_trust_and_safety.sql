begin;
create schema aura_trust;
revoke all on schema aura_trust from public,anon,authenticated;
create table aura_trust.policy(
 version text primary key, current_version boolean not null default false,
 identity_intake boolean not null default false, professional_intake boolean not null default false,
 restricted_categories text[] not null default '{}', paid_identity_required boolean not null default false
);
create unique index trust_one_policy on aura_trust.policy(current_version) where current_version;
insert into aura_trust.policy(version,current_version) values('M29-v1',true);

-- Only approved back-office integrations can supply an attestation. Never store document images in cases.
create table aura_trust.attestation(
 id uuid primary key default gen_random_uuid(),workspace uuid not null references aura_identity.workspace,
 subject uuid not null references auth.users,category text not null check(category in ('identity','professional')),
 issuer text not null,external_ref text not null,valid_until timestamptz not null,revoked_at timestamptz,
 unique(issuer,external_ref)
);
create table aura_trust.file(
 id uuid primary key default gen_random_uuid(),workspace uuid not null references aura_identity.workspace,
 actor uuid not null references auth.users,subject uuid references aura_identity.workspace,
 kind text not null check(kind in ('account','campaign','message','portfolio','content','commercial','review','identity','professional')),
 category text not null check(category in ('impersonation','fees','harassment','deception','spam','rights','synthetic','other','verification')),
 details text not null check(length(trim(details)) between 3 and 1200),
 reference text check(length(reference)<=240),policy text not null references aura_trust.policy,
 state text not null default 'pending' check(state in ('pending','investigating','information required','decided','appealed','closed')),
 reviewer uuid references auth.users,decision text check(decision in ('dismiss','warn','restrict','hide','verify','reject')),
 notice text,decided_by uuid references auth.users,appeal text,appeal_actor uuid references auth.users,
 outcome text check(outcome in ('affirm','reverse')),resolution text,
 evidence uuid references aura_trust.attestation,created_at timestamptz not null default clock_timestamp(),
 updated_at timestamptz not null default clock_timestamp(),revision int not null default 1
);
create unique index one_pending_report on aura_trust.file(actor,workspace,kind,category,coalesce(subject,workspace),coalesce(reference,'')) where state not in ('closed','decided');
create unique index one_check on aura_trust.file(workspace,kind) where category='verification' and state not in ('closed','decided');
create index trust_subject on aura_trust.file(subject,decision);
create table aura_trust.history(
 seq bigint generated always as identity primary key,file_id uuid not null references aura_trust.file,
 actor uuid not null references auth.users,operation text not null,purpose text not null,at timestamptz not null default clock_timestamp()
);
create trigger immutable_history before update or delete on aura_trust.history for each row execute function aura_control.immutable();
create table aura_trust.feedback(
 id uuid primary key default gen_random_uuid(),collaboration uuid not null references aura_collaboration.workspace,
 workspace uuid not null references aura_identity.workspace,recipient uuid not null references aura_identity.workspace,
 author uuid not null references auth.users,body text not null check(length(trim(body)) between 10 and 800),
 created_at timestamptz not null default now(),unique(collaboration,workspace)
);
do $$ declare t text;begin
 foreach t in array array['file','history','feedback','policy','attestation'] loop execute format('alter table aura_trust.%I enable row level security',t);end loop;
end $$;
revoke all on all tables in schema aura_trust from anon,authenticated,public;

create function aura_trust.contacts(w uuid) returns table(id uuid,name text,kind text) language sql stable set search_path='' as $$
 with links(a,b) as (
 select brand_workspace_id,creator_workspace_id from aura_apply.invitation
 union select brand_workspace_id,creator_workspace_id from aura_apply.enquiry
 union select brand_workspace_id,creator_workspace_id from aura_apply.collaboration
 union select brand_workspace,creator_workspace from aura_collaboration.workspace
 union select c.workspace_id,x.creator_workspace_id from aura_apply.application x join aura_market.campaign c on c.id=x.campaign_id where x.submitted_at is not null
 )
 select distinct p.id,p.name,p.kind from links l join aura_identity.workspace p on p.id=case when a=w then b else a end where w in (a,b)
$$;
create function aura_trust.verified(w uuid,k text) returns boolean language sql stable set search_path='' as $$
 select exists(select from aura_trust.file f join aura_trust.attestation a on a.id=f.evidence
 join aura_identity.membership m on m.user_id=f.actor and m.workspace_id=f.workspace and m.active and m.role='owner'
 where f.workspace=w and f.kind=k and f.decision='verify' and a.workspace=w and a.subject=f.actor and a.category=k
 and a.valid_until>now() and a.revoked_at is null)
$$;
create function aura_trust.restricted(w uuid) returns boolean language sql stable set search_path='' as $$
 select exists(select from aura_trust.file where subject=w and decision='restrict' and outcome is distinct from 'reverse')
$$;
-- Only gate new commitments. Existing collaboration and payment records remain independent.
create function aura_trust.guard() returns trigger language plpgsql security definer set search_path='' as $$
declare w uuid;cat text;cfg aura_trust.policy;
begin
 select * into strict cfg from aura_trust.policy where current_version;
 if tg_table_name='application' then
  if new.status<>'submitted' or (tg_op='UPDATE' and old.status='submitted') then return new;end if;
  w:=new.creator_workspace_id;
  select category into strict cat from aura_market.campaign where id=new.campaign_id;
  if cat='paid' and cfg.paid_identity_required and not aura_trust.verified(w,'identity') then raise exception 'Identity required' using errcode='42501';end if;
 elsif tg_table_name='campaign' then
  if new.status<>'published' or (tg_op='UPDATE' and old.status='published' and old.published_version is not distinct from new.published_version) then return new;end if;
  w:=new.workspace_id;cat:=new.category;
 else
  w:=new.brand_workspace_id;
  if exists(select from aura_apply.block where brand_workspace_id=w and creator_workspace_id=new.creator_workspace_id) then raise exception 'Unavailable' using errcode='42501';end if;
 end if;
 if aura_trust.restricted(w) or cat=any(cfg.restricted_categories)
  or (tg_table_name<>'application' and not exists(select from aura_identity.workspace where id=w and kind='brand' and status='open' and verification='verified'))
 then raise exception 'Commercial action unavailable' using errcode='42501';end if;
 return new;
end $$;
create trigger trust_application before insert or update of status on aura_apply.application for each row execute function aura_trust.guard();
create trigger trust_campaign before insert or update of status,published_version on aura_market.campaign for each row execute function aura_trust.guard();
create trigger trust_invitation before insert on aura_apply.invitation for each row execute function aura_trust.guard();
create trigger trust_enquiry before insert on aura_apply.enquiry for each row execute function aura_trust.guard();

create function public.aura_trust_centre(p_workspace uuid,p_action text default 'read',p_data jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=aura_identity.eligible();w uuid:=p_workspace;ws aura_identity.workspace;cfg aura_trust.policy;f aura_trust.file;
 k text:=p_data->>'kind';cat text:=p_data->>'category';note text:=trim(p_data->>'body');ref text:=nullif(trim(p_data->>'reference'),'');
 target uuid:=nullif(p_data->>'target','')::uuid;owner_ boolean;manager boolean;recipient_ uuid;
begin
 select b.* into strict ws from aura_identity.workspace b join aura_identity.membership m on m.workspace_id=b.id
 where b.id=w and m.user_id=u and m.active;
 select role='owner',role in ('owner','admin') into owner_,manager from aura_identity.membership where workspace_id=w and user_id=u and active;
 select * into strict cfg from aura_trust.policy where current_version;
 if p_action in ('report','request','reply','appeal','feedback') and coalesce(length(note),0) not between 3 and 1200 then raise exception 'Details required';end if;
 if p_action='report' then
  if k in ('identity','professional') or cat='verification' then raise exception 'Invalid report';end if;
  if k='review' then
   ref:=ref::uuid::text;
   select workspace into strict target from aura_trust.feedback where recipient=w and id=ref::uuid;
  elsif target is not null then
   if not manager or not exists(select from aura_trust.contacts(w) where id=target) then raise exception 'Unknown contact' using errcode='42501';end if;
  elsif ref is null then raise exception 'Reference required';end if;
  insert into aura_trust.file(workspace,actor,subject,kind,category,details,reference,policy)
   values(w,u,target,k,cat,note,ref,cfg.version) returning * into f;
 elsif p_action='request' then
  if not owner_ or ws.kind<>'creator' or ws.status<>'open' or k is null or k not in ('identity','professional')
    or not (case when k='identity' then cfg.identity_intake else cfg.professional_intake end)
    or aura_trust.verified(w,k) then raise exception 'Verification unavailable' using errcode='42501';end if;
  insert into aura_trust.file(workspace,actor,subject,kind,category,details,policy) values(w,u,w,k,'verification',note,cfg.version) returning * into f;
 elsif p_action in ('reply','appeal') then
  select * into strict f from aura_trust.file where id=(p_data->>'id')::uuid and (workspace=w or subject=w) for update;
  if p_action='reply' and f.state='information required' and f.actor=u and f.workspace=w then
   update aura_trust.file set state='pending',reviewer=null,updated_at=clock_timestamp(),revision=revision+1 where id=f.id;
  elsif p_action='appeal' and f.state='decided' and (
   (f.decision in ('warn','restrict','hide') and f.subject=w and manager)
   or (f.decision in ('dismiss','reject') and f.actor=u and f.workspace=w)) then
   update aura_trust.file set state='appealed',appeal=note,appeal_actor=u,reviewer=null,updated_at=clock_timestamp(),revision=revision+1 where id=f.id;
  else raise exception 'Unavailable' using errcode='42501';end if;
 elsif p_action in ('block','unblock') then
  if not owner_ or ws.kind<>'creator' or not (exists(select from aura_trust.contacts(w) where id=target and kind='brand')
    or exists(select from aura_apply.block where creator_workspace_id=w and brand_workspace_id=target)) then raise exception 'Unavailable' using errcode='42501';end if;
  perform public.aura_apply_block(w,target,p_action='block');
 elsif p_action='feedback' then
  select case when x.creator_workspace=w then x.brand_workspace else x.creator_workspace end into strict recipient_
   from aura_collaboration.workspace x join aura_collaboration.participant p on p.collaboration_id=x.id and p.active and p.user_id=u
   where x.id=target and x.document->>'status'='Completed' and ws.status='open'
   and ((p.side='creator' and x.creator_workspace=w) or (p.side='brand' and x.brand_workspace=w));
  if exists(select from aura_identity.membership where workspace_id=recipient_ and active and user_id=u) then raise exception 'Conflict' using errcode='42501';end if;
  insert into aura_trust.feedback(collaboration,workspace,recipient,author,body) values(target,w,recipient_,u,note);
 elsif p_action is distinct from 'read' then raise exception 'Unknown action';end if;
 if f.id is not null then insert into aura_trust.history(file_id,actor,operation,purpose) values(f.id,u,p_action,case when p_action in ('reply','appeal') then note else cfg.version end);end if;

 return jsonb_build_object('id',w,'name',ws.name,'kind',ws.kind,'owner',owner_,'policy',cfg.version,'restricted',aura_trust.restricted(w),
  'checks',(select coalesce(jsonb_agg(r),'[]') from (
   select 'Email' label,'verified' status,'Your sign-in address' detail,false available
   union all select 'Business',ws.verification,'Business eligibility',false where ws.kind='brand'
   union all select 'Agency',coalesce((select status from aura_agency.verification where workspace_id=w),'not requested'),'Client access needs separate approval',false where ws.kind='agency'
   union all select initcap(k2),case when aura_trust.verified(w,k2) then 'verified'
     else coalesce((select case when decision='verify' then case when a.revoked_at is null then 'expired' else 'revoked' end
      when state='appealed' then 'disputed' when decision='reject' then 'rejected' else state end
      from aura_trust.file x left join aura_trust.attestation a on a.id=x.evidence where x.workspace=w and x.kind=k2 and x.actor=u order by x.created_at desc limit 1),'not requested') end,
      case when k2='identity' then 'Private identity check' else 'Professional credentials' end,
      owner_ and ws.status='open' and case when k2='identity' then cfg.identity_intake else cfg.professional_intake end
     from unnest(array['identity','professional']) k2 where ws.kind='creator' and owner_
   union all select initcap(s.platform)||' · @'||s.handle,coalesce((select state from aura_social.ownership_claim where account_id=s.id order by (state='verified') desc,created_at desc limit 1),'not requested'),'Account ownership only',false
    from aura_creator.social_account s where s.workspace_id=w and ws.kind='creator' and owner_
  ) r),
  'contacts',(select coalesce(jsonb_agg(r),'[]') from (select * from aura_trust.contacts(w) where manager order by name) r),
  'blocked',(select coalesce(jsonb_agg(r),'[]') from (select b.id,b.name from aura_apply.block x join aura_identity.workspace b on b.id=x.brand_workspace_id where owner_ and x.creator_workspace_id=w) r),
  'cases',(select coalesce(jsonb_agg(r),'[]') from (
    select id,kind,category,state,updated_at,workspace=w as mine,
    case when workspace=w and category<>'verification' and decision in ('warn','restrict','hide') then 'reviewed'
      when outcome='reverse' then 'reversed' else decision end as decision,
    case when workspace=w and category<>'verification' and decision in ('warn','restrict','hide') then 'Review complete.'
      else coalesce(resolution,notice) end as notice,
    case when state='information required' and workspace=w then 'reply'
      when state='decided' and ((workspace=w and decision in ('reject','dismiss')) or (subject=w and decision in ('warn','restrict','hide'))) then 'appeal' end as next
    from aura_trust.file where (workspace=w and actor=u) or (subject=w and manager and decision in ('warn','restrict','hide')) order by updated_at desc
  ) r),
  'eligible',(select coalesce(jsonb_agg(r),'[]') from (
    select x.id,b.name from aura_collaboration.workspace x join aura_collaboration.participant p on p.collaboration_id=x.id and p.active and p.user_id=u
     join aura_identity.workspace b on b.id=case when x.creator_workspace=w then x.brand_workspace else x.creator_workspace end
     where x.document->>'status'='Completed' and ws.status='open' and ((p.side='creator' and x.creator_workspace=w) or (p.side='brand' and x.brand_workspace=w))
     and not exists(select from aura_identity.membership where workspace_id=b.id and active and user_id=u)
     and not exists(select from aura_trust.feedback where collaboration=x.id and workspace=w)
  ) r),
  'feedback',(select coalesce(jsonb_agg(r),'[]') from (
   select x.id,b.name,x.body,x.workspace=w as mine from aura_trust.feedback x join aura_identity.workspace b on b.id=case when x.workspace=w then x.recipient else x.workspace end
   where w in (x.workspace,x.recipient) and (manager or x.author=u)
   and not exists(select from aura_trust.file where kind='review' and reference=x.id::text and decision='hide' and outcome is distinct from 'reverse')
   order by x.created_at desc
  ) r)
 );
end $$;

create function public.aura_trust_review(p_environment text,p_area text,p_action text default 'read',p_data jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid;f aura_trust.file;why text:=trim(p_data->>'reason');msg text:=trim(p_data->>'notice');v text:=p_data->>'decision';proof uuid;
begin
 if p_environment is distinct from aura_control.env() or p_environment is null or p_area not in ('verification','moderation') then raise exception 'Denied' using errcode='42501';end if;
 u:=aura_control.require_access(p_area,p_action in ('decide','resolve'));
 if p_action in ('open','ask','decide','resolve') then
  if coalesce(length(why),0) not between 3 and 500 then raise exception 'Purpose required';end if;
  select * into strict f from aura_trust.file where id=(p_data->>'id')::uuid and (category='verification')=(p_area='verification') for update;
  if f.revision is distinct from (p_data->>'revision')::int or f.actor=u or f.appeal_actor=u or f.decided_by=u or
   (f.reviewer is not null and f.reviewer<>u and aura_control.allowed(f.reviewer,p_area)) or
   exists(select from aura_identity.membership where user_id=u and active and workspace_id in (f.subject,f.workspace)) then raise exception 'Unavailable' using errcode='42501';end if;
  if p_action='open' and f.state in ('pending','investigating','appealed') then
   update aura_trust.file set reviewer=u,state=case when state='appealed' then state else 'investigating' end,
    updated_at=clock_timestamp(),revision=revision+1 where id=f.id returning * into f;
  else
   if f.reviewer is distinct from u or coalesce(length(msg),0) not between 3 and 500 then raise exception 'Review required' using errcode='42501';end if;
   if p_action='ask' and f.state='investigating' then
    update aura_trust.file set state='information required',notice=msg,revision=revision+1,updated_at=clock_timestamp() where id=f.id;
   elsif p_action='decide' and f.state='investigating' and v is not null and
     ((p_area='verification' and v in ('verify','reject')) or
      (p_area='moderation' and (v='dismiss' or (f.subject is not null and v in ('warn','restrict')) or (f.kind='review' and v='hide')))) then
    if v='verify' then
     select id into strict proof from aura_trust.attestation where workspace=f.workspace and subject=f.actor and category=f.kind and revoked_at is null and valid_until>now() order by valid_until desc limit 1 for update;
    end if;
    update aura_trust.file set decision=v,outcome=null,resolution=null,notice=msg,decided_by=u,evidence=proof,state='decided',revision=revision+1,updated_at=clock_timestamp() where id=f.id;
   elsif p_action='resolve' and f.state='appealed' and v in ('affirm','reverse') then
    update aura_trust.file set outcome=v,resolution=msg,state=case when v='reverse' and decision in ('dismiss','reject') then 'pending' else 'closed' end,
     decision=case when v='reverse' and decision in ('dismiss','reject') then null else decision end,
     reviewer=null,revision=revision+1,updated_at=clock_timestamp() where id=f.id;
   else raise exception 'Action unavailable' using errcode='42501';end if;
  end if;
  insert into aura_trust.history(file_id,actor,operation,purpose) values(f.id,u,p_action||coalesce(' '||v,''),why);
  if p_action<>'open' then insert into aura_trust.history(file_id,actor,operation,purpose) values(f.id,u,'notice',msg);end if;
  perform aura_control.log('trust '||p_action,f.id::text,why);
  if p_action='open' then
   return jsonb_build_object('detail',jsonb_build_object('id',f.id,'revision',f.revision,'kind',f.kind,'state',f.state,'category',f.category,
    'details',f.details,'reference',f.reference,'decision',f.decision,'notice',f.notice,'appeal',f.appeal,'policy',f.policy,
    'target',(select name from aura_identity.workspace where id=f.subject and f.category<>'verification'),
    'feedback',(select body from aura_trust.feedback where f.kind='review' and id::text=f.reference),
    'issuer',(select issuer from aura_trust.attestation where workspace=f.workspace and subject=f.actor and category=f.kind and revoked_at is null and valid_until>now() order by valid_until desc limit 1),
    'history',(select coalesce(jsonb_agg(jsonb_build_object('action',operation,'text',purpose) order by seq),'[]') from aura_trust.history where file_id=f.id)
   ));
  end if;
 elsif p_action is distinct from 'read' then raise exception 'Invalid action';end if;
 perform aura_control.log('trust queue',p_area,'Assigned review');
 return jsonb_build_object('queue',(select coalesce(jsonb_agg(r),'[]') from (
  select id,kind,category,state,revision,created_at from aura_trust.file
  where (category='verification')=(p_area='verification') and state in ('pending','investigating','appealed')
   and actor<>u and decided_by is distinct from u and appeal_actor is distinct from u
   and (reviewer is null or reviewer=u or not aura_control.allowed(reviewer,p_area))
   and not exists(select from aura_identity.membership where user_id=u and active and workspace_id in (subject,workspace))
   order by state='appealed' desc,created_at
 ) r));
end $$;
-- M25 projections disclose only the need for attention, never the allegation or reporter.
alter function aura_notice.source(uuid,uuid,text,boolean,boolean,date,text) rename to source_before_trust;
create function aura_notice.source(w uuid,u uuid,k text,manager boolean,finance boolean,today date,zone text)
returns table(id text,category text,priority text,title text,stamp timestamptz,path text,thread text)
language sql stable set search_path='' as $$
 select * from aura_notice.source_before_trust(w,u,k,manager,finance,today,zone)
 union all
 select 'trust:'||f.id||':'||f.revision,'Security','high',
 case f.state when 'information required' then 'Trust Centre needs more information' else 'A safety review has been updated' end,
 f.updated_at,'/trust?w='||w,null
 from aura_trust.file f where f.state in ('decided','closed','information required') and
 ((f.workspace=w and f.actor=u) or (f.subject=w and f.decision in ('warn','restrict','hide') and exists(
 select from aura_identity.membership m where m.user_id=u and m.workspace_id=w and m.active and m.role in ('admin','owner'))))
$$;
revoke all on function aura_notice.source(uuid,uuid,text,boolean,boolean,date,text) from public,anon,authenticated;
revoke all on all functions in schema aura_trust from public,anon,authenticated;
revoke all on function public.aura_trust_centre(uuid,text,jsonb),public.aura_trust_review(text,text,text,jsonb) from public,anon;
grant execute on function public.aura_trust_centre(uuid,text,jsonb),public.aura_trust_review(text,text,text,jsonb) to authenticated;
commit;
