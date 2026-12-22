# SDLC.md: YAFA project status

Process: Rocky Coast Labs project playbook, saved in Rick's Claude account as the skill **rcl-sdlc-playbook** (v1.1, 2026-12-12). The playbook lives in the skill; this file holds only YAFA's status. Source: Anthropic, "The AI-native SDLC playbook" (https://claude.com/resources/articles/the-ai-native-sdlc-playbook).

## Project status: YAFA (Yet Another Fitness App)

- Repo: https://github.com/rallen7425/YAFA-Yet_Another_Fitness_App (private), created 2026-12-12 at the Plan gate.
- Stage 0, Frame: complete. framing/BRIEF.md.
- Stage 1, Plan: complete. intent/v1/intent.md accepted 2026-12-12 (first commit a8933c8).
- Stage 2, Design: complete. intent/v1/spec.md accepted 2026-12-12. Artifact: intent/v1/spec.md. Inputs: the accepted intent, the design canvas (https://claude.ai/artifact/XjJfzfvfujDH9nYGgkvatd) and design/SCREENS.md. Canvas work done before the intent was accepted is logged as a deviation and treated as input.
- Case study: CASE-STUDY-LOG.md, started 2026-12-12, backfilled from 2026-11-23.
- Stage 3, Build: complete, 2026-12-12 to 2026-12-21. v1 is live at https://yafa-fitness.vercel.app and accepted by Rick. Test and Deploy ran inside Build, milestone by milestone. History: AGENTS.md and CLAUDE.md (@AGENTS.md) added. Stack (Rick): React 19 + TypeScript, Vite, React Router, vite-plugin-pwa, Dexie (IndexedDB), Tailwind 4, Vitest + Playwright, Vercel; follows the Summer Village single-page app pattern. intent/v1/plan.md approved 2026-12-12 (seven milestones, M0 to M6). M0 Scaffold done 2026-12-14: deployed to https://yafa-fitness.vercel.app (Vercel project `yafa`), deep routes checked in production. Accepted by Rick on his iPhone 2026-12-14: added to the Home Screen as "YAFA Fitness", opens full screen at the right address. M1 Data and core logic done 2026-12-14: Dexie schema version 1, starter data seeded on first open, "Last", set formatting, weekly goals and units, all unit tested (43 Vitest tests, plus a WebKit seeding check). Accepted by Rick 2026-12-14. M2 Workout log built 2026-12-14: record a full workout from a template, with Last, the set and cardio panels, Add exercise and Finish; 66 unit and 10 browser tests pass. Deployed to production 2026-12-14; the browser tests pass against it. Feedback round 1 so far: Start workout before the timer runs (R10) and Discard workout (R16), both added at Rick's request, plus a data upgrade and reliable app updates; Rick confirmed all of them on his iPhone 2026-12-14. Section editor gained + Add exercise (R13) at Rick's request. Accepted by Rick 2026-12-14; his feedback from real workouts comes at the end of Build instead of after M2 (deviation from the plan, at his choice). Carry-forward items resolved by Rick (plan section 8): keyboard fine so far, drag handles in M3, History in M4, starter placeholders stand. Testing approach: functional checks on the phone each milestone; one complete personal workout when the full version is ready. M3 Workouts tab built 2026-12-14: list with Edit, Duplicate and Delete and their prompts, Create New Workout Template, template editor with drag to reorder and the exercise panel; 81 unit and 22 browser tests pass. Deployed to production 2026-12-14; the browser tests pass against it. Next: Rick creates or edits a template on his phone.
M4 Home, History, Past workout and Weight built 2026-12-14; 96 unit and 28 browser tests pass. Deployed to production 2026-12-14; the browser tests pass against it. Next: Rick checks it on his phone.
M5 Menu and settings built 2026-12-14: Menu pop-up, Weekly goals, Profile, Units, About, Add to Home Screen tip; 100 unit and 34 browser tests pass. Deployed to production 2026-12-14; the browser tests pass against it. Next: Rick sets his own goals on his phone.
M6 hardening 2026-12-14: acceptance checks for R1 to R29 pass (intent/v1/acceptance.md), accessibility sweep, offline and no-network tests; 100 unit and 37 browser tests. Rick's phone checks: airplane mode and keyboard pass; F2 storage (8 days unopened) deferred and carried forward. Success-measure week in progress from 2026-12-14, on the M6 build (deployed 2026-12-14). M3 to M6 accepted by Rick 2026-12-14. Live-workout fixes go straight to main as part of the initial build, logged in intent/v1/feedback.md; new intents after v1 go on a branch with a pull request. Build closed 2026-12-21, after the success-measure week and its feedback rounds; F2 closed the same day without testing.
- Stage 6, Maintain: current from 2026-12-21. Nothing carried in from Build.
- Next change, v2 (changes and enhancements from using v1), branch intent/v2, Jira Epic YAFA-9. Stage 1, Plan: complete. intent/v2/intent.md accepted 2026-12-21. Stage 2, Design: complete. intent/v2/spec.md accepted 2026-12-21 (screens in design/v2/ and the canvas row "v2 · Changes from using v1"). Stage 3, Build: M1 to M6 built, merged (pull request 1) and deployed 2026-12-21. Accepted by Rick 2026-12-22 after two workouts on his phone (success measure met). Build closed; v2 is in Maintain.

- Jira: https://rallen7425.atlassian.net/jira/software/projects/YAFA/boards/2 (Atlassian connector). Future intents are Epics YAFA-1 to YAFA-8 (later ideas as tasks YAFA-10 to YAFA-13); the v2 Epic is YAFA-9; the repo docs stay the source of truth.
- Jira core artifact fields (added 2026-12-21, Rick): URL fields Intent (customfield_10042), Spec (10043), Design (10044), Build plan (10045), Feedback (10046) and Pull request (10047), on the YAFA2: Kanban Epic Screen. Each is set at its gate. Branch links switch to main when the pull request merges. Other material goes in the description or Web links.

## Resume here (next session)

State on 2026-12-22, v2 accepted:
- Rick tested v2 on his phone with two recorded workouts on 2026-12-21 and accepted it 2026-12-22 (intent/v2/feedback.md item 2). Success measure met. v2 Build closed.
- Stage 6, Maintain, for v1 and v2. Nothing carried forward. New findings go through the five paths; new functionality starts a new intent (Jira Epics YAFA-1 to YAFA-8, tasks YAFA-10 to YAFA-13, and the deferred Workout intensity rating).

State on 2026-12-21, v2 deployed:
- Rick approved the merge and then the deploy. Pull request 1 merged to main (472de3d) and branch intent/v2 deleted. Jira YAFA-9 links point to main.
- Deployed to production (index-BCjBVStH.js to index-DWhsvGJw.js; 11 deep routes 200; 68 Playwright tests pass against production, offline included).
- To go back: the v1 deployment is dpl_GgzQTSrSm3FTLf9V9rVfSBD57LrU. v1 code can open the upgraded data. Going back needs Rick's approval.
- Next: Rick reopens the app, checks that workouts, templates, weights and goals are all there, then records two workouts that use the new features (intent success measure). Findings go in intent/v2/feedback.md.

State on 2026-12-21, v2 built, pull request open:
- M1 to M6 of intent/v2/plan.md are built on branch intent/v2. 175 Vitest and 68 Playwright tests pass locally. Requirement by requirement: intent/v2/acceptance.md. Departures: plan.md section 9.
- The upgrade was rehearsed with the real v1 and v2 builds on one address: every v1 record came through identical.
- A v1 bug was found and fixed on the branch: cardio distance rounded to one decimal when an entry is opened and saved (intent/v2/feedback.md item 1). It is still in production until v2 is deployed.
- Pull request: https://github.com/rallen7425/YAFA-Yet_Another_Fitness_App/pull/1 (set on YAFA-9). Preview deployed; 67 of 68 browser tests pass on it, and the offline test can't run behind Vercel's login (acceptance.md).
- Next: Rick reviews the pull request. Two separate approvals: the merge, then the production deploy. Before the deploy Rick notes the number of workouts, templates and weights on the phone, and checks them after.

State on 2026-12-21, v2 Build plan approved:
- intent/v2/plan.md approved by Rick 2026-12-21, with four clarifications (D1 to D4) written into spec.md. Jira YAFA-9: Build plan field set.
- Next: build M1 (data and Dexie version 3) to M6 (hardening and pull request) on branch intent/v2. Stop for Rick before the merge and before the production deploy.

State on 2026-12-21, v2 Design gate passed:
- intent/v2/spec.md accepted by Rick 2026-12-21: R30 (Edit exercise from a workout), R31 (Save changes as new workout template), R32 (which workouts count), revisions to R1, R7, R11, R13, R15, R16, R19, R20, R24, R25, R28. All flags resolved. Jira YAFA-9: Spec and Design fields set, Epic in Build.
- Next: Stage 3, Build. Plan mode first: draft intent/v2/plan.md (files that change, order, risks, tests, the Dexie upgrade that keeps v1 data) for Rick's approval. No code before the plan is approved. Work on branch intent/v2; one pull request for v2.


State on 2026-12-21, v2 Design draft ready:
- intent/v2/spec.md drafted (R13, R15, R16, R19, R20, R24, R25, R28 revised; R30 to R32 new) with flags F1 to F5 for Rick. Screens on the canvas row "v2 · Changes from using v1" and in design/v2/.
- Rick approved every screen and flag on 2026-12-21 (change 1 revised: edit name, type, body part, one side from a workout; name in Workout templates too). Spec awaits his explicit acceptance.
- Next: Rick reviews the revised screens and the open flags, then accepts or revises spec.md. On acceptance, set Status to Accepted, set the Spec and Design fields on YAFA-9, add a case study entry and start plan mode (intent/v2/plan.md).

State on 2026-12-21, v2 Plan gate passed:
- intent/v2/intent.md accepted by Rick 2026-12-21 (branch intent/v2). In v2: changes 1, 2, 3 and 5. Change 4 deferred to a future intent (Workout intensity rating).
- Jira YAFA-9: Intent field set to intent/v2/intent.md on the branch; Epic moved to Design 2026-12-21.
- Next: Stage 2, Design. Draft intent/v2/spec.md as changes to the v1 requirements, mock each changed screen on the canvas, answer open question 8 (where Save as Workout Template appears) and confirm which time counts as a workout's length. Gate: Rick accepts spec.md.


State on 2026-12-21, Build closed:
- Rick accepted 7f (items 10 and 11) and 7g (item 13). Every v1 feedback item is closed: 12 built, 1 deferred (item 12, portrait lock, to the Native iOS app intent).
- Success measure met (Rick, 2026-12-20). Production build: index-BCjBVStH.js.
- F2 storage check closed by Rick without running the test. On-phone storage is temporary until the cloud data intent is built, and an 8-day wait would delay progress. Accepted risk until then: v1 has no export, so a break of a week or more could lose the data if Safari clears it.
- Next: Plan interview for v2 with Rick, one question at a time, into intent/v2/intent.md. Gate: Rick accepts the intent. No design or code before that. New findings from using v1 are sorted into the five paths in feedback.md.

State on 2026-12-20:
- Workouts 4 (Dec 18, treadmill) and 5 (Dec 19, Lower Body) logged in feedback.md; workout 3 (Dec 17, Lower Body) logged. Five workouts Dec 14 to 19 across upper body, lower body and cardio, with template changes: success measure looks met, pending Rick's confirmation.
- Items 10 (exercise settings from a workout) and 11 (workout name) approved 2026-12-20 with screens (design/feedback-round/ 10 to 13). Item 12 (portrait lock) deferred to the Native iOS app intent.
- Plan section 7f built 2026-12-20 (docs committed first, de754f1): 144 Vitest and 52 Playwright tests pass locally; screens match design/feedback-round/ 10 to 13. Departures in plan.md 7f "As built". Deployed 2026-12-20 at Rick's request (index-CMuTiV8Y.js to index-CNMuPM0B.js; 11 deep routes 200; 52 Playwright tests pass against production).
- Item 13 (name a workout from the log) approved and built 2026-12-20 (plan.md 7g): 145 Vitest and 53 Playwright tests pass locally. Rick approved the screenshots. Deployed 2026-12-20 at Rick's request (index-CNMuPM0B.js to index-BCjBVStH.js; 11 deep routes 200; 53 Playwright tests pass against production).
- Next: Rick reopens the app and checks 7f and 7g on his phone. Success measure met (Rick, 2026-12-20); countdown confirmed working (acceptance.md R12). Still open before Build closes: accept 7f and 7g, and the F2 storage check.

State on 2026-12-16, E1 and E2 built:
- Doc changes committed first (dd41ebc). Plan sections 7d (E1 One side at a time) and 7e (E2 Timed exercise countdown) built: 138 Vitest and 48 Playwright tests pass locally; screens match design/e1-one-side/ and design/e2-timed-countdown/. Departures in plan.md 7d and 7e "As built".
- Deployed to production 2026-12-16 at Rick's request (index-CNZNwyI2.js to index-CMuTiV8Y.js; 11 deep routes 200; 48 Playwright tests pass against production).
- E1 and E2 tested and accepted by Rick on his iPhone 2026-12-16. Every v1 feedback item is now closed.
- Still to record: what the phone did for beeps while locked and the screen staying awake (acceptance.md R12, plan 7e risk).
- Left before Build closes: the success measure (2 of 4 workouts) and the F2 storage check. Next: Rick records workout 3 and reports it.

State on 2026-12-15, end of day:
- Item 9 built, deployed and accepted on Rick's iPhone (plan.md 7c). All v1 feedback items so far are closed.
- REVIEW.md accepted: one branch and one pull request per intent after v1.
- Left for later, by Rick's choice: the success measure (2 of 4 workouts) and the F2 storage check. Build stays open until both are done.
- Rick reclassified one side at a time and the timed countdown as v1 design enhancements (path 4), not new intents: spec.md section 7b (E1, E2), status To design. The five paths after a build are now in rcl-sdlc-playbook 1.2 (proposed) and feedback.md.
- E1 One side at a time designed and approved 2026-12-15 (spec.md R1, R11, R12, R28; design/e1-one-side/).
- E2 Timed exercise countdown designed and approved 2026-12-15 (spec.md R12; design/e2-timed-countdown/).
- Next: build plan.md sections 7d (E1) then 7e (E2) in Claude Code, against design/e1-one-side/ and design/e2-timed-countdown/. Commit the doc changes first. Ask Rick before deploying. With E1 and E2 built, every v1 feedback item is closed; the success measure (2 of 4 workouts) and the F2 storage check remain.

State on 2026-12-15, after workout 2:
- Workout 2 logged: 2026-12-15, Upper Body Strength, on the 7b build. Success measure: 2 of 4 workouts.
- Item 9 approved (spec wording and screens): Past workout hides exercises with no sets when viewing; Edit shows them all, with section pencils to remove, reorder or add; History counts only logged exercises.
- Docs committed first (96bb13c). Plan section 7c built 2026-12-15: 112 Vitest and 42 Playwright tests pass locally; screens match design/feedback-round/ 7 to 9. Departures in plan.md 7c "As built".
- Deployed to production 2026-12-15 at Rick's request (index-Bm2xex-x.js to index-CNZNwyI2.js; 14 deep routes 200; 42 Playwright tests pass against production).
- Item 9 tested and accepted by Rick on his iPhone 2026-12-15. Feedback round from workout 2 closed.
- Next: Rick records workout 3 and reports it (success measure: 2 of 4 so far).

State on 2026-12-15, feedback round from the first live workout:
- 8 items logged in intent/v1/feedback.md. Approved for v1, with spec.md wording and canvas screens signed off by Rick: 1 Delete a past workout, 2 next-set row as a grey placeholder, 3 Done button, 4 exercise notes, 6 Weight Saved/Update/Delete, 7 History headers. Item 5 (one side at a time) pulled at the screen review and item 8 (timed countdown) both added to intent.md as future intents.
- Plan section 7b built 2026-12-15 (docs committed first): 108 Vitest and 41 Playwright tests pass locally, and the screens match design/feedback-round/. Departures are listed in plan.md 7b "As built". Deployed to production 2026-12-15 at Rick's request (index-BKI7flui.js to index-Bm2xex-x.js; 9 deep routes 200; 41 Playwright tests pass against production).
- Items 1, 2, 3, 4, 6 and 7 tested and accepted by Rick on his iPhone 2026-12-15. Feedback round from workout 1 closed.
- Next: Rick records workout 2 and reports it (success measure: 1 of 4 workouts so far).
- Workout 1 logged: 2026-12-14, Lower Body Strength, with changes for the day (Split Squat added). Success measure: 1 of 4 workouts.

State on 2026-12-14, end of the Build session:
- Build development is wrapped up. M0 to M6 are built, deployed and accepted by Rick. Production: https://yafa-fitness.vercel.app, build index-BKI7flui.js. GitHub main matches local main.
- Tests: 100 Vitest, 37 Playwright (WebKit, 390 x 844), all passing locally and against production. R1 to R29 mapped in intent/v1/acceptance.md.
- Build formally closes after the success-measure week and its feedback round.

Next session:
1. Rick reports each live workout. Log it in intent/v1/feedback.md (workouts table, then items table).
2. Sort each item: Fix (straight to main, failing test first for a bug), Spec change (write up for Rick's approval first), or New intent (record for after v1).
3. Deploy fixes the usual way: ask first, check the asset hash before and after, load deep routes, run Playwright against production, record the deploy in plan.md section 8.
4. When the week meets the success measure (4 consecutive workouts across body parts and cardio, one with template changes), Rick closes Build. Fill in the success-measure metrics in CASE-STUDY-LOG.md and update this file.

Still open, carried forward:
- F2 storage check: leave YAFA unopened for 8 days on the Home Screen and confirm the data is still there (intent/v1/acceptance.md).
- REVIEW.md: accepted by Rick 2026-12-15; one pull request per intent.
- Open questions 6 to 8 from the intent: carried to named future intents (spec.md).
- The playbook does not yet say how branches and pull requests map to milestones and intents. Rick's rule for YAFA (plan.md section 2) could be added to the skill.

## Design progress (complete 2026-12-12; all items below are in spec.md)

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

Design gate passed 2026-12-12: spec.md accepted by Rick, flags F1 to F6 resolved as proposed, open questions 6 to 8 carried forward.

## Deviations

- 2026-11-23 to 2026-12-11: design work (wireframes, home screen directions, logging screens) ran ahead of an accepted intent. Kept as Design input.
- 2026-12-14: v1 (M0 to M6) was committed straight to main without pull requests, so the Deploy stage's reviewed PR was not used. Accepted by Rick for the initial build; new intents after v1 use a branch and a PR (plan.md section 2).
- 2026-12-14: feedback from real workouts moved from after M2 to the end of Build, at Rick's choice. Phone checks of each milestone's functions took its place (plan.md section 8).
