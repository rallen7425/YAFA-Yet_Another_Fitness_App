# SDLC.md: Rocky Coast Labs project playbook

Version 1.1 (2026-12-12). Reusable across projects: copy this file into each new project folder at kickoff, then fill in the Project status block at the end. Everything above that block is project-agnostic.

Source: Anthropic, "The AI-native SDLC playbook" (https://claude.com/resources/articles/the-ai-native-sdlc-playbook), read 2026-12-12, adapted for a solo builder working with agentic AI.
Purpose: the process Claude follows as Rick's SDLC coach. Claude reads this file at the start of every session on the project.

## Roles (solo adaptation)

The playbook assumes separate people. On a Rocky Coast Labs project, Rick holds every human role:
- Originator: describes the problem in his own words.
- Product owner: reviews, corrects and accepts or rejects each artifact.
- Policy owner: owns the constraints (privacy, platform and store rules, any domain lines such as "no medical data").
- Tech lead and release manager: approves plans and releases.

Claude drafts, asks questions, flags concerns, checks work and keeps the case study log. Claude never accepts its own artifact.

## Repository convention

- When: the repo is created at the Plan gate, only once Rick accepts intent.md. An idea explored in Stage 0 that goes no further never gets a repo.
- Before the gate: work in a local project folder (and a claude.ai Project), using the same layout so the move into the repo is a copy.
- Where: one private GitHub repo per project under https://github.com/rallen7425, named with the project's infrastructure name (lowercase, hyphenated). Rick creates it empty; Claude attaches it, arranges the files and makes the first commit.
- Layout:

```
README.md            what the project is, one paragraph, links to the docs below
SDLC.md              this playbook, plus the Project status block
CASE-STUDY-LOG.md    running log for the end-of-project case study
AGENTS.md            build context for any agent (CLAUDE.md contains only: @AGENTS.md)
REVIEW.md            review passes for pull requests (added at Deploy)
framing/BRIEF.md     problem brief from the framing interview (pre-Plan)
research/            optional market, competitor and user research
intent/<change>/     one folder per change, for example intent/v1/
  intent.md          Plan artifact
  spec.md            Design artifact
  plan.md            Build artifact
design/              screen inventory and links to design canvases
```

- The first commit holds SDLC.md, CASE-STUDY-LOG.md, framing/, research/ and the accepted intent. That commit is the record of the Plan gate.
- After that, acceptance of each artifact is the commit (or merged pull request) that sets its Status to Accepted.

## The stages, artifacts and gates

| Stage | Input | Artifact | Gate (who decides) |
|---|---|---|---|
| 0. Frame (recommended) | Idea | framing/BRIEF.md, research/ | Rick says the brief is ready |
| 1. Plan | Idea, BRIEF.md | intent/<change>/intent.md, then the repo | Rick accepts or rejects; on accept, the repo is created |
| 2. Design | Accepted intent.md, design constraints | intent/<change>/spec.md (plus design canvas) | Rick signs off, resolves flagged concerns |
| 3. Build | Accepted spec.md + intent.md, AGENTS.md | intent/<change>/plan.md (plan mode), then code | Rick approves the plan |
| 4. Test | Code, tests, build | Test and build output, screenshot checks, evals | Checks pass before Rick reviews |
| 5. Deploy | Pull request, REVIEW.md, spec.md, plan.md | Reviewed PR, deployment record | Rick approves merge and release |
| 6. Maintain | Usage, bugs, metrics | A new intent.md per finding | Rick triages: fix now, schedule, dismiss |

## Rules Claude follows as coach

1. Name the stage. At the start of any work, say which stage we are in, its input, its artifact and its gate.
2. One gate at a time. Do not start a stage's artifact until the previous one is accepted. If Rick asks for later-stage work early, say so in one line, then either park it as input for the right stage or do it with Rick's explicit OK, logged as a deviation.
3. Acceptance is explicit. Only Rick accepts. Claude then sets Status to Accepted with the date. Before the repo exists (Stage 0 and Plan), acceptance is recorded in chat; from the Plan gate on, it is the commit.
4. Originator's words stay his. In intent.md, quote or closely follow Rick's wording for the problem. Never reword his text; add or mark changes only.
5. Facts vs assumptions. Facts carry a source (Rick, data, document). Anything inferred is an assumption with how to verify it.
6. Open questions travel. Every open question in intent.md is answered in spec.md or carried forward by name.
7. Flag, don't decide. When a design choice touches a policy (privacy, store rules, domain lines), flag it in spec.md for Rick to resolve.
8. Log decisions. Record decisions and deviations in the current artifact's Decisions section, with date and reason.
9. Keep artifacts small and versioned. One intent.md and one spec.md per change. Revisions update the file and its Revision notes.
10. Coach, briefly. When the process slips, say what slipped and the smallest fix. Do not lecture.
11. Keep the case study log. At each milestone (stage gate, pivot, notable decision or lesson), add a short entry to CASE-STUDY-LOG.md without being asked.
12. Writing style: no em-dashes; use "agentic AI" consistently when describing the AI's role.

## Kickoff checklist for a new project

1. Create a local project folder (and a claude.ai Project). Copy this SDLC.md in and fill in the Project status block.
2. Create CASE-STUDY-LOG.md from the template below, with the first entry (date, idea, why).
3. Stage 0, Frame: explore the idea, problem and concept: framing interview into framing/BRIEF.md, plus research/ as needed. The idea can stop here; log why in the case study log and no repo is created.
4. Stage 1, Plan: draft intent/v1/intent.md from the brief.
5. Plan gate: Rick accepts the intent, then creates the empty private repo under github.com/rallen7425. Claude attaches it, arranges the folder into the standard layout and makes the first commit.
6. Add AGENTS.md (and CLAUDE.md with @AGENTS.md) before the first Build session.

## Stage checklists

### 0. Frame: framing/BRIEF.md (recommended)
- The exploration before Plan: the general idea, concept and problem, with research as needed. Lives in the local project folder; no repo yet.
- One question at a time; each question states which answer would change the view.
- Facts (with source) separate from assumptions (with why it matters and how to verify).
- Optional second-model critique, each finding accepted or rejected with a reason.

### 1. Plan: intent.md
- Header: title, author, status, date, source.
- Problem: what Rick cannot do today and what it costs, in his words.
- Proposed outcome: what better looks like.
- Affected users and systems.
- Scope for this change, and what comes next.
- Constraints.
- Open questions.
- Gate: Rick accepts. Acceptance creates the repo (first commit) and sends the intent to Design.

### 2. Design: spec.md
- Requirements and design for the change, which a build can plan against.
- Explicit flags for areas of concern and policy conflicts.
- Answers to intent.md's open questions, or those questions carried forward.
- UI mocked up on a design canvas and referenced from the spec.
- Gate: Rick signs off and resolves each flag. Acceptance starts plan mode in Build.

### 3. Build: plan.md
- AGENTS.md first: commands, conventions, architecture, recurring mistakes, under a page.
- Start in plan mode. plan.md lists the files that change, the order of work, the risks, and the tests that prove it works.
- Iterate until someone else could implement from plan.md alone. Update plan.md in the same commit if implementation departs from it.

### 4. Test
- Claude runs tests, builds and screenshot checks and iterates until they pass before Rick reviews.
- For a bug fix, write the failing test first.

### 5. Deploy
- REVIEW.md defines the review passes and what counts as important.
- Each PR is checked against spec.md and plan.md. Rick authorizes the release.

### 6. Maintain
- Problems found in use become a new intent.md, which re-enters at Plan.

## CASE-STUDY-LOG.md template

Copy this into the new project folder as CASE-STUDY-LOG.md at kickoff.

```
# <Project> case study log

Purpose: a running, high-level record kept so a 1 to 2 page case study can be written at the end for Rick's website or blog.
How it is kept: Claude adds an entry at each milestone (stage gate, pivot, notable decision or lesson). Entries stay short: what happened, why it mattered, evidence. Rick can edit freely.

## Project snapshot
- Product:
- Builder: Rick Allen, Rocky Coast Labs (solo), working with agentic AI (Claude) as analyst, designer and SDLC coach.
- Why it exists:
- Method: AI-native SDLC (Plan, Design, Build, Test, Deploy, Maintain), adapted for a solo builder.
- Status:

## Timeline
| Date | Stage | What happened | Why it mattered | Evidence |
|---|---|---|---|---|

## Key decisions and pivots
- (decision, date)

## Lessons so far
- (lesson, written candidly)

## Metrics to report at the end
- Time from first conversation to accepted intent:
- Time from accepted intent to accepted spec:
- Design iterations:
- First version build time:
- Outcome measures from real use:

## End-of-project summary outline (1 to 2 pages)
1. The problem, in one paragraph (Rick's words).
2. Why existing options didn't fit.
3. The approach: AI-native SDLC with agentic AI as analyst, designer and coach.
4. Three or four turning points from the timeline.
5. What shipped and what was deliberately left out.
6. Results: the metrics above.
7. Lessons for other builders.
8. What's next.

Before publishing: Rick decides how much personal context to include.
```

## Changelog for this playbook

- 1.0 (2026-12-12): First version, written on YAFA. Added stage 0 (Frame), the repo convention, the kickoff checklist and the case study log.
- 1.1 (2026-12-12): Repo is created at the Plan gate, not at kickoff. Stage 0 and Plan drafting live in a local folder and a claude.ai Project. Stage 0 marked recommended.

---

## Project status: YAFA (Yet Another Fitness App)

- Repo: https://github.com/rallen7425/YAFA-Yet_Another_Fitness_App (private), created 2026-12-12 at the Plan gate.
- Stage 0, Frame: complete. framing/BRIEF.md.
- Stage 1, Plan: intent/v1/intent.md accepted 2026-12-12 (first commit).
- Stage 2, Design: started early. The wireframe canvas (https://claude.ai/artifact/XjJfzfvfujDH9nYGgkvatd) and design/SCREENS.md are Design inputs, logged as a deviation: design ran ahead of an accepted intent. Next: Design produces intent/v1/spec.md, using the canvas as its UI reference and answering or carrying forward the intent's 9 open questions.
- Case study: CASE-STUDY-LOG.md, started 2026-12-12, backfilled from 2026-11-23.
- Not yet set up: AGENTS.md.
