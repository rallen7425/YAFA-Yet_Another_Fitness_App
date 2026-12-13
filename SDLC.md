# SDLC.md: YAFA project status

Process: Rocky Coast Labs project playbook, saved in Rick's Claude account as the skill **rcl-sdlc-playbook** (v1.1, 2026-12-12). The playbook lives in the skill; this file holds only YAFA's status. Source: Anthropic, "The AI-native SDLC playbook" (https://claude.com/resources/articles/the-ai-native-sdlc-playbook).

## Project status: YAFA (Yet Another Fitness App)

- Repo: https://github.com/rallen7425/YAFA-Yet_Another_Fitness_App (private), created 2026-12-12 at the Plan gate.
- Stage 0, Frame: complete. framing/BRIEF.md.
- Stage 1, Plan: complete. intent/v1/intent.md accepted 2026-12-12 (first commit a8933c8).
- Stage 2, Design: in progress from 2026-12-12. Artifact: intent/v1/spec.md. Inputs: the accepted intent, the design canvas (https://claude.ai/artifact/XjJfzfvfujDH9nYGgkvatd) and design/SCREENS.md. Canvas work done before the intent was accepted is logged as a deviation and treated as input.
- Case study: CASE-STUDY-LOG.md, started 2026-12-12, backfilled from 2026-11-23.
- Not yet set up: AGENTS.md (before Build).

## Design progress (paused 2026-12-12)

Decided on the canvas (to be written into spec.md):
- Workout log: Option C2 table (Exercise | Last | Today, one line per set), slim section headers with edit pencil, one + Add exercise line that asks for the section, set panel with edit/delete and a single Save set button, cardio picker (Treadmill with Walk, Walk/jog intervals, Hill intervals; Outdoor walk; Bike; Other; time and distance).
- "Last" is the most recent time an exercise was done in any workout, not the last time the template was used.
- Workouts tab for workout templates: Edit, Duplicate, Delete, Create New Workout Template; edit and delete prompt that recorded workouts are unchanged.
- Exercise types: Weights, Assisted, Bodyweight, Timed, Cardio (answers open question 5).
- Bottom bar: Home, Workouts, +, History, Menu (Profile moves under Menu; Progress tab removed, Rick).
- History: weight trend card at the top (opens the Weight screen), then workouts by week, newest first.
- No per-exercise history view in v1; the Last column covers it for now. Carried forward to a future intent (Rick).
- Past workout (tap a History row): the workout log reused, with time, Active Cal and avg heart rate on top and an Edit button to fix mistakes (Rick).
- Menu is a pop-up from the Menu button, not its own page. Items in order: Profile, Weekly goals, Workout templates (same as the Workouts tab), Record weight, Units, About YAFA. Weight is entered any day, not on a set weigh-in day (Rick).
- Weekly goals: workouts, minutes and Active Calories per week; the user enters each target, chooses the day the week starts and can turn a goal off (Rick).
- + Add exercise: Section, then Body part (Chest, Shoulders, Back, Biceps, Triceps, Legs, Full body, Other) to narrow the list, then search exercises already used or type a new name and pick its type. Cardio goes to the cardio panel. Every exercise stores a body part and a type. No built-in catalog in v1 (Rick).
- Finish workout opens a pop-up to enter the Apple Watch numbers (time, Active Cal, avg heart rate; optional), then Save workout. Replaces the full Finish page (Rick).
- Starter templates: design/STARTER-TEMPLATES.md (open question 1 answered; open question 2 answered: warm-up is a list of exercises).
- Cardio records time and distance only; interval details are not tracked (open question 4, Rick).
- A template is a starting point; changes made while recording a workout apply to that day only and never change the template. Templates change only on the Workouts tab (open question 3, Rick).
- No formal data export in v1. Local data covers one to three test cases and the risk of losing it is accepted; a way to move it to the cloud DB belongs to the cloud intent (open question 9, Rick).
- The + button starts a workout directly (no menu). Weight is logged from the Weight row on Home, which opens the Weight screen.

Remaining before the Design gate:
1. Done: starter templates (open question 1).
2. Done: open questions 2, 3 and 4 answered.
3. Done: open question 9 answered (no export in v1; move-to-cloud in the cloud intent).
4. Done: + starts a workout; weight logged from the Home weight row.
5. Screens not yet drawn: Weekly goals, Profile and Units (simple; described in the spec only), bodyweight rows in the log.
6. Carry forward by name: open question 6 (Watch intent), 7 (meals intent), 8 (before App Store).
7. Draft intent/v1/spec.md, Rick signs off (Design gate), log in CASE-STUDY-LOG.

## Deviations

- 2026-11-23 to 2026-12-11: design work (wireframes, home screen directions, logging screens) ran ahead of an accepted intent. Kept as Design input.
