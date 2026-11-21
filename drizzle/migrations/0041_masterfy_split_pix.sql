ALTER TABLE public.store_orders ADD COLUMN pix_parts_count integer NOT NULL DEFAULT 1 CHECK (pix_parts_count BETWEEN 1 AND 3);
CREATE TABLE public.store_pix_parts (
 transaction_id text PRIMARY KEY,
 parent_transaction_id text NOT NULL,
 external_ref text NOT NULL,
 part_index integer NOT NULL CHECK (part_index BETWEEN 1 AND 3),
 part_count integer NOT NULL CHECK (part_count BETWEEN 2 AND 3),
 amount_cents integer NOT NULL CHECK (amount_cents BETWEEN 1 AND 25000),
 pix_code text NOT NULL,
 provider_status text NOT NULL DEFAULT 'PENDING',
 paid_at timestamptz,
 UNIQUE(parent_transaction_id, part_index),
 CHECK (part_index <= part_count)
);
GRANT ALL ON public.store_pix_parts TO service_role;
ALTER TABLE public.store_pix_parts ENABLE ROW LEVEL SECURITY;
CREATE INDEX store_pix_parts_parent_idx ON public.store_pix_parts(parent_transaction_id);
CREATE FUNCTION public.record_masterfy_pix_part(p_transaction_id text, p_status text, p_paid_at timestamptz)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE parent_id text;
BEGIN
 SELECT parent_transaction_id INTO parent_id FROM public.store_pix_parts WHERE transaction_id = p_transaction_id;
 IF parent_id IS NULL THEN RAISE EXCEPTION 'Payment part not found'; END IF;
 PERFORM 1 FROM public.store_orders WHERE transaction_id = parent_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Order not persisted yet'; END IF;
 IF p_status = 'PAID' AND p_paid_at IS NULL THEN RAISE EXCEPTION 'Payment timestamp required'; END IF;
 UPDATE public.store_pix_parts SET provider_status = p_status, paid_at = CASE WHEN p_status = 'PAID' THEN p_paid_at ELSE NULL END WHERE transaction_id = p_transaction_id AND provider_status <> 'PAID';
 RETURN parent_id;
END $$;
REVOKE ALL ON FUNCTION public.record_masterfy_pix_part(text,text,timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_masterfy_pix_part(text,text,timestamptz) TO service_role;
CREATE FUNCTION public.guard_split_pix_approval() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE part_total bigint; part_rows integer; complete boolean;
BEGIN
 IF NEW.pix_parts_count > 1 AND NEW.status = 'paid' THEN
 SELECT count(*), sum(amount_cents), bool_and(provider_status = 'PAID' AND paid_at IS NOT NULL AND part_count = NEW.pix_parts_count)
 INTO part_rows, part_total, complete FROM public.store_pix_parts WHERE parent_transaction_id = NEW.transaction_id;
 IF part_rows <> NEW.pix_parts_count OR part_total <> round(NEW.amount * 100) OR complete IS DISTINCT FROM true THEN
 RAISE EXCEPTION 'All Pix parts must be confirmed before approving this order';
 END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER guard_split_pix_approval BEFORE INSERT OR UPDATE OF status, amount, pix_parts_count ON public.store_orders FOR EACH ROW EXECUTE FUNCTION public.guard_split_pix_approval();