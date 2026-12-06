-- M02 · Required date of birth replaces the 18+ self-attestation.
-- Owner decision, 6 December 2026: sign-up asks for a date of birth and has
-- no minimum age. Existing profiles keep their attestation timestamp and get
-- a null date of birth, collected later through profile completion.
begin;
alter table aura_identity.profile
  add column date_of_birth date check (date_of_birth >= date '1900-01-01'),
  alter column adult_attested_at drop not null,
  alter column adult_attested_at drop default;
comment on column aura_identity.profile.date_of_birth is
  'Self-declared at identity completion. Not identity-verified. No minimum age.';
comment on column aura_identity.profile.adult_attested_at is
  'Legacy 18+ attestation from before 2026-12-18; not collected for new profiles.';

drop function public.aura_complete_identity(text, text, boolean, text);
create function public.aura_complete_identity(p_name text, p_country text, p_date_of_birth date, p_mobile text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  u uuid := aura_identity.actor();
  today date := (now() at time zone 'utc')::date;
begin
  -- A real date, not in the future and at most 120 years ago (UTC).
  if p_date_of_birth is null or p_date_of_birth > today
     or p_date_of_birth < (today - interval '120 years')::date then
    raise exception 'Valid date of birth required' using errcode = '22023';
  end if;
  insert into aura_identity.profile (user_id, full_name, country, mobile, date_of_birth)
  values (u, trim(p_name), p_country, nullif(p_mobile, ''), p_date_of_birth)
  on conflict (user_id) do nothing;
end $$;
revoke all on function public.aura_complete_identity(text, text, date, text) from public, anon, authenticated;
grant execute on function public.aura_complete_identity(text, text, date, text) to authenticated;
commit;
