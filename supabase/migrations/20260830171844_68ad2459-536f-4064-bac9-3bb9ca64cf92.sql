drop policy if exists admin_insert_product_images on storage.objects;
create policy admin_insert_product_images on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and public.has_role(auth.uid(), 'admin'));

drop policy if exists admin_update_product_images on storage.objects;
create policy admin_update_product_images on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and public.has_role(auth.uid(), 'admin'))
  with check (bucket_id = 'product-images' and public.has_role(auth.uid(), 'admin'));

drop policy if exists admin_delete_product_images on storage.objects;
create policy admin_delete_product_images on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and public.has_role(auth.uid(), 'admin'));