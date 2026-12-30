# Two Lamps, One Night
An original offline toy light laboratory. Open `desk.html` without dependencies. This is a discrete arithmetic model, not a horticulture simulation or real-world lighting recommendation.

For integer lamp settings a,b ≥ 0 with a+b ≤ B, the patches receive (2a+b,a+2b). A linked knob requires a=b. A night can use one setting or the exact average of two equally long shifts under the same per-shift limit. The chart shows reachable pairs in the selected timing mode and numerically identifies the target, current average and count. Apply example is optional; Undo reverts the last effective edit including changes to budget, mode, goal and knobs. When control settings tighten, the current pair moves to the closest legal option by Manhattan distance with deterministic enumeration ties.

At budget 6, independent steady knobs produce 28 points (the integer pairs under a+b≤6); two shifts produce 91 (half-integer settings under the same limit). Any integer pair of summed lamp settings with total≤12 can be distributed across two shifts each with total≤6: put up to six units in the first and the rest in the second. The linear patch map is invertible, so each summed pair gives a different average. Linked knobs produce just four steady or seven two-shift points, all equal left/right. The 11.5/6.5 target can be made by (5,1) and (6,0) but cannot be steady because its inverse settings are 5.5/0.5. The target 13/5 is impossible under budget 6 even though the total is 18, since the left receives at most 12 per shift.

Rebuild/test:
- `python oracle.py` (independent integer enumeration)
- `node test.js` (3,888 independent assertions)
- `python build.py` (standalone page)
- `node test-ui.js --samples` (9,158 simulated DOM assertions; plot SVG examples)
- Sample SVGs rasterized in Inkscape and inspected; no live Chrome, mobile or screen-reader test yet.

No audio, network, tracking, account or external assets.
