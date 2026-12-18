#!/usr/bin/env bash
# Idempotent VPS setup scaffold for T1 Astro.
# M0: --check / --dry-run only. --apply is refused (live VPS / Cloudflare deferred).
#
# Never touches POS (PM2, POS nginx, t1pos_db). Never reboots. Never opens firewall.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=lib/common.sh
source "${SCRIPT_DIR}/lib/common.sh"

MODE=""
TARGET_HOST="${T1ASTRO_SETUP_HOST:-localhost-check-only}"

usage() {
  cat <<'EOF'
Usage: setup-vps.sh --check|--dry-run [--host <label>]
       setup-vps.sh --apply   # REFUSED in M0 — do not use on live VPS

Environment:
  T1ASTRO_SETUP_HOST  Optional label for the check report (default: localhost-check-only)

This script never SSHes to a remote host in M0. It prints what a future apply
would manage on allowlisted paths only.
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --check|--dry-run)
      MODE="check"
      shift
      ;;
    --apply)
      MODE="apply"
      shift
      ;;
    --host)
      TARGET_HOST="${2:?--host requires a value}"
      shift 2
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      log_err "Unknown argument: $1"
      usage
      exit 2
      ;;
  esac
done

if [[ -z "$MODE" ]]; then
  usage
  exit 2
fi

if [[ "$MODE" == "apply" ]]; then
  log_err "M0 hard stop: --apply is disabled."
  log_err "Do not run apply against the live VPS. Cloudflare/DNS and VPS apply are deferred."
  log_err "Re-enable apply only in the infra milestone with explicit human approval + fresh snapshot."
  exit 1
fi

# --- check / dry-run (local report only) ---
log_info "setup-vps.sh --check (dry-run) for target label: ${TARGET_HOST}"
log_info "No remote commands will be executed. No files will be written outside this report."

cat <<EOF

=== Planned Astro-only resources (would manage later under --apply) ===
Linux user:     t1astro (system, nologin)
Dirs:           /srv/t1-astro/{releases,current,shared,web,runtime}
Env file:       /etc/t1-astro/.env (create if missing; never overwrite secrets)
API bind:       127.0.0.1:4010
DB:             t1_astro (roles t1astro_app / t1astro_migrate) — never t1pos_db
Nginx:          /etc/nginx/sites-available/t1-astro.conf
                symlink sites-enabled/zz-t1-astro.conf (explicit server_name only)
systemd:        t1-astro-api.service (+ prewarm/backup timers later)
TLS (later):    /etc/t1-astro/tls/ (Origin CA; certbot forbidden)
Logs:           /var/log/t1-astro/

=== Explicitly NOT done by this script ===
- apt upgrade / dist-upgrade / reboot
- Docker install
- ufw / iptables / DO Cloud Firewall
- certbot / /etc/letsencrypt
- root PM2 / t1pos-api
- POS nginx server blocks / nginx.conf
- postgresql.conf / ALTER SYSTEM / POS DB ACL edits
- Cloudflare DNS or public URL configuration

=== Allowlist prefixes ===
EOF

for p in "${ALLOWLIST_PATH_PREFIXES[@]}"; do
  printf '  - %s\n' "$p"
done

echo
log_info "Forbidden automation patterns (must never appear in apply):"
for p in "${FORBIDDEN_COMMAND_PATTERNS[@]}"; do
  printf '  - %s\n' "$p"
done

echo
log_info "Local path allowlist self-test:"
for sample in \
  "/srv/t1-astro/releases" \
  "/etc/t1-astro/.env" \
  "/var/www/t1pos" \
  "/etc/nginx/nginx.conf" \
  "/root/.pm2"
do
  if is_path_allowlisted "$sample"; then
    printf '  ALLOW  %s\n' "$sample"
  else
    printf '  DENY   %s\n' "$sample"
  fi
done

echo
log_info "Check complete. Review docs/pos-isolation.md before any future apply."
exit 0
