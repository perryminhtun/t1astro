#!/usr/bin/env bash
# Roll back T1 Astro to a previous release symlink. Astro systemd only.
# Never SSHes. Never touches POS, PM2, nginx POS blocks, firewall, or DNS.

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
RELEASE_ID=""

usage() {
  cat <<'EOF'
Usage: rollback.sh --check|--dry-run
       rollback.sh --apply --i-approve-owner-apply \
           --snapshot-id <id> --snapshot-recorded-at <ISO-8601-UTC> \
           --release-id <id> [--dest-root <dir>] [--on-shared-vps] [--host localhost]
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
    --release-id) RELEASE_ID="${2:?}"; shift 2 ;;
    -h|--help) usage; exit 0 ;;
    *) log_err "Unknown argument: $1"; usage; exit 2 ;;
  esac
done

if [[ "$MODE" == "check" ]]; then
  cat <<'EOF'
=== rollback.sh --check ===
Would point /srv/t1-astro/current at /srv/t1-astro/releases/<id>
Would restart systemd unit t1-astro-api only
Would health-check http://127.0.0.1:4010/healthz
Would NOT restart nginx/postgresql, touch PM2, or restore a droplet snapshot
(Snapshot restore would rewind POS data and is disaster recovery only.)
EOF
  exit 0
fi

refuse_ssh_material
refuse_remote_target "$TARGET_HOST"
require_apply_gate "$APPROVED" "$SNAPSHOT_ID" "$SNAPSHOT_RECORDED_AT"
refuse_live_root_without_on_vps "$DEST_ROOT" "$ON_VPS"

if [[ -z "$RELEASE_ID" ]]; then
  log_err "--release-id is required for --apply"
  exit 1
fi

target="$(dest_path "$DEST_ROOT" "/srv/t1-astro/releases/${RELEASE_ID}")"
current="$(dest_path "$DEST_ROOT" /srv/t1-astro/current)"
assert_allowlisted_write /srv/t1-astro/current
assert_allowlisted_write "/srv/t1-astro/releases/${RELEASE_ID}"

if [[ ! -d "$target" ]]; then
  log_err "Release not found: ${target}"
  exit 1
fi

ln -sfn "$target" "$current"

if [[ "$DEST_ROOT" == "/" ]]; then
  assert_command_safe "systemctl restart t1-astro-api"
  systemctl restart t1-astro-api
  curl -fsS --max-time 10 "http://127.0.0.1:4010/healthz" >/dev/null
else
  log_info "dest-root rollback updated current only."
fi

log_info "Rollback finished for release ${RELEASE_ID}. POS was not touched."
