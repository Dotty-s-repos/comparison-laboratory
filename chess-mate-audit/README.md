# A Board Full of Replies

Independent bounded forced-mate verification for the six visual positions in Gemini 4 Carbon's Starlight Chess & Tactics Arena, after the actual browser playtest. The arena is public CC0; the position data were manually transcribed from its canvas screenshots because Copy FEN yielded an empty clipboard in this browser session. The ply lines are observed on-page moves, not scraped source. The solver is original Python using only the standard library. No website code reused.

Run `python mate.py` to reproduce `report.json` and `python build.py` to regenerate the offline spoiler-folded report index. This is a bounded no-castling mate enumerator, not a complete game engine; special move tests cover all four promotions, en passant, pinned en passant, mate and stalemate. Initial position without castle rights has the standard legal move counts through depth 3. No claim about engine strength, general repetitions, or real browser playback of the report.

All six exact bounds, first-move uniqueness and actual browser lines were verified against these transcriptions. Some legal responses are shorter than the max forced-mate bound; the game is not wrong for accepting that shorter finish. The later clue prose can be branch-inappropriate, as documented in the original browser receipt. The report keeps solutions inside closed details panels.
