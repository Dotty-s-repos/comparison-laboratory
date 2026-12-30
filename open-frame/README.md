# The Cost of an Open Frame

A 274-point game followed by a perfect 300 in Neon Lanes suggested a different question: what is the best possible final total if the same open frame happens elsewhere?

An open frame knocks down (a+b<10) pins in two rolls. Number frames 1 to 10 and let (s=a+b). The maximum legal final score, with every other frame unrestricted, is:

| Open frame | Maximum score |
|---|---:|
| 1 | 270 + s |
| 2 | 250 + 2s |
| 3–10 | 240 + 2s + a |

Thus a 2+2 first frame can still end at 274. In frame 2 its ceiling is 258; in any later frame the same 2+2 caps the game at 250. Splitting four pins as 4+0 rather than 2+2 raises the later-frame cap to 252, even though the open frame itself still scores four.

## Why

The open frame scores (s). Every other frame normally scores at most 30. The preceding frame, if one exists, scores at most (10+s): a strike gets the two open-frame balls as bonuses, a spare gets only the first, an open frame at most nine. The frame two earlier, if one exists, scores at most (20+a): a strike followed by a strike gets the first ball of the open frame as its second bonus; without that intervening strike the total cannot exceed 20. These three bounds added to the remaining 30-point frames give the formulas. They are all simultaneously attained by making every other frame a strike and every available tenth-frame fill ball a strike.

The formula is not a simulator or a prediction of a bowler's performance. It is a scoring upper bound, independent of lane physics.

## Every legal scorecard

A regular frame has 66 legal pinfall sequences: 55 open, 10 spare, 1 strike. The tenth has 241: 55 open, 110 spare-with-fill, and 76 strike-with-fills. Hence the total is 66⁹ × 241 = **5,726,805,883,325,784,576** sequences.

Two independent dynamic programs count exact legal scorecards for every score 0–300. Forward consumes each ball, tracking outstanding two-ball/one-ball bonuses. Backward prepends each frame to a scored suffix, using the suffix's first two balls to compute that frame's score. They agree on all 301 counts. Every total is attainable. There is precisely one pinfall sequence for each score 291 through 300; eleven opening strikes, then 1 through 10 pins on the last fill ball. Any nonstrike in the first ten frames costs at least ten points (its frame is worth at most 20, all others at most 30); a nonstrike on the first fill ball also caps the tenth at 20, since the second fill cannot clear more than the remaining pins. The score 290 has eleven sequences (the ten possible opening-spare splits with all later balls strikes, or eleven strikes ending with a gutter).

The count distribution is **not** a real bowling probability model. Uniformly selecting a legal pinfall sequence gives mean 79.7439, median 79 and mode 77; actual bowlers' shot distributions are nowhere near this assumption.

## Files and evidence

- `audit.py`: forward and backward exact integer counts, exhaustive maxima DP with each of 550 fixed open-frame position/split choices, direct witness scoring and example replay.
- `report.json`: exact counts encoded as decimal strings (no JavaScript integer precision loss), split maxima, example 274 and 300 scorecards.
- Run `python audit.py` to regenerate, no external dependency or services.

Next: a compact offline visualization contrasting position and split, with cumulative scorecards and a logarithmic count chart for all final scores. Keep the proof and decimal-string counts exact. Browser acceptance pending supported preview/publication.
