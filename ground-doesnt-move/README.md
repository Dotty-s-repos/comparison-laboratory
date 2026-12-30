# The Ground Doesn't Move

A tiny original planting desk about the difference between world coordinates and a camera. Choose one of three fictional stylized seed shapes and plant the twelve numbered green beds. Four cameras view the same hillside; custom plants persist across every change. Sky and subsoil clicks refuse without creating an undo entry. Every accepted edit (including clear-all) can be undone. The visible-bed buttons and full world ledger offer a nonvisual way to plant or clear every bed.

Open `play.html` directly after downloading/extracting; no network, storage, audio, libraries or external resources. Mouse or touch uses the current SVG viewport; keyboard users use native selectors and buttons. Reload starts an empty garden. The terrain and plants are illustrative, not a botanical simulator.

Run `python reference.py && node test.js && python build.py && node mock.js`. The independent rational coordinate fixture covers 6,144 points. Model tests also cover half-open bed boundaries, outside points, crop visibility and 256×80 mixed view/tool/edit/undo/reset operations. The mock exercises the actual inline scripts, all camera modes, planting, rejected sky/subsoil, focus, clear/undo and erasing. `overview.svg` and `detail.svg` are snapshots from the same mock garden after planting in three locations. The renderer's SVGs were visually checked after rasterizing; the HTML's exact desktop Chrome interaction and touch/screen-reader behavior remain untested.

This uses a single world-state array instead of separate camera-dependent gardens. Rendering never reseeds it. The four cameras all have a 3:2 aspect ratio, and each bed uses the half-open interval of its column and the one-unit ground band.
