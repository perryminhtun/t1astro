# POS Protection Rules (hard)

Source of truth: plan §5 / §14. Astro shares droplet `t1-api-sg` with T1 POS. **If a change conflicts with these rules, change the feature — not the rule.**

## Never do (Astro automation / agents / CI)

1. Touch POS files, users, DB (`t1pos_db`), nginx blocks, PM2, systemd units, cron, or certs.
2. Restart/stop shared services (`nginx`, `postgresql`, `docker`). Nginx: `nginx -t` then **reload only**. Postgres: no restart; reload only with explicit approval.
3. System-wide OS changes: `apt upgrade`, kernel/sysctl, system Node, ufw/iptables/DO firewall writes.
4. Install Docker on the shared VPS.
5. Bind API to anything other than `127.0.0.1:4010` in production (no `0.0.0.0`, no POS ports).
6. Add nginx `default_server`, edit `nginx.conf` / POS server blocks, or use certbot / `/etc/letsencrypt`.
7. Touch root’s PM2 (`t1pos-api`). Astro uses **systemd** only (`t1-astro-*`).
8. Reboot or trigger reboot (`reboot`, `shutdown`, `systemctl reboot`).
9. Configure Cloudflare DNS / SSL / WAF from this repo’s M0 scripts (deferred; owner-operated later).
10. Apply VPS changes without human review: **`--apply` is blocked in M0** and must never be run against the live VPS without an explicit later milestone + approval.

## Allowlisted paths (when apply is eventually enabled)

- `/srv/t1-astro/**`
- `/etc/t1-astro/**` (incl. TLS under `/etc/t1-astro/tls`)
- `/var/log/t1-astro/**`
- `/etc/nginx/sites-available/t1-astro.conf` + sites-enabled symlink `zz-t1-astro.conf`
- `/etc/systemd/system/t1-astro-*`
- `/etc/logrotate.d/t1-astro`
- `/etc/sudoers.d/t1-astro`

## Database isolation (shared Postgres cluster)

| Item | Value |
|---|---|
| Database | `t1_astro` only |
| Roles (later) | `t1astro_app`, `t1astro_migrate` |
| App listen | `127.0.0.1:4010` |
| POS DB | **never** connect, migrate, dump, or revoke ACLs on `t1pos_db` |

No `postgresql.conf` / `ALTER SYSTEM` / extension that needs restart. Backups = `pg_dump -Fc t1_astro` only.

## Scripts in this repo (M0)

| Script | Safe modes |
|---|---|
| `infra/scripts/setup-vps.sh --check` | Read-only / dry-run report |
| `infra/scripts/setup-vps.sh --dry-run` | Same as `--check` |
| `infra/scripts/pos-isolation-checklist.sh` | Local checklist (no remote) |
| `setup-vps.sh --apply` | **Refused in M0** — exits non-zero |

Do **not** point these at the live VPS. Cloudflare and public URLs are deferred.
