CREATE TABLE public.store_product_content (
 slug text PRIMARY KEY,
 title text NOT NULL DEFAULT '',
 summary text NOT NULL DEFAULT '',
 description text NOT NULL DEFAULT '',
 images jsonb NOT NULL DEFAULT '[]'::jsonb,
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.store_product_content TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.store_product_content TO authenticated;
GRANT ALL ON public.store_product_content TO service_role;
ALTER TABLE public.store_product_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY product_content_public_read ON public.store_product_content FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY product_content_admin_write ON public.store_product_content FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY product_photos_read ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'store-products');
CREATE POLICY product_photos_admin_insert ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'store-products' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY product_photos_admin_update ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'store-products' AND public.has_role(auth.uid(), 'admin')) WITH CHECK (bucket_id = 'store-products' AND public.has_role(auth.uid(), 'admin'));