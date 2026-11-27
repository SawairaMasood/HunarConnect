# HunarConnect Local Setup & Operations Guide

## Prerequisites
- Node.js 20+
- npm

## Local Development Commands
1. Install dependencies:
   ```bash
   npm install
   ```
2. Push the SQLite Prisma schema:
   ```bash
   npm run db:push
   ```
3. Start the full-stack server (Express API + Vite frontend on port 3000; automatically seeds sample Chakwal pilot data on first boot):
   ```bash
   npm run dev
   ```
4. Type-check, build, and run tests:
   ```bash
   npm run lint
   npm run build
   npm test
   ```

## Sample Development Accounts (Seeded Demo Data)
All seeded accounts use sample placeholder password `HunarDemo2026!` for local testing only:
- **Skilled Worker**: `rukhsana.worker@hunarconnect.demo`
- **Customer**: `amina.customer@hunarconnect.demo`
- **Opportunity Provider**: `partner.provider@hunarconnect.demo`

## Administrator Provisioning
No default admin password is ever hardcoded.
- **Option A (Server Environment Variable)**: Set `ADMIN_PASSCODE` in your server environment, then visit `/admin-setup`.
- **Option B (First-Run Claim)**: Leave `ADMIN_PASSCODE` unset on a fresh database and visit `/admin-setup` to claim the initial administrator account. Once claimed, `/admin-setup` locks automatically.
