# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Physical Fitness: a PWA for following training programmes and logging runs and
strength sessions, with check-ins (pain, next-morning stiffness) that flag or hold
progression. It is built from what the Knee to 10K artifact taught, and broadens
into a general fitness tracker.

The design, decisions and status live in the xOS wiki, not here:
`..\wiki\projects\physical-fitness\physical-fitness-overview.md` and
`physical-fitness-decisions.md`. Read those first.
`..\wiki\topics\fitness-programme-model.md` explains the data model and
`..\wiki\household\exercise-and-training.md` holds the household facts. The parent
`..\CLAUDE.md` holds the hub-wide conventions, including that every design change
and learning gets written back to the wiki.

When this repo is checked out on its own (a cloud session or a Claude Project),
there is no `..\` folder. The same wiki and parent `CLAUDE.md` are in the private
GitHub repo `flexfightmaster/xos-wiki`, at the same paths without the `..\`
prefix. Read them from there. If that repo is not reachable, say so instead of
guessing, and do not copy wiki content into this repo. Wiki updates are made in
`xos-wiki`, not here.

The wiki is the only place for facts, decisions and learnings. In a Claude
Project, never store them in the Project's instructions or memory. If you cannot
push to `xos-wiki`, end the PR description or final report with a
`## For the wiki` section listing them, so a local session can file them. Full
rules: "Claude Projects: one place for facts" in the parent `CLAUDE.md`.

## Commands

```bash
npm run dev        # dev server on http://localhost:5173/physical-fitness/
npm run build      # tsc -b, then vite build to dist/
npm run preview    # serve dist/ to test the built PWA and service worker
npm run lint       # oxlint
npm run icons      # regenerate public/icon-*.png from scripts/make-icons.mjs
```

The dev server does not register the service worker; use `npm run preview` to test
install and offline behaviour. Locally, oxlint only sees files once this folder is
its own git repo (the parent folder's `.gitignore` hides it otherwise).

## How it is built

- Vite 8, React 19, TypeScript. `vite-plugin-pwa` generates the manifest and
  service worker (`registerType: 'autoUpdate'`).
- `base` is `/physical-fitness/` because the app is served at
  https://flexfightmaster.github.io/physical-fitness/. Any absolute URL in
  `index.html` or `public/` must carry that prefix.
- Deploy is `.github/workflows/deploy.yml`: every push to `main` builds and
  publishes `dist/` to GitHub Pages.
- No backend yet. Phase 1 stores logs in `localStorage`; the shared `xos`
  Supabase project (schema `fitness`) comes in Phase 2, before the app replaces
  the artifact.
- System fonts only (no Google Fonts), so the installed app looks the same
  offline. The palette is the artifact's, light and dark.
- `__BUILD_TIME__` is injected by `vite.config.ts` and shown in the footer.
- Icons are generated PNGs with no image library (`scripts/make-icons.mjs`).

## Rules

- A programme is data (`src/programmes/*.ts`, typed by `src/programme.ts`). Never
  hard-code a plan's dates, weeks or exercises in components.
- Every logged set is filed under an exercise id, so "last time" works across
  sessions, programmes and plan recuts.
- Weights are stored in kg; kg or lb is a display preference only.
- Logging autosaves as an in-progress draft; "done" is a deliberate tap. Never
  rebuild an open editor when data arrives mid-typing.
- No personal logs, health notes or secrets in this repo; it is public.
- No `window.confirm` or `alert` (they can be suppressed); use a two-tap confirm.
- No state library, router or ORM until the wiki decisions page says otherwise.

## Code map

- `src/programme.ts`: the programme and log types, plus helpers
  (`prescriptionFor`, `isFlagged`, `lastFor`, `sessionId`).
- `src/programmes/knee-to-10k.ts`: the first programme, copied from the artifact.
- `src/App.tsx`: Phase 0 shell: read-only week list of the programme.

## Phase status

Phase 0 scaffold is built; it is done when the app is live on Pages and installs
on a phone. Phase 1 (session logging, check-ins, last time, localStorage) is next;
see the wiki overview for the phase table.
