// Runtime configuration.
//
// Nothing here is baked into the bundle at build time. The app fetches
// /config.json when it starts, so the SAME built image can be pointed at
// dev, staging or production by changing environment variables only.
//
// An empty keycloakUrl means "same origin as this page, under /auth" - which
// is always right, because nginx puts everything on one origin.

let cached = null

export async function loadConfig() {
  if (cached) return cached

  const res = await fetch('/config.json', { cache: 'no-store' })
  const raw = await res.json()

  cached = {
    keycloakUrl: raw.keycloakUrl || `${window.location.origin}/auth`,
    realm: raw.keycloakRealm,
    clientId: raw.clientId,
    apiBase: raw.apiBase || '/api'
  }
  return cached
}
