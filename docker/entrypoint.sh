#!/bin/sh
set -e

# ---------------------------------------------------------------------------
# THE RUNTIME-CONFIG FIX.
#
# Vite substitutes import.meta.env.* at BUILD time, so anything configured
# that way is frozen into the bundle and the image only works in one
# environment. Instead the image ships no configuration at all, and this
# script writes /config.json from environment variables every time the
# container starts.
#
# Result: one image, promoted unchanged from dev to staging to production.
# In Kubernetes these values come from a ConfigMap. Nothing is rebuilt.
# ---------------------------------------------------------------------------

cat > /usr/share/nginx/html/config.json <<JSON
{
  "keycloakUrl":   "${KEYCLOAK_URL}",
  "keycloakRealm": "${KEYCLOAK_REALM:-friends}",
  "clientId":      "${KEYCLOAK_CLIENT_ID:-friends-frontend}",
  "apiBase":       "${API_BASE:-/api}"
}
JSON

echo "[entrypoint] wrote /config.json:"
cat /usr/share/nginx/html/config.json

exec nginx -g 'daemon off;'
