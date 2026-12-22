# T1 Astro

Monorepo for the T1 Astro (ဗေဒင်) mobile app and API. Cloudflare DNS, public URLs, and live VPS apply stay owner-operated. Repo scripts prepare a POS-safe deploy path; they do not SSH or change the shared droplet.

## Layout

```
apps/mobile     Expo (expo-router) stub
apps/web        Vite React landing page (Burmese first, English available)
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
- `infra/scripts/setup-vps.sh --check` / `--dry-run` print a local report
- `--apply` is refused unless `--i-approve-owner-apply` **and** a fresh recorded snapshot are present; scripts never SSH
- Do **not** configure Cloudflare or apply anything on the live VPS from CI or this checkout
- Later apply order: [docs/vps-deploy-runbook.md](docs/vps-deploy-runbook.md)

```bash
pnpm setup:check          # dry-run report
pnpm isolation:check      # local isolation checklist + refusal tests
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

### Web landing

```bash
pnpm dev:web
# http://127.0.0.1:5173

pnpm --filter @t1astro/web build
# static files: apps/web/dist
```

The public site is a landing page only. It does not include a user calculator or a web login. Users should use the T1 Astro mobile app. Support: `support@t1system.uk`.

### Mobile (role-based navigation)

```bash
pnpm --filter @t1astro/mobile start
```

Android package `uk.t1system.t1astro`, starting version `1.0.0` (`versionCode` 1). Play Store upload-key setup lives outside the repo; see [docs/android-play-release.md](docs/android-play-release.md).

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
- Cloudflare DNS / Origin CA / live VPS apply (owner-operated; see runbook)
- Business amounts (capital, hosting share, etc.) — do not invent; leave stubs null until decided values are wired in later milestones
