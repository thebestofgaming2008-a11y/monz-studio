# Storefront upgrade implementation evidence

Build date: 2026-11-11. Development only; no customer site was published.

## Recovery gate

- Source backup: `outputs/restore-2026-11-11-060159/source-before-implementation.zip`.
- Convex development backup: `outputs/restore-2026-11-11-060159/convex-development-before-implementation.zip`.
- Source restore rehearsal: clean install, 82 baseline tests, and production build passed in `source-restore-rehearsal`.
- Convex restore rehearsal: imported 68 documents into isolated local project `monz-restore-rehearsal-20261111`; verified owner `thebestofgaming2008@gmail.com`, site revision 52, and unpublished state.

## Verified baseline facts

| Fact | Code or command evidence | Result |
|---|---|---|
| Google-only provider | `convex/auth.ts:2-26` | Google is the only configured provider. |
| One-account backend enforcement | `convex/ownerAccess.ts:5-70`; `convex/ownerAccess.test.ts` | Environment allowlist, verified Google identity, pinned subject, and owner check are server-side. |
| Private query/mutation/action authorization | `convex/workspace.ts:238-270` and every public handler calling `owner`/`ownSite` | Session and site ownership are checked server-side. |
| Snapshot authority and atomic commit | `convex/schema.ts:22,40-51`; `convex/workspace.ts:27-176` | One `activeSnapshot` pointer; immutable staged snapshot is committed with the site revision in one mutation. |
| Legacy loading | `convex/workspace.ts:179-191`; `src/Editor.tsx:238-259` | Inline project remains readable until first successful snapshot save. |
| Snapshot payload limit | `convex/workspace.ts:124` | Snapshot path validates 4,000,000 bytes. The earlier 400 KB claim applies only to legacy inline `saveSite` (`convex/workspace.ts:270-302,382-418`). |
| 50-page limit | `convex/workspace.ts:286-289`; `src/Editor.tsx:636-653`; `src/PageComposer.tsx:24,63,122` | Enforced in backend validation and editor UI. |
| Published/private separation | `convex/workspace.ts:438-493`; `src/App.tsx:602-637` | Public query returns only the explicit `published` serialization, never draft project/snapshot data. |
| Publish validation | `src/publication.ts`; `convex/workspace.ts:438-466` | Fictional samples, unresolved policies/links/media, and preview commerce dependencies block publication. |
| GrapesJS startup Event error | Local production build and local Chromium QA console | Not reproduced locally. No console suppressor was added. The earlier deployed-only report remains unverified until a development deployment is inspected. |

## Persistence decision

No persistence or schema change was made. Inspection and the existing failure tests showed that the agreed immutable snapshot, single active pointer, idempotent request ID, stale-revision rejection, cleanup, private-read enforcement, legacy loading, restore-as-new-revision, and publish-boundary requirements were already implemented. Changing persistence without a demonstrated gap would have increased migration risk.

## Scope implemented

- Eight new theme records and 13 generated presets each: 104 preset definitions.
- Existing four themes and their page generator remain unchanged and available.
- Theme-aware 41-section × 8-theme matrix (328 records) and 24-component × 8-theme matrix (192 records) in `src/storefront/catalogDesign.ts`.
- Interactive fictional search, filter, sort, option, quantity, cart, subtotal, and disabled-checkout preview uses the existing trusted controller.
- Local fonts and imagery are tracked in `asset-manifest.json`; no remote font request is used by the new storefront themes.
- Local-only QA route is guarded by `import.meta.env.DEV` plus localhost hostname checks; it is unavailable in a production build.

## Development deployment definition

“Development deployment” means an explicitly non-customer Cloudflare development deployment using the existing test project/environment, with owner-only Google access and no promotion to a production route. It does not mean publishing a site through Monz, changing a customer domain, or publishing any customer project. This implementation does not perform deployment automatically.
