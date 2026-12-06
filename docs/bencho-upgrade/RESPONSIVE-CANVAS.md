# Responsive design canvas and Layers — 2026-12-06

## Implementation
- Native GrapesJS reference frames: Desktop 1200, Tablet 820, Phone 390. Shared component tree and CSS, not independent page copies or an alternative renderer. Additional reference frames use skipFromStorage.
- Canvas overview, single-frame focus, zoom, fit all, pointer/touch pan mode, optional 8px spacing grid, selected dimensions/padding readout. Phone viewport starts focused on Phone.
- Existing flow-aware GrapesJS drag placement/insertion remains active. Grid is a visual spacing guide, not arbitrary-position snapping. No claim of Figma vector tools or full freeform constraints.
- Compact recursive Layers tree replacing card outline. Selected-item action strip; duplicate, visibility, removal, keyboard reorder (Alt+arrows), drag reorder with before/after indicators. Text layers use content excerpts. Removed duplicate advanced tree UI.
- Left rail: Pages, Layers, Add, Assets. Appearance and Version history remain available through More.

## Safety and evidence
- Recovery source commit: 2f82f8a. No auth/backend/schema changes or automatic customer publication.
- Installed GrapesJS source inspected at node_modules/grapesjs/dist/grapes.mjs: Frame.root/refFrame, Frames.toJSON skipFromStorage, Canvas.updateDevice and fitViewport. Persistence verified by serialization/reload test (one stored frame, three runtime frames).
- Existing InspectorFields breakpoint rules retained (991px tablet, 767px phone). Frame widths are viewport dimensions, not separate page content.
- Actual signed-in Content QA — isolated: manual save checkpoint; Wake slider Bars 55→56, Save, back/reopen, verified56, restored55 and saved. Six existing blocks remain; no publish action. Development Worker only.

## Checks actually run
- npm run lint (typecheck and eslint): pass.
- npm test: 104 tests, 11 files pass.
- npm run build: pass (existing bundle-size advisory remains).
- scripts/design-canvas-qa.mjs: all five widths 1440/1024/768/390/320 passed shared edits, phone CSS rule, one stored frame, loadProjectData restoration, no document overflow or page errors. Screenshots frames-*-all.png and frames-*-layers.png, report design-canvas-results.json under ../outputs/content-qa.
- scripts/canvas-interactions-qa.mjs: duplicate/undo, keyboard reorder/undo, HTML drag reorder/undo, pointer pan, fit, library block insertion rendered in all three frames passed.
- Actual screenshots reviewed desktop and narrow phone; signed-in development editor visually reviewed with saved blocks.

## Boundaries
This is responsive web layout editing. Content is shared; breakpoint styling can differ. The 8px guide is not a forced snapping constraint, and positioning uses existing document flow/containers. Published site styles and previews do not receive canvas guides or chrome. New layer drag indicators are implemented; automated checks exercised keyboard and HTML drag reorder, not every possible touch destination. No blanket accessibility or full Figma/Framer parity claim. Previously reported generic browser Event error is not claimed resolved by this canvas change.

