# Core integration patch registry

Last audited: 2026-12-30. Scope: public Git source in the iancedev/yuvomi
fork, not private deployment configuration or chat history.

## Baselines

- **CORE-006 candidate, CI pending:** `ac8537eec0b472396e074bfa2c4a650372feea06` on the existing integration branch, on the same audited upstream `bfb2b1c6bc134e51504c9a00fc182943c26fae4a`. [Candidate diff](https://github.com/iancedev/yuvomi/compare/4a68b168228e6a41900bb80c567a91bd5b8283e0...ac8537eec0b472396e074bfa2c4a650372feea06): 55 new local paths, 91 total versus upstream. [Compatibility workflow pin and gates](https://github.com/iancedev/yuvomi-household-presence/commit/200d82af9673631a51f8fd2b8a9231325a5570c6). Scanner and Presence pins unchanged. Not yet a verified candidate or a production release.

- Current integration port (CI passed): `4a68b168228e6a41900bb80c567a91bd5b8283e0`, upstream `bfb2b1c6bc134e51504c9a00fc182943c26fae4a` (2.104.0), on the existing integration branch. [Audited diff](https://github.com/iancedev/yuvomi/compare/bfb2b1c6bc134e51504c9a00fc182943c26fae4a...4a68b168228e6a41900bb80c567a91bd5b8283e0): exactly the same 36 local paths. All 39 upstream commits since the prior base retained; five overlapping paths (calendar sidebar, state, toolbar, dashboard schema and route) merged cleanly and reviewed. [Combined CI](https://github.com/iancedev/yuvomi-household-presence/actions/runs/52642307844) passed all gates, including the expanded OAuth/MCP/security and mobile suite, native coexistence smoke, and packaging. [Publication](https://github.com/iancedev/yuvomi-household-presence/actions/runs/52643656837) passed; immutable post-release main candidate `ghcr.io/iancedev/yuvomi-household-presence@sha256:9a9d8d57f05f325cb91ab1149acc9a19f183fad96986ad4858ae005adc5bb0ca`. Staging and operator approval remain required before production.
- Separately, upstream release 2.104.0 at `37b00452f51a1b501532c9cfac5f70abe2967ea6` passed [combined CI](https://github.com/iancedev/yuvomi-household-presence/actions/runs/52505558067) and [publication](https://github.com/iancedev/yuvomi-household-presence/actions/runs/52506847119). Published candidate `ghcr.io/iancedev/yuvomi-household-presence@sha256:2e8c70c407e19c50ae6858a5468a0b8813c7779614ba699bc58c4c8e28dad201`; not proof of deployment. Prefer tagged upstream releases for production unless a specific later fix is approved.
- Upstream: [ulsklyc/yuvomi](https://github.com/ulsklyc/yuvomi).
- Previous integration port (CI passed): [integration/extensions-v2.103.0-glance](https://github.com/iancedev/yuvomi/tree/integration/extensions-v2.103.0-glance), `8044752bb21a261a3961cceb8d2b785451f555cf`. The prior CI-passed integration commit is `65dfe1b7d871cb200e4fd2537fcc0b40e6872ab3` (immutable commit, not a floating branch).
- Previous tested integration baseline: [integration/extensions-v2.103.0](https://github.com/iancedev/yuvomi/tree/integration/extensions-v2.103.0), `62f99349e19e5147c072b3a793c7f5f6dd1584e8`.
- Previous CI-passed upstream base: [`f3596700a4fc59ca1f3654f6aa0ab588ca768ff8`](https://github.com/ulsklyc/yuvomi/commit/f3596700a4fc59ca1f3654f6aa0ab588ca768ff8).
- Previous CI-passed core integration baseline: [`8044752bb21a261a3961cceb8d2b785451f555cf`](https://github.com/iancedev/yuvomi/commit/8044752bb21a261a3961cceb8d2b785451f555cf).
- [Previous audited full diff](https://github.com/iancedev/yuvomi/compare/f3596700a4fc59ca1f3654f6aa0ab588ca768ff8...8044752bb21a261a3961cceb8d2b785451f555cf): 36 changed paths, including documentation and tests. All original patch behaviors are preserved (four scanner JavaScript modules were ported to TypeScript); one AGENTS.md pointer and eight paths for CORE-005 were added.
- Upstream port commit: `03e4c5e34e356c503158b2106b59f8bc3a72f0e5` (22 new upstream commits since the previous base; five overlapping files merged and reviewed). Subsequent port `65dfe1b7d871cb200e4fd2537fcc0b40e6872ab3`: 77 upstream commits since the previous base, 16 overlapping patch files, three resolved conflicts; all 36 local changed paths retained. Preserves upstream birthday person filtering, calendar search reset and custom-module access filtering together with URL-only calendar focus and extension navigation grouping. [Combined CI](https://github.com/iancedev/yuvomi-household-presence/actions/runs/52350910577) passed all extension, native browser, regression and packaging gates. Failed pre-port compatibility run [52349973039](https://github.com/iancedev/yuvomi-household-presence/actions/runs/52349973039) correctly blocked publication. Port `8044752bb21a261a3961cceb8d2b785451f555cf` (2026-12-29): 54 upstream commits since the prior audited base, five overlapping files (calendar state, Pantry dialog, dashboard schema, calendar slices and Today tests). All merged cleanly and reviewed against upstream; identical set of 36 local patch paths. Preserves new calendar event metadata, native Pantry location icon, anniversary and meal schema changes, indexed birthday search and overlapping meal tests. [Combined CI](https://github.com/iancedev/yuvomi-household-presence/actions/runs/52445421045) passed all extension, native browser, regression and packaging gates.
- Pantry Scanner original core commit: [`0d525c52d026b69fc5d561c223373dab3aff0246`](https://github.com/iancedev/yuvomi/commit/0d525c52d026b69fc5d561c223373dab3aff0246), based on upstream v2.100.0. Independent [scanner repository](https://github.com/iancedev/yuvomi-pantry-scanner).
- Historical combined ports: [v2.100.0](https://github.com/iancedev/yuvomi/tree/integration/extensions-v2.100.0) at `a523de116ec4`; [v2.102.0](https://github.com/iancedev/yuvomi/tree/integration/extensions-v2.102.0) at `15c3d0b6b144`; v2.103.0 port `7eedf0129ccb` and file-ending fix `62f99349e19e`.

The baseline is the source of the local patch, not necessarily the most
recent upstream commit in a tested candidate. Integration CI may merge new
upstream revisions into a disposable checkout. A candidate's provenance must
identify upstream, core patch, scanner, presence, merged revision and tree.
Never substitute a branch name or floating tag for a verified revision.

## Active local patches

CORE-001–005 cover 35 changed paths in the last CI-passed audit; the remaining path is the root `AGENTS.md` registry pointer. CORE-006 adds 55 paths to the pending candidate (91 total against upstream).
An entry may span more than one extension; preserve its generic behavior.
No entry is asserted to be accepted upstream unless an upstream commit/PR
is recorded.

### CORE-001 — Native Pantry Scanner handoff (active)

Purpose: optional barcode action in native Pantry; open the ordinary create
dialog using scanner suggestions, without a second inventory writer.
Introduced by `0d525c52d026`; ported in `7eedf0129ccb` and `29824f30171c717177cc5d98e61fd36270612fff`. The 2026-12-28 port also replaces the removed `/components/modal.js` import with `/components/modal/index.ts` (upstream 51a5a6c9d221) and uses typed frontend sources (upstream 894b3cac1784). The first candidate failed the build on the removed import and was not published. The typed protocol has locally verified executable parity; combined CI rerun passed the build, native coexistence smoke, Pantry UX, parked Pantry, frontend audit and static-copy-list.

Files (9):
- `public/pages/pantry/index.ts`
- `public/pages/pantry/dialogs/item.ts`
- `public/utils/pantry-scanner.ts`
- `public/utils/pantry-scanner/barcode.ts`
- `public/utils/pantry-scanner/contract.ts`
- `public/utils/pantry-scanner/handoff.ts`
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
- Shared barcode, contract and handoff must match the selected scanner
  revision's executable code. Prior core copies were byte-identical JS;
  upstream 894b3cac1784 requires typed frontend modules, so the current
  core copies are TypeScript. CI erases types and normalizes only local
  import extensions before asserting exact program equality. Do not
  change one side in isolation.
- See historical scanner doc for the original design and test harness.
- Upstream disposition: no accepted upstream equivalent recorded.
- Regression gates: upstream Pantry UX, parked Pantry, frontend audit and static-copy-list,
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

### CORE-005 — Calendar selection in At a Glance (CI passed; staging validation pending)

Purpose: prevent deselected calendars from occupying the native overview's
limited event rows or its timeline, while preserving the original Family
widget's unfiltered member data. Generic; does not identify a calendar by
name or require a specific extension. Commits `d379a8bafae7ab6a89ccfc58aa7009d5833eb5c2` and `68eddfdee8c378fac0b6c1db513d49c4fafbd67f`.

Files (8):
- `server/services/calendar-slices.ts`
- `server/routes/dashboard.js`
- `server/openapi/schemas/dashboard.ts`
- `public/pages/dashboard/state.ts`
- `public/pages/dashboard/events.ts`
- `public/pages/dashboard/today/timeline.ts`
- `test/test-dashboard-calendar-selection.js`
- `test/test-dashboard-today.js`

Contracts:
- Reuse the native dashboard Calendar widget's persisted calendar
  multi-selection and validated `events_calendar` keys. With no valid
  selection, the server and Today behavior remain as before; no extra
  member read is performed.
- With a selection, the server adds an optional `glanceEvents` member feed.
  Apply the existing calendar source predicate before each member's
  event limit; keep `familyEvents` unfiltered and retain existing
  authorization and birthday behavior. The shared wall keeps its original
  allowlist (only the already-filtered upcoming event list, no member feed);
  do not run the additional member read for household-audience requests.
  No storage schema
  change or event mutation.
- Today combines filtered upcoming events and the selected member feed
  (even if empty); never falls back to unfiltered Family in selected mode.
  Localize birthday titles in both feeds, deduplicate as before. Calendar
  module views and independent extension reads are unchanged.
- Configuration: use the native Calendar widget options to select included
  calendars (e.g. all ordinary calendars, omit the presence calendar);
  hide the Calendar widget again if desired. Options still apply even
  when hidden. The selection is a whitelist, not an automatic exclusion
  of future calendars. The native cockpit deliberately suppresses its
  timeline while the Calendar widget is visible and when there are no
  timed entries. This is native behavior, not a calendar-filter failure.
- Regression gates: dashboard calendar selection (API, filtered member cap,
  unfiltered Family, original wall allowlist and filtered wall upcoming events), dashboard today (desktop, mobile, empty
  selected pool/fallback), calendar slices, dashboard permissions and
  combined extension smoke suites. Run 52201006223 passed the build and
  coexistence smoke; the wall assertion exposed that the shared wall intentionally
  omits the member feed. The follow-up preserves that boundary and avoids an
  unused read. Final combined CI [52201867963](https://github.com/iancedev/yuvomi-household-presence/actions/runs/52201867963) passed, including packaging, and independent presence CI [52201867965](https://github.com/iancedev/yuvomi-household-presence/actions/runs/52201867965) passed. Staging validation remains pending; publication workflow [52202797100](https://github.com/iancedev/yuvomi-household-presence/actions/runs/52202797100) passed. Published immutable candidate: `ghcr.io/iancedev/yuvomi-household-presence@sha256:e4b34b3eef3bfb8926f241a182e71c94984d2daf567b0c2193fb5ff0e114d3e5` (run-specific tag `candidate-52201867963`, not latest).
- Rollback: revert the CORE-005 follow-up (`68eddfdee8c378fac0b6c1db513d49c4fafbd67f`) and feature commit (`d379a8bafae7ab6a89ccfc58aa7009d5833eb5c2`) and retain the upstream and scanner ports;
  retain prior validated candidate until a new one passes. No data migration.
- Upstream disposition: generic fix proposed locally; no upstream PR or
  acceptance recorded.

### CORE-006 — Personal task and calendar assignment/update Web Push (candidate, verification pending)

Introduced by `344b4cd5095da6b8770fdcd44dfcf79bff94ba09`; extended to calendar and meaningful updates by `e51725bc6306c94b7d01e877112448c31b4362e3`; corrected strict test typings and occurrence timezone parameter by `d94a8282de6ec328cc19b61f1d78be44e9debebc`; preserve the pre-existing calendar test helper signature by `ac8537eec0b472396e074bfa2c4a650372feea06`. The native task and event CRUD transactions are the authoritative assignment writers; a module-only solution cannot observe all of them safely. No database migration or new dependency.

Files (55):
- `server/services/assignment-notices.js`, `server/services/notifications.js`
- `server/routes/tasks/crud.ts`, `server/routes/calendar/crud/events.ts`, `server/routes/calendar/crud/occurrences.ts`
- `server/settings/registry.ts`, `public/settings/pages/notifications.ts`
- All 28 `public/locales/*.json` files (three translated strings).
- `test/test-tasks-routes.js`, `test/test-calendar-routes.js`, `test/test-preferences-routes.js`, `test/test-settings-registry.js`, `test/preferences-answers-expected.js`, `test/settings-registry-expected.json`.
- Seven HTML and seven computed-style notification sheet golden fixtures under `test/fixtures/page-{golden,computed-style}/settings-personal-notifications/`.

Contracts:
- Opt-in independently per member for Tasks and Calendar via native personal preferences `task_assignment_notifications` and `calendar_assignment_notifications` (both default false, stored in `sync_config` under the normal personal keys). Individual devices still require native Web Push permission/subscription.
- For manual native create and edit, notify only newly added assignees or those who remain assigned when substantive fields change; never the actor, removed assignees, or an unchanged/cosmetic save. New assignment takes precedence over an edit notice. Task changes: title, description, start/due date and time, priority, recurrence rule, visibility. Event changes: title, description, start/end, all-day, location, recurrence rule, visibility. Include single occurrence and following-series edit routes; no automatic inbound sync fanout, task completion, deletion or reminder changes.
- After commit/response, best effort; check current assignment, native row visibility (including task parent / event subscription), active household membership, module enablement and receive permission. Use only native Web Push (no household or personal external channels). No element title, notes, location or time in the lock-screen text; native deep link opens the element. Do not retry the write because delivery failed. Existing reminder delivery is untouched, including default behavior of the shared personal notice sender.
- Presence declarations are self-assigned and do not produce these notices when registered or edited by their own author.
- Local isolated mocked delivery/selection checks and syntax checks passed. [First combined CI attempt](https://github.com/iancedev/yuvomi-household-presence/actions/runs/52783712201) passed native coexistence smoke but stopped at the newly added strict type gate; the new type diagnostics were addressed and the new type gate scoped around four pre-existing integration-only test files with legacy typing debt. Those four are still executed by the existing runtime regression gates; no upstream type baseline was changed. [Second CI attempt](https://github.com/iancedev/yuvomi-household-presence/actions/runs/52784988795) also passed the build and coexistence smoke; its only remaining typecheck regression was in the shared calendar test helper signature, restored for the [third run](https://github.com/iancedev/yuvomi-household-presence/actions/runs/52813788102). Third combined CI attempt passed the build, native coexistence smoke, strict typecheck, task and calendar assignment/update regression, preferences and notification delivery tests, localization and all seven notification HTML golden states. It stopped at all seven computed-style goldens: the runner's system Chrome serialized specific existing `justify-content: flex-end` declarations as `flow-end`. The [workflow correction](https://github.com/iancedev/yuvomi-household-presence/commit/b6916f4b69677df70dc96324aaad8acbd9021b86) uses the Chrome version locked by upstream Puppeteer and fails if that executable is missing, following upstream CI rather than changing snapshots or skipping any test. [Fourth combined CI run](https://github.com/iancedev/yuvomi-household-presence/actions/runs/52816522654) passed the same functional suites, typecheck, build and native coexistence smoke; the independent Presence run passed. The combined run stopped after localization, before the golden command, because the resolved Chrome executable failed the executable-path preflight. There is no new golden result. The [CI-only correction](https://github.com/iancedev/yuvomi-household-presence/commit/4ae16689aa4631eeec7365d432d89b77171c1c13) awaits Puppeteer's executable-path resolution, explicitly installs the lockfile-selected Chrome via the local CLI if needed, verifies its executable and version before longer suites, and separates the visual test step from functional regressions. [Fifth combined CI run](https://github.com/iancedev/yuvomi-household-presence/actions/runs/52818100295) is pending; core and extension pins and golden expectations remain unchanged. The installation log also reports one high-severity npm audit finding in the dependency tree; confirm its advisory and runtime scope before any release, without unconstrained dependency upgrades. Native route, preference registry, reward notices, push, localization, notification sheet golden fixtures and both extension regressions are mandatory CI gates; candidate status remains pending until actual CI and staged devices pass.
- Upstream disposition: no native equivalent was found in the audited assignment CRUD routes; check task and event write paths, personal settings and native Web Push on every upstream review. Retire only once native behavioral/security parity is tested; if upstream partly implements this feature, remove the overlapping behavior, not the remaining controls. The locale edits may cause conservative path-overlap blocks during upstream updates; review key-level merge and semantic parity rather than blindly cherry-picking. Revert CORE-006 as a unit (both commits in reverse order) if necessary; existing preference rows are harmless when not consumed.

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
  retirement. Do not retain duplicate implementations. Verify the native
  implementation on a pristine upstream checkout, including permissions,
  data compatibility, the module contracts and regressions before retiring
  an adapter. Record partial equivalence and retain only the missing behavior.
- The [combined compatibility workflow](https://github.com/iancedev/yuvomi-household-presence/blob/main/.github/workflows/upstream-compatibility.yml)
  now fails closed BEFORE merging if upstream changes any locally patched
  path (including clean merges), or if its merge base differs from the
  audited upstream SHA. It lists changed-path overlap and recent upstream
  commits in its run summary. After a non-overlapping merge, it compares
  the resulting local path inventory against the pre-merge patch inventory;
  unexpected added or missing paths block publication. Advance the audited
  upstream SHA, core pin and provenance together after manual review. This
  is a conservative file-level guard, not a proof of semantic equivalence.
  New upstream functionality may land in previously untouched files; inspect
  changelog, PRs and existing patch contracts before every promotion even
  when the automated guard is green.
- For conflict resolution: inspect upstream changes, preserve both
  extensions and newer native semantics, update the exact integration
  baseline only after both suites pass. Never assume a clean merge is
  sufficient. Separate publication from deployment; only publish a
  verified candidate, and do not deploy production without approval.
- Production backups are a mandatory release gate for every update, including module-only updates. Before changing anything, resolve the live Compose configuration, image digests and mounts. Quiesce all writers; create authenticated/private, timestamped archives of persistent database, documents, backups, modules and scanner data; retain configuration and required encryption/session secrets privately, with access restricted to the operator. Verify archive integrity and hashes, record versions and the previous images, and verify a recovery procedure that restores data and code together. Prefer an isolated restore rehearsal before migrations. Do not copy staging data into production or change permissions/expose secrets. Do not deploy if a backup fails, and do not assume earlier permission to discard test data applies to live state. Keep at least the last known-good pre-update backup and an independent protected copy; do not prune automatically.
- A docs-only registry commit is not a tested core change. This registry is
  an index and set of working rules; Git diffs/commit hashes and candidate
  provenance remain authoritative. CI enforces the audited path inventory, not semantic feature parity.

## Upstream feature absorption watch

Review each active patch ID above when an upstream release or main update
arrives; link relevant upstream issues/PRs even before an equivalent ships.
A mere keyword match or issue closure does not establish feature parity.
As of 2026-12-30, no equivalent to retire has been demonstrated.

- Household Presence: [Family status #1591](https://github.com/ulsklyc/yuvomi/issues/1591)
  is related but does not establish scheduled lunch/dinner/overnight absence
  and exception-only calendar behavior.
- Pantry Scanner: [household product stock model #1448](https://github.com/ulsklyc/yuvomi/issues/1448)
  is related to the data model; it does not demonstrate barcode scanning,
  catalog/lookup or native Pantry handoff parity.
- CORE-002/003: watch module SDK, manifest, native navigation and quick-create
  changes; retire hooks independently if upstream implements them.
- CORE-004/005: watch native calendar deep links/source selection and dashboard
  feed filters; verify URL-only scoping and ordinary timeline behavior.
- CORE-006: watch upstream task and calendar assignment/update notifications, their per-user opt-ins, recurrence writes and native delivery permissions. Verify parity before removing the local patch or advancing the compatibility pin.

- **Prospective, not an active patch:** personal CalDAV connection ownership and default event visibility are tracked upstream in [#1761](https://github.com/ulsklyc/yuvomi/issues/1761). The maintainer's scope update plans read-only personal connections, private/busy-only/shared views, SSRF safeguards and explicit feed handling (target June 2027). Existing household connections must remain shared unless deliberately opted into personal ownership; do not infer ownership from default assignees or the importer’s current first-user fallback. Any local implementation must be a separate patch with privacy tests for members/admins, every event read surface, sync and migration, plus explicit upstream retirement criteria. No implementation or production schema change has been approved here.

## Audit commands

From a local clone, after fetching the relevant public refs:
```sh
git diff --stat bfb2b1c6bc134e51504c9a00fc182943c26fae4a 4a68b168228e6a41900bb80c567a91bd5b8283e0
git diff --name-status bfb2b1c6bc134e51504c9a00fc182943c26fae4a 4a68b168228e6a41900bb80c567a91bd5b8283e0
git log --oneline bfb2b1c6bc134e51504c9a00fc182943c26fae4a..4a68b168228e6a41900bb80c567a91bd5b8283e0
```

For future baselines, substitute the actual reviewed base and local patch
revision, then regenerate the file inventory. Private infrastructure,
deployment credentials, operational screenshots, actual household data
and other non-public material must not be recorded here.
