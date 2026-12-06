# Editor chrome simplification — 2026-12-06

Recovery baseline: 9295b54. UI-only change; no backend/data/auth changes.

- One 52px global header with project identity/save state, page selector, undo/redo, preview/save/publish and overflow menu.
- Removed second toolbar and duplicate canvas page/Add/Edit row. Settings, appearance, history, import/export in the editor menu. Menu closes on action or Escape.
- Left panel reduced to 240px; four compact horizontal navigation tabs. Contextual right inspector 260px, hidden when nothing is selected; deselect control closes it.
- Canvas tools remain contextual. Zoom selector replaces three controls; dimensions appear only with spacing guides enabled. Frame fit follows panel resizing, preventing clipping.
- Phone header remains one row. Undo/redo in menu on narrow screens; page selection available in Pages. No controls removed from the underlying editor.

Verification:
- scripts/simplified-editor-qa.mjs passed at1440,1024,768,390,320: one52px header, no legacy toolbar/canvas-label, settings access, menu action closure, selection/inspector/deselection, responsive editing, no overflow/page errors. Screenshots ../outputs/content-qa/simplified-*-canvas.png and *-selected.png visually inspected at desktop and phone.
- scripts/canvas-interactions-qa.mjs passed: duplicate/undo, keyboard and drag reorder/undo, pan, fit, library insertion in all3 frames.
- npm run lint passed; npm test104/104 passed; npm run build passed (bundle size advisory remains).
- Development Worker only. No customer site publication or live project edits in this pass. Prior save/reopen verification remains documented in RESPONSIVE-CANVAS.md; not claimed rerun here.
