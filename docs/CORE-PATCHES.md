# Core integration patch registry

Last audited: 2026-12-27. Scope: public Git source in the iancedev/yuvomi
fork, not private deployment configuration or chat history.

## Baselines

- Upstream: [ulsklyc/yuvomi](https://github.com/ulsklyc/yuvomi).
- Active audited integration branch: [integration/extensions-v2.103.0](https://github.com/iancedev/yuvomi/tree/integration/extensions-v2.103.0).
- Exact upstream base: [`da861f3c3c1fc8a3adba6786f0db5881d6951e99`](https://github.com/ulsklyc/yuvomi/commit/da861f3c3c1fc8a3adba6786f0db5881d6951e99).
- Exact core integration baseline: [`62f99349e19e5147c072b3a793c7f5f6dd1584e8`](https://github.com/iancedev/yuvomi/commit/62f99349e19e5147c072b3a793c7f5f6dd1584e8).
- [Audited full diff](https://github.com/iancedev/yuvomi/compare/da861f3c3c1fc8a3adba6786f0db5881d6951e99...62f99349e19e5147c072b3a793c7f5f6dd1584e8): 27 changed paths, including documentation and tests.
- Pantry Scanner original core commit: [`0d525c52d026b69fc5d561c223373dab3aff0246`](https://github.com/iancedev/yuvomi/commit/0d525c52d026b69fc5d561c223373dab3aff0246), based on upstream v2.100.0. Independent [scanner repository](https://github.com/iancedev/yuvomi-pantry-scanner).
- Historical combined ports: [v2.100.0](https://github.com/iancedev/yuvomi/tree/integration/extensions-v2.100.0) at `a523de116ec4`; [v2.102.0](https://github.com/iancedev/yuvomi/tree/integration/extensions-v2.102.0) at `15c3d0b6b144`; v2.103.0 port `7eedf0129ccb` and file-ending fix `62f99349e19e`.

The baseline is the source of the local patch, not necessarily the most
recent upstream commit in a tested candidate. Integration CI may merge new
upstream revisions into a disposable checkout. A candidate's provenance must
identify upstream, core patch, scanner, presence, merged revision and tree.
Never substitute a branch name or floating tag for a verified revision.

## Active local patches

The four entries below cover all 27 changed paths in the audited diff.
An entry may span more than one extension; preserve its generic behavior.
No entry is asserted to be accepted upstream unless an upstream commit/PR
is recorded.

### CORE-001 — Native Pantry Scanner handoff (active)

Purpose: optional barcode action in native Pantry; open the ordinary create
dialog using scanner suggestions, without a second inventory writer.
Introduced by `0d525c52d026`; ported in `7eedf0129ccb`.

Files (9):
- `public/pages/pantry/index.ts`
- `public/pages/pantry/dialogs/item.ts`
- `public/utils/pantry-scanner.js`
- `public/utils/pantry-scanner/barcode.js`
- `public/utils/pantry-scanner/contract.js`
- `public/utils/pantry-scanner/handoff.js`
- `test/pantry-scanner-browser.mjs`
- `test/pantry-scanner-local-only.mjs`
- `docs/PANTRY-SCANNER.md` (historical description targets v2.100.0; the
  file paths above reflect the subsequent Pantry refactor).

Contracts:
- Show scanner action only when the matching extension is enabled and
  write access permits both operations. Manual Pantry remains usable with
  the extension disabled.
- Consume a validated short-lived same-tab handoff; recheck authorization
  and abort stale modal or route work.
- Prefill name, quantity and unit only, retaining the native dialog,
  validation, category, location, expiration, notes and other fields.
- Native Pantry POST is the only inventory writer. Optional remember occurs
  separately after success with server-confirmed values; its failure must
  not retry inventory creation. Cancel does not create inventory.
- Shared barcode, contract and handoff files must match the selected
  scanner revision byte-for-byte; do not change one side in isolation.
- See historical scanner doc for the original design and test harness.
- Upstream disposition: no accepted upstream equivalent recorded.
- Regression gates: upstream Pantry UX, parked Pantry and frontend audit,
  scanner unit/build/browser checks, local-only test and native scanner
  browser test with synthetic state; staging must cover real sidecar,
  authentication and camera separately.

### CORE-002 — Extension navigation grouping and ordering (active)

Purpose: allow extensions to participate in built-in navigation sections
instead of always being appended to a separate group.
Introduced by `54a6c52286b5`; ported in `7eedf0129ccb`.

Files (6; two server files are shared with CORE-003):
- `public/settings/pages/modules-navigation/rows.ts`
- `public/shell/module-order.ts`
- `public/shell/router/nav-items.ts`
- `public/shell/router/state.ts`
- `server/services/modules.js` (shared)
- `server/openapi/schemas/modules.ts` (shared)

Contract: optional manifest `menu.section` accepts plan, household, people,
finance and customModules. Missing/invalid section falls back to the prior
custom group; native module sort/order and access checks must survive.
Use stable keys and user navigation preferences, not hardcoded positions.
- Upstream disposition: no accepted upstream equivalent recorded.
- Regression gates: module validation, sidebar/mobile order and settings
  navigation, disabled extensions, native permissions and frontend audit.

### CORE-003 — Generic extension quick-create (active)

Purpose: expose enabled extensions in native Overview New/FAB action list.
Introduced by `54a6c52286b5`; the v2.103.0 port retains upstream filtering
of disabled built-in modules.

Files (5; three overlap with CORE-002):
- `public/pages/dashboard/fab.ts`
- `public/utils/extension-widgets.ts`
- `public/shell/router/state.ts` (shared)
- `server/services/modules.js` (shared)
- `server/openapi/schemas/modules.ts` (shared)

Contract: validated optional `menu.quickCreate` label, localized key and
icon; include only enabled, visible extensions with the matching
`/m/<id>` route and write access; navigate with `?new=1`. Existing built-in
actions retain their upstream filtering; disabled or read-only modules
must not gain write entry points.
- Upstream disposition: no accepted upstream equivalent recorded.
- Regression gates: dashboard clarity, dashboard permissions, modules and
  a native combined-extension browser smoke test.

### CORE-004 — URL-scoped local calendar (active)

Purpose: open a single local calendar from an extension without permanently
changing the global calendar preferences or implementing a second calendar.
Introduced by `54a6c52286b5` and fixed in `a523de116ec4`; ported through
v2.102.0 CSS layers and v2.103.0.

Files (10):
- `public/pages/calendar/day-items.ts`
- `public/pages/calendar/filters-model.ts`
- `public/pages/calendar/filters-sheet.ts`
- `public/pages/calendar/index.ts`
- `public/pages/calendar/overlays.ts`
- `public/pages/calendar/search.ts`
- `public/pages/calendar/sidebar.ts`
- `public/pages/calendar/state.ts`
- `public/pages/calendar/toolbar.ts`
- `public/styles/calendar/page.css`

Contract: `/calendar?local_calendar=<positive-local-id>` is view-scoped.
Focus filters event sources and search, suppresses unrelated overlays and
items, exposes a way back to ordinary Calendar and does not persist the
focus as a user's default filter. Preserve native sidebar/date navigation,
permission checks and normal unscoped views. The added CSS is only for the
focused source banner, not a calendar redesign.
- Upstream disposition: no accepted upstream equivalent recorded.
- Regression gates: calendar, local calendars, defaults, people and
  occurrence overrides; combined browser smoke with ordinary/focused views.

## Boundary: features that live in the independent extension, not core

Household Presence's own absence declaration model, slot selection,
overlap validation, notes, calendar event interpretation, presence view
and family/presence summary are extension concerns. They are not additional
core patches in the above diff. Review the selected extension revision for
their exact implementation and its tests. The core quick-create and
navigation metadata are generic, not presence-only APIs.

Pantry Scanner's own catalog, scanner UI, external lookup, sidecar transport
and persistence are also independent concerns; verify the selected scanner
repository rather than infer behavior from the core patch.

## Pending / not implemented in the audited core

- Apply an appropriate overview calendar-selection mechanism to At a
  Glance (including both upcoming and family event inputs) so selected
  excluded calendars do not occupy limited overview slots. Prefer a
  generic upstream-compatible change; do not hide rows with CSS or change
  stored events or normal calendar behavior. Design and test before porting.
- Calendar header spacing: no additional local CSS change is registered.
  Investigate upstream before considering a local workaround.

## Maintenance and release rules

- Every change to core gets a patch ID or a documented update to an existing
  ID. Record why a module-only solution was insufficient, commits, files,
  affected interfaces, upstream issue/PR if applicable, behavioral tests,
  and how to revert or retire the change. Update this register in the same
  work item, reviewing concurrent changes first.
- Keep the branch refs pinned in integration CI and the selected module
  revisions explicit. Compare the newly merged tree with upstream and the
  previous audited patch inventory: missing or unexpected local changes
  require review, even if the merge was clean. Preserve shared contracts.
- If upstream implements an equivalent feature, verify behavioral parity
  and remove the local patch explicitly; record the upstream commit and
  retirement. Do not retain duplicate implementations.
- For conflict resolution: inspect upstream changes, preserve both
  extensions and newer native semantics, update the exact integration
  baseline only after both suites pass. Never assume a clean merge is
  sufficient. Separate publication from deployment; only publish a
  verified candidate, and do not deploy production without approval.
- A docs-only registry commit is not a tested core change. This registry is
  an index and set of working rules; Git diffs/commit hashes and candidate
  provenance remain authoritative. It does not yet automatically enforce
  patch coverage in CI.

## Audit commands

From a local clone, after fetching the relevant public refs:
```sh
git diff --stat da861f3c3c1fc8a3adba6786f0db5881d6951e99 62f99349e19e5147c072b3a793c7f5f6dd1584e8
git diff --name-status da861f3c3c1fc8a3adba6786f0db5881d6951e99 62f99349e19e5147c072b3a793c7f5f6dd1584e8
git log --oneline da861f3c3c1fc8a3adba6786f0db5881d6951e99..62f99349e19e5147c072b3a793c7f5f6dd1584e8
```

For future baselines, substitute the actual reviewed base and local patch
revision, then regenerate the file inventory. Private infrastructure,
deployment credentials, operational screenshots, actual household data
and other non-public material must not be recorded here.
