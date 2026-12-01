# Apex Command Centre: written explanation

**Candidate:** Jayson Caburatan
**Project:** Apex Command Centre functional prototype (React + TypeScript)

Setup instructions are in `README.md`. A guided tour of the code is in `CODE_TOUR.md`.

---

## 1. What were your three main design or functionality improvements?

**1. A command palette with cross-app search (Ctrl/⌘ K).**
Dispatchers and shop staff usually start from a unit number a driver or customer just
read out. With the palette they can type `TR-204` or `RF-118` from any screen and get the
OTR incident, the Shop work order and the rail unit together, or jump to an action such as
"Report roadside breakdown". It's fully keyboard driven (arrows, Enter, Esc). This saves
clicks on every call and is the main thing that makes four apps feel like one product.

**2. A unified "Needs your attention" feed on the Command Centre.**
The current design lists attention items, but in my version they are **derived live from
the data in every app**: OTR incidents nearing or past their dispatch SLA (target by
priority: 15/30/60/120 min), Rail temperature excursions, low fuel, low battery and stale
telemetry, overdue Shop arrivals, the invoicing backlog and low-stock parts. Items are
ranked by severity and each one has a direct action link. When something is resolved
(for example a provider is dispatched) it drops off by itself. Nobody has to maintain the
list, and it can never disagree with the underlying records.

**3. Role-based, customisable dashboards.**
An owner, an OTR dispatcher, a shop manager and a rail analyst need different things
first. Each role gets a sensible default layout (for example, the dispatcher sees the live
roadside queue at the top). Any user can **Customize** it: reorder, hide or add widgets.
The layout is saved per role. This came straight from the brief's interest in
employee-specific dashboards and improves visibility without adding more screens.

Beyond those three, I also focused on consistency. One app registry drives the sidebar,
launchers, app headers and palette. Every app shares the same header with a breadcrumb back
to the Command Centre. Every record has an audit timeline, and those timelines feed a
platform-wide Activity log. The interface is built on shadcn/ui components (Radix
primitives) restyled to the dark Apex theme, so dialogs, themed select menus, badges,
toasts and skeleton loaders look and behave the same in every app. The desktop sidebar
collapses to an icon rail for more working space, and the footer runs as one continuous
bar under both the sidebar and the content.

## 2. What was the most difficult technical challenge, and how did you resolve it?

**Keeping linked, time-based state consistent across apps.** The OTR → Shop hand-off
touches two records that must stay in step: the incident has to close as *Transferred to
Shop* and point at the new work order, and the work order has to point back. On top of
that, the dashboard, KPIs, attention feed, AI answers and search all depend on that data
*and* on the current time (SLA timers, overdue arrivals, stale telemetry).

I solved it with a few deliberate decisions:

- **Pure domain functions** (`src/domain/`) for every state change. `convertIncidentToWorkOrder`
  takes the incident and returns *both* updated records, or throws if the incident isn't
  eligible or was already converted. It never mutates its input.
- **One atomic store update.** The store action writes the incident and the work order in a
  single `set()`, so the link can never be half-applied. A failed conversion leaves state
  unchanged, and that is covered by a test.
- **Derive, don't store.** Attention items, KPIs, the activity feed and the search index are
  computed from the records, never saved separately, so they can't go stale.
- **Inject the clock.** Anything time-based takes `now` as a parameter, so the SLA logic can
  be unit tested with fixed times, while the UI uses a `useNow()` hook that ticks every 30
  seconds to keep timers live.

**A real bug I hit along the way.** All the tests passed, but when I ran the production
build in headless Chrome, the Apex AI page crashed with "`l` is not a function". The cause
was an effect written as `useEffect(() => el.scrollIntoView(...))`. The arrow function
implicitly returned the value of `scrollIntoView`. Modern Chrome can return a Promise from
that call, and React treated the Promise as a cleanup function. jsdom returns `undefined`,
which is why the unit tests never caught it. The fix was a block-bodied effect. I also added
a route-level error boundary so an unexpected error can never leave a blank screen. It's why
I treat a real-browser smoke test as part of "done", not just green unit tests.

**A second one: file-name casing.** After adopting shadcn/ui, its generated imports used
lowercase paths (`@/components/ui/button`) while Git still tracked the older `Button.tsx`,
`Card.tsx`, `Badge.tsx` and `Dialog.tsx`. macOS file systems are case-insensitive, so the
dev server worked locally, but `tsc -b` flagged the mismatch and a Linux build (as on Vercel
or CI) could not find the files at all. I renamed the files in Git with a two-step `git mv`
and now verify the build and tests on Linux as well as macOS.

## 3. Which parts are functional and which are simulated?

**Functional (real logic, saved in the browser's localStorage, survives refresh):**
- OTR incident creation with field-level validation, an urgency-sorted queue with search,
  filters and URL-persisted state, a status state machine (only valid next steps are offered),
  dispatch with provider assignment, live dispatch-SLA timers, notes, cancellation and a full
  audit timeline.
- Conversion of an incident into a linked Shop work order (two-way links, guarded against
  converting twice or before dispatch).
- Shop work orders: technician and bay assignment, guarded status transitions (for example,
  work can't start without a technician), notes, timeline, incoming units, technician
  workload, low-stock flags.
- Rail alert rules (excursion vs setpoint ± tolerance, low fuel, low battery, offline) and
  acknowledgement.
- The cross-app attention feed, KPIs, activity log, command-palette search, role-based and
  customisable dashboard.

**Simulated / mocked (labelled in the UI):**
- No backend, database or authentication. The "signed-in employee" is a demo role switcher.
- All data is fictional seed data. Providers, technicians, customers and inventory are fixed
  lists.
- Rail telemetry is seeded, and **Poll now / Live feed** generate readings with a random walk.
- **Apex AI is a rule-based intent matcher**, not a language model. It answers from the same
  live data as the dashboard and links to the records. It shows where an assistant would sit
  and how its answers should be grounded.
- No SMS, phone, maps, invoicing or accounting integrations. Data isn't shared between
  browsers or users.
- There is no network latency, so the list skeletons are a short (~450 ms) loading beat on
  filter or page changes to show how loading states would look against a real API.

## 4. What would you improve next if this became a production application?

1. **Backend and data layer:** an API (for example Node or .NET with PostgreSQL) that owns the
   state machines and the incident → work-order conversion as a database transaction. On the
   client I'd replace the hooks in `src/services/operations.ts` with TanStack Query calls.
   The screens wouldn't need to change, because they already go through that seam.
2. **Authentication and permissions:** SSO with real roles (dispatcher, shop, rail, owner) and
   server-side authorisation on every action. The audit trail should record the
   authenticated user.
3. **Real-time updates:** WebSockets or server-sent events so several dispatchers see the same
   queue, with optimistic updates and conflict handling. Rail telemetry would come from the
   reefer vendor's API or an IoT ingestion pipeline.
4. **Operational integrations:** SMS/voice to drivers and providers, maps with provider ETA,
   parts reservation from inventory when a work order is created, and invoicing/accounting export.
5. **Apex AI for real:** an LLM with read-only tool access to the same domain APIs, so answers
   stay grounded and cite records. I'd add guardrails and logging, then gradually let it draft
   actions (for example "draft a work order") that need human approval.
6. **Quality and operations:** end-to-end tests (Playwright) in CI, accessibility audits,
   error monitoring (for example Sentry), feature flags, and server-side pagination for
   large queues.

## 5. What development tools and AI-assisted coding tools did you use?

- **Stack:** React 19, TypeScript (strict), Vite, Tailwind CSS v4, React Router, Zustand,
  shadcn/ui components on Radix primitives (`radix-ui`), Sonner toasts,
  class-variance-authority, `cn`, tw-animate-css and lucide-react icons. Vitest and Testing
  Library for tests (62 tests), oxlint for linting, and headless Chrome (Playwright) for
  smoke-testing the production build and capturing screenshots.
- **Third-party code in the repo:** the shadcn/ui components in `src/components/ui/`
  (`button`, `card`, `badge`, `dialog`, `select`, `input`, `label`, `empty`, `skeleton`,
  `sonner`) were generated with the shadcn CLI (MIT licence) and restyled for this project.
  Everything else in `src/` was written for this assessment. The full list with licences is
  in `README.md`.
- **AI assistance:** I used AI coding assistants to help scaffold and write parts of the code,
  tests and documentation, and to talk through design options. I reviewed what was generated,
  directed the architecture (pure domain layer, service seam, derived state) and verified
  everything with type-checking, linting, tests and manual testing in the browser. I
  understand the codebase and can explain, change and maintain any part of it. `CODE_TOUR.md`
  is the map I'd use to walk someone through it.
