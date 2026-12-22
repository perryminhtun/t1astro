#!/usr/bin/env bash
# Idempotent VPS setup for T1 Astro on the shared POS droplet.
# --check / --dry-run: local report only.
# --apply: refused unless --i-approve-owner-apply AND a recorded fresh snapshot.
# Even then this script never SSHes and never writes live / unless --on-shared-vps
# is passed on the droplet itself. This PR does not run that path.
#
# Never touches POS (PM2, POS nginx, t1pos_db). Never reboots. Never opens firewall.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
# shellcheck source=lib/common.sh
source "${SCRIPT_DIR}/lib/common.sh"

MODE=""
TARGET_HOST="${T1ASTRO_SETUP_HOST:-localhost-check-only}"
APPROVED=0
SNAPSHOT_ID=""
SNAPSHOT_RECORDED_AT=""
DEST_ROOT="/"
ON_VPS=0

usage() {
  cat <<'EOF'
Usage: setup-vps.sh --check|--dry-run [--host <label>]
       setup-vps.sh --apply --i-approve-owner-apply \
           --snapshot-id <id> --snapshot-recorded-at <ISO-8601-UTC> \
           [--dest-root <dir>] [--on-shared-vps] [--host localhost]

Environment:
  T1ASTRO_SETUP_HOST  Optional label for the check report (default: localhost-check-only)

Gates:
  --apply without approval + fresh snapshot is refused.
  Remote --host is always refused (scripts never SSH).
  Live writes to / require --on-shared-vps on the droplet. CI cannot do that.

This script never configures Cloudflare DNS/SSL and never generates Origin CA certs.
Owner places certs at /etc/t1-astro/tls/origin.pem and origin.key.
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
    --i-approve-owner-apply)
      APPROVED=1
      shift
      ;;
    --snapshot-id)
      SNAPSHOT_ID="${2:?--snapshot-id requires a value}"
      shift 2
      ;;
    --snapshot-recorded-at)
      SNAPSHOT_RECORDED_AT="${2:?--snapshot-recorded-at requires a value}"
      shift 2
      ;;
    --dest-root)
      DEST_ROOT="${2:?--dest-root requires a value}"
      shift 2
      ;;
    --on-shared-vps)
      ON_VPS=1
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

print_plan() {
  log_info "setup-vps.sh --check (dry-run) for target label: ${TARGET_HOST}"
  log_info "No remote commands will be executed. No live files will be written."

  cat <<EOF

=== Planned Astro-only resources (later --apply on the droplet) ===
Linux user:     t1astro (system, nologin)
Dirs:           /srv/t1-astro/{releases,current,shared,web,runtime}
Env file:       /etc/t1-astro/.env (create if missing; never overwrite secrets)
API bind:       127.0.0.1:4010
DB:             t1_astro (roles t1astro_app / t1astro_migrate) — never t1pos_db
Nginx:          /etc/nginx/sites-available/t1-astro.conf
                symlink sites-enabled/zz-t1-astro.conf (explicit server_name only)
systemd:        t1-astro-api.service
TLS:            /etc/t1-astro/tls/origin.pem + origin.key (owner-placed Origin CA)
Logs:           /var/log/t1-astro/
Sudoers:        /etc/sudoers.d/t1-astro (systemctl restart/status t1-astro-api only)

=== Explicitly NOT done by this script ===
- SSH to any host
- apt upgrade / dist-upgrade / reboot
- Docker install
- ufw / iptables / DO Cloud Firewall
- certbot / /etc/letsencrypt
- root PM2 / t1pos-api
- POS nginx server blocks / nginx.conf
- postgresql.conf / ALTER SYSTEM / POS DB ACL edits
- Cloudflare DNS, zone SSL mode, or Origin CA issuance
- Inventing DB passwords, JWT secrets, or hosting-share amounts

=== Allowlist prefixes ===
EOF

  local p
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
  local sample
  for sample in \
    "/srv/t1-astro/releases" \
    "/etc/t1-astro/.env" \
    "/etc/t1-astro/tls/origin.pem" \
    "/etc/nginx/sites-enabled/zz-t1-astro.conf" \
    "/var/www/t1pos" \
    "/etc/nginx/nginx.conf" \
    "/root/.pm2" \
    "/etc/letsencrypt/live"
  do
    if is_path_allowlisted "$sample" && ! path_touches_pos "$sample"; then
      printf '  ALLOW  %s\n' "$sample"
    else
      printf '  DENY   %s\n' "$sample"
    fi
  done

  echo
  log_info "Rendered nginx preview (stdout only):"
  bash "${SCRIPT_DIR}/render-nginx.sh"
  echo
  log_info "Check complete. Review docs/pos-isolation.md and docs/vps-deploy-runbook.md before any future apply."
}

write_if_allowed() {
  local dest="$1"
  local src="$2"
  local logical="$3"
  assert_allowlisted_write "$logical"
  mkdir -p "$(dirname "$dest")"
  cp "$src" "$dest"
}

apply_local() {
  refuse_ssh_material
  refuse_remote_target "$TARGET_HOST"
  require_apply_gate "$APPROVED" "$SNAPSHOT_ID" "$SNAPSHOT_RECORDED_AT"
  refuse_live_root_without_on_vps "$DEST_ROOT" "$ON_VPS"

  if [[ "$DEST_ROOT" != "/" && ! -d "$DEST_ROOT" ]]; then
    log_err "--dest-root does not exist: ${DEST_ROOT}"
    exit 1
  fi

  log_info "Apply gate passed. snapshot-id=${SNAPSHOT_ID} dest-root=${DEST_ROOT}"
  log_info "Managing Astro allowlisted paths only. POS remains untouched."

  local user_needed=0
  if [[ "$DEST_ROOT" == "/" ]]; then
    user_needed=1
  fi

  local d
  for d in \
    /srv/t1-astro/releases \
    /srv/t1-astro/shared \
    /srv/t1-astro/web \
    /srv/t1-astro/runtime \
    /etc/t1-astro/tls \
    /var/log/t1-astro
  do
    assert_allowlisted_write "$d"
    mkdir -p "$(dest_path "$DEST_ROOT" "$d")"
  done

  if [[ "$user_needed" -eq 1 ]]; then
    if ! id t1astro >/dev/null 2>&1; then
      assert_command_safe "useradd --system --home /srv/t1-astro --shell /usr/sbin/nologin t1astro"
      useradd --system --home /srv/t1-astro --shell /usr/sbin/nologin t1astro
    fi
    chown -R t1astro:t1astro "$(dest_path "$DEST_ROOT" /srv/t1-astro)" "$(dest_path "$DEST_ROOT" /var/log/t1-astro)"
    chmod 0750 "$(dest_path "$DEST_ROOT" /etc/t1-astro)"
    chmod 0700 "$(dest_path "$DEST_ROOT" /etc/t1-astro/tls)"
  fi

  local env_dest
  env_dest="$(dest_path "$DEST_ROOT" /etc/t1-astro/.env)"
  assert_allowlisted_write /etc/t1-astro/.env
  if [[ ! -f "$env_dest" ]]; then
    cp "${ROOT}/infra/env/.env.example" "$env_dest"
    chmod 0640 "$env_dest"
    log_warn "Wrote .env skeleton from example. Replace CHANGE_ME values on the VPS; do not commit secrets."
  else
    log_info "Keeping existing /etc/t1-astro/.env (never overwrite secrets)."
  fi

  local unit_dest logrotate_dest sudoers_dest nginx_dest
  unit_dest="$(dest_path "$DEST_ROOT" /etc/systemd/system/t1-astro-api.service)"
  logrotate_dest="$(dest_path "$DEST_ROOT" /etc/logrotate.d/t1-astro)"
  sudoers_dest="$(dest_path "$DEST_ROOT" /etc/sudoers.d/t1-astro)"
  nginx_dest="$(dest_path "$DEST_ROOT" "$ASTRO_NGINX_AVAILABLE")"

  write_if_allowed "$unit_dest" "${ROOT}/infra/systemd/t1-astro-api.service" /etc/systemd/system/t1-astro-api.service
  write_if_allowed "$logrotate_dest" "${ROOT}/infra/logrotate/t1-astro" /etc/logrotate.d/t1-astro
  write_if_allowed "$sudoers_dest" "${ROOT}/infra/sudoers/t1-astro" /etc/sudoers.d/t1-astro
  chmod 0440 "$sudoers_dest"

  assert_allowlisted_write "$ASTRO_NGINX_AVAILABLE"
  mkdir -p "$(dirname "$nginx_dest")"
  local rendered_tmp
  rendered_tmp="$(mktemp)"
  bash "${SCRIPT_DIR}/render-nginx.sh" > "$rendered_tmp"
  if [[ -f "$nginx_dest" ]] && ! cmp -s "$rendered_tmp" "$nginx_dest"; then
    log_err "Existing ${ASTRO_NGINX_AVAILABLE} differs from the rendered template."
    log_err "Refusing to overwrite. Diff:"
    diff -u "$nginx_dest" "$rendered_tmp" || true
    rm -f "$rendered_tmp"
    exit 1
  fi
  mv "$rendered_tmp" "$nginx_dest"

  local enabled_dest
  enabled_dest="$(dest_path "$DEST_ROOT" "$ASTRO_NGINX_ENABLED")"
  assert_allowlisted_write "$ASTRO_NGINX_ENABLED"
  mkdir -p "$(dirname "$enabled_dest")"
  if [[ ! -e "$enabled_dest" ]]; then
    ln -s "$ASTRO_NGINX_AVAILABLE" "$enabled_dest"
  fi

  local cert_path key_path
  cert_path="$(dest_path "$DEST_ROOT" "$ASTRO_TLS_CERT")"
  key_path="$(dest_path "$DEST_ROOT" "$ASTRO_TLS_KEY")"
  if [[ ! -f "$cert_path" || ! -f "$key_path" ]]; then
    log_warn "Origin CA files are not present yet at ${ASTRO_TLS_CERT} / ${ASTRO_TLS_KEY}."
    log_warn "Owner must place them. This script never runs certbot and never writes /etc/letsencrypt."
    if [[ "$DEST_ROOT" == "/" ]]; then
      log_err "Refusing nginx reload until Origin CA files exist."
      rm -f "$enabled_dest"
      exit 1
    fi
  else
    if [[ "$DEST_ROOT" == "/" ]]; then
      local key_mode
      key_mode="$(stat -c '%a' "$key_path")"
      if [[ "$key_mode" != "600" ]]; then
        log_err "TLS key must be mode 0600 (got ${key_mode})."
        exit 1
      fi
    fi
  fi

  if [[ "$DEST_ROOT" == "/" ]]; then
    if command -v visudo >/dev/null 2>&1; then
      visudo -cf /etc/sudoers.d/t1-astro
    fi
    assert_command_safe "systemctl daemon-reload"
    systemctl daemon-reload
    assert_command_safe "nginx -t"
    if ! nginx -t; then
      log_err "nginx -t failed; removing Astro symlink and leaving POS config unchanged."
      rm -f "$ASTRO_NGINX_ENABLED"
      exit 1
    fi
    assert_command_safe "systemctl reload nginx"
    systemctl reload nginx
    log_info "nginx reloaded after successful nginx -t. Shared nginx was not restarted."
  else
    log_info "dest-root apply wrote a local tree only. nginx/systemd on this machine were not touched."
  fi

  log_info "Setup apply finished for Astro paths. POS files, PM2, firewall, and DNS were not changed."
}

if [[ "$MODE" == "check" ]]; then
  print_plan
  exit 0
fi

if [[ "$MODE" == "apply" ]]; then
  apply_local
  exit 0
fi

usage
exit 2
