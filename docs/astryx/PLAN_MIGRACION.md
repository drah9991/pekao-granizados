# Migración de la UI a Astryx

Objetivo: que toda la interfaz de Pekao use los componentes de Astryx (`@astryxdesign/core`), con un
tema Astryx que conserve la identidad de Pekao. Decidido el 2026-11-13: migración por fases, no de
golpe, y tema propio en vez de Astryx neutral tal cual.

## Punto de partida (2026-11-13)

- React 19 + Astryx 0.7.15 conectados en producción (`e953a8c`): estilos base en
  `src/styles/astryx-base.css`, tema montado con `src/components/AstryxThemeBridge.tsx`.
- Tailwind 3: su preflight vive en la capa `tw-preflight` (ver comentario en `astryx-base.css`).
- Superficie a migrar: 210 archivos `.tsx` (~33.000 líneas), 55 componentes shadcn en
  `src/components/ui/`, 167 archivos que los importan. Astryx ofrece 108 componentes.

## Reglas de la migración

- Una fase o módulo por commit, probado en `staging` antes de pasar a `main`.
- Cada pantalla migrada debe verse y comportarse igual o mejor; comparar antes/después en el navegador.
- Antes de usar un componente: `npx astryx component <Nombre>` para leer sus props.
- Colores, fuentes y radios van en el tema (`src/themes/pekao/`), no en `:root` ni en clases sueltas.
- Mientras convivan shadcn y Astryx, no borrar un componente de `src/components/ui/` hasta que no
  quede ningún import suyo.

## Fases

| Fase | Contenido | Estado |
|------|-----------|--------|
| 0 | Tema `pekao` que extiende neutral con colores, fuentes y radios de la app | Hecha |
| 1 | Inventario shadcn → Astryx: tabla de equivalencias y huecos sin equivalente | Hecha (abajo) |
| 2 | Primitivos de formulario: Button, Input, TextArea, Select, Checkbox, Switch, Label/Field | En curso: estilo en el tema y piloto en `LoginForm` |
| 3 | Superposiciones: Dialog, AlertDialog, Drawer, Popover, Tooltip, DropdownMenu, Toast | Pendiente |
| 4 | Datos: Table, Tabs, Badge, Card, Skeleton, Pagination, Calendar | Pendiente |
| 5 | Estructura: AppShell, SideNav/TopNav en lugar del layout y `navConfig` actual | Pendiente |
| 6 | Módulos, uno por commit: Auth, POS, Inventario, Ventas, Caja, Dashboard, Configuración, Carta digital | Pendiente |
| 7 | Limpieza: borrar `src/components/ui/` sin uso, dependencias Radix/shadcn y CSS muerto | Pendiente |

## Fase 0: tema Pekao

- Fuente: `src/themes/pekao/pekaoTheme.ts` (extiende neutral). Tras editarlo:
  `npx astryx theme build src/themes/pekao/pekaoTheme.ts`. Los `pekao.*` generados se versionan.
- Es el único tema de la app (`src/astryx-themes.ts`); neutral sigue instalado porque el tema lo
  extiende y toma sus íconos.
- `typography` se define completa (escala de neutral + Plus Jakarta Sans): si solo se cambiara el
  token `--font-family-body`, la adaptación táctil de neutral (tablets < 1024 px) volvería a Figtree.
- `astryx doctor` avisa que no se importa la hoja de fuentes: es esperable, Plus Jakarta Sans la carga
  `src/main.tsx` con `@fontsource`.

## Fase 2: primitivos (patrón validado en `src/components/auth/LoginForm.tsx`)

- **Colores del tema = variables de la app.** `pekaoTheme.ts` apunta a `oklch(var(--background))`,
  `var(--brand-primary-color)`, etc. El acento sigue la marca de cada sede (BrandingContext) y el
  modo claro/oscuro sin duplicar valores. No usar colores fijos en el tema.
- **Tamaños por token:** `--size-element-lg` = 56 px y `--radius-element` = 1 rem; los controles
  táctiles de caja usan `size="lg"`. Los rasgos de marca (etiquetas y botón principal en
  mayúsculas, cursiva y espaciadas) están en `components` del tema, no en cada pantalla.
- **react-hook-form:** los inputs de Astryx son controlados (`value` + `onChange(value)`), así que
  se conectan con `Controller`, no con `register`.
- **Contenido al final de un campo** (p. ej. mostrar contraseña): `InputGroup` con `TextInput` y un
  `Button` `isIconOnly` `variant="secondary"`. Para contraseñas ya existe
  `src/components/auth/PasswordInput.tsx`.
- **Validación:** los campos de Astryx no ponen el `required` nativo del navegador (solo
  `aria-required`). Un formulario que dependía de `required` debe validar con zod al migrarlo, o
  se podrá enviar vacío.
- **Errores:** `status={{ type: "error", message }}` en el campo; en tests usar `getAllByText`,
  porque Astryx repite el mensaje para lectores de pantalla.
- **Tests:** escribir tests de comportamiento antes de migrar una pantalla y mantenerlos verdes
  después. `src/test/setup.ts` simula `ResizeObserver` y `showModal`/`close` de `<dialog>` para jsdom.
- **Diálogos:** `Dialog` + `DialogHeader` (con `onOpenChange` muestra la X). `onOpenChange` recibe
  el nuevo estado: cerrar solo cuando llega `false`. Astryx deja el contenido montado en el
  `<dialog>` cerrado, así que en tests comprobar `not.toBeVisible()` y no ausencia del DOM.
- **Listas de opciones:** filas (`List` + `ListItem` con `onClick`, `isSelected`, `isDisabled`), no
  tarjetas; estados como "Activo" con `Token`, no `Badge` (Badge es solo para conteos).
- **Colores fijos de la pantalla** (`slate-950`, `rose-500`…) se sustituyen por los del tema: la
  pantalla pasa a seguir el modo claro/oscuro y la marca de la sede.

- **Selector de modo dentro de una pantalla** (Acceso/Registro, vistas de una misma sección):
  `SegmentedControl`, no `TabList` (que es navegación). El segmento seleccionado lleva la marca
  desde el tema (`segmented-control-item.selected`). Su rol accesible es `radio`.
- **Efectos propios de Pekao** (`glass-pro`, fondo aurora): se conservan con `className` en el
  componente de Astryx mientras no exista un equivalente en el tema.

Migrados: módulo Auth completo en lo que toca a primitivos: `LoginForm`, `SignupForm`,
`StoreSelectorDialog` y la tarjeta de `src/pages/Auth.tsx` (Card + SegmentedControl), con tests.
Quedan en Auth, sin equivalente en Astryx: la columna de presentación (hero) y `MagneticButton`.

### POS (en curso)

Migrado: el carrito completo (`src/components/pos/cart/`): `CartHeader`, `CartCustomerSelector`,
`CartTotals`, `DiscountField`, `CartItemList`, `CartItemRow`, `ToppingPicker` y `cartItemOptions`.
Tests en `src/components/pos/__tests__/CartPanel.test.tsx` y `CartItemList.test.tsx`. Verificado en
el navegador con sesión de staging (descuento, Público, toppings, cantidades y totales).

- **Botones solo-ícono:** `IconButton` con `label` que nombra la acción y el producto ("Agregar uno de
  Fresa", "Eliminar Fresa"); antes no tenían nombre accesible.
- **Etiquetas removibles** (toppings): `Token` con `onRemove`.
- **Tamaños de un ítem:** `SegmentedControl`; la regla de tamaños habilitados por precio está en
  `cartItemOptions.ts` (llama a `calculateItemPrice`), no en el JSX.
- **Animaciones de framer-motion:** se conservan como envoltorio (`motion.div`) alrededor del
  componente de Astryx.

Migrado también: `CustomerSelection` → `Typeahead` (búsqueda con espera de 300 ms y mínimo 2
caracteres) con "Crear Nuevo Cliente" en `emptySearchText`; acceso a datos en
`src/components/pos/customer/customerApi.ts`, `SelectedCustomerCard` y `CreateCustomerDialog`.
Tests en `CustomerSelection.test.tsx` (con Supabase simulado).

- **Idioma:** `AstryxThemeBridge` monta `InternationalizationProvider` con `es-CO` y el catálogo
  `es-ES` de Astryx. Sin él, los textos internos (p. ej. "Required", quitar ficha) salen en inglés.
- **Menús dentro de diálogos:** al abrir un `Dialog` desde el menú de un `Typeahead`, cerrar antes
  el menú con `handleRef.current.close()`; si no, queda abierto detrás.
- **Servidor de desarrollo:** al importar un componente de Astryx por primera vez, Vite reoptimiza
  dependencias y recarga; una pantalla abierta puede mostrar "Failed to fetch dynamically imported
  module". Se resuelve recargando; no afecta al build.
- **Corregido (2026-12-18):** `searchCustomers` escapa el texto en `.or()` (`toIlikeOrValue`) y
  `types.ts` ya tiene `customers.document_id`.

- **Montos que se editan en vivo:** `NumberInput` de Astryx solo confirma al salir del campo o con
  Enter. Si el total debe actualizarse mientras se escribe, usar `TextInput` con
  `inputMode="decimal"` y un borrador de texto (ver `DiscountField`): convertir a número en cada
  tecla impide escribir decimales ("7." vuelve a "7"). Aceptar coma decimal.
- **Colores de categoría** (green, blue, purple, orange): en el tema son translúcidos y vivos, con
  borde de 2 px en `Card`/`ClickableCard`. Para íconos usar `var(--color-icon-<color>)`.
- **`ToggleButton` activo:** el tema lo estiliza con la clave `"isPressed:true"`; la clave de estado
  `isPressed` genera un selector que nunca coincide (Astryx 0.7.15).
- **Montos en tests:** `formatCOP` usa espacio duro; normalizar el texto esperado.

Migrado también: `ProductGrid` → buscador `TextInput` (con ⌘K), categorías `TabList role="tablist"`,
tarjetas `ClickableCard` con `StatusDot` de stock, `EmptyState`. La consulta pasó a
`src/hooks/usePosProducts.ts` (misma clave y forma de la caché `['products-grid', storeId]`, que usan
usePOS, useProducts, useSales y usePrintCenter) y las reglas a `product-grid/productStock.ts` y
`productFilter.ts`, con tests.

- **`BoneyardSkeleton`** mantiene el esqueleto al menos 400 ms: en tests, esperar al contenido
  (`findBy…`) antes de interactuar.
- **Tests con mucho `userEvent.type`:** dar `{ timeout: 15_000 }` al `describe`; con la CPU ocupada
  superan los 5 s por defecto.
- **Pendiente fuera de la migración:** la grilla busca la categoría de un producto por
  `product.type` y no por `category_id` (que sí usa `mapProductStock`), así que los granizados nunca
  muestran litros ni usan los umbrales en ml. Se conservó tal cual; corregirlo cambia lo que ven los
  cajeros y debe decidirse aparte.

Migrado también: `ShortcutsHelpDialog` (`List` + `Kbd`) y `ReceiptDialog` (`Card`, `List`, `Grid`).
Tests en `src/components/pos/__tests__/PosInfoDialogs.test.tsx`. En el recibo, la clave de cada línea
pasó de `item.name` a `item.id`: el mismo producto puede ir en varias líneas con distinta
personalización y con el nombre como clave React mezclaba esas filas.

- **Cuerpo de un `Dialog`:** siempre `Layout` con `header={<DialogHeader/>}`,
  `content={<LayoutContent>…</LayoutContent>}` y, si hay acciones, `footer={<LayoutFooter hasDivider>}`.
  El contenedor interno del diálogo tiene `overflow: hidden`: sin `LayoutContent` lo que no cabe se
  corta y los botones finales quedan inalcanzables (el recibo medía 937 px en un diálogo de 691).
  Corregidos con este patrón: `ReceiptDialog`, `ShortcutsHelpDialog`, `StoreSelectorDialog` y
  `CreateCustomerDialog` (estos dos ya estaban en producción).
- **`ListItem` con `label` string** se trunca a una línea; para textos largos pasar un nodo
  (`<Text>…</Text>`), que sí hace salto de línea.

Eliminado: `ProductCustomizationDialog`. Nada lo abría desde `b4fcb05` (mayo de 2026): tocar un
producto lo agrega directo al carrito y el tamaño y los toppings se eligen en la fila del carrito. Antes
de migrar un componente, comprobar que algo lo muestra (grep de quien cambia su estado de apertura).

Migrado también: `SplitBillDialog` y `split-bill/` (modo con `SegmentedControl`, partes y clientes en
`List`, avisos con `Banner`, método de pago con `SegmentedControl`). Tests en
`src/hooks/__tests__/useSplitBill.test.ts` (reglas de reparto y cobro) y
`src/components/pos/__tests__/SplitBillDialog.test.tsx`. Dos fallos corregidos de paso:

- **"Por artículos" se daba por pagada al entrar:** con los dos clientes vacíos, `isFullySettled` era
  verdadero y "Nueva venta / Finalizar" vaciaba el carrito sin cobrar. Ahora exige al menos un pago, que
  todo cliente con productos haya pagado y que no queden unidades sin asignar.
- **"Ver" comprobante** usaba la posición entre los pagados contra la lista completa: con un cliente
  sin productos delante abría el comprobante de otro o ninguno.

- **Colores de texto:** `Text` solo admite primary/secondary/disabled/placeholder/accent/inherit. Para
  estados usar el `status` del campo (error en el propio input) o un `Token` de color.
- **Botón con texto corto y nombre largo:** `<Button label="Cobrar a Cliente 1">Cobrar</Button>`
  (`children` es el texto visible; `label` el nombre accesible).
- **Pendiente fuera de la migración:** en partes iguales cada venta lleva cantidades fraccionarias
  (1 producto entre 2 = 0,5 por venta); `useSplitBill` aún tipa `processSale` y `orderData` con `any`.

Migrado también: `SyncDrawer` → `Drawer` con `DrawerHeader` (estado de conexión en un `Token`), ventas
rechazadas en un `Banner` de error con `List`, pendientes en `List` (una fila por venta: productos,
método de pago y fecha) y `EmptyState`. El formato del payload offline pasó a
`pos/sync/syncOrderFormat.ts`, con tests. El método de pago se muestra en español ("Tarjeta" y no
"card").

Siguiente en POS: `TankLevelIndicator`, `NotificationCenter`, `POS.tsx` y por último `PaymentDialog`.

## Fase 1: equivalencias shadcn → Astryx

Medido el 2026-11-13. "Usos" = archivos que importan el componente (sin contar `ui/`).

| shadcn (`src/components/ui/`) | Usos | Astryx | Notas |
|---|---|---|---|
| button | 125 | Button, IconButton | IconButton para botones solo-ícono |
| input | 71 | TextInput, NumberInput | NumberInput para precios y cantidades |
| card | 63 | Card, ClickableCard, SelectableCard | Regla Astryx: datos densos en filas, no en tarjetas |
| label | 58 | Field | Field envuelve etiqueta + control + estado |
| dialog | 41 | Dialog | |
| select | 37 | Selector | MultiSelector / Typeahead si hay búsqueda |
| badge | 25 | Badge, Token, StatusDot | Regla Astryx: Badge solo para conteos; estados → StatusDot/Token |
| switch | 12 | Switch | |
| table | 11 | Table | |
| tooltip | 9 | Tooltip, InfoTip | |
| textarea | 9 | TextArea | |
| tabs | 8 | TabList, SegmentedControl | |
| popover | 6 | Popover | |
| scroll-area | 4 | ScrollableArea | |
| AdvancedPagination | 3 | Pagination | |
| toast, toaster, sonner, use-toast | 5 | Toast | Unificar los dos sistemas de toasts en uno |
| skeleton, BoneyardSkeleton | 4 | Skeleton | |
| sheet | 2 | Drawer, BottomSheet | |
| progress | 2 | ProgressBar | |
| dropdown-menu | 2 | DropdownMenu, MoreMenu | |
| checkbox | 2 | CheckboxInput, CheckboxList | |
| calendar | 2 | Calendar, DateInput, DateRangeInput | Al migrarlo se puede quitar `react-day-picker` |
| toggle | 1 | ToggleButton | |
| separator | 1 | Divider | |

**Sin equivalente directo (componentes propios de Pekao):** `Panel` → Card o Section;
`MagneticButton`, `InteractiveCursor` (efectos decorativos) y `OptimizedImg` se revisan caso por caso.
Astryx no trae gráficos: `recharts` se queda.

**Sin uso hoy (borrar en la fase 7, tras confirmar con grep):** accordion, alert, alert-dialog,
aspect-ratio, avatar, breadcrumb, carousel, chart, collapsible, command, context-menu, drawer, form,
hover-card, input-otp, menubar, navigation-menu, pagination, radio-group, resizable, sidebar,
slider, toggle-group.
