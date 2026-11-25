ALTER TABLE public.store_orders
 ADD COLUMN IF NOT EXISTS click_captured_at timestamptz,
 ADD COLUMN IF NOT EXISTS google_conversion_status text NOT NULL DEFAULT 'pending',
 ADD COLUMN IF NOT EXISTS google_conversion_sent_at timestamptz,
 ADD COLUMN IF NOT EXISTS google_conversion_error text,
 ADD COLUMN IF NOT EXISTS google_conversion_attempts integer NOT NULL DEFAULT 0,
 ADD COLUMN IF NOT EXISTS google_conversion_next_at timestamptz,
 ADD COLUMN IF NOT EXISTS google_conversion_results jsonb NOT NULL DEFAULT '{}'::jsonb;
-- Sales confirmed before this integration were already counted by the browser tags.
UPDATE public.store_orders SET google_conversion_status='legacy' WHERE status='paid';
CREATE INDEX IF NOT EXISTS store_orders_google_conversion_status_idx ON public.store_orders(google_conversion_status, status);