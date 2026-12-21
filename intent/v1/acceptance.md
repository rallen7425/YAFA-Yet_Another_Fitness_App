# YAFA v1: acceptance checks (M6)

- Status: automated checks pass (2026-12-14). Phone checks: offline and keyboard pass; the success measure is met (2026-12-20). v1 accepted and Build closed by Rick 2026-12-21; the storage check (F2) was closed as an accepted risk, not tested.
- Source: spec.md R1 to R29, plan.md section 5.
- Run: `npm test` (Vitest, 145 tests) and `npm run test:e2e` (Playwright, WebKit at 390 x 844, 53 tests; updated 2026-12-20 for plan 7g). Both also run against production with `E2E_BASE_URL=https://yafa-fitness.vercel.app`.

## Requirements

| Req | What is checked | Test | Result |
|---|---|---|---|
| R1 | An exercise is stored once and shared by templates; adding a name that exists returns the stored one; One side at a time is set on the exercise, in New exercise and the template panel (E1, 2026-12-16) | repo: "stores shared exercises once, used by both templates (R1)", "returns the existing exercise for a name already stored (R1)", "switches an exercise on and saves each side…"; e2e: "the template switch turns side rows on…", "New exercise in + Add exercise has the One side at a time switch" | Pass |
| R2 | Last is the most recent time in any workout, even if skipped in the last session of the template (the Lat Pulldown case) | repo: "shows the most recent time in any workout…"; e2e: "records a full workout from a template (R10 to R16)" | Pass |
| R3 | lb and miles by default; kg and km show converted values; stored values never change | units unit tests; repo: "starts with lb, miles and a Sunday week"; e2e: "Units: kg and km show converted values; stored values do not change" | Pass |
| R4 | Template list with summary and last used | e2e: "lists the templates with Edit, Duplicate and Delete (R4)"; repo: "records when a template was last used" | Pass |
| R5 | Edit and Delete prompt with the exact note; editor repeats it; recorded workouts unchanged | e2e: "Edit and Delete prompt first…", "an edited template is used by the next workout; recorded history stays"; repo: "leaves a recorded workout unchanged when its template is edited or deleted" | Pass |
| R6 | Duplicate makes "[name] copy" | e2e: "Duplicate creates “[name] copy”"; repo: "duplicates as \"[name] copy\"" | Pass |
| R7 | Editor: name, sections, type, sets, start values, drag and move, add, remove, save | e2e: "an edited template is used by the next workout…", "creates a new template…", "leaving the editor with unsaved changes asks first" | Pass |
| R8 | Changes while recording never change the template | repo: "changing today’s list does not touch the template (R8)"; e2e: full workout test checks the template afterwards | Pass |
| R9 | Starter templates loaded once, in Rick's order, 2 strength sets, 1 warm-up set, no weights | repo: seed tests; e2e: "seeds the starter templates on first open, without errors" | Pass |
| R10 | + opens the log; set-up until Start; Start then Finish (revised in feedback round 1); name the workout from the title (item 13, 2026-12-20) | e2e: "sets up the workout before Start…", "saving a set before Start starts the workout", "name the workout before Start and during it…"; repo: "a typed name stays when the template changes…" | Pass |
| R11 | Exercise, Last, Today table, one line per set; long names on one line at 390px; note on its own line; no marker once Done (2026-12-15); R+L tag, ×10/8 when sides differ (E1, 2026-12-16) | e2e: "long names stay on one line and nothing scrolls sideways at 390px (R11)", "set panel: placeholder rows, Note, Save set N and Done", both e2e/one-side.spec.ts workout tests; format unit tests: formatSetLine | Pass |
| R12 | Set panel: steppers prefilled from last time, Save set N and Done, unsaved rows as placeholders, Note, edit and delete, add set (revised 2026-12-15); a row per side, Save set N · Right then Left (E1, 2026-12-16); settings button for Type, Body part and One side at a time, Type locked once a set is saved (item 10, 2026-12-20); countdown ring with Start, Stop, Restart and Save, correct after sleep (E2, 2026-12-16) | e2e: full workout test, "set panel: placeholder rows, Note, Save set N and Done", e2e/one-side.spec.ts, e2e/countdown.spec.ts, e2e/settings-and-name.spec.ts (settings tests); repo: "Done marks an exercise for today…", "saves an exercise note as typed…", "overwrites an edited set and renumbers after a delete (R12)"; sets, countdown, CountdownRing and countdown hook unit tests | Pass. E1 and E2 accepted by Rick on his iPhone 2026-12-16. Countdown confirmed working on Rick's iPhone in real workouts (Rick, 2026-12-20). Beeps while the phone is locked not separately tested. |
| R13 | Section pencil: remove, reorder (drag and buttons), add (revised in feedback round 1) | e2e: "drags an exercise in the section editor of the log (R13)", "the section pencil can add an exercise…"; repo: "moves and resizes by exercise…" | Pass |
| R14 | Add exercise: section, body part filter, search, new exercise | e2e: full workout test; keyboard tests (log and template editor) | Pass |
| R15 | Cardio panel: type, time, distance; Last by type | e2e: full workout test; repo: "cardio saves to the exercise for its type, and Last follows the type (R15)" | Pass |
| R16 | Finish pop-up with optional Watch numbers; Keep going; Discard (revised in feedback round 1); Workout name first, prefilled (item 11, 2026-12-20) | e2e: full workout test, "Discard workout throws away an unfinished workout", e2e/settings-and-name.spec.ts (name tests); repo: discard and workout name tests | Pass |
| R17 | Saved sets survive closing the app | e2e: "keeps saved sets when the app is closed mid-workout (R17)"; repo: "keeps saved sets and resumes the active workout…" | Pass |
| R18 | Home: weight row, goal rings, activity chart with toggle, latest workout with All | e2e: "Home shows weekly goal rings, the activity chart and the latest workout", "records weight on any day…" | Pass |
| R19 | History: Weight and Workouts headings with a divider; weight card with trend; workouts by week with "N of M"; exercise count counts only exercises with saved sets (2026-12-15) | e2e: "History groups workouts by week with the goal count…", "History has Weight and Workouts headings with a divider", "Past workout hides unlogged exercises…"; history unit tests | Pass |
| R20 | Past workout: tiles, date column, Last is the session before, Edit with the same panels, notes, Delete workout (2026-12-15); viewing hides unlogged exercises and empty sections, Edit shows all with section pencils (2026-12-15); in Edit the title is the name field (item 11, 2026-12-20) | e2e: same History test, "Past workout shows notes read-only and deletes a workout after asking", "Past workout hides unlogged exercises; Edit shows them all with section pencils"; repo: "removing an exercise from a saved workout…"; entries unit tests: past workout view; repo: "Delete workout removes it and its sets…"; repo: "Past workout: Last is the session before it…", "editing a set in a saved workout keeps it saved…"; e2e/settings-and-name.spec.ts (name tests); history unit tests: workout title | Pass |
| R21 | No per-exercise history view | By design: no such route or screen exists | Pass |
| R22 | Weight on any day, starts from the last entry, Save / Saved / Update weight, Delete entry, tap an entry to pick its date (revised 2026-12-15) | e2e: "records weight on any day; Home, History and the list follow", "Weight: Save, Saved, Update and Delete entry follow the date"; repo: "keeps one weight per day, newest first (R22)" | Pass |
| R23 | Menu items in order; tap outside closes | e2e: "the Menu lists its items in order, opens each, and closes when tapped outside (R23)"; BottomBar unit test | Pass |
| R24 | Three goals with targets, on or off, week start; Home and History use them | e2e: "Weekly goals: targets, on/off and week start drive Home and History"; goals unit tests | Pass |
| R25 | Weekly goals, Profile (name), Units, About (version and data line) | e2e: the Weekly goals, Units, and "Profile name greets on Home; About shows the version…" tests | Pass |
| R26 | Installable web app; tip on adding to the Home Screen | e2e: "serves the web app manifest…", "registers the service worker…", tip tests (2); Rick installed it on his iPhone in M0 | Pass |
| R27 | Data only on the phone; no account, server or analytics | e2e: "sends nothing off the phone: every request stays on the app’s own address (R27)", "works offline once opened…" | Pass |
| R28 | Records per the data model, with ids and update times; schema changes by upgrade; exercise `oneSide` and set `side` are optional and not indexed, so no new version (E1, 2026-12-16); the same for workout `name` (item 11, 2026-12-20) | repo tests, including "old exercises and sets read unchanged, with no side", and the workout name tests; upgrade test (version 1 to 2) | Pass |
| R29 | Touch at 390px, 44px targets, contrast | e2e: "every screen and panel passes the accessibility checks (R29)": axe (WCAG 2.1 A and AA, contrast included), 44px targets, 16px inputs, no sideways scroll, on 20 screens, panels and prompts | Pass |

## Fixed in this pass (R29)

The accessibility sweep found these. All are fixed and the sweep passes:
- Log rows were 41px tall; now at least 44px.
- Section header pencils were 28px tall; the headers are now 44px.
- Home's Time / Active Cal toggle and Weight's range buttons were 36px; now 44px.
- Weekly goals switches were 32px; now a 44px target around the same switch.
- The weight date field used 15px text, which makes Safari zoom in; now 16px.
- Two small blue labels on tinted backgrounds were below contrast guidance; now the darker blue.
- The weight row on Home and the weight card in History had spoken names that did not match their visible text; they now use the visible text.

## Checks on Rick's phone (closed)

| Check | How | Status |
|---|---|---|
| Storage is kept (F2) | Menu, About YAFA: the last line should read "Safari has agreed to keep this app’s data." Then leave YAFA unopened for 8 days and confirm the data is still there. | Deferred (Rick, 2026-12-14): needs 8 days without opening the app, which the success-measure week rules out. Closed without testing (Rick, 2026-12-21): on-phone storage is temporary until the cloud data intent is built, and the test would delay progress. Accepted risk until then. |
| Offline at the gym | Turn on airplane mode, open YAFA from the Home Screen, record a set, finish. | Pass (Rick, 2026-12-14, on the M5 build) |
| Keyboard over panels | While typing a weight, a cardio time, a new exercise name or the Watch numbers, the field and its button stay in view. | Pass (Rick, 2026-12-14, on the M5 build) |
| Success-measure week | 4 consecutive workouts across body parts and cardio, one with template changes (plan M6 Done). | Met (Rick, 2026-12-20): five workouts, Dec 14 to 19 (feedback.md) |
