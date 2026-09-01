create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated, service_role;

create or replace function private.has_role(_user_id uuid, _role public.app_role)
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

revoke execute on function private.has_role(uuid, public.app_role) from public;
grant execute on function private.has_role(uuid, public.app_role) to authenticated, service_role;

drop policy if exists admin_manage_categories on public.categories;
create policy admin_manage_categories on public.categories
  for all to authenticated
  using (private.has_role(auth.uid(), 'admin'))
  with check (private.has_role(auth.uid(), 'admin'));

drop policy if exists admin_manage_products on public.products;
create policy admin_manage_products on public.products
  for all to authenticated
  using (private.has_role(auth.uid(), 'admin'))
  with check (private.has_role(auth.uid(), 'admin'));

drop policy if exists admin_manage_testimonials on public.testimonials;
create policy admin_manage_testimonials on public.testimonials
  for all to authenticated
  using (private.has_role(auth.uid(), 'admin'))
  with check (private.has_role(auth.uid(), 'admin'));

drop policy if exists admin_manage_site_settings on public.site_settings;
create policy admin_manage_site_settings on public.site_settings
  for all to authenticated
  using (private.has_role(auth.uid(), 'admin'))
  with check (private.has_role(auth.uid(), 'admin'));

drop policy if exists admin_read_enquiries on public.enquiries;
create policy admin_read_enquiries on public.enquiries
  for select to authenticated
  using (private.has_role(auth.uid(), 'admin'));

drop policy if exists admin_update_enquiries on public.enquiries;
create policy admin_update_enquiries on public.enquiries
  for update to authenticated
  using (private.has_role(auth.uid(), 'admin'))
  with check (private.has_role(auth.uid(), 'admin'));

drop policy if exists admin_insert_product_images on storage.objects;
create policy admin_insert_product_images on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and private.has_role(auth.uid(), 'admin'));

drop policy if exists admin_update_product_images on storage.objects;
create policy admin_update_product_images on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and private.has_role(auth.uid(), 'admin'))
  with check (bucket_id = 'product-images' and private.has_role(auth.uid(), 'admin'));

drop policy if exists admin_delete_product_images on storage.objects;
create policy admin_delete_product_images on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and private.has_role(auth.uid(), 'admin'));

drop function if exists public.has_role(uuid, public.app_role);