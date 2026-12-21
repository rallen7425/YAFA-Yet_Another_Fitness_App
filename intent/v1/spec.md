# Spec: YAFA (Yet Another Fitness App), first version

- Author: Claude (agentic AI), from design sessions with Rick Allen
- Status: Accepted 2026-12-12 by Rick Allen
- Date: 2026-12-12
- Implements: intent/v1/intent.md (accepted 2026-12-12)
- Design canvas: https://claude.ai/artifact/XjJfzfvfujDH9nYGgkvatd (screen names below refer to its artboards)
- Starter templates: design/STARTER-TEMPLATES.md

## 1. Summary

v1 is a web app used on Rick's iPhone, added to the Home Screen, with all data stored on the phone. It does four things:
1. Record a workout from a starting template, changing the list freely for the day, with the last time each exercise was done shown next to today.
2. Manage workout templates.
3. Record weight on any day and show its trend.
4. Show progress against weekly goals and a history of workouts.

No account, no cloud, no meals, no automatic Watch data.

## 2. Screens and navigation

Bottom bar on the main screens: **Home, Workouts, +, History, Menu**.
- **+** starts a workout directly (no menu).
- **Menu** opens a pop-up over the current screen, not a page.

| Screen | Canvas artboard | Reached from |
|---|---|---|
| Home | HomeE | App open; Home tab |
| Workout log | TableD1 | + button |
| Set panel | TableD2 | Tap an exercise in the log |
| Cardio panel | TableD3 | Tap the cardio row, or Add exercise with section Cardio |
| Add exercise panel | AddExercise | "+ Add exercise" line in the log |
| Finish pop-up | FinishPop | Finish workout button |
| Workouts (template list) | TplList, TplList2 | Workouts tab; list icon next to the Template dropdown; Menu |
| Template editor | TplEdit, TplEdit2 | Create New Workout Template; Edit on a template |
| History | History | History tab; "All" next to Latest workout on Home |
| Past workout | PastWorkout | Tap a workout in History |
| Weight | Weight | Weight row on Home; weight card in History; Menu |
| Menu pop-up | Menu | Menu tab |
| Weekly goals, Profile, Units, About | not drawn (simple forms, section 3.9) | Menu |

Superseded artboards kept on the canvas for reference: HomeEMenu (the old + menu), WFinish (the old Finish page), Meal and Feel (input for the meals intent), and the A, B, C, V1 to V3 workout options.

## 3. Requirements

Each requirement has acceptance criteria (AC) a build can test against.

### 3.1 Exercises

R1. Every exercise is stored once, as a named item with a **body part** and a **type**. It is not stored only inside a template or a workout.
- Body parts: Chest, Shoulders, Back, Biceps, Triceps, Legs, Full body, Other.
- Types, and what each records per set:

| Type | Records |
|---|---|
| Weights | weight × reps |
| Assisted | assist weight × reps |
| Bodyweight | reps |
| Timed | time |
| Cardio | time and distance (no sets) |

- AC: the same exercise used in two templates shares one history.
- An exercise can be marked **One side at a time** (for example Single Leg Calf Raises, Lunge, Side Plank, DB Row). It is set in New exercise (R14) and in the template's exercise panel, and applies to every workout. (Added 2026-12-15, design enhancement E1.)

R2. **"Last"** for an exercise is the most recent time it was done, in any workout. It is not the last time this template was used.
- AC: if Lat Pulldown was skipped in the last Upper Body Strength session but done in another workout two days ago, Last shows the sets from two days ago.

R3. Units: lb and miles by default. kg and km can be chosen in Units.

### 3.2 Workout templates (Workouts tab)

R4. The list shows each workout template with a short summary and when it was last used.
- Each template has **Edit**, **Duplicate** and **Delete**.
- A **Create New Workout Template** button sits at the bottom.

R5. Edit and Delete each prompt first: "This only changes the workout template. Workouts you have already recorded are not changed." The template editor repeats this note at the top.
- AC: deleting or editing a template leaves every recorded workout unchanged.

R6. Duplicate creates "[name] copy", ready to edit.

R7. The template editor has:
- a name field
- a Warm-up / Strength / Cardio table with Type, Sets and Start columns
- drag handles to reorder
- "+ Add exercise"
- Save template

Tapping an exercise opens a panel with:
- Type and Body part
- a sets stepper (hidden for Cardio)
- Start with: **Same as last time**, or a set value suited to the type (weight, assist, reps, seconds, or time and distance)
- Remove from template

R8. The template is only a starting point. Changes made while recording a workout apply to that day only and never change the template. Templates change only on the Workouts tab.

R9. Starter templates are loaded on first use: **Upper Body Strength** and **Lower Body Strength**, as listed in design/STARTER-TEMPLATES.md.
- Default sets: 2 for strength (weights and bodyweight), 1 for warm-up.
- No default starting weight: the user enters it the first time.
- **Blank workout** is always offered and is not a template.

### 3.3 Recording a workout (workout log)

R10. The log opens when + is tapped.
- A one-line **Template** dropdown (the two templates plus Blank workout) fills the table.
- A list icon next to it opens Workouts.
- A timer shows elapsed time.
- The workout is set up first: the timer shows 00:00 and the blue button says **Start workout**. Start runs the timer and the button becomes **Finish workout**. Saving a set before Start starts the workout then. (Revised 2026-12-14, feedback round 1.)
- The title has a small pencil. Tapping it turns the title into the workout name field, before Start or during the workout, saved as typed. The title says "Workout" until the user types a name. A typed name stays when the template is changed. (Added 2026-12-20, item 13.)

R11. Table layout:
- One table with slim tinted section headers (Warm-up, Strength, Cardio). Each header repeats the column labels, with an edit pencil at the far right.
- Columns: **Exercise | Last | Today**.
- One line per set, written weight ×reps (for example 95 ×12).
  - Bodyweight shows reps only (×12).
  - Timed shows time (0:45).
  - Assisted shows A plus the assist weight (A60 ×10).
- Exercise names stay on one line. A name too long for the column ends in an ellipsis.
- Nothing scrolls sideways at iPhone portrait width.
- The Today column shows the sets saved so far, then a dashed marker for the next set ("Log" or "Set 3").
- AC: "Overhead DB Press" fits on one line at 390px width.
- An exercise with a note shows it on its own line across the full row, below the exercise's sets ("Note: ..."), wrapping as needed. The note is edited only in the set panel. (Added 2026-12-15, feedback; revised at Rick's review of the screens.)
- A one-side exercise shows a small **R+L** tag after its name. Each line is still one set, with the number per side. When right and left differ, the line shows both, right first: ×10/8. (Added 2026-12-15, design enhancement E1.)
- An exercise marked Done shows no next-set marker. (Added 2026-12-15, feedback; a check mark was dropped at Rick's review of the screens.)

R12. Tapping an exercise opens the **set panel**:
- a Set | Last | Today table. The next set's row (and any later unsaved row) is a grey placeholder: its number and Last in the same lighter grey, its Today cell empty until it is saved. The numbers to save show only in the steppers. (Revised 2026-12-15, feedback.)
- large − and + buttons for weight and reps (or seconds), prefilled from the same set last time
- two buttons, **Save set N** and **Done**. Done closes the panel without saving the numbers shown and marks the exercise done for today. With no sets saved, Done just closes. (Revised 2026-12-15, feedback; was one button, Save set N.)
- a **Note** field below the table: free text for this exercise today, saved as you type (Added 2026-12-15, feedback.)
- for a one-side exercise, a row per side for each set (1 R, 1 L, 2 R...). **Save set N · Right** saves that side and the button moves to Left with the same numbers filled in. A set counts as done once both sides are saved. Unsaved side rows are grey placeholders like other unsaved rows. Last is per side. (Added 2026-12-15, design enhancement E1.)
- a **settings** button (sliders) beside Close opens the exercise's settings, as in the template: Type, Body part and One side at a time. Changes apply everywhere the exercise is used; sets already saved keep their numbers. Type cannot change while the exercise has sets saved today. (Revised 2026-12-20, item 10; replaces the Log each side link.)
- for a Timed exercise, a countdown ring (like the goal rings) in place of the time stepper, between − and + (Added 2026-12-15, design enhancement E2.):
  - Ready: the ring shows the planned time for the next set (the template's start value, else Last); − and + change it. **Start** begins the countdown, and starts the workout if it has not started (as saving a set does, R10).
  - Running: the ring fills clockwise and the seconds left show in the middle. It beeps for the last 3 seconds and keeps the screen awake. **Stop** ends it early; Done waits.
  - Stopped or at zero: nothing is saved yet. The ring shows the time held; − and + adjust it; Restart starts over; **Save set N** saves it.
  - With One side at a time (E1), Start runs for Right, then the button reads **Start · Left**.
  - AC: the countdown keeps correct time if the phone sleeps or the app goes to the background; it counts from its start time, like the workout timer.
- + Add set
- an edit icon and a delete icon on every saved set (edit loads the set into the buttons; Save set N overwrites it)

R13. The edit pencil on a section header lets you remove or reorder that section's exercises for today. It also has **+ Add exercise**, which opens the Add exercise panel with that section chosen (the cardio panel for Cardio). (Added 2026-12-14, feedback round 1.)

R14. One **"+ Add exercise"** line sits at the bottom of the table. It opens the Add exercise panel:
1. **Section** dropdown (Warm-up, Strength, Cardio). Cardio goes straight to the cardio panel.
2. **Body part** dropdown, to narrow the list (All, or one body part).
3. A search box over the exercises already used. Tap one to add it to today.
4. A name that doesn't match offers **New exercise**, with Body part and Type, then **Add to today**. The new exercise is kept, with its history, for next time.

There is no built-in exercise catalog in v1.

R15. Cardio panel:
- **Type** dropdown: Treadmill, Outdoor walk, Bike, Other.
- Treadmill adds a workout dropdown: Walk, Walk/jog intervals, Hill intervals.
- Other adds a Name field.
- Records time (min) and distance (mi), prefilled from the last time of that type.
- Interval details are not tracked.

R16. **Finish workout** opens a pop-up for the Apple Watch summary:
- **Workout name** first, prefilled with the name typed in the log (item 13), else the template's name, or empty for Blank workout. (Added 2026-12-20, item 11.)
- Time (min), Active Calories and Average heart rate (bpm), all optional.
- **Save workout** saves and opens History.
- **Keep going** returns to the log.
- **Discard workout**, a text link under Keep going, deletes the workout and its saved sets without saving, and opens Home. If any sets are saved it asks first. (Added 2026-12-14, feedback round 1.)

R17. A workout saves its data as it goes. Closing the app mid-workout does not lose saved sets.
- AC: kill the browser after two sets, reopen, and the two sets are there.

### 3.4 Home

R18. From the top, Home shows:
- **Weight row:** latest weight, its date and change. Tap opens Weight.
- **Weekly goals:** rings for workouts, minutes and Active Calories, with an Edit goals link to Weekly goals.
- **Weekly activity chart:** bars per day, with a Time / Active Cal toggle.
- **Latest workout**, with an "All" link to History.

### 3.5 History

R19. History shows:
- **At the top**, a weight card: latest weight, change since the first entry and a trend line. Tap opens Weight.
- **Below**, workouts grouped by week, newest first, with the weekly goal count (for example "3 of 5"). Each row shows the day, workout name, time, Active Calories and number of exercises (counting only exercises with saved sets; revised 2026-12-15, feedback).

R20. Tapping a workout opens **Past workout**, the workout log reused read-only:
- tiles for time, Active Calories and average heart rate at the top
- the second column labeled with that date
- Last means the session before it
- an **Edit** button to fix mistakes with the same set panel
- in Edit, the title becomes the workout name field (Added 2026-12-20, item 11.)
- viewing shows only the exercises with saved sets (or cardio data); a section with none is hidden (Added 2026-12-15, feedback.)
- **Edit** shows every exercise of that workout, including the empty ones, so a forgotten set can be recorded later. Each section header gets the edit pencil, as during a workout (R13), to remove, reorder or + Add exercise. Removing an exercise that has saved sets asks first and deletes its sets. Changes apply to that workout only, never to the template (R8). (Added 2026-12-15, feedback.)
- exercise notes under each exercise and in its set panel. The History list does not show them. (Added 2026-12-15, feedback.)
- a **Delete workout** text link at the bottom. It asks first: "Delete this workout? Its sets are removed and this can't be undone." Delete removes the workout and its sets and opens History. (Added 2026-12-15, feedback round.)

R21. There is no per-exercise history view in v1. The Last column covers it.

### 3.6 Weight

R22. Weight can be recorded on any day, not on a set weigh-in day. The Weight screen:
- starts from the last entry
- has a button that follows the chosen date: **Save weight** when the date has no entry; **Saved ✓** (greyed out) when it is saved and the number is unchanged, with "Recorded for [day, date]" above it; **Update weight** when the number is changed on a recorded date. Opening the screen on a day already recorded shows Saved ✓. (Revised 2026-12-15, feedback; was a Save weight button.)
- shows a **Delete entry** text link under the button for a recorded date. It asks first: "Delete the weight for [day, date]?" (Added 2026-12-15, feedback.)
- lists recent entries with their change
- tapping an entry picks its date, to edit or delete it (Added 2026-12-15, feedback.)

### 3.7 Menu

R23. The Menu pop-up lists, in order:
1. Profile
2. Weekly goals
3. Workout templates (same as the Workouts tab)
4. Record weight
5. Units
6. About YAFA

Tap outside the pop-up to close it.

### 3.8 Weekly goals

R24. Weekly goals are workouts per week, minutes per week and Active Calories per week.
- The user enters each target.
- The user chooses the day the week starts (Sunday by default).
- Any goal can be turned off.
- History's "N of M" and Home's rings use these targets.

### 3.9 Simple screens (not drawn)

R25. These are small forms:
- **Weekly goals:** the three targets with on/off switches, and the week start day.
- **Profile:** name only.
- **Units:** lb or kg; miles or km.
- **About YAFA:** version, and the line "Your data is stored only on this phone."

### 3.10 Platform and data

R26. v1 is a web app opened in Safari on iPhone and added to the Home Screen.
- First launch shows a short tip on adding it to the Home Screen (see flag F2).

R27. All data is stored on the phone. There is no account, no server and no analytics.

R28. Conceptual data model, for Build to plan against:

| Record | Fields |
|---|---|
| Exercise | name, body part, type, one side at a time (added 2026-12-15, E1) |
| Template | name; for each section, ordered entries (exercise, sets, start value or "same as last time") |
| Workout | date, name (defaults to the template name; added 2026-12-20, item 11), template used (if any), start and end time, Watch numbers (time, Active Calories, average heart rate); entries (section, exercise, ordered sets, done, note; added 2026-12-15); a set of a one-side exercise stores its side, right or left (E1). Sets saved before the switch have no side, and Last shows them on both side rows |
| Weight entry | date, weight |
| Goals | three targets, enabled flags, week start day |
| Settings | name, units |

Records are kept so a later intent can sync them to a cloud database.

R29. Every list and panel works by touch at iPhone portrait width, with buttons at least 44px tall. Text and icons meet contrast guidance for the Family Chief of Staff design system used on the canvas.

## 4. Answers to the intent's open questions

| # | Question | Answer | Where |
|---|---|---|---|
| 1 | Starter templates | Upper Body Strength and Lower Body Strength only; 2 sets for strength, 1 for warm-up; no default weight (Rick) | R9, design/STARTER-TEMPLATES.md |
| 2 | Warm-up recording | A list of individual exercises, each with its own type (Rick's templates) | R11, R9 |
| 3 | Changes during a workout | Today only; templates change only on the Workouts tab (Rick) | R8 |
| 4 | Cardio intervals | Time and distance only; no interval details (Rick) | R15 |
| 5 | Exercise kinds | Weights, Assisted, Bodyweight, Timed, Cardio (Rick) | R1 |
| 6 | Other iPhone health data | Carried forward to the Apple Watch and Apple Fitness integration intent | - |
| 7 | Showing information at an appointment | Carried forward to the meals and how I feel intent | - |
| 8 | Do others share the problem | Carried forward: test before an App Store release | - |
| 9 | Protecting local data | No export in v1; losing test data is accepted (one to three test cases). Moving data to the cloud belongs to the cloud intent (Rick) | R27, F1 |

## 5. Flags for Rick to resolve

- **F1. Data loss.** Data lives only in the phone's browser storage. Clearing Safari data or replacing the phone loses it. You accepted this risk for v1 (open question 9). Resolve: confirm it still stands. **Resolved (Rick, 2026-12-12): accepted.**
- **F2. Storage eviction.** As far as I know, Safari can delete a site's stored data after about 7 days without a visit unless the app was added to the Home Screen. This needs checking in Build. Resolve: make adding to the Home Screen a requirement (R26). **Resolved (Rick, 2026-12-12): yes.** The check was closed without testing (Rick, 2026-12-21); accepted risk until cloud data is built.
- **F3. Privacy on a shared or unlocked phone.** There's no sign-in, so anyone using the phone can open YAFA and see weight and workouts. Resolve: accept for v1, with the phone's own lock as the protection. **Resolved (Rick, 2026-12-12): accepted.**
- **F4. Health data line.** Average heart rate and Active Calories are typed in from the Watch's fitness summary. They are fitness numbers, not data from a medical device, which matches the intent's constraints. No glucose and no medication. Resolve: confirm. **Resolved (Rick, 2026-12-12): confirmed.**
- **F5. No suggestions.** v1 never suggests a next weight or workout. "Same as last time" only repeats your own numbers. This matches the no-trainer constraint. Resolve: confirm. **Resolved (Rick, 2026-12-12): confirmed.**
- **F6. Apple's rules.** Apple's health data rules apply only before an App Store release, which is not in v1. Resolve: none now. Noted for that intent. **Resolved (Rick, 2026-12-12): noted.**

## 6. Out of scope (from the intent, plus Design decisions)

- **From the intent:** meals, how I feel, cloud data and accounts, native iOS, automatic Watch data, an exercise catalog, voice entry, workout suggestions, points.
- **Deferred in Design:**
  - a per-exercise history view (R21)
  - interval details for cardio
  - a data export
  - the Upper push, Upper pull and Full body templates

## 7. Decisions (Design, 2026-12-12)

All by Rick unless noted.
- Workout log style: C2 table (Exercise | Last | Today, one line per set), chosen from three generated table options and refined over several rounds. Slim headers; pencil at the far right; one "+ Add exercise" line; Save set wording; Change and Remove removed from the set panel.
- Cardio picked from a short list, recording time and distance.
- Templates are called workout templates under a Workouts tab, with Edit, Duplicate and Delete, and prompts that recorded workouts are unchanged.
- Exercise type sets what is recorded. Body part is added to every exercise and drives the Add exercise filter.
- Last means the exercise's last time in any workout.
- Bottom bar: Home, Workouts, +, History, Menu. The Progress tab was removed and its content moved into History. Menu is a pop-up.
- + starts a workout directly. Weight is recorded from the Home weight row, on any day.
- A past workout reuses the workout log, with Edit.
- Finish is a pop-up for the Watch numbers.
- Weekly goals: workouts, minutes and Active Calories, with targets set by the user.
- Starter templates, sets, no default weight, and two templates only.
- No export in v1.
- Bodyweight rows show reps only (Claude; noted without a drawing).
- 2026-12-15: left and right sides recorded separately was approved for v1, then pulled at the screen review: the design needs more careful thought. Deferred to a future intent (Rick).
- 2026-12-15: notes are per exercise per workout, not per workout. They are training notes, not the "how I feel" notes of the meals intent (Rick).
- 2026-12-15: Done in the set panel closes without saving the numbers shown (Rick).

## 7b. Design enhancements from user testing (path 4, back to Design for v1)

Found in the success-measure week. Within v1's scope and data model, but each needs design work before it is built. Each gets options on the canvas, Rick's sign-off on the screens and the wording here, then a plan.md section and a Build round with review.

| # | Enhancement | Source | Status |
|---|---|---|---|
| E1 | **One side at a time**: mark an exercise as done one side at a time (dumbbell work, Single Leg Calf Raises, Lunge, Side Plank) and record right and left. A first design (R1, R11, R12, R28, 2026-12-15) was pulled at the screen review; it needs more careful thought. Evidence: workout 1 logged Side Plank and Single Leg Calf Raises as two sets, one per side; workout 2 used a note, "Right, left". | feedback.md item 5 | Designed and approved 2026-12-15 (R1, R11, R12, R28; design/e1-one-side/). Built, deployed and accepted by Rick on his iPhone 2026-12-16 (plan.md 7d). |
| E2 | **Timed exercise countdown**: when a timed exercise starts (for example a 60 second plank), the log shows a countdown, a circle that fills with the seconds in the middle, as in tabata and other timed workout apps. | feedback.md item 8 | Designed and approved 2026-12-15 (R12; design/e2-timed-countdown/). Built, deployed and accepted by Rick on his iPhone 2026-12-16 (plan.md 7e). |

## 8. Revision notes

- 2026-12-20: R10 and R16 revised at Rick's request (item 13): the workout can be named from the log's title, before Start or during the workout.
- 2026-12-20: R12, R16, R20 and R28 revised at Rick's request (workouts 3 to 5): a settings button in the set panel opens the exercise's settings, replacing the Log each side link (item 10); workouts get a name, set in the Finish pop-up and editable in Past workout Edit, shown on Past workout, History and Home; a workout with no name shows "Workout" (item 11).
- 2026-12-15: E2 Timed exercise countdown designed and approved by Rick (path 4): R12 revised. Ring with Start, Stop, review and Save; beeps for the last 3 seconds; screen kept awake. No data model change.
- 2026-12-15: E1 One side at a time designed and approved by Rick (path 4): R1, R11, R12 and R28 revised; removed from section 6. A row per side in the set panel, R+L tag in the log, ×10/8 when sides differ, set on the exercise with a Log each side fallback.
- 2026-12-15: Section 7b added: one side at a time (E1) and the timed exercise countdown (E2) are v1 design enhancements, back to Design (Rick).
- 2026-12-15: R19 and R20 revised at Rick's request (workout 2 feedback, item 9): Past workout hides exercises with no sets when viewing; Edit shows them all, with section pencils to remove, reorder or add; History counts only logged exercises.
- 2026-12-15: R22 revised at Rick's request (success-measure week feedback): the button shows Save, Saved or Update for the chosen date; Delete entry; tap an entry to pick its date.
- 2026-12-15: One side at a time removed again from R1, R11, R12 and R28 and returned to section 6 (Rick, screen review). Items 6 and 7 screens approved.
- 2026-12-15: R1, R11, R12, R20 and R28 revised at Rick's request (success-measure week feedback): next-set row shows no numbers until saved, a Done button, exercise notes, and One side at a time with right and left values. Section 6 updated.
- 2026-12-15: R20 revised at Rick's request (success-measure week feedback): Past workout adds a Delete workout text link with a confirm prompt.
- 2026-12-14: R13 revised at Rick's request (feedback round 1): the section pencil's editor also adds exercises.
- 2026-12-14: R16 revised at Rick's request (feedback round 1): the Finish pop-up adds a Discard workout text link.
- 2026-12-14: R10 revised at Rick's request (feedback round 1): + opens the workout to set up, with the timer stopped and a Start workout button; after Start the button becomes Finish workout.
- 2026-12-12: Accepted by Rick. Design gate passed; Build starts with AGENTS.md and plan.md.
- 2026-12-12: Flags F1 to F6 resolved by Rick as proposed.
- 2026-12-12: First draft, from the design sessions, the canvas and design/STARTER-TEMPLATES.md.
