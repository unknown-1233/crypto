# Zero-Cost Crypto Side Hustle Tracker

A local-first planning and tracking dashboard for low/zero-upfront-cost crypto side hustles: airdrop farming, learn-to-earn quests, testnet tasks, and choosing coins for actual transactions.

## Important disclaimer

**Not financial advice. Airdrops are uncertain. Never share seed phrases or private keys.**

This tool is for planning and tracking only. It does NOT:
- Connect to wallets
- Store private keys or seed phrases
- Sign transactions
- Execute trades
- Automate on-chain actions
- Scrape or run bots

All data is persisted in your browser's `localStorage`. Nothing is sent to a server. Export your data regularly as a backup.

## Stack

- [Next.js 16](https://nextjs.org/) (App Router)
- [React 19](https://react.dev/) with TypeScript
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Vitest](https://vitest.dev/) + Testing Library for tests

## Getting started

### Prerequisites

- Node.js 18+

### Install

```bash
npm install
```

### Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build for production

```bash
npm run build
```

### Run tests

```bash
npm test
```

### Lint

```bash
npm run lint
```

## Features

### 1. Dashboard overview (`/`)
- Cards for active opportunities, estimated hours/week, completed/claimed count, risk flags, and activity log entries.
- Prominent disclaimer banner.
- Recent activity preview and quick actions.
- Import / Export / Clear all data panel.

### 2. Airdrop / Quest Tracker (`/tracker`)
Each opportunity tracks:
- Project name, category (Airdrop, Learn-to-Earn, Testnet, Points Program, P2E, DePIN, Other), chain/network
- Status (Researching, Active, Completed, Claimed, Expired, Skipped)
- Confidence (Confirmed, Highly Probable, Speculative), effort level (Low/Medium/High)
- Estimated time, estimated reward range, risk notes
- Requirements checklist, official link, wallet label (label only — never an address or key)
- Deadline / next action date, notes
- Add / edit / delete, filter by category and status, search, sort
- Warnings for listings mentioning upfront deposits or unknown contracts

### 3. Transaction Coin Comparator (`/coins`)
Compares coins/networks for actual payments:
- USDT on Tron, USDC on Tron, USDT on BNB Chain, USDC on Solana, SOL, LTC, XRP, BTC
- Fields: token, network, fee level, settlement speed, merchant acceptance, best use case, editable notes
- Recommendation panel: best for everyday checkout, best native coin for completed payments, most accepted but inefficient for small payments

### 4. Activity Log (`/log`)
Log entries with date, project, wallet label, action taken, time spent, gas/fee spent, result/status, and notes. Helps avoid sybil-like repetitive behavior and review real ROI.

### 5. Safety Checklist (`/safety`)
Persistent rules with acknowledgment checkboxes:
- Never enter a seed phrase or private key.
- Use a separate wallet with minimal funds.
- Never pay an upfront deposit for a job or airdrop.
- Verify official links.
- Avoid spammy automated transactions.
- Track time and fees so you know real ROI.

### 6. Import / Export
- Export all data to a JSON file.
- Import JSON to restore.
- Clear all data with confirmation.

## Seed data

The app seeds 10 sample opportunities on first visit (only if localStorage is empty), including:
- MetaMask Rewards — Confirmed but not launched — Active — Medium effort
- Polymarket — Highly probable — Researching
- LayerZero Season 2 — Confirmed allocation — Active
- Base Network Token — Speculative — Active
- Monad — High-potential new chain — Researching
- Berachain — High-potential new chain — Researching
- Aster DEX Season 2 — Active points program
- Kaito AI — Content/quest program
- Dawn Internet — DePIN Chrome extension points
- Meteora Comet Points — Solana DeFi points

## Data storage

All data lives in `localStorage` under keys:
- `zcc_opportunities`
- `zcc_activity_logs`
- `zcc_coins`
- `zcc_safety`

Clearing browser data or using "Clear all data" will permanently delete your data. Export before clearing.

## Project structure

```
src/
  app/
    page.tsx              # Dashboard
    tracker/page.tsx      # Airdrop/Quest Tracker
    coins/page.tsx        # Coin Comparator
    log/page.tsx          # Activity Log
    safety/page.tsx       # Safety Checklist
    layout.tsx            # Root layout + nav
  components/
    Nav.tsx               # Top navigation
    ui/                   # Button, Input, Select, Checkbox, Card, Badge
    dashboard/DashboardCard.tsx
    tracker/              # (inline in page)
    coins/                # (inline in page)
    log/                  # (inline in page)
    safety/               # (inline in page)
  lib/
    storage.ts            # localStorage wrapper + import/export
  types/
    index.ts              # TypeScript types
  data/
    seed.ts               # Seed/sample data
```

## Deployment (Vercel + Supabase)

This app is a hosted, authenticated, multi-user application. All user data lives in Supabase Postgres; `localStorage` is only used for transient UI state (filter selections) and by Supabase's own auth session cookie — never for opportunities, logs, coins, or safety acknowledgements.

### Prerequisites

- A [Supabase](https://supabase.com/) project
- A [Vercel](https://vercel.com/) account

### 1. Create the Supabase database

Run the migration against your Supabase project (SQL Editor, or via the Supabase CLI):

```bash
# Option A: SQL Editor
# Copy and run supabase/migrations/001_initial.sql

# Option B: Supabase CLI (if you have the CLI linked)
npx supabase db push
```

This creates `profiles`, `opportunities`, `activity_logs`, `coin_networks`, and `safety_acknowledgements`, all with Row Level Security (RLS) enabled so users can only access their own rows (`auth.uid() = user_id`).

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in your Supabase values (Settings → API in your Supabase project):

```bash
cp .env.example .env
```

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
```

Never commit real credentials. `NEXT_PUBLIC_SUPABASE_ANON_KEY` is safe to expose in the browser; it is paired with RLS. Do not use a service role key in client code.

### 3. Deploy to Vercel

```bash
vercel
```

In the Vercel project settings (Environment Variables), add:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Redeploy after adding the variables.

### 4. Add the Vercel URL to Supabase Auth redirect URLs

In Supabase, go to Authentication → URL Configuration → Redirect URLs and add your deployed Vercel URL, e.g.:

```
https://your-app.vercel.app
https://your-app.vercel.app/auth/callback
```

Magic-link sign-in redirects back to your app after the user clicks the link in their email.

### 5. How data is scoped

Every table has `user_id` referencing `auth.users` and an RLS policy `auth.uid() = user_id` for select/insert/update/delete. On first login, the dashboard ensures a profile exists and (idempotently) seeds the 10 sample opportunities and coin-network rows only if the user has none. Re-login never duplicates seed data.

### Local development

```bash
npm install
cp .env.example .env   # fill in real Supabase values
npm run dev
```

Without real Supabase credentials, the app will build but data operations will fail at runtime — this is expected.

### Verification

```bash
npm run lint      # ESLint
npm run build     # TypeScript + production build
npm test          # Vitest (RLS-scoped query layer + zod import validator)
```

## Assumptions & notes

- Persistence uses Supabase Postgres only; there is no backend, auth is Supabase Auth (magic link / email OTP).
- Wallet fields store labels only. No addresses, private keys, or seed phrases are ever requested or stored.
- Seed data is populated once on first login if the user has no opportunities.
- Tests cover the RLS-scoped query layer (mocked client verifies `user_id` filtering) and the zod import validator.

## License

MIT

