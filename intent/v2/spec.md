# Spec: YAFA v2, changes and enhancements from using v1

- Author: Claude (agentic AI), from the v2 Plan interview with Rick Allen
- Status: Accepted 2026-12-21 by Rick Allen
- Implements: intent/v2/intent.md (accepted 2026-12-21), changes 1, 2, 3 and 5
- Builds on: intent/v1/spec.md (R1 to R29). Every v1 requirement stands unless this spec revises it.
- Jira: Epic YAFA-9
- Design canvas: https://claude.ai/artifact/XjJfzfvfujDH9nYGgkvatd, row "v2 · Changes from using v1". Captures in design/v2/.

## 1. Summary

v2 changes four things in the app Rick uses today:
1. **Edit an exercise from a workout.** From a section's edit pencil, tap an exercise's name to edit it: its name, type, body part and one side at a time (everywhere it is used), and its sets and Start with (this workout only). Workout templates' exercise panel gains the name too (change 1, revised by Rick at Design).
2. **Treadmill details.** The cardio panel keeps more of what the treadmill shows at the end: incline and speed (average and max), elevation gain, and a note. Pace is worked out, not typed (change 2).
3. **Minimum workout time.** A workout counts toward the weekly workouts goal only if it is at least as long as a minimum Rick sets, 20 minutes by default (change 3).
4. **Save as workout template.** A changed workout can be saved as a new template, leaving the original as it is (change 5).

Nothing else changes. No new tabs, no account, no cloud. Workout intensity (change 4) is a future intent.

## 2. Screens affected

| Screen | Change | Canvas artboard | Capture |
|---|---|---|---|
| Section editor (R13), in a workout and in Past workout Edit | Tapping an exercise name opens Edit exercise | V2SectionEdit | design/v2/1-section-editor.png |
| Edit exercise from a workout (new, R30) | This exercise: name, type, body part, one side. This workout: sets, Start with. Remove from this workout | V2ExerciseToday | design/v2/2-edit-exercise-from-workout.png |
| Cardio panel (R15) | Treadmill details, pace, note | V2Cardio | design/v2/3-cardio-treadmill.png |
| Past workout (R20) | Treadmill details line; Save as workout template link | V2PastView | design/v2/4-past-workout.png |
| Weekly goals (R24, R25) | Minimum workout time | V2Goals | design/v2/5-weekly-goals.png |
| History (R19) | A workout under the minimum is marked "Not counted" | V2History | design/v2/6-history.png |
| Finish pop-up (R16) | "Also save as a new workout template" when the workout changed | V2Finish | design/v2/7-finish.png |
| Save changes as new workout template pop-up (new, R31) | Name, notice, what's copied, link to edit the original | V2SaveTemplate | design/v2/8-save-as-template.png |
| Workout templates exercise panel (R7) | Name field added | V2TplExercise | design/v2/9-template-exercise-panel.png |

## 3. Requirements

Revised v1 requirements give their full new text. New requirements continue from R30.

### 3.1 Change 1: fix an exercise for today

**R13 (revised).** The edit pencil on a section header opens the section editor for that section. It lets you remove or reorder the section's exercises for today, and has **+ Add exercise**, which opens the Add exercise panel with that section chosen (the cardio panel for Cardio).
- Each exercise row shows today's settings under its name ("3 sets · Same as last time", or "2 sets · Start 135 lb ×10"), so it reads as tappable.
- Tapping an exercise's name opens **Edit exercise** (R30), as tapping an exercise does in the template editor (R7). Tapping a cardio row opens the cardio panel (R15).
- The editor's subtitle stays "Changes apply to this workout only."
- The same editor is used in Past workout Edit (R20).

**R30 (new, revised 2026-12-21 at Rick's review). Edit exercise from a workout.** A bottom sheet over the section editor, titled with the exercise name and the subtitle "Edit exercise". It matches the template editor's exercise panel (R7), in two groups:
- **This exercise**, "Applies everywhere it is used. Sets already saved keep their numbers.":
  - **Name**: the exercise's name, editable (R1 addition).
  - **Type** and **Body part** dropdowns. Type is locked (greyed, with "Type is locked while sets are saved today.") while the exercise has sets saved in this workout, as in the set panel's settings (R12, item 10).
  - **One side at a time** switch (E1).
- **This workout**, "Today only. Your template doesn't change.":
  - **Sets**: a − and + stepper, as in the template editor. It cannot go below the number of sets already saved today for this exercise (at least 1), and says so under the label ("1 set saved today, so at least 1"). Hidden for Cardio, which has no sets.
  - **Start with**: **Same as last time**, or a set value for the type (weight and reps, assist and reps, reps, seconds). It sets what the steppers in the set panel start at for the next unsaved set. Sets already saved keep their numbers.
- **Save** applies both groups and returns to the section editor.
- **Remove from this workout**, a red text link. If the exercise has saved sets it asks first and deletes them, as removing from the section editor does today.
- The set panel's settings button (R12, item 10) stays as a second way to change type, body part and one side.
- AC: in a workout from Lower Body Strength, change Goblet Squat from 2 sets to 3 and Start with to 40 lb ×10. The log shows a third set marker and the set panel starts at 40 ×10. Open Workout templates: Lower Body Strength still has 2 sets and its old Start with.
- AC: with 2 sets saved, the stepper cannot go below 2, and Type cannot change.
- AC: rename Goblet Squat to "Goblet Squat - DB" from a workout. The log, History, Past workouts, Last and every template show the new name.
- R8 holds for the template: sets and Start with changed here never change it. Name, type, body part and one side belong to the exercise, so a change to them shows everywhere, templates included (Rick, 2026-12-21).

**R7 (revised).** The template editor's exercise panel (tap an exercise) adds a **Name** field above Type and Body part, with the line "Name, type, body part and one side apply everywhere this exercise is used." Everything else in R7 is unchanged (Rick, 2026-12-21: "this is not supported on the Workout Templates view either and should be enabled there").

**R1 (addition).** An exercise can be renamed, from Edit exercise (R30) or the template editor (R7). The rename keeps its history: Last, Past workouts and every template show the new name. The name must not be empty or match another exercise's name; if it does, the field says "You already have an exercise called [name]." and Save waits.

### 3.2 Change 2: treadmill details

**R15 (revised).** Cardio panel:
- **Type** dropdown: Treadmill, Outdoor walk, Bike, Other.
- Treadmill adds a workout dropdown: Walk, Walk/jog intervals, Hill intervals.
- Other adds a Name field.
- Records time (min) and distance (mi or km), prefilled from the last time of that type.
- **Pace** shows under time and distance, worked out from them (for example 21:24 /mi for 43 min and 2.01 mi). It is never typed. It shows only when both are entered. It can differ by a few seconds from the treadmill's own pace, which uses seconds the panel doesn't record.
- For Treadmill only, a group headed **From the treadmill (optional)**:
  - Incline: average and max (%)
  - Speed: average and max (mph, or km/h when distance is in km)
  - Elevation gain (ft, or m when distance is in km)
  - These start empty, not prefilled from last time: they are results, not plans.
  - Max must not be lower than average. If it is, the field shows "Max is lower than average" and Save cardio waits until it's fixed.
- A **Note** field for every cardio type: free text, saved with the cardio entry and shown like other exercise notes (R11).
- Calories from the treadmill are not recorded. Active Calories come only from the Apple Watch, which covers the whole workout (intent constraint).
- Interval details are not tracked.
- AC: enter the 43 min workout from intent/v2/evidence/treadmill-summary-43min.jpg (2.01 mi, incline 4.7 avg and 12.0 max, speed 2.8 avg and 3.0 max, 523 ft). The panel shows pace 21:24 /mi, and Past workout shows every number.

**R11 (addition).** A treadmill entry with details shows them on their own line under the entry, like a note, in this order: incline, speed, elevation, pace. For example "Incline 4.7% avg, 12% max · Speed 2.8 mph avg, 3.0 max · Elevation 523 ft · Pace 21:24 /mi". Details that weren't entered are left out. The note, if any, follows on its own line.

**R20 (addition).** Past workout shows the treadmill details line and the note, read-only, as in the log.

### 3.3 Change 3: minimum workout time

**R24 (revised).** Weekly goals are workouts per week, minutes per week and Active Calories per week.
- The user enters each target.
- The user chooses the day the week starts (Sunday by default).
- Any goal can be turned off.
- **Minimum workout time** (minutes, 20 by default) sits under the workouts goal. A workout counts toward the workouts goal only if its length is at least the minimum (R32). It has no switch; 0 counts every workout.
- History's "N of M" and Home's rings use these targets.

**R25 (revised).** Weekly goals form: the three targets with on/off switches, the Minimum workout time field under Workouts, and the week start day. The helper under Minimum workout time reads: "Shorter workouts don't count toward the workouts goal. Their minutes and Active Calories still count." When the workouts goal is off, the field is greyed out.

**R32 (new). Which workouts count.**
- A workout's length is the Watch time if it was entered, otherwise the time from Start to Save on the timer. This is the length v1 already uses for the minutes goal.
- The comparison is exact: 19:59 on the timer doesn't reach a 20 minute minimum. The timer and the minutes shown don't change (Rick at Build, 2026-12-21, plan.md D4).
- It counts toward the workouts goal when its length is at least the minimum: with a 20 minute minimum, 15 minutes doesn't count; 20, 20:01, 23 and 45 minutes do.
- The minutes and Active Calories goals are unchanged: every saved workout adds to them.
- The rule is worked out when a screen shows the count, so changing the minimum updates Home and every week in History. See flag F2.
- AC: with the minimum at 20, save a 12 minute workout and a 25 minute workout in one week. Home's workouts ring and History show 1 workout; the minutes ring adds 37.

**R19 (addition).** In History, a workout that doesn't count toward the workouts goal shows a small grey tag at the end of its summary line, **Not counted**, with "Under 20 min" for screen readers (the minimum as set). The week's "N of M" counts only workouts that count. A line under the list says "Workouts under 20 min don't count toward the workouts goal. Change it in Weekly goals." (with the minimum as set), shown only when some workout is not counted.

### 3.4 Change 5: save as workout template

**R31 (new). Save as workout template.**
- Offered in two places:
  - **Finish pop-up** (R16): when the workout changed (below), a line "This workout changed from [template name]." and a checkbox **Also save changes as new workout template**, off by default. For a Blank workout with at least one exercise, the line reads "Save this workout as a template for next time?" with the same checkbox.
  - **Past workout** (R20), view mode: a **Save as workout template** text link above Delete workout, for any workout with at least one exercise.
- "Changed" means a material change to the group of exercises or to an exercise itself (revised by Rick at Build, 2026-12-21, plan.md D2): an exercise added or removed, the order changed, or an exercise's name, type, body part or one side changed from this workout. Weights, reps, Start with, number of sets, notes and Watch numbers are normal use and don't count. A workout whose template was deleted counts as changed.
- Both open the **Save changes as new workout template** pop-up (title in Rick's words, 2026-12-21; with the checkbox, it opens after Save workout, over History):
  - Subtitle: "From [workout name], [date]".
  - **Template name**, prefilled with the original template's name plus " 2" (for example "Lower Body Strength 2"; " 3" if that is taken), or the workout's name for a Blank workout. It must not be empty or the same as an existing template's name.
  - The notice, in Rick's words: "This creates a new workout template, the original template will remain unchanged." with a link **Edit [Original] instead**, which opens that template in the template editor. No link for a Blank workout or a deleted template.
  - What's copied, in one line: "Copies 4 exercises in this order, with today's sets and Start with. Notes aren't copied."
  - **Save template** and **Cancel**.
- What the new template gets (see flag F3):
  - every exercise still in the workout, in its section and order, including exercises with no sets saved (an empty one may be a skip, not a removal)
  - sets: the number saved today, or the planned number if none were saved; cardio has none
  - Start with: the workout's Start with for that exercise (R30), so a fix made today carries into the new template. A template holds one start value, so for weight and reps the weight is copied and the reps are not (Rick at Build, 2026-12-21, plan.md D1)
  - not copied: notes, saved numbers, Watch numbers, treadmill details
- After Save template, a toast: "Saved [name] to Workout templates." The new template is in the Workouts tab and the Template dropdown.
- The original template and the recorded workout are unchanged (R8).
- AC: change a Lower Body Strength workout (add Split Squat, Bench Press to 3 sets), tick the checkbox, save. The pop-up opens over History; Save template adds "Lower Body Strength 2" with Split Squat and 3 sets of Bench Press; Lower Body Strength is unchanged.
- No suggestion is ever made by the app: the checkbox is off by default and nothing is saved unless Rick saves it (v1 flag F5).

**R16 (revised).** Finish workout opens a pop-up for the Apple Watch summary:
- **Workout name** first, prefilled with the name typed in the log (item 13), else the template's name, or empty for Blank workout.
- Time (min), Active Calories and Average heart rate (bpm), all optional.
- When the workout changed (R31): the changed line and the **Also save changes as new workout template** checkbox.
- **Save workout** saves and opens History, then the Save as workout template pop-up if the box is ticked.
- **Keep going** returns to the log.
- **Discard workout**, a text link under Keep going, deletes the workout and its saved sets without saving, and opens Home. If any sets are saved it asks first.

### 3.5 Data

**R28 (additions).** Conceptual data model changes:

| Record | Change |
|---|---|
| Workout entry | Start with and sets can now be changed for today (R30); the fields exist in v1 |
| Cardio set | Optional incline average and max (%), speed average and max (stored in mph), elevation gain (stored in ft) |
| Workout entry (cardio) | Note, as for other exercises |
| Goals | Minimum workout time (minutes); missing on v1 records means 20 |
| Template | No change; Save as workout template creates an ordinary template |

- v1 data must survive the update: workouts, sets, templates, weights and goals all still there and shown as before (intent success check 5).
- Weights stored in lb and distances in miles, as in v1; speed and elevation follow the same rule.

## 4. Answers to the intent's open questions

| # | Question | Answer | Where |
|---|---|---|---|
| 1 | What did using v1 show needs to change? | Changes 1, 2, 3 and 5 (Rick) | Section 3 |
| 2 | Does v2 include an existing future intent? | No (Rick) | Scope |
| 3 | Meaning of the 20 minute baseline | A minimum time on Weekly goals for the workouts goal (Rick) | R24, R32 |
| 4 | Which edits are missing mid-workout | Tap the name in the section editor to edit the exercise as in Workout templates: name, type, body part, one side, plus today's sets and Start with (Rick, revised at Design) | R13, R30, R7 |
| 5 | Treadmill fields | Incline and speed avg and max, elevation gain, note; no treadmill calories; pace calculated (Rick) | R15 |
| 6 | Intensity score | Deferred to the Workout intensity rating future intent (Rick) | Not in v2 |
| 7 | Do workout edits change the template? | No for sets and Start with, R8 stands; name, type, body part and one side belong to the exercise and change everywhere (Rick, at Design) | R30 |
| 8 | Where Save as Workout Template appears | Finish pop-up checkbox when changed, and a link on Past workout (Rick, F4) | R31 |
| Design | Which time counts as a workout's length | Watch time if entered, else the timer, as v1's minutes goal does (Rick, with screen 6) | R32 |

v1's carried open questions (6 to 8: other iPhone health data, showing results at an appointment, whether others share the problem) stay with their future intents.

## 5. Flags for Rick

All flags resolved by Rick on 2026-12-21.

| # | Flag | Proposal |
|---|---|---|
| F1 | In Plan, Rick said Type and Body part shouldn't change from a workout. | **Resolved 2026-12-21 (Rick):** Edit exercise includes name, type, body part and one side, matching Workout templates. A change from the intent, understood. |
| F2 | Changing the minimum workout time changes past weeks in History too. | **Resolved 2026-12-21 (Rick):** approved as proposed; one rule, worked out when shown. |
| F3 | What Save as workout template copies. | **Resolved 2026-12-21 (Rick):** approved as proposed; every exercise still in the workout, including ones with no sets; sets saved today (else planned); today's Start with; no notes. |
| F4 | Where Save as workout template appears (intent open question 8). | **Resolved 2026-12-21 (Rick):** approved as proposed; both the Finish pop-up checkbox when the workout changed and a link on Past workout. |
| F5 | Treadmill details only for Treadmill. Elevation and speed could apply to Outdoor walk and Bike. | **Resolved 2026-12-21 (Rick):** treadmill fields approved as drawn. |

No policy flags: no medical data, no suggestions (R31 is always started by Rick), no new personal data.

## 6. Not in v2

- Workout intensity rating (change 4, future intent).
- Treadmill calories.
- Changing a template from a workout (R8).
- Any future intent in Jira YAFA-1 to YAFA-8.

## Decisions

- 2026-12-21: Spec accepted by Rick ("accept"). Design gate passed; v2 moves to Build (plan mode, intent/v2/plan.md).
- 2026-12-21: Design started from the accepted intent (Rick: "proceed with Design").
- 2026-12-21, Rick's review of the screens:
  - Change 1: "to select the exercise to edit, tap the name on the first screen, the same as on the workout templates section"; "edit exercise name (note, this is not supported on the Workout Templates view either and should be enabled there)"; "need to be able to change exercise type and exercise body part, this would match the behavior on the Workout Templates screen. - Note this is a change from the intent.md, which is understood."; "the screen mock up doesn't have the One side at a time option, this needs to be added to match the screen from the workout templates". R30, R7 and R1 revised; F1 resolved.
  - Change 2: "additional treadmill fields are approved". R15 approved; F5 resolved.
  - Change 3: "the weekly goals screen with minimum workout time is approved". R24, R25 approved.
  - Change 5: pop-up title (corrected by Rick from "Save changed" the same day) "Save changes as new workout template" and notice "This creates a new workout template, the original template will remain unchanged." R31 revised.
  - Remaining items, Rick: "these are approved": History Not counted and recounting past weeks (F2), the Finish checkbox reworded to "Also save changes as new workout template", both places for Save as template (F4), and what it copies (F3).

## Revision notes

- 2026-12-21: Clarified by Rick while approving plan.md: what counts as a changed workout and the reps left out of a saved template (R31), and the exact minimum (R32). Move up, Move down and Done stay as in v1 (plan.md D3).
- 2026-12-21: First draft, with screens on the canvas row "v2 · Changes from using v1".
- 2026-12-21: Revised after Rick's review: R30 (Edit exercise), R7 and R1 (rename), R31 wording; screens 2 and 8 redrawn, screen 9 added.
- 2026-12-21: Accepted by Rick.
