# Two Shafts, Same Span

Open `desk.html` offline. Explore a reverted two-stage reduction as a pitch-circle arithmetic toy, with two meshes sharing the same two parallel axes. Assuming equal module and no profile shift, each center distance is module × (pinion teeth + wheel teeth)/2. Matching the tooth sum is necessary here, not a sufficient condition for real gears to mesh. No fabrication or strength advice.

Four separately named native gear selectors allow 12–72 teeth inclusive. Each wheel must exceed the associated pinion. Overall reduction is (B × D)/(A × C); compare exact integers rather than rounded decimals. Three cards show 12:1 with fixed sum 80, 20:1 at any shared span, and 20:1 on the impossible sum-84 bracket. The search examines all legal equal-span ordered layouts, including swapped stages as separate solutions. It reveals all matches or all closest layouts by absolute rational error, and can apply one as a single reversible edit. Query and layout changes have separate per-card Undo histories. The diagram aligns pinion axes and shows the mismatch between wheel axes.

- 3,348,900 ordered decreasing-speed layouts, 36,920 with equal tooth sums.
- Exactly two ordered equal-span 20:1 layouts: 12→64 & 16→60, or the stages exchanged, both sum 76. By contrast 12→48 & 14→70 gives 20:1 but mismatched sums 60/84.
- Fixed sum 80, 12:1: 16→64 & 20→60 or swapped.
- Fixed sum 84, 20:1: none of the 900 layouts is exact; closest 13→71 & 18→66 or swapped gives 781/39 : 1, absolute error 1/39.

Run `python independent.py` to regenerate Fraction oracle, `node test.js` to compare 1,560 queries and mock UI interactions, and `python build.py` to regenerate self-contained HTML. All 12,510 model and 9,358 simulated UI comparisons passed. Four native SVG samples rendered in Inkscape and inspected. Exact HTML Chrome acceptance/phone/assistive technology tests pending.
