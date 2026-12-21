# Plan: YAFA v1 build

- Author: Claude (agentic AI)
- Status: Approved 2026-12-12 by Rick Allen
- Date: 2026-12-12
- Implements: intent/v1/spec.md (accepted 2026-12-12), within AGENTS.md
- Rule: no code is written until Rick approves this plan. If the build departs from it, update this file in the same commit.

## 1. Approach

The work is split into seven milestones (M0 to M6), each ending in a deploy Rick can open on his iPhone.
- The workout log (M2) comes early, so the first feedback round (success measure 3) can start before everything is built.
- Each milestone lists its files, its tests and what "done" means.

| Milestone | Delivers | Rick can |
|---|---|---|
| M0 Scaffold | Empty app shell, bottom bar, deploy, installable | Add YAFA to the Home Screen |
| M1 Data | Storage, starter templates, core logic | Nothing visible yet (tested in code) |
| M2 Workout log | Record a full workout | **Record a real workout (feedback round 1)** |
| M3 Workouts tab | Manage templates | Edit, duplicate and create templates |
| M4 Home, History, Weight | Look back and record weight | See progress and past workouts (feedback round 2) |
| M5 Menu and settings | Goals, profile, units, about | Set weekly goals |
| M6 Hardening | Full test pass, accessibility, eviction check | Use v1 for the success-measure week (feedback round 3) |

## 2. Key technical decisions (Rick can overrule any of these)

| Decision | Choice | Why |
|---|---|---|
| Where sets are stored | A separate `sets` table, indexed by exercise and time, not nested inside the workout | Makes "Last" (R2) one quick lookup across all workouts, and saves each set on its own (R17). |
| Units | Stored in lb and miles; converted only for display when kg or km is chosen | Changing units never rewrites history. |
| Timer | Stores the start time, not a running count | Correct even if the phone sleeps or the app closes mid-workout. |
| In-progress workout | Kept as a workout with status "active"; the + button resumes it | A workout survives closing the app (R17). |
| Reordering (template editor, section pencil) | @dnd-kit drag handles with touch support, plus move up and move down in the row menu as a fallback | Dragging on iPhone can be fiddly; the fallback keeps reordering reliable. |
| Deploy | Vercel project `yafa`, `vercel deploy --prod` from main, matching Family Chief of Staff | Same manual habit as your other apps. Can switch to automatic Git deploys later. |
| Git workflow | v1 (M0 to M6) is committed straight to main, with no pull requests. Bug and usability fixes from Rick's live-workout testing are part of the initial build and also go straight to main. Each new intent after v1 gets its own branch and one pull request; Rick approves the PR, then Claude merges and deploys from main. REVIEW.md is written before the first PR. | Rick's decision, 2026-12-14. Nothing exists before v1, so a review gate adds little; after v1, each change is reviewed and shipped on its own. The playbook's Deploy gate (reviewed PR, Rick approves merge) applies from then on. |
| Fonts | Bundled with the app, not loaded from Google Fonts at run time | Works offline at the gym. |

## 3. Data model (Dexie schema version 1)

| Table | Key fields | Indexes |
|---|---|---|
| exercises | id, name, bodyPart, type, updatedAt | name, bodyPart |
| templates | id, name, entries (ordered: section, exerciseId, sets, start), lastUsedAt, updatedAt | name |
| workouts | id, templateId, templateName, status (active or done), startedAt, endedAt, watch (minutes, activeCal, avgHr), entries (ordered: section, exerciseId, sets, start), updatedAt | status, startedAt |
| sets | id, workoutId, exerciseId, setNo, weight, reps, seconds, distance, cardioKind, treadmillWorkout, cardioName, savedAt, updatedAt | workoutId, [exerciseId+savedAt] |
| weights | id, date, lb, updatedAt | date |
| settings | single row: name, units, goals (three targets, enabled flags), weekStart, installTipShown | none |

Every record gets a stable id (UUID) and updatedAt, ready for the cloud intent. Starter templates (design/STARTER-TEMPLATES.md) are seeded the first time the app opens.

## 4. Milestones

### M0 Scaffold
- **Files:**
  - `package.json`, `vite.config.ts` (React, PWA plugin), `tsconfig.json`, `eslint.config.js`
  - `vercel.json` (single-page app rewrite)
  - `index.html`, `src/main.tsx`, `src/App.tsx` (routes)
  - `src/styles/index.css` (Tailwind 4 and tokens), bundled fonts
  - `src/components/BottomBar.tsx`, a placeholder screen for each route
  - `public/` icons and manifest
  - `vitest.config.ts`, `playwright.config.ts` (WebKit, iPhone 390 x 844)
- **Tests:**
  - Playwright: each route loads directly (catches the Vercel 404 gotcha); the bottom bar shows Home, Workouts, +, History, Menu.
- **Done:**
  - Deployed to Vercel.
  - Loading a deep route directly works in production.
  - Rick can add it to his Home Screen and it opens full screen.

### M1 Data and core logic
- **Files:**
  - `src/db/schema.ts`, `src/db/seed.ts`, `src/db/repo.ts` (all reads and writes)
  - `src/domain/last.ts`, `src/domain/format.ts`, `src/domain/goals.ts`, `src/domain/units.ts`
  - `src/db/persist.ts` (asks the browser to keep the data)
- **Tests** (Vitest, with fake-indexeddb):
  - "Last" finds the most recent sets across workouts, including when the exercise was skipped in the last session of the same template (R2).
  - Set formatting for each type: 95 ×12, ×12, 0:45, A60 ×10, 20 min 1.10 mi (R11).
  - The two starter templates seed with the right sets: 2 strength, 1 warm-up (R9).
  - Weekly goal counts respect the week start day (R24).
  - Unit conversion (R3).
  - Deleting or editing a template leaves recorded workouts unchanged (R5).
- **Done:** all unit tests pass. No new screens.

### M2 Workout log (spec 3.3)
- **Files:**
  - `src/screens/workout/WorkoutLog.tsx`: Template dropdown, list icon, timer, table, "+ Add exercise", Finish
  - `src/components/log/LogTable.tsx`, `SectionHeader.tsx` (pencil: remove or reorder for today)
  - `SetPanel.tsx` (Save set N, Add set, edit and delete), `CardioPanel.tsx`, `AddExercisePanel.tsx`, `FinishPopup.tsx`
  - `src/components/BottomSheet.tsx` and `Popup.tsx`, with keyboard-safe height (dvh)
- **Tests** (Playwright):
  - A full workout: start, save sets, add an exercise by body part and search, add a new exercise, change cardio, finish with Watch numbers (R10 to R16).
  - Close and reopen mid-workout keeps saved sets and resumes (R17).
  - "Overhead DB Press" stays on one line at 390px, and nothing scrolls sideways (R11).
  - Changes made during the workout don't touch the template (R8).
  - Screenshot checks against the canvas for the log, set panel and Finish pop-up.
- **Done:** deployed. **Rick records a real workout on his phone: feedback round 1.**

### M3 Workouts tab (spec 3.2)
- **Files:**
  - `src/screens/workouts/WorkoutsList.tsx`: Edit, Duplicate, Delete, the two prompts, Create New Workout Template
  - `TemplateEditor.tsx`
  - `TemplateExercisePanel.tsx`: Type, Body part, Sets, Start with, Remove
- **Tests:**
  - The edit and delete prompts show the "recorded workouts are not changed" text (R5).
  - Duplicate creates "[name] copy" (R6).
  - An edited template is used by the next workout. Past workouts are unchanged (R5, R8).
  - Reordering by drag and by the move up and move down fallback.
- **Done:** deployed. Rick creates or edits a template on his phone.

### M4 Home, History, Past workout, Weight (spec 3.4 to 3.6)
- **Files:**
  - `src/screens/home/Home.tsx`: weight row, goal rings, activity chart with Time / Active Cal toggle, latest workout
  - `src/screens/history/History.tsx`: weight card with trend line, workouts by week with "N of M"
  - `PastWorkout.tsx`: the log reused read-only, with Edit
  - `src/screens/weight/Weight.tsx`
  - Small SVG chart components (no chart library)
- **Tests:**
  - History groups by week with the goal count (R19).
  - Past workout shows that date's sets, with Last as the session before it; Edit fixes a set (R20).
  - Weight on any day; the trend reflects new entries (R22).
  - Home rings match the goals (R18, R24).
- **Done:** deployed. **Feedback round 2.**

### M5 Menu and settings (spec 3.7 to 3.9, R26)
- **Files:**
  - `src/components/MenuPopup.tsx`
  - `src/screens/settings/WeeklyGoals.tsx`, `Profile.tsx`, `Units.tsx`, `About.tsx`
  - `src/components/InstallTip.tsx` (Add to Home Screen, shown once in Safari)
- **Tests:**
  - The Menu pop-up items and their order; tapping outside closes it (R23).
  - Turning a goal off hides it on Home and in History (R24).
  - Switching to kg shows converted values without changing stored data (R3).
  - The install tip shows once.
- **Done:** deployed.

### M6 Hardening
- **Work:**
  - The full acceptance-check pass, one check per R1 to R29 (section 5).
  - An accessibility pass: 44px buttons, contrast, labels on icon buttons (R29).
  - An offline check: airplane mode at the gym works.
  - The storage eviction check (flag F2): with the app on the Home Screen, confirm data survives more than 7 days without opening, and that the persist request is granted. Rick's phone over a week.
- **Done:** all checks pass. Rick starts the success-measure week (4 consecutive workouts across body parts and cardio, including one with template changes). **Feedback round 3.**

## 5. Requirement to test map

| Requirement | Checked by |
|---|---|
| R1, R2 exercises, Last | M1 unit tests; M2 end-to-end |
| R3 units | M1 unit; M5 end-to-end |
| R4 to R9 templates | M1 unit (R5, R9); M3 end-to-end |
| R10 to R17 workout log | M2 end-to-end, screenshots |
| R18 Home | M4 end-to-end |
| R19 to R21 History | M4 end-to-end |
| R22 Weight | M4 end-to-end |
| R23 to R25 Menu and settings | M5 end-to-end |
| R26 install | M0 manual on iPhone; M5 tip test |
| R27, R28 local data, model | M1 unit; network check (no outbound requests) in M6 |
| R29 touch and contrast | M6 accessibility pass |

## 6. Risks

| Risk | Mitigation |
|---|---|
| Safari clears stored data (F2) | Home Screen install, persist request, the M6 eviction check. Losing test data is accepted (F1). |
| iPhone keyboard covers bottom panels | Use dynamic viewport height (dvh) and keep fields in view, a lesson from Family Chief of Staff. Test number entry in the set and Finish panels on the real phone in M2. |
| Safari zooms in on inputs under 16px | All inputs 16px or larger. |
| Dragging to reorder is unreliable on touch | Move up and move down fallback. |
| Vercel 404 on deep links | `vercel.json` rewrite in M0, plus a direct-load test. |
| Schema changes after Rick has real data | Dexie versions with upgrade functions only. Never edit version 1 after M2 ships. |
| Scope creep during feedback rounds | Feedback that changes the spec becomes a spec revision or a new intent. Small fixes go in the current milestone. |

## 7. Not in this plan

Everything listed as out of scope in spec section 6. No backend, no auth, no analytics.

## 7b. Feedback round build (success-measure week, 2026-12-15)

Builds the approved items in intent/v1/feedback.md: 1, 2, 3, 4, 6 and 7. Item 5 (one side at a time) and item 8 (timed countdown) are future intents, not built here. Screens: design/feedback-round/ (approved PNGs and a README, captured from the canvas row "Feedback round"); build and screenshot-check against these. Work goes straight to main as part of the initial build (plan section 2), failing test first for anything that fixes a bug.

| Step | Item | Files | Tests |
|---|---|---|---|
| 1 Data | 1, 3, 4, 6 | `src/db/schema.ts` (workout entry gains optional `done` and `note`; not indexed, so no new Dexie version), `src/db/repo.ts` (`deleteWorkout` removes the workout and its sets in one transaction; `deleteWeight`; `setEntryDone`; `setEntryNote`) | Vitest: deleting a workout removes its sets and "Last" falls back to the session before; old entries without `done` or `note` read as not done and no note |
| 2 Set panel | 2, 3, 4 | `src/components/log/SetPanel.tsx`, `src/domain/sets.ts` | Vitest: `nextSetMarker` returns none when done. Playwright: unsaved rows show number and Last in the placeholder grey and an empty Today; Save set N and Done are equal width; Done closes without saving and the log drops the marker; the note saves as typed and survives a reload |
| 3 Log and Past workout | 3, 4 | `LogTable.tsx`, `src/screens/history/PastWorkout.tsx` | Playwright: a note shows on its own full-width line ("Note: ..."), wraps, and is not editable in the table; no note in the History list |
| 4 Delete workout | 1 | `PastWorkout.tsx`, `Popup.tsx` | Playwright: the link asks first; Cancel keeps it; Delete removes it, opens History, and updates the week count and Home |
| 5 Weight | 6 | `src/screens/weight/Weight.tsx` | Playwright: Saved (disabled) on a recorded date with the number unchanged; Update weight after a change; Save weight on a new date; Delete entry asks first; tapping an entry picks its date; opening on a day already recorded shows Saved |
| 6 History | 7 | `src/screens/history/History.tsx` | Playwright: Weight and Workouts headings (h2) with a divider; week labels are h3 |
| 7 Check and deploy | all | intent/v1/acceptance.md (R11, R12, R20, R22 rows) | Full Vitest and Playwright pass, screenshot checks against the canvas, 390px no sideways scroll; deploy the usual way and run Playwright against production |

New colour: a danger red for Delete workout and Delete entry (#B42318 on white, passes contrast). Placeholder grey for unsaved set rows is the existing muted-label token (#8B93A0), accepted for placeholders.

As built (2026-12-15), where the build departs from or adds to the steps above:
- The delete prompts use `ConfirmDialog.tsx` (the existing alertdialog), not `Popup.tsx`. It gains an optional subtitle and equal-width buttons. The danger red is a `danger` token in `src/styles/index.css`, so the Delete template prompt moves from #C2412D to #B42318 too.
- Done is cleared again by a new set saved or by + Add set, so the marker comes back when there is more to do. Editing a saved set keeps Done. Done with nothing saved does not mark the exercise.
- `deleteWorkout` only deletes a saved workout (Discard covers one being recorded), and moves the template's last use back to the workout before, so + opens the right template.
- The accessibility test leaves the placeholder rows (`data-placeholder`) out of the axe check, since #8B93A0 is below 4.5:1 and is accepted here for placeholders. The Weight list's selected row uses a darker teal (#1A6B65) for the change, to pass contrast on the highlight.
- The Weight entries become a list of buttons (was a table) with the selected date highlighted; the card is titled Entries, as on the canvas.
- Screens were checked against design/feedback-round/ from the Playwright screenshots in `test-results/feedback-round/`.

## 7c. Workout 2 feedback build (item 9, 2026-12-15)

Builds item 9 in intent/v1/feedback.md (R19, R20). Screens: design/feedback-round/ files 7, 8 and 9. Straight to main as part of the initial build.

| Step | Files | Tests |
|---|---|---|
| 1 Logged-only view | `src/screens/history/PastWorkout.tsx`, `LogTable.tsx` (a filter for entries with saved sets or cardio data; a section with none is hidden) | Vitest: the filter keeps exercises with sets or cardio data. Playwright: viewing hides an exercise with no sets and an empty section; Edit shows them again with the Log marker |
| 2 Section pencils in Edit | `PastWorkout.tsx` reuses `SectionEditPanel` and `AddExercisePanel` with the workout's id; subtitle "Changes apply to this workout only." | Playwright: in Edit, remove an empty exercise (no prompt), remove one with sets (asks, then deletes its sets), reorder, + Add exercise; the template is unchanged (R8); "Last" for a removed exercise falls back to the session before |
| 3 History count | `src/domain/history.ts` (or wherever the row count is built) | Vitest: the exercise count counts only exercises with saved sets |
| 4 Check and deploy | intent/v1/acceptance.md (R19, R20 rows) | Full Vitest and Playwright pass, screenshot checks against files 7 to 9; deploy the usual way and run Playwright against production |

As built (2026-12-15), where the build departs from or adds to the steps above:

- The filter is `loggedOnly` in `src/domain/entries.ts`, applied in `LogTable` through a `loggedOnly` prop. Cardio is saved as a set, so "sets or cardio data" is one check. A past workout with nothing logged shows "No sets were logged. Tap Edit to add them."
- Step 3 needed no code change: History already counted exercises from saved sets. A Vitest case now pins it.
- "Last falls back" is tested at the data layer (repo Vitest) and in Playwright (a later workout shows no Last for the removed exercise).
- `SectionEditPanel` takes a subtitle; `AddExercisePanel` gains a `workout` target ("Add to this workout", "In this workout"). `CardioPanel` takes `before`, so cardio added or changed in Edit prefills from the time before that workout (R20).
- Screens checked against design/feedback-round/ 7 to 9 from the Playwright screenshots in `test-results/feedback-round/`.
- 112 Vitest and 42 Playwright tests pass locally. Deployed to production 2026-12-15 at Rick's request (index-Bm2xex-x.js to index-CNZNwyI2.js; 14 deep routes 200; 42 Playwright tests pass against production).

## 7d. Design enhancement E1: One side at a time (2026-12-15)

Builds E1 (spec.md section 7b; R1, R11, R12, R28), path 4 of the playbook. Screens: design/e1-one-side/ (approved PNGs and a README with the behavior not visible in them). Straight to main as part of the v1 build.

| Step | Files | Tests |
|---|---|---|
| 1 Data | `src/db/schema.ts`: exercise gains optional `oneSide`; set gains optional `side` ('R' or 'L'). Neither is indexed, so no new Dexie version; old records read as two-sided with no side. `src/db/repo.ts`: `setOneSide(exerciseId, on)` | Vitest: old exercises and sets read unchanged; a one-side set saves with its side |
| 2 Domain | `src/domain/sets.ts`, `src/domain/last.ts`, `src/domain/format.ts`: group sets by set number and side; a set is done when both sides are saved; `nextSetMarker` and `panelRowCount` count sets, not side rows; Last per side (a set with no side fills both rows); format a set line as ×10, or ×10/8 when the sides differ (right first), for each type (weights 25 ×10/8, timed 0:20/0:25) | Vitest: grouping, done, marker, Last per side including old sets with no side, and every format case |
| 3 Set panel | `src/components/log/SetPanel.tsx`: a row per side with a small R or L tag; Save set N · Right, then the button moves to Left with the same numbers; unsaved side rows as grey placeholders; edit and delete per side row; Log each side link in the Add set row for other exercises (turns `oneSide` on) | Playwright: save Right then Left in two taps; the set counts once; edit and delete one side; Log each side switches the exercise on |
| 4 Log and Past workout | `LogTable.tsx`: R+L tag after the name (never wraps; the name truncates first); one line per set; ×10/8 when sides differ | Playwright: tag shows; Overhead DB Press rule still holds for two-sided names; a long one-side name stays on one line at 390px |
| 5 Exercise setup | `TemplateExercisePanel.tsx` and the New exercise form in `AddExercisePanel.tsx`: One side at a time switch (exercise-wide, like type and body part) | Playwright: switching it on in the template shows side rows in the next workout; the template's other fields are unchanged |
| 6 Check and deploy | intent/v1/acceptance.md (R1, R11, R12, R28 rows) | Full Vitest and Playwright pass, screenshot checks against design/e1-one-side/; deploy the usual way and run Playwright against production |

As built (2026-12-16), where the build departs from or adds to the steps above:

- Both sides of a set share its set number; `bySetOrder` puts right before left. `deleteSet` renumbers later sets only when no side of that set is left, so deleting one side keeps the other.
- Domain helpers in `src/domain/sets.ts`: `groupSets`, `completeCount`, `nextSide`, `sideOf`. `nextSetMarker` gained a `started` flag, so a set with only the right side saved shows "Set 1", not "Log". `formatSetLine` in `format.ts` writes each part once when the sides match: 25 ×10/8, 25/20 ×10 when weights differ, A60 ×10/8, ×10/8, 0:20/0:25.
- A set saved before Log each side has no side. In the set panel it stays one whole row with no tag, and the next set gets side rows. Last fills both side rows from it, as the README says.
- If right is deleted while left is kept, the next Save goes to that set's right side first.
- The switch is a shared `src/components/Switch.tsx`. Weekly goals now uses it too, with no visible change.
- The New exercise switch is in + Add exercise in a live workout and in Past workout Edit. The template editor's Add exercise uses the same panel, so it has the switch too.
- Screens checked against design/e1-one-side/ from the Playwright screenshots in `test-results/e1-one-side/`.

## 7e. Design enhancement E2: Timed exercise countdown (2026-12-15)

Builds E2 (spec.md section 7b; R12), path 4 of the playbook. Screens: design/e2-timed-countdown/ (approved PNGs and a README with the behavior not visible in them). Straight to main as part of the v1 build. If E1 (7d) is built first, include Start · Right and Start · Left; otherwise add them with E1.

| Step | Files | Tests |
|---|---|---|
| 1 Countdown logic | `src/domain/countdown.ts`: state from a start timestamp and a planned length (ready, running, stopped, at zero); time held; remaining | Vitest: remaining and held from timestamps, including a gap while the app was in the background; zero; Stop early; adjust after stop |
| 2 Ring | `src/components/CountdownRing.tsx` (SVG ring like the goal rings: track, clockwise progress, centre text) | Vitest or Playwright: progress share at 0, part and full; no dot drawn at 0 |
| 3 Set panel | `src/components/log/SetPanel.tsx` for the Timed type: ring between − and +; Start, Stop (ink), Restart; Save set N after Stop or zero; Done disabled while running; Start starts the workout (R10) | Playwright with a mocked clock: Start, run to zero, panel waits; Stop early saves nothing until Save; − and + adjust; Restart; Start starts the workout |
| 4 Beeps and screen awake | `src/hooks/useBeep.ts` (Web Audio, unlocked by the Start tap), `src/hooks/useWakeLock.ts` (Screen Wake Lock, released on Stop, zero or close) | Unit tests with mocks: three beeps in the last 3 seconds; wake lock requested and released. Rick checks sound and screen on his iPhone |
| 5 Check and deploy | intent/v1/acceptance.md (R12 row) | Full Vitest and Playwright pass, screenshot checks against design/e2-timed-countdown/; deploy the usual way and run Playwright against production |

As built (2026-12-16), where the build departs from or adds to the steps above:

- The beep hook is `useCountdownBeeps` in `src/hooks/useBeep.ts`: one 880 Hz beep on each of 3, 2 and 1 seconds left, reset for a Restart.
- The countdown keeps only its start time. A 200 ms tick, plus a check when the app comes to the front, works out the time left. At zero it switches to stopped at the full time and waits for Save.
- With no planned time (no start value, no Last, no set today) the ring shows 0:00 and Start is disabled until + sets a time.
- Edit on a saved timed set opens it held (stopped), with − and +, Restart and Save. Fixing a time needs no new run. This is not in the README; it keeps R12's "edit loads the set into the buttons".
- Restart runs the planned time again straight away. It does not go back to Ready.
- While running, the panel subtitle reads "Beeps for the last 3 seconds", as on the canvas.
- The Timed stepper with a typed seconds field is gone; − and + move in 5 second steps. The full-workout Playwright test now sets the time with − and + and runs the countdown under a mocked clock.
- The accessibility sweep (`e2e/hardening.spec.ts`) now covers the one-side set panel, the countdown's three states and the R+L tag.
- Screens checked against design/e2-timed-countdown/ from the Playwright screenshots in `test-results/e2-timed-countdown/`.
- Not yet checked on the phone: beeps while unlocked and locked, and the screen staying awake. Record the results in acceptance.md (R12).

Risk: Safari may not play sound while the phone is locked, and the Wake Lock API needs iOS 16.4 or later in a Home Screen app. Record what the phone actually does in acceptance.md.

## 7f. Workouts 3 to 5 feedback build (items 10 and 11, 2026-12-20)

Builds items 10 and 11 in intent/v1/feedback.md (R12, R16, R20, R28), path 3 of the playbook. Screens: design/feedback-round/ files 10 to 13 and the README section "Items 10 and 11". Straight to main as part of the v1 build.

| Step | Item | Files | Tests |
|---|---|---|---|
| 1 Exercise settings from a workout | 10 | `SetPanel.tsx`: settings button (sliders, aria-label "Exercise settings") beside Close; remove the Log each side link. Reuse the template exercise panel's fields in a sheet opened from the set panel: Type (disabled while the exercise has sets saved today), Body part, One side at a time. Saves to the exercise | Playwright: open settings from a set panel, switch One side on, the next set shows R and L rows; Type is disabled after a set is saved; the template's sets and start values are unchanged |
| 2 Workout name, data | 11 | `src/db/schema.ts`: workout gains optional `name` (not indexed, so no new Dexie version); `repo.ts`: set it when a workout starts from a template, `setWorkoutName` | Vitest: a new workout takes the template name; Blank workout has none; old workouts read their template name as before |
| 3 Workout name, screens | 11 | `FinishPopup.tsx`: Workout name as the first field, prefilled. `PastWorkout.tsx`: in Edit the title becomes the name field. A shared `workoutTitle()` for Past workout, History rows and Home's Latest workout: name, else template name, else "Workout" | Playwright: rename in Finish and see it in History and Home; rename in Past workout Edit; the template's name never changes (R8) |
| 4 Check and deploy | 10, 11 | intent/v1/acceptance.md (R12, R16, R20, R28 rows) | Full Vitest and Playwright pass, screenshot checks against files 10 to 13; deploy the usual way and run Playwright against production |

Not in this build: item 12 (portrait lock), deferred to the Native iOS app intent.

As built (2026-12-20), where the build departs from or adds to the steps above:

- The shared fields are `src/components/ExerciseFields.tsx` (Type, Body part, One side at a time), used by the template exercise panel and the new `src/components/log/ExerciseSettingsPanel.tsx`. Save or Close goes back to the set panel.
- One side at a time can now be switched off during a workout, which the old link could not do. Sides already saved stay as side rows and count as one set, not two (`doneSetCount` in `src/domain/sets.ts`).
- Switching One side keeps numbers entered but not saved. Changing Type starts the panel's numbers again.
- The settings button is disabled while a countdown runs, like Done.
- In Past workout Edit, Type is locked while that workout has saved sets for the exercise.
- The name is copied from the template when the workout starts and follows the Template dropdown. An emptied name goes back to the template's name, or to "Workout" for a Blank workout. Older Blank workouts now show "Workout".
- `setOneSide` in `repo.ts` is gone; settings use `updateExercise`.
- To match the approved screens: the Finish pop-up's corner button is an X, Discard workout is grey and underlined, the note hint reads "Add a note for this exercise today", and the Past workout Edit help text is the shorter one, which no longer mentions the section pencils.
- The new tests are in `e2e/settings-and-name.spec.ts`. The accessibility sweep also covers Exercise settings and Past workout Edit.

## 7g. Name a workout from the log (item 13, 2026-12-20)

Follow-up to item 11 (R10, R16). Rick approved the wording 2026-12-20, with a screenshot of the built screen in place of a canvas screen. Straight to main as part of the v1 build.

| Step | Files | Tests |
|---|---|---|
| 1 Name rules | `src/domain/history.ts`: `ownName()`, a name that is not the template's. `repo.ts`: `switchTemplate` keeps it | Vitest: a typed name stays when the template changes; emptied, it follows the template again |
| 2 Log title | `WorkoutLog.tsx`: title with a pencil opens the field. `src/components/WorkoutNameField.tsx` is shared with Past workout Edit | Playwright: name before Start and during; kept after a reload and a template switch; a long name stays on one line; Finish is prefilled |
| 3 Check and deploy | intent/v1/acceptance.md (R10, R16 rows) | Full Vitest and Playwright pass; Rick signs off the screenshot; deploy the usual way |

As built (2026-12-20): the field opens with the template's name, so it can be added to. Enter or a tap elsewhere closes it. A typed name identical to the template's counts as the template's name.

## 8. Revision notes

- 2026-12-21: Sections 7f and 7g accepted by Rick, and Build closed. The M6 storage check (F2) was closed by Rick without running it: on-phone storage is temporary until the cloud data intent is built, and the test would delay progress (acceptance.md). This plan is complete.
- 2026-12-20: Section 7g added and built (item 13). 145 Vitest and 53 Playwright tests pass locally. Rick approved the screenshots. Deployed 2026-12-20 at Rick's request (index-CNMuPM0B.js to index-BCjBVStH.js; 11 deep routes 200; 53 Playwright tests pass against production).
- 2026-12-20: Section 7f built, with the departures listed under "As built". 144 Vitest and 52 Playwright tests pass locally. Deployed 2026-12-20 at Rick's request (index-CMuTiV8Y.js to index-CNMuPM0B.js; 11 deep routes 200; 52 Playwright tests pass against production).
- 2026-12-20: Section 7f added: build steps for items 10 and 11 from workouts 3 to 5 (Rick approved the spec wording and the canvas screens).
- 2026-12-16: Sections 7d (E1) and 7e (E2) built, with the departures listed under each "As built". 138 Vitest and 48 Playwright tests pass locally. Deployed to production 2026-12-16 at Rick's request (index-CNZNwyI2.js to index-CMuTiV8Y.js; 11 deep routes 200; 48 Playwright tests pass against production). Tested and accepted by Rick on his iPhone 2026-12-16.
- 2026-12-15: Section 7e added: build steps for design enhancement E2, timed exercise countdown (Rick approved the spec wording and the canvas screens).
- 2026-12-15: Section 7d added: build steps for design enhancement E1, one side at a time (Rick approved the spec wording and the canvas screens).
- 2026-12-15: Section 7c built, with the departures listed under "As built". 112 Vitest and 42 Playwright tests pass locally. Deployed to production at Rick's request (index-Bm2xex-x.js to index-CNZNwyI2.js; 14 deep routes 200; 42 Playwright tests pass against production). Tested and accepted by Rick on his iPhone 2026-12-15.
- 2026-12-15: Section 7c added: build steps for item 9 from workout 2 (Rick approved the spec wording and the canvas screens).
- 2026-12-15: Section 7b built: approved by Rick (go-ahead to build), with the departures listed under "As built". 108 Vitest and 41 Playwright tests pass locally. Deployed to production at Rick's request (index-BKI7flui.js to index-Bm2xex-x.js; 9 deep routes 200; 41 Playwright tests pass against production). Tested and accepted by Rick on his iPhone 2026-12-15.
- 2026-12-15: Section 7b added: build steps for the approved feedback items 1, 2, 3, 4, 6 and 7 (Rick approved the spec wording and the canvas screens).
- 2026-12-14: Build session wrapped up by Rick. Development of M0 to M6 is complete; Build formally closes after the success-measure week and its feedback round, run in a new session from SDLC.md "Resume here". Carried forward: F2 storage check, REVIEW.md before the first post-v1 PR.
- 2026-12-14: M3, M4, M5 and M6 accepted by Rick. Build stays open for the success-measure week: Rick records live workouts and his bug and usability fixes are made directly on main as part of the initial build (section 2), logged in `intent/v1/feedback.md`. New intents after v1 use a branch and a pull request each. The 8-day storage check (F2) is carried forward past Build.
- 2026-12-14: M6 phone checks (Rick): airplane mode and the keyboard over panels pass. The 8-day storage check (F2) is deferred, since it needs the app left unopened for 8 days and the success-measure week needs it opened; it is carried forward. The success-measure week starts now and is monitored.
- 2026-12-14: M6 hardening, automated part, done; deployed to production at Rick's request (index-CwfHiYJW.js to index-BKI7flui.js; 7 deep routes 200; 37 Playwright tests pass against production, including the accessibility sweep and the no-network check). `intent/v1/acceptance.md` maps R1 to R29 to their tests; all pass (100 Vitest, 37 Playwright). New `e2e/hardening.spec.ts`: an accessibility sweep with axe-core (new dev dependency `@axe-core/playwright`, WCAG 2.1 A and AA) plus 44px targets, 16px inputs and no sideways scroll on 20 screens, panels and prompts (R29); an offline test with the network cut after the first load; and a check that every request stays on the app's own address (R27). The sweep found seven issues, all fixed (listed in acceptance.md). The visible change: section headers in the workout log are 44px tall instead of the canvas's 28px, so their pencils meet R29. Open, on Rick's phone: the 8-day storage check (F2), airplane mode, the keyboard over panels, and the success-measure week.
- 2026-12-14: M5 Menu and settings built and tested; deployed to production at Rick's request (index-38h7wvcg.js to index-CwfHiYJW.js; 8 deep routes 200; 34 Playwright tests pass against production). Vitest: 100 tests (4 new: the install tip's show rule and Home Screen detection, goal target parsing). Playwright: 34 tests, 6 new: the Menu's items in order, each opening its screen, and tap outside to close (R23); a goal turned off is hidden on Home and History shows the plain count, with new targets and a Monday week start (R24); kg and km show converted values and switching back shows the stored numbers unchanged (R3); the Profile name in Home's greeting and About's version and data line (R25); the install tip shows until dismissed and never in the Home Screen app (R26). Details that go beyond or change the M5 plan:
  - The Menu is a list of links (role menu). Tapping an item opens its screen and closes the Menu.
  - Weekly goals, Profile and Units each have a Save button and show "Saved." A goal that is on needs a whole number above zero. A goal that is off keeps its last target for when it is turned back on.
  - The install tip is a card at the top of Home, not a pop-up, so it never blocks the screen. It shows until "Got it" is tapped (the plan said "shown once"), and never inside the Home Screen app.
  - About adds two lines beyond R25: "There is no account, no server and no analytics." (R27), and whether Safari has agreed to keep the app's data, so F2 can be checked on the phone.
  - The version comes from package.json (0.1.0) with the build date. Weekly goals replaces the M4 placeholder at /goals.
  - Extra files: `src/screens/settings/SettingsPage.tsx`, `src/domain/install.ts`, `src/globals.d.ts`. `parseTarget` lives in `src/domain/goals.ts`.
- 2026-12-14: M4 Home, History, Past workout and Weight built and tested; deployed to production at Rick's request (index-CumrcXA2.js to index-38h7wvcg.js; 7 deep routes 200; 28 Playwright tests pass against production). Vitest: 96 tests (15 new: week grouping and labels, activity per day, weight stats, rows and ranges; Past workout Last is the session before it; editing a saved workout keeps it saved). Playwright: 28 tests, 3 new, run with the browser clock fixed to chosen days: History by week with "N of M" and Past workout read-only, then Edit (R19, R20); Home rings, chart toggle and week arrows, latest workout (R18, R24); weight on any day, starting from the last entry, reflected on Home, History and the list (R22). Screenshots checked against the canvas (HomeE, History, PastWorkout, Weight). Details that go beyond or change the M4 plan:
  - Home leaves out the canvas's notification bell and the line "One more workout by Saturday hits all three": neither is in R18, and the line reads as a suggestion (F5). The greeting uses the Profile name once M5 adds it; until then it says "Good afternoon" alone.
  - Edit goals opens a placeholder until M5 builds Weekly goals.
  - History's "N exercises" counts exercises with at least one saved set. With the workouts goal off, the count reads "N workouts".
  - Past workout is read-only until Edit. Edit opens the same set and cardio panels and adds "Edit Watch numbers". It does not add, remove or reorder exercises. The set panel's column shows the workout's date.
  - Weight: the date is a date field (any day up to today). Picking a day already recorded starts from that entry, to fix it. The canvas's "vs last week" is "vs previous" (the entry before), since weigh-ins are on any day.
  - Past workout and Weight keep the bottom bar.
  - Extra files: `src/domain/history.ts`, `src/components/charts.tsx` (rings, trend line), `src/components/WeightTrendCard.tsx`, `src/hooks/useNow.ts`, `src/screens/goals/GoalsPlaceholder.tsx`. Repo adds `setsForWorkouts`.
- 2026-12-14: Git workflow decided by Rick (section 2). M0 to M3 were committed to main without pull requests, which departed from the playbook's Deploy gate; Rick accepted that for v1 and set branches with one PR each for every change after v1.
- 2026-12-14: Feedback round 2 (Rick, on iPhone): when adding a new exercise, the keyboard covered the bottom of the Add exercise panel. Browser test first (`e2e/keyboard.spec.ts`): the viewport is set to 390 x 460, the room left above the keyboard, and the search field and the Add button must be fully visible without scrolling, in the log and the template editor. It failed as reported, then passed after the fix: the New exercise block moves right under the search field (it was below the list), the hint under the list is hidden while a new name is typed, the block and its button are more compact (44px button), and bottom sheets drop the home-bar margin while the keyboard is up and keep a 12px gap above them on short screens. 81 Vitest, 24 Playwright. Deployed to production at Rick's request (index-DVa_KjJk.js to index-CumrcXA2.js; 24 Playwright tests pass against production).
- 2026-12-14: M3 Workouts tab built and tested; deployed to production at Rick's request (asset index-BoGT23Id.js to index-DVa_KjJk.js; 5 deep routes 200; 22 Playwright tests pass against production). Vitest: 81 tests. Playwright: 22 tests, 7 new: the list (R4), the Edit and Delete prompts with the "not changed" text (R5), Duplicate (R6), editing a template (sets, start weight, remove, move up fallback, drag, add) and starting the next workout from it with history intact (R5, R7, R8), creating a template with cardio, the unsaved-changes prompt, and drag in the log's section editor. Screenshots checked against the canvas (TplList, TplEdit). Details that go beyond or change the M3 plan:
  - Drag to reorder uses @dnd-kit (core 6, sortable 10) with a handle on each row, one list per section, so exercises move only within their section. Shared by the template editor and the log's section editor (R13). Move up and Move down sit in the template exercise panel as the fallback.
  - The template editor changes a draft; nothing is saved until Save template, which writes the name, list and exercise changes in one transaction (`saveTemplateEdit`). Leaving with unsaved changes asks first.
  - Type and Body part in the panel change the exercise itself (R1: stored once), so the change shows everywhere it is used; the panel says so. Cardio rows choose the cardio type instead, as in the log.
  - A start value is one number suited to the type (R7). In the set panel it replaces that number only; reps and the rest still come from last time.
  - The editor hides the bottom bar, as on the canvas. Routes: /workouts/new and /workouts/:id.
  - Add exercise is shared by the log and the editor ("Add to today" or "Add to template").
  - Extra files: `src/components/Sortable.tsx`, `ConfirmDialog.tsx`, `Toast.tsx`, `src/domain/templates.ts`. TemplateExercisePanel lives in `src/screens/workouts/`.
- 2026-12-14: Rick resolved the M2 carry-forward items: (1) the panels with the keyboard look fine on his phone so far; he will report more detail later if needed. (2) Up and down buttons now, drag handles in M3: accepted. (3) History placeholder until M4: acknowledged. (4) Starter body parts and goal placeholders: acceptable for now. Testing approach (Rick): he tests each milestone's functions on the phone without a real workout, and does one complete test with a personal workout when the full version is ready, so small fixes are caught before that session rather than during it.
- 2026-12-14: M2 accepted by Rick. Deviation from the M2 "done" line: Rick will give feedback from real workouts at the end of Build rather than after M2; the changes he asked for while testing (Start workout, Discard workout, Add exercise in the section editor) count as feedback round 1. Still open and carried forward: (1) the panels with the iPhone keyboard open are not yet checked on the real phone (M6 at the latest); (2) drag handles for reordering arrive in M3, shared with the template editor; (3) Save workout opens History, still a placeholder until M4; (4) the starter body parts and goal placeholders from M1 stand until M5.
- 2026-12-14: Feedback round 1 change (Rick): + Add exercise in the section editor (spec R13 revised). It opens Add exercise with the section preset (Cardio opens the cardio panel); closing returns to the section editor, with the new exercise last. Browser test first (72 Vitest, 15 Playwright). Deployed at Rick's go-ahead (bundle index-BoGT23Id.js; was index-Psni0oaX.js); all 15 browser tests pass against production.
- 2026-12-14: Rick confirmed on his iPhone that the update arrived and that Start workout, Finish workout and Discard workout work as asked. M2 stays open until he records a full real workout.
- 2026-12-14: Feedback round 1 change (Rick): Discard workout in the Finish pop-up (spec R16 revised). `discardWorkout` deletes an unsaved workout and its sets; saved workouts are never discarded. It asks first when sets are saved (Claude's safeguard; Rick can overrule). Tests first: 2 unit, 1 browser (72 Vitest, 14 Playwright in all). Deployed with the version 2 upgrade and update fix below at Rick's go-ahead (bundle index-Psni0oaX.js; was index-BwOF9vhV.js); all 14 browser tests pass against production.
- 2026-12-14: Rick did not see the Start workout change on his phone after two reopens. Two fixes, tests first: (1) Dexie schema version 2, same tables, with an upgrade that turns started workouts with no saved sets (left by the M2 version, which started a workout on open) back into set-up; (2) the app registers its service worker in code, reloads itself once a new version is ready, and checks for updates whenever it comes back to the front. 70 Vitest and 13 Playwright tests pass.
- 2026-12-14: Feedback round 1 change (Rick): set up before starting (spec R10 revised). Workouts gain a `draft` status (no index change, so Dexie schema version 1 stands). + opens a draft from the template used last time; the timer shows 00:00 and the button says Start workout; Start sets the start time and the button becomes Finish workout. Saving a set before Start starts the workout then. A started workout with nothing saved after 12 hours goes back to set-up when the log opens; this replaces the M2 rule that restarted the timer of an empty workout. Tests written first: 4 unit tests and 2 browser tests (69 Vitest, 12 Playwright in all). Deployed to production at Rick's go-ahead (bundle index-BwOF9vhV.js; was index-Do9XJkNI.js); all 12 browser tests pass against it.
- 2026-12-14: M2 Workout log deployed to production at Rick's go-ahead (bundle index-Do9XJkNI.js; was index-Dc8OBwhC.js). All 10 Playwright tests pass against https://yafa-fitness.vercel.app, and deep routes load directly. Waiting on Rick's real workout (feedback round 1). Built and tested locally first: Vitest: 66 tests. Playwright: 10 tests, including a full workout (template, sets of each type, edit, add by body part and search, new exercise, cardio type change, section pencil, Finish with Watch numbers, then Last and the unchanged template next time), closing mid-workout (R17), and one-line names at 390px. Screenshots of the log, set panel, Add exercise, cardio panel and Finish pop-up were checked against the canvas. Details that go beyond or change the M2 plan:
  - The log hides the bottom bar, as on the canvas (back arrow to Home, Finish workout fixed at the bottom).
  - + opens the template used last time, or Blank workout the very first time. The Template dropdown refills the list; exercises with saved sets stay.
  - An active workout with no saved sets restarts its timer when the log opens, so an accidental open does not show a day-long workout later.
  - A template's "last used" time is set when the workout is saved, not when the log opens (R4).
  - Cardio is one row. Changing its Type or treadmill workout in the cardio panel switches the row to that cardio's own exercise, so Last is "the last time of that type" (R15). New cardio types are kept as Cardio exercises. Cardio exercises are not listed in Add exercise; Section Cardio opens the cardio panel.
  - The set panel's big numbers can also be typed, since there is no default starting weight (R9). Steps: 5 lb (2.5 kg), 1 rep, 5 seconds. "+ Add set" adds a planned row for today.
  - Exercises already in today's list show as "In today's list" in Add exercise and cannot be added twice.
  - Removing an exercise that has saved sets asks first, and deletes those sets.
  - Section pencil reorders with move up and move down buttons only. Drag handles (@dnd-kit) come in M3 with the template editor, shared by both.
  - Changes to today's list name the exercise and run in one database transaction, after a test caught quick taps working from a stale copy.
  - Extra files: `src/components/Field.tsx` (select, button), `src/components/log/SectionEditPanel.tsx`, `src/hooks/useKeyboardInset.ts` (sheets sit above the iPhone keyboard), `src/domain/entries.ts`, `cardio.ts`, `sets.ts`, `timer.ts`.
  - The keyboard behaviour of the panels still needs checking on the real phone (plan section 6).
- 2026-12-14: M1 accepted by Rick. The proposed starter body parts and placeholder goal targets stand until he changes them.

- 2026-12-14: M1 Data and core logic done. Vitest: 43 tests pass (the six M1 checks plus set editing, duplicate, blank workout, weight and settings). A new Playwright test confirms real WebKit seeds the starter data on first open with no errors (7 browser tests in all). No new screens. Details that go beyond or change the M1 plan, none of which change scope:
  - Templates store one ordered `entries` list with a section on each entry, the same shape as a workout, instead of a `sections` field (data model table updated). Workout entries also copy sets and start, so a workout never reads its template again (R5, R8).
  - Sets also store `treadmillWorkout`, `cardioName` (cardio "Other") and `updatedAt`.
  - Cardio rows in the starter templates are exercises of type Cardio named as Rick wrote them ("Treadmill - Hill Intervals", "Treadmill - Walk/jog Intervals"). M2 decides how the cardio panel's Type and workout dropdowns map onto them.
  - Body parts for the 19 starter exercises were proposed by Claude, since the starter list did not give them: Stretch, Jumping Jacks and both treadmill rows Full body; Plank and Side Plank Other; the rest as their names suggest. Rick to confirm.
  - Weekly goal targets start at 3 workouts, 150 minutes and 1,500 Active Calories, all on, as placeholders until Rick enters his own in M5 (R24).
  - "Last" orders workouts by start time, not by when a set was saved, so fixing an old workout later (R20) does not make it "Last". Only finished workouts count.
  - A weight saved twice on the same day replaces the first entry.
  - Extra file: `src/db/init.ts` opens the database (seeding it on first launch) and asks for persistent storage; `src/main.tsx` calls it at startup.

- 2026-12-14: The Home Screen name and page title are now "YAFA Fitness" (were "YAFA"), at Rick's request, to match the address.
- 2026-12-14: Production address changed to https://yafa-fitness.vercel.app at Rick's request, before any data was entered. Vercel had auto-assigned yafa-rouge.vercel.app because yafa.vercel.app belongs to another account; that alias was removed. Data on the phone is tied to the address, so the address should not change again without a plan to move data.
- 2026-12-14: M0 Scaffold done and deployed to Vercel project `yafa` (address changed to yafa-fitness.vercel.app, see the note above; yafa.vercel.app was already taken). Lint, Vitest (3 tests), Playwright (6 tests, WebKit at 390 x 844) and the production build pass; the Playwright suite also passes against production, and deep routes load directly there. Details that go beyond the M0 file list, none of which change scope:
  - TypeScript is pinned to 6.0, because typescript-eslint does not yet support TypeScript 7.
  - React Router is version 8 (the current release).
  - `vercel.json` also sets `framework: vite` and `outputDirectory: dist`. The new project did not detect Vite on its own, and the first deploy failed.
  - Extra files: `src/routes.ts` (paths), `src/components/AppShell.tsx` (page frame), `Placeholder.tsx`, a placeholder `MenuPopup.tsx` (tap outside closes it; its items come in M5), a Page not found screen, `pwa-assets.config.ts` (icons generated from `public/favicon.svg`) and a Vitest check of the bottom bar order.
  - The bottom bar shows on every screen for now, including the workout log. M2 decides whether the log hides it.
  - Fonts come from Fontsource packages and are precached by the service worker, so the app works offline.
- 2026-12-12: Approved by Rick, including the technical decisions in section 2. M0 on hold until Rick says go.
- 2026-12-12: First draft for Rick's approval.
