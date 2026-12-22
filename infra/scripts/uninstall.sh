#!/usr/bin/env bash
# Astro kill switch / uninstall. Restores POS nginx behaviour by removing only
# the Astro enabled symlink, then nginx -t && reload. Never SSHes.
# Never stops nginx/postgresql, never touches PM2, never drops t1pos_db.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=lib/common.sh
source "${SCRIPT_DIR}/lib/common.sh"

MODE="check"
TARGET_HOST="localhost-check-only"
APPROVED=0
SNAPSHOT_ID=""
SNAPSHOT_RECORDED_AT=""
DEST_ROOT="/"
ON_VPS=0
PURGE=0

usage() {
  cat <<'EOF'
Usage: uninstall.sh --check|--dry-run
       uninstall.sh --apply --i-approve-owner-apply \
           --snapshot-id <id> --snapshot-recorded-at <ISO-8601-UTC> \
           [--purge] [--dest-root <dir>] [--on-shared-vps] [--host localhost]

Default --apply is the kill switch:
  stop t1-astro-api, remove sites-enabled/zz-t1-astro.conf, nginx -t, reload.
--purge also removes Astro allowlisted files. It never drops t1pos_db.
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --check|--dry-run) MODE="check"; shift ;;
    --apply) MODE="apply"; shift ;;
    --i-approve-owner-apply) APPROVED=1; shift ;;
    --snapshot-id) SNAPSHOT_ID="${2:?}"; shift 2 ;;
    --snapshot-recorded-at) SNAPSHOT_RECORDED_AT="${2:?}"; shift 2 ;;
    --dest-root) DEST_ROOT="${2:?}"; shift 2 ;;
    --on-shared-vps) ON_VPS=1; shift ;;
    --host) TARGET_HOST="${2:?}"; shift 2 ;;
    --purge) PURGE=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *) log_err "Unknown argument: $1"; usage; exit 2 ;;
  esac
done

if [[ "$MODE" == "check" ]]; then
  cat <<'EOF'
=== uninstall.sh --check ===
Kill switch (POS returns to prior nginx behaviour):
  systemctl stop t1-astro-api
  rm /etc/nginx/sites-enabled/zz-t1-astro.conf
  nginx -t && systemctl reload nginx
Would NOT:
  restart shared nginx
  touch POS process manager or t1pos-api
  drop or connect to t1pos_db
  change firewall or Cloudflare DNS
--purge would also remove Astro allowlisted files only.
EOF
  exit 0
fi

refuse_ssh_material
refuse_remote_target "$TARGET_HOST"
require_apply_gate "$APPROVED" "$SNAPSHOT_ID" "$SNAPSHOT_RECORDED_AT"
refuse_live_root_without_on_vps "$DEST_ROOT" "$ON_VPS"

assert_allowlisted_write "$ASTRO_NGINX_ENABLED"
assert_allowlisted_write "/etc/nginx/sites-enabled/t1-astro.conf"

enabled_zz="$(dest_path "$DEST_ROOT" "$ASTRO_NGINX_ENABLED")"
enabled_legacy="$(dest_path "$DEST_ROOT" /etc/nginx/sites-enabled/t1-astro.conf)"

if [[ "$DEST_ROOT" == "/" ]]; then
  assert_command_safe "systemctl stop t1-astro-api"
  systemctl stop t1-astro-api || true
fi

rm -f "$enabled_zz" "$enabled_legacy"

if [[ "$DEST_ROOT" == "/" ]]; then
  assert_command_safe "nginx -t"
  if ! nginx -t; then
    log_err "nginx -t failed after removing Astro symlink. POS nginx files were not edited."
    exit 1
  fi
  assert_command_safe "systemctl reload nginx"
  systemctl reload nginx
fi

if [[ "$PURGE" -eq 1 ]]; then
  purge_paths=(
    /etc/nginx/sites-available/t1-astro.conf
    /etc/systemd/system/t1-astro-api.service
    /etc/logrotate.d/t1-astro
    /etc/sudoers.d/t1-astro
    /etc/t1-astro
    /var/log/t1-astro
    /srv/t1-astro
  )
  for p in "${purge_paths[@]}"; do
    assert_allowlisted_write "$p"
    dest="$(dest_path "$DEST_ROOT" "$p")"
    rm -rf "$dest"
  done
  if [[ "$DEST_ROOT" == "/" ]]; then
    systemctl daemon-reload
  fi
  log_warn "Purged Astro files only. Database t1_astro was left in place (owner-operated drop later if needed)."
fi

log_info "Uninstall/kill-switch finished. POS services and DNS were not changed."
