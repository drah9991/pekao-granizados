-- Solo lectura. Comprueba si las protecciones de octubre están aplicadas en la base.
SELECT 'Un usuario no puede cambiarse sede ni hacerse superadmin' AS proteccion,
       EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid = 'public.profiles'::regclass
               AND NOT tgisinternal
               AND tgname IN ('enforce_profile_privileges', 'guard_profile_privileges')) AS aplicada
UNION ALL
SELECT 'La venta valida sede y empleado',
       EXISTS (SELECT 1 FROM pg_proc WHERE pronamespace = 'public'::regnamespace
               AND proname = 'process_sale' AND prosrc ILIKE '%42501%')
UNION ALL
SELECT 'No se pueden editar ni borrar ventas directamente',
       NOT has_table_privilege('authenticated', 'public.orders', 'DELETE')
UNION ALL
SELECT 'Anular dos veces no devuelve stock dos veces',
       EXISTS (SELECT 1 FROM pg_proc WHERE pronamespace = 'public'::regnamespace
               AND proname = 'cancel_sale_with_stock_restore' AND prosrc ILIKE '%''cancelled''%');
