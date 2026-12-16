# REVIEW.md: how YAFA pull requests are reviewed

- Status: Accepted 2026-12-15 by Rick Allen
- Author: Claude (agentic AI), for Rick Allen
- Date: 2026-12-15
- Applies to: every pull request for an intent after v1 (plan.md section 2). Live-workout fixes during the v1 Build still go straight to main.

## 1. Branches and pull requests

- One branch per intent, named `intent/<short-name>` (for example `intent/cloud-data`), cut from main.
- One pull request per intent, covering all of its milestones (Rick, 2026-12-15).
- The PR description links the intent's intent.md, spec.md and plan.md, lists the requirements it covers, and says how it was tested.
- Bug fixes found while the PR is open go on the same branch.

## 2. Before Rick reviews (Claude)

All of these pass before the PR is marked ready:

1. `npm run lint`, `npm test`, `npm run build` and `npm run test:e2e` (WebKit at 390 x 844, including the accessibility sweep, offline and no-network tests).
2. Screenshots of every changed screen checked against the approved canvas screens.
3. A preview deploy of the branch (`vercel deploy`, not `--prod`), with the browser tests run against it. Phone data is tied to the web address, so the preview starts empty. It never touches your real data.
4. A code review of the diff against the passes below, with the findings written in the PR.

## 3. Review passes

Each finding is marked:
- **Important:** blocks the merge. It breaks a requirement, a rule below, or your data.
- **Nit:** small, fixed if cheap, never blocks.
- **Pre-existing:** a problem the PR did not cause. Logged in the intent's plan.md or as a new item, not fixed in this PR unless you say so.

**Pass 1. Scope.** The change builds what the accepted spec.md says, and nothing more. Every requirement in it is covered. If the build departs from plan.md, plan.md is updated in the same PR. Open questions are answered or carried forward by name.

**Pass 2. Correctness.** The tests prove the requirements, not just the code paths. For a bug, the failing test came first. The standing v1 rules still hold:
- "Last" is the most recent time an exercise was done in any workout (R2).
- Recording a workout never changes a template (R8).
- Every set saves as it is entered, and a workout survives closing the app (R17).

**Pass 3. Data safety** (Important by default).
- Any Dexie schema change is a new version with an upgrade function and an upgrade test. An existing version is never edited in place.
- Older records still read correctly under the new code. If they don't, an upgrade fixes them.
- Every record keeps a stable id and updatedAt.
- The production address never changes without a plan to move the data.
- Anything that deletes data asks first.
- For the cloud intent: Supabase schema `yafa`, row level security on every table, and no keys in the repo.

**Pass 4. Privacy and policy** (Important by default).
- No analytics. No network calls beyond the app itself, unless the accepted spec adds them; the no-network test is updated to match.
- No suggestions of weights or workouts (F5), unless an accepted spec for that intent changes this on purpose.
- No medical device data and no medication (F4).
- No secrets, tokens or personal data committed.

**Pass 5. Phone UI** (R29).
- At 390px width nothing scrolls sideways, and exercise names stay on one line.
- Buttons are at least 44px tall, and inputs use 16px text.
- Axe passes (WCAG 2.1 A and AA). Any exception is named in plan.md with your OK, like the placeholder grey in plan 7b.
- The app works offline, and the Home Screen app picks up the update (`src/pwa.ts`).

**Pass 6. Docs and wording.**
- UI text and docs have no em-dashes and use plain, short sentences.
- acceptance.md, SDLC.md and the case study log are updated.
- AGENTS.md is updated if the stack, commands or gotchas changed.

## 4. Merge and release (Rick decides)

1. Rick reads the PR and its findings, tries the preview on his phone if he wants to, and approves, or asks for changes.
2. Claude merges to main (a merge commit, so the intent's history stays readable) and deletes the branch.
3. Claude deploys from main the usual way, only with Rick's OK:
   - asset hash before and after
   - deep routes load directly
   - browser tests pass against production
   - the deploy is recorded in plan.md
4. Rick reopens the Home Screen app and checks the change on his phone. His acceptance is recorded in the intent's plan.md and SDLC.md.

## 5. Revision notes

- 2026-12-15: Accepted by Rick. Rule set: one pull request per intent (the per-milestone option removed).
- 2026-12-15: First draft (Claude), before the first PR for an intent after v1.
