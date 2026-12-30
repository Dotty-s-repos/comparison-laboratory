# The Match You Didn't Play

An original four-player round-robin thought experiment inspired by checking tournament crosstables. Aster, Birch, Clover, and Dune are fictitious. Each pair plays once in each color; that is 12 distinct games, each with three outcomes. The first Clover–Dune result varies; the other 11 games are fixed. Aster and Birch's earlier results do not change. Could the remaining result reverse their Sonneborn–Berger tiebreak order, even when they stay tied on points and head-to-head and ahead of everyone else?

Run `python census.py` and `python build.py`. All 3^11 = 177,147 fixed contexts are enumerated. Each point is stored in half-points, so SB is computed exactly in quarter-points. The implementation checks the independently derived per-game sum for all three outcomes of every points-tied context (62,901 checks), alongside conservation of 24 half-points. No engine or external data is needed.

606 fixed contexts have a strict SB reversal while A and B are tied on direct score, tied on total points, and strictly above C/D across all three variable outcomes. In the example A and B are tied at 4; the three SB values are 10.5:9.5, 10:10, 9.5:10.5. These are counts, not tournament probabilities.

The offline result is a static HTML explanation with a native reveal/summary element. Browser and touch testing remain pending. No third-party work modified.
