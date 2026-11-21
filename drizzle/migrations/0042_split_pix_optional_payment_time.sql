CREATE OR REPLACE FUNCTION public.record_masterfy_pix_part(p_transaction_id text, p_status text, p_paid_at timestamptz DEFAULT NULL)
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