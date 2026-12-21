# AGENTS.md: YAFA build context

YAFA (Yet Another Fitness App) is a personal workout and weight log. v1 is an installable web app for iPhone, with all data stored on the phone. This file is the standing context for any agent working in this repo. Keep it under a page.

## Read first

- `intent/v1/spec.md` (R1 to R29), then `intent/v2/spec.md`, which revises some of them and adds R30 to R32. Where they differ, v2 wins. Build only what they say.
- `intent/v2/plan.md`: the approved plan for v2. If the work departs from it, update it in the same commit.
- `design/STARTER-TEMPLATES.md`: seed data. Canvas: https://claude.ai/artifact/XjJfzfvfujDH9nYGgkvatd
- `SDLC.md`: current stage and process. Nothing is built without an approved plan.md.

## Stack

- React 19 + TypeScript (strict), built with Vite, client-side routing with React Router.
- Installable and offline: vite-plugin-pwa (manifest + service worker).
- Data: IndexedDB through Dexie, with dexie-react-hooks (`useLiveQuery`). No server, no account, no analytics.
- Styling: Tailwind 4, using the Family Chief of Staff tokens (mist #F7F9FB, surface #FFFFFF, ink #23262B, border #E1E5EB, primary #3B6FE5; Bricolage Grotesque for display, Instrument Sans for body; 20px cards, pill buttons). Icons: lucide-react.
- Tests: Vitest for logic, Playwright (WebKit, iPhone viewport 390 x 844) for screens.
- Hosting: Vercel (static), project `yafa`, production https://yafa-fitness.vercel.app. Node 24 from `.nvmrc` (fnm switches to it in this folder); package.json allows 22 or later.
- TypeScript is pinned to 6.0 until typescript-eslint supports 7. Don't upgrade it on its own.

## Commands (once scaffolded)

- `npm run dev`: local dev server
- `npm run build` / `npm run preview`: production build and local preview
- `npm test`: Vitest
- `npm run test:e2e`: Playwright
- `npm run lint`: ESLint and type check

## Architecture

```
src/
  db/        Dexie schema, seed data, data access (the only code that touches IndexedDB)
  domain/    pure logic: "Last" lookup, set formatting, weekly goal math (unit tested)
  screens/   one folder per screen in spec section 2
  components/ shared UI (table, set panel, pop-ups, bottom bar)
  styles/    Tailwind entry and tokens
```

Records follow spec R28: Exercise, Template, Workout, Weight entry, Goals, Settings. Store exercises once and reference them by id. Give every record a stable id and an updatedAt time so a later intent can sync it to Supabase (schema `yafa` in the shared rocky-coast-labs project).

## Rules

- "Last" is the most recent time an exercise was done in any workout, not the last use of the template (R2).
- A template is only a starting point. Recording a workout never changes a template (R8).
- Save every set as it's entered. A workout must survive the app being closed (R17).
- No suggestions of weights or workouts (spec flag F5). No medical device data, no medication.
- At 390px width: nothing scrolls sideways, exercise names stay on one line, buttons are at least 44px tall.
- Infrastructure names use `yafa` (repo, Vercel project, future schema).

## Known gotchas

- Vite single-page app on Vercel: add `vercel.json` with `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`, or every route except `/` returns 404 on a direct load or refresh. After a deploy, load a deep route directly to check.
- Safari may clear a site's storage after about 7 days without a visit unless the app is on the Home Screen. Call `navigator.storage.persist()` and show the Add to Home Screen tip (R26). Not tested on the phone: Rick accepted the risk until cloud data (YAFA-8) is built.
- `vercel.json` must keep `framework: vite` and `outputDirectory: dist`. Without them Vercel looks for a `build` folder and the deploy fails.
- Phone data is tied to the web address. Never change the production address without a plan to move data.
- The database is at version 3 (v2). Dexie schema changes need a version bump and an upgrade function. Never change an existing version in place.
- For a bug fix, write the failing test first.
- The Home Screen app can keep showing an old version after a deploy. `src/pwa.ts` reloads it once the new service worker is ready and checks again when the app comes to the front. After a deploy, ask Rick to reopen the app.
- A behavior change can leave old records in a state the new code reads differently. Check for that, and fix it with a Dexie version upgrade.

## Writing style for docs and UI text

No em-dashes. Plain, short sentences.
