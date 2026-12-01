# Video walkthrough script (target 7–8 minutes)

**Before recording:** run `npm run dev`. Open Settings → **Reset demo data** so SLA timers
are fresh, and sign in as **Jayson Caburatan · Owner / Operations** (top right). Use a 1440px-wide browser
window, and have VS Code open on the repo for the code section. Talk naturally. The bullets
are prompts, not a script to read word for word.

---

### 0:00 – 0:30 · Intro
- "Hi, I'm Jayson. This is my prototype of the Apex Command Centre: one platform for Apex
  Shop, Rail, OTR and AI."
- "Everything runs in the browser with fictional data. Anything simulated is labelled
  *Simulated* on screen."
- "I'll show the dashboard, then the OTR-to-Shop workflow, my three improvements, and finally
  how the code is organised."

### 0:30 – 1:45 · Command Centre dashboard
- Point at the **four app launchers**. Each has a live status line (open jobs, units needing
  attention, active calls past SLA).
- **KPIs** row. Every tile is a link.
- **Needs your attention** *(improvement #2)*: "This isn't a static list. It's computed live
  from all three apps. OTR calls near or past their dispatch SLA, rail temperature
  excursions, low fuel, overdue shop arrivals, invoicing backlog, low stock. Ranked by
  severity, each with a one-click action."
- Incoming units, Rail health with sparklines, Recent activity across apps.
- Mention the shared shell: same sidebar, top bar and colours everywhere, with one accent
  colour per app. Click the **collapse** button at the top of the sidebar to shrink it to an
  icon rail for more working space, then expand it again. The footer is one continuous bar
  under both the sidebar and the content.
- "The interface uses shadcn/ui components on Radix primitives, themed to the dark Apex
  look, so menus, dialogs, toasts and loading skeletons behave the same in every app."

### 1:45 – 4:30 · Working workflow: OTR → Shop
1. Click **Apex OTR**. Show the breadcrumb "← Command Centre / Apex OTR" and the tabs.
   "This is how you always get back to the dashboard."
2. **Incident queue**: sorted by urgency. Show the search, status filter and priority filter.
   Point out that filters live in the URL, so a filtered view can be shared.
3. **New incident** → click **Create incident** empty. "Validation is field-level and
   accessible. Focus jumps to the first error." Then **Fill sample call** → create.
4. On the incident page, show the **progress stepper**, priority, the **SLA countdown** and
   the activity log.
5. Try **Transfer to Apex Shop**. It's disabled with a reason: "You can't send a unit to the
   shop before anyone is dispatched."
6. Choose a provider → **Dispatch provider** → **Mark provider en route** → **Mark on scene**.
   Add a note. "Only valid next steps are offered. That comes straight from a transition
   table in the domain layer."
7. **Transfer to Apex Shop** → read the confirmation → **Create work order**. The incident is
   now *Transferred to Shop* with a linked card.
8. **Open work order in Shop**: *Incoming*, complaint and priority carried over, and a card
   linking back to the incident. Click **Checked in**, then **In progress** *before*
   assigning anyone. An error toast explains that a technician is required. Assign a
   technician and bay, then **In progress** works.
9. Go back to the **Command Centre**: the unit is in Incoming units, the activity feed shows
   every step, and the OTR item dropped off *Needs your attention*.

### 4:30 – 5:45 · Other apps and improvements
- **Command palette** *(improvement #1)*: press Ctrl/⌘ K, type `RF-118`, and show the OTR
  incident and Shop work order for the same unit. Then type `AXR-4410` to find a rail unit.
  Arrow down, Enter. "A dispatcher on the phone can find any unit
  in two seconds without leaving the keyboard."
- **Role-based dashboard** *(improvement #3)*: switch to **Priya Shah · OTR Dispatcher**.
  The layout changes to a live roadside queue first. Click **Customize**, move a widget up,
  hide one, add one, Done. "Saved per role."
- **Apex Rail**: unit cards with setpoint band, fuel and battery. Click AXR-4410 and
  **Acknowledge** the excursion. Turn on **Live feed** *(simulated)*.
- **Apex AI**: ask "Give me a shift briefing" and "Status of RF-118". "To be clear, this is
  a rule-based simulation, not an LLM. It answers from the same live data and links straight
  to records. In production I'd back it with an LLM that has tool access to the same APIs."

### 5:45 – 7:30 · Code and design decisions (switch to VS Code)
- Folder structure: `domain` → `store` → `services` → `features`.
  "The domain folder is pure TypeScript with no React: state machines, validation, SLA, the
  conversion. That's what's unit tested and what I'd move to a backend."
- Open `src/domain/otr.ts` → `INCIDENT_TRANSITIONS` and `getDispatchSla(incident, now)`:
  "The clock is injected so the tests are deterministic."
- Open `src/domain/conversion.ts`: returns both updated records and never mutates.
  Then `src/store/operationsStore.ts` → `convertIncident`: "one `set()`, so the link is
  atomic."
- Open `src/services/operations.ts`: "Screens only use these hooks. To go to a real API I'd
  re-implement them with TanStack Query and the screens don't change."
- `src/app/apps.ts`: a single registry drives the sidebar, launchers, headers and palette.
- `src/components/ui/`: the lowercase files (`button`, `card`, `dialog`, `select`, `sonner`…)
  are shadcn/ui components generated by the shadcn CLI and restyled; the PascalCase ones
  (`Field`, `SelectMenu`, `Pagination`…) are mine. "Third-party code is disclosed in the README."
- Run `npm test` in a terminal: 62 tests, including a full UI test of the workflow.
- Mention the bug story briefly: a production-only crash from an effect implicitly
  returning a Promise. A real-browser smoke test found it. I fixed the effect and added a
  route error boundary.

### 7:30 – 8:00 · Wrap-up
- "Functional: the whole OTR-to-Shop workflow, rules, persistence, dashboard and search.
  Simulated: auth, telemetry, the AI and integrations. Details are in SUBMISSION.md."
- "Next steps for production: a backend with transactions, SSO and roles, real-time updates,
  and real integrations."
- "Thanks for watching. I'm happy to go deeper on any part."

---

**Recording tips:** use OBS or Loom at 1080p. Zoom the browser to 110% so text is readable.
Hide bookmarks and notifications. If you make a mistake, keep going; the brief values
explanation over polish.
