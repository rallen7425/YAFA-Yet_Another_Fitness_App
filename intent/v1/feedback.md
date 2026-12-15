# YAFA v1: workout feedback (success-measure week)

- Started: 2026-12-14, on the M6 build (index-BKI7flui.js).
- Goal (intent success measures): 4 consecutive workouts in a week across body parts and cardio, one with template changes, and rounds of feedback and updates.
- How it works: after each workout Rick sends the date, the template, any template changes, and what got in the way. Claude logs it here and sorts each item:
  - **Fix**: a bug or usability fix within the spec. Made directly on main as part of the initial build, with a failing test first for bugs.
  - **Spec change**: changes what a requirement says. Written up for Rick to approve before it is built.
  - **New intent**: beyond v1. Recorded for later; built on a branch with a pull request once its intent is accepted.

## Workouts

| # | Date | Template | Template changed? | Body parts and cardio | Notes |
|---|---|---|---|---|---|
| 1 | 2026-12-14 (Mon) | Lower Body Strength | Yes, for the day: Split Squat added; extra sets on Jumping Jacks, Jump Squats and Side Plank; one set (of 2 planned) on Lunge and Stair Step up; cardio changed from Walk/jog intervals to Walk. Template itself unchanged (R8). | Warm-up, Legs, cardio (Treadmill Walk, 35 min, 1.66 mi) | 72 min, 613 Active Cal, avg HR 123 (Watch). From Rick's Past workout screenshots, 2026-12-15. Side Plank (2 × 0:20) and Single Leg Calf Raises (2 × ×10) look like one set per side (evidence for the one side at a time future intent). Source of items 1 to 8. |

## Items

| # | From workout | What Rick saw | Type | Status |
|---|---|---|---|---|
| 1 | 1 | On History there is no way to delete a previous workout. Needs a delete option in addition to Edit. | Spec change (R20) | Approved by Rick 2026-12-15; spec.md updated. Screens approved 2026-12-15 (canvas FbPastWorkout, FbDeletePrompt). Built and deployed 2026-12-15 (index-Bm2xex-x.js). Tested and accepted by Rick on his iPhone 2026-12-15. |
| 2 | 1 | Recording sets: after Save set N, a new line appears for the next set, which looks like a new set has started even if the exercise is done. Keep the quick move to the next set, but minimize that line; the target weight should show only where the set is entered, not in the next set line. | Spec change (R12) | Approved by Rick 2026-12-15; spec.md updated. Screens approved 2026-12-15 (canvas FbSetPanel: next and unsaved rows greyed as placeholders). Built and deployed 2026-12-15 (index-Bm2xex-x.js). Tested and accepted by Rick on his iPhone 2026-12-15. |
| 3 | 1 | There needs to be a way to say the sets are complete, a Done or Complete button in addition to Save set N, not just the X. | Spec change (R12, R11) | Approved by Rick 2026-12-15; spec.md updated. Set panel screens approved 2026-12-15 (Save set N and Done, equal width). Green check in the log dropped at review; Done only removes the next-set marker. Built and deployed 2026-12-15 (index-Bm2xex-x.js). Tested and accepted by Rick on his iPhone 2026-12-15. |
| 4 | 1 | Add a line for a free-form text note. It is saved and shown when viewing a previous workout's full details, not on the History summary. | Spec change (R11, R20, R28) | Approved by Rick 2026-12-15; spec.md updated. Set panel Note line approved 2026-12-15. Log and Past workout: note moved to its own full-width line, no icon, edited only in the set panel (Rick's review). Screens approved 2026-12-15. Built and deployed 2026-12-15 (index-Bm2xex-x.js). Tested and accepted by Rick on his iPhone 2026-12-15. |
| 5 | 1 | A way to mark that a set is one side at a time, for dumbbell or some bodyweight exercises like single leg calf raise or lunge. | New intent (deferred from v1) | Spec change approved, then pulled at the screen review 2026-12-15: needs more careful design. Spec reverted; added to intent.md future intents. |
| 6 | 1 | Weight screen: after Save Weight the button still says Save Weight, so it looks like the weight was never recorded, though it shows in the window. Usually no second weight is recorded, only edit, possibly delete, or enter for a different date. | Spec change (R22) | Approved by Rick 2026-12-15; spec.md updated. Screens approved 2026-12-15 (canvas FbWeight). Built and deployed 2026-12-15 (index-Bm2xex-x.js). Tested and accepted by Rick on his iPhone 2026-12-15. |
| 7 | 1 | History page: no clear distinction between the Weight section and the Workouts below. Needs a clear dividing line and proper headers for both sections; right now Workouts has no header. | Fix (R19 layout, no requirement change) | Screens approved 2026-12-15 (canvas FbHistory). Built and deployed 2026-12-15 (index-Bm2xex-x.js). Tested and accepted by Rick on his iPhone 2026-12-15. |
| 8 | 1 | Timed workouts: when the user starts a timed exercise, a countdown timer runs, for example a plank with a 60 second set: press start and the record workout window shows a circle filling with the seconds in the middle. A common pattern in workout apps, like tabata. | New intent (after v1; not blocking this build) | Added to intent.md future intents |
