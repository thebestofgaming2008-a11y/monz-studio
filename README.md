# Monz Studio

Visual website builder built with React, TypeScript, Vite, GrapesJS, Convex, and Cloudflare Workers.

## Local development

1. Install Node.js compatible with the versions in package-lock.json.
2. Run `npm ci`.
3. Copy `.env.example` to `.env.local` and configure the development Convex URLs.
4. Run `npm run dev`.

Google sign-in is restricted to the configured owner. OAuth secrets and signing keys belong in the Convex environment, not this repository. Existing cloud project data is not included in this source backup.

## Checks

```sh
npm run lint
npm test
npm run build
```

The build generates the Content Site runtime from the checked-in block sources. Generated runtime files, build output, credentials, and local browser artifacts are excluded from Git.

## Editor

- Content Site and Online Store project types.
- 43 adapted free Bencho content blocks with editable properties.
- Shared page content across Desktop, Tablet, and Phone frames.
- Page layers, canvas objects, guides, pan/zoom, and responsive previews.
- Convex persistence, undo/redo, and existing publication controls.

Implementation notes and verification records live in `docs/bencho-upgrade`. Older storefront work is documented in `docs/storefront-upgrade`; those records describe their recorded builds and are not a claim that every current feature has passed every check.

## Development deployment

`npm run deploy:dev` builds and deploys to the Worker specified in `wrangler.jsonc`; it requires the account owner's Cloudflare credentials. It is an explicit action, not part of cloning, testing, or building. Do not select a production deployment or automatically publish customer sites.

## Third-party notices

Retain the license and third-party notices in `vendor/bencho`, `public/content-notices`, `public/notices`, `public/vendor`, and the font directories. Asset provenance is recorded in the documentation manifests. Third-party assets remain subject to their own terms.
