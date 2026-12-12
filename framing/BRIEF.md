YAFA - Yet another fitness app

# Problem Brief

> How to use this file: copy it into the repo folder before the call. Fill the sections tagged [YOU] live during step 1, in your own words, rough is fine. Sections tagged [CLAUDE] get populated through the Q&A and critique steps. Never put an assumption under "What we know". This file is shared with ChatGPT, so keep instructions to AI tools out of it.

---

## 1. Problem statement [YOU]
> I want to create a personal fitness app for people attempting to get back in shape. The goal is to provide a fitness tracker, to record workouts and track progress, record meals, and track weight and data available from Apple Health. 

## 2. Interviewer context [YOU]
> I was recently diagnosed with Diabetes. On my last physical, in February 2025, my AIC was high, but never identified as diabetic or pre-diabetic. At that point I had gained weight and was less active than I had traditionally been, although still exercising, albeit infrequently. Then, in the Summer of 2025, I broke my ankle, requiring multiple surgeries. Due to the injury I was essentially immobilized for 6 months, with physical therapy the only activity. During this period my fitness level took a serious hit and I lost a lot of strength, especially in my legs, making it challenging to get back to fitness activities. In October 2026 I had another physical and my weight had increased by 20 pounds and my AIC had increased to 7.5. My Doctor put me on Mounjaro and I have been trying to exercise more and eat better.
> 
>I want to create a fitness app that will help me track my exercise, such as walking on the treadmill or weight lighting. I want this to link to the tracking that takes place on my Apple Watch, for example, duration, heart rate, and calories. In particular, I like to use calories as a proxy for how much exercise I completed. I find this a helpful metric of the intensity of my workout. I also want to track what I eat and how I feel so I can share this with my doctor and nutritionist. However, I am terrible at tracking what I eat and the nutrition part needs to be very easy, for example if I can take a picture of the food or the nutrition facts. I also want to have a dashboard, tracking my weight and health metrics to view correlation with the activities and food.
>
>The goal of the fitness tracker MVP is to record the workout, which is typically some combination of treadmill, weights, and body weight exercises. The goal is not to provide my own workout routines, although it may evolve in that way. 
>
>The goal of the app is not to create a Diabetes focused app, it will not track glucose or anything overtly medical. Instead, it is intended to provide a simple user experience for helping similar people get back into shape.

## 3. Customers and users [YOU]
> The target audience is people trying to get back in shape. They are likely Gen X, although may be boomers or older Millennials. They do not like using fitness apps, so would prefer to do nothing, but are motivated to track progress to share with their doctor or other people involved with their fitness journey. 

## 4. Consumers of the capability [CLAUDE]
> Template: Every team or system that depends on this capability working, and what each needs from it. One line each. Plain-language test: "Who and what breaks, or gets a worse day, when this fails?"

_Update 1, after Q1-Q3 (2026-11-23)_
- Rick as logger (phase 1, only user): fast in-session entry that bends to the day's conditions; a failed log means the session is lost.
- Rick as reviewer: a progress summary across workouts, food, weight and feel; without it the logging has no payoff.
- Doctor (PCP): a short, readable summary of activity, weight and food between visits; without it the visit runs on recall.
- Nutritionist: food and "how I feel" history; without it advice is generic.
- Future App Store users (later phase): the same jobs with no paywall or long onboarding before value.

_Update 2, after Q4-Q6 (2026-11-23)_
- Doctor and nutritionist (refined): answers in the visit to their questions about how lifestyle change and medication are affecting health, including weight (F14, F15). The need is quick lookup, not a formal report.

_Update 3, after Q7 (2026-11-23), includes a correction requested by Rick_
- Nutritionist (refined): more accurate detail on what is eaten at breakfast, lunch and dinner, with focus on protein and on not eating too little (F21, F22). General answers are easy; accuracy is the gap.

_Update 4, after Q8-Q9 (2026-11-23)_
- Nutritionist (refined): rough estimates and general patterns of what Rick eats (F23).

_Update 5, after Q10-Q11 plus requested research (2026-11-23)_
- Rick as logger (refined): weight and reps per exercise, to see personal progress and to pick the next weight next time (F28).
- Doctor and nutritionist (refined): what was done, not how much (F29); plus how Rick feels, such as nausea, diarrhea, constipation and energy (F30).

_Update 6, after Q12-Q14 (2026-11-23)_
- Doctor and nutritionist, mid-December visit: general information on how often Rick exercised, what he ate, how he felt and any correlation, at the level he would otherwise give from memory (F36).

## 5. Scope (in scope) [YOU]
> Template: The problem space we are addressing in this exercise. 3-5 bullets. Describe the problem boundary, not the build. (The build slice goes in spec.md.)
> - Fitness tracker
> - Meal/Nutrition tracker
> - Diary how you feel
> - Weight and health metrics
> - Dashboard to share and answer questions about what you have done

## 6. Out of scope [YOU]
> Template: What we are deliberately NOT addressing, and one line on why for each. Include adjacent problems the interviewer might expect us to wander into.
> - This is not a diabetes specific app and does not track glucose or any other 'medical' data
> - This is not a fitness recommendation or guidance app, this will not recommend workouts for certain health goals or to help manage diabetes or other conditions

## 7. Boundaries and dependencies [CLAUDE]
> Template: Systems and teams we touch but do not own (for example barcode, ticket lifecycle, entry, accounts). For each: what we need from it and the risk if it changes or fails.

_Update 1, after Q1-Q3 (2026-11-23)_
- Apple Health / HealthKit and Apple Watch workouts: need read access to workouts (duration, heart rate, active calories) and weight. Risk: permission denied, missing or partial data for strength sessions, API changes; ties the product to iOS.
- Food capture (photo recognition, nutrition label reading, nutrition database): third party. Risk: accuracy, per-use cost, vendor changes.
- Apple App Store review and health data rules: needed for the later public phase. Risk: rejection or rework around health data and privacy disclosures.
- Doctor and nutritionist workflow: no integration, sharing is outside the app's control. Risk: shared output is ignored if it does not fit how they review information.

_Update 2, after Q4-Q6 (2026-11-23)_
- Apple Health / HealthKit scope in the minimum is narrow: workout duration and Active Calories only (F16). Weight is entered manually, so no scale or Health weight dependency in the minimum.
- [Update 3 correction: misread; F16 sets build order, food stays in scope per F19] Food capture vendors are not a dependency of the minimum (F16).

_Update 3, after Q7 (2026-11-23), includes a correction requested by Rick_
- Food capture (photo, label, nutrition database) is back as a dependency for the second step (F19). Key risk sharpens: protein estimates from photos may be unreliable.

_Update 4, after Q8-Q9 (2026-11-23)_
- Apple Watch Active Calories becomes the main progress signal alongside weight (F25, F26), so the Watch and HealthKit dependency carries more weight. Risk: Active Calories differ by exercise type and device calibration.

_Update 5, after Q10-Q11 plus requested research (2026-11-23)_
- Apple App Store review: the risk grows if side-effect notes (F30) count as health data under Apple's rules for the public phase.

_Update 6, after Q12-Q14 (2026-11-23)_
- Device boundary (F32): Apple Watch data is in; data from any other device is out. Treadmill screen readings: in or out is unclear (Q14-17). [Update 8: out, per F38]

_Update 10, note from Rick (2026-11-23)_
- Device boundary (refined by F40): Apple Watch and iPhone health data are in; other devices remain out (F32, F38). Which iPhone data (steps, weight from the Health app, other) is not stated (Q14-22).

_Update 12, after Q21 and follow-ups (2026-11-23)_
- Apple Watch workout records (F45): type (Indoor Walk, Outdoor Walk, Outdoor Bike, Cross Training), time, calories, distance in miles, heart rate min and max. Risk: Watch underestimates treadmill distance (F46).
- Tension: treadmill readings were ruled out (F38), yet the treadmill is the better distance source (F46). Open as Q14-23.

_Update 13, clarifications from Rick (2026-11-23)_
- Device boundary (final reading of F32, F38, F40, F50): automatic data comes only from Apple Watch and iPhone; any other source, including the treadmill, is entered by hand like weights and reps. The line is about integration, not about which device shows the number.

## 8. What we know [YOU]
> Template: Facts only, each labeled with its source (interviewer, data, document). If you cannot name the source, it belongs in Assumptions.

_Update 1, after Q1-Q3 (2026-11-23). Source key: Q# = interviewer answer in framing session; S2 = interviewer context (section 2); Doc = OneNote screenshots shared 2026-11-23._
- F1. Rick will be the only user at first. (Q1)
- F2. Rick wants to put a version in the App Store eventually. (Q1)
- F3. Rick has not used another fitness app; he has tried a table on his phone in OneNote. (Q2)
- F4. Rick struggled to find an App Store app: most are paid, it is hard to understand how they would help, many run a lengthy onboarding questionnaire that ends at a paywall, others are built around one fitness philosophy. (Q2)
- F5. Analogy offered: GameChanger. Replace pencil and paper logging, make entry easier, then summarize stats and performance. (Q2)
- F6. The OneNote logs are pre-written routine tables: a gym strength routine (exercise rows, date columns split into Set 1 and Set 2) and several home or bodyweight circuits (7 Minute Workout, at-home cardio with no equipment, cardio warm-up plus strength and HIIT) with blank columns per session. (Doc)
- F7. Rick filled the table on his phone as he completed each exercise. (Q3)
- F8. Rick did not follow through because the table was too hard to update, for example when equipment was not available, or when he had less time or more motivation than the routine assumed. (Q3)
- F9. Rick uses an Apple Watch and wants its workout data (duration, heart rate, calories) linked. (S2)
- F10. Rick uses calories as a proxy for workout intensity. (S2)
- F11. Rick wants to share what he eats and how he feels with his doctor and nutritionist. (S2)
- F12. Rick describes himself as terrible at tracking food; food entry must be very easy, for example a photo of the food or the nutrition facts. (S2)
- F13. Typical workout is some combination of treadmill, weights and bodyweight exercises. (S2)

_Update 2, after Q4-Q6 (2026-11-23)_
- F14. The doctor and nutritionist are early on and mainly want information on how the change in lifestyle and the medication are affecting health, including weight. (Q4)
- F15. The information would mainly be used to help respond to their questions. (Q4)
- F16. The minimum is: track workouts, manually enter weight, and Apple Watch data, mainly workout length and Active Calories for the workout. (Q5)
- F17. Rick does not plan workouts much in advance; sessions are a bit ad hoc, with more or less the same exercises, occasionally adding a new exercise as fitness improves. (Q6)
- F18. The OneNote gym table lists 16 exercise rows with 2 set columns per date. (Doc)

_Update 3, after Q7 (2026-11-23), includes a correction requested by Rick_
- F19. Food is in scope. The meal tracker is important because it will help the nutritionist. The earlier "minimum" answer (F16) meant the fitness tracker is the logical first step and easiest to get started, not that food is out. (Q7, correcting Claude's reading of Q5)
- F20. Questions asked so far are general: how often Rick works out, what type of exercise, what he eats for breakfast, lunch and dinner. (Q7)
- F21. The food questions focus on getting protein and not eating too little while on Mounjaro. (Q7)
- F22. General answers are easy to give; more accurate detail is challenging and would be much more helpful to them. (Q7)

_Update 4, after Q8-Q9 (2026-11-23)_
- F23. The nutritionist is looking for rough estimates and general patterns of what Rick eats. (Q8)
- F24. Photo-based food capture would be much better. (Q9)
- F25. Weight is the obvious metric to track progress. (Q9)
- F26. Active Calories from the Apple Watch is the other metric Rick uses for intensity. (Q9, consistent with F10)
- F27. An idea Rick has had: track Active Calories ongoing as points, possibly with bonuses for frequency (a bonus for 3 workouts in a week, a larger one for 4) or for total time over a week. Logged as an idea, not a decision. (Q9)

_Update 5, after Q10-Q11 plus requested research (2026-11-23)_
- F28. Weight and reps for an exercise (for example bench press) are mostly important for Rick's personal progress and to project the next weight the next time he works out. (Q10)
- F29. Workout details are not of use to anyone else; the clinicians are interested in what Rick did, not how much. (Q10)
- F30. "How I feel" mainly means things like nausea, diarrhea, constipation and energy level. (Q11)
- F31. Rick asked for research on what information doctors or nutritionists want from patients on Mounjaro or with diabetes. (Q11)
Research findings (source: document, found 2026-11-23):
- FR1. A 2025 joint advisory (American College of Lifestyle Medicine, American Society for Nutrition, Obesity Medicine Association, The Obesity Society) names gastrointestinal side effects, nutritional deficiencies from reduced intake, and muscle and bone loss as key challenges of GLP-1 treatment, and lists aerobic activity, strength training, sleep and stress in lifestyle assessment. (https://pubmed.ncbi.nlm.nih.gov/40450457/)
- FR2. The ADA Standards of Care in Diabetes 2026 emphasize monitoring adequate nutritional intake and physical activity during obesity treatment, and recommendation 1.8 now considers digital self-management tools. (https://diabetes.org/newsroom/press-releases/american-diabetes-association-releases-standards-care-diabetes-2026 ; https://pmc.ncbi.nlm.nih.gov/articles/PMC12690167)
- FR3. A JAMA Internal Medicine patient page on GLP-1 medications advises 20 to 30 g of protein at each meal and suggests tracking food with a smartphone app. (https://www.fammed.wisc.edu/files/webfm-uploads/documents/patient-care/food-is-medicine/meal-plan-benefits-while-taking-glp-1s.pdf)
- FR4. Consumer health sources (lower confidence) report tirzepatide GI side effects occur mostly early in treatment and can intensify after dose increases, and link constipation to low fiber intake. (https://ubiehealth.com/doctors-note/tirzepatide-side-effects-body-reacts-meds-steps-4723e4 ; https://www.fellahealth.com/guide/tirzepatide-meal-logging-tips)
- FR5. The ACSM consensus on type 2 diabetes reports combined aerobic and resistance training lowers A1C more than either alone. (https://www.aafp.org/afp/2023/0100/practice-guidelines-physical-activity-diabetes)

_Update 6, after Q12-Q14 (2026-11-23)_
- F32. Section 6's "no medical data" was about things like glucose or blood sugar levels, or other data from a medical device. A personal diary of observations is different; anything that would be a verbal response in conversation with a professional is fine. Out of scope: data from any device other than Apple Watch, or something like the treadmill screen. (Q12, quoted closely; treadmill reading is ambiguous, see Q14-17)
- F33. The personal phase has worked after one month of personal usage entering fitness and meal data on a regular basis. (Q13)
- F34. A second milestone is being able to share results at the next medical appointment in mid-December 2026. (Q13)
- F35. The month of usage and the appointment are different timelines; there will not be a month of usage by that appointment. (Q13)
- F36. For the mid-December appointment, the goal is only more information about how often Rick exercised, what he ate, how he felt and any correlation; very general, what he would otherwise share from memory. (Q14)

_Update 7, out-of-cycle correction requested by Rick (2026-11-23)_
- F37. The mid-December timeline is just a goal, not a hard opportunity, but a good opportunity to test if possible. (Q15 reply)

_Update 8, after Q15 (2026-11-23)_
- F38. [Update 13: clarified by F50; out means no automatic treadmill integration, manual entry is fine] Treadmill data is not in scope; Rick is not sure there is anything useful there other than time and distance. (Q15)

_Update 9, after Q18 (2026-11-23)_
- F39. "Regular" for the one-month gate means meals logged every day, at least one meal a day, and each workout logged. (Q18)

_Update 10, note from Rick (2026-11-23)_
- F40. The goal for the app, although not necessarily the MVP, is that health data from the Watch and phone is updated automatically, not entered manually. (note after Q18)

_Update 11, after Q20 (2026-11-23)_
- F41. A missed day or workout does not restart the month; the data is informative, to see how often logging is missed. (Q20)

_Update 12, after Q21 and follow-ups (2026-11-23)_
- F42. Goals can change for many reasons, but in general Rick is trying to work out 5 times a week; that could change. (Q21)
- F43. Apple Health recorded a workout 15 times over the past 28 days. (data: Apple Health, as read by Rick on 2026-11-23)
- F44. Over the last 7 days Rick averaged 74 exercise minutes a day. (data: Apple Health, as read by Rick on 2026-11-23)
- F45. The Watch records workout type (Indoor Walk, Outdoor Walk, Outdoor Bike, Cross Training) and captures time, calories, distance in miles and heart rate (min, max). (Q21)
- F46. The Watch underestimates treadmill distance; the treadmill is a better source of distance. (Q21)
- F47. The exercise repertoire is hard to pin down; it varies, and Rick wants to avoid doing the same thing. (Q10 follow-up)
- F48. No medication dose; medication should not explicitly be part of the app. (Q19)
- F49. Important for workouts: the time and the Active Calories, to record "points". (follow-up)

_Update 13, clarifications from Rick (2026-11-23)_
- F50. Treadmill time and distance can be recorded, entered manually the same as weights and reps; there is no automatic integration with the treadmill. (clarifying F38)
- F51. Rick tends to do the same exercises, but the exact exercises change. Some days are just treadmill, others upper-body weights, others lower body, and bodyweight circuit days will be introduced. (clarifying F17 and F47)

_Update 16, after Q25 (2026-11-23)_
- F52. The one-month criterion is general guidance; in reality Rick will iterate on how to improve the app rather than treat it as a formal gate. (Q25)

_Update 17, scope note from Rick (2026-12-11)_
- F53. The first version focuses on tracking and capturing workouts and the weekly weight. (2026-12-11)

## 9. Assumptions [CLAUDE]
> Template: Numbered A1, A2... Each line: the assumption, why it matters (what changes if it is wrong), and how we would verify it. Flag the one assumption that swings the outcome most.

_Update 1, after Q1-Q3 (2026-11-23)_
- A1. [Update 2: contradicted by F17, superseded by A10] Workouts start from a planned routine that gets adapted in the session, rather than being logged freeform. Why it matters: decides whether the core object is a routine with edits or a blank log. Verify: review the last 10 sessions for how many started from a template.
- A2. [Update 4: swing flag moved to A16] **[Swings the outcome most]** [Update 2: refined by F17; the friction is a plan-shaped tool against ad hoc sessions] The main reason logging stopped was in-session editing friction (swap, skip, add, shorten), not motivation, time or forgetting. Why it matters: if wrong, a more flexible logger becomes another abandoned table. Verify: log for 2 weeks with a tool that allows one-tap changes, track logged sessions against Watch-recorded sessions.
- A3. Apple Watch records treadmill and strength sessions with duration, heart rate and active calories, so those need no manual entry. Why it matters: shrinks manual entry to sets, reps and weight. Verify: check Health for the last 2 weeks of workouts.
- A4. Each set cell holds weight and reps (or time for holds and planks). Why it matters: entry design and progress stats depend on it. Verify: ask Rick (Q14-1).
- A5. The doctor and nutritionist will look at a shared summary and it will shape the conversation. Why it matters: sharing is the stated motivation for users who would otherwise do nothing. Verify: ask both what they want to see and in what form.
- A6. Target users share Rick's pattern: no app, paper or notes, put off by paywalls, onboarding and fitness philosophies. Why it matters: decides whether the App Store phase has a market. Verify: 5 to 10 short interviews with Gen X peers getting back in shape.
- A7. **[Swings the outcome most, Update 7]** Photo or label capture is accurate and fast enough that Rick logs most meals. Why it matters: food is the area Rick expects to fail. Verify: 1-week trial with an existing photo logger, count meals logged against meals eaten.
- A8. [Update 12: verified by F43, about 3.75 a week; aim is 5 per F42] Rick trains 3 to 5 sessions a week. Why it matters: sets logging volume in section 11. Verify: Health workout history.
- A9. Rick eats 3 to 4 loggable meals or snacks a day. Why it matters: sets food logging volume in section 11. Verify: 1 week of meal counts.

_Update 2, after Q4-Q6 (2026-11-23)_
- A10. [Update 12: weakened by F47; variety is sought, the repertoire is not stable] [Update 13: partly restored by F51; a familiar pool, with the selection varying by day type] Sessions are picked ad hoc from a stable personal repertoire (roughly 15 to 30 exercises) that grows slowly. Why it matters: the core object becomes the person's own exercise list and what they did last time, not a routine. Verify: count distinct exercises across the last month of sessions.
- A11. [Update 3: contradicted by F21, F22] The clinicians' questions can be answered from workouts, weight and Active Calories over time, without food data. Why it matters: if they mainly ask about eating, food returns to the minimum. Verify: write down the questions asked at the next visit.
- A12. [Update 17: confirmed by F53, weekly] Weight is entered about weekly. Why it matters: sets the weight entry load and how fine-grained a weight trend can be. Verify: ask Rick.
- A13. A typical session covers 8 to 15 exercises at 2 sets each (anchored on F18). Why it matters: set entry, not workout count, is the main manual volume. Verify: count from the next 5 sessions.

_Update 3, after Q7 (2026-11-23), includes a correction requested by Rick_
- A14. The food detail that matters most is protein and total intake per meal and per day, not full macros or micronutrients. Why it matters: decides how precise capture must be and whether a photo estimate is good enough. Verify: ask the nutritionist what level of detail she or he would use.
- A15. [Update 4: supported by F23] Estimates within a rough range (for example protein within about 10 g per meal) are accurate enough to be "much more helpful" than recall. Why it matters: if exact numbers are needed, capture needs labels or weighing, which raises effort. Verify: same question to the nutritionist.
- A7 (note): now carries more weight; it must hold for protein specifically, not just calories.

_Update 4, after Q8-Q9 (2026-11-23)_
- A16. [Update 5: half holds per F28, F29; true for clinicians, false for Rick. Swing flag moved to A19] **[Swings the outcome most]** Per-set weight and reps are not needed to show progress; weight, Active Calories, workout frequency and duration cover it (F25, F26). Why it matters: if true, step 1 manual entry shrinks from hundreds of set entries a month to a few tags per session, and R6 mostly goes away; if false, per-set entry remains the main effort. Verify: ask Rick whether he would look at set detail, and whether the clinicians would.
- A17. A cumulative score from Active Calories with frequency bonuses (F27) would keep Rick exercising and logging. Why it matters: it is the bet on motivation for users who would prefer to do nothing (section 3). Verify: keep a hand tally for 2 to 4 weeks and see whether it changes behavior.
- A18. Active Calories is a fair intensity measure across treadmill, weights and bodyweight sessions. Why it matters: if strength sessions are under-counted, a calorie score could nudge toward treadmill only. Verify: compare Active Calories per minute across session types in Health history.

_Update 5, after Q10-Q11 plus requested research (2026-11-23)_
- A19. [Update 6: resolved for scope by F32; public-phase risk stays in R10. Swing flag moved to A24] **[Swings the outcome most]** Logging nausea, diarrhea, constipation and energy (F30) fits within section 6, which excludes "medical" data. Why it matters: if these count as medical, either section 6 needs a sharper line or the diary leaves scope; for the App Store phase it changes positioning, privacy handling and review. Verify: Rick defines what "medical" excludes; check Apple's health data guidance.
- A20. What clinicians find useful matches the research: protein per meal, fiber and fluids, GI symptoms with timing, aerobic and strength activity, weight trend (FR1 to FR3). Why it matters: gives the problem a concrete, sourced information list instead of guesses. Verify: show the short list to the nutritionist and doctor.
- A21. [Update 12: dose-change part contradicted by F48] Symptoms are most useful tied to timing, such as the meal before or a dose change (FR4). Why it matters: tying symptoms to dose dates means recording medication events, deeper into medical territory. Verify: ask the doctor whether dose timing matters to them.
- A22. Rick's in-session need is recall of what he did last time for each exercise (F28). Why it matters: makes "last time" the key piece of set data, not long-term charts. Verify: observe two sessions.

_Update 6, after Q12-Q14 (2026-11-23)_
- A23. [Update 12: contradicted by F48] Medication dose dates noted by Rick count as personal observations under F32. Why it matters: settles A21 inside scope. Verify: ask Rick.
- A24. [Update 7: downgraded per F37; swing flag moved to A7] **[Swings the outcome most]** Logging all three areas (workouts, meals, feel) at a rough level can start within days of 2026-11-23, so there are 2 to 3 weeks of data by mid-December. Why it matters: if logging starts late, the first visit runs on memory again and the first real test of value slips to the next appointment. Verify: date of first logged entry in each area.
- A25. "Any correlation" (F36) means seeing the three areas side by side over the same days, not statistical analysis. Why it matters: decides how much synthesis the first visit needs. Verify: ask Rick.
- A6 (note): the App Store gate (F33) does not depend on other users, so testing A6 can wait until after the month.

_Update 10, note from Rick (2026-11-23)_
- A3 (note): F40 raises the stakes on A3; automatic capture is the stated direction, so gaps in Watch data for strength sessions matter more.
- A26. Manual entry in the first version (for example weight, F16) is a stopgap, not the intended experience. Why it matters: manual-entry effort should be judged as temporary, while gate metrics M1g and M2g still depend on it for now. Verify: Rick confirms.

_Update 12, after Q21 and follow-ups (2026-11-23)_
- A27. [Update 14: superseded by A28] Some of the 15 workouts (F43) are walks or rides with no set detail, so only the Cross Training sessions carry weight and reps. Why it matters: set-entry volume in section 11 could be much lower than estimated. Verify: count Cross Training sessions among the last 15.

_Update 13, clarifications from Rick (2026-11-23)_
- A18 (note): with four day types (F51), whether Active Calories treats treadmill, upper body, lower body and bodyweight circuits fairly matters more for "points" (F49).
- A13 (note): sets per session likely differ sharply by day type; treadmill days carry no sets, only time and distance (F50, F51).

_Update 14, after Q24 (2026-11-23)_
- A28. Most workouts are Cross Training (strength or circuits), with 1 to 2 a week cardio only. Source: Rick's estimate, given as an assumption. Why it matters: sets the share of sessions that carry set entries. Verify: count workout types for the last 28 days in Apple Health.

## 10. Hypotheses [CLAUDE]
> Template: Suspected root causes, kept separate from symptoms. For each: the hypothesis, the evidence that would confirm it, the evidence that would kill it. Mark the current leading hypothesis.

_Update 1, after Q1-Q3 (2026-11-23). Symptom: logging is started and abandoned (F7, F8)._
- H1. **[Was leading; refined into H1b in Update 2]** Logging fails because a fixed routine cannot flex to real conditions (equipment, time, energy). Confirm: logging persists when changes take one tap; real sessions deviate often from the plan. Kill: logging still stops with a flexible tool, or sessions rarely deviate.
- H2. Logging fails because manual entry duplicates what the Watch already records, so it feels pointless. Confirm: drop-off is higher on treadmill days than weight days. Kill: drop-off is the same across session types.
- H3. Existing apps fail this audience because buy-in cost (onboarding, paywall, philosophy) comes before any value. Confirm: peers cite these when asked why they quit or never started. Kill: peers tried apps and quit for other reasons (effort, boredom).
- H4. Food goes untracked because effort per meal is too high. Confirm: logging rises sharply with photo capture. Kill: logging stays low even when capture is easy (points to motivation instead).

_Update 2, after Q4-Q6 (2026-11-23)_
- H1b. **[Leading]** Logging fails when the tool is shaped around a planned routine while real sessions are ad hoc picks from a familiar repertoire (F17). The OneNote table forced a plan and a fixed grid. Confirm: logging persists when a session is built by picking from one's own list as it happens. Kill: logging still stops with that flow, pointing to effort per set or motivation.
- H5. The clinician value is answering questions in the moment, so fast lookup of "how often, how long, how much, which way is weight moving" matters more than charts. Confirm: questions at the next visit are mostly frequency and trend questions. Kill: they ask for a document or for food detail.

_Update 3, after Q7 (2026-11-23), includes a correction requested by Rick_
- H5 (note): partly confirmed for workouts (frequency, type) by F20; killed as a full explanation because food detail is asked for (F21, F22).
- H6. The gap for clinicians is precision, not willingness: Rick can give general answers today, and what is missing is accurate per-meal and per-session detail captured at the time (F22). Confirm: the nutritionist changes advice when given logged detail. Kill: logged detail does not change the conversation.

_Update 4, after Q8-Q9 (2026-11-23)_
- H7. For this audience, the motivation gap is closed by a simple running score built from data captured passively, not by detailed logging. Confirm: Rick keeps exercising and checking the score with little manual entry. Kill: the score is ignored after the first weeks, or detail turns out to be what keeps him engaged.

_Update 5, after Q10-Q11 plus requested research (2026-11-23)_
- H8. Side effects go unreported or blurred for the same reason food does: recall at the visit loses timing and frequency. Confirm: the doctor asks about when and how often, and Rick cannot answer precisely. Kill: a yes or no answer is enough for them.
- H6 (note): extends to symptoms; the gap is precision of timing, not willingness.

_Update 6, after Q12-Q14 (2026-11-23)_
- H6 (note): F36 sets a low bar for the first visit: better than memory. Logged rough detail should clear it even with gaps.

_Update 12, after Q21 and follow-ups (2026-11-23)_
- H1b (note): F47 strengthens the "ad hoc" half of H1b and weakens the "familiar repertoire" half. Variety is a goal, so the log must handle new or changing exercises without friction.

_Update 13, clarifications from Rick (2026-11-23)_
- H1b (note): F51 resolves the tension from Update 12. Sessions draw from a familiar pool, the mix varies within a day type, and day types rotate. The OneNote layout of one fixed table per routine fit none of these well.

## 11. Sizing [CLAUDE]
> Template: Back-of-envelope funnel and range, with every input tied to an assumption ID from section 9. Show the arithmetic. State the result as a range, not a point.

_Update 1, after Q1-Q3 (2026-11-23). Phase 1 is n=1 (F1), so sizing is logging volume, not market size._
- Workout logs per month = sessions per week (A8: 3 to 5) x 4.3 = 13 to 22.
- Meal entries per month = meals per day (A9: 3 to 4) x 30 = 90 to 120.
- Total entries per day = (13 to 22) / 30 + (3 to 4) = about 3.4 to 4.7.
- Read: food is roughly 85 to 90% of entry events, so it carries most of the effort budget, even though the logging failure so far (F8) was on workouts.
- App Store phase sizing deferred until A6 is tested.

_Update 2, after Q4-Q6 (2026-11-23)_
- [Update 3 correction: misread; F16 sets build order, food stays in scope per F19] Minimum scope (F16) removes food, so the core volume is set entries.
- Set entries per session = exercises (A13: 8 to 15) x 2 sets = 16 to 30.
- Set entries per month = (16 to 30) x sessions (A8: 13 to 22) = about 210 to 660.
- Weight entries per month = about 4 (A12).
- Watch data (duration, Active Calories) adds no manual entries if A3 holds.
- [Update 3 correction: misread; F16 sets build order, food stays in scope per F19] Read: per-set entry is about 98% of manual effort in the minimum, so seconds per set (M3) is the number that decides whether logging survives.

_Update 3, after Q7 (2026-11-23), includes a correction requested by Rick_
- Two-step sequence (F19): step 1 workouts plus weight, step 2 food.
- Step 1 manual volume: about 210 to 660 set entries plus about 4 weight entries a month (A8, A12, A13).
- Step 2 adds 90 to 120 meal entries a month (A9).
- Read: by entry events, step 1 is mostly sets; by effort per entry, a meal with protein detail is likely heavier than a set, so step 2 may carry more total effort despite fewer entries. Effort per meal entry is unmeasured.

_Update 4, after Q8-Q9 (2026-11-23)_
- If A16 holds: step 1 manual volume = session tags (A8: 13 to 22 a month) plus weight (A12: about 4 a month) = about 17 to 26 entries a month, down from about 210 to 660 set entries.
- Step 2 stays at 90 to 120 photo meal entries a month (A9, F24).
- Read: under A16, food becomes the largest manual load by count as well as effort.

_Update 6, after Q12-Q14 (2026-11-23)_
Time to mid-December visit: about 3 weeks from 2026-11-23.
- Workouts by the visit = 3 to 5 a week (A8) x 3 = about 9 to 15.
- Meal entries by the visit = 3 to 4 a day (A9) x 21 days = about 63 to 84.
- Weight entries by the visit = about 3 (A12).
- One-month gate (F33): about 13 to 22 workouts and 90 to 120 meal entries.
- Read: 2 to 3 weeks of partial data is thin for "correlation" but well above recall.

_Update 12, after Q21 and follow-ups (2026-11-23)_
Verified input replaces A8:
- Actual frequency = 15 workouts / 28 days (F43) = about 3.75 a week, about 16 a month.
- At the stated aim of 5 a week (F42) = about 21 a month.
- Workout logs per month: about 16 now, up to about 21 at aim (replaces the earlier 13 to 22 range).
- Set entries per month = 16 to 21 workouts x 16 to 30 sets (A13) = about 260 to 630, upper bound; likely lower once walks and rides are removed (A27).
- Mid-December window (about 3 weeks) = about 11 workouts at the current rate.
- Remaining unverified inputs: A9 (meals a day), A12 (weight cadence), A13 (sets per session), A27 (share of strength sessions).

_Update 13, clarifications from Rick (2026-11-23)_
- Manual entry now also covers treadmill time and distance on treadmill days (F50): about 2 entries per treadmill session, small next to set entries.
- A27 (note): F51 confirms that some sessions (treadmill-only days) carry no sets, so set-entry volume is below the upper bound.

_Update 14, after Q24 (2026-11-23)_
Strength share from A28:
- Strength sessions a week = 3.75 total (F43) minus 1 to 2 cardio (A28) = about 1.75 to 2.75; about 7.5 to 12 a month.
- Set entries per month = 7.5 to 12 x 16 to 30 sets (A13) = about 120 to 360.
- Treadmill entries per month = 1 to 2 a week x 4.3 x 2 fields (F50) = about 9 to 17.
- Read: set entries remain the largest workout load, but about half the earlier upper bound. Meals (A9, about 90 to 120 a month) are now comparable in count.
- Remaining unverified inputs: A9 (meals a day), A12 (weight cadence), A13 (sets per session), A28 (strength share). All four are measured by the first weeks of logging itself.

## 12. Success metrics [CLAUDE]
> Template: 2-3 metrics. For each: name, numerator, denominator, time window, and target if known. Include at least one reliability or latency metric and one downstream signal (for example support contacts).

_Update 1, after Q1-Q3 (2026-11-23). Phase 1 metrics, n=1._
- M1. Workout logging adherence. Numerator: sessions logged with set detail. Denominator: workouts recorded by Apple Watch. Window: weekly, judged over 4 weeks. Target: 90% or more (draft).
- M2. [Update 2: deferred, food is outside the minimum per F16] [Update 3 correction: misread; F16 sets build order, food stays in scope per F19] Food logging coverage. Numerator: days with 2 or more meals logged. Denominator: days in period. Window: weekly. Target: TBD after A7 test.
- M3. Reliability and latency. Watch workouts appearing in the log within 5 minutes of finishing, divided by Watch workouts; plus median seconds to log one set. Window: weekly. Target: TBD.
- M4. Downstream signal. Numerator: doctor or nutritionist visits where a summary was shared. Denominator: visits in period. Window: per visit. Target: every visit.

_Update 2, after Q4-Q6 (2026-11-23)_
- M4 (refined). Downstream signal. Numerator: clinician questions answered from the app during a visit. Denominator: questions asked about activity or weight. Window: per visit. Target: most of them (draft).

_Update 3, after Q7 (2026-11-23), includes a correction requested by Rick_
- M2 restored for step 2: food logging coverage, plus a protein check. Numerator: meals logged with a protein estimate. Denominator: meals eaten (self-reported). Window: weekly. Target: TBD after A15 is checked.

_Update 4, after Q8-Q9 (2026-11-23)_
- Outcome measures (Rick's, not product metrics): weight trend (F25) and weekly Active Calories (F26). Kept separate from M1 to M4, which measure whether the product is used and works.
- M1 (note): if A16 holds, "with set detail" drops from the M1 numerator.

_Update 5, after Q10-Q11 plus requested research (2026-11-23)_
- M4 (note): denominator widens to include side-effect questions if A19 resolves in favor of keeping the diary.

_Update 6, after Q12-Q14 (2026-11-23)_
- M1 (gate): the one-month gate (F33) is regular logging of workouts and meals for 4 weeks. "Regular" is undefined (Q14-18). [Update 9: defined by F39, see M1g and M2g]
- M4 (first visit): at the mid-December appointment, Rick answers how often he exercised, what he ate and how he felt from logged data instead of memory. Yes or no.

_Update 9, after Q18 (2026-11-23)_ Gate metrics, replacing the draft targets in M1 and M2 for the one-month gate.
- M1g. Workout logging. Numerator: workouts logged. Denominator: workouts recorded by Apple Watch. Window: the 4-week gate. Target: every workout (F39).
- M2g. Daily meal logging. Numerator: days with at least one meal logged. Denominator: days in the gate. Window: the 4-week gate. Target: every day (F39).
- [Update 11: resolved by F41, misses are data, not a failed gate] Note: both targets are 100%, so one missed day or workout fails the gate as written. Whether a miss resets the month or is tolerated is not yet stated.

_Update 11, after Q20 (2026-11-23)_
- M1g and M2g are read as observed rates over the month, with the target as the aim, not a pass or fail line (F41). The miss pattern (which days, which kind of entry) is itself a finding.

_Update 12, after Q21 and follow-ups (2026-11-23)_
- M1g note: the denominator (Watch workouts) runs about 16 a month at the current rate (F43).
- Outcome measures add: exercise minutes from Apple Health (F44), alongside workout time and Active Calories for "points" (F49).

_Update 15, from second-AI review (2026-11-23)_
- M5. [chatgpt] Meal coverage by slot. Numerator: breakfast, lunch and dinner slots answerable from the log. Denominator: 21 slots a week. Window: weekly. Target: none yet, watch the trend. Mark which answers still rely on memory. Reason: the nutritionist asks per meal (F20), and the one-meal-a-day bar (F39) can hide lunch and dinner gaps.
- M1g (refined) [chatgpt]: a strength workout counts as logged when its weights and reps can be retrieved for the next session (F28). Cardio-only workouts are counted separately, as logged when time and distance are entered (F50). Reason: a Watch record alone can mask failed strength logging.

_Update 16, after Q25 (2026-11-23)_
- Framing note: "gate" in M1g and M2g reads as a guide, not a pass or fail line (F52). The metrics serve as inputs to iteration: which entries get missed, and which entry method to improve next.

## 13. Constraints and risks [CLAUDE]
> Template: Limits on our options (time, technical, regulatory, scale, fraud and abuse) and the top risks. For each risk: likelihood, impact, and a one-line mitigation.

_Update 1, after Q1-Q3 (2026-11-23)_
Constraints:
- Solo builder (Rocky Coast Labs); limited build and support capacity.
- iOS and Apple Watch only while HealthKit is the data source.
- No medical claims or glucose tracking (section 6), even though output is shared with clinicians.
- App Store health data and privacy rules apply in the public phase.
- Per-use cost of photo food recognition must stay low; the target audience rejects paywalls (F4).
Risks:
- R1. Rick abandons logging as with OneNote. Likelihood: medium. Impact: high. Mitigation: test H1 with a cheap flexible logger before building the dashboard.
- R2. Food capture accuracy or effort too poor to sustain. Likelihood: medium. Impact: medium. Mitigation: trial existing photo loggers first (A7).
- R3. Five scope areas for one user spreads effort thin. Likelihood: high. Impact: medium. Mitigation: rank scope areas by which failure hurts most.
- R4. Sharing with clinicians pulls the product toward medical territory. Likelihood: medium. Impact: high for the App Store phase. Mitigation: keep shared output descriptive (what was done), not interpretive.
- R5. Watch data is missing or thin for strength sessions. Likelihood: medium. Impact: low to medium. Mitigation: verify A3 from Health history.

_Update 2, after Q4-Q6 (2026-11-23)_
- [Update 3: restored to original likelihood, food remains in scope] R3 update: likelihood lowered by the minimum set in F16.
- R6. Per-set entry (210 to 660 a month) wears Rick down the way OneNote did. Likelihood: medium. Impact: high. Mitigation: measure seconds per set (M3) in the first 2 weeks.

_Update 3, after Q7 (2026-11-23), includes a correction requested by Rick_
- R7. Photo protein estimates are too rough for the nutritionist, forcing heavier entry methods. Likelihood: medium. Impact: high for step 2. Mitigation: confirm required precision (A15) before choosing capture approach.
- R4 (note): "not eating too little while on Mounjaro" is a clinical concern; the brief keeps the product to recording intake, not judging adequacy (section 6).

_Update 4, after Q8-Q9 (2026-11-23)_
- R8. Frequency bonuses and weekly targets drift toward workout guidance, which section 6 excludes. Likelihood: low to medium. Impact: medium. Mitigation: targets set by the user, not recommended.
- R9. Active Calories under-count strength work (A18), skewing the score. Likelihood: medium. Impact: medium. Mitigation: verify A18 from history before relying on the score.
- R6 (note): likelihood drops to low if A16 holds.

_Update 5, after Q10-Q11 plus requested research (2026-11-23)_
- R10. The feel diary (F30) tracks medication side effects, conflicting with section 6 and raising App Store and privacy stakes. Likelihood: high, since it is requested. Impact: high for the public phase, low for n=1. Mitigation: make the line in section 6 explicit before the public phase.
- R11. Side-effect guidance online varies in quality (FR4 is consumer sources). Likelihood: medium. Impact: medium. Mitigation: anchor on society guidance (FR1, FR2) and the clinicians themselves.
- R8 (note): F28 "project the next weight" is Rick's own judgment; any automatic suggestion would cross into workout guidance excluded by section 6.

_Update 6, after Q12-Q14 (2026-11-23)_
Constraint:
- [Update 7: softened per F37, a goal not a hard constraint] Time: the first real use is the mid-December appointment, about 3 weeks from 2026-11-23 (F34).
Risks:
- R12. [Update 7: impact lowered to low per F37] Build order (fitness first, F19) conflicts with the first deadline, which asks for food and feel as well (F36). Likelihood: high. Impact: medium, since only general detail is needed. Mitigation: treat the first visit as rough across all three areas, not complete in one.
- R10 (note): low for the personal phase given F32; still open for the public phase.

_Update 9, after Q18 (2026-11-23)_
- R13. [Update 11: largely retired by F41] A 100% bar (F39) turns one lapse into a failed gate, and lapses are how the OneNote log ended (F8). Likelihood: medium. Impact: medium. Mitigation: Rick decides in advance whether a miss resets or is noted.

_Update 10, note from Rick (2026-11-23)_
- R14. If automatic sync lands after the first version, the gate month runs on more manual entry than the intended product, so a failed gate may say more about the stopgap than the idea. Likelihood: medium. Impact: medium. Mitigation: note which entries were manual when reading the gate result.

_Update 12, after Q21 and follow-ups (2026-11-23)_
- R4 (note): F48 keeps medication out of the app entirely; this narrows clinical drift.

_Update 16, after Q25 (2026-11-23)_
- R15. Without set thresholds, iteration may follow the most recent frustration rather than the biggest gap. Likelihood: medium. Impact: low to medium. Mitigation: glance at M1g, M2g and M5 together before choosing what to change.

## 14. Open questions [CLAUDE]
> Template: Unanswered questions, each with who could answer it (interviewer, engineering, data, client). Order by how much the answer would change the plan.

_Update 1, after Q1-Q3 (2026-11-23). Ordered by impact on the plan._
1. What goes in each set cell: weight, reps, both, time? (Rick)
2. [Update 2: partly answered by F14, F15] What do the doctor and nutritionist want to see, how often, in what form? (Rick, then clinicians)
3. [Update 2: answered by F17] How often does a real session deviate from the plan, and in which ways (swap, skip, add, shorten)? (Rick)
4. [Update 2: answered by F16] Which of the five scope areas, if it failed, would make the app not worth using? (Rick)
5. [Update 5: answered by F30] What does "how I feel" mean: energy, mood, soreness, hunger, sleep? (Rick)
6. [Update 2: answered by F16, manual entry] Where does weight come from: smart scale into Health, or manual entry? (Rick)
7. Does the Watch record strength and bodyweight sessions with usable calories? (data: Health history)
8. Do target users share the pain and the reasons? (interviews)

_Update 2, after Q4-Q6 (2026-11-23)_ New, ordered by impact.
9. [Update 3: answered by F20 to F22] What questions have the doctor and nutritionist asked so far, and which did you struggle to answer? (Rick)
10. [Update 12: answered by F47, varies] How many distinct exercises are in your current repertoire? (Rick, A10)

_Update 3, after Q7 (2026-11-23), includes a correction requested by Rick_ New, ordered by impact.
11. [Update 4: answered by F23, F24] What level of food detail would the nutritionist use: protein grams per meal, portion sizes, total calories, exact or rough? (Rick, then nutritionist)
12. Does anything else connect the two steps, for example comparing protein on workout days against rest days? (Rick)

_Update 4, after Q8-Q9 (2026-11-23)_ New, ordered by impact.
13. [Update 5: answered by F28, F29] Would you, or the clinicians, ever look at per-set weight and reps, or is which exercises, how long and how many Active Calories enough? (Rick) [tests A16]
14. Is the points idea for you alone, or something you would want to share or compare? (Rick)

_Update 5, after Q10-Q11 plus requested research (2026-11-23)_ New, ordered by impact. 15 is now the top open question.
15. [Update 6: answered by F32] Does section 6's "no medical data" exclude side-effect notes, or only clinical measures like glucose? (Rick)
16. Would the doctor and nutritionist confirm the short list in A20, and does dose timing matter to them (A21)? (Rick, then clinicians)

_Update 6, after Q12-Q14 (2026-11-23)_ New, ordered by impact.
17. [Update 8: answered by F38, out] In F32, is treadmill screen data in scope or out? (Rick)
18. [Update 9: answered by F39] What counts as "regular" logging for the one-month gate: every workout and most meals, or a set number of days a week? (Rick)
19. [Update 12: answered by F48, no] Are medication dose dates something you would note as an observation (A23)? (Rick)

_Update 9, after Q18 (2026-11-23)_ New.
20. [Update 11: answered by F41] If a day or a workout is missed, does the month restart, or is the miss noted and the month continues? (Rick)
21. [Update 12: answered by F43] How many workouts did the Watch record in the last 4 weeks? (Rick, from the Fitness app; replaces A8)

_Update 10, note from Rick (2026-11-23)_ New.
22. Which phone health data is meant in F40: steps, weight in the Health app, sleep, other? (Rick)

_Update 12, after Q21 and follow-ups (2026-11-23)_ New.
23. [Update 13: answered by F50] Treadmill distance: F38 ruled treadmill readings out, but F46 says the treadmill is the better distance source. Is distance worth recording at all, and if so, from where? (Rick)
24. [Update 14: estimated by Rick, see A28; not yet counted] Of the last 15 workouts, how many were Cross Training (strength) versus walks or rides? (Rick, Apple Health) [tests A27]

_Update 15, from second-AI review (2026-11-23)_
25. [Update 16: answered by F52, no formal thresholds] [chatgpt] What four-week result would make you continue, simplify entry, or drop a logging method? (Rick) Ranked high: F41 yields rates but no decision rule.

## 15. Decisions made [CLAUDE]
> Template: One line per decision: step or time, decision, reason. Also log rejected suggestions with the reason, so the trail shows judgment and not just acceptance.

_Update 1, after Q1-Q3 (2026-11-23)_
- Q1: Phase 1 is n=1 (Rick only), App Store later. Reason: Rick's answer. Effect: sizing and metrics framed as n=1.
- Q3: Treat "did not follow through" as a symptom; routine inflexibility (H1) is the leading cause. Reason: F8 names specific triggers.
- Q2: Frame the product as a logbook with stats (GameChanger), not a coaching app. Reason: F5, consistent with section 6.
- Rejected for now: framing the core problem as synthesis and sharing rather than entry. Reason: the only failure observed so far (F8) is at entry; revisit after Q14-2.

_Update 2, after Q4-Q6 (2026-11-23)_
- Q4: Treat clinician sharing as answering their questions in the visit, not producing a report. Reason: F15.
- [Update 3 correction: misread; F16 sets build order, food stays in scope per F19] Q5: Minimum is workouts, manual weight, Watch duration and Active Calories. Food, feel diary and dashboard sit outside the minimum. Reason: F16.
- Q6: Core object shifts from a planned routine to ad hoc picks from a personal repertoire; A1 marked contradicted, H1 refined to H1b. Reason: F17.
- [Update 3: reversed, see F19] Rejected: keeping food in the minimum on the strength of section 2. Reason: Rick's prioritization in F16; revisit if A11 fails.

_Update 3, after Q7 (2026-11-23), includes a correction requested by Rick_
- Q7 correction: Claude logged F16 as removing food from scope; Rick corrected this. Food stays in scope; the fitness tracker is the first step because it is easiest to get started. Earlier entries marked, not deleted.
- Q7: Clinician need framed as precision on two questions (exercise frequency and type, what is eaten with protein focus). Reason: F20 to F22.

_Update 4, after Q8-Q9 (2026-11-23)_
- Q8: Food capture target is rough estimates and general patterns, photo-based preferred. Reason: F23, F24.
- Q9: Progress is read through weight and Active Calories. Reason: F25, F26.
- Q9: The points and bonus idea (F27) is logged as Rick's idea and tested as an assumption (A17), not adopted as a decision, since the brief stays out of solutions.

_Update 5, after Q10-Q11 plus requested research (2026-11-23)_
- Q10: Set-level detail is for Rick only; clinician-facing information is what was done, not how much. Reason: F28, F29.
- Q11: Research done at Rick's request; findings recorded as sourced facts FR1 to FR5, with consumer sources marked lower confidence. No design conclusions drawn.
- Q11: The tension between the feel diary and section 6 is logged as A19 and R10, not resolved; the line is Rick's to draw.

_Update 6, after Q12-Q14 (2026-11-23)_
- Q12: Section 6 line drawn by Rick: self-reported observations are in scope, device-derived medical data is out, Apple Watch is the only device source (F32). Suggested sentence for Rick to add to section 6 himself, not applied: "Out of scope: readings from medical devices or any device other than Apple Watch. In scope: personal observations a user would tell a professional, such as side effects and energy."
- Q13: Two milestones, not one gate: the mid-December visit (about 3 weeks) and one month of regular use (F33 to F35).
- Q14: First-visit bar is general information better than memory across all areas (F36); not completeness in one area.

_Update 7, out-of-cycle correction requested by Rick (2026-11-23)_
- Q15 reply: Mid-December visit treated as an optional early test, not a deadline. The binding milestone is the one-month gate (F33). Reason: F37.
- Swing assumption moved to A7 (photo food capture good enough that Rick logs most meals): the month gate needs regular meal logging (F33), and food is where Rick expects to struggle (F12).

_Update 8, after Q15 (2026-11-23)_
- Q15: Device boundary is Apple Watch only; treadmill readings are out (F38). Revised suggested sentence for section 6, for Rick to apply himself: "Out of scope: readings from any device other than Apple Watch, including medical devices and gym equipment displays. In scope: personal observations a user would tell a professional, such as side effects and energy."
- Brief judged ready for review after Q15. Weakest section named to Rick: 12, Success metrics.

_Update 9, after Q18 (2026-11-23)_
- Q18: Gate defined by Rick as every workout logged and at least one meal logged every day (F39). Draft 90% target in M1 superseded by M1g.

_Update 10, note from Rick (2026-11-23)_
- Note: Automatic sync from Watch and phone is the stated direction for the app, not necessarily the first version (F40). Device boundary widened from Apple Watch only to Apple Watch and iPhone.

_Update 11, after Q20 (2026-11-23)_
- Q20: The month runs to the end regardless of misses; miss frequency is a result to study (F41).

_Update 12, after Q21 and follow-ups (2026-11-23)_
- Q21: A8 replaced with real data: about 3.75 workouts a week (F43); aim of 5 (F42) kept as an aim, not a fact.
- Q19: Medication kept out of the app explicitly (F48); A21 dose part and A23 marked contradicted.
- Q10: Repertoire not treated as stable; variety is a stated aim (F47).
- Logged, not resolved: treadmill distance tension between F38 and F46 (Q14-23).

_Update 13, clarifications from Rick (2026-11-23)_
- F38 clarified by Rick: the exclusion is automatic integration with other devices, not manual entry of their readings (F50). The suggested section 6 sentence in Update 8 should read accordingly: "Out of scope: automatic data from any device other than Apple Watch and iPhone, including medical devices. In scope: anything the user notes by hand, such as treadmill distance, weights and reps, and personal observations they would tell a professional." For Rick to apply himself.
- F17 versus F47 tension resolved by F51: a familiar pool, varying selection, four day types.

_Update 14, after Q24 (2026-11-23)_
- Q24: Strength share taken from Rick's estimate as A28, not as a fact. Sizing updated.
- Brief judged complete for framing. Remaining weakness is sizing inputs that only real logging can verify.

_Update 15, from second-AI review (2026-11-23)_
- Second-AI review: applied 2, 3, 5; skipped 1 and 4 because they rewrite Rick's sections 1 and 3. See section 16.

_Update 16, after Q25 (2026-11-23)_
- Q25: No formal four-week gate; the month is guidance and Rick iterates continuously (F52). Section 16 entry for review item #5 stands; the question was answered rather than turned into thresholds.

_Update 17, scope note from Rick (2026-12-11)_
- First version scope set by Rick: workouts and weekly weight (F53). Meals, How I feel and the appointment view stay in scope for the product (F19) but move after the first version. Consistent with the fitness-first order in F19.
- Note: the one-month guidance (F33, M2g, M5) includes meals; until meals are built, read the month for workouts and weight only.

## 16. Critique log [CLAUDE]
> Template: A record of each review pass (persona critique, ChatGPT review). For each finding: source, finding, accepted or rejected, and the section it changed. Changes made from a critique are marked [critique] or [chatgpt] in the section itself.


_Review pass 1: second AI (ChatGPT), 2026-11-23. Decisions by Rick on Claude's recommendation._
- #1. Source: chatgpt. Finding: rewrite section 1 around two observed problems (workout changes break the log; meal detail relies on memory). Rejected: edits Rick's own section; both problems already live in H1b and H6. Section changed: none.
- #2. Source: chatgpt. Finding: weekly check that the meal log answers breakfast, lunch and dinner, marking memory-dependent answers. Accepted: one-meal-a-day bar can hide lunch and dinner. Section changed: 12 (M5).
- #3. Source: chatgpt. Finding: count a strength workout as logged only when weights and reps are retrievable; count cardio separately. Accepted, wording adjusted to add time and distance for cardio (F50). Section changed: 12 (M1g refined).
- #4. Source: chatgpt. Finding: restate section 3 audience as people who have abandoned logging, dropping the generational profile. Rejected: edits Rick's own section; A6 already marks the profile unverified. Section changed: none.
- #5. Source: chatgpt. Finding: define what four-week result leads to continue, simplify or drop. Accepted, moved from section 15 to 14 since it is undecided. Section changed: 14 (Q25).
- Weakest assumption named by reviewer: photo meal capture is low-effort and detailed enough. Agreed: matches A7, already flagged. No change.
- First evidence proposed by reviewer: time photo capture at the next meal. Partly rejected: one meal is anecdote; A7's one-week count of meals photographed against meals eaten is the stronger test. No change.
