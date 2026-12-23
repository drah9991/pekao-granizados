-- Crea initialize_store_tanks donde falta (la definía 20260522000100, que no llegó a staging).
-- SECURITY INVOKER: las políticas RLS deciden qué sede puede tocar quien llama
-- (la versión anterior era SECURITY DEFINER sin comprobar nada).

ALTER TABLE public.machine_tanks
  ADD COLUMN IF NOT EXISTS inventory_item_id uuid REFERENCES public.inventory_items(id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS machine_tanks_store_name_uidx
  ON public.machine_tanks (store_id, name);

CREATE OR REPLACE FUNCTION public.initialize_store_tanks(p_store_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_count integer;
BEGIN
  INSERT INTO public.machine_tanks (store_id, name, current_volume_ml, max_capacity_ml, inventory_item_id)
  SELECT DISTINCT ON (tank_name) p_store_id, tank_name, stock, 12000, id
  FROM (
    SELECT id, stock, coalesce(nullif(replace(name, 'Mezcla ', ''), ''), name) AS tank_name
    FROM public.inventory_items
    WHERE store_id = p_store_id AND is_mixture
  ) AS mixtures
  ORDER BY tank_name, id
  ON CONFLICT (store_id, name) DO UPDATE
    SET inventory_item_id = excluded.inventory_item_id,
        current_volume_ml = excluded.current_volume_ml,
        updated_at = now();

  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.initialize_store_tanks(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.initialize_store_tanks(uuid) TO authenticated, service_role;

NOTIFY pgrst, 'reload schema';
