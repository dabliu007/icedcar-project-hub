ALTER TABLE public.store_orders ADD COLUMN IF NOT EXISTS meta_context jsonb;
CREATE TABLE public.store_meta_deliveries (
 order_id uuid NOT NULL REFERENCES public.store_orders(id) ON DELETE CASCADE,
 pixel_id text NOT NULL,
 event_id text NOT NULL,
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','sending','sent','failed','skipped')),
 attempts integer NOT NULL DEFAULT 0,
 first_attempt_at timestamptz,
 lease_until timestamptz,
 sent_at timestamptz,
 error_code text,
 PRIMARY KEY (order_id,pixel_id)
);
GRANT ALL ON public.store_meta_deliveries TO service_role;
ALTER TABLE public.store_meta_deliveries ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.store_meta_deliveries IS 'Server-only Meta Purchase delivery ledger; no browser access. Stable event ID shared with browser Pixel.';