#!/usr/bin/env bash
# Deploy a T1 Astro release onto allowlisted paths only.
# Default is --check. --apply uses the same owner-approval + fresh-snapshot gate.
# Never SSHes. Never touches POS, PM2, firewall, certbot, or DNS.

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
RELEASE_SRC=""
RELEASE_ID=""

usage() {
  cat <<'EOF'
Usage: deploy.sh --check|--dry-run
       deploy.sh --apply --i-approve-owner-apply \
           --snapshot-id <id> --snapshot-recorded-at <ISO-8601-UTC> \
           --release-src <dir> --release-id <id> \
           [--dest-root <dir>] [--on-shared-vps] [--host localhost]

Unpacks a release into /srv/t1-astro/releases/<id>, points current at it,
restarts only t1-astro-api, health-checks 127.0.0.1:4010/healthz, and
auto-rolls back the Astro symlink if the health check fails.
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
    --release-src) RELEASE_SRC="${2:?}"; shift 2 ;;
    --release-id) RELEASE_ID="${2:?}"; shift 2 ;;
    -h|--help) usage; exit 0 ;;
    *) log_err "Unknown argument: $1"; usage; exit 2 ;;
  esac
done

print_plan() {
  cat <<EOF
=== deploy.sh --check ===
Would unpack a release into /srv/t1-astro/releases/<id>
Would point /srv/t1-astro/current at that release
Would run migrations against database t1_astro only (never t1pos_db)
Would restart systemd unit t1-astro-api only
Would health-check http://127.0.0.1:4010/healthz
Would auto-rollback the Astro current symlink on health failure

Would NOT:
- SSH
- touch PM2 / t1pos-api
- restart nginx or postgresql
- change firewall, certbot, or Cloudflare DNS
EOF
}

if [[ "$MODE" == "check" ]]; then
  print_plan
  exit 0
fi

refuse_ssh_material
refuse_remote_target "$TARGET_HOST"
require_apply_gate "$APPROVED" "$SNAPSHOT_ID" "$SNAPSHOT_RECORDED_AT"
refuse_live_root_without_on_vps "$DEST_ROOT" "$ON_VPS"

if [[ -z "$RELEASE_SRC" || -z "$RELEASE_ID" ]]; then
  log_err "--release-src and --release-id are required for --apply"
  exit 1
fi
if [[ ! -d "$RELEASE_SRC" ]]; then
  log_err "Release source is not a directory: ${RELEASE_SRC}"
  exit 1
fi
if [[ "$RELEASE_ID" == *"/"* || "$RELEASE_ID" == *".."* ]]; then
  log_err "Release id must be a single path segment"
  exit 1
fi

releases="$(dest_path "$DEST_ROOT" /srv/t1-astro/releases)"
current="$(dest_path "$DEST_ROOT" /srv/t1-astro/current)"
target="${releases}/${RELEASE_ID}"
assert_allowlisted_write /srv/t1-astro/releases
assert_allowlisted_write /srv/t1-astro/current

mkdir -p "$releases"
prev=""
if [[ -L "$current" || -e "$current" ]]; then
  prev="$(readlink -f "$current" || true)"
fi

rm -rf "$target"
mkdir -p "$target"
cp -a "${RELEASE_SRC}/." "$target/"
ln -sfn "$target" "$current"

if [[ "$DEST_ROOT" == "/" ]]; then
  assert_command_safe "systemctl restart t1-astro-api"
  systemctl restart t1-astro-api
  if ! curl -fsS --max-time 10 "http://127.0.0.1:4010/healthz" >/dev/null; then
    log_err "Astro health check failed; rolling back current symlink only."
    if [[ -n "$prev" ]]; then
      ln -sfn "$prev" "$current"
      systemctl restart t1-astro-api
    fi
    exit 1
  fi
else
  log_info "dest-root deploy wrote ${target} and updated current. No systemd restart on this machine."
fi

log_info "Deploy finished for release ${RELEASE_ID}. POS was not touched."
