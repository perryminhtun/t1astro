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

# setup-vps refuse apply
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
printf 'Result: %s passed, %s failed\n' "$pass" "$fail"
if [[ "$fail" -gt 0 ]]; then
  exit 1
fi
exit 0
