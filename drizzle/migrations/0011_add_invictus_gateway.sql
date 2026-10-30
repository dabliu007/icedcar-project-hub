ALTER TABLE public.store_gateway_settings DROP CONSTRAINT store_gateway_settings_priority_check;
ALTER TABLE public.store_gateway_settings ADD CONSTRAINT store_gateway_settings_priority_check CHECK (cardinality(priority) >= 1 AND cardinality(priority) <= 4 AND priority <@ ARRAY['assetpay','codefy','umbrella','invictus']::text[]);
ALTER TABLE public.store_gateway_credentials DROP CONSTRAINT store_gateway_credentials_gateway_check;
ALTER TABLE public.store_gateway_credentials ADD CONSTRAINT store_gateway_credentials_gateway_check CHECK (gateway = ANY (ARRAY['assetpay','codefy','umbrella','invictus']::text[]));
DO $$ DECLARE c text; BEGIN
  FOR c IN SELECT conname FROM pg_constraint WHERE conrelid='public.store_payment_credentials'::regclass AND contype='c' AND pg_get_constraintdef(oid) LIKE '%umbrella%' LOOP
    EXECUTE format('ALTER TABLE public.store_payment_credentials DROP CONSTRAINT %I', c);
  END LOOP;
END $$;
ALTER TABLE public.store_payment_credentials ADD CONSTRAINT store_payment_credentials_gateway_check CHECK (gateway = ANY (ARRAY['assetpay','codefy','umbrella','invictus']::text[]));