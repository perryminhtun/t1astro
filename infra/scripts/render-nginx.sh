#!/usr/bin/env bash
# Render the Astro nginx template to stdout. Never writes live nginx by itself.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
# shellcheck source=lib/common.sh
source "${SCRIPT_DIR}/lib/common.sh"

TEMPLATE="${ROOT}/infra/nginx/t1-astro.conf.template"
export T1ASTRO_WEB_SERVER_NAME="${T1ASTRO_WEB_SERVER_NAME:-$ASTRO_WEB_SERVER_NAME}"
export T1ASTRO_API_SERVER_NAME="${T1ASTRO_API_SERVER_NAME:-$ASTRO_API_SERVER_NAME}"
export T1ASTRO_WEB_ROOT="${T1ASTRO_WEB_ROOT:-$ASTRO_WEB_ROOT}"

if [[ ! -f "$TEMPLATE" ]]; then
  log_err "Missing nginx template: ${TEMPLATE}"
  exit 1
fi

if [[ "$T1ASTRO_WEB_SERVER_NAME" != "$ASTRO_WEB_SERVER_NAME" ]]; then
  log_err "Web server_name must be ${ASTRO_WEB_SERVER_NAME} (got ${T1ASTRO_WEB_SERVER_NAME})."
  exit 1
fi
if [[ "$T1ASTRO_API_SERVER_NAME" != "$ASTRO_API_SERVER_NAME" ]]; then
  log_err "API server_name must be ${ASTRO_API_SERVER_NAME} (got ${T1ASTRO_API_SERVER_NAME})."
  exit 1
fi
if [[ "$T1ASTRO_WEB_ROOT" != "$ASTRO_WEB_ROOT" ]]; then
  log_err "Web root must be ${ASTRO_WEB_ROOT} (got ${T1ASTRO_WEB_ROOT})."
  exit 1
fi

if command -v envsubst >/dev/null 2>&1; then
  rendered="$(envsubst '${T1ASTRO_WEB_SERVER_NAME} ${T1ASTRO_API_SERVER_NAME} ${T1ASTRO_WEB_ROOT}' < "$TEMPLATE")"
else
  rendered="$(sed \
    -e "s|\${T1ASTRO_WEB_SERVER_NAME}|${T1ASTRO_WEB_SERVER_NAME}|g" \
    -e "s|\${T1ASTRO_API_SERVER_NAME}|${T1ASTRO_API_SERVER_NAME}|g" \
    -e "s|\${T1ASTRO_WEB_ROOT}|${T1ASTRO_WEB_ROOT}|g" \
    "$TEMPLATE")"
fi

active="$(grep -vE '^[[:space:]]*#' <<<"$rendered" || true)"

if grep -q 'default_server' <<<"$active"; then
  log_err "Rendered nginx config must not contain default_server."
  exit 1
fi
if grep -qE 'listen[[:space:]]+\[' <<<"$active"; then
  log_err "Rendered nginx config must not listen on IPv6."
  exit 1
fi
if grep -qE 'letsencrypt|certbot|options-ssl-nginx|ssl-dhparams' <<<"$active"; then
  log_err "Rendered nginx config must not reference certbot or /etc/letsencrypt."
  exit 1
fi
if grep -q '0.0.0.0' <<<"$active"; then
  log_err "Rendered nginx config must not bind 0.0.0.0."
  exit 1
fi
if ! grep -q 'server_name astro.t1system.uk;' <<<"$active"; then
  log_err "Rendered nginx config missing explicit astro.t1system.uk server_name."
  exit 1
fi
if ! grep -q 'server_name api-astro.t1system.uk;' <<<"$active"; then
  log_err "Rendered nginx config missing explicit api-astro.t1system.uk server_name."
  exit 1
fi
if ! grep -q '127.0.0.1:4010' <<<"$active"; then
  log_err "Rendered nginx config must proxy to 127.0.0.1:4010."
  exit 1
fi
if ! grep -q 'ssl_certificate     /etc/t1-astro/tls/origin.pem;' <<<"$active"; then
  log_err "Rendered nginx config must use /etc/t1-astro/tls/origin.pem."
  exit 1
fi
if ! grep -q 'listen 80;' <<<"$active" || ! grep -q 'listen 443 ssl http2;' <<<"$active"; then
  log_err "Rendered nginx config must listen IPv4 80 and 443 ssl http2."
  exit 1
fi

# Only the two Astro hostnames may appear as server_name.
mapfile -t names < <(grep -E '^[[:space:]]*server_name ' <<<"$active" | awk '{print $2}' | tr -d ';')
for n in "${names[@]}"; do
  if [[ "$n" != "$ASTRO_WEB_SERVER_NAME" && "$n" != "$ASTRO_API_SERVER_NAME" ]]; then
    log_err "Unexpected server_name in rendered nginx config: ${n}"
    exit 1
  fi
done

printf '%s\n' "$rendered"
