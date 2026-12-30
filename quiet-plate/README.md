# A Quiet Plate

A standalone mathematical experiment inspired by the public Chladni Cymatics lab checked during the previous exploration. This is original code and a discrete sine-vector demonstration, not a simulation of a calibrated physical plate or a copy of its interface. No audio or external assets.

Open `desk.html` offline. Two swapped separable sine fields combine as a·u+b·v, with normalized coefficients a²+b²=1. On a 15×15 interior sample grid, distinct indices have orthogonal basis vectors of equal squared norm 64. The combined relative energy is always 1. Equal indices instead yield identical basis vectors and relative energy (a+b)², including exactly zero at −45°. Dark gold cells are nodes; all 225 become quiet for perfect cancellation. Heatmap colors represent squared amplitude on a fixed scale, not a physical sand dynamics simulation.

Choose a point by pointer or coordinate selects, then pin it. If its two basis values are u and v, use normalized (v,−u). If both are already zero, every coefficient mix satisfies the constraint; the tool says so instead of pretending there is a unique solution. Identical functions constrained at a nonzero point necessarily vanish everywhere. Overall sign has no effect on the displayed squared amplitude, so the active pin angle is canonicalized to [−90°,90°). The free dial is stored separately, disabled while the pin is active, and restored on clear; no clamped slider/readout mismatch. The selected point can be changed while locked; all controls and result text work without pointer input.

## Reproduce

```
python3 reference.py
python3 build.py
node test.js
```

Reference uses independently precomputed 1D sine vectors and explicit outer products, validating 1,332 field energy/node count cases. The JS suite also verifies sign invariance on all 225 samples, 24,300 pin trials across all six-by-six mode pairings/all points/three angles (1,185 already-shared nodes, 23,115 solved pins), and 6,129 actual-script mock UI checks. In total 431,338 model checks, 6,129 mock UI checks. Exact desktop Chrome preview pending; neither phone nor screen-reader operation is certified.
