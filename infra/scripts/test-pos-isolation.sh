#!/usr/bin/env bash
# Local tests: scripts refuse POS-touching paths/commands and gated apply stays closed.
# Never SSHes. Never writes live system paths.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
# shellcheck source=lib/common.sh
source "${SCRIPT_DIR}/lib/common.sh"

pass=0
fail=0

check() {
  local name="$1"
  local ok="$2"
  if [[ "$ok" == "1" ]]; then
    printf '  [PASS] %s\n' "$name"
    pass=$((pass + 1))
  else
    printf '  [FAIL] %s\n' "$name"
    fail=$((fail + 1))
  fi
}

expect_fail() {
  local name="$1"
  shift
  if "$@" >/tmp/t1astro-test.out 2>/tmp/t1astro-test.err; then
    check "$name" 0
  else
    check "$name" 1
  fi
}

expect_ok() {
  local name="$1"
  shift
  if "$@" >/tmp/t1astro-test.out 2>/tmp/t1astro-test.err; then
    check "$name" 1
  else
    check "$name" 0
    cat /tmp/t1astro-test.err >&2 || true
  fi
}

echo "=== T1 Astro POS isolation script tests ==="

expect_ok "setup-vps --check" bash "${SCRIPT_DIR}/setup-vps.sh" --check
expect_ok "setup-vps --dry-run" bash "${SCRIPT_DIR}/setup-vps.sh" --dry-run
expect_ok "deploy --check" bash "${SCRIPT_DIR}/deploy.sh" --check
expect_ok "rollback --check" bash "${SCRIPT_DIR}/rollback.sh" --check
expect_ok "uninstall --check" bash "${SCRIPT_DIR}/uninstall.sh" --check
expect_ok "render-nginx" bash "${SCRIPT_DIR}/render-nginx.sh"

expect_fail "setup --apply without gates" bash "${SCRIPT_DIR}/setup-vps.sh" --apply
expect_fail "setup --apply with approval only" bash "${SCRIPT_DIR}/setup-vps.sh" --apply --i-approve-owner-apply
expect_fail "setup --apply with snapshot only" bash "${SCRIPT_DIR}/setup-vps.sh" --apply --snapshot-id snap-test --snapshot-recorded-at "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
expect_fail "deploy --apply without gates" bash "${SCRIPT_DIR}/deploy.sh" --apply
expect_fail "rollback --apply without gates" bash "${SCRIPT_DIR}/rollback.sh" --apply
expect_fail "uninstall --apply without gates" bash "${SCRIPT_DIR}/uninstall.sh" --apply

FRESH="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
STALE="2020-01-01T00:00:00Z"

expect_fail "setup --apply stale snapshot" bash "${SCRIPT_DIR}/setup-vps.sh" --apply \
  --i-approve-owner-apply --snapshot-id snap-test --snapshot-recorded-at "$STALE" \
  --dest-root /tmp/t1astro-should-not-write

expect_fail "setup --apply remote host even with gates" bash "${SCRIPT_DIR}/setup-vps.sh" --apply \
  --i-approve-owner-apply --snapshot-id snap-test --snapshot-recorded-at "$FRESH" \
  --host t1-api-sg --dest-root /tmp/t1astro-should-not-write

expect_fail "setup --apply live root without --on-shared-vps" bash "${SCRIPT_DIR}/setup-vps.sh" --apply \
  --i-approve-owner-apply --snapshot-id snap-test --snapshot-recorded-at "$FRESH"

expect_fail "deploy --apply remote host" bash "${SCRIPT_DIR}/deploy.sh" --apply \
  --i-approve-owner-apply --snapshot-id snap-test --snapshot-recorded-at "$FRESH" \
  --host 203.0.113.10 --release-src /tmp --release-id testdest

if is_path_allowlisted /var/www/t1pos; then
  check "POS www path is denied" 0
else
  check "POS www path is denied" 1
fi
if is_path_allowlisted /etc/letsencrypt/live; then
  check "letsencrypt path is denied" 0
else
  check "letsencrypt path is denied" 1
fi
if is_path_allowlisted /root/.pm2; then
  check "root PM2 path is denied" 0
else
  check "root PM2 path is denied" 1
fi
if is_path_allowlisted /etc/nginx/nginx.conf; then
  check "nginx.conf path is denied" 0
else
  check "nginx.conf path is denied" 1
fi
if is_path_allowlisted /srv/t1-astro/releases && ! path_touches_pos /srv/t1-astro/releases; then
  check "Astro releases path is allowed" 1
else
  check "Astro releases path is allowed" 0
fi

if assert_allowlisted_write /var/www/t1pos >/tmp/t1astro-test.out 2>/tmp/t1astro-test.err; then
  check "assert_allowlisted_write refuses POS path" 0
else
  check "assert_allowlisted_write refuses POS path" 1
fi
if assert_command_safe "pm2 restart t1pos-api" >/tmp/t1astro-test.out 2>/tmp/t1astro-test.err; then
  check "assert_command_safe refuses pm2" 0
else
  check "assert_command_safe refuses pm2" 1
fi
if assert_command_safe "systemctl restart nginx" >/tmp/t1astro-test.out 2>/tmp/t1astro-test.err; then
  check "assert_command_safe refuses nginx restart" 0
else
  check "assert_command_safe refuses nginx restart" 1
fi
if assert_command_safe "ufw allow 4010" >/tmp/t1astro-test.out 2>/tmp/t1astro-test.err; then
  check "assert_command_safe refuses ufw" 0
else
  check "assert_command_safe refuses ufw" 1
fi
if assert_command_safe "certbot --nginx" >/tmp/t1astro-test.out 2>/tmp/t1astro-test.err; then
  check "assert_command_safe refuses certbot" 0
else
  check "assert_command_safe refuses certbot" 1
fi
if assert_command_safe "ssh root@example" >/tmp/t1astro-test.out 2>/tmp/t1astro-test.err; then
  check "assert_command_safe refuses ssh" 0
else
  check "assert_command_safe refuses ssh" 1
fi

# Non-comment lines must not invoke POS-touching or host-wide commands.
script_hits=0
while IFS= read -r file; do
  if grep -nE '^[[:space:]]*(sudo[[:space:]]+)?(pm2|certbot|ufw|iptables|nft|reboot|shutdown)([[:space:]]|$)' "$file" >/dev/null; then
    echo "  forbidden invocation in $file" >&2
    grep -nE '^[[:space:]]*(sudo[[:space:]]+)?(pm2|certbot|ufw|iptables|nft|reboot|shutdown)([[:space:]]|$)' "$file" >&2 || true
    script_hits=1
  fi
  if grep -nE '^[[:space:]]*(sudo[[:space:]]+)?systemctl[[:space:]]+(restart|stop)[[:space:]]+(nginx|postgresql|docker)\b' "$file" >/dev/null; then
    echo "  forbidden systemctl in $file" >&2
    script_hits=1
  fi
  if grep -nE '^[[:space:]]*(sudo[[:space:]]+)?(apt-get|apt)[[:space:]]+(upgrade|dist-upgrade)\b' "$file" >/dev/null; then
    echo "  forbidden apt upgrade in $file" >&2
    script_hits=1
  fi
done < <(find "${ROOT}/infra/scripts" -type f -name '*.sh' | sort)

if [[ "$script_hits" -eq 0 ]]; then
  check "infra scripts do not invoke pm2/certbot/ufw/iptables/apt upgrade" 1
else
  check "infra scripts do not invoke pm2/certbot/ufw/iptables/apt upgrade" 0
fi

NGINX_TMP="$(mktemp)"
bash "${SCRIPT_DIR}/render-nginx.sh" > "$NGINX_TMP"
NGINX_ACTIVE="$(grep -vE '^[[:space:]]*#' "$NGINX_TMP" || true)"
nginx_ok=1
grep -q 'default_server' <<<"$NGINX_ACTIVE" && nginx_ok=0
grep -qE 'listen[[:space:]]+\[' <<<"$NGINX_ACTIVE" && nginx_ok=0
grep -q 'letsencrypt' <<<"$NGINX_ACTIVE" && nginx_ok=0
grep -q 'listen 80;' <<<"$NGINX_ACTIVE" || nginx_ok=0
grep -q 'listen 443 ssl http2;' <<<"$NGINX_ACTIVE" || nginx_ok=0
grep -q 'server_name astro.t1system.uk;' <<<"$NGINX_ACTIVE" || nginx_ok=0
grep -q 'server_name api-astro.t1system.uk;' <<<"$NGINX_ACTIVE" || nginx_ok=0
grep -q '127.0.0.1:4010' <<<"$NGINX_ACTIVE" || nginx_ok=0
grep -q '/etc/t1-astro/tls/origin.pem' <<<"$NGINX_ACTIVE" || nginx_ok=0
check "rendered nginx is IPv4 TLS, two Astro names, loopback proxy" "$nginx_ok"
rm -f "$NGINX_TMP"

if T1ASTRO_WEB_SERVER_NAME=t1system.uk bash "${SCRIPT_DIR}/render-nginx.sh" >/tmp/t1astro-test.out 2>/tmp/t1astro-test.err; then
  check "render-nginx refuses POS/apex hostname" 0
else
  check "render-nginx refuses POS/apex hostname" 1
fi

DEST="$(mktemp -d /tmp/t1astro-dest-XXXXXX)"
mkdir -p "$DEST"
if bash "${SCRIPT_DIR}/setup-vps.sh" --apply \
  --i-approve-owner-apply --snapshot-id snap-local-test --snapshot-recorded-at "$FRESH" \
  --dest-root "$DEST" >/tmp/t1astro-test.out 2>/tmp/t1astro-test.err; then
  dest_ok=1
  [[ -f "$DEST/etc/nginx/sites-available/t1-astro.conf" ]] || dest_ok=0
  [[ -L "$DEST/etc/nginx/sites-enabled/zz-t1-astro.conf" ]] || dest_ok=0
  [[ -f "$DEST/etc/systemd/system/t1-astro-api.service" ]] || dest_ok=0
  [[ -d "$DEST/etc/t1-astro/tls" ]] || dest_ok=0
  grep -vE '^[[:space:]]*#' "$DEST/etc/nginx/sites-available/t1-astro.conf" | grep -q 'default_server' && dest_ok=0
  check "gated dest-root setup writes Astro tree only" "$dest_ok"
else
  check "gated dest-root setup writes Astro tree only" 0
  cat /tmp/t1astro-test.err >&2 || true
fi

REL="$(mktemp -d /tmp/t1astro-rel-XXXXXX)"
mkdir -p "$REL/apps/api"
echo 'ok' > "$REL/apps/api/marker"
if bash "${SCRIPT_DIR}/deploy.sh" --apply \
  --i-approve-owner-apply --snapshot-id snap-local-test --snapshot-recorded-at "$FRESH" \
  --dest-root "$DEST" --release-src "$REL" --release-id r1 >/tmp/t1astro-test.out 2>/tmp/t1astro-test.err; then
  deploy_ok=1
  [[ -f "$DEST/srv/t1-astro/releases/r1/apps/api/marker" ]] || deploy_ok=0
  [[ -L "$DEST/srv/t1-astro/current" ]] || deploy_ok=0
  check "gated dest-root deploy unpacks release" "$deploy_ok"
else
  check "gated dest-root deploy unpacks release" 0
  cat /tmp/t1astro-test.err >&2 || true
fi

if bash "${SCRIPT_DIR}/uninstall.sh" --apply \
  --i-approve-owner-apply --snapshot-id snap-local-test --snapshot-recorded-at "$FRESH" \
  --dest-root "$DEST" >/tmp/t1astro-test.out 2>/tmp/t1astro-test.err; then
  if [[ ! -e "$DEST/etc/nginx/sites-enabled/zz-t1-astro.conf" ]]; then
    check "gated dest-root kill switch removes Astro nginx symlink" 1
  else
    check "gated dest-root kill switch removes Astro nginx symlink" 0
  fi
else
  check "gated dest-root kill switch removes Astro nginx symlink" 0
  cat /tmp/t1astro-test.err >&2 || true
fi

rm -rf "$DEST" "$REL"

# Live machine paths must remain absent on this agent/CI host.
if [[ ! -e /etc/t1-astro && ! -e /srv/t1-astro && ! -e /etc/nginx/sites-enabled/zz-t1-astro.conf ]]; then
  check "tests did not create live Astro system paths" 1
else
  check "tests did not create live Astro system paths" 0
fi

echo
printf 'Result: %s passed, %s failed\n' "$pass" "$fail"
if [[ "$fail" -gt 0 ]]; then
  exit 1
fi
exit 0
