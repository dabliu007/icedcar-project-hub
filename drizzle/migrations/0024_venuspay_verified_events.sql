CREATE TABLE public.store_venuspay_events (
 transaction_id uuid NOT NULL,
 event text NOT NULL,
 status text NOT NULL,
 amount numeric NOT NULL,
 occurred_at timestamptz NOT NULL,
 processed_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (transaction_id, event)
);
GRANT ALL ON public.store_venuspay_events TO service_role;
ALTER TABLE public.store_venuspay_events ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.apply_venuspay_event(p_transaction_id uuid, p_event text, p_status text, p_amount numeric, p_occurred_at timestamptz)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o public.store_orders%ROWTYPE;
BEGIN
 SELECT * INTO o FROM public.store_orders WHERE transaction_id = 'vnp_' || p_transaction_id::text FOR UPDATE;
 IF NOT FOUND THEN RETURN 'not_found'; END IF;
 IF o.amount <> p_amount THEN RAISE EXCEPTION 'Payment amount mismatch'; END IF;
 IF p_event NOT IN ('sale.approved','sale.declined','sale.refunded','sale.chargeback','pix.generated','checkout.started') THEN RAISE EXCEPTION 'Invalid event'; END IF;
 INSERT INTO public.store_venuspay_events(transaction_id,event,status,amount,occurred_at) VALUES(p_transaction_id,p_event,p_status,p_amount,p_occurred_at) ON CONFLICT DO NOTHING;
 IF NOT FOUND THEN RETURN 'duplicate'; END IF;
 IF p_event IN ('sale.refunded','sale.chargeback') THEN
  UPDATE public.store_orders SET status='cancelled', provider_status=p_status WHERE id=o.id;
 ELSIF p_event='sale.approved' AND o.provider_status NOT IN ('refunded','chargeback') THEN
  UPDATE public.store_orders SET status='paid', provider_status='approved', paid_at=COALESCE(paid_at,p_occurred_at) WHERE id=o.id;
 ELSIF p_event='sale.declined' AND o.status<>'paid' AND o.provider_status NOT IN ('refunded','chargeback') THEN
  UPDATE public.store_orders SET status='cancelled',provider_status='declined' WHERE id=o.id;
 END IF;
 RETURN 'processed';
END;
$$;
REVOKE ALL ON FUNCTION public.apply_venuspay_event(uuid,text,text,numeric,timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_venuspay_event(uuid,text,text,numeric,timestamptz) TO service_role;