# Plan: YAFA v2 build

- Author: Claude (agentic AI), for Rick Allen
- Status: Approved 2026-12-21 by Rick Allen. Built and deployed 2026-12-21; accepted by Rick 2026-12-22.
- Implements: intent/v2/spec.md (accepted 2026-12-21): R1, R7, R11, R13, R15, R16, R19, R20, R24, R25, R28, R30 to R32
- Screens: design/v2/ 1 to 9. Jira: Epic YAFA-9. Branch: intent/v2, one pull request.

## 1. Context

Five real workouts on v1 showed four gaps. An exercise carried over from a template can't be fixed mid-workout. The treadmill's end screen has numbers with nowhere to go. A one-minute workout counts toward the weekly goal. A changed workout can't be kept as a template. v2 closes these four, on the same address, with everything already on Rick's phone kept.

## 2. Decisions from planning (Rick, 2026-12-21)

These clarify the accepted spec. Step 0 writes them into spec.md.

| # | Decision | Changes in spec.md |
|---|---|---|
| D1 | The template panel keeps weight only. A workout's Start with can hold weight and reps; saving it as a template copies the weight and drops the reps. | R31, what is copied |
| D2 | "Changed" means a material change: an exercise added or removed, the order changed, or an exercise's name, type, body part or one side changed from this workout. Weights, reps, Start with and number of sets are normal use and do not count. | R31, replaces "differs from its template" |
| D3 | Move up, Move down and the section editor's Done button stay as they are today, although screens 1 and 9 don't draw them. | None; note in design/v2/README.md |
| D4 | The minimum is exact: 19:59 on the timer does not count, 20:00 does. The timer and the minutes shown don't change, so 19:40 can still read "20 min" with Not counted. | R32 |

Smaller choices I made. Say so if any is wrong:
- Today's number of sets is still copied to a new template (F3). It just doesn't trigger the offer.
- Pace appears in the log only when the entry has at least one treadmill detail, so v1 cardio entries look exactly as before.
- With the workouts goal off, History shows no Not counted tags and counts every workout.
- Saving "Lower Body Strength 2" as new suggests "Lower Body Strength 3", not "2 2".
- A Blank workout has no original, so its pop-up says only "This creates a new workout template."
- The cardio note saves with Save cardio, so Cancel really cancels it.
- An exercise can't be renamed to a built-in cardio name (Bike, Outdoor walk, Treadmill - Walk). Cardio finds its exercise by name, so the two would merge.
- Screens 3 and 4 draw cardio rows as "Treadmill · Hill inter…" and "57:00". The spec doesn't change those rows, so they stay as in v1.

## 3. Data and the Dexie upgrade (R28)

Version 3 in `src/db/schema.ts`. Versions 1 and 2 are not edited. Tables and indexes stay the same.

| Record | New field | On v1 records |
|---|---|---|
| Settings | `minWorkoutMinutes: number` | The upgrade sets 20. `getSettings` also falls back to 20. |
| WorkoutSet (cardio) | `inclineAvg?`, `inclineMax?` (%), `speedAvg?`, `speedMax?` (mph), `elevationFt?` | Absent, meaning not entered |
| WorkoutEntry | `edited?: true` (exercise details changed from this workout, D2) | Absent, meaning not edited |
| WorkoutEntry | `note` and `start.reps`: already allowed | Unchanged |

**How v1 data survives**
- The upgrade writes one field on the one settings record. It never opens workouts, sets, templates, exercises or weights.
- It runs in one IndexedDB transaction. If it fails, the phone keeps the version 2 data untouched.
- New fields live on `WorkoutSet`, not `SetValues`, so they never leak into "Last" prefills (`valuesOf` in `domain/sets.ts`).
- Going back: v1 code should still open a version 3 database (Dexie 4 allows a lower version). A test proves this before release, because it decides whether we can roll back safely.

**Proof, before any deploy**
1. Vitest, `src/db/upgrade.test.ts`: a full version 2 database (all six tables; finished, active and blank workouts; one-side, timed and cardio sets; notes, names, templates with start values, weights, custom goals). After the upgrade every record is deep-equal, except `minWorkoutMinutes: 20` on settings. Also version 1 straight to 3, a second open changes nothing, and a version 2 schema opens the version 3 data.
2. Playwright, new `e2e/upgrade.spec.ts`: writes that database into WebKit before the app loads, then checks Home, History, a past workout, Workouts, Weight and Weekly goals show it as v1 did.
3. Rehearsal, once by hand: build main, record workouts and weights through the real screens, then serve the v2 build on the same local address and compare.

## 4. Order of work

Each milestone ends with lint and all tests passing, a screenshot check against design/v2/, and a commit on intent/v2. Nothing reaches production until the pull request is approved.

### Step 0. Paperwork
- Save this plan as `intent/v2/plan.md`, marked Approved. Write D1 to D4 into spec.md. Update `SDLC.md` and `design/v2/README.md`. Commit and push to intent/v2.
- Set **Build plan** (customfield_10045) on YAFA-9 to `https://github.com/rallen7425/YAFA-Yet_Another_Fitness_App/blob/intent/v2/intent/v2/plan.md`, then read it back.

### M1. Data and upgrade (R28)
| File | Change |
|---|---|
| `src/db/schema.ts`, `src/db/seed.ts` | Version 3 and its upgrade; new fields; default 20 |
| `src/db/repo.ts` | `getSettings` fallback |
| `src/db/upgrade.test.ts`, `e2e/upgrade.spec.ts` | The proof above |

### M2. Minimum workout time (change 3: R19, R24, R25, R32)
| File | Change |
|---|---|
| `src/domain/goals.ts` | `countsTowardGoal(workout, min)`: Watch minutes, else exact timer milliseconds (D4). `weekTotals` gains a `counted` number and `goalProgress` uses it. `workoutMinutes` is unchanged. |
| `src/screens/home/Home.tsx` | The workouts ring uses `counted`. The chart's "Avg per workout" keeps dividing by every saved workout. |
| `src/screens/history/History.tsx` | "N of M" from counted workouts; Not counted tag outside the truncated text; the line under the list |
| `src/screens/settings/WeeklyGoals.tsx` | Minimum workout time field; 0 allowed, empty not; greyed out when the goal is off; labels as on screen 5 |

### M3. Treadmill details (change 2: R11, R15, R20)
| File | Change |
|---|---|
| `src/domain/units.ts`, `src/domain/format.ts` | mph and km/h, ft and m; `formatPace`; `cardioDetails` (incline, speed, elevation, pace) |
| `src/components/log/CardioPanel.tsx` | Layout of screen 3: pace, From the treadmill, Note, max below average check. Details start empty on a new entry and show saved values when editing. A value that isn't touched is saved back unchanged, so km rounding never drifts. |
| `src/components/Field.tsx` | `NumberField` gains decimals and an error line |
| `src/db/repo.ts` | `saveCardio` saves details and note; drops the details when the type is no longer Treadmill |
| `src/components/log/LogTable.tsx` | Details line, then the existing note line; used by the log and Past workout |

### M4. Edit exercise from a workout (change 1: R1, R7, R13, R30)
| File | Change |
|---|---|
| `src/components/StartWithFields.tsx`, `src/components/SetsStepper.tsx` (new) | Moved out of `TemplateExercisePanel.tsx` so both panels share them. Reps beside weight only in a workout (D1); reps can be blank, meaning as last time. |
| `src/components/ExerciseFields.tsx`, `src/domain/exercise.ts` | Optional Name field; `nameTaken` check (ignores case and the exercise itself) |
| `src/components/log/EditExercisePanel.tsx` (new) | Screen 2: This exercise, This workout, Save, Remove from this workout |
| `src/components/log/SectionEditPanel.tsx` | Settings line under each name; tapping a name opens it. Drag, arrows, trash and Done stay. |
| `src/screens/workout/WorkoutLog.tsx`, `src/screens/history/PastWorkout.tsx` | New panel state that returns to the section editor; cardio rows open the cardio panel. Past workout says "this workout", not "today". |
| `src/screens/workouts/TemplateExercisePanel.tsx`, `TemplateEditor.tsx` | Name field and the R7 line; a rename is checked against unsaved edits too |
| `src/db/repo.ts` | `saveWorkoutExercise`: exercise and today's entry in one transaction, with the name check, the type lock and the saved-sets minimum repeated inside it. Sets `edited` only when exercise details really changed. The set panel's settings save marks it too. `saveTemplateEdit` checks names. |

### M5. Save as workout template (change 5: R16, R20, R31)
| File | Change |
|---|---|
| `src/domain/saveAsTemplate.ts` (new) | `workoutChanged` (D2), `templateEntriesFrom` (F3, D1), `nextTemplateName` |
| `src/components/SaveTemplatePopup.tsx` (new) | Screen 8, on the existing `Popup` |
| `src/components/log/FinishPopup.tsx` | Changed line and checkbox, off by default |
| `src/screens/workout/WorkoutLog.tsx`, `src/screens/history/History.tsx` | After Save workout, History opens the pop-up once. The request is cleared, so refresh or Back doesn't reopen it. |
| `src/screens/history/PastWorkout.tsx` | Save as workout template link above Delete workout |
| `src/db/repo.ts` | `saveWorkoutAsTemplate`: checks the name in the transaction, then uses `createTemplate`. The workout and the original are only read. |

### M6. Hardening and pull request
- Accessibility sweep covers every new panel and state; keyboard test covers Edit exercise and the cardio panel; offline and no-network tests still pass.
- New `intent/v2/acceptance.md` (each requirement to its test) and `intent/v2/feedback.md`. Update `AGENTS.md` (read v2 docs, data version 3), `SDLC.md` and `CASE-STUDY-LOG.md`.
- Review against REVIEW.md, open the pull request, set the Pull request field on YAFA-9, and make a preview deploy with the browser tests run on it. The preview has its own address, so it starts empty.
- **Stop for Rick's approval** before the merge and again before the production deploy. Then the usual checks: asset hash before and after, deep routes, browser tests against production.

## 5. Tests by requirement

| Req | Unit (Vitest) | Browser (Playwright) |
|---|---|---|
| R1, R7 | Rename keeps Last and history; empty, duplicate, other-case and cardio names refused | Rename from a template and from a workout; the new name shows in the log, History, Last and every template |
| R13, R30 | Settings line text; sets not below sets saved, one-side included; type lock; the template is not changed | Goblet Squat 2 to 3 sets, 40 ×10: third marker, panel starts at 40 ×10, template unchanged. Remove asks first. Same in Past workout Edit. |
| R11, R15, R20 | Pace 43 min, 2.01 mi = 21:24; missing details left out; km, km/h and m; no drift when saved again; details dropped on a type change; next workout starts them empty | The 43 minute treadmill photo entered and read back on Past workout; max below average blocks Save; a v1 cardio entry looks the same |
| R19, R24, R25, R32 | 19:59 no, 20:00 yes, Watch 15 no and 20 yes, 0 counts all | 12 and 25 min: ring and History say 1, minutes add 37, chart average uses both; changing the minimum updates past weeks |
| R16, R31 | D2 one case each: add, remove, order, name, type, body part and one side count; weight, reps, Start with and sets don't. Copy rules. Name numbering. | Add Split Squat, tick the box, save: "Lower Body Strength 2" is created and the original is unchanged; start a workout from it. Unticked saves nothing. Blank workout, deleted template and the Past workout link. |
| R28 | Upgrade tests, section 3 | `upgrade.spec.ts` |

Existing tests that must change because the behavior did: those that finish a workout in seconds and expect it to count (`feedback`, `settings`; checked in the rest), and those using the old cardio and goals labels (`workout`, `settings`). Each change is listed in plan.md, so no test is loosened quietly.

## 6. Risks

| Risk | What we do |
|---|---|
| The upgrade harms the only copy of Rick's data; v1 has no export | One-field upgrade, three proofs before release. Before the deploy Rick notes the number of workouts, templates and weights, then checks them after. |
| Need to go back after the phone has upgraded | Rollback test in M1. If it fails, we stop and agree another way before release. |
| A rename reaches every template and past workout | By design (Rick, F1). The panel says so, and duplicates are refused inside the save. |
| Counted workouts leak into other numbers | `counted` is separate; tests cover the chart average, minutes and calories |
| Taller sheets with the keyboard up | Existing keyboard-aware `BottomSheet`; browser test plus a check on Rick's phone |
| Phone keeps showing v1 after the deploy | Existing `src/pwa.ts` update check; Rick reopens the app |

## 7. Verification

- Every milestone: `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e`, and screenshots beside design/v2/.
- On Rick's phone after the deploy: v1 workouts, templates, weights and goals are all there. Then the two workouts from the intent, between them covering an edited exercise, a treadmill entry, a workout under the minimum, and a saved template used to start a workout.

## 8. Not in this plan

Workout intensity, treadmill calories, changing a template from a workout, cloud data, and every other future intent.

## 9. As built (2026-12-21)

M1 to M6 are built as planned, with these departures:
- `cardioDetails` is named `treadmillLine`, and `nameTaken` is `nameProblem`, which returns the message to show.
- Pop-ups now scroll when the screen is short, because Finish workout is taller.
- Bug found in review and fixed: the cardio panel rounded distance to one decimal, in v1 too (feedback.md item 1). Time and distance that aren't touched are now saved back unchanged.
- The rehearsal ran as a script on the real v1 and v2 builds, not by hand. Results are in acceptance.md.

Existing tests that changed:
- `settings.spec.ts`, `workout.spec.ts`, `templates.spec.ts`: new labels only (Workouts goal, Minutes, Active Calories, Time, Distance, Set weight, Weight).
- `goals.test.ts`: `weekTotals` takes the minimum and returns `counted`.
- `hardening.spec.ts`: the accessibility sweep is split into parts that run side by side, with every check kept and v2 panels added. A checkbox is measured by its label, which is what a finger taps.
- `feedback.spec.ts` needed no change.

## 10. Revision notes

- 2026-12-21: Built. Section 9 added.

- 2026-12-21: Approved by Rick. Build plan field set on YAFA-9.
- 2026-12-21: First draft, with D1 to D4 from Rick's answers.
