CREATE TABLE public.store_gateway_settings (
 id boolean PRIMARY KEY DEFAULT true CHECK (id),
 priority text[] NOT NULL DEFAULT ARRAY['assetpay','codefy','umbrella'],
 updated_at timestamptz NOT NULL DEFAULT now(),
 CHECK (cardinality(priority) BETWEEN 1 AND 3 AND priority <@ ARRAY['assetpay','codefy','umbrella']::text[])
);
GRANT SELECT, INSERT, UPDATE ON public.store_gateway_settings TO authenticated;
GRANT ALL ON public.store_gateway_settings TO service_role;
ALTER TABLE public.store_gateway_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY admin_gateway_settings ON public.store_gateway_settings FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TABLE public.store_gateway_credentials (
 gateway text PRIMARY KEY CHECK (gateway IN ('assetpay','codefy','umbrella')),
 encrypted_value text NOT NULL,
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.store_gateway_credentials TO service_role;
ALTER TABLE public.store_gateway_credentials ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.store_payment_credentials (
 transaction_id text PRIMARY KEY,
 gateway text NOT NULL CHECK (gateway IN ('assetpay','codefy','umbrella')),
 encrypted_value text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.store_payment_credentials TO service_role;
ALTER TABLE public.store_payment_credentials ENABLE ROW LEVEL SECURITY;