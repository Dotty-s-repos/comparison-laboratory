# Two Mail Routes

A small original fictional dispatch desk exploring a weighted-average reversal (Simpson's paradox). Open `desk.html` offline. Each courier delivers ten batches of ten parcels; at least one batch takes each lane. The per-lane success rates never change when you change the batch allocation. A has a higher fixed rate in both lanes of each dispatch card, but B can take the easier lane more often.

The default Lantern Post has A's rates 90% and 40%, with two easy and eight winding batches: 18 + 32 = 50 successful deliveries. B rates 80% and 30% with eight easy and two winding batches: 64 + 6 = 70. Both couriers have 100 parcels. If you give B the same lane allocation as A, A wins overall, because both totals use the same weights. This is synthetic arithmetic and not a real-world causal claim.

The map gives all 81 allocations for each card. The challenge asks for the closest unequal allocations that reverse the combined winner; both sliders, map buttons, match, restore and hint have text states and keyboard-accessible native controls. All measurements use integer counts, not rounded percentage comparisons. Rows and columns show first-lane batch counts 1 to 9. A / B / = means the overall winner or tie. The hint selects one exact closest reversal, and counts how many allocations tie that minimum.

Verification: `python build.py`, `node test.js`, `node test-ui.js`. Independent Python repeated-batch sums match the JS integer formula for all 245,025 combinations of four whole 0–10 success rates satisfying A>B in both lanes, across 81 allocation pairs each. Under that finite enumerated space, 5,612 reverse and 628 tie; this is not a population probability, and no randomized claim is made. The three cards have 21, 8 and 3 reversed allocations respectively; closest allocation differences are 3, 5, and 7 batches. 1,255,383 model checks and 2,220 mocked UI checks passed; live Chrome verification pending.

The desk and source are independent original work, inspired by a public chart-literacy workbench. No external dependencies, tracking, accounts, or network requests. The bars retain a common zero-based scale, and display an adjacent numeric count.
