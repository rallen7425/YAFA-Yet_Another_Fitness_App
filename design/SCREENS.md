# YAFA Screen Inventory (draft 1, 2026-11-23)

Purpose: list every screen, what is on it, and which BRIEF.md item it serves, before wireframing. IDs (F, A, H, M) point to BRIEF.md. Step 1 = fitness first, Step 2 = food and feel (F19). Low fidelity: content and order only, no visual design.

## Screens

| # | Screen | What is on it | Serves | Step |
|---|---|---|---|---|
| S1 | Today | Date; Watch Active Calories and exercise minutes today; points this week; quick actions: Start workout, Add meal, How I feel, Weight; today's meal slots filled or empty | F36, F44, F49, M5 | 1 (meal row in 2) |
| S2 | Start workout | Pick day type: Treadmill, Upper body, Lower body, Circuit; recent sessions of that type | F51, F17 | 1 |
| S3 | Session (live) | Day type and elapsed time; exercises added so far, each with sets done and "last time" weight x reps; Add exercise; Finish | H1b, F28, A22 | 1 |
| S4 | Log set (sheet) | Exercise name; weight and reps prefilled from last time, adjust with steppers; or time for holds; Save set; set count | F28, A4, M3 | 1 |
| S5 | Add or swap exercise | Search; recent for this day type first; full personal list by body area; Create new exercise | F47, F51, H1b | 1 |
| S6 | Treadmill entry | Time and distance, entered by hand; optional incline or speed note | F50, F46 | 1 |
| S7 | Session summary | Duration and Active Calories (from Watch, or typed in until sync exists); exercises and sets; points earned | F16, F45, F49, A26 | 1 |
| S8 | Weight entry | Today's weight; last entry and date | F16, F25, A12 | 1 |
| S9 | Progress | Weight trend; weekly Active Calories and points; workouts per week; tap through to an exercise's history | F25, F26, F42 | 1 |
| S10 | Exercise history | One exercise: sessions over time with weight x reps | F28 | 1 |
| S11 | Meal capture | Camera; switch between food photo and nutrition label; meal slot preset by time of day | F12, F24, M5 | 2 |
| S12 | Meal review | Photo; rough list of foods; rough protein; slot (breakfast, lunch, dinner, snack); Confirm or quick edit | A7, A14, F23 | 2 |
| S13 | How I feel | Quick picks: nausea, diarrhea, constipation, energy (low to high); free note; optional link to a recent meal | F30, F32, A21 | 2 |
| S14 | Appointment view | Chosen period; answers to the usual questions: how often and what type of exercise, what was eaten by slot, how Rick felt; side by side by day | F20, F36, A25, M4 | 2 |
| S15 | Settings | Apple Health access (Watch workouts, Active Calories, exercise minutes); units | F40, section 7 | 1 |

## Flows to wireframe first

Flow A, mid-workout logging (tests H1b, M3, M1g):
S1 Today > S2 Start workout (Upper body) > S3 Session > S4 Log set (prefilled from last time) > back to S3 > S5 Swap exercise (machine taken) > S4 > S3 Finish > S7 Summary.

Flow B, meal capture (tests A7, M5):
S1 Today > S11 Meal capture (photo) > S12 Meal review (confirm rough foods and protein) > S1 Today with the slot filled.

## Design questions raised by the inventory

- D1. Should S3 suggest the exercises from the last session of the same day type, or start empty? Suggesting is faster but leans back toward a plan, which H1b warns about.
- D2. Does a session start in YAFA, on the Watch, or both, and how are they matched later (F40, A26)?
- D3. Are points (F27, F49) shown during a session, or only on the summary and Today?
- D4. Is S13 reached on its own, from a meal, or both (A21)?

## First version scope (2026-12-11)

Rick set the first version's focus: tracking and capturing workouts, and weekly weight.

- In the first version: S1 Today (meal slots removed; adds a weekly weight prompt and This week), S2 Start workout, S3 Session, S4 Log set, S5 Add or swap exercise, S6 Treadmill entry, S7 Session summary, S8 Weekly weight, S9 Progress, S10 Exercise history, S15 Settings.
- Later: S11 Meal capture, S12 Meal review, S13 How I feel, S14 Appointment view.
- Wireframed so far for the first version: S1, S2, S3, S4, S5, S6, S7, S8, S9. Not yet: S10, S15.
- D5. Bottom navigation drops Appointment for now: Today, Progress, Settings.
- D6. The weekly weight prompt stays on Today until weight is logged that week. Fixed weigh-in day, or open?
