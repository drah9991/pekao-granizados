# Plan de optimización — Pekao Granizados

Línea base (2026-12-22, rama staging):
- JS al arranque: 3.1 MB (index 1657 KB + vendor-exports 866 + charts 449 + motion 128 precargados).
- ESLint: 732 errores (703 `no-explicit-any`), 32 warnings (22 `exhaustive-deps`).
- `tsc -p tsconfig.app.json`: 390 errores, con `strict: false`.
- Vitest: 35 archivos / 313 tests OK; 34 archivos de test para 417 fuentes.
- 9 archivos > 400 líneas (Layout 696, PaymentDialog 540, SettingsBranding 538...).
- 54 `select('*')` en hooks/componentes.

## Fase 1 — Rendimiento de carga
- [x] 1.1 Quitar `manualChunks` (precargaba xlsx/jspdf/recharts/motion). Arranque 3.1 MB → 1.8 MB.
- [x] 1.2 Entry 1.8 MB → 897 KB (gzip 267 KB):
      Auth/Index/Onboarding/NotFound lazy; PostHog import dinámico; Sentry Replay por CDN en idle;
      Button sin framer-motion (CSS); Orbitron fuera (no se usaba); Caveat/Marker solo en DigitalMenu.
- [x] 1.3 Quitado `vite-plugin-node-polyfills` (todas las refs a Buffer/process en deps van con `typeof`).
- [x] 1.4 Dashboard 432 KB → 35 KB: AnalyticsCharts/OperationsSection lazy con descarga en paralelo
      a la consulta (recharts en chunk aparte); KPIs pintan primero.
- [x] 1.5 Sentry como fachada (`src/lib/sentry.ts`): SDK por import dinámico, llamadas encoladas.
      Fix: ModuleErrorBoundary usaba `window.Sentry` (nunca definido) → no reportaba nada.
- [x] 1.6 `index.html`: fuera Microsoft Clarity con ID placeholder (script de terceros inútil),
      preconnect a Supabase, `lang="es"`, theme-color duplicado.
- [ ] 1.7 POS chunk 339 KB (casi todo Astryx propio del POS) y `Token` 312 KB (núcleo Astryx compartido):
      sin ganancia barata; revisar si se migra menos Astryx al POS.
      Revisado 2026-12-25 con sourcemap: POS son internos de Astryx (gestures, motion, Typeahead), ya con
      imports profundos. Recortar exige cambiar componentes/diseño. Medido sin `.env`: arranque JS 764 KB
      (gzip 224), CSS 504 KB (gzip 85), POS +1005 KB (gzip 320), Dashboard +382 KB (gzip 121).

## Fase 2 — Datos y red
- [ ] 2.1 Reemplazar `select('*')` por columnas explícitas en hooks de alto tráfico (POS, dashboard, ventas).
      Revisado 2026-12-24: poca ganancia y riesgo para la caché offline; se pospone. En su lugar, el
      catálogo del POS pide productos, categorías y tamaños en paralelo.
- [ ] 2.2 Defaults de React Query (staleTime/gcTime) centralizados; quitar polling donde ya hay realtime.
- [ ] 2.3 Índices faltantes en columnas de RLS / filtros (migración + EXPLAIN).

## Fase 3 — Calidad de tipos
- [x] 3.0 `eslint.config.js` ignora `.claude/`, `.kilo/`, worktrees, `tmp*`, reportes: lint real 179 errores
      (no 732) y 27 s en vez de minutos.
- [~] 3.1 tsc 389 → 167. Componentes/páginas: 226 → 4 (quedan en Products.tsx, causa en useProducts/types.ts).
      Arreglados por 4 subagentes y revisados. Borrados `DashboardGrid.tsx` y `OrderRowExpand.tsx` (muertos).
      Hooks/integrations (~160) quedan para la fase de backend.
      Bugs reales encontrados y arreglados:
        - Marketing: guardar regla de precio insertaba `undefined` (onSave(id, data) vs mutateAsync({id, ruleData})).
        - Ventas: "Método de pago" siempre mostraba EFECTIVO (leía `payment_method`, el dato está en `payment.method`).
      Pendientes (backend / tipos compartidos):
        - `types.ts` desactualizado: faltan tablas recipes, roles, categories, mix_preparations, cash_turns y
          columnas (profiles.document_id, consent_habeas_data, suppliers nuevas…) → regenerar tipos de Supabase.
        - `types-extensions.ts` importa `PostgrestQueryBuilder` que supabase-js no exporta: `typedFrom` es `any`.
        - useAdministration / useConfigStore / mapProductStock devuelven `Record<string, unknown>`.
        - BoneyardSkeleton: prop `animate` nunca tuvo efecto (boneyard usa pulse/shimmer/solid).
      2026-12-23: `types.ts` regenerado desde staging; tsc 167 → 4. Los 4 son RPC que no existen en
      staging: `adjust_inventory_item_stock` (usePreparation, sin CREATE en el repo) e
      `initialize_store_tanks` (useTankStatus, en 20260522000100). Resueltos ya: `types.ts` y `typedFrom`
      de la lista de pendientes de arriba. Pendiente: "Embajadores" es `owner` en navConfig (rol inexistente).
- [x] 3.2 `tsc` en 0 y bloqueante en CI (2026-12-24).
- [ ] 3.3 Activar `strictNullChecks` por fases; eliminar `any` por módulo.
- [x] 3.4 prefer-const (todos), bug `Number(x) ?? 0` en useCategoryManager, deps seguras en Layout,
      ProductFormDialog y usePrintCenter. Pendientes: deps de Loyalty y CashReconciliations (riesgo de bucle).

## Fase 4 — Mantenibilidad
- [ ] 4.1 Partir archivos > 400 líneas (Layout, PaymentDialog, SettingsBranding, usePOS, App.tsx).
- [x] 4.2 `src/stores/` unificado en `src/store/`.
- [x] 4.3 Raíz: borrados project_package.zip, logs sueltos y 4 dumps/archivos vacíos versionados
      (+ .gitignore). `tmp_package/` (2 GB, 157k archivos dentro de OneDrive) se conserva por decisión
      del usuario; `.claude/worktrees` (719 MB) no se toca.

## Fase 5 — Tests y fiabilidad
- [~] 5.1 `usePOS` cubierto (venta online, caída de red, rechazo, sync). Bug arreglado: una venta
      rechazada dejaba el stock optimista descontado. `src/sw.ts` cubierto (2026-12-24). Falta OfflineService;
      `sync-adversarial.test.ts` prueba una copia de la lógica, no el hook.
- [ ] 5.3 Las migraciones no reconstruyen la base desde cero (`supabase db start` falla:
      `cash_turns` fechada antes que `stores`; `products.store_id` no existe al crear `recipes`;
      `add_email_to_profiles.sql` se omite por el nombre). Sacar línea base del esquema real.
      Bloquea regenerar `types.ts` en local (3.1): hay que generarlos desde staging.
- [ ] 5.2 Smoke e2e en CI contra build de producción (detecta crash de arranque).

## Fase 6 — UX
- [ ] 6.1 Auditoría Lighthouse (móvil) del POS y Dashboard; accesibilidad.
