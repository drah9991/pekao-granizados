-- Deja en 0 el stock negativo y guarda el valor anterior en stock_negativo_respaldo.
-- Ejecutar en el editor SQL de Supabase. Se puede repetir sin riesgo.
BEGIN;

CREATE TABLE IF NOT EXISTS public.stock_negativo_respaldo (
  tabla text NOT NULL,
  fila_id uuid NOT NULL,
  store_id uuid,
  nombre text,
  valor_anterior numeric NOT NULL,
  corregido_en timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.stock_negativo_respaldo ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.stock_negativo_respaldo FROM anon, authenticated;

INSERT INTO public.stock_negativo_respaldo (tabla, fila_id, store_id, nombre, valor_anterior)
SELECT 'store_stock', s.id, s.store_id, p.name, s.qty
FROM public.store_stock s
LEFT JOIN public.products p ON p.id = s.product_id
WHERE s.qty < 0
UNION ALL
SELECT 'inventory_items', i.id, i.store_id, i.name, i.stock
FROM public.inventory_items i
WHERE i.stock < 0;

UPDATE public.store_stock SET qty = 0 WHERE qty < 0;
UPDATE public.inventory_items SET stock = 0 WHERE stock < 0;

COMMIT;

-- Lista para el conteo físico.
SELECT tabla, nombre, valor_anterior, corregido_en
FROM public.stock_negativo_respaldo
ORDER BY corregido_en DESC, valor_anterior;
