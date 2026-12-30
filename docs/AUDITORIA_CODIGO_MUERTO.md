# Auditoría de código muerto — Pekao Granizados

Fecha: 2026-12-29. Revisión sobre `8bf7b56` (rama `staging`). No se borró ni modificó código.

## Resumen

| Hallazgo | Cantidad | Confianza |
|---|---|---|
| Archivos de `src/` que nada usa | 67 (6120 líneas) | Alta |
| Imports sin usar | 215 en 110 archivos (194 en archivos vivos) | Alta |
| Variables y parámetros sin usar | 75 | Alta; algunos son intencionales |
| Dependencias sin ninguna referencia | 2 | Media: confirmar con un build |
| Dependencias usadas solo por archivos muertos | 21 | Media |
| Exportaciones que nadie importa | 53 (sin contar `components/ui`) | Media |
| Bloques de código comentado de más de 6 meses | 1 línea de código y 2 notas SQL (ver abajo) | Media |

## Antes de borrar

- **`src/lib/rateLimiting.ts` no es basura sin más:** envuelve el bloqueo por intentos fallidos de contraseña y nadie lo importa, así que esa protección **no está activa**. Decidir entre conectarlo o retirarlo junto con sus funciones en la base.
- `src/hooks/useSupabaseQuery.ts` figura en `AGENTS.md` como el estándar de consultas, pero no se usa: actualizar la guía si se borra.
- Varios archivos del dashboard e inventario parecen versiones anteriores reemplazadas; los que están en la lista no tienen ningún importador, ni siquiera en tests.

## 1. Archivos sin uso en `src/`

- `src/` (2): App.css, routes.ts
- `src/components/` (3): CollapsibleNavGroup.tsx, FloatingFavorites.tsx, StagingBanner.tsx
- `src/components/dashboard/` (7): DashboardHeader.tsx, DashboardSkeletons.tsx, PaymentMethodsWidget.tsx, PopularProductsWidget.tsx, RecentSalesWidget.tsx, SalesChartWidget.tsx, StatCards.tsx
- `src/components/flow/` (5): AdvancedSettingsNode.tsx, AuditNode.tsx, PlaceholderNode.tsx, ReportNode.tsx, UserManagementNode.tsx
- `src/components/inventory/` (6): InventoryDialogs.tsx, InventoryEntry.tsx, InventoryFilters.tsx, InventoryGrid.tsx, InventoryKPIs.tsx, InventoryReceipts.tsx
- `src/components/products/` (3): ProductFiltersAndSearch.tsx, ProductStats.tsx, RecipeManager.tsx
- `src/components/settings/` (2): MasterDataSettings.tsx, SettingsHelpTooltip.tsx
- `src/components/ui/` (29): OptimizedImg.tsx, accordion.tsx, alert-dialog.tsx, alert.tsx, aspect-ratio.tsx, avatar.tsx, breadcrumb.tsx, carousel.tsx, chart.tsx, checkbox.tsx, collapsible.tsx, command.tsx, context-menu.tsx, drawer.tsx, form.tsx, hover-card.tsx, input-otp.tsx, menubar.tsx, navigation-menu.tsx, pagination.tsx, progress.tsx, radio-group.tsx, resizable.tsx, separator.tsx, sidebar.tsx, slider.tsx, toggle-group.tsx, toggle.tsx, use-toast.ts
- `src/hooks/` (4): useCollapsible.ts, useCurrentRole.ts, useOrderItems.ts, useSupabaseQuery.ts
- `src/lib/` (2): rateLimiting.ts, supabaseErrorHandler.ts
- `src/store/` (1): useFlowStore.ts
- `src/types/` (1): inventory.ts
- `src/utils/` (2): offlineSync.ts, scheduler.ts

## 2. Dependencias

- Sin referencias: @fontsource/orbitron, @tailwindcss/typography
- Solo las usan archivos muertos: @radix-ui/react-accordion (solo accordion.tsx), @radix-ui/react-alert-dialog (solo alert-dialog.tsx), @radix-ui/react-aspect-ratio (solo aspect-ratio.tsx), @radix-ui/react-avatar (solo avatar.tsx), @radix-ui/react-checkbox (solo checkbox.tsx), @radix-ui/react-collapsible (solo collapsible.tsx), @radix-ui/react-context-menu (solo context-menu.tsx), @radix-ui/react-hover-card (solo hover-card.tsx), @radix-ui/react-menubar (solo menubar.tsx), @radix-ui/react-navigation-menu (solo navigation-menu.tsx), @radix-ui/react-progress (solo progress.tsx), @radix-ui/react-radio-group (solo radio-group.tsx), @radix-ui/react-separator (solo separator.tsx), @radix-ui/react-slider (solo slider.tsx), @radix-ui/react-toggle (solo toggle.tsx), @radix-ui/react-toggle-group (solo toggle-group.tsx), cmdk (solo command.tsx), embla-carousel-react (solo carousel.tsx), input-otp (solo input-otp.tsx), react-resizable-panels (solo resizable.tsx), vaul (solo drawer.tsx)
- **No quitar** (la herramienta las marcó por error): @ai-sdk/openai, ai, @astryxdesign/cli
- Usadas sin declarar en `package.json`: @vitest/coverage-v8, workbox-precaching, workbox-routing, workbox-strategies, workbox-expiration, workbox-cacheable-response

## 3. Código comentado

Se revisaron los comentarios de los archivos versionados y su fecha con `git blame` (límite: 2026-06-29; el repositorio empieza el 2025-10-15). Se detectaron 3 candidatos, todos anteriores al límite:

- `scripts/debug/check_shared_tanks.mjs:21` (2026-04-16): console.log(`Inventory Item ${id} is unique to: ${products[0]}`);
- `supabase/migrations/add_email_to_profiles.sql:4` (2025-10-24): Opcional: Si quieres que el email sea único y no nulo después de la creación
- `supabase_full_schema.sql:6188` (2026-05-29): Opcional: Si quieres que el email sea Ãºnico y no nulo despuÃ©s de la creaciÃ³n

Ninguno es un bloque grande: uno es un `console.log` en un script de depuración y los otros dos son SQL opcional documentado (uno duplicado en `supabase_full_schema.sql`, que además tiene las tildes dañadas).

## 4. Imports sin usar

- `e2e/auth-debug.spec.ts`: expect (1)
- `scripts/debug/check_real_data.mjs`: path (2)
- `scripts/debug/test_query.js`: fileURLToPath (3), (toda la declaración) (4)
- `scripts/migrate-staging.js`: dirname (17)
- `src/adapters/dashboardAdapter.ts`: AnalyticalChartsData (4), OperationsData (5)
- `src/App.tsx`: Sonner (4)
- `src/components/ActiveShiftCard.tsx`: React (1), Loader2 (17)
- `src/components/alerts/BlockingModal.tsx`: AlertCircle (11), AlertTriangle (11)
- `src/components/alerts/CriticalBanner.tsx`: (toda la declaración) (3), cn (5)
- `src/components/cash/CashTransactionTable.tsx`: CardContent (3), cn (8)
- `src/components/CollapsibleNavGroup.tsx` (archivo muerto): Link (2)
- `src/components/customers/CustomerCard.tsx`: React (1)
- `src/components/customers/CustomerFormDialog.tsx`: React (1)
- `src/components/dashboard/DashboardCustomizer.tsx`: React (2), Label (13)
- `src/components/dashboard/DashboardHeader.tsx` (archivo muerto): React (1)
- `src/components/dashboard/FavoritesWidget.tsx`: ArrowRight (2), cn (5)
- `src/components/dashboard/PaymentMethodsWidget.tsx` (archivo muerto): React (1)
- `src/components/dashboard/SalesChartWidget.tsx` (archivo muerto): React (1)
- `src/components/dashboard/StatCards.tsx` (archivo muerto): YAxis (5)
- `src/components/dashboard/v2/AnalyticsCharts.tsx`: React (1), HourlySalesPoint (2), Cell (14), Calendar (16), Filter (16)
- `src/components/dashboard/v2/DashboardSkeleton.tsx`: React (1)
- `src/components/dashboard/v2/OperationsSection.tsx`: React (1), ArrowUpRight (5), AlertCircle (5)
- `src/components/dashboard/v2/PekaoDashboardV2.tsx`: Layers (8)
- `src/components/expenses/ExpenseCard.tsx`: React (1)
- `src/components/expenses/ExpenseFormDialog.tsx`: Tag (8)
- `src/components/expenses/ExpenseStats.tsx`: React (1)
- `src/components/flow/AdvancedSettingsNode.tsx` (archivo muerto): React (2)
- `src/components/flow/AuditNode.tsx` (archivo muerto): React (2)
- `src/components/flow/CustomerNode.tsx`: React (2)
- `src/components/flow/InventoryNode.tsx`: React (2)
- `src/components/flow/PlaceholderNode.tsx` (archivo muerto): React (2)
- `src/components/flow/PosNode.tsx`: React (2)
- `src/components/flow/ReceiptNode.tsx`: React (2)
- `src/components/flow/ReportNode.tsx` (archivo muerto): React (2)
- `src/components/flow/SaleNode.tsx`: React (2)
- `src/components/flow/SettingsNode.tsx`: React (2)
- `src/components/flow/TurnNode.tsx`: React (2)
- `src/components/flow/UserManagementNode.tsx` (archivo muerto): React (2)
- `src/components/inventory/InventoryEntry.tsx` (archivo muerto): Tables (15), Plus (16), Search (16), Zap (16), Filter (16), Layers (16), History (16)
- `src/components/inventory/ProductsInventoryLayout.tsx`: React (1)
- `src/components/inventory/RecipeBuilder.tsx`: React (1)
- `src/components/invoices/InvoiceKPIs.tsx`: React (1)
- `src/components/invoices/InvoiceTable.tsx`: React (1)
- `src/components/Layout.tsx`: ReactNode (1), Suspense (1), useMemo (1), useTransition (1), ChevronRight (12), Minus (13), Plus (14), UsersIcon (15), StoreIcon (15), Ruler (15), Activity (15), Calculator (15), Palette (16), Receipt (16), Bell (16), Download (16), Eye (16), RefreshCw (16), Truck (16), DropdownMenuGroup (32), (toda la declaración) (42), Badge (48)
- `src/components/marketing/PricingRuleCard.tsx`: React (1)
- `src/components/marketing/PricingRuleForm.tsx`: Target (7), Calendar (7)
- `src/components/menu/OasisMenuCategory.tsx`: cn (4)
- `src/components/ModuleErrorBoundary.tsx`: React (1)
- `src/components/pos/PaymentDialog.tsx`: Heart (6), X (6), Edit2 (6)
- `src/components/pos/SplitBillDialog.tsx`: PaymentMethod (14)
- `src/components/pos/SyncDrawer.tsx`: Trash2 (16)
- `src/components/products/AdvancedConfigDialog.tsx`: React (1), DialogHeader (2)
- `src/components/products/MenuPhotoDialog.tsx`: DialogHeader (2)
- `src/components/products/ProductDetailsDialog.tsx`: DialogHeader (1)
- `src/components/products/ProductGridDisplay.tsx`: (toda la declaración) (1), Badge (3), Globe (5), cn (8), React (9)
- `src/components/products/ProductImportExportButtons.tsx`: DialogHeader (2)
- `src/components/products/ProductStats.tsx` (archivo muerto): cn (4)
- `src/components/reports/ReportFilters.tsx`: React (1)
- `src/components/reports/ReportStats.tsx`: React (1)
- `src/components/sales/SalesDialogs.tsx`: X (11)
- `src/components/settings/InventoryManagement.tsx`: SlidersHorizontal (12), ArrowUpRight (12), ArrowDownRight (12)
- `src/components/settings/MasterDataSettings.tsx` (archivo muerto): (toda la declaración) (1), Database (4)
- `src/components/settings/NotificationSettings.tsx`: Bell (6), CheckCircle2 (6), ShieldAlert (6), Zap (6), Eye (6)
- `src/components/settings/ProductTypesMaster.tsx`: useEffect (1), Tag (4), Zap (4), LayoutGrid (4), Check (4), SettingsIcon (4), ShieldCheck (4), Activity (4), Trash2 (4)
- `src/components/settings/ReceiptTemplateSettings.tsx`: Receipt (8), Globe (8), Smartphone (8), User (8), Calendar (8), Hash (8), cn (12)
- `src/components/settings/RolesSettings.tsx`: useEffect (1), Users (9), Check (9)
- `src/components/settings/SizesSettings.tsx`: useEffect (1), Zap (8), ShieldCheck (8), Badge (12)
- `src/components/settings/SkuAcronymsSettings.tsx`: useEffect (1), CardDescription (3), CardHeader (3), CardTitle (3), ShieldCheck (9), Zap (9), cn (15)
- `src/components/SidebarHeader.tsx`: React (1)
- `src/components/stores/StoreCard.tsx`: React (1), Trash2 (4)
- `src/components/ui/AdvancedPagination.tsx`: React (1)
- `src/components/users/UserCard.tsx`: React (1)
- `src/components/users/UserFormDialog.tsx`: React (1)
- `src/config/navConfig.ts`: Activity (13), Users (24), FlaskConical (25)
- `src/context/BrandingContext.tsx`: React (2)
- `src/context/TurnContext.tsx`: React (1)
- `src/hooks/useCart.ts`: CartItem (6), Size (6)
- `src/hooks/useMarketing.ts`: supabase (3)
- `src/hooks/usePOS.ts`: offlineService (7)
- `src/hooks/useProducts.ts`: useMutation (2)
- `src/hooks/useSales.ts`: OrderItem (6)
- `src/lib/pricing.test.ts`: beforeEach (7), vi (7)
- `src/lib/supabaseErrorHandler.ts` (archivo muerto): supabase (1)
- `src/lib/toast.tsx`: React (1)
- `src/pages/Affiliates.tsx`: React (1)
- `src/pages/CanceledOrders.tsx`: es (11), RefreshCcw (13)
- `src/pages/CashReconciliations.tsx`: es (15)
- `src/pages/CRM/Loyalty.tsx`: React (1)
- `src/pages/Customers.tsx`: React (1)
- `src/pages/Dashboard.tsx`: React (1)
- `src/pages/Expenses.tsx`: React (1), Filter (10)
- `src/pages/Invoices.tsx`: React (1), cn (16)
- `src/pages/Movements.tsx`: React (1)
- `src/pages/Onboarding.tsx`: ChevronLeft (8)
- `src/pages/POS.tsx`: useEffect (1), PaymentMethod (10), BoneyardSkeleton (13), useBoneyardLoad (14), ModuleErrorBoundary (15)
- `src/pages/Products.tsx`: React (1)
- `src/pages/Reports.tsx`: React (1)
- `src/pages/Settings.tsx`: React (1), useState (1), Box (6)
- `src/pages/Stores.tsx`: React (1)
- `src/pages/SuperAdmin.tsx`: React (1)
- `src/pages/Suppliers.tsx`: React (1), cn (10)
- `src/pages/Tools/BarcodeGenerator.tsx`: LinkIcon (6)
- `src/pages/Tools/MarginCalculator.tsx`: React (1)
- `src/pages/Units.tsx`: React (1), motion (9)
- `src/pages/Users.tsx`: React (1), Filter (5)
- `src/pages/Workflow.tsx`: React (1), PosNode (12), InventoryNode (13), SaleNode (14), TurnNode (15), SettingsNode (16)
- `src/store/useCartStore.ts`: Size (4), applyPricingRules (8), resolveSize (8)
- `src/store/useTurnStore.ts`: supabase (2)
- `src/test/setup.ts`: expect (2)
- `src/utils/audio.test.ts`: beforeEach (1)

## 5. Variables y parámetros sin usar

- `scripts/audit-staging-schema.js`: checkRLS (77)
- `scripts/check-production-tables.js`: data (31)
- `scripts/check-staging-tables.js`: data (31)
- `scripts/debug/check_rpc.mjs`: headers (7), query (8)
- `scripts/debug/check_type.mjs`: typesError (16)
- `scripts/debug/test_currency.mjs`: expectedSample (17)
- `scripts/debug/test_insert.mjs`: data (20)
- `scripts/debug/test_query.js`: data (22)
- `scripts/migrate-staging.js`: profiles (128), data (137)
- `src/adapters/dashboardAdapter.ts`: cancelledCount (56)
- `src/App.tsx`: InventoryManagement (48)
- `src/components/cash/CashKPIs.tsx`: i (38)
- `src/components/CollapsibleNavGroup.tsx` (archivo muerto): isNavigating (43)
- `src/components/dashboard/PaymentMethodsWidget.tsx` (archivo muerto): entry (77)
- `src/components/dashboard/StatCards.tsx` (archivo muerto): label (19)
- `src/components/dashboard/v2/AnalyticsCharts.tsx`: weeklySalesData (67)
- `src/components/dashboard/v2/PekaoDashboardV2.tsx`: isPending (80)
- `src/components/FloatingFavorites.tsx` (archivo muerto): isSidebarOpen (12)
- `src/components/inventory/InventoryEntry.tsx` (archivo muerto): loading (57)
- `src/components/inventory/RecipeBuilder.tsx`: loadingInventory (40)
- `src/components/invoices/InvoiceKPIs.tsx`: i (28)
- `src/components/Layout.tsx`: (toda la declaración) (66), (toda la declaración) (70), lowStockCount (80), setUiScale (83)
- `src/components/menu/OasisMenuCategory.tsx`: idx (39)
- `src/components/pos/CartSummary.tsx`: restoreLastCart (52)
- `src/components/pos/SyncDrawer.tsx`: idx (183)
- `src/components/products/AdvancedConfigDialog.tsx`: query (49)
- `src/components/products/DatosTab.tsx`: editingProduct (35), displayType (37), onTypeChange (38)
- `src/components/products/ProductDetailsDialog.tsx`: ProductIcon (44), index (223)
- `src/components/products/ProductFormDialog.tsx`: productTypeOptions (73), skuAcronyms (74)
- `src/components/products/ProductGridDisplay.tsx`: filterType (36), openCreateDialog (37), openDetailsDialog (39)
- `src/components/products/RecipeManager.tsx` (archivo muerto): loading (35)
- `src/components/reports/ReportDataInspector.tsx`: reportType (21)
- `src/components/sales/SalesDialogs.tsx`: idx (117)
- `src/components/sales/SalesKPIs.tsx`: i (65)
- `src/components/sales/SalesTable.tsx`: idx (211)
- `src/components/settings/MasterDataSettings.tsx` (archivo muerto): setSearchParams (14)
- `src/components/settings/RolesSettings.tsx`: data (92)
- `src/components/settings/SettingsHelpTooltip.tsx` (archivo muerto): className (9), e (14)
- `src/components/settings/SkuAcronymsSettings.tsx`: isLoadingAuth (31)
- `src/components/ui/BoneyardSkeleton.tsx`: animate (18)
- `src/components/ui/calendar.tsx`: _props (45), _props (46)
- `src/components/ui/dialog.tsx`: e (134), e (167)
- `src/context/BrandingContext.tsx`: hexToHsl (74)
- `src/hooks/useAdministration.ts`: authStoreId (9)
- `src/hooks/useBusinessSettings.ts`: setResolutionsHistory (58)
- `src/hooks/useCategoryManager.ts`: setPageSize (58)
- `src/hooks/useInventory.ts`: setMovements (69)
- `src/hooks/useProducts.ts`: SkuAcronym (12)
- `src/lib/OfflineService.ts`: oldVersion (18)
- `src/lib/rateLimiting.ts` (archivo muerto): MAX_ATTEMPTS (14)
- `src/pages/CashReconciliations.tsx`: (toda la declaración) (23), closeTurn (24), setSelectedState (32)
- `src/pages/Onboarding.tsx`: user (15)
- `src/pages/Products.tsx`: setFilterActive (25)
- `src/pages/Settings.tsx`: ProductTypesMaster (18), setSearchParams (44)
- `src/pages/Tools/BarcodeGenerator.tsx`: setFormat (12)
- `src/store/notificationStore.ts`: get (47)
- `src/store/useCartStore.ts`: itemMultiplier (158)
- `src/store/useSyncStore.ts`: get (47)

## 6. Exportaciones sin consumidor

Pueden seguir usándose dentro de su propio archivo: en ese caso basta quitar `export`.

- default · src/lib/posthog.ts:16:16
- STANDARD_SERVING_OZ · src/utils/volume.ts:6:14
- createNotification · src/hooks/useNotifications.ts:124:14
- columnsByType · src/hooks/useReports.ts:17:14
- APP_THEMES · src/context/BrandingContext.tsx:16:14
- useToast · function · src/lib/toast.tsx:49:17
- default · src/components/inventory/ProductsInventoryLayout.tsx:65:16
- default · src/components/inventory/RecipeBuilder.tsx:251:16
- SALE_TIMEOUT_MS · src/integrations/supabase/client.ts:16:14
- ColorPaletteInspector · function · src/components/DesignInspector.tsx:91:17
- reducer · src/hooks/use-toast.ts:71:14
- toast · src/hooks/use-toast.ts:186:20
- NOT_ENABLED_MESSAGE · src/hooks/useAuthPage.ts:15:14
- useCartItems · src/store/useCartStore.ts:383:14
- useCartCustomer · src/store/useCartStore.ts:384:14
- useCartDiscount · src/store/useCartStore.ts:385:14
- useCartHydrated · src/store/useCartStore.ts:386:14
- useHydratedCartStore · src/store/useCartStore.ts:389:14
- default · function · src/components/dashboard/DashboardCustomizer.tsx:40:25
- default · src/components/flow/PosNode.tsx:29:16
- default · src/components/flow/InventoryNode.tsx:33:16
- default · src/components/flow/SaleNode.tsx:33:16
- default · src/components/flow/TurnNode.tsx:33:16
- default · src/components/flow/SettingsNode.tsx:33:16
- default · src/components/flow/CustomerNode.tsx:30:16
- default · src/components/flow/ReceiptNode.tsx:30:16
- CheckoutKeyItem · interface · src/lib/checkoutKey.ts:11:18
- CheckoutKeyInput · interface · src/lib/checkoutKey.ts:17:18
- CartItem · interface · src/lib/inventory-sync-utils.ts:5:18
- PermissionSubject · interface · src/lib/permissions.ts:7:18
- AppliedDiscount · interface · src/lib/pricing.ts:58:18
- CalculatedPrice · interface · src/lib/pricing.ts:162:18
- SyncErrorInfo · interface · src/lib/syncErrorPolicy.ts:12:18
- DashboardRanges · interface · src/utils/dashboardUtils.ts:3:18
- AstryxMode · type · src/lib/astryxMode.ts:1:13
- SoundKind · type · src/lib/sounds.ts:4:13
- Notification · type · src/hooks/useNotifications.ts:10:13
- Urgency · type · src/components/comanda/comandaTime.ts:5:13
- AppTheme · interface · src/context/BrandingContext.tsx:7:18
- ThemeSlug · type · src/astryx-themes.ts:12:13
- ActiveShiftCardProps · interface · src/components/ActiveShiftCard.tsx:24:18
- SidebarHeaderProps · interface · src/components/SidebarHeader.tsx:7:18
- OfflineOrder · interface · src/lib/OfflineService.ts:6:18
- CashTurn · type · src/store/useTurnStore.ts:6:13
- AlertToast · interface · src/store/useAlertStore.ts:5:18
- CriticalBanner · interface · src/store/useAlertStore.ts:12:18
- BlockingModal · interface · src/store/useAlertStore.ts:19:18
- StoreOption · type · src/hooks/useAuthPage.ts:9:15
- CartStoreState · interface · src/store/useCartStore.ts:37:18
- ConfigStoreState · interface · src/store/useConfigStore.ts:6:18
- Order · type · src/types/sales.ts:3:13
- ChatMessage · interface · src/components/chat/useTextChat.ts:4:18
- BrandingManagerProps · interface · src/components/settings/BrandingManager.tsx:7:18

## Fuera del código de la app

- `scripts/`: 26 scripts de depuración en `scripts/debug/`, candidatos a borrar; los de `scripts/` sobre staging se ejecutan a mano y conviene revisarlos uno a uno.
- `apps/mobile`: ningún módulo huérfano (las rutas de Expo se cuentan como entradas).
- `api/`, `supabase/functions/` y `pekao-agent/`: son puntos de entrada que ejecuta la plataforma; no se evaluó si cada endpoint se sigue llamando.

## Método y límites

- Imports y variables: `tsc --noUnusedLocals --noUnusedParameters` en `src/`; análisis por archivo con la API de TypeScript en el resto (puede omitir algún `import React`).
- Archivos, dependencias y exportaciones: `knip@5`; los archivos de `src/` se confirmaron con un grafo de imports propio. Se excluyeron las definiciones de tipos y `src/themes/` (los genera la herramienta de temas).
- No detecta: código alcanzable solo por nombre (carga dinámica con texto armado), rutas que ningún menú enlaza, ni objetos SQL sin uso.
- Excluido: `tmp_package/`, `dist/`, `node_modules/` y copias de trabajo.

## Orden sugerido de limpieza

1. Imports sin usar (sin riesgo).
2. Archivos muertos y sus dependencias, en un cambio aparte, con build y tests.
3. Exportaciones y variables.
4. Decidir sobre el bloqueo por intentos fallidos.
