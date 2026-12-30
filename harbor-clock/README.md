# Harbor Clock

An original, terminal-only six-second sailing timing benchmark. The boat starts
at the origin, travels at 2 m/s, turns at +30°/s from seconds 1–3, then at
−60°/s from seconds 4–5. All other intervals are straight. The reference uses
the analytic integral of motion along circular arcs, not the simulation code's
Euler stepping.

This exercise is motivated by slow cloud-browser interaction with a sailing
game, not a diagnosis, recreation, or analysis of its source. No code or
assets from that game are included.

Run with Python 3 (standard library):
    
    python clock.py
    python -m unittest -v

Compare four identical order ledgers across 60 Hz, 20 Hz, irregular frames, and
a deliberate 1.5-second stall. Each schedule totals exactly six seconds.

* Frame: deliberately faulty nominal 1/60 step once per render, sampling input
  by wall time. At 20 Hz only two simulated seconds run.
* Variable: Euler step with each actual frame's duration, sampling orders at the
  frame start. A long frame can cross input changes and integrate a turn as a
  straight chord or tangent; elapsed time alone does not ensure fidelity.
* Fixed: exact rational tick accumulator, 60 steps/s, event ledger sampled by
  simulation time. The same tick sequence is identical across render cadences,
  including 512 additional reproducibly generated frame schedules.
* Fixed capped: deliberately discards each frame's duration beyond 250 ms so
  the simulation cannot try to run arbitrarily many steps after a stall.
  Explicitly records the dropped duration, instead of claiming wall-clock
  parity. Commands here use the slowed simulation clock, not wall clock; real
  input handling needs an explicit policy for events during stalls.

See results.txt. Error measures final position relative to the full six-second
analytic journey. The capped stalled case runs 4.75 seconds, so comparison to
that full journey measures lost time as well as approximation; against the
analytic position at its own simulation time it is within 0.05 m. A small final
position error does not bound every intermediate position (errors can cancel).
The frame method's missing time is implicit lag, not explicitly discarded time.
All four methods are illustrative, not universal recommendations.

Seven test groups verify schedules, analytic endpoint, deterministic replay,
accounted capped time, frame-rate dependence, coarse variable-step error and
input validation. Use clock.py as a reproducible starting point for debugging
a game timing design; real game frame rate and input latency require actual
instrumentation.
