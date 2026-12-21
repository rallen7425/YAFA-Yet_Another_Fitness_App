# Intent: YAFA v2, changes and enhancements from using v1

| | |
|---|---|
| Author | Rick Allen (originator and product owner) |
| Drafted with | Claude |
| Status | Accepted by Rick, 2026-12-21. |
| Jira | Epic YAFA-9 (https://rallen7425.atlassian.net/browse/YAFA-9) |
| Branch | intent/v2 |
| Source | Rick's use of v1 (five workouts, 2026-12-14 to 2026-12-19, intent/v1/feedback.md) and the Plan interview for this intent |

## Starting point (Rick, 2026-12-21)

"The next intent will be a more comprehensive set of changes and enhancements based on usage with the first build, this should be created as a new intent and create a new epic in jira, as part of the Plan process we will define the changes."

## Problem

In Rick's words, from his v2 feedback (2026-12-21):
- "currently if you start a workout you can not make changes to the workouts carried over from the template." "I did not see any options for editing it, including correcting what was set up in the workout template, which could be wrong or maybe has changed."
- "there are additional fields available from the Treadmill UI at the end of the workout"
- "Workout need a minimum, baseline 20 minutes". (Claude, to confirm: today a workout of any length counts toward the weekly workouts goal.)
- (Claude, to confirm: changes made during a workout cannot be kept for next time without rebuilding a template by hand, change 5.)

## Proposed outcome

Claude's draft from Rick's answers, to confirm at the gate: during a workout Rick can fix any exercise carried over from a template for that day, and keep a changed workout as a new template; a treadmill workout keeps what the treadmill shows at the end; and the workouts goal counts only real workouts, those at least as long as the minimum time Rick sets.

## Changes

Each change is logged as Rick describes it, then sorted: in this intent, in another future intent, or not now.

| # | In Rick's words | What it affects | Decision |
|---|---|---|---|
| 1 | **In Workout - Edit.** "Problem: currently if you start a workout you can not make changes to the workouts carried over from the template. You can add a new workout and delete the one from the template. Add ability to edit the exercise after the workout has started with the same option as is available from the Workout Templates screen." | Workout log: set panel settings (v1 item 10), section editor (R13). Template editor's exercise panel reused (R7: Type and Body part, sets, Start with, Remove). Type and Body part belong to the exercise itself, so a fix there shows everywhere that exercise is used. R8 (today only) to confirm, open question 7. Rick, 2026-12-21: "I did not see a way to make changes to a specific exercise after the workout started, I see the edit pencil, which opens screen where you can move order and delete exercise in the current workout, but I did not see any options for editing it, including correcting what was set up in the workout template, which could be wrong or maybe has changed. I would expect from the edit window to be able to tap the exercise and then be in a similar edit exercise screen as when you are editing an exercise from within the edit screen on the Workout Template section." Rick, 2026-12-21: "the rule still applies, any changes from within the workout are specific to that workout and do not update the template. I think it is OK that Type and Body part are not changable, it is reasonable that changes to those are best done elsewhere or by adding a new exercise." And: "the update is for today only, to change the template the user should go to the Workout Templates." | **In v2** (Rick, 2026-12-21). |
| 5 | **Save as Workout Template.** "I think this introduces a new change, provide a Save as Workout Template option if any changes where made at the end of the workout when saving. This can give a warning prompt that this is a new Workout and a link to templates to edit the original template, this could appear after saving the workout, or from History" | Finish workout pop-up or after Save workout, Past workout (History), Workouts tab. Creates a new template from a recorded workout; the original template is unchanged (R8). Uses the existing Template record. | **In v2** (Rick, 2026-12-21). Where it appears goes to Design (open question 8). |
| 2 | **Record Workout - Treadmill.** "Problem: there are additional fields available from the Treadmill UI at the end of the workout. Add Optional Additional Treadmill metrics (see image): Incline Average, Incline Max, Speed average, Speed Max. Add note field." | Cardio panel (R15), Past workout view, cardio record (new fields, Dexie version upgrade). Images: intent/v2/evidence/treadmill-summary-57min.jpg and treadmill-summary-43min.jpg (Rick, 2026-12-21). The treadmill's end screen shows time, distance, pace (min/mi), calories (est), elevation gain (ft), incline avg and max, speed avg and max. Rick, 2026-12-21: "I suggest not using the Calories from the Treadmill and using the watch instead which should include the full workout, including non treadmill activities. I think Elevation gain is good to include, and agree, pace can be calculated and we should avoid manual entry where it is unnecessary." Fields: incline avg, incline max, speed avg, speed max, elevation gain, note, all optional. Not entered: treadmill calories (Watch Active Cal covers the whole workout), pace (calculated from time and distance). | **In v2** (Rick, 2026-12-21). |
| 3 | **Goals.** "Workout need a minimum, baseline 20 minutes" | Weekly goals (R24), Home rings, History "N of M", weekly goal math. Rick, 2026-12-21: "my intent was that there is a field in the set goals screen to set minimum time, a workout only counts towards a goal if the length of the work is at least as long as the minimum time. Assume 20 minutes is the default minimum time, a workout of 1 minute or a workout of 15 minutes would not count toward the goal, while a workout of 20:01 minutes, or 23 minutes, or 45 minutes, etc. would count toward the number of workouts goal. This minimum is not related to the time goal or the calories goal" Assumption: a workout's length is the one v1 already uses for the minutes goal (Watch time if entered, else the timer); confirm in Design. | **In v2** (Rick, 2026-12-21). |
| 4 | **New idea.** "Problem: I would like a way to quickly look at a workout and see how intense is was, this can be based on watch data, like active calories divided by time, and there is also an average hear rate. Create workout intensity metric: Create a workout intensity score based on time, calories and Average heart rate. This can use the 5 level workout zone concept as a reference, where 1 is virtually no exercise, and 5 is a max intensity workout for the duration." | New derived score from data v1 already records (time, Active Cal, avg heart rate). Shown on History and Past workout. May need a profile input (age or max heart rate) for zones. Rick, 2026-12-21: "we can add age to the profile. However, the reference to Heart Rates zones was just a reference or analogy, not a direct link or requirement, my intent was that the intensity rating could be broken into 5 zones for reference, rather than showing an arbitrary number that would not be as meaningful. This zone could be based mainly on average heart rate, but if that is the metric than it makes me question it and instead just show the average heartrate for the workout" | **Another future intent** (Rick, 2026-12-21: "we will defer the workout intensity for now"). Age in Profile goes with it. |

## Future intents from this Plan

| Intent | What it adds | Depends on |
|---|---|---|
| Workout intensity rating (change 4) | A quick read of how hard a workout was, in 5 levels rather than an arbitrary number, from Watch data (time, Active Calories, average heart rate), with age added to Profile. Heart rate zones were an analogy, not a requirement. Open: whether a rating adds enough over showing average heart rate (Rick, 2026-12-21) | v2; enough workouts to judge it against |

## Success measures

They measure whether the app works for the user, not the user's habits.

Rick, 2026-12-21: "success = 2 workout cycles testing the features" and "one workout cycle = a workout completed, saved, and recorded"

So v2 succeeds when Rick completes, saves and records 2 workouts on v2 that test the features below between them. Note (Claude): check 2 needs one of the two to be a treadmill workout; check 3 needs a workout under the minimum time, which can be a short test workout or an edited past workout.

Features to test in those cycles (Claude's draft; Rick to confirm at the gate):
1. In a real workout, change today's settings on a carried-over exercise from the section editor; the template stays unchanged (change 1).
2. Log a treadmill workout with the new fields from the treadmill's end screen and see them on Past workout (change 2).
3. A workout under the minimum time does not count toward the workouts goal; one at or over it does, on Home and in History (change 3).
4. Save a changed workout as a new template, then start a workout from it (change 5).
5. v1 workouts, templates and weights are all still there after the update.

## Affected users and systems

Proposed (to confirm at the gate):
- Rick, the only user, on his iPhone. Same web app and address as v1 (https://yafa-fitness.vercel.app).
- Screens: workout log section editor (R13), cardio panel (R15), Finish workout and Past workout (R16, R20), Weekly goals (R24), Home rings and History "N of M" (R18, R19), Workouts tab (R5 to R7).
- Data: the cardio record gains optional fields; Goals gains Minimum time. Both need a Dexie version upgrade that keeps v1 data.

## Scope

In v2 (Rick, 2026-12-21, "this is the full list for V2"): changes 1, 2, 3 and 5.

Not in v2: change 4 (Workout intensity rating, a future intent above) and the existing future intents (Jira YAFA-1 to YAFA-8). "other changes will be incorporated in the future" (Rick, 2026-12-21).

## Constraints

The v1 constraints (intent/v1/intent.md) apply; this intent changes none of them. To confirm at the gate.

Known now:
- R8 stands: edits during a workout apply to that workout only and never change a template; templates change only from Workout Templates (Rick, 2026-12-21).
- Avoid manual entry where a value can be calculated, such as pace (Rick, 2026-12-21).
- Calories come only from the Watch (Active Calories), which covers the whole workout; the treadmill's estimate is not recorded (Rick, 2026-12-21).
- No suggestions of weights or workouts (v1 spec flag F5). Save as Workout Template is started by Rick, never suggested.
- Same web app and address as v1, so the data on the phone carries over. Built on branch intent/v2 with one pull request (REVIEW.md).
- v2 has to work with the workouts and weights already on the phone. They must survive the update.
- On-phone storage is temporary and has no export. The F2 storage risk stays accepted until cloud data (YAFA-8) is built.

## Open questions

1. What did using v1 show needs to change? (Rick)
2. Answered 2026-12-21 (Rick): no; v2 is changes 1, 2, 3 and 5 only. Other changes come in future intents.
3. Answered 2026-12-21 (Rick): a Minimum time field on Weekly goals, default 20 minutes; only workouts at least that long count toward the workouts goal. Minutes and Active Calories goals unchanged. See change 3.
4. Answered 2026-12-21 (Rick): tap an exercise in the section editor (edit pencil) to open an edit exercise screen like the one in the template editor. See change 1.
5. Answered 2026-12-21 (Rick): add elevation gain; leave out treadmill calories and pace. See change 2.
6. Change 4 deferred to a future intent (Rick, 2026-12-21). Carried there: does a 1 to 5 rating add enough over showing average heart rate, and what goes into it?
7. Answered 2026-12-21 (Rick): today only. R8 stands; Type and Body part are not editable from a workout. See change 1 and Decisions.
8. Change 5: does Save as Workout Template appear after saving the workout, from History, or both? (Rick, then Design)

## Decisions

- 2026-12-21: v2 is a new intent with its own Epic, branch and pull request. Its changes are defined during Plan (Rick).
- 2026-12-21: Intent accepted by Rick, as written, including the drafts marked "Claude". Plan gate passed; v2 moves to Design.
- 2026-12-21: R8 stands. Edits made during a workout apply to that workout only and never change the template; templates change only from Workout Templates. Type and Body part are not editable from a workout; change them elsewhere or add a new exercise (Rick).
- 2026-12-21, at Design (supersedes the Type and Body part part of the decision above): from a workout, tapping an exercise's name opens an edit screen like Workout templates', with name, type, body part and one side at a time (these change the exercise everywhere), plus today's sets and Start with (today only; R8 stands for the template). Workout templates' exercise panel also gets the name. Rick: "need to be able to change exercise type and exercise body part, this would match the behavior on the Workout Templates screen. - Note this is a change from the intent.md, which is understood." Details in spec.md R30, R7, R1.

## Revision notes

- 2026-12-21: Draft opened. No changes defined yet.
- 2026-12-21: Changes 1 to 4 logged from Rick's "V2 Feedback" notes, each proposed for v2 pending his confirmation. Open questions 3 to 6 added.
- 2026-12-21: Changes 1 and 2 detailed from Rick's answers. Open questions 4 and 5 answered; 7 added.
- 2026-12-21: Open question 7 answered (R8 stands). Change 5 (Save as Workout Template) added from Rick's answer; open question 8 added.
- 2026-12-21: Change 3 defined from Rick's answer (Minimum time on Weekly goals); open question 3 answered.
- 2026-12-21: Change 4 refined: heart rate zones were an analogy, not a requirement; age can go in Profile.
- 2026-12-21: Change 4 deferred to a future intent, Workout intensity rating (Rick).
- 2026-12-21: The v2 list is closed: changes 1, 2, 3 and 5. No existing future intent is pulled in (Rick).
- 2026-12-21: Changes 1, 2, 3 and 5 confirmed in v2; change 4 deferred. Problem, Affected users and systems, and Scope drafted from Rick's answers. Success measures, Proposed outcome and Constraints still to confirm.
- 2026-12-21: Success measures set: 2 workout cycles testing the features (Rick).
- 2026-12-21: Workout cycle defined (Rick). Proposed outcome and Constraints drafted for review at the gate.
- 2026-12-21: Accepted by Rick.
- 2026-12-21: Jira references corrected (Rick): the v2 Epic is YAFA-9, not YAFA-20; cloud data is YAFA-8. Keys checked against Jira the same day.
- 2026-12-21: Decision added at Design for change 1 (Rick's review of the screens); the earlier Type and Body part decision is marked superseded, not removed.
