CREATE OR REPLACE FUNCTION public.admin_visit_flow(p_from timestamptz, p_to timestamptz)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path = public AS $$
DECLARE result jsonb;
BEGIN
 IF NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN RAISE EXCEPTION 'Acesso restrito'; END IF;
 IF p_from IS NULL OR p_to IS NULL OR p_to <= p_from OR p_to - p_from > interval '366 days' THEN RAISE EXCEPTION 'Período inválido'; END IF;
 WITH stage_visits AS (
 SELECT s.id,
 s.created_at >= p_from AND s.created_at < p_to AS started,
 s.last_seen >= p_from AND s.last_seen < p_to AS recent,
 s.page,
 EXISTS (SELECT 1 FROM jsonb_array_elements(s.journey) e WHERE e->>'at' >= to_char(p_from AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AND e->>'at' < to_char(p_to AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')) AS visited,
 EXISTS (SELECT 1 FROM jsonb_array_elements(s.journey) e WHERE e->>'page' = '/personalizar' AND (e->>'at')::timestamptz >= p_from AND (e->>'at')::timestamptz < p_to) AS personalized,
 EXISTS (SELECT 1 FROM jsonb_array_elements(s.journey) e WHERE e->>'page' = '/checkout' AND (e->>'at')::timestamptz >= p_from AND (e->>'at')::timestamptz < p_to) AS checkout
 FROM public.store_sessions s WHERE s.created_at < p_to AND s.last_seen >= p_from
 ), orders AS (
 SELECT session_id, status, created_at, paid_at FROM public.store_orders WHERE kind = 'produto' AND ((created_at >= p_from AND created_at < p_to) OR (status = 'paid' AND paid_at >= p_from AND paid_at < p_to))
 ), generated AS (SELECT * FROM orders WHERE created_at >= p_from AND created_at < p_to), paid AS (SELECT * FROM orders WHERE status = 'paid' AND paid_at >= p_from AND paid_at < p_to)
 SELECT jsonb_build_object(
 'visits', (SELECT count(*) FROM stage_visits WHERE started OR recent OR visited),
 'personalized', (SELECT count(*) FROM stage_visits WHERE personalized OR (recent AND page = '/personalizar')),
 'checkout', (SELECT count(*) FROM stage_visits WHERE checkout OR (recent AND page = '/checkout')),
 'generated', (SELECT count(DISTINCT session_id) FROM generated WHERE session_id IS NOT NULL),
 'paid', (SELECT count(DISTINCT session_id) FROM paid WHERE session_id IS NOT NULL),
 'orders', (SELECT count(*) FROM generated),
 'paidOrders', (SELECT count(*) FROM paid),
 'unlinkedOrders', (SELECT count(*) FROM generated WHERE session_id IS NULL),
 'unlinkedPaidOrders', (SELECT count(*) FROM paid WHERE session_id IS NULL)
 ) INTO result;
 RETURN result;
END; $$;
REVOKE ALL ON FUNCTION public.admin_visit_flow(timestamptz, timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_visit_flow(timestamptz, timestamptz) TO authenticated;
CREATE INDEX IF NOT EXISTS store_orders_product_paid_at_idx ON public.store_orders(paid_at) WHERE kind = 'produto' AND status = 'paid';