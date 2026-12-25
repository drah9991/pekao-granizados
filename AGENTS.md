# AGENTS.md

Guidance for AI agents in this repository. Commands, coding rules and conventions: see `CLAUDE.md`.

## Commands
- `npm install`, `npm run dev`, `npm run build`, `npm run lint` (one file: `npx eslint <path>`)
- Tests (Vitest): `npm test`; single run `npx vitest --run`; one file `npx vitest --run src/lib/csv-utils.test.ts`

## Environment
- Frontend env comes from `.env` (see `.env.example`): `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, optional `VITE_SENTRY_DSN`.

## Architecture
- `src/main.tsx`: PWA registration, Sentry, unhandled rejection logging.
- `src/App.tsx`: providers (TanStack Query, auth, turn, theme, toasters, analytics), lazy routes, `ProtectedRoute`.
- `src/context/AuthContext.tsx`: Supabase session, `profiles` + `user_roles`; exposes `user`, `userRole`, `storeId`.
- `src/config/navConfig.ts`: role-based navigation, rendered by `src/components/Layout.tsx` (also mounts realtime alerts).
- Pages in `src/pages/`, business logic in `src/hooks/`, Zustand stores in `src/store/`.
- Supabase client: `src/integrations/supabase/client.ts`; DB types: `types.ts` next to it. Query defaults: `src/hooks/useSupabaseQuery.ts`.

## POS and inventory (critical)
- `src/pages/POS.tsx` -> `usePOSPage` -> `src/hooks/usePOS.ts`.
- Online sales call RPC `process_sale`; offline sales are queued in IndexedDB (`src/lib/OfflineService.ts`) and synced later.
- POS requires an active, non-paused cash turn (`src/context/TurnContext.tsx`).
- Product stock is in `store_stock`; mixtures/recipes use `inventory_items` + `recipes`.
- Stock deduction/restoration, role checks and row locks live in SQL (`process_sale`, `update_order_with_stock`, `cancel_sale_with_stock_restore`); history in `supabase/migrations/`.

<!-- ASTRYX:START -->
Astryx v0.7.15 · 174 components
CLI: run every command as `npx astryx <cmd>` (shown below as `astryx ...`).

SETUP (once, in app entry e.g. main.tsx) — without these, components render unstyled:
  import "@astryxdesign/core/reset.css";
  import "@astryxdesign/core/astryx.css";

WORKFLOW — start every page from a template, never from scratch:
1. `astryx build "<idea>"` — names the template to scaffold from and the parts it lacks.
2. `astryx template <name> <path>` — scaffold it; keep its frame, gap and padding; replace the content.
3. `astryx template <Block>` for parts it lacks; `astryx component <Name>` to read props before using one.
Changing an existing page? Keep it: skip step 2 and add blocks/components inside its sections.
Before you deliver a build, run `astryx doctor --built <dir>`; don't deliver it if it fails.

RULES:
- No <div> — components handle all layout and spacing.
- Read `astryx docs layout` before changing a template's frame.
- Dense data = rows (Table, List/Item), not Card-wrapped lists. Badge = counts only.
- Style with component props first, then Tailwind utilities backed by tokens. No raw hex/px.
- Palettes and custom colors go through the theme, never :root overrides. Run `astryx theme add <slug>` to import; `theme eject <slug>` only forks source. See `astryx docs theme`.
- SELF-CHECK: re-read the file; replace any style={{…}}, raw <div>/<span>, imported .css/@apply, or hardcoded/arbitrary value (bg-[#fff], p-[13px]) with the component or a token-backed utility.

`astryx help` lists every command. Key ones beyond the workflow:
  search "<query>"   find any component / hook / doc / template
  discover <words>   integrations you could add
  docs <topic>       getting-started, principles, tokens, theme … (`astryx docs` lists all)
  docs cli           commands and API reference
  docs authoring     build an integration package, and every field it holds
  upgrade --from <old version> --apply   run after a dependency bump
<!-- ASTRYX:END -->
