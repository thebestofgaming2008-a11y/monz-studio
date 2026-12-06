# Stable editor workspace — 6 December 2026

## Design decision
The rejected iteration hid the inspector and resized/reframed the canvas on selection. This pass restores stable spatial roles, rather than reducing clutter by hiding essential tools.

- One 56px project toolbar: identity/save state, page, undo/redo, preview, save, publish, overflow for infrequent actions.
- Desktop: 264px structure panel, flexible canvas, 288px properties panel. Selection does not change panel widths or canvas coordinates.
- Sections is the default view. Actual semantic header/nav and footer elements receive group headings; other content remains in its real order. Nested blocks retain expand/collapse, selection, drag and keyboard ordering, duplicate, visibility, deletion and undo. Add at page end explicitly clears the insertion selection.
- Right inspector: Content, Design, Advanced. Design groups layout presets, visibility and native detailed styling in collapsible sections. Breakpoint scope is visible. An empty inspector explains selection without disappearing.
- Desktop frame initially fits at readable size. Desktop/tablet/phone remain linked native GrapesJS views with one persisted tree. Frame selection and fit-all are explicit. Selecting a layer no longer scrolls/reframes the canvas.
- Canvas: Space-drag temporary pan, persistent hand tool, wheel pan over workspace, Ctrl/Cmd-wheel zoom, Shift+1 fit-all, optional grid. Ordinary scrolling within a page remains available. Shortcuts do not intercept typing or focused controls.
- <=1000px uses explicit full-width Structure/Canvas/Properties panel switching, preserving a usable canvas rather than squeezing three columns onto a phone. Controls grow for touch.

Reference rationale: Shopify's documented structure/settings split (https://help.shopify.com/en/manual/online-store/themes/customizing-themes/theme-editor/features-overview); Figma's canvas/properties organization (https://help.figma.com/hc/en-us/articles/15297425105303-Explore-design-files). These are workflow references, not copied code or a claim of feature parity.

## Recovery and scope
Verified clean tracked baseline a58ce2b before editing; retained branch restore/editor-before-stable-workspace-a58ce2b. Frontend-only. No schema, authentication, saved project migration, product data or customer publication changes. Existing 43-block registry unchanged. Development deployment uses the existing monz-studio-dev Worker only.

## Verification
- npm run lint: passed (TypeScript + ESLint).
- npm test: 104 tests / 11 files passed.
- npm run build: passed, dependency-license audit passed. Existing bundle-size warning remains.
- scripts/stable-editor-qa.mjs: five widths 1440/1024/768/390/320; toolbar, settings dialog, section selection, responsive inspector editing, deselection/empty inspector, no horizontal overflow or captured page errors.
- scripts/design-canvas-qa.mjs: five widths; three linked native views, shared edit, mobile-specific rule, exactly one serialized frame, reload, no captured page errors.
- scripts/canvas-interactions-qa.mjs: duplicate/undo, keyboard and drag reorder/undo, pan/fit, real library insertion rendered in all three views.
- scripts/stable-canvas-gestures-qa.mjs: unchanged coordinates and sidebar bounds on selection, Space pan/release, Ctrl-wheel zoom, fit shortcut, stable empty inspector, page-end insertion context.
- Actual screenshots captured under ../outputs/content-qa/stable-editor-{width}-{canvas,selected}.png. Desktop and narrow-mobile compositions visually inspected.

Local Editor harness is intentionally read-only against the backend. Serialization/reload checks are real GrapesJS project-data tests, not a claim that a new Convex save was exercised. The signed-in Chrome tab initially showed the existing Content QA project, but browser control failed with a detached debugger on reload; post-deployment saved-project UI verification remains unconfirmed. No customer site was published.
