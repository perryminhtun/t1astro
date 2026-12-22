# M0 scope

Delivered in this milestone:

1. pnpm monorepo layout (`apps/*`, `packages/*`, `infra/*`)
2. POS isolation documentation + check/dry-run scripts (`--apply` refused unless owner approval + fresh snapshot; scripts never SSH)
3. `infra/env/.env.example` (`127.0.0.1:4010`, DB `t1_astro`, no real secrets)
4. README with local run + POS constraints + auth/onboarding decisions
5. Stubs only for auth/onboarding/schema readiness comments

Deferred (explicit):

- Cloudflare DNS / public URLs
- Any live VPS apply from CI/agents (PM2, POS nginx, POS DB, firewall, reboot). Later owner apply: `docs/vps-deploy-runbook.md`
- Full auth UI, reading engine, finance ledger amounts
