# Pendientes — Pekao Granizados

Se aplican de arriba abajo, una tanda a la vez, en `staging`. A producción solo con aprobación.
Marcas: `[ ]` pendiente · `[x]` hecho · **(tú)** requiere una acción del dueño.

Estado al 2026-12-25: producción en `b0e403f`; `staging` va por delante (tandas 1 a 3).

## 0. Urgente en producción
- [x] Protección de superadmin confirmada en producción (2026-12-25).
- [ ] **(tú)** Rotar la service_role de producción (está en `.env` con prefijo `VITE_`, dentro de OneDrive)
      y la clave de Anthropic de las refs locales de git. Según el diagnóstico del 25-oct.

## 1. Integrar calidad (en staging, falta producción)
- [x] Producción tiene `customers.consent_habeas_data`.
- [x] Reportes agrupados sin ventas anuladas.
- [x] Consentimiento de datos obligatorio al crear cliente en caja.
- [x] Totales completos con más de 1000 filas (Reportes, Dashboard, Ventas).

## 2. Integrar análisis de seguridad en CI (`agente-ecc`)
- [x] Workflow CodeQL y Snyk fijado por SHA.
- [ ] **(tú)** Si ECC Tools sigue sin publicar checks: darle "Checks: read and write".

## 3. Integrar correcciones de seguridad (`agente-seguridad`)
- [x] Cabeceras, filtrado de tokens en Sentry, CSV sin fórmulas, modelos de chat limitados, `npm audit fix`.
- [ ] Probar en la vista previa que las cabeceras no rompan la app ni el chat.
- [x] Política de usuarios: un gerente no puede tocar cuentas de mayor privilegio.
- [ ] Webhook de Wompi y cron de retención. **(tú)** Antes de desplegar las funciones: definir
      `WOMPI_EVENTS_SECRET` y `CRON_SECRET`, y hacer que el cron envíe la credencial.

## 4. Dinero e inventario (requieren cambios en la base; plan antes de ejecutar)
- [ ] Validar precios y total de la venta en el servidor.
- [ ] Cierre de caja calculado en la base.
- [ ] Ingreso de inventario en una sola operación (hoy puede duplicar o quedar a medias).
- [ ] **(tú)** Corregir stock negativo (`supabase/maintenance/corregir_stock_negativo.sql`) y conteo físico.
- [ ] Decidir si se bloquea la venta sin existencias (después del conteo).

## 5. Seguridad en la base
- [ ] Buckets `products` y `branding`: hoy cualquier usuario autenticado puede escribir.
- [ ] Sede suspendida no debe poder vender.
- [ ] Un gerente no debe editar la tabla global `roles`.
- [ ] Bloqueo por intentos fallidos de contraseña (no existe en producción).

## 6. Datos y experiencia
- [ ] Teléfonos normalizados y sin duplicados.
- [ ] Paginar Clientes y Fidelización.
- [ ] Una sola definición de "ventas" (Dashboard y Ventas difieren en la propina).
- [x] CSV sin fórmulas también en Cancelaciones y Fidelización.
- [ ] Tests de `OfflineService`; partir archivos de más de 400 líneas.
- [ ] Lighthouse móvil del POS y Dashboard.

## Ruta
1. **Validar staging** **(tú)**: login, venta, cliente con consentimiento, productos, borrador, reportes, CSV.
2. **Publicar** tandas 1 a 3 a producción (PR, con tu aprobación).
3. **Claves** **(tú)**: rotar service_role y Anthropic.
4. **Inventario**: conteo físico y corrección de stock negativo.
5. **Dinero en el servidor** (tanda 4): precios y total, ingreso atómico, cierre de caja.
6. Tandas 5 y 6.

## Comanda (en staging)
- [ ] **(tú)** Ejecutar `supabase/migrations/20261225000000_order_deliveries.sql` en staging y probar.
- [ ] Antes de publicar: ejecutarlo en producción.

## Validar en el celular (ya publicado)
- [ ] **(tú)** Entrar y recargar varias veces sin que expulse.
- [ ] **(tú)** Inventario: agregar un ítem, recargar y usar "Continuar borrador".
