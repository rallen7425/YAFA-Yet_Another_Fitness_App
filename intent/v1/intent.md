# Intent: YAFA (Yet Another Fitness App), first version

| | |
|---|---|
| Author | Rick Allen (originator and product owner) |
| Drafted with | Claude |
| Status | Accepted 2026-12-12 by Rick Allen |
| Date | 2026-12-12 |
| Source | framing/BRIEF.md (framing, 2026-11-23 to 2026-12-11). Fact IDs (F, FR) and assumption IDs (A) refer to that brief. |

## Problem

### In Rick's words (2026-12-12, lightly edited for spelling only)

The problem that is being addressed here is that none of the current fitness apps, which there are many, fit my personal needs. The core activity I want is to keep track of my workouts, specific to my set of exercises. This replaces the old school paper chart with a table and clipboard that I used to use 20 years ago to write down the list of exercises and the weight or machine setting and record the reps.

Most today are based on a particular workout philosophy, body weight workouts, calisthenics, and many of these are based on gimmicks or tied to a personality etc. So there is a major category of apps that give you predefined workouts, either optimized to you or a catalog of workouts, etc. Most of these require you to go through a lengthy and frustrating questionnaire, presumably to personalize the workout, but these make it hard to get a feel for if the workout makes sense or not.

Another category has lengthy lists of exercises to pick from, with no guidance, some with short videos, others with photos or illustrations. These are helpful, but tedious.

Another category are the apps that are more about linking to your fitness app or watch, tracking heart rate or other metrics.

Then there are some basic trackers, which tend to be very simplistic, but difficult to update or customize.

I have also tried creating the tracking sheet in Excel/Google Sheets or in OneNote. This gets the job done, but I spend more time creating the tracker sheet or table than actually using it, and they are difficult to edit or update or incorporate a variation, such as if I have more or less time, or a piece of equipment is not available, etc.

Also, related, my goal as an older man is to get back in shape after not exercising for a lengthy period of time. So there is a lot of motivation to track progress as I am trying to get back to my previous state of health. This means steady change as I progress: what works in week 4 is not the same as month 4, as I improve I will be able to do more and different types of exercises. An exercise app based on a specific type of workout, or where I can choose from various different unconnected workouts, is not helpful, and it is overwhelming to choose from a large set of different workout options. Simplicity is important. I also want to tie in performance stats from my Apple Watch to help monitor my progress, but this is simple information, not like the tracker apps geared towards more advanced users, like endurance runners or bikers, etc.

I also want to track food and diet. This is a completely different category and has complete, complex apps; for me this needs to be simple, enough to discuss with my nutritionist.

One comparison I come back to is the GameChanger app, which I used with my son's baseball. It is an app to replace the old school paper books that you can still buy at sporting goods stores. Instead of filling out the paper template with pencil and erasing as necessary when there are changes, the user enters each team's lineup and the players' positions, records each pitch and the result (ball, swinging strike, double to right field, Joey on 3rd base scores), and then it records the player stats and even has an AI-generated recap that reads like a newspaper article. There is a clear analogy: some brief setup, record the action, show the stats and improvement over time.

### The gap, in short

No existing option is a simple log of Rick's own exercises that keeps up with him as he progresses:

| What exists | Why it doesn't fit |
|---|---|
| Philosophy or program apps (predefined or "personalized" workouts, catalogs) | Tied to one approach or a gimmick; long onboarding questionnaires; hard to judge whether the workout makes sense |
| Exercise library apps (long lists, videos, photos) | Helpful but tedious; no guidance |
| Watch and metrics apps | About heart rate and metrics, geared to advanced athletes, not logging a gym session |
| Basic trackers | Simplistic, hard to update or customize |
| DIY sheets (Excel, Google Sheets, OneNote, paper) | Work, but building the sheet takes longer than using it; hard to change when time or equipment varies (F7, F8) |
| Food and diet apps | A separate, complex category; Rick needs only enough to discuss with his nutritionist |

What it costs today: workouts go unrecorded or the log is abandoned (F8), progress over weeks and months is guessed rather than seen, and conversations with his doctor and nutritionist run on memory rather than a record (F20, F22).

## Proposed outcome

A simple log of Rick's own exercises that replaces the clipboard and paper chart. Like GameChanger for a ball game: some brief setup, record the action, show the stats and improvement over time (F5; Rick, 2026-12-12):
- Recording a workout is quick and bends to the day: exercises can be swapped, removed or added without friction (F8, F17, F51), and the weight and reps from last time are at hand to pick the next weight (F28).
- It keeps up as Rick progresses: what fits week 4 is not month 4, so exercises and weights change over time without rebuilding anything (Rick, 2026-12-12).
- Weekly weight is recorded and its trend is easy to see (F25, F53).
- Progress against weekly goals (workouts, time, Active Calories) is visible at a glance (F26, F42).
- Later, meals and "how I feel" notes are just as easy to record (F19, F30), so Rick can answer his doctor's and nutritionist's questions from the record instead of memory (F15, F22, F23).

## Success measures

Success is Rick's ability to use the app, not his personal workout patterns: a missed workout may have nothing to do with the app (Rick, 2026-12-12).
1. Record workouts successfully for a week: a minimum of 4 consecutive workouts, including weights for different body parts and cardio.
2. Record a workout successfully with changes to the starting template (swap, remove or add exercises).
3. At least 3 rounds of feedback and updates to refine the experience. The first version is not assumed to be a success.

"Successfully" (confirmed by Rick, 2026-12-12): entered during or right after the workout without a workaround, and correct when viewed later (exercises, sets, weights, cardio, Watch numbers).

Replaces the earlier draft measure of a month of regular logging including meals (F33, F39), which tracked Rick's habits rather than the app and included meals, which are outside this version.

## Affected users and systems

Users:
- Rick, the first and only user for now (F1): an older adult getting back in shape after a long break, motivated by seeing steady progress (Rick, 2026-12-12).
- Later, an App Store version for people getting back in shape: likely Gen X, possibly boomers or older millennials, who dislike fitness apps but want to track progress to share with a doctor or others (BRIEF section 3; F2). Unverified (A6).

Consumers of the information (not app users):
- Rick's doctor and nutritionist: they want what he did, not how much (F29), and rough estimates and general patterns of what he eats (F23).

Systems:
- Apple Watch and the Apple Fitness app: source of workout time, Active Calories and average heart rate. Typed in by hand in v1; automatic sync is a future intent (F40).
- iPhone: v1 runs as a web app in the phone's browser, with data stored on the phone. Apple Health is a later source, after a native app (F40).
- Later: Supabase (cloud database and identity) for cross-device use (Rick, 2026-12-12).
- Treadmill: time and distance entered by hand, no integration (F50).
- Later: photo-based food capture (F24) and the Apple App Store (F2).

## Scope

This intent (v1): a web app used on Rick's iPhone, for tracking and capturing workouts and weekly weight, with data stored locally on the phone (F53; Rick, 2026-12-12).

Not in this intent: meals, how I feel, cloud data and accounts, a native iOS app, and Watch or Apple Fitness integration. Each is a future intent below.

## Future intents (conceptual)

Each line becomes its own intent.md, drafted and accepted on its own, when Rick chooses to start it. Each is also an Epic in Jira (https://rallen7425.atlassian.net/jira/software/projects/YAFA/boards/2), created 2026-12-20; intent.md stays the source of truth. Listed here so v1 is designed with them in mind, not built for them now.

| Intent | What it adds | Depends on |
|---|---|---|
| Meals and how I feel (Jira YAFA-7) | Simple text meal logging (breakfast, lunch, dinner, snack, custom labels) and how-I-feel notes with a 5-face scale, enough to discuss with a nutritionist (F19, F23, F30) | v1 |
| Cloud data and identity (Jira YAFA-8) | Move data from the phone to the cloud (Supabase database and identity), with sign-in and viewing across devices, including web and iPad (Rick, 2026-12-12) | v1 |
| Native iOS app (Jira YAFA-3) | Evolve the web app into an iOS app (Rick, 2026-12-12). Must include a portrait-only lock: the web app cannot lock orientation on iPhone (feedback item 12, Rick, 2026-12-20) | v1; cloud data recommended first |
| Apple Watch and Apple Fitness integration (Jira YAFA-4) | Workout time, Active Calories and average heart rate arrive automatically instead of being typed (F40) | Native iOS app (Apple Health access needs a native app) |
| Exercise database (Jira YAFA-1) | A built-in list of exercises, categorized by body part (chest, biceps and so on) and workout type (upper body strength, full body bodyweight, cardio), so Rick picks from existing exercises instead of typing them, and can still add his own. Must balance easy adding without typing against a catalog that overwhelms when scrolled (Rick, 2026-12-12) | v1 |
| Voice and natural-language workout entry (Jira YAFA-2) | "What do you want to do today?": create today's workout, or add an exercise, by voice or typed prompt. Linked to the exercise database, so "add barbell bench press" is already understood (Rick, 2026-12-12) | Exercise database |
| Workout plan and suggested next workout (Jira YAFA-5) | A simple, flexible plan: Rick says what today is about ("upper body strength training", "lower body strength") and the app generates the list of exercises, plus a suggested next workout. Not a trainer program built on a particular philosophy (Rick, 2026-12-12) | v1; exercise database; enough workout history |
| Later ideas, not committed (Jira YAFA-6 (children YAFA-10 to YAFA-13)) | Photo meal capture (F24); an AI-written workout or weekly recap, like GameChanger's game recap; App Store release (F2); points (F27) | Varies |

Design note for v1: keep the data model and screens ready for these without building any of them. For example: records that can later sync; a + menu that can grow; and each exercise stored as a named item with a body part and workout type, so a later exercise database and voice entry can map to Rick's own exercises.

## Constraints

- Not a diabetes or medical app. No glucose, blood sugar, or data from medical devices. Personal observations Rick would tell a professional are fine (BRIEF section 6, F32).
- Medication is not part of the app (F48).
- Not a trainer app built on a particular workout philosophy, and no prescribed programs (BRIEF section 6; Rick, 2026-12-12). In v1 the app does not suggest workouts or next weights; Rick decides (F28). A future intent may generate a day's exercise list from the focus Rick chooses, which fits this constraint.
- Automatic data only from Apple Watch and iPhone. Everything else is typed in (F32, F40, F50).
- Simplicity first: no long onboarding questionnaire, no large catalog of workouts to choose from, no single workout philosophy (Rick, 2026-12-12).
- Watch stats stay simple (time, Active Calories, average heart rate), not advanced-athlete analytics (Rick, 2026-12-12).
- Points or scoring is deferred (decision 2026-12-11; idea logged as F27).
- v1 is a web app used on iPhone, with data stored only on the phone: no account, no cloud (Rick, 2026-12-12).
- Solo builder (Rocky Coast Labs).
- Health-related personal data, so privacy matters now and Apple's health data rules apply before any App Store release.

## Open questions

Carried into Design (answer in spec.md or carry forward):
1. Starter strength templates: exercises, sets, reps and starting weights for Upper body, Lower body, Upper push, Upper pull, Full body. (Rick to provide)
2. Warm-up: record only done plus minutes, or individual stretches? (Rick)
3. Changes made during a workout: today only, or saved to the template? (Rick)
4. Cardio intervals: type plus total time and distance, or each interval? (Rick)
5. Exercise kinds: weights, bodyweight reps, timed holds, assisted. Complete? (Rick)
6. Which iPhone health data, if any, matters beyond the Watch numbers? (Rick)
7. How Rick will show information at an appointment: on the phone, a summary page, or an export? (Rick, then clinicians)
8. Do people like Rick share this problem? Test before the App Store phase (A6). (Interviews)
9. With data only on the phone, how is it protected from loss before the cloud intent: an export or backup file, and how often? (Rick, Design)

## Key risks

- Logging gets abandoned again, as with OneNote, if entry is slower or more rigid than the day needs (BRIEF H1b, R1).
- The first version relies on manual entry of Watch numbers, so early friction may reflect the stopgap more than the idea (A26, R14).
- Data stored only in the phone's browser can be lost if the browser's storage is cleared or the phone is replaced. Mitigation to decide in Design (open question 9).
- Meal logging, a future intent, is where Rick expects to struggle (F12); photo capture quality is the biggest later bet (A7).

## Decisions this intent rests on

- 2026-11-23: Rick is the first user; App Store later (F1, F2).
- 2026-11-23: Food stays in scope; fitness first because it is the easiest start (F19).
- 2026-12-11: First version is workouts and weekly weight (F53). Points deferred.
- 2026-12-11: Watch stays independent in the first version; time, Active Calories and average heart rate are entered at the end of a workout.
- 2026-12-12: This intent covers v1 only: workouts and weekly weight. Meals and how I feel move to their own intent.
- 2026-12-12: Three more future intents named by Rick: exercise database, voice and natural-language workout entry, workout plan and suggested next workout. The plan intent generates exercises from a focus Rick chooses; Rick confirmed this does not conflict with the no-trainer-app constraint.
- 2026-12-12: v1 is a web app with data stored locally on the phone. Cloud data and identity (Supabase), a native iOS app, and Watch and Apple Fitness integration are each future intents.

## Revision notes

- 2026-12-20: Future intents added to Jira as Epics YAFA-1 to YAFA-8 (later ideas as tasks YAFA-9 to YAFA-12).
- 2026-12-21: Jira keys in the future intents table corrected to match Jira (Rick asked for the v2 Epic fix; the same check found these). Later ideas are tasks YAFA-10 to YAFA-13; YAFA-9 is the v2 Epic.
- 2026-12-20: Native iOS app future intent gains a portrait-only lock (feedback item 12; not possible in the web app).
- 2026-12-15: One side at a time and Timed exercise countdown removed from future intents: Rick reclassified both as v1 design enhancements (spec.md section 7b), not new intents.
- 2026-12-15: One side at a time added as a future intent after it was pulled from the v1 feedback round (Rick).
- 2026-12-15: Timed exercise countdown added as a future intent, from the success-measure week feedback (Rick).
- 2026-12-12: Accepted by Rick. "Successfully" definition confirmed. Plan gate passed; the repo's first commit records it.
- 2026-12-12: Plan intent clarified by Rick (generate today's exercise list from a chosen focus; not a philosophy-based trainer), conflict flag removed and the constraint reworded. Exercise database row notes the easy-adding vs overwhelming-catalog balance.
- 2026-12-12: Future intents added: exercise database, voice and natural-language entry, workout plan and suggested next workout (flagged against the no-recommendation constraint). v1 design note extended to store exercises with body part and workout type.
- 2026-12-12: Scope limited to v1 (workouts, weekly weight). Platform set: web app, local data on the phone. Future intents section added (meals and how I feel, cloud data and identity, native iOS, Watch integration). Data-loss risk and open question 9 added.
- 2026-12-12: Success measures rewritten by Rick: based on his ability to use the app (4 consecutive workouts in a week across body parts and cardio, a workout recorded with template changes, at least 3 feedback and update rounds), not his personal patterns.
- 2026-12-12: Problem rewritten from Rick's own statement (the gap across existing app categories and DIY sheets, progression over months, simplicity, the GameChanger analogy). Outcome, users and constraints updated to match.
- 2026-12-12: First draft, from BRIEF.md. Design work (wireframes, SCREENS.md) started before this intent; logged in SDLC.md as a deviation and treated as Design input.
