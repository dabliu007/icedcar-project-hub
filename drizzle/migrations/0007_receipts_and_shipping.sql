CREATE TABLE public.store_receipts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_ref text NOT NULL,
  customer_name text NOT NULL DEFAULT '',
  contact text NOT NULL DEFAULT '',
  file_path text NOT NULL,
  file_type text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'novo',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.store_receipts TO authenticated;
GRANT ALL ON public.store_receipts TO service_role;
ALTER TABLE public.store_receipts ENABLE ROW LEVEL SECURITY;
CREATE POLICY admin_receipts_select ON public.store_receipts FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY admin_receipts_update ON public.store_receipts FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
CREATE INDEX store_receipts_created_idx ON public.store_receipts (created_at DESC);

ALTER TABLE public.store_orders ADD COLUMN tracking_code text NOT NULL DEFAULT '';
ALTER TABLE public.store_orders ADD COLUMN shipping_status text NOT NULL DEFAULT 'aguardando';
ALTER TABLE public.store_orders ADD COLUMN shipping_updated_at timestamptz;
GRANT UPDATE (tracking_code, shipping_status, shipping_updated_at) ON public.store_orders TO authenticated;
CREATE POLICY admin_orders_shipping_update ON public.store_orders FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY admin_read_receipt_files ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'store-receipts' AND public.has_role(auth.uid(), 'admin'::app_role));