-- has_role y get_user_role son SECURITY DEFINER y cualquiera (incluso sin sesión) podía
-- preguntar el rol de cualquier usuario por su id vía /rest/v1/rpc. Todas las políticas y
-- funciones que las usan pasan auth.uid() (revisado en producción el 2026-12-18), así que
-- limitarlas al propio usuario no cambia el acceso del POS y cierra esa consulta.
--
-- No se quita EXECUTE a anon: las políticas tenant_* son TO public y llaman a estas funciones;
-- sin EXECUTE, una consulta sin sesión fallaría con «permiso denegado» en vez de volver vacía.
--
-- Staging no tiene has_role(uuid, text) ni get_user_role (su esquema va desfasado), así que
-- cada reemplazo solo corre si la función ya existe con esa firma.

DO $migration$
BEGIN
  IF to_regprocedure('public.has_role(uuid, text)') IS NOT NULL THEN
    EXECUTE $fn$
      CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role text)
      RETURNS boolean
      LANGUAGE sql
      STABLE SECURITY DEFINER
      SET search_path TO 'public'
      AS $body$
        SELECT COALESCE(_user_id = auth.uid(), false)
           AND EXISTS (
             SELECT 1
             FROM public.user_roles
             WHERE user_id = _user_id AND role::text = LOWER(_role)
           );
      $body$;
    $fn$;
  END IF;

  IF to_regprocedure('public.get_user_role(uuid)') IS NOT NULL THEN
    EXECUTE $fn$
      CREATE OR REPLACE FUNCTION public.get_user_role(user_id uuid)
      RETURNS public.user_role
      LANGUAGE plpgsql
      SECURITY DEFINER
      SET search_path TO 'public', 'pg_temp'
      AS $body$
      DECLARE
        result public.user_role;
      BEGIN
        IF user_id IS NULL OR user_id IS DISTINCT FROM auth.uid() THEN
          RETURN NULL;
        END IF;
        SELECT p.role INTO result FROM public.profiles p WHERE p.id = get_user_role.user_id;
        RETURN result;
      END;
      $body$;
    $fn$;
  END IF;
END
$migration$;

-- Producción tiene profiles.full_name (creada fuera de las migraciones); staging no, y la
-- configuración de la carta digital la consulta. No hace nada donde ya existe.
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS full_name text;
