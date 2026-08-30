-- 1. Role infrastructure
do $$ begin
  create type public.app_role as enum ('admin');
exception when duplicate_object then null; end $$;

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, role)
);

grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;

alter table public.user_roles enable row level security;

drop policy if exists user_roles_read_own on public.user_roles;
create policy user_roles_read_own on public.user_roles
  for select to authenticated using (user_id = auth.uid());

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  )
$$;

-- Preserve existing admin access for the current owner account
insert into public.user_roles (user_id, role)
select id, 'admin'::public.app_role from auth.users where email = 'aryaindi04@gmail.com'
on conflict (user_id, role) do nothing;

-- 2. Replace hardcoded-email admin policies with role-based checks
drop policy if exists admin_manage_categories on public.categories;
create policy admin_manage_categories on public.categories
  for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

drop policy if exists admin_manage_products on public.products;
create policy admin_manage_products on public.products
  for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

drop policy if exists admin_manage_testimonials on public.testimonials;
create policy admin_manage_testimonials on public.testimonials
  for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

drop policy if exists admin_manage_site_settings on public.site_settings;
create policy admin_manage_site_settings on public.site_settings
  for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- 3. Enquiries: anonymous insert only; admin read/update
drop policy if exists admin_manage_enquiries on public.enquiries;
create policy admin_read_enquiries on public.enquiries
  for select to authenticated using (public.has_role(auth.uid(), 'admin'));

drop policy if exists admin_update_enquiries on public.enquiries;
create policy admin_update_enquiries on public.enquiries
  for update to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

drop policy if exists public_create_enquiries on public.enquiries;
create policy public_create_enquiries on public.enquiries
  for insert to anon, authenticated with check (true);

revoke all on public.enquiries from anon;
grant insert on public.enquiries to anon;
grant select, insert, update on public.enquiries to authenticated;
grant all on public.enquiries to service_role;

-- 4. Site settings: anonymous visitors get only public display columns
revoke all on public.site_settings from anon;
grant select (
  id, company_name, legal_name, phone, whatsapp, email, address,
  business_hours, instagram, homepage_copy, section_visibility
) on public.site_settings to anon;
grant select, insert, update, delete on public.site_settings to authenticated;
grant all on public.site_settings to service_role;