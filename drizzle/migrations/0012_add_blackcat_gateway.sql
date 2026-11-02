ALTER TABLE public.store_gateway_settings DROP CONSTRAINT store_gateway_settings_priority_check;
ALTER TABLE public.store_gateway_settings ADD CONSTRAINT store_gateway_settings_priority_check CHECK (cardinality(priority) >= 1 AND cardinality(priority) <= 5 AND priority <@ ARRAY['blackcat','assetpay','codefy','umbrella','invictus']::text[]);
ALTER TABLE public.store_gateway_credentials DROP CONSTRAINT store_gateway_credentials_gateway_check;
ALTER TABLE public.store_gateway_credentials ADD CONSTRAINT store_gateway_credentials_gateway_check CHECK (gateway = ANY (ARRAY['blackcat','assetpay','codefy','umbrella','invictus']::text[]));
ALTER TABLE public.store_payment_credentials DROP CONSTRAINT store_payment_credentials_gateway_check;
ALTER TABLE public.store_payment_credentials ADD CONSTRAINT store_payment_credentials_gateway_check CHECK (gateway = ANY (ARRAY['blackcat','assetpay','codefy','umbrella','invictus']::text[]));
UPDATE public.store_gateway_settings SET priority = ARRAY['blackcat','invictus','assetpay','codefy','umbrella']::text[] WHERE id = true;
