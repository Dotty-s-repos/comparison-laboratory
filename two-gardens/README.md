# Two gardens, one globe

An original, offline chart experiment on an ideal unit sphere. Two latitude–longitude rectangles have the same surface area by adjusting the second longitude span as latitude changes. Their paper areas may differ depending on the map projection.

Open `desk.html`. Move the second garden, choose half-height (2°, 5°, or 10°), and compare Mercator, equirectangular and cylindrical equal-area charts. Rectangles are locally recentered using a common plot scale per comparison. Predict first conceals the paper comparison until an answer.

The exact finite-patch scale differs from the derivative at its center. At latitude 70° and half-height 10°, Mercator finite area/surface is 9.423018× while the center derivative is 8.548632×. For equal-area, both ratios are 1 everywhere. The patches share area, not shape. No actual geography dataset, navigation guidance, or terrain model.

Rebuild with `python oracle.py`, `python build.py`, `node test.js`. The independent Python oracle integrates spherical strip area and projected height using 1,024-subinterval composite Simpson integration for all 1,269 latitude/height/projection combinations; JavaScript closed forms agree to maximum absolute difference 4.031e-12. Tests: 11,011 numerical assertions and 10,164 actual-inline DOM mock assertions. Desktop Chrome and mobile pending; no network or audio.
