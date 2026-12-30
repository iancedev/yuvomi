# Local integration instructions (iancedev/yuvomi)

This is the documentation entry point for agents working on the fork and its
extensions. The authoritative, maintained copy is on the
[`integration/registry` branch](https://github.com/iancedev/yuvomi/tree/integration/registry).

Before modifying any core or extension code:

1. Read [docs/CORE-PATCHES.md](docs/CORE-PATCHES.md) from that branch, even if
   your checkout is on a different integration branch. Read the relevant
   extension's own documentation and upstream's current contribution rules.
2. Identify the exact upstream base, the combined fork commit and the
   extension revisions currently selected by the integration CI. Inspect
   actual diffs and tests; do not infer them from a chat or a version label.
3. Prefer independent modules. When a core change is unavoidable, preserve
   every existing patch and the native application behavior. Do not fork
   another competing core branch for one extension.
4. Keep Pantry Scanner and Household Presence interoperable. When either
   extension changes a shared core contract, verify both integrations.
5. Update the registry for each added, changed, ported or removed core
   patch. Record the rationale, affected files, tests, upstream reference,
   exact revision, and disposition. Reconcile the registry with the actual
   Git diff. If another agent changed the registry, read its latest version
   and resolve the overlap before writing.
6. Build and test a candidate against upstream in an isolated checkout.
   Conflicts or failing checks must block publication; investigate, do not
   silently drop patches or bypass tests. Production changes require explicit
   operator approval. Do not treat publication as deployment.
7. Never commit private infrastructure handoffs, addresses, credentials,
   host paths, live data, or other sensitive operational details to this
   public fork. Keep them in an authorized private location.
8. For module updates, inspect the actual container's persistent module
   mount; never assume a host path. Verify the bundled checksum and the
   installed manifest version, back up the previous module and configuration,
   and leave sibling modules untouched.
9. Keep production and staging independently configured, with separate
   container projects, persistent data, module mounts, secrets and ports.
   Staging may be stopped between tests; do not remove its volumes. A new
   upstream candidate must not replace the operator's approved production
   digest automatically. Before promotion, back up persistent state and
   verify a rollback plan, especially when upstream includes migrations.
10. Every production update requires a verified pre-update backup of all live
    persistent state (database, documents, modules, scanner catalog and other
    persistent mounts), configuration, and necessary secrets, with writers
    quiesced and access restricted. Keep a protected independent copy and
    a matching old image/configuration. Check archive hashes and recovery
    before promotion; restore data and code together after an incompatible
    migration. Never reuse a test-data deletion waiver for production.

The registry branch is documentation-only, **not a deployable integration
branch**. Do not advance a compatibility workflow's pinned core revision
just because this branch was updated. For work in another repository or a
different branch, explicitly fetch this file and the registry before editing.
