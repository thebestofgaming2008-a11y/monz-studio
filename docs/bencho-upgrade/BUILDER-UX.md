# Builder workflow redesign

Implemented on feature/bencho-content-editor after aadda4b. Development Worker only: f5511b1b-ed11-4020-922c-39ff359f430c.

- Canvas-first workspace; controlled free Bencho GlassDock drives Pages, Outline, Canvas, Add and Edit.
- Full-width phone panels, single-panel desktop workflow, explicit close/return controls, larger inspector inputs.
- Controlled free Bencho LabelInput powers library search. Source-default blocks remain compatible; reproducible adaptation patch retained.
- Export/import moved into More; save/undo/publish retained. Previews default to Fit window.
- Scoped editor styles do not change saved page styles. No schema/auth/persistence changes.

Verification: npm run lint, npm test (104/104), npm run build pass. Local actual Editor with read-only mocked backend exercised five dock destinations at 1440/1024/768/390/320, touch-enabled narrow contexts and reduced-motion preference, no page errors or document overflow. Screenshots in outputs/content-qa/workspace-*; fixed animated label CSS collision found by visual review. These local fixture checks are not backend tests.

Signed-in development app, 390px: opened Content QA isolated, searched Label input, previewed, inserted, edited corner to12, saved, returned to dashboard, reopened, selected through outline and verified12 persisted. Fit-window preview renders all four blocks. Screenshot workspace-live-mobile.jpg. Production and customer publish untouched; only isolated QA draft changed.

Limitations: earlier unexplained startup Event investigation remains documented in DELIVERY.md. Not a complete accessibility certification or a physical-device test. Two free controls used in shell are eager-loaded deliberately; other block implementations remain lazy.
