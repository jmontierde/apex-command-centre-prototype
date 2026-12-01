# Apex Command Centre: functional prototype

A unified web platform for **Apex Trailer Group** that brings the four operational
applications, **Apex Shop**, **Apex Rail**, **Apex OTR** and **Apex AI**, under one
Command Centre with a shared shell, navigation and design system.

The core workflow works end to end: an employee opens **Apex OTR**, reports a
roadside breakdown, dispatches a provider, updates its status, and **transfers it to
Apex Shop as a linked work order**, which then appears in the Shop queue and on the
dashboard.

> All companies, people, units and locations are **fictional**. There is no backend:
> data lives in the browser (localStorage), and anything simulated is labelled
> **Simulated** in the UI.

| Command Centre | OTR incident → Shop hand-off | Linked Shop work order |
| --- | --- | --- |
| ![Dashboard](docs/screenshots/01-dashboard-owner.png) | ![Incident converted](docs/screenshots/09-otr-incident-converted.png) | ![Work order](docs/screenshots/10-shop-work-order-from-incident.png) |

---

## Quick start

Requirements: **Node.js 20.19+** (tested on Node 24) and npm.

```bash
npm install          # install dependencies
npm run dev          # start the dev server → http://localhost:5173
```

| Command             | What it does                                            |
| ------------------- | ------------------------------------------------------- |
| `npm run dev`       | Vite dev server with hot reload                         |
| `npm run build`     | Type-check (`tsc -b`) and production build to `dist/` (app, React, UI and vendor code in separate chunks) |
| `npm run preview`   | Serve the production build locally (port 4173)         |
| `npm test`          | Run all unit + integration tests once (Vitest)          |
| `npm run test:watch`| Tests in watch mode                                     |
| `npm run typecheck` | TypeScript only (strict)                                |
| `npm run lint`      | Lint with oxlint                                        |
| `npm run check`     | typecheck + lint + tests                                |

**Reset the demo** at any time from **Settings → Reset demo data** (regenerates the
dataset with fresh timestamps so SLA timers look live).

### Try the main workflow (about 2 minutes)

1. On the **Command Centre**, open **Apex OTR** (or press <kbd>Ctrl/⌘ K</kbd> and type "otr").
2. **New incident** → click **Create incident** with an empty form to see validation,
   then **Fill sample call** → **Create incident**.
3. On the incident page, pick a **service provider** → **Dispatch provider**, then
   **Mark provider en route** / **Mark on scene**. Add a note. Each step is recorded in
   the **activity log**, and the SLA badge and progress stepper update.
4. **Transfer to Apex Shop** → confirm. The incident closes as *Transferred to Shop*
   and links to the new work order.
5. **Open work order in Shop**: it is *Incoming*, linked back to the incident, and
   appears in Shop's queue, the dashboard's **Incoming units** and the **Activity** feed.
   Assign a technician and move it through *Checked in → In progress → Ready to invoice*.
6. Back on the dashboard, the OTR item is gone from **Needs your attention**.

Other things to try: switch the signed-in employee (top right) to *Priya Shah · OTR
Dispatcher* to see a role-based dashboard, then **Customize** it; open **Apex Rail** and
start the simulated live feed; ask **Apex AI** for a "shift briefing".

---

## What's in the prototype

| Area | Highlights |
| ---- | ---------- |
| **Command Centre** | Role-based, customisable dashboard: app launchers with live status, KPIs, cross-app *Needs your attention* feed, incoming units, rail health, recent activity |
| **Apex OTR** | Incident queue (search, status/priority filters, urgency sort, URL-persisted), validated create form, incident detail with progress stepper, dispatch with provider, status actions, notes, cancel, **convert to Shop work order**, provider directory |
| **Apex Shop** | Work-order queue by status, OTR-sourced badge and back-link, work-order detail (technician + bay assignment, guarded status transitions, notes, timeline), incoming units, technician workload, parts inventory with reorder flags |
| **Apex Rail** | Fleet monitor of rail reefers: return-air vs setpoint band (sparklines), fuel, battery, staleness; alert rules, acknowledgement, simulated polling / live feed |
| **Apex AI** | *Simulated* rule-based assistant answering from live demo data (briefing, SLA risk, rail alerts, invoicing, workload, parts, unit lookup) with deep links |
| **Platform** | Command palette (<kbd>Ctrl/⌘ K</kbd> or <kbd>/</kbd>), unified activity log, settings, toasts, error boundary, responsive layout with mobile drawer, collapsible desktop sidebar (icon rail), one continuous footer bar across sidebar and content |
| **Interface** | shadcn/ui components (Radix primitives) themed to the dark Apex look: buttons, cards, badges, dialogs, themed select menus instead of native dropdowns, empty states, Sonner toasts, and skeleton placeholders while filtered or paged lists update |

### Three improvements (see `SUBMISSION.md` for the reasoning)

1. **Command palette / cross-app search**: jump to any unit, incident, work order or
   action from anywhere with the keyboard.
2. **Unified "Needs your attention" feed**: one prioritised list derived live from
   OTR dispatch SLAs, Rail telemetry alerts and Shop backlog, each with a one-click action.
3. **Role-based, customisable dashboard**: dispatchers, shop managers, rail analysts and
   owners each get a sensible default layout they can reorder, hide or add widgets to.

---

## Architecture

```
src/
  app/            Router, app registry (apps.ts), error / 404 pages
  components/
    layout/       AppShell (collapsible sidebar, top bar, continuous footer), AppLayout (per-app header + sub-nav)
    ui/           Design-system primitives. shadcn/ui-generated (lowercase files): button, card, badge,
                  dialog, select, input, label, empty, skeleton, sonner. App-specific (PascalCase):
                  Field, SelectMenu, EmptyState, Pagination, Stat, Sparkline
    domain/       Domain-aware shared UI: status/priority/SLA badges, Timeline, NoteForm
  domain/         Pure TypeScript business logic: types, state machines, validation,
                  SLA, incident→work-order conversion, rail alert rules, attention feed, search
  data/           Fictional seed data (timestamps relative to "now")
  store/          Zustand stores (operations data, preferences) with localStorage persistence;
                  toastStore is a thin wrapper over Sonner
  services/       Data-access hooks used by the UI, the seam for a real API
  features/       One folder per app / screen: dashboard, otr, shop, rail, ai, command-palette, activity, settings
  hooks/, lib/    useNow (ticking clock), useInteractionPending (skeleton timing), formatting, ids, cn()
  test/           Test setup, factories, full-app render helper
```

Layering rule: **`features` → `services` → `store` → `domain`**. The domain layer has no
React and no storage code, so the business rules can be unit-tested directly and reused
on a server. Screens never import the store. They use hooks from `src/services/operations.ts`,
so swapping localStorage for a real API means re-implementing those hooks only.
See **`CODE_TOUR.md`** for a guided walkthrough of the code.

### Functional vs simulated

| Functional (real logic, persisted in the browser) | Simulated / mocked |
| --- | --- |
| Incident creation with validation; status state machine; dispatch SLA timers | No backend, database or authentication; "signed-in employee" is a role switcher |
| Incident → work-order conversion with two-way linking | Service providers, technicians, inventory and customers are fixed mock lists |
| Work-order assignment and guarded status transitions | Rail telemetry: seeded readings plus a random-walk "poll" / live feed |
| Notes and audit timelines on every record; cross-app activity feed | Apex AI is a deterministic rule-based matcher, **not** an LLM |
| Attention feed, KPIs, search index, all derived live from the data | No notifications, SMS/phone, maps, invoicing or accounting integration |
| Role-based + customisable dashboard, persisted per role | Data is per-browser; it is not shared between users |
| Sidebar collapse, themed selects, command palette, responsive layout | List skeletons are a short (~450 ms) loading beat on filter/page change; there is no network latency to wait for |

### Testing

62 tests in 12 files (Vitest + Testing Library):

- **Domain unit tests**: validation, incident & work-order transitions, SLA states,
  conversion (linking, immutability, double-conversion guard), rail alert rules,
  attention feed ordering, search, assistant intent detection.
- **Store tests**: full create → dispatch → convert flow, persistence, error propagation.
- **Integration tests** (full app with real router + store): the OTR → Shop workflow
  through the UI, form validation, command palette keyboard flow, role-based dashboard
  customisation.

### Hosting (optional)

`npm run build` produces a static site in `dist/`. Any static host works (Vercel,
Netlify, GitHub Pages); configure a SPA fallback so deep links such as
`/otr/incidents/inc_1041` rewrite to `index.html`.

---

## Third-party libraries

All are open-source and installed from npm, except the shadcn/ui components noted below.

**shadcn/ui components (generated into the repo):** `src/components/ui/button.tsx`,
`card.tsx`, `badge.tsx`, `dialog.tsx`, `select.tsx`, `input.tsx`, `label.tsx`, `empty.tsx`,
`skeleton.tsx` and `sonner.tsx` were generated with the `shadcn` CLI (MIT,
[ui.shadcn.com](https://ui.shadcn.com), config in `components.json`) and then restyled
for the dark Apex theme. shadcn/ui is distributed as copy-in source rather than a
package, so these files are third-party code under the MIT licence, adapted for this project.

| Library | Version | Licence | Purpose |
| --- | --- | --- | --- |
| react / react-dom | 19.3 | MIT | UI |
| react-router-dom | 7.18 | MIT | Routing |
| zustand | 5.1 | MIT | State management + `persist` middleware |
| tailwindcss / @tailwindcss/vite | 4.3 | MIT | Styling |
| lucide-react | 1.x | ISC | Icons |
| radix-ui | 1.8 | MIT | Accessible primitives behind the dialog, select, label and `Slot` |
| sonner | 2.0 | MIT | Toast notifications (via `ui/sonner.tsx`) |
| class-variance-authority | 0.7 | Apache-2.0 | Variant styles for button and badge |
| cn | 0.5 | MIT | Tailwind class merging (`cn()`), from the shadcn-ui project |
| clsx | 2.1 | MIT | Conditional class names (installed; class merging now goes through `cn`) |
| tw-animate-css | 1.4 | MIT | Enter/exit animations used by the shadcn components |
| shadcn (dev) | 4.23 | MIT | CLI that generated the UI components; also provides `shadcn/tailwind.css` |
| vite / @vitejs/plugin-react | 8.4 / 6.3 | MIT | Dev server and build |
| typescript | 7.0 | Apache-2.0 | Type checking (strict) |
| vitest, jsdom, @testing-library/* | latest | MIT | Tests |
| oxlint | 1.x | MIT | Linting (from the Vite template) |

The project was scaffolded with `npm create vite` (React + TypeScript template).
Apart from the shadcn/ui components listed above, everything in `src/` was written for
this assessment.
