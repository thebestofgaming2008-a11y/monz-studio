# Canvas element library — 7 December 2026

Restore branch: `restore/before-canvas-library-1a6202c`.

- On canvas now contains Add element. Its nonmodal floating library includes native elements/sections and all 43 licensed Content Site components, retaining project-type availability.
- Component and native-element cards support HTML drag/drop to the board or page frames. Drag payloads reference registered IDs, not arbitrary supplied code. Board insertion creates persisted loose canvas objects; page-frame insertion uses the shared page tree.
- Clicking a component opens a live playground with compact rounded setting rows. Numeric properties with known bounds have a filled range track and an editable numeric value; selects and existing Bencho toggles use the same row treatment.
- The inspector reuses those exact property controls, and selecting a Bencho component opens Content settings. Preview settings carry into the inserted component.
- Slingshot exposes the free source's Power/Bounce properties. It does not pretend to expose unsupported website-only settings; sound remains disabled.

Verification: `scripts/canvas-library-qa.mjs` checked 43 entries, preview Power editing, adding Slingshot to canvas, inspector Bounce editing, project serialization/reload, unchanged page HTML, actual mouse drag from library onto board, native heading insertion and mobile overflow. `scripts/canvas-navigation-qa.mjs` checked navigation and preview regressions. Screenshots in `output/playwright/canvas-library/` were inspected. No actual authenticated backend save was exercised in this pass; native project serialization was verified in the local editor harness. No backend/auth/schema or customer publication changes.
