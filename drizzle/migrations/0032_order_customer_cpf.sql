ALTER TABLE public.store_orders ADD COLUMN IF NOT EXISTS customer_cpf text;
CREATE INDEX IF NOT EXISTS store_orders_tracking_code_idx ON public.store_orders (upper(tracking_code));