# T1 Astro

Monorepo for the T1 Astro (ဗေဒင်) mobile app and API. **M0** = scaffold + POS isolation scripts only. Cloudflare DNS, public URLs, and live VPS apply are deferred.

## Layout

```
apps/mobile     Expo (expo-router) stub
apps/web        Vite React SPA stub (landing + admin later)
apps/api        Fastify + TypeScript stub (loopback :4010)
packages/*      shared, i18n, db, astro-engine, astro-rules, astro-content, finance-config, config
infra/          env example, nginx/systemd templates, POS-safe scripts
docs/           POS isolation hard rules
```

## Auth & onboarding (decided for later milestones)

Recorded here and in schema comments — **not implemented in M0**.

| Topic | Decision |
|---|---|
| Auth | **Google Sign-In + Phone OTP only** (no Email OTP / Apple in Phase 1 surface) |
| Onboarding step 1 | **Required:** display name + DOB `DD/MM/YYYY` (Google name may autofill) |
| Onboarding step 2 | **Optional / skippable:** birth time + birth city |
| Phase 1 math | **DOB-only** (weekday, Western completed years, lucky). Birth time/city unused until later |

## POS-safe constraints

T1 Astro may share a droplet with T1 POS. Hard rules: [docs/pos-isolation.md](docs/pos-isolation.md).

- API bind: `127.0.0.1:4010` (never POS ports / never `0.0.0.0` in production)
- Database: `t1_astro` only (never `t1pos_db`)
- Do **not** touch POS PM2, POS nginx, POS DB, firewall, certbot, or reboot
- `infra/scripts/setup-vps.sh` supports **`--check` / `--dry-run` only** in M0; **`--apply` is refused**
- Do **not** configure Cloudflare or apply anything on the live VPS from this milestone

```bash
pnpm setup:check          # dry-run report
pnpm isolation:check      # local isolation checklist
```

## Prerequisites

- Node.js 22+
- [pnpm](https://pnpm.io) 10+ (`corepack enable`)

## Local development

```bash
pnpm install
pnpm typecheck
pnpm build
```

### API

```bash
cp infra/env/.env.example apps/api/.env
# edit DATABASE_URL if you have local Postgres; healthz works without DB in M0
pnpm dev:api
# GET http://127.0.0.1:4010/healthz
```

### Web stub

```bash
pnpm dev:web
# http://127.0.0.1:5173
```

### Mobile (role-based navigation)

```bash
pnpm --filter @t1astro/mobile start
```

- Auth stubs: **Google** + **Phone OTP** only (no production role picker).
- After login, root redirects into a **role stack** from server-verified `roles[]` /
  `primaryRole`. Multi-role primary pick = **admin > investor > astrologer > user**
  (`packages/shared` `resolvePrimaryRole`).
- **User first screen** = Phase 1 **Quick Calculator & Reading** (name + DOB inline,
  optional birth time/city collapsed) — not a placeholder menu hub (D52).
- `__DEV__` login fixtures simulate auth responses for each role (including
  astrologer_status + Investor **70/30** screens). Logout returns to Login.
- Astrologer routing: `approved` → dashboard, `pending` → pending, `rejected`/`none` → apply.

## Env

Canonical example: [infra/env/.env.example](infra/env/.env.example)

- `HOST=127.0.0.1` / `PORT=4010`
- `DATABASE_URL=.../t1_astro`
- Placeholder secrets only — never commit real keys

## What is intentionally out of M0

- Full auth / onboarding UI
- Reading engine, AI cache, ledger
- Cloudflare DNS / Origin CA / live VPS `--apply`
- Business amounts (capital, hosting share, etc.) — do not invent; leave stubs null until decided values are wired in later milestones
