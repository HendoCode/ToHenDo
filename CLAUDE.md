# ToHenDo — CLAUDE.md

> This file is updated after every phase. If you're starting a new session, read this first.
> Last updated: 2026-05-29 — Phase 0 complete.

---

## What This App Is

Personal finance command center for Stephen Henderson. Core metaphors: water/pipes/buckets and envelope budgeting. The calendar is the central organizing metaphor. Every transaction is a card — past and future — and can be moved ("call an audible") by dragging or a quick action.

## Current Status

**Phase 0 COMPLETE** — project scaffolded, server running, client building.
**Next: Phase 1** — accounts CRUD (basic done), USAA CSV import, manual transaction entry.

## Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js 26 (has built-in `node:sqlite`) |
| Backend | Hono + `@hono/node-server` |
| DB | SQLite via `node:sqlite` (Node 26 built-in — no native addon needed) |
| Frontend | React 18 + TypeScript + Vite + Tailwind CSS |
| Auth | Google OAuth 2.0 |
| Charts | Recharts (standard), D3 (Sankey), custom SVG (radial sweep) |
| Drag & Drop | @dnd-kit |

**Important:** `better-sqlite3` does NOT compile against Node 26 (V8 API breakage). Use `node:sqlite` only.

## How to Run

```bash
# Terminal 1 — backend (port 3001)
cd server
cp ../.env.example .env   # fill in GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET
node --experimental-strip-types index.ts

# Terminal 2 — frontend (port 5173, proxies /api → 3001)
cd client
npm run dev
```

Open http://localhost:5173

## Environment Variables

Copy `/.env.example` to `/server/.env` and fill in:
- `GOOGLE_CLIENT_ID` — from Google Cloud Console
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_REDIRECT_URI` = `http://localhost:3001/api/auth/callback`
- `APP_URL` = `http://localhost:5173`

## Key Decisions

- **Budget model:** Soft targets — over-budget shows warnings, never blocks
- **Future transactions:** Recurring rules (rrule) + manual one-off placement
- **Kanban columns:** Past / This Week / Upcoming
- **Radial widgets:** Clock/arc sweep — fills as time AND budget are consumed, one per cycle (day/week/month/quarter)
- **Dashboard:** More is better — net worth, radial sweeps, mini calendar, envelope health, debt paydown, income trend, audible quick-actions
- **Pipes visual:** Start with Sankey; iterate toward literal pipe/bucket editor later
- **Auth:** Google OAuth only. First user to sign in with Google becomes the user.

## Project Structure

```
/ToHenDo
  /server
    index.ts              — Hono app entry + auth middleware
    /routes               — auth, accounts, envelopes, transactions, imports
    /db
      schema.sql          — SQLite schema (run once on startup)
      migrate.ts          — opens DB + runs schema
      queries.ts          — all typed query functions
    /parsers
      usaa.ts             — USAA CSV parser
      index.ts            — parser registry (add new banks here)
  /client
    /src
      /api
        client.ts         — typed fetch wrapper
        types.ts          — shared TypeScript types
      /components         — layout, charts, kanban, calendar, envelopes, transactions
      /hooks              — useAuth, useTransactions, useEnvelopes
      /pages              — one file per route
  /test-data
    bk_download.csv       — USAA sample export (for dev/testing)
  CLAUDE.md               — this file
  .env.example            — env var template
```

## USAA CSV Format

Columns: `Date, Description, Original Description, Category, Amount, Status`
- Negative amount = money out; positive = money in
- No account ID in file — user selects account at import time
- Dedup key: `(date + original_description + amount)`
- Status `"Posted"` → `reconciled`; `"Pending"` → `pending`

## Phase Checklist

- [x] **Phase 0** — Scaffold, SQLite, auth skeleton, project compiles
- [ ] **Phase 1** — Account CRUD (started), USAA CSV import UI, manual transaction entry
- [ ] **Phase 2** — Kanban board, full calendar, "call an audible" drag/move
- [ ] **Phase 3** — Envelopes: CRUD, assignment, health bars, over-budget warnings
- [ ] **Phase 4** — Charts: radial sweeps, burndown, debt paydown, income trend, Sankey
- [ ] **Phase 5** — Recurring rules engine, future transaction cards
- [ ] **Phase 6** — Dashboard assembly: all widgets composed, responsive audit
- [ ] **Phase 7** — Polish: pipe/bucket editor, multi-bank CSV, perf
