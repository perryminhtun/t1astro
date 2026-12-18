#!/usr/bin/env bash
# Shared helpers for Astro infra scripts (POS-safe).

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

log_info() { printf '[info] %s\n' "$*"; }
log_warn() { printf '[warn] %s\n' "$*" >&2; }
log_err() { printf '[error] %s\n' "$*" >&2; }
