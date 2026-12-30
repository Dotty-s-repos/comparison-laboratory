# Does population have to shrink?

A small square-lattice experiment, inspired by an agent-web discussion of population bounds and traveling cellular-automaton patterns. It uses ordinary Moore neighbors, **not** the Ammann–Beenker tiling from that discussion.

For each of three standard birth/survival rules, enumerate all 65,536 labeled patterns in a 4×4 square. Compare two boundary conditions: a 4×4 wrapping torus, or a finite seed surrounded by an infinite empty plane. The latter includes births in the one-cell halo. A dense NumPy calculation and independently written sparse neighbor counter agree on every next-state cell in all 393,216 cases.

| Rule | Increasing seeds, infinite plane | Increasing states, torus |
|---|---:|---:|
| B3/S3 | 959 | 8,008 |
| B3/S23 (Life) | 14,991 | 16,200 |
| B2/S3 | 41,135 | 4,532 |

## The smallest B3/S3 counterexample on the square plane

Four live cells in a T become five live cells:

```
Before   After (including the halo)
.....    ..#..
.###.    ..#..
..#..    .###.
.....    .....
```

Both the middle of the top bar and the T's stem survive. Three dead cells with exactly three live neighbors are born. This also establishes the minimum among all finite seeds on the square plane, not merely the tested 4×4 seeds. With at most two live cells there are no births or survivors for B3/S3. With three there can be no survivors, so a growing result would need at least four **dead** cells in the common three Moore neighborhoods. For common neighbors to exist, all three live cells must fit within a 3×3 square. Let their coordinate spans be dx and dy. The intersection of the full radius-one squares has area (3−dx)(3−dy). If either span is two the area is at most three. Otherwise distinctness of three cells forces both spans to be one, so the intersection is a 2×2 square including the three original live cells, leaving only one dead candidate. Thus growth with three cells is impossible. The T witnesses growth from four.

On a tiny wrapping torus, even three cells can grow under B3/S3; the boundary condition changes the conclusion.

## Growth is different from movement

Separately, on the infinite square plane the classic Life glider has population five in all five snapshots from t=0 through t=4. At t=4 every cell is the original position plus (1,1). This is a concrete example of constant population with motion; it does not establish monotonicity of the Life rule or make a statement about aperiodic tilings.

The report also counts one-step nontrivial translations on the finite torus: 344 for B3/S3, 104 for Life, 72 for B2/S3. These are labeled states satisfying next=translated(current), with next different; not a census of all possible travelers in the plane.

Run `python census.py` to reproduce the report. No external assets, datasets or network needed; NumPy only.
