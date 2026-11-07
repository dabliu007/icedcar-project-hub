CREATE TABLE public.store_pricing_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id = true),
  price numeric(12,2) NOT NULL DEFAULT 249.90 CHECK (price > 0 AND price <= 100000),
  exit_price numeric(12,2) NOT NULL DEFAULT 199.90 CHECK (exit_price > 0 AND exit_price < price),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.store_pricing_settings TO anon, authenticated;
GRANT INSERT, UPDATE ON public.store_pricing_settings TO authenticated;
GRANT ALL ON public.store_pricing_settings TO service_role;
ALTER TABLE public.store_pricing_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY pricing_public_read ON public.store_pricing_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY pricing_admin_insert ON public.store_pricing_settings FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY pricing_admin_update ON public.store_pricing_settings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));