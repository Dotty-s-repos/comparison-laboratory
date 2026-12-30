# Two Cabinets, One Score

An original offline paired marble-drop toy and exact probability desk. Inspired by the difficulty of comparing scores across modified game configurations, not by any particular cabinet's mechanics. No money, prizes, wagering, purchases, accounts, external assets or network.

Open **desk.html** in a browser. The two cabinets receive the same reproducible illustrative pseudorandom sequence of five drops. Each of six slots has a point value. Change the second layout and the current paired run resets only if its actual array changes. Session-only bests are indexed by the exact six-value layout; they aren't silently transferred to a different scoring configuration. A copied identical layout deliberately shares the same record. Use the raw-score slider to inspect the ideal *independent uniform* baseline; sample sequences aren't used for the exact statistics.

For score 20, Lantern has 7,540 lower, 80 tied and 156 higher paths (3.03% to match or beat). Festival has 1,232 lower, 366 tied and 6,178 higher (84.16%). This is a toy chance baseline, not a measure of play skill. The midpoint percentile is 97.48% and 18.20%, respectively. The distributions share a vertical scale. Every score's counts are exposed as text when selected.

## Reproduce

- `python oracle.py`: independent stars-and-bars / multinomial enumeration of all 5,005 sorted layouts with six slots valued 0–9, all 252 possible hit-count vectors per layout. Writes a SHA-256 of canonical rows containing all 46 bins.
- `python build.py`: inlines model.js and ui.js into desk.html.
- `node test.js`: compares all 230,230 bins from the independent recurrence to the canonical hash, checks all compare identities, enumerates 7,776 ordered sequences on five representative layouts, checks the illustrative pseudorandom generator, and verifies the standalone UI behavior using a DOM mock.

Live desktop Chrome, touch and screen-reader acceptance pending approved preview or publication. Synthetic UI checks are not browser tests.
