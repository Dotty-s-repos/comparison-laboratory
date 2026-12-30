# Three Ways to Fall

One starting tray, three traversal rules. This tiny original 5×5 falling-grain comparison shows why the numerical definition of a tick matters. Open `desk.html` offline; no network, audio, dependencies, accounts, or external assets. The editor changes all trays immediately; the manual clocks stay stopped until Step once or Step five. Undo backs up one tick (including after a five-tick advance), Reset keeps the starting tray. Editing a cell or loading a preset clears the tick histories. Native editing cells have row/column/material labels; result trays provide textual summaries. Touch and real screen-reader behavior have not been verified.

All models use down, down-left, down-right priority. Top-first traversal can move the same grain more than once; bottom-first visits each grain at most once but sees updated vacancies. Snapshot uses only pre-tick occupancy, and the first row-major proposal to a destination wins. Losers stay. Movement is an operation count, not a grain count. No model is intended as real physical dynamics.

The one-grain preset moves 4, 1, 1 operations in the first tick. The shared-gap preset has two simultaneous proposals for the same destination; exactly one grain moves.

## Reproduce

```
python oracle.py > oracle.json
node test.js
python build.py
node test-ui.js
```

The sparse Python coordinate model and dense JavaScript implementation agreed on all 255,657 mode outputs for 19,683 ternary 3×3 and 65,536 binary 4×4 boards; hash includes post-tick grids and movement counts. 1,022,633 assertions also checked conserved grain and wall counts, wall coordinates and depth increase. Different output grids occurred on 7,754 (top/bottom) and 4,969 (bottom/snapshot) small ternary starting boards. These are exact counts for the stated toy domains, not real sand statistics. Mock DOM tests exercise edits, focusable semantic controls, labels, one/five ticks, tick undo/reset and presets. Actual desktop Chrome playtest pending supported preview or publication.
