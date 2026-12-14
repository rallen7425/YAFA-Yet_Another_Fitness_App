# YAFA case study log

Purpose: a running, high-level record of how YAFA was built, kept so a 1 to 2 page case study can be written at the end for Rick's website or blog.
How it is kept: Claude adds an entry at each milestone (a stage gate, a pivot, a notable decision or lesson). Entries stay short: what happened, why it mattered, and the evidence (file, link, number). Rick can edit freely.

## Project snapshot

- Product: YAFA (Yet Another Fitness App), a simple personal log for people getting back in shape: workouts, weekly weight, later meals and how I feel.
- Builder: Rick Allen, Rocky Coast Labs (solo), working with agentic AI (Claude) as analyst, designer and SDLC coach.
- Why it exists: after an ankle injury and a period of lower activity, Rick wanted an easy way to track getting back in shape and to give his doctor and nutritionist better answers than memory. Existing apps were paywalled, onboarding-heavy or tied to one fitness philosophy.
- Method: Anthropic's AI-native SDLC (Plan, Design, Build, Test, Deploy, Maintain), adapted for a solo builder.
- Status: Plan and Design accepted, build plan approved 2026-12-12. M0 Scaffold deployed and accepted on Rick's iPhone 2026-12-14 (https://yafa-fitness.vercel.app). M1 Data done and accepted 2026-12-14. M2 Workout log accepted 2026-12-14 after feedback round 1 (three changes from Rick's phone testing). Rick will give feedback from real workouts at the end of Build. M3 Workouts tab built 2026-12-14; deploy and Rick's phone check next.

## Timeline

| Date | Stage | What happened | Why it mattered | Evidence |
|---|---|---|---|---|
| 2026-11-23 | Plan (framing) | Problem brief built through a one-question-at-a-time interview with agentic AI (about 25 questions). Facts kept separate from assumptions, each with a source. | Turned "I want a fitness app" into a sourced problem: logging fails when the log can't bend to the day. | framing/BRIEF.md |
| 2026-11-23 | Plan | Real evidence used, not guesses: Rick's abandoned OneNote workout tables, and Apple Health data (15 workouts in 28 days). | Grounded the leading hypothesis (H1b) and replaced a sizing guess with real numbers. | framing/BRIEF.md F6 to F8, F43 |
| 2026-11-23 | Plan | AI misread "if there was only one" as a scope cut and removed food from scope; Rick corrected it. Fix kept visible, not erased. | Showed why the human owns scope and why a visible correction trail matters. | framing/BRIEF.md Update 3 |
| 2026-11-23 | Plan | Requested research on what clinicians want from GLP-1 and diabetes patients (protein, GI side effects, activity mix). | Shaped what the app should capture without becoming a medical app. | framing/BRIEF.md FR1 to FR5 |
| 2026-11-23 | Plan | The medical line drawn: personal observations are in, device readings (glucose etc.) and medication are out. | A clear boundary that keeps the product simple and out of medical-device territory. | framing/BRIEF.md F32, F48 |
| 2026-11-23 | Plan | Second-AI review (ChatGPT): 5 findings, 3 accepted, 2 rejected because they rewrote the owner's own words. | Cross-model critique added rigor; the accept/reject log shows judgment, not rubber-stamping. | framing/BRIEF.md section 16 |
| 2026-11-23 | Design (early) | Low-fidelity wireframes and a 15-screen inventory, starting with the two riskiest flows (mid-workout logging, meal capture). | Tested the riskiest assumptions on paper first. | design/SCREENS.md, design canvas |
| 2026-12-11 | Design | Scope narrowed to a first version: workouts and weekly weight. | Smallest useful slice; food follows. | framing/BRIEF.md F53 |
| 2026-12-11 | Design | Screens restarted on the Family Chief of Staff design system (another Rocky Coast Labs app) instead of a new look. | Reuse across a portfolio: one visual language, faster design. | Design canvas |
| 2026-12-11 | Design | Four home screen directions from three Dribbble references, then one combined direction chosen through critique and Q&A. Weight, meal, how I feel and record workout screens followed; three workout-logging variations. | Fast divergent then convergent design with the owner deciding each step. | Design canvas |
| 2026-12-12 | Process | Stepped back to follow the AI-native SDLC formally: coaching guide written, intent.md drafted from the brief, early design logged as a deviation. | Recovered process discipline mid-project instead of pressing on. | SDLC.md, intent/v1/intent.md |
| 2026-12-12 | Plan | Before accepting the intent, Rick rewrote the problem in his own words: no app category fits (philosophy apps, exercise libraries, watch-metrics apps, basic trackers), DIY sheets take longer to build than use, and needs change as fitness returns. GameChanger named as the model: brief setup, record the action, show the stats. | The coach flagged that the brief had started from a solution; the problem statement became the strongest part of the intent. | intent/v1/intent.md |
| 2026-12-12 | Plan | Repo created at the Plan gate, not at kickoff; playbook updated to v1.1 to make that the rule for every project. | Stage 0 exploration stays cheap; only ideas that pass Plan get a repo. | SDLC.md |
| 2026-12-12 | Plan | Success redefined by Rick as his ability to use the app (4 consecutive workouts across body parts and cardio, a workout with template changes, at least 3 feedback rounds), not his workout habits. v1 set as a web app with local data; meals, cloud (Supabase), native iOS and Watch integration each named as future intents. | Measures the product, not the person; a clear roadmap keeps v1 small without designing into a corner. | intent/v1/intent.md |
| 2026-12-12 | Plan gate | Intent v1 accepted by Rick and committed as the repo's first commit. Future intents named: meals and how I feel, cloud data (Supabase), native iOS, Watch integration, exercise database, voice entry, workout plan. | Plan closed 19 days after the first conversation; Design can now produce spec.md against an accepted intent. | intent/v1/intent.md, first commit |
| 2026-12-12 | Design | Workout logging style chosen: a table modeled on Rick's paper workout logs (Exercise, Last, Today; one line per set), refined over five quick feedback rounds on the canvas from three generated table options. | The first Design decision; paper logs Rick already used set the pattern, and fast canvas rounds settled it in about an hour. | Design canvas, TableD1 to D3 |
| 2026-12-12 | Design gate | spec.md accepted by Rick: 29 testable requirements, six policy flags resolved, open questions 1 to 5 and 9 answered, 6 to 8 carried forward to named intents. Templates, History, Menu pop-up, Add exercise (with body part) and a Finish pop-up for Watch numbers were designed in rapid question-and-answer rounds on the canvas. | Design closed the same day the intent was accepted; one question at a time, each answer drawn or recorded immediately, kept the spec grounded in decisions Rick actually made. | intent/v1/spec.md, design canvas |
| 2026-12-12 | Build | AGENTS.md written (stack, rules, known gotchas from other Rocky Coast Labs apps) and plan.md approved by Rick: seven milestones, each ending in a deploy to his iPhone, with the workout log early so real feedback starts before the app is complete. Every requirement mapped to a test. | Plan, Design and the Build plan all approved in one day; reusing lessons from Summer Village and Family Chief of Staff (deep-link 404s, iPhone keyboard) moved known failures into the plan instead of discovering them again. | AGENTS.md, intent/v1/plan.md |
| 2026-12-14 | Build M0 | App shell built and deployed in one session: Vite, React 19, Tailwind 4 with the Family Chief of Staff tokens and bundled fonts, installable as a Home Screen app, with a bottom bar and placeholder screens. Lint, 3 unit tests and 6 iPhone-size browser tests pass, and the browser tests also pass against production. Two snags fixed on the way: the newest TypeScript was too new for the linter (pinned one version back), and the new Vercel project did not detect Vite, so the first deploy failed until vercel.json named it. | The known deep-link 404 from earlier apps was prevented and tested instead of found in production. The first thing Rick can do with YAFA is install it on his phone. | https://yafa-fitness.vercel.app, intent/v1/plan.md section 8 |
| 2026-12-14 | Build M0 | Rick tested on his iPhone: added to the Home Screen as "YAFA Fitness", opens full screen. Before any data was entered, two launch details were changed at his request: the address (Vercel had auto-assigned yafa-rouge.vercel.app because yafa.vercel.app was taken; now yafa-fitness.vercel.app) and the Home Screen name (YAFA to YAFA Fitness). | Phone data is tied to the web address, so settling the address before the first real workout avoided a data move later. The milestone closed with the owner's own check on a real device, not only automated tests. | SDLC.md, intent/v1/plan.md section 8 |
| 2026-12-14 | Build M1 | Storage and core logic built in one session, with no new screens: the phone database (six tables), the two starter templates loaded on first open, and the rules behind the log: "Last" across all workouts, how each set type is written, weekly goal counts by week start day, and lb/kg and mi/km. 43 unit tests pass on the first run, and a browser test confirms the starter data loads in real Safari's engine. Two gaps in the inputs were filled with stated placeholders for Rick to confirm: body parts for the starter exercises and default goal targets. | The spec's acceptance criteria (R2 "Last", R5 templates never change past workouts, R17 nothing lost on close) became tests before any screen exists, so M2 builds on checked rules. | intent/v1/plan.md section 8 |
| 2026-12-14 | Build M2 | The workout log built from the canvas artboards (log table, set panel, cardio panel, Add exercise, Finish pop-up) on top of the M1 rules. A browser test runs a whole workout the way Rick would, then checks the next session: Last shows the new numbers and the template is unchanged. The test also caught a real race: two quick taps in the section editor could work from a stale list, so list changes became single database transactions. Screenshots were compared with the canvas and three small layout differences fixed. | Writing the acceptance criteria as tests in M1 meant M2 was mostly screens; the one serious bug was found by a test, not on the phone. | intent/v1/plan.md section 8 |
| 2026-12-14 | Build M2, feedback round 1 | Rick's first test on the phone: the timer started the moment the log opened, before he had set up the workout. He asked for a Start workout button that becomes Finish workout once started. The spec (R10) was revised first, then tests were written and seen to fail, then built. | The first real use found a flow problem no test could have: the spec described the screen but not when a workout begins. Small, owner-requested changes go through the spec too, so the record stays true. | intent/v1/spec.md section 8 |
| 2026-12-14 | Build M2, feedback round 1 | Two more findings from the phone. The Start workout change did not show: a workout opened under the earlier version was still marked as started, and the app did not refresh itself after a deploy. Fixed with a one-time data upgrade and a reliable update check. Rick also asked for Discard workout in the Finish pop-up; the spec (R16) was revised, then tests, then code. | A change in behavior can strand data made under the old behavior; the fix is a data upgrade, not a code tweak. Real-device testing found both the stale data and the update gap. | intent/v1/plan.md section 8 |
| 2026-12-14 | Build M2, feedback round 1 | Rick confirmed on his iPhone that the new version arrived and that the Start, Finish and Discard flow works as he asked. | Three feedback changes went from request to confirmed on the phone in one session, each through spec, tests and deploy. | SDLC.md |
| 2026-12-14 | Build M2 | Accepted by Rick. He chose to give feedback from real workouts at the end of Build rather than after M2, a change from the plan; the three changes from his phone testing count as feedback round 1. Open items were written down rather than dropped: the keyboard check on the phone, drag handles (M3), and History (M4). | The owner can move a checkpoint; the record says what moved and what is still owed. | intent/v1/plan.md section 8 |
| 2026-12-14 | Build M2 | Rick resolved the open items and set the testing approach for the rest of Build: check each milestone's functions on the phone, then one complete personal workout when the full version is ready. | Separating functional checks from the real session keeps small fixes out of the workout itself. The real-workout success measure moves to the end of Build. | intent/v1/plan.md section 8 |
| 2026-12-14 | Build M3 | The Workouts tab built from the canvas (TplList, TplEdit): Edit, Duplicate and Delete with the "recorded workouts are not changed" prompts, a template editor with drag to reorder, and a panel for each exercise. Browser tests were written before the screens and all passed on the first full run, including an edit whose effect is checked in the next workout. Drag was proven on the existing section editor before the editor was built on it. | Tests written from the plan's M3 list set the target before the screens existed. Reusing the M2 pieces (Add exercise, panels) kept the editor and the log consistent. | intent/v1/plan.md section 8 |
| 2026-12-14 | Build M3 feedback | Rick found the keyboard covering the Add button for a new exercise. A browser test set to the height left above the keyboard reproduced it before the fix. The New exercise block now sits under the search field. | The M2 keyboard item was carried forward as untested on a phone; Rick's check found the case the inset logic alone did not cover: content taller than the space above the keyboard. Simulating the remaining height makes this testable without a phone. | intent/v1/plan.md section 8 |
| 2026-12-14 | Build process | Rick asked whether the build should be on a branch. The playbook's Deploy gate expects a reviewed pull request, but M0 to M3 had gone straight to main, unlogged. Rick decided v1 stays on main and each later change gets its own branch and PR. | A process gap caught by the product owner, not the coach. The fix was a recorded decision, not a rewrite of history. The playbook did not say when branching starts; this project now does. | intent/v1/plan.md section 2 |
| 2026-12-14 | Build M4 | Home, History, Past workout and Weight built from the canvas. Browser tests fix the browser clock to chosen days, so five workouts land in two known weeks and the counts, rings and "Last is the session before" can be checked exactly. | Date-based screens are hard to test with real time; a fixed clock made them deterministic. Two canvas details were left out because the spec does not ask for them, one of them a nudge that read as a suggestion (F5). | intent/v1/plan.md section 8 |

## Key decisions and pivots

- Git workflow: the first build (v1, M0 to M6) goes straight to main; every change after v1 gets its own branch and one pull request that Rick approves before merge (2026-12-14).
- Stack for v1: React 19 + Vite installable web app with on-phone storage (Dexie), not Next.js like Distilled and Family Chief of Staff, because v1 has no server; follows Summer Village's Vite pattern and Family Chief of Staff's Tailwind 4 and Vitest (2026-12-12).
- Templates are a starting point only; changes during a workout never alter them. Progress tab dropped in favor of History; + starts a workout; Menu is a pop-up (2026-12-12).
- No data export in v1; losing local test data is accepted (2026-12-12).
- Workout log is a Last-vs-Today table, one line per set, tap an exercise to save sets; cardio picked from a short list (2026-12-12).
- Rick is the first user; an App Store version comes later (2026-11-23).
- Food stays in scope; fitness first because it is the easiest start (2026-11-23).
- No medical device data and no medication; personal observations are fine (2026-11-23).
- First version is workouts and weekly weight; points deferred (2026-12-11).
- Watch stays independent in the first version; time, Active Calories and average heart rate entered after a workout (2026-12-11).
- Workouts are built from sections (warm-up, strength, cardio) and editable strength templates (2026-12-11).
- Reuse the Family Chief of Staff design system (2026-12-11).

## Lessons so far

- Asking the owner one question at a time and drawing each answer right away closed Design fast; an earlier attempt to design ahead of decisions produced screens that were later replaced.
- A brief built from one question at a time, with facts and assumptions separated, surfaced the real problem (rigid logging) faster than starting with features.
- The owner must own scope: the one AI misread was caught because answers were logged as facts with sources.
- A second model's critique is useful when every finding is explicitly accepted or rejected with a reason.
- Designing before the intent was accepted produced good screens but meant stepping back to restore the process. Worth noting honestly.
- Reusing a design system from another project removed most visual decisions.
- Success should measure whether the product works for the user, not the user's own behavior.
- Starting from "I want to create an app" hid the real problem; writing the problem in the owner's words, across every category of alternative, sharpened scope and constraints.

## Metrics to report at the end

- Time from first conversation to accepted intent: 19 days (first conversation 2026-11-23; intent accepted 2026-12-12).
- Time from accepted intent to accepted spec: same day (both 2026-12-12).
- Design iterations: home screen 4 directions, then 1 combined; workout logging 3 card variations, then 3 table options, then about 6 refinement rounds on the chosen table.
- First version build time: [pending].
- v1 success measures: 4 consecutive workouts recorded in a week (across body parts and cardio), a workout recorded with template changes, rounds of feedback and updates (target at least 3): [pending].

## End-of-project summary outline (1 to 2 pages)

1. The problem, in one paragraph (Rick's words).
2. Why existing apps didn't fit.
3. The approach: AI-native SDLC with agentic AI as analyst, designer and coach.
4. Three or four turning points from the timeline.
5. What shipped (screens, scope) and what was deliberately left out.
6. Results: the metrics above.
7. Lessons for other builders.
8. What's next.
