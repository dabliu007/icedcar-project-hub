-- Run against the project database in a transaction: all test data is rolled back.
BEGIN;
INSERT INTO public.store_orders (transaction_id, order_ref, amount, customer_name, email, phone, pix_parts_count)
VALUES ('mfy_split_validation_20261121', 'ICTEST-SPLIT-VALIDATION', 399, 'Teste Integração', 'teste@example.com', '11999999999', 2);
INSERT INTO public.store_pix_parts (transaction_id, parent_transaction_id, external_ref, part_index, part_count, amount_cents, pix_code)
VALUES ('mfy_validation_part1', 'mfy_split_validation_20261121', 'ICTEST-SPLIT-VALIDATION-P1', 1, 2, 19950, 'synthetic-code-one'),
('mfy_validation_part2', 'mfy_split_validation_20261121', 'ICTEST-SPLIT-VALIDATION-P2', 2, 2, 19950, 'synthetic-code-two');
DO $$
DECLARE blocked boolean := false;
BEGIN
 PERFORM public.record_masterfy_pix_part('mfy_validation_part1', 'PAID', '2026-11-21T03:00:00Z');
 BEGIN
  UPDATE public.store_orders SET status = 'paid' WHERE transaction_id = 'mfy_split_validation_20261121';
 EXCEPTION WHEN raise_exception THEN blocked := true;
 END;
 IF NOT blocked THEN RAISE EXCEPTION 'Partial payment incorrectly approved'; END IF;
 PERFORM public.record_masterfy_pix_part('mfy_validation_part2', 'PAID', '2026-11-21T03:01:00Z');
 PERFORM public.record_masterfy_pix_part('mfy_validation_part2', 'PENDING', NULL);
 IF (SELECT provider_status FROM public.store_pix_parts WHERE transaction_id = 'mfy_validation_part2') <> 'PAID' THEN RAISE EXCEPTION 'Replayed event regressed a paid part'; END IF;
 UPDATE public.store_orders SET status = 'paid', paid_at = '2026-11-21T03:01:00Z' WHERE transaction_id = 'mfy_split_validation_20261121';
 IF NOT EXISTS (SELECT 1 FROM public.store_orders WHERE transaction_id = 'mfy_split_validation_20261121' AND status = 'paid' AND amount = 399) THEN RAISE EXCEPTION 'Complete R$ 399 payment not approved'; END IF;
END $$;
ROLLBACK;