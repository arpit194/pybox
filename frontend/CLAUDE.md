# Frontend

React + TypeScript app. Entry point: `src/main.tsx`. Styles: `src/index.css` (Tailwind v4).

---

## React Compiler

The project uses **React Compiler** (`babel-plugin-react-compiler` via `@vitejs/plugin-react` + `@rolldown/plugin-babel`). The compiler automatically memoizes components, functions, and computed values at build time.

**Do not use these hooks for optimisation — the compiler handles them:**
- `useCallback` — write plain functions; the compiler memoizes them
- `useMemo` — write plain expressions; the compiler memoizes them
- `React.memo` — wrap nothing; the compiler memoizes components

**These hooks are still correct and required for their semantic purpose:**
- `useState`, `useReducer` — manage state
- `useEffect` — run side effects
- `useRef` — imperative/mutable handles
- `useContext`, `useId`, etc. — read context / generate IDs

**ESLint:** `react-hooks/exhaustive-deps` is disabled globally in `eslint.config.js` because the compiler handles stability and the rule produces false positives on plain functions used in `useEffect` dep arrays.

---

## Routing — TanStack Router

File-based routing via `@tanstack/react-router`. Route files live in `src/routes/` and are auto-discovered by the TanStack Router Vite plugin, which generates `src/routeTree.gen.ts`.

### Convention: route files are thin, components live in `src/components/routes/`

Route files (`src/routes/*.tsx`) only contain the `createFileRoute` / `createRootRoute` call. All JSX lives in a named component under `src/components/routes/`, mirroring the route tree structure.

**Naming:** `<RouteName>RouteComponent` — e.g.:

Each route gets its own folder under `src/components/`. The route component and any components used only by that route live in that folder. Shared components used across multiple routes go in `src/components/shared/`.

| Route file | Component folder | Route component |
|---|---|---|
| `src/routes/__root.tsx` | `src/components/Root/` | `RootRouteComponent` |
| `src/routes/index.tsx` | `src/components/Home/` | `HomeRouteComponent` |
| `src/routes/editor/$id.tsx` | `src/components/Editor/` | `EditorRouteComponent` |

Route file example:
```tsx
import { createFileRoute } from '@tanstack/react-router'
import { HomeRouteComponent } from '@components/Home/HomeRouteComponent'

export const Route = createFileRoute('/')({
  component: HomeRouteComponent,
})
```

Folder structure:
```
src/components/
├── Root/
│   └── RootRouteComponent.tsx
├── Home/
│   ├── HomeRouteComponent.tsx   # imported by src/routes/index.tsx
│   ├── EditorPanel.tsx          # used only on this route
│   └── OutputPanel.tsx
└── shared/                      # components used across multiple routes
    ├── Button.tsx
    └── Tooltip.tsx
```

---

## Theming — ThemeForge + Tailwind v4

**Package:** `@arpit194/themeforge`
**MCP server:** `@arpit194/themeforge-mcp` (configured in root `.mcp.json` — use it to look up tokens)

### Architecture

Three layers, each in a different file:

1. **`src/themeforge.d.ts`** — module augmentation declares our custom interfaces. TypeScript enforces all keys end-to-end.
2. **`src/main.tsx`** — `<ThemeProvider>` receives the actual values. `semantic` prop maps each `CustomSemanticKeys` key to a `{ scale, shade }` ref. All refs are stable `const` objects defined outside render.
3. **`src/index.css`** — Tailwind v4 `@theme inline` block maps ThemeForge's generated CSS vars to Tailwind utility names. The `inline` keyword is required — without it Tailwind resolves `var()` at build time and runtime theme switching breaks.

ThemeForge injects CSS vars at runtime. We use **only** our custom semantic tokens — never the built-in `--tf-semantic-*` vars.

### Custom primitive scales (`CustomColorKeys`)

ThemeForge generates `--tf-color-<key>-50` through `-950` for each.

| Key | Purpose | Light hex |
|---|---|---|
| `accent` | Interactive — run button, focus rings, links | `#7C3AED` |
| `surface` | Editor and panel backgrounds | `#F4F4F5` |
| `ink` | Text and icon colours | `#18181B` |

Custom spacing: `panel` → `1.5rem` (gutter between editor and output panel)

### Custom semantic tokens (`CustomSemanticKeys`)

ThemeForge generates `--tf-color-<semantic-key>` for each, resolved at runtime against the active theme.

| Semantic key | Light (scale / shade) | Tailwind class | Use for |
|---|---|---|---|
| `bg-base` | surface / 100 | `bg-bg-base` | App shell background |
| `bg-editor` | surface / 50 | `bg-bg-editor` | Monaco editor pane |
| `bg-panel` | surface / 200 | `bg-bg-panel` | Output / terminal panel |
| `bg-overlay` | surface / 50 | `bg-bg-overlay` | Modals, dropdowns |
| `bg-action` | accent / 500 | `bg-bg-action` | Run button bg |
| `bg-action-hover` | accent / 600 | `bg-bg-action-hover` | Run button hover |
| `bg-action-active` | accent / 700 | `bg-bg-action-active` | Run button active/pressed |
| `bg-action-subtle` | accent / 50 | `bg-bg-action-subtle` | Ghost element hover tint |
| `text-base` | ink / 900 | `text-text-base` | Primary readable text |
| `text-muted` | ink / 500 | `text-text-muted` | Labels, secondary text |
| `text-faint` | ink / 300 | `text-text-faint` | Placeholders, disabled |
| `text-on-action` | surface / 50 | `text-text-on-action` | Text on accent bg |
| `border-ui` | surface / 300 | `border-border-ui` | Default panel/input border |
| `border-ui-strong` | surface / 500 | `border-border-ui-strong` | Stronger dividers |
| `border-focus` | accent / 400 | `border-border-focus` | Focus ring |
| `text-stdout` | ink / 800 | `text-text-stdout` | Normal output text |
| `text-stderr` | error / 600 | `text-text-stderr` | Error output text |

### Light / dark modes

Currently **light mode only** (`colorScheme="light"` on `ThemeProvider`).

When dark mode is needed: add a `semanticDark` const in `main.tsx` with overrides for tokens that need to change, and pass it as the `semanticDark` prop. ThemeProvider applies it automatically. No changes to `themeforge.d.ts` or `index.css` needed — Tailwind class names stay the same.

### Rules

- Always use semantic Tailwind classes in components (`bg-bg-action`, `text-text-base`) — never raw scale shades like `bg-accent-500`.
- To retheme: update hex values in `main.tsx` `theme` const — never hardcode colours elsewhere.
- To add a new token (3 steps): (1) add key + type to the right interface in `themeforge.d.ts`, (2) pass the value/ref in `main.tsx`, (3) add `@theme` entry in `index.css`.

---

## API Client

Typed API calls live in `src/api/`. The generic `post<TResponse, TBody>` wrapper in `client.ts` unwraps axios and returns `TResponse` directly. Types for each endpoint are in `types.ts`.

**Before adding a new endpoint, always read `backend/app/schemas/<name>.py`** and mirror the Pydantic field names and types exactly into `src/api/types.ts`. Never invent field names — the backend schema is the source of truth.

Adding an endpoint (3 steps):
1. Read `backend/app/schemas/<name>.py` — copy field names and types into `src/api/types.ts`
2. Add the typed function to the `api` object in `src/api/client.ts` using `post<TResponse, TBody>`
3. Import and call from the component
