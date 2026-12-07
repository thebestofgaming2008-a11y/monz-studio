# Loose object controls — 7 December 2026

Restore branch: `restore/before-loose-object-controls-42be8a0`.

Loose objects retain their native persisted frame/component representation, but the iframe is now only the renderer. A dedicated surface owns selection, movement and resizing. The stock GrapesJS toolbar and nested resize handles are hidden for loose selections. Dragging no longer transfers a loose object into a page automatically.

Drag previews skip the undo manager; release commits one movement/resize. Escape from interaction returns to editing, arrows nudge, Shift+arrows move ten units, and Delete removes the object with undo. Object/frame edges and fixed guides are snap targets; Alt bypasses snapping. Interact/Done explicitly separates component interaction from canvas movement. The iframe's color scheme is normalized so transparent backgrounds remain transparent on the dark board. Automatic height reads the component from its own document, preventing clipping caused by a different active frame.

Executed `scripts/loose-object-qa.mjs`: real Now playing insertion; surface drag without changes to the component or page; single-step movement undo; functioning player expand control; expanded document fits its frame; Done returns to editing; resize and undo; keyboard nudge; delete/undo; project serialization/reload. Screenshot inspected at `output/playwright/loose-object/player.png`. The isolated harness intentionally rejects backend saves; persistence evidence here is local serialization/reload, not a new authenticated backend save.

Library destination and navigation regression scripts passed. Typecheck/lint, 106 unit tests and production build passed. Existing bundle warnings remain. Physical touchscreen behaviour has not been verified. No auth/backend changes or customer-site publication.
