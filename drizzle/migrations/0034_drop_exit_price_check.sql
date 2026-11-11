DO $$ DECLARE c text; BEGIN
  SELECT conname INTO c FROM pg_constraint WHERE conrelid='public.store_pricing_settings'::regclass AND pg_get_constraintdef(oid) LIKE '%exit_price < price%';
  IF c IS NOT NULL THEN EXECUTE format('ALTER TABLE public.store_pricing_settings DROP CONSTRAINT %I', c); END IF;
END $$;
COMMENT ON COLUMN public.store_pricing_settings.exit_price IS 'DEPRECATED: exit offer removed; no longer constrains price';