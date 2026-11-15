CREATE SEQUENCE public.store_tracking_number_seq START WITH 3719314001 MAXVALUE 9999999999 NO CYCLE;
REVOKE ALL ON SEQUENCE public.store_tracking_number_seq FROM PUBLIC, anon, authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.store_tracking_number_seq TO service_role;
CREATE OR REPLACE FUNCTION public.attach_paid_order_tracking() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE candidate text;
BEGIN
  IF NEW.status = 'paid' AND NEW.kind = 'produto' AND btrim(coalesce(NEW.tracking_code, '')) = '' THEN
    PERFORM pg_advisory_xact_lock(3719314001);
    LOOP
      candidate := 'BR' || lpad(nextval('public.store_tracking_number_seq')::text, 10, '0') || 'A';
      EXIT WHEN NOT EXISTS (SELECT 1 FROM public.store_orders WHERE upper(tracking_code) = candidate);
    END LOOP;
    NEW.tracking_code := candidate;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.attach_paid_order_tracking() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.attach_paid_order_tracking() TO service_role;
CREATE TRIGGER attach_paid_order_tracking BEFORE INSERT OR UPDATE ON public.store_orders FOR EACH ROW EXECUTE FUNCTION public.attach_paid_order_tracking();