#!/usr/bin/env bash
# Shared helpers for Astro infra scripts (POS-safe).
# Scripts never SSH, never write POS paths, never restart shared services.

set -euo pipefail

ALLOWLIST_PATH_PREFIXES=(
  "/srv/t1-astro"
  "/etc/t1-astro"
  "/var/log/t1-astro"
  "/etc/nginx/sites-available/t1-astro.conf"
  "/etc/nginx/sites-enabled/zz-t1-astro.conf"
  "/etc/nginx/sites-enabled/t1-astro.conf"
  "/etc/systemd/system/t1-astro-"
  "/etc/logrotate.d/t1-astro"
  "/etc/sudoers.d/t1-astro"
)

FORBIDDEN_COMMAND_PATTERNS=(
  "pm2 "
  "systemctl restart nginx"
  "systemctl restart postgresql"
  "systemctl restart docker"
  "systemctl stop nginx"
  "systemctl stop postgresql"
  "systemctl reboot"
  "apt upgrade"
  "apt-get upgrade"
  "do-release-upgrade"
  "ufw "
  "iptables "
  "nft "
  "certbot"
  "reboot"
  "shutdown"
)

FORBIDDEN_PATH_SUBSTRINGS=(
  "/var/www/t1pos"
  "/etc/letsencrypt"
  "/root/.pm2"
  "t1pos_db"
  "/etc/nginx/nginx.conf"
  "/etc/postgresql"
)

ASTRO_WEB_SERVER_NAME="astro.t1system.uk"
ASTRO_API_SERVER_NAME="api-astro.t1system.uk"
ASTRO_API_BIND="127.0.0.1:4010"
ASTRO_NGINX_AVAILABLE="/etc/nginx/sites-available/t1-astro.conf"
ASTRO_NGINX_ENABLED="/etc/nginx/sites-enabled/zz-t1-astro.conf"
ASTRO_TLS_CERT="/etc/t1-astro/tls/origin.pem"
ASTRO_TLS_KEY="/etc/t1-astro/tls/origin.key"
ASTRO_WEB_ROOT="/srv/t1-astro/web"
SNAPSHOT_MAX_AGE_SEC=86400

is_path_allowlisted() {
  local path="$1"
  local p
  for p in "${ALLOWLIST_PATH_PREFIXES[@]}"; do
    if [[ "$path" == "$p"* ]]; then
      return 0
    fi
  done
  return 1
}

path_touches_pos() {
  local path="$1"
  local s
  for s in "${FORBIDDEN_PATH_SUBSTRINGS[@]}"; do
    if [[ "$path" == *"$s"* ]]; then
      return 0
    fi
  done
  return 1
}

assert_allowlisted_write() {
  local path="$1"
  if path_touches_pos "$path"; then
    log_err "Refusing POS-touching path: ${path}"
    return 1
  fi
  if ! is_path_allowlisted "$path"; then
    log_err "Refusing write outside Astro allowlist: ${path}"
    return 1
  fi
  return 0
}

text_has_forbidden_command() {
  local text="$1"
  local p
  for p in "${FORBIDDEN_COMMAND_PATTERNS[@]}"; do
    if [[ "$text" == *"$p"* ]]; then
      return 0
    fi
  done
  return 1
}

assert_command_safe() {
  local cmd="$1"
  if text_has_forbidden_command "$cmd"; then
    log_err "Refusing POS-touching or host-wide command: ${cmd}"
    return 1
  fi
  case "$cmd" in
    *ssh\ *|*scp\ *|*rsync\ *)
      log_err "Refusing remote shell/copy from this repo: ${cmd}"
      return 1
      ;;
  esac
  return 0
}

is_local_target() {
  local host="${1:-}"
  case "$host" in
    ""|localhost|localhost-check-only|127.0.0.1|::1)
      return 0
      ;;
  esac
  return 1
}

refuse_remote_target() {
  local host="${1:-}"
  if is_local_target "$host"; then
    return 0
  fi
  log_err "This checkout never SSHes or applies to a remote host (got --host ${host})."
  log_err "A later owner-operated apply runs on the VPS itself after approval + fresh snapshot."
  return 1
}

refuse_ssh_material() {
  if [[ -n "${T1ASTRO_SSH_HOST:-}" || -n "${T1ASTRO_SSH_KEY:-}" ]]; then
    log_err "SSH target/key env is set. This repo's scripts never SSH."
    return 1
  fi
  return 0
}

parse_iso8601_epoch() {
  local ts="$1"
  date -u -d "$ts" +%s 2>/dev/null
}

snapshot_is_fresh() {
  local recorded_at="$1"
  local epoch now age
  epoch="$(parse_iso8601_epoch "$recorded_at")" || return 1
  now="$(date -u +%s)"
  if [[ "$epoch" -gt $((now + 300)) ]]; then
    return 1
  fi
  age=$((now - epoch))
  if [[ "$age" -lt 0 || "$age" -gt "$SNAPSHOT_MAX_AGE_SEC" ]]; then
    return 1
  fi
  return 0
}

# Apply gate: explicit owner approval AND a recorded fresh snapshot.
# Even when the gate passes, callers must still refuse remote hosts.
require_apply_gate() {
  local approved="$1"
  local snapshot_id="$2"
  local snapshot_recorded_at="$3"

  if [[ "$approved" != "1" ]]; then
    log_err "--apply refused: missing explicit approval flag --i-approve-owner-apply."
    log_err "Live VPS apply stays blocked until the owner approves and a fresh snapshot is recorded."
    return 1
  fi
  if [[ -z "$snapshot_id" || "$snapshot_id" == "CHANGE_ME" ]]; then
    log_err "--apply refused: missing recorded fresh snapshot id (--snapshot-id)."
    return 1
  fi
  if [[ -z "$snapshot_recorded_at" ]]; then
    log_err "--apply refused: missing snapshot record time (--snapshot-recorded-at ISO-8601 UTC)."
    return 1
  fi
  if ! snapshot_is_fresh "$snapshot_recorded_at"; then
    log_err "--apply refused: snapshot record is missing, unreadable, or older than 24h."
    log_err "Take a fresh droplet snapshot, record --snapshot-id and --snapshot-recorded-at, then retry."
    return 1
  fi
  return 0
}

refuse_live_root_without_on_vps() {
  local dest_root="$1"
  local on_vps="$2"
  if [[ "$dest_root" != "/" ]]; then
    return 0
  fi
  if [[ "${CI:-}" == "true" || "${GITHUB_ACTIONS:-}" == "true" ]]; then
    log_err "--apply refused: CI must never write live system paths."
    return 1
  fi
  if [[ "$on_vps" != "1" ]]; then
    log_err "--apply refused: live system paths require --on-shared-vps (owner-operated on the droplet)."
    log_err "This PR does not run apply against any remote host or this agent's machine root."
    return 1
  fi
  return 0
}

dest_path() {
  local dest_root="$1"
  local abs="$2"
  if [[ "$dest_root" == "/" ]]; then
    printf '%s\n' "$abs"
  else
    printf '%s%s\n' "${dest_root%/}" "$abs"
  fi
}

log_info() { printf '[info] %s\n' "$*"; }
log_warn() { printf '[warn] %s\n' "$*" >&2; }
log_err() { printf '[error] %s\n' "$*" >&2; }
