# The Ferry Doesn't Count Frames

Open desk.html offline. Choose a refresh pattern, then scrub its discrete frame boundaries. First frame and Last frame jump to the ends. All three model routes share identical spatial units; solid green is fixed steps with timestamped orders, dashed amber rounds away fractional ticks per frame, dotted pink uses a fixed tick count but applies the end-of-frame controls to the entire batch. The ring is the correct final dock. This is an independent educational toy, not a model or diagnosis of Tidebound or any other sailing game.

At 6,000 ms, the 20 ms fixed-step counter always reaches 300. For arbitrary positive integer frame durations, total ticks after any prefix are floor(total elapsed / 20), and the carry is elapsed modulo 20. Timestamping input at tick start makes the full state sequence independent of this partition. With per-frame rounding, the rounding errors accumulate instead of canceling reliably. With fixed-step end-of-frame snapshots, the number of updates remains correct, but a steering order may be applied too early.

| Cadence | Fixed tick / endpoint | Rounded tick / endpoint | Snapshot tick / endpoint |
|---|---|---|---|
| 60-ish | 300 (1681,99) | 360 (1861,99) | 300 (1678,108) |
| 30-ish | 300 (1681,99) | 360 (1861,99) | 300 (1676,102) |
| 15-ish | 300 (1681,99) | 270 (1591,99) | 300 (1678,120) |
| Uneven | 300 (1681,99) | 300 (1681,99) | 300 (1670,90) |
| 480 ms stall | 300 (1681,99) | 355 (1846,99) | 300 (1668,84) |

These are toy integer coordinates, not metres. The stale-control effect can occur even with a perfect tick count. The rounded replay uses future-known inputs by simulation time, so it is not a real-time input implementation. No catch-up cap or interpolated display is modeled. All code and input events are original. No audio or external dependencies.

Verification:
- `python verify.py`: independent direct-tick Python oracle versus JS, 1,063 frame partitions, three implementations per partition, 296,373 tick/frame snapshots, plus all five presets.
- `python build.py`: embed identical model and UI in desk.html.
- `node test_ui.js`: 11,507 mocked DOM assertions, every frame boundary, all cadence selectors, both jump buttons, summary and readable route status. Live Chrome and mobile tests pending; these are not browser results.
