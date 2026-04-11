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

| Route file              | Component folder       | Route component      |
| ----------------------- | ---------------------- | -------------------- |
| `src/routes/__root.tsx` | `src/components/Root/` | `RootRouteComponent` |
| `src/routes/index.tsx`  | `src/components/Home/` | `HomeRouteComponent` |

Route file example:

```tsx
import { createFileRoute } from "@tanstack/react-router";
import { HomeRouteComponent } from "@/components/Home/HomeRouteComponent";

export const Route = createFileRoute("/")({
  component: HomeRouteComponent,
});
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

| Key         | Purpose                                   |
| ----------- | ----------------------------------------- |
| `primary`   | Interactive — buttons, links, focus rings |
| `secondary` | Secondary actions                         |
| `neutral`   | Text, backgrounds, borders                |
| `success`   | Success states                            |
| `warning`   | Warning states                            |
| `error`     | Error states, stderr                      |
| `info`      | Informational states                      |

### Custom semantic tokens (`CustomSemanticKeys`)

Each color key gets a full set of `bg-*`, `text-*`, `icon-*`, `border-*` tokens. Pattern: `<role>-<color>[-variant]`.

**Background variants** (per color): `bg-<color>`, `bg-<color>-hover`, `bg-<color>-pressed`, `bg-<color>-disabled`, `bg-<color>-subtle`

**Text variants** (per color): `text-<color>`, `text-<color>-hover`, `text-<color>-pressed`, `text-<color>-disabled`, `text-<color>-subtle`

**Icon variants** (per color): `icon-<color>`, `icon-<color>-hover`, `icon-<color>-pressed`, `icon-<color>-disabled`

**Border variants** (per color): `border-<color>`, `border-<color>-hover`, `border-<color>-pressed`, `border-<color>-disabled`, `border-<color>-strong`

**Surface / layout tokens:**

| Semantic key         | Tailwind class          | Use for                |
| -------------------- | ----------------------- | ---------------------- |
| `bg-surface`         | `bg-bg-surface`         | App shell, editor pane |
| `bg-surface-hover`   | `bg-bg-surface-hover`   | Hovered surface        |
| `bg-surface-raised`  | `bg-bg-surface-raised`  | Raised cards/popovers  |
| `bg-surface-overlay` | `bg-bg-surface-overlay` | Modals, dropdowns      |
| `bg-container`       | `bg-bg-container`       | Output / panel bg      |
| `bg-container-hover` | `bg-bg-container-hover` | Hovered container      |
| `bg-card`            | `bg-bg-card`            | Card bg                |
| `bg-card-hover`      | `bg-bg-card-hover`      | Hovered card           |
| `bg-navbar`          | `bg-bg-navbar`          | Navigation bar         |
| `bg-navbar-hover`    | `bg-bg-navbar-hover`    | Hovered nav item       |

**On-color tokens** (text/icon on solid color backgrounds):

| Tailwind class           | Use for              |
| ------------------------ | -------------------- |
| `text-text-on-primary`   | Text on primary bg   |
| `text-text-on-secondary` | Text on secondary bg |
| `text-text-on-success`   | Text on success bg   |
| `text-text-on-warning`   | Text on warning bg   |
| `text-text-on-error`     | Text on error bg     |
| `text-text-on-info`      | Text on info bg      |

**Other:** `border-border-focus` (focus ring), `text-text-link`, `text-text-link-hover`

### Light / dark modes

Currently **light mode only** (`colorScheme="light"` on `ThemeProvider`).

When dark mode is needed: add a `semanticDark` const in `main.tsx` with overrides, pass as `semanticDark` prop. No changes to `themeforge.d.ts` or `index.css` needed.

### Rules

- Always use semantic Tailwind classes in components — never raw scale shades like `bg-primary-500`.
- To retheme: update hex values in `main.tsx` `theme` const — never hardcode colours elsewhere.
- To add a new token (3 steps): (1) add key + type to the right interface in `themeforge.d.ts`, (2) pass the value/ref in `main.tsx`, (3) add `@theme` entry in `index.css`.

---

## API Client

Typed API calls live in `src/api/`. Both endpoints stream SSE — `api.execute()` and `api.install()` are async generators that yield `SseEvent` objects. Types are in `types.ts`.

**SSE event types:** `status | stdout | stderr | done | error` — see `src/api/types.ts` for full shapes.

**Before adding a new endpoint, always read `backend/app/schemas/<name>.py`** and mirror the Pydantic field names and types exactly into `src/api/types.ts`. Never invent field names — the backend schema is the source of truth.

Adding a streaming endpoint (3 steps):

1. Read `backend/app/schemas/<name>.py` — copy field names and types into `src/api/types.ts`
2. Add a function to `api` in `src/api/client.ts` calling `streamSse(path, body, signal)`
3. Consume with `for await (const event of api.myEndpoint(...))` in the component

## LSP / Autocomplete

`PylspClient` connects to `ws://localhost:8000/api/v1/lsp` and bridges Monaco to a pylsp subprocess on the backend. After packages are installed, call `client.setEnvironment(pythonPath)` to tell jedi which venv to use for analysis — this enables completions for installed packages.

`EditorPane` exposes `onClientReady(client: PylspClient)` — store the client in a ref in the parent to call `setEnvironment` later.
