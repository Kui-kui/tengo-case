# CLAUDE.md

Guidance for Claude Code when working in this repository.

## What this project is

Tengo full-stack case: a React + TypeScript front end (Vite) that consumes a mock
Express backend. The goal of the exercise is to build a "stream" feature on top of
the boilerplate in `src/` — a feed of tenders on which the user takes a decision.

## Layout

```
src/                 React app (Vite entry: index.html -> src/main.tsx -> src/App.tsx)
backend-mock/        Mock Express API — not part of the deliverable, treat as a fixture
  server.js          Two endpoints, listens on http://localhost:3000
  database.js        In-memory data: 40 `tenders`, empty `interactions` array
public/              Static assets served at /
vite.config.ts       Vite config (React plugin only)
```

`src/App.tsx` is still the untouched Vite starter — it is meant to be replaced.

## Running

The front end and the mock API are two separate processes:

```bash
node backend-mock/server.js   # API on :3000
npm run dev                   # Vite dev server (npm start is an alias)
```

There is no proxy configured in `vite.config.ts`, so the front end calls
`http://localhost:3000` directly and relies on the backend's `cors()` middleware.

## The mock API

- `POST /tenders/search` — body `{ skip = 0, take = 10 }`. Returns
  `{ metadata: { take, skip, hasMore, total }, data }`, where `total` counts every
  tender still awaiting a decision. Tenders that already have an interaction are
  filtered out **before** pagination, so `skip`-based paging shifts as soon as a
  decision is recorded.
- `POST /interactions/decisionStatus` — body `{ tenderId: number, decisionStatus:
  'TO_ANALYZE' | 'REJECTED' }`. Returns `200 {}`, or `400` on an invalid payload.

State lives in module-level arrays in `database.js`: it resets on every server
restart and is never persisted.

A tender carries `id`, `title`, `category`, `status`, `publicationDate`,
`responseDeadline`, `executionLocation`, `buyerContact.location`,
`estimatedValueInEur`, `durationInMonth`, plus `*Meta` objects holding the
scraping provenance (page number, source file, extracted chunk) for several
fields. There are no shared TypeScript types for this shape yet — define them in
`src/` when consuming the API.

## TypeScript

Project references: `tsconfig.json` -> `tsconfig.app.json` (covers `src`,
`backend-mock`) and `tsconfig.node.json` (covers `vite.config.ts`). Both are
`strict`, `noEmit`, with `noUnusedLocals` / `noUnusedParameters` on, so unused
symbols fail the build. `backend-mock` is plain JS and is not checked (`allowJs`
is off).

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` / `npm start` | Vite dev server |
| `npm run build` | `tsc -b` then `vite build` |
| `npm run preview` | Serve the production build |
| `npm run lint` | `biome check .` — lint + format check + import sorting |
| `npm run lint:fix` | Same, applying every safe fix |
| `npm run typecheck` | `tsc -b --noEmit` across both tsconfig projects |
| `npm run check` | `lint` + `typecheck` — the gate to run before calling work done |

## Conventions

- Linting *and* formatting are handled by **Biome** (`biome.json`); ESLint and
  Prettier are not used. Style: single quotes, no semicolons, trailing commas,
  2-space indent, 100 columns. Imports are sorted by Biome's assist action.
- `package-lock.json` and the `backend-mock/database.js` fixture are excluded
  from Biome so the dataset keeps its original shape.
- ESM everywhere (`"type": "module"`), including `backend-mock`.
- `npm run check` is wired as a Claude Code **Stop hook**
  (`.claude/settings.json` -> `.claude/hooks/check.sh`): it runs automatically
  when a task finishes and blocks the stop, feeding the errors back, if Biome or
  `tsc` fail.
