# YAFA v2: acceptance checks (M6)

- Status: automated checks pass locally and on production (2026-12-21). Checked on Rick's phone with two recorded workouts and accepted by Rick 2026-12-22.
- Source: spec.md section 3, plan.md section 5. v1 requirements not listed here are unchanged and still covered by intent/v1/acceptance.md.
- Run: `npm test` (Vitest, 175 tests) and `npm run test:e2e` (Playwright, WebKit at 390 x 844, 68 tests).

| Req | What is checked | Test | Result |
|---|---|---|---|
| R1, R7 | An exercise can be renamed from a template or a workout; the new name and Last follow it; empty, taken (any case) and cardio names are refused | startWith: "exercise names"; repo: "a template save refuses clashing names…"; e2e: edit-exercise, first test | Pass |
| R11, R15, R20 | Treadmill numbers, pace worked out (43 min, 2.01 mi is 21:24 /mi), cardio note; missing numbers left out; km, km/h and m; saving again changes nothing; max below average blocks Save; next workout starts them empty | format: "treadmill details"; repo: "keeps treadmill details and the note…"; e2e: treadmill | Pass |
| R13, R30 | Settings line under each name; Edit exercise changes the exercise everywhere and sets and Start with for this workout only; type locked and sets not below those saved; Remove asks first; same in Past workout | startWith; repo: "Edit exercise…" (2); e2e: edit-exercise (2) | Pass |
| R16, R31 | Offered only after a material change (D2), a Blank workout or a deleted template; off by default; asked once; name numbered and checked; workout and original unchanged; Past workout link | saveAsTemplate; repo: "saves a workout as a new template…"; e2e: save-as-template (4) | Pass |
| R19, R24, R25, R32 | 19:59 does not count, 20:00 does; Watch time first; Not counted tag; ring and "N of M" use counted workouts; minutes and calories use all | goals: "minimum workout time"; e2e: minimum-time | Pass |
| R28 | Every v1 record survives database version 3; a failed upgrade leaves v1 data as it was; v1 code can still open the upgraded data | upgrade (Vitest); e2e: upgrade; rehearsal below | Pass |
| R29 | Accessibility, 44px targets, 16px inputs and no sideways scroll on every screen and v2 panel, errors included; fields and buttons reachable above the keyboard | e2e: hardening, keyboard | Pass |
| R27 | Works offline; sends nothing off the phone | e2e: hardening | Pass |

## Upgrade rehearsal (plan.md section 3), 2026-12-21

The real v1 build (main, f116efb) and the v2 build were served in turn on one local address, with one WebKit profile. In v1: three finished workouts with cardio, two weights, and one workout left open. After v2 loaded, all 19 exercises, 7 sets, 2 templates, 2 weights and 4 workouts were identical. Settings gained only the 20 minute minimum. History read the same, the open workout resumed, and there were no page errors.

## Preview deploy, 2026-12-21

67 of 68 browser tests pass against the preview (yafa-eju73413w). The offline test can't pass there: the preview sits behind Vercel's login, and its service worker had cached nothing, most likely because its background requests don't carry the test's access token. The same test passes for v2 locally and for v1 on production, and v2 does not change the offline setup.

## Production deploy, 2026-12-21

Build index-DWhsvGJw.js. 11 deep routes return 200. All 68 browser tests pass, including the offline test.

## Left for Rick's phone

- v1 workouts, templates, weights and goals are all there.
- Two real workouts that between them cover an edited exercise, a treadmill entry, a workout under the minimum, and a saved template used to start a workout.
