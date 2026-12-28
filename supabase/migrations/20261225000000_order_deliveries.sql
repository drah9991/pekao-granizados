-- Comanda: registra qué ventas pagadas ya se entregaron, sin tocar `orders`
-- (cuya forma difiere entre producción y staging). Se puede ejecutar varias veces.
BEGIN;

DO $$
DECLARE
  v_is_new boolean := to_regclass('public.order_deliveries') IS NULL;
BEGIN
  CREATE TABLE IF NOT EXISTS public.order_deliveries (
    order_id uuid PRIMARY KEY REFERENCES public.orders(id) ON DELETE CASCADE,
    store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
    delivered_by uuid NOT NULL DEFAULT auth.uid(),
    delivered_at timestamptz NOT NULL DEFAULT now()
  );

  -- Solo la primera vez: las ventas anteriores no deben aparecer como pendientes.
  IF v_is_new THEN
    INSERT INTO public.order_deliveries (order_id, store_id, delivered_by, delivered_at)
    SELECT id, store_id, coalesce(created_by, '00000000-0000-0000-0000-000000000000'), coalesce(created_at, now())
    FROM public.orders
    WHERE store_id IS NOT NULL;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS order_deliveries_store_idx ON public.order_deliveries (store_id, delivered_at DESC);

ALTER TABLE public.order_deliveries ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.order_deliveries FROM anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.order_deliveries TO authenticated;

DROP POLICY IF EXISTS order_deliveries_staff ON public.order_deliveries;
CREATE POLICY order_deliveries_staff ON public.order_deliveries
  FOR ALL TO authenticated
  USING (
    store_id = (SELECT p.store_id FROM public.profiles p WHERE p.id = auth.uid())
    AND EXISTS (SELECT 1 FROM public.user_roles r
                WHERE r.user_id = auth.uid() AND r.role::text IN ('admin', 'manager', 'cashier'))
  )
  WITH CHECK (
    delivered_by = auth.uid()
    AND store_id = (SELECT p.store_id FROM public.profiles p WHERE p.id = auth.uid())
    AND EXISTS (SELECT 1 FROM public.user_roles r
                WHERE r.user_id = auth.uid() AND r.role::text IN ('admin', 'manager', 'cashier'))
    AND EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.store_id = order_deliveries.store_id)
  );

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime')
     AND NOT EXISTS (SELECT 1 FROM pg_publication_tables
                     WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'order_deliveries') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.order_deliveries;
  END IF;
END $$;

COMMIT;

NOTIFY pgrst, 'reload schema';
