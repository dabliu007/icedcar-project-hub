ALTER POLICY product_photos_read ON storage.objects TO anon, authenticated USING (
  bucket_id = 'store-products' AND EXISTS (
    SELECT 1 FROM public.store_product_content AS product
    WHERE EXISTS (
      SELECT 1 FROM jsonb_array_elements(product.images) AS photo
      WHERE photo->>'path' = storage.objects.name
    )
  )
);
CREATE POLICY product_photos_admin_read ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'store-products' AND public.has_role(auth.uid(), 'admin'::public.app_role));