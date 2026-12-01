# Code tour

A guided map of the codebase, so you can explain how it works and change it with
confidence. Read it top to bottom once. After that it works as a reference.

## 1. The big picture

```
 ┌──────────────────────────── UI (React) ────────────────────────────┐
 │ src/features/*      screens per app (otr, shop, rail, ai, dashboard)│
 │ src/components/*    shell, design system, shared domain widgets     │
 └───────────────▲──────────────────────────────────┬──────────────────┘
                 │ read: hooks                      │ write: commands
 ┌───────────────┴──── src/services/operations.ts ──▼──────────────────┐
 │  The ONLY way screens touch data. Swap these for API calls later.   │
 └───────────────▲──────────────────────────────────┬──────────────────┘
                 │                                  │
 ┌───────────────┴──── src/store/operationsStore.ts ▼──────────────────┐
 │  Zustand store + persist(localStorage). Thin actions: find entity → │
 │  call a domain function → write result back in one set().           │
 └───────────────▲──────────────────────────────────┬──────────────────┘
                 │                                  │
 ┌───────────────┴──────────── src/domain/* ────────▼──────────────────┐
 │  Pure TypeScript. Types, state machines, validation, SLA,           │
 │  conversion, rail rules, attention feed, search. No React.          │
 └─────────────────────────────────────────────────────────────────────┘
```

**Why this shape?** The business rules (what a valid status change is, when an incident
can become a work order, what counts as an SLA breach) are the part Apex will keep and
grow. Keeping them pure makes them easy to test, easy to read, and portable to a backend.
The React layer stays focused on presentation.

## 2. Domain layer: `src/domain/`

| File | What it holds | Interview talking point |
| --- | --- | --- |
| `common.ts` | `AppId`, `Priority`, `TimelineEntry`, `Employee`, `Role` | Timestamps are ISO strings so state stays JSON-serialisable |
| `otr.ts` | `Incident` type, `IncidentStatus`, **`INCIDENT_TRANSITIONS`** table, `validateIncidentDraft`, `canConvertToWorkOrder`, **`getDispatchSla(incident, now)`** | The state machine is a lookup table, so the UI renders "next step" buttons straight from it. `now` is injected for testability |
| `shop.ts` | `WorkOrder`, `WORK_ORDER_TRANSITIONS`, `Technician`, `InventoryItem`, `isLowStock` | Same state-machine pattern as OTR |
| `rail.ts` | `RailUnit`, **`evaluateRailUnit(unit, now)`** → alerts, `openRailAlerts`, `simulateNextReading(unit, now, random)` | Alerts are computed, not stored. Acknowledging only records the alert *kind*. Random is injectable |
| `workflow.ts` | Commands: `createIncident`, `changeIncidentStatus`, `addIncidentNote`, `changeWorkOrderStatus`, `assignTechnician`, … | Each returns a **new** entity plus a timeline entry, or throws `WorkflowError`. Dispatch requires a provider. Work can't start without a technician |
| `conversion.ts` | **`convertIncidentToWorkOrder`** | Returns `{ workOrder, incident }`. Carries over unit, customer, complaint and priority. Estimates hours by issue type and arrival time by priority. Guards against converting twice |
| `attention.ts` | **`deriveAttentionItems(data, now)`** | The cross-app "Needs your attention" feed, ranked by severity |
| `activity.ts` | `deriveActivityFeed(data)` | Merges every timeline into one feed |
| `search.ts` | `buildSearchIndex(data)`, `searchItems(index, query)` | Token-based matching: all tokens must match, title matches rank higher |
| `operations.ts` | `OperationsData` | The full shape a backend would return |

### Incident lifecycle

```
reported ──dispatch(provider)──► dispatched ──► en_route ──► on_scene ──► resolved
    │                               │             │            │
    └──────────── cancel ───────────┴─────────────┴────────────┘
                                    │             │            │
                                    └── convert to work order ─┴──► transferred_to_shop
```
`transferred_to_shop` is reachable **only** through conversion, never as a manual status.

### Work-order lifecycle

```
incoming ► checked_in ► in_progress ⇄ waiting_parts
                             └──► ready_to_invoice ► invoiced
                                        └──► in_progress (rework)
```

## 3. State: `src/store/`

- **`operationsStore.ts`** is a single Zustand store holding `OperationsData` plus actions.
  - `persist` middleware saves **data only** (`partialize`) to localStorage key
    `apex-command-centre:operations`, with a `version`. On an unknown version `migrate`
    re-seeds instead of crashing.
  - Actions are thin. For example, `convertIncident(id, actor)` finds the incident, calls
    `convertIncidentToWorkOrder`, then does **one** `set({ incidents, workOrders })`, so the
    two-way link is atomic.
  - Refs are sequential (`nextRef('OTR', …)` → `OTR-1043`). Internal ids are random
    (`createId('inc')`).
- **`preferencesStore.ts`** holds the signed-in demo employee and per-role dashboard layouts.
  `ROLE_LAYOUTS` are the defaults. `moveWidget` / `toggleWidget` are pure helpers.
- **`toastStore.ts`** is a thin `toast.success / error / info` wrapper over Sonner; the
  themed `<Toaster />` lives in `components/ui/sonner.tsx` and is mounted once in `AppShell`.

Why Zustand over Context + reducer? It's tiny, has selector-based subscriptions (components
re-render only when their slice changes), and ships with `persist`. Redux would be heavier
than this needs.

## 4. Service seam: `src/services/`

`operations.ts` exposes hooks such as `useIncidents()`, `useIncident(id)`, `useWorkOrder(id)`,
`useAttentionItems(now)`, `useSearchIndex()` and **`useCommands()`**. `useCommands` injects the
current employee's name as the actor, so every timeline entry is attributed.

`runCommand(fn, successMessage)` wraps a write. It shows a success toast, or turns a
`WorkflowError` into an error toast and returns `{ ok: false }`.

**Moving to a real API:** re-implement these hooks with TanStack Query (`useQuery` for reads,
`useMutation` for commands) and move the domain functions to the server. Feature screens
don't change.

## 5. UI layer

- **`src/app/apps.ts`**: the **app registry** (name, icon, accent colours, sub-nav). The
  sidebar, dashboard launchers, `AppLayout` header and palette all render from it. Adding a
  fifth app starts here.
- **`src/app/router.tsx`**: route tree. `AppShell` wraps everything. Each app is nested under
  `AppLayout appId="…"`, which gives the breadcrumb "← Command Centre / Apex X" and the
  app's tabs. There is also an `errorElement` for crashes and a `*` route for 404.
- **`components/layout/`**: `AppShell` (sidebar, mobile drawer, top bar, palette, toasts,
  skip link, focus management on navigation, and one continuous footer bar that spans the
  sidebar and content columns), `Sidebar` (collapse control: `PanelLeft` button toggles a
  64px icon rail; labels become `sr-only` so links stay accessible, `aria-expanded` on the
  button; state is kept in `AppShell`), `Topbar` (search trigger, role switcher).
- **`components/ui/`**: design-system primitives built on Tailwind tokens defined in
  `src/index.css` (`@theme`: surfaces, ink colours, brand red, one accent per app, mapped
  onto the shadcn CSS variables so the shadcn components inherit the dark Apex look).
  - **shadcn/ui-generated** (lowercase, as the shadcn CLI writes them; see `components.json`):
    `button.tsx` and `badge.tsx` (variants via `class-variance-authority`, `Slot` from
    `radix-ui` for `asChild`), `card.tsx`, `dialog.tsx` (Radix Dialog: focus trap, Esc,
    portal), `select.tsx` (Radix Select), `input.tsx`, `label.tsx`, `empty.tsx`,
    `skeleton.tsx` and `sonner.tsx` (toasts).
  - **App-specific** (PascalCase): `Field` is a render-prop component that wires `id`,
    `aria-invalid` and `aria-describedby` for any control; `SelectMenu` wraps the shadcn
    select with the app's option list (it replaced every native `<select>`); `EmptyState`,
    `Pagination`, `Stat`, `Sparkline`.
  - List pages use `useInteractionPending(key)` (`src/hooks/`) to show skeleton rows for a
    short beat when a filter or page changes; it is disabled under tests.
  - Class names merge through `cn()` (the `cn` package, re-exported from `lib/cn.ts` and
    `lib/utils.ts`). File names matter: imports use the exact lowercase paths, which Linux
    builds (Vercel, CI) require.
- **`components/domain/`**: status, priority and SLA badges, `Timeline`, `NoteForm`, reused
  by OTR and Shop.

### Feature folders

| Folder | Key files |
| --- | --- |
| `features/otr/` | `OtrQueuePage` (filters in URL via `useSearchParams`), `queue.ts` (pure filter/sort), `NewIncidentPage` (validation on blur + submit, focuses first invalid field), `IncidentDetailPage` (status actions, dispatch, cancel dialog, **Shop hand-off card**), `IncidentStatusStepper` |
| `features/shop/` | `ShopHomePage` (status tabs, OTR badge, incoming list), `WorkOrderDetailPage` (source-incident back-link, assignment, transitions), `TechniciansPage`, `InventoryPage` |
| `features/rail/` | `RailHomePage`: unit cards with sparklines, selected-unit panel via `?unit=`, acknowledge, simulated polling with `setInterval` |
| `features/ai/` | `assistantEngine.ts` (pure intent detection + answers, **simulated**), `AiAssistantPage` (chat UI, `?q=` deep link) |
| `features/dashboard/` | `DashboardPage` (role layout + customise mode), `widgets/registry.ts` (id → component + grid span), one file per widget |
| `features/command-palette/` | Global shortcut (Ctrl/⌘ K, `/`), ARIA combobox/listbox, arrow-key navigation |

## 6. Data flow example: "Transfer to Apex Shop"

1. `IncidentDetailPage` → `ShopHandOffCard` renders only if `canConvertToWorkOrder(incident)`
   (or shows a disabled button with the reason).
2. User confirms in `Dialog` → `runCommand(() => commands.convertIncident(incident.id), …)`.
3. `useCommands().convertIncident` → store `convertIncident(id, actor)`.
4. Store calls `convertIncidentToWorkOrder({ incident, provider, workOrderId, workOrderRef, now, actor })`.
5. One `set()` writes the updated incident (status `transferred_to_shop`, `workOrderId`,
   timeline entry) and prepends the new work order (`incoming`, `sourceIncidentId`).
6. `persist` saves to localStorage. Every subscribed component re-renders: the incident page
   shows the linked work-order card, Shop lists it, the dashboard's Incoming units and
   Activity update, and the attention feed drops the incident.

## 7. Time handling

`useNow(intervalMs)` re-renders every 30 seconds (10 seconds on Rail). Pages pass `now` into
pure functions (`getDispatchSla`, `deriveAttentionItems`, `evaluateRailUnit`). Seed data is
generated relative to the current time, so "Reset demo data" always gives realistic SLA states.

## 8. Tests: `npm test`

| File | Covers |
| --- | --- |
| `domain/otr.test.ts` | validation, transitions, conversion eligibility, SLA ok/warning/breached/met/missed |
| `domain/workflow.test.ts` | dispatch requires provider, immutability, closedAt, tech required to start |
| `domain/conversion.test.ts` | linking, carried-over fields, arrival estimate, double-convert and pre-dispatch guards, no mutation |
| `domain/rail.test.ts` | excursion severities, fuel/battery/offline, acknowledgement, deterministic simulation |
| `domain/attention.test.ts` | cross-app feed, ordering, item disappears after dispatch; activity feed; search |
| `features/otr/queue.test.ts` | default active filter, urgency sort, filters, newest sort |
| `features/ai/assistantEngine.test.ts` | intent detection, unit lookup across apps, SLA list, briefing |
| `store/operationsStore.test.ts` | end-to-end store flow, persistence, error leaves state unchanged, layout helpers |
| `features/otr/otrWorkflow.test.tsx` | **full UI**: empty-form validation, create → dispatch → en route → convert → open WO → back to incident |
| `features/command-palette/CommandPalette.test.tsx` | Ctrl+K, search, Enter navigates |
| `features/dashboard/DashboardPage.test.tsx` | four app entry points, role layouts, hiding a widget |
| `hooks/usePagination.test.ts` | `paginate`: 1-based ranges, last page, clamping past the end, empty list |

`src/test/renderApp.tsx` renders the real route tree in a `MemoryRouter`, so integration
tests exercise the same code users do. `src/test/setup.ts` adds the jsdom shims Radix needs
(pointer capture, `scrollIntoView`) plus `scrollTo`.

62 tests across these 12 files, all passing on macOS and on Linux (case-sensitive).

## 9. How to extend

- **New incident field:** add it to `Incident` / `IncidentDraft` in `domain/otr.ts`, then to
  validation, `createIncident` in `workflow.ts`, the form, and seed data. Bump
  `STORAGE_VERSION` so old browser data re-seeds.
- **New status:** add it to the union, label and transition table. The UI buttons follow
  automatically.
- **New dashboard widget:** create `features/dashboard/widgets/MyWidget.tsx`, then add it to
  `WidgetId`, `WIDGET_LABEL`, `registry.ts` and optionally a role preset.
- **New app:** add it to `APPS` in `app/apps.ts`, plus a route under `AppLayout`.
