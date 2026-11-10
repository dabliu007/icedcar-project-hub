ALTER TABLE public.store_orders ADD COLUMN IF NOT EXISTS cpf_hash text;
CREATE INDEX IF NOT EXISTS store_orders_cpf_hash_idx ON public.store_orders (cpf_hash);