# Implementation ledger — 2026-11-10

## Scope (unchanged)
Eight new themes; four legacy themes retained; 104 presets; 41 sections; 24 nested components; 520 viewport cases plus editor and interaction reviews. Fictional commerce previews only. Google owner restriction unchanged. No site publishing.

## Baseline evidence
- No Git repository is present. Source recovery archive: ../outputs/baseline-2026-11-10/source-before-upgrade.zip. Build dependencies identified by package-lock.json.
- Convex snapshot downloaded from fortunate-gopher-373 to ../outputs/baseline-2026-11-10/convex-backup.zip, timestamp 1794332413792663312. Contains sensitive account data: do not include this backup in distributable source exports.
- convex/workspace.ts:31 validates 400000 bytes; :43-45 enforces 1–50 pages; :147 compares revision; :153 atomically patches project/revision; :159 stores checkpoints; :172 retains 30 checkpoints.
- convex/schema.ts:21 stores inline draft; :25 stores optional published string; :42 stores inline version.
- convex/workspace.ts:13-24 authenticates and checks pinned workspace owner before private reads/writes. Public query :231-245 returns only name, description, published pages.
- convex/auth.ts:7-24 configures Google alone. ownerAccess.ts checks allowed email, verified Google identity, pinned subject and owner; auth.config.ts validates issuer/audience. Live environment email value has NOT yet been reverified this run.
- convex/http.ts registers only authentication routes; no public draft storage endpoint.
- src/Editor.tsx:533 uses prompt/blank-page creation; :537 enforces 50 pages for Add; duplicate-page handler lacked equivalent guard. :294 saves through a serial promise chain; :976 checkpoints before restore.
- src/project.ts strips executable content. src/export.ts sanitizes public/export HTML.
- Browser baseline: one website named test, unpublished. Opening its editor on deployed development app reproduced console error Event at 2026-11-10T17:39:41.636Z. Source/cause unresolved; no suppression introduced.
- Baseline npm test: 4 files, 20 passing tests. No browser edits or publishing performed.

## Phase status
0: inspected and backed up; startup cause and live environment verification outstanding. Recovery archive exists; restore has not been rehearsed against a separate deployment.
1: no new stock assets admitted; no new theme counted complete. Evidence and distribution-rights tooling started.
2: local editor foundations in progress. Snapshot migration not activated.
3–5: pending. 0/8 new themes complete; 0/520 visual cases complete.

## Required continuation
Do not interpret catalog metadata, generated case IDs or passing unit tests as visual/theme completion. Complete rights review before admitting photographs. Implement snapshot protocol with failure injection and access tests before activating migration. Keep user website content unchanged. Resolve or precisely isolate startup Event. All eight themes and all review gates remain required.

## Implementation update — development backend verified
- Live OWNER_GOOGLE_EMAIL verified as thebestofgaming2008@gmail.com. Browser's existing Google session remained able to open the original editor after the backend changes.
- Added immutable snapshot draft APIs, atomic reference/revision commit, request-ID/digest retry validation, private authenticated reads, snapshot history, and cleanup after authorized site deletion. Deployed schema/functions to fortunate-gopher-373; no customer site was migrated or published.
- Added authSessions existence and owner matching to every private workspace entry point, including snapshot actions through their internal authorized reads. Revoked-session and forged-session tests pass. JWT issuer/expiry remain platform-validated; browser OAuth initiation was not rerun.
- Real development smoke test used an isolated temporary site and CLI identity simulation. Exact save/read, repeated-request idempotency, unauthenticated denial, private/public separation passed. Temporary site removed, existing sites hash unchanged. See snapshot-smoke.json. Snapshot rows returned to zero after cleanup.
- Frontend source now loads migrated drafts through authenticated actions and queues snapshot saves with retry reconciliation. Source is NOT deployed to Cloudflare. Existing deployed frontend still uses compatible inline saves.
- Added page-type/template dialog (existing four theme templates plus guided blanks), semantic section outline, move/duplicate/hide/remove, 41 section definitions and 24 component definitions, section previews and insertion position, compatible component insertion, five inspector groups, page duplication limit guard, and undo/redo disabled states.
- Added shared publish/export readiness checks. Backend now rejects unresolved theme/media/link/commerce markers without replacing the published version.
- Added fictional commerce model with exact minor-unit cart arithmetic, option validation, search/filter/sort and isolated session restoration. This model is NOT yet wired to storefront UI or new themes.
- Local isolated browser test verified section preview/insertion, moving a section up, local serialization/reload, page-template preview and adding a second page. Screenshot: ../../outputs/baseline-2026-11-10/page-composer-desktop.jpg. This is NOT any of the 520 new-theme visual cases.

## Remaining work / release blockers (scope not reduced)
- Eight new storefront themes and their 104 presets are NOT implemented; zero themes count complete. All 520 page cases and 28 pair comparisons remain unreviewed in visual-matrix.json.
- No stock photos admitted yet. StockSnap CC0 candidates found, but individual visual/property/trademark checks and asset selection are incomplete. Its license endpoint returned HTTP403; FAQ and photo pages described CC0. Do not label any candidate cleared based on that alone. Pexels template use is documented, but reusable builder/export permissions need asset-specific evidence.
- Catalog definitions are not yet release-complete: real thumbnails, contextual previews/insertion for every nested component, actual tabs, connected preview product controls, media replacement workflow, drag section ordering, all responsive inspector behavior, rich-text safeguards, and breakpoint/keyboard QA remain.
- Snapshot foundation still needs full crash/fault injection, durable cleanup of blobs orphaned by action termination before commit, checkpoint pagination/retention policy, and larger published-snapshot storage. Current publication payload cap remains 400000 bytes. Do not activate the new frontend in Cloudflare until these gates pass.
- Startup Event reproduced on deployed editor; absent in isolated local harness. Cause unresolved, not suppressed.
- Font selection, exact distribution-rights manifest, bundled dependency notices, complete evidence register, all theme art direction and 520 screenshot reviews remain required.
- Keep recovery backups private. Rollback after migration requires the new snapshot reader; do not redeploy an old reader against migrated projects. Existing inline project retained as pre-migration recovery content, not an alternative active draft.

Latest verification: npm run lint passed; npm test passed 80 tests in 8 files; production build passed with the existing large-editor-chunk warning. A final export-sanitization test and rebuild followed the hidden-content CSS change. No complete new-theme visual QA is claimed.

Preview controller update: SitePreview now accepts an optional fictional catalog and isolated preview scope. The trusted DOM controller supports valid variant selection, add/update/remove cart, exact subtotal/count, search/filter/sort/reset, empty results, disabled checkout and live status messages. Two DOM integration tests pass. No new-theme catalog is supplied yet, so this does not complete any storefront journey or visual case.
Final check count for this pass: 82 tests across 9 files passed; lint, typecheck and production build passed. The release-evidence helper was additionally retested after making missing permission/check keys fail closed. New theme completion remains 0/8 and required visual page cases remain 0/520. The existing large editor bundle warning remains.
