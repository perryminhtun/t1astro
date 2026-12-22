#!/usr/bin/env bash
# Local POS isolation checklist — no SSH, no VPS changes.
# Run: pnpm isolation:check   or   bash infra/scripts/pos-isolation-checklist.sh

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

echo "=== T1 Astro POS isolation checklist (local repo) ==="
echo "Root: ${ROOT}"
echo

# Docs present
if [[ -f "${ROOT}/docs/pos-isolation.md" ]]; then
  check "docs/pos-isolation.md exists" 1
else
  check "docs/pos-isolation.md exists" 0
fi

if [[ -f "${ROOT}/docs/vps-deploy-runbook.md" ]]; then
  check "docs/vps-deploy-runbook.md exists" 1
else
  check "docs/vps-deploy-runbook.md exists" 0
fi

# Env example uses loopback + t1_astro
ENV_EXAMPLE="${ROOT}/infra/env/.env.example"
# Ignore comments when scanning for forbidden POS DB name / secret-looking values.
if [[ -f "$ENV_EXAMPLE" ]] \
  && grep -q 'HOST=127.0.0.1' "$ENV_EXAMPLE" \
  && grep -q 'PORT=4010' "$ENV_EXAMPLE" \
  && grep -qE '^DATABASE_URL=.*t1_astro' "$ENV_EXAMPLE" \
  && ! grep -vE '^\s*#' "$ENV_EXAMPLE" | grep -qiE 't1pos_db|password123|sk_live|AIza'
then
  check "infra/env/.env.example uses 127.0.0.1:4010 + t1_astro, no obvious secrets" 1
else
  check "infra/env/.env.example uses 127.0.0.1:4010 + t1_astro, no obvious secrets" 0
fi

# setup-vps refuse apply without gates
if bash "${SCRIPT_DIR}/setup-vps.sh" --apply >/tmp/t1astro-setup-apply.out 2>/tmp/t1astro-setup-apply.err; then
  check "setup-vps.sh --apply is refused (non-zero)" 0
else
  check "setup-vps.sh --apply is refused (non-zero)" 1
fi

# setup-vps check succeeds
if bash "${SCRIPT_DIR}/setup-vps.sh" --check >/tmp/t1astro-setup-check.out 2>/tmp/t1astro-setup-check.err; then
  check "setup-vps.sh --check exits 0" 1
else
  check "setup-vps.sh --check exits 0" 0
fi

# nginx template isolation
NGINX_TEMPLATE="${ROOT}/infra/nginx/t1-astro.conf.template"
NGINX_ACTIVE="$(grep -vE '^[[:space:]]*#' "$NGINX_TEMPLATE" || true)"
if [[ -f "$NGINX_TEMPLATE" ]] \
  && ! grep -q 'default_server' <<<"$NGINX_ACTIVE" \
  && ! grep -qE 'listen[[:space:]]+\[' <<<"$NGINX_ACTIVE" \
  && ! grep -q 'letsencrypt' <<<"$NGINX_ACTIVE" \
  && grep -q 'listen 80;' <<<"$NGINX_ACTIVE" \
  && grep -q 'listen 443 ssl http2;' <<<"$NGINX_ACTIVE" \
  && grep -q '/etc/t1-astro/tls/origin.pem' <<<"$NGINX_ACTIVE" \
  && grep -q '127.0.0.1:4010' <<<"$NGINX_ACTIVE"
then
  check "nginx template is IPv4 TLS, no default_server, loopback proxy" 1
else
  check "nginx template is IPv4 TLS, no default_server, loopback proxy" 0
fi

# systemd unit isolation
UNIT="${ROOT}/infra/systemd/t1-astro-api.service"
if [[ -f "$UNIT" ]] \
  && grep -q 'User=t1astro' "$UNIT" \
  && grep -q 'MemoryMax=400M' "$UNIT" \
  && ! grep -qi 'pm2' "$UNIT"
then
  check "systemd unit is t1astro with MemoryMax and no PM2" 1
else
  check "systemd unit is t1astro with MemoryMax and no PM2" 0
fi

# No hardcoded droplet IP in tracked env/scripts (portability)
if ! grep -RIn --exclude-dir=node_modules --exclude='*.md' '167\.172\.93\.146' \
  "${ROOT}/apps" "${ROOT}/packages" "${ROOT}/infra" "${ROOT}/.github" 2>/dev/null
then
  check "no hardcoded VPS IP in apps/packages/infra/ci" 1
else
  check "no hardcoded VPS IP in apps/packages/infra/ci" 0
fi

# API stub mentions loopback guard
if grep -q '127.0.0.1' "${ROOT}/apps/api/src/index.ts"; then
  check "API stub documents/enforces loopback bind" 1
else
  check "API stub documents/enforces loopback bind" 0
fi

echo
echo "--- script refusal tests ---"
if bash "${SCRIPT_DIR}/test-pos-isolation.sh"; then
  check "test-pos-isolation.sh" 1
else
  check "test-pos-isolation.sh" 0
fi

echo
printf 'Result: %s passed, %s failed\n' "$pass" "$fail"
if [[ "$fail" -gt 0 ]]; then
  exit 1
fi
exit 0
