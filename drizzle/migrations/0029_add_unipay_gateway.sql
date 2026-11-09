DO $$ DECLARE r record; BEGIN
  FOR r IN SELECT conrelid::regclass::text t, conname FROM pg_constraint WHERE contype='c'
    AND conrelid::regclass::text IN ('store_gateway_settings','store_gateway_credentials','store_payment_credentials')
    AND pg_get_constraintdef(oid) LIKE '%blackcat%' LOOP
    EXECUTE format('ALTER TABLE public.%I DROP CONSTRAINT %I', r.t, r.conname);
  END LOOP;
END $$;
ALTER TABLE public.store_gateway_credentials ADD CONSTRAINT store_gateway_credentials_gateway_check CHECK (gateway = ANY (ARRAY['blackcat','assetpay','codefy','umbrella','invictus','venuspay','unipay']));
ALTER TABLE public.store_payment_credentials ADD CONSTRAINT store_payment_credentials_gateway_check CHECK (gateway = ANY (ARRAY['blackcat','assetpay','codefy','umbrella','invictus','venuspay','unipay']));
ALTER TABLE public.store_gateway_settings ADD CONSTRAINT store_gateway_settings_priority_check CHECK (cardinality(priority) >= 1 AND cardinality(priority) <= 7 AND priority <@ ARRAY['blackcat','assetpay','codefy','umbrella','invictus','venuspay','unipay']);
UPDATE public.store_gateway_settings SET priority = ARRAY['unipay'] || array_remove(priority, 'unipay') WHERE id;