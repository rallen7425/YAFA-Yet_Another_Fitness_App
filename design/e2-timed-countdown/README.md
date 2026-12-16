# E2 Timed exercise countdown (approved 2026-12-15)

Design enhancement E2 (spec.md section 7b; R12), approved by Rick on 2026-12-15. Build reference for plan.md section 7e. Captured from the design canvas (https://claude.ai/artifact/XjJfzfvfujDH9nYGgkvatd, row "E2 Timed exercise countdown"), 390 x 1000. Rick's reference was a follow-along video timer: a ring that fills clockwise with the seconds in the middle.

| File | Shows |
|---|---|
| 1-ready.png | Ring at the planned time (0:45), empty track, − and + to change it, Start and Done |
| 2-running.png | Ring filling clockwise in the primary blue, seconds left in the middle ("of 0:45" under it), Stop (ink) and Done disabled; − and + hidden |
| 3-stopped.png | Time held (0:38 after an early Stop) with the ring at that share, − and + to adjust, Restart, then Save set 2 and Done |

Behavior not visible in the pictures:
- Planned time: the template's start value, else Last for that set, else the last saved set today.
- Start starts the workout if it has not started (as saving a set does, R10).
- Beeps for the last 3 seconds (Web Audio, unlocked by the Start tap). Screen Wake Lock while running, released on Stop, zero or closing the panel.
- At zero the ring is full and the panel waits for Save: nothing is saved automatically.
- Time comes from the start timestamp, not a counter, so it stays right if the phone sleeps or the app is in the background. If the app was in the background at zero, it shows the stopped state when reopened.
- With One side at a time (E1): Start · Right, then Start · Left.
- No data model change: a timed set is still seconds.
- iPhone web apps cannot vibrate, and beeps may not play while the phone is locked. Native options belong to the iOS intent.
