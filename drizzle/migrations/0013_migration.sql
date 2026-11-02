ALTER TABLE public.store_orders ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'produto';
ALTER TABLE public.store_orders ADD COLUMN IF NOT EXISTS pix_copied_at timestamptz;
ALTER TABLE public.store_orders ADD COLUMN IF NOT EXISTS pix_copy_count integer NOT NULL DEFAULT 0;