# The Seam Circle

An original, offline abstract paper-ring experiment, inspired by local crease-count puzzles. Open `circle.html` in a browser. No external dependencies, audio, storage or network calls.

- Junction Jk has an incoming seam S(k−1), outgoing seam Sk, and two fixed marks. M/V forces the shared marks to match; M/M forces them to differ. These are necessary local count rules only.
- The **Odd trap** creates an odd number of differing junctions, making the global assignment impossible even with no local pinned conflict. **Even loop** creates an even number. Cycle a seam M/V/unpinned to constrain the global assignment.
- Reveal a completion only when desired. The second completion is its complement and is available only when both remain possible.
- Proof: the xor of all junction constraints is zero on the left, because every seam appears twice. If the xor of the right sides is one, there is no solution. Otherwise choosing the first seam determines all others; each pin either agrees or rules out that start.

This does not certify physical folding or specify sector angles or layer ordering. Diagram is illustrative.

## Reproduce
```
python build.py
node test.js
node test-ui.js
```
The independent test enumerates every binary mark assignment for each of 504 rings of 3–8 junctions, using actual fixed-M count (one or three mountains). It then checks every ternary pin pattern against those completions, 8,061,984 assertions across 2,015,496 cases. UI tests use a minimal DOM mock (109 count assertions plus control/focus-independent state checks); actual desktop Chrome, touch and assistive technology are pending.
