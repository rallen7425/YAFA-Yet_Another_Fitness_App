# Intent: YAFA v2, changes and enhancements from using v1

| | |
|---|---|
| Author | Rick Allen (originator and product owner) |
| Drafted with | Claude |
| Status | Draft, started 2026-12-21. Not accepted. |
| Jira | Epic YAFA-20 (https://rallen7425.atlassian.net/browse/YAFA-20) |
| Branch | intent/v2 |
| Source | Rick's use of v1 (five workouts, 2026-12-14 to 2026-12-19, intent/v1/feedback.md) and the Plan interview for this intent |

## Starting point (Rick, 2026-12-21)

"The next intent will be a more comprehensive set of changes and enhancements based on usage with the first build, this should be created as a new intent and create a new epic in jira, as part of the Plan process we will define the changes."

## Problem

To define with Rick, in Rick's words.

## Proposed outcome

To define with Rick.

## Changes

Each change is logged as Rick describes it, then sorted: in this intent, in another future intent, or not now.

| # | In Rick's words | What it affects | Decision |
|---|---|---|---|
| 1 | **In Workout - Edit.** "Problem: currently if you start a workout you can not make changes to the workouts carried over from the template. You can add a new workout and delete the one from the template. Add ability to edit the exercise after the workout has started with the same option as is available from the Workout Templates screen." | Workout log: set panel settings (v1 item 10), section editor (R13). Template editor's exercise panel reused. R8 still holds: changes apply to today only. | Proposed: in v2. Awaiting Rick. |
| 2 | **Record Workout - Treadmill.** "Problem: there are additional fields available from the Treadmill UI at the end of the workout. Add Optional Additional Treadmill metrics (see image): Incline Average, Incline Max, Speed average, Speed Max. Add note field." | Cardio panel (R15), Past workout view, cardio record (new fields, Dexie version upgrade). Images: intent/v2/evidence/treadmill-summary-57min.jpg and treadmill-summary-43min.jpg (Rick, 2026-12-21). The treadmill's end screen shows time, distance, pace (min/mi), calories (est), elevation gain (ft), incline avg and max, speed avg and max. | Proposed: in v2. Awaiting Rick. |
| 3 | **Goals.** "Workout need a minimum, baseline 20 minutes" | Weekly goals (R24), Home rings, weekly goal math. | Proposed: in v2. Meaning to confirm (open question 3). |
| 4 | **New idea.** "Problem: I would like a way to quickly look at a workout and see how intense is was, this can be based on watch data, like active calories divided by time, and there is also an average hear rate. Create workout intensity metric: Create a workout intensity score based on time, calories and Average heart rate. This can use the 5 level workout zone concept as a reference, where 1 is virtually no exercise, and 5 is a max intensity workout for the duration." | New derived score from data v1 already records (time, Active Cal, avg heart rate). Shown on History and Past workout. May need a profile input (age or max heart rate) for zones. | Proposed: in v2. Awaiting Rick. |

## Success measures

To define with Rick. They measure whether the app works for the user, not the user's habits.

## Affected users and systems

To define with Rick.

## Scope

To define with Rick, including whether any existing future intent (Jira YAFA-1 to YAFA-8) is pulled into v2.

## Constraints

To confirm with Rick. The v1 constraints (intent/v1/intent.md) apply unless this intent changes one on purpose.

Known now:
- v2 has to work with the workouts and weights already on the phone. They must survive the update.
- On-phone storage is temporary and has no export. The F2 storage risk stays accepted until cloud data (YAFA-2) is built.

## Open questions

1. What did using v1 show needs to change? (Rick)
2. Does v2 include any existing future intent, such as cloud data? (Rick)
3. Change 3: does "minimum, baseline 20 minutes" mean a workout shorter than 20 minutes does not count toward the weekly workouts goal, or something else? (Rick)
4. Change 1: which edits are missing today? v1 item 10 added a settings button in the set panel; what can't it change that the Workout Templates screen can? (Rick)
5. Change 2: images received 2026-12-21. Are the four metrics Rick named the full list, or do elevation gain and the treadmill's calorie estimate also belong? Pace can be worked out from time and distance. (Rick)
6. Change 4: what goes into the score, and does it need age or max heart rate in Profile? (Rick, then Design)

## Decisions

- 2026-12-21: v2 is a new intent with its own Epic, branch and pull request. Its changes are defined during Plan (Rick).

## Revision notes

- 2026-12-21: Draft opened. No changes defined yet.
- 2026-12-21: Changes 1 to 4 logged from Rick's "V2 Feedback" notes, each proposed for v2 pending his confirmation. Open questions 3 to 6 added.
