# T1 Astro VPS deploy runbook (shared droplet `t1-api-sg`)

This runbook prepares a later, owner-operated apply. **This repository checkout does not SSH, does not change Cloudflare DNS, and does not live-apply.** T1 POS must stay completely unaffected. If a step would touch POS, stop.

Related: [pos-isolation.md](pos-isolation.md). Plan sections 5, 14.4, 14.5, decision D48.

## Current public DNS (read-only)

Until the owner creates records:

- `astro.t1system.uk` — NXDOMAIN
- `api-astro.t1system.uk` — NXDOMAIN
- `https://t1system.uk` — existing POS/apex site (leave unchanged)

Zone SSL mode stays **Full**. Do not switch the zone to Full (strict).

## What this repo will manage later

| Item | Value |
|---|---|
| API bind | `127.0.0.1:4010` only |
| Database | `t1_astro` only |
| Nginx available | `/etc/nginx/sites-available/t1-astro.conf` |
| Nginx enabled symlink | `zz-t1-astro.conf` (sorts last; never `default_server`) |
| Server names | `astro.t1system.uk` and `api-astro.t1system.uk` only |
| TLS | Cloudflare Origin CA at `/etc/t1-astro/tls/origin.pem` and `origin.key` |
| Process | systemd `t1-astro-api.service` (never PM2) |

Scripts never install certbot, never read or write `/etc/letsencrypt`, never edit POS nginx, never restart nginx/postgresql, never change ufw/iptables/DO firewall, never reboot.

## Apply gates

`--apply` on `setup-vps.sh`, `deploy.sh`, `rollback.sh`, and `uninstall.sh` is refused unless **both**:

1. `--i-approve-owner-apply`
2. `--snapshot-id <id>` and `--snapshot-recorded-at <ISO-8601 UTC>` from a **fresh** droplet snapshot (recorded within 24 hours)

Even with those flags:

- `--host` other than localhost is refused (scripts never SSH)
- live writes to `/` also require `--on-shared-vps` **on the droplet**
- CI cannot write live system paths

`--check` / `--dry-run` stay local and read-only.

Do not invent database passwords, JWT secrets, Origin CA material, or hosting-share amounts. The owner generates or pastes those on the VPS.

## Later apply order (POS unchanged)

Do these only after the owner has VPS SSH and Cloudflare access, has approved live apply, and T1 POS is confirmed healthy. Quiet window. This PR does not execute any of these steps.

### 0. Fresh snapshot (owner)

Take a new DigitalOcean snapshot of `t1-api-sg`. Record the snapshot id and UTC time. Snapshot restore rewinds POS data too — use it only for disaster recovery, not Astro rollback.

### 1. Read-only preflight (owner SSH)

Record POS baseline (health/latency, `MemAvailable`, load, disk). Confirm port 4010 is free, hostnames `astro` / `api-astro` are unused in nginx, Docker is absent, and unknown-host nginx behaviour (plan 14.5-E0). Read `ufw` / `iptables`; do not change them.

### 2. Cloudflare (owner dashboard — not these scripts)

1. Add proxied A records `astro` and `api-astro` to the droplet. Do not edit existing POS records.
2. Leave zone SSL mode **Full**.
3. Issue an Origin CA certificate for `astro.t1system.uk` and `api-astro.t1system.uk`. Place files on the VPS as `/etc/t1-astro/tls/origin.pem` and `origin.key` (`root:root`, dir `0700`, key `0600`).
4. After origin HTTPS works, optionally add a Configuration Rule matching **only** those two hostnames with SSL Full (strict). If POS breaks, disable the rule.
5. Do not use certbot.

### 3. Secrets on the VPS (owner)

Create `/etc/t1-astro/.env` from `infra/env/.env.example`. Replace every `CHANGE_ME`. Keep `HOST=127.0.0.1`, `PORT=4010`, database name `t1_astro`. Setup will not overwrite an existing `.env`.

### 4. Review, then setup on the droplet

```bash
bash infra/scripts/setup-vps.sh --check
# owner reviews the report
sudo bash infra/scripts/setup-vps.sh --apply \
  --i-approve-owner-apply \
  --snapshot-id '<fresh-snapshot-id>' \
  --snapshot-recorded-at '<UTC-ISO-8601>' \
  --on-shared-vps
```

Setup creates the `t1astro` user and allowlisted dirs, installs the systemd unit / logrotate / sudoers, renders nginx, adds the `zz-t1-astro.conf` symlink, runs `nginx -t`, and **reloads** nginx only if `-t` succeeds. If `-t` fails, the Astro symlink is removed.

### 5. PostgreSQL (owner, shared cluster)

Create roles and database `t1_astro` only. Do not connect to, migrate, dump, or change ACLs on `t1pos_db`. Do not restart Postgres. If `t1astro_app` can CONNECT to `t1pos_db` via PUBLIC, do not REVOKE on the POS database; follow plan 5.5 (`pg_hba` reject lines only with extra approval, reload only).

### 6. POS smoke, then Astro checks

```bash
sudo nginx -t && sudo systemctl reload nginx
curl -sI https://t1system.uk/ | head -1          # POS/apex unchanged
# after DNS exists:
curl -sI https://astro.t1system.uk/ | head -1
curl -s  https://api-astro.t1system.uk/healthz
ss -ltnp | grep 4010                             # 127.0.0.1 only
```

Unknown-host baseline from step 1 must be unchanged.

### 7. Deploy a release

```bash
sudo bash infra/scripts/deploy.sh --apply \
  --i-approve-owner-apply \
  --snapshot-id '<fresh-snapshot-id>' \
  --snapshot-recorded-at '<UTC-ISO-8601>' \
  --on-shared-vps \
  --release-src /path/to/unpacked-release \
  --release-id '<id>'
```

Deploy restarts **only** `t1-astro-api`. Health failure rolls back the Astro `current` symlink.

### 8. Kill switch if POS metrics worsen

```bash
sudo bash infra/scripts/uninstall.sh --apply \
  --i-approve-owner-apply \
  --snapshot-id '<fresh-snapshot-id>' \
  --snapshot-recorded-at '<UTC-ISO-8601>' \
  --on-shared-vps
```

That stops `t1-astro-api`, removes the Astro nginx symlink, `nginx -t`, and reloads. It does not restart nginx, touch PM2, or change DNS.

Release rollback: `infra/scripts/rollback.sh` (Astro symlink + `t1-astro-api` only).

## Local commands (safe now)

```bash
pnpm setup:check
pnpm isolation:check
bash infra/scripts/deploy.sh --check
bash infra/scripts/rollback.sh --check
bash infra/scripts/uninstall.sh --check
```
