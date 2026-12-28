# Optional Pantry Scanner integration (development)

Target: upstream Yuvomi v2.100.0, commit `b9b14f3ebb5fb88fbbfc63aeb7ec23f7ba24f7f4`. This branch is an integration candidate, not an automatically supported upstream release.

The independently versioned extension and sidecar are in [iancedev/yuvomi-pantry-scanner](https://github.com/iancedev/yuvomi-pantry-scanner/tree/mvp). Build its module into `dist/pantry-scanner/` and install the built directory as `modules/pantry-scanner/` using the regular module loader.

The core patch affects only Pantry:

- The toolbar action requires an enabled matching extension and write access to both modules.
- One short-lived, same-tab handoff is consumed after native Pantry data is loaded. Fresh module and session permissions are checked before opening the dialog; the router and modal lifecycle prevent a late response from replacing another page or dialog.
- The native create dialog receives only validated name, quantity and unit suggestions. Original manual create, edit, category, location, expiry, notes, minimum and native validation remain intact.
- The existing Pantry POST is the only inventory writer. Optional remember runs separately on success, using server-confirmed name/unit/quantity. Failure cannot retry the native save.
- `public/utils/pantry-scanner/{barcode,contract,handoff}.ts` are type-annotated ports of the independent extension's shared JS protocol files; integration CI compares the actual program after erasing types and normalizing local import extensions. Update them together when changing the versioned contract. The adapter now imports the upstream modal folder API. The extension imports no private core paths.

The extension provides its own localized keys through the normal extension i18n system. No modification to the 27 core locale files, server API, schema, session, CSP or service worker is required.

## Verification

Run the normal upstream build and Pantry tests:

```sh
PUPPETEER_SKIP_DOWNLOAD=true npm ci
npm run build
npm run test:pantry-ux
npm run test:frontend-audit
```

The optional integration browser test uses the upstream test harness, a fresh synthetic demo database and the real native application. The sidecar HTTP transport is simulated, browser external requests are blocked, and the test child processes reject external HTTP(S) fetches. It is not a production deployment.

```sh
npm run build:browser-tests
MODULES_DIR=/absolute/path/to/modules \
PUPPETEER_EXECUTABLE_PATH=/path/to/chromium \
node test/pantry-scanner-browser.mjs
```

Set `MODULES_DIR` to the parent of the installed `pantry-scanner/` folder, not the module itself. Never point it or this test at production data. The test verifies unchanged manual defaults, real prefill, no writes on cancel, one real native POST, one separate association request with corrected values and one new batch in the local test database, plus unchanged manual create after module disablement.

Real sidecar authentication, TLS/reverse proxy, the container image, physical camera/mobile PWA and production-like data still need staging validation before release.
