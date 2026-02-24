-- Phase 16: True Multitenancy RLS Hardening

-- 1. Create a secure, optimized function to retrieve the authenticated user's hospital_id
-- We use a dedicated function rather than joining on the profiles table in every policy to significantly improve query performance.
create or replace function public.get_auth_hospital_id()
returns uuid
language sql
security definer
set search_path = public
stable
as $$
  select hospital_id from public.profiles where id = auth.uid() limit 1;
$$;

-- 2. Harden the Profiles table itself
-- A user can only see profiles belonging to their own hospital_id.
drop policy if exists "Users can view their own profile" on public.profiles;
drop policy if exists "Enable read access for all users" on public.profiles;
drop policy if exists "Users can view profiles within their hospital" on public.profiles;
drop policy if exists "Users can update their own profile" on public.profiles;

create policy "Users can view profiles within their hospital"
on public.profiles
for select
to authenticated
using (
  hospital_id = public.get_auth_hospital_id()
);

create policy "Users can update their own profile"
on public.profiles
for update
to authenticated
using ( id = auth.uid() )
with check ( id = auth.uid() );


-- 3. Harden Core Tables to strictly scope by hospital_id
-- Instead of relying on the frontend to pass `hospital_id`, the database now inherently restricts access.

-- Table: patients
drop policy if exists "Enable read access for all verified users" on public.patients;
drop policy if exists "Enable read access for hospital staff" on public.patients;
create policy "Enable read access for hospital staff"
on public.patients for select to authenticated
using ( hospital_id = public.get_auth_hospital_id() );

drop policy if exists "Enable insert for authenticated users only" on public.patients;
drop policy if exists "Enable insert for hospital staff" on public.patients;
create policy "Enable insert for hospital staff"
on public.patients for insert to authenticated
with check ( hospital_id = public.get_auth_hospital_id() );

drop policy if exists "Enable update for users based on id" on public.patients;
drop policy if exists "Enable update for hospital staff" on public.patients;
create policy "Enable update for hospital staff"
on public.patients for update to authenticated
using ( hospital_id = public.get_auth_hospital_id() );

-- Table: encounters
drop policy if exists "Enable read access for all users" on public.encounters;
drop policy if exists "Enable read access for hospital staff" on public.encounters;
create policy "Enable read access for hospital staff"
on public.encounters for select to authenticated
using ( hospital_id = public.get_auth_hospital_id() );

drop policy if exists "Enable insert for authenticated users only" on public.encounters;
drop policy if exists "Enable insert for hospital staff" on public.encounters;
create policy "Enable insert for hospital staff"
on public.encounters for insert to authenticated
with check ( hospital_id = public.get_auth_hospital_id() );

-- Removed mock billing table RLS as it doesn't exist yet

-- Table: clinical_alerts
drop policy if exists "Enable read access for all users" on public.clinical_alerts;
drop policy if exists "Enable read access for hospital staff" on public.clinical_alerts;
create policy "Enable read access for hospital staff"
on public.clinical_alerts for select to authenticated
using ( hospital_id = public.get_auth_hospital_id() );

-- Table: appointments
drop policy if exists "Enable read access for all users" on public.appointments;
drop policy if exists "Enable read access for hospital staff" on public.appointments;
create policy "Enable read access for hospital staff"
on public.appointments for select to authenticated
using ( hospital_id = public.get_auth_hospital_id() );
