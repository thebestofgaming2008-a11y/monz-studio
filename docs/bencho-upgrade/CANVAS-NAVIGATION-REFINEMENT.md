# Canvas navigation and panel refinement

Restore branch: `restore/before-canvas-navigation-107ca07`.

## Changes

- A capture-phase navigation handler owns hand, Space and middle-button gestures. A pointer shield prevents frame selection while panning. Pointer capture and blur/cancel cleanup prevent a stuck drag.
- Wheel deltas are normalized, bounded and animated; zoom sensitivity is reduced from .006 to .0015 per normalized pixel and anchored at the pointer. Reduced-motion mode applies movement without interpolation.
- Both sidebars use the existing licensed Bencho GlassDock, with restrained hover motion and persistent labels. Layers remove redundant headings, group labels and instructions. Rows, field surfaces and section spacing use a consistent compact treatment.
- Preview is a body-level, edge-to-edge document viewport. Desktop fills the window. Tablet and phone constrain the rendered viewport. A small Bencho toolbar sits bottom-right with Return and hide/show controls; the editor behind it is inert. No editor styles enter the preview document.

## Verification

`scripts/canvas-navigation-qa.mjs` verifies measured hand/middle/Space movement without component HTML, CSS or selection changes; bounded zoom; full-window preview bounds; inert editor; hide/show, device switch and Return; responsive panels and console errors. Screenshots: `output/playwright/canvas-refinement/`.

Existing responsive checks passed at 1440, 1024, 768, 390 and 320 px: shared-frame insertion, nested insertion, library popup, device preview, no horizontal overflow or page errors. Guide dragging/undo, loose-object insertion, text/image drops and upload rejection checks passed. Typecheck/lint, 106 unit tests in 12 files, license audit and build passed. Existing bundle-size warnings remain.

Visual inspection covered desktop editor/preview, phone layers and narrow inspector. Mouse gestures were automated in Chrome; physical trackpad and touchscreen hardware were not exercised. Auth, backend, saved content and publishing configuration are unchanged. Development deployment only.
