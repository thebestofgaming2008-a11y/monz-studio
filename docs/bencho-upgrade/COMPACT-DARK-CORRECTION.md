# Compact dark editor correction — 2026-12-06

Request: restore original compact workflow and dimensions, replace the rejected floating dock / full-screen library layout with dark Bencho-based chrome.

Implemented: persistent 280px left and right desktop panels, central canvas, compact 56px header and 44px secondary toolbar; original workspace sidebar navigation; mobile panel tabs; Bencho dark tokens, controlled LabelInput search and existing Toggle settings; compact live library cards. Removed promotional library text and oversized panel headings. Preserved all 43 block definitions, local stock photos, page schemas, authentication, save/undo/publish handlers. No backend edits or customer-site publication.

Recovery baseline: git 17fbb78; previous compact structure inspected at aadda4b. This is a targeted layout change, not a destructive checkout or project migration.

Verification: npm run lint (includes typecheck) passed; npm test 104/104 passed; npm run build passed. scripts/compact-editor-qa.mjs passed at 1440/1024/768/390/320: no document overflow or page errors, both desktop panels visible, preview Corner=8 retained on insertion into real Editor tree. Screenshots captured for canvas/library/preview/inspector at each width in ../outputs/content-qa/compact-*.png. Desktop and mobile screenshots visually inspected.

Development Worker deployed; signed-in Websites view and existing Content QA — isolated opened and visually checked. 43 library entries and existing five saved blocks present. No draft edits or save/publication performed in this browser smoke check. Local harness uses read-only backend fixtures, so this run does not claim renewed backend save/reopen, full 43-block interaction, or access-control testing. Earlier unidentified production-browser Event error has not been diagnosed by this styling pass.

App chrome is dark. Saved customer page styling remains its own styling; it is not force-inverted. Source utilities remain utilities, and original editor handlers remain in place; this does not claim every control was replaced with a standalone Bencho block.
