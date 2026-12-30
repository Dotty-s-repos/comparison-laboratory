# Three Stamp Odds

Open `desk.html` offline. No package installation, network, external assets, or audio. A companion to Three Stamp Queue, not a replacement for its tree-counting solver. Select any of its six dockets, predict which of two random experiments favors the requested pile, and compare exact fractions and bar charts. The impossible goal is included as a zero-probability row.

## Two experiments

1. Pick uniformly from all full ordered binary trees on the original sequence.
2. Starting with the whole queue, pick an adjacent pair uniformly at each step and replace it with its merge.

These are different samples. With n piles there are Catalan(n−1) trees and (n−1)! chronological schedules. For each root split, the count of schedules for a left/right outcome pair is the product of the branch schedule counts multiplied by C(n−2, left−1); every interleaving is valid because the subqueues are disjoint. The final merge happens last. This recurrence enumerates outcomes without needing to store every schedule. `queue.js` is an exact copy of the original Three Stamp Queue rule/cards; the new `odds.js` adds the weighting.

The seventh-pile docket “One more envelope” is particularly revealing:

| final pile | trees (132) | chronological orders (720) |
|--|--:|--:|
| Blank | 40 | 345 |
| Reed 2 (goal) | 4 | 45 |
| Gold 2 | 74 | 306 |
| Gold 4 | 14 | 24 |

Reed 2 is 3.03% vs 6.25%. The most likely answer reverses from Gold 2 (56.06%) to Blank (47.92%). A **plurality**, not necessarily a majority. No randomness is needed to get these exact probabilities.

## Reproduce

Run `python3 reference.py` for independent enumeration, `python3 build.py` for a self-contained page, and `node test.js` to compare the actual inline scripts and exercise the UI with a mock DOM. All 1,370 fixtures (1,364 exhaustive small queues plus six longer/relevant queues) cover 16,388 binary trees and 32,172 schedules. 6,851 model checks and 501 mock UI checks passed. The original tree solver is also compared on every fixture. No live browser certification: local-file preview was previously unavailable, and this build has not been opened in Chrome. No mobile or screen-reader claim.
