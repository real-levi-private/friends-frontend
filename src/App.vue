<script setup>
import { inject, ref } from 'vue'

const keycloak = inject('keycloak')
const config = inject('config')

const result = ref(null)
const error = ref(null)

async function call(path, withToken) {
  error.value = null
  result.value = null
  try {
    const headers = {}
    if (withToken && keycloak.token) {
      headers.Authorization = `Bearer ${keycloak.token}`
    }
    // Relative path. No hostname anywhere in the frontend - that is the
    // whole reason the Keycloak hostname problem never reaches this code.
    const res = await fetch(`${config.apiBase}${path}`, { headers })
    const body = await res.text()
    if (!res.ok) {
      error.value = `HTTP ${res.status} ${res.statusText}\n${body}`
      return
    }
    result.value = JSON.stringify(JSON.parse(body), null, 2)
  } catch (e) {
    error.value = String(e)
  }
}
</script>

<template>
  <main>
    <h1>Friends</h1>

    <section>
      <h2>Auth</h2>
      <p v-if="keycloak.authenticated">
        Signed in as <strong>{{ keycloak.tokenParsed?.preferred_username }}</strong>
        <button @click="keycloak.logout()">Log out</button>
      </p>
      <p v-else>
        Not signed in
        <button @click="keycloak.login()">Log in</button>
      </p>
      <p class="hint">demo / demo</p>
    </section>

    <section>
      <h2>API</h2>
      <button @click="call('/public', false)">GET /api/public (no token)</button>
      <button @click="call('/me', true)">GET /api/me (token required)</button>
    </section>

    <pre v-if="result" class="ok">{{ result }}</pre>
    <pre v-if="error" class="err">{{ error }}</pre>

    <section v-if="keycloak.authenticated">
      <h2>Token issuer</h2>
      <p>
        This string was written into the token by Keycloak and is what the
        backend compares against. It has to be reachable from your browser
        <em>and</em> from inside the backend container.
      </p>
      <pre>{{ keycloak.tokenParsed?.iss }}</pre>
    </section>
  </main>
</template>

<style>
body { margin: 0; font-family: system-ui, sans-serif; background: #fafafa; color: #1a1a1a; }
main { max-width: 780px; margin: 0 auto; padding: 2rem 1.25rem; }
h1 { margin-top: 0; }
h2 { font-size: 1rem; text-transform: uppercase; letter-spacing: .06em; color: #666; margin-bottom: .5rem; }
section { padding: 1rem 0; border-top: 1px solid #e4e4e4; }
button { margin-right: .5rem; padding: .45rem .8rem; border: 1px solid #ccc; border-radius: 6px; background: #fff; cursor: pointer; }
button:hover { background: #f0f0f0; }
pre { background: #fff; border: 1px solid #e0e0e0; border-radius: 6px; padding: .8rem; overflow-x: auto; font-size: .85rem; }
pre.ok { border-left: 3px solid #2e7d32; }
pre.err { border-left: 3px solid #c62828; color: #b71c1c; }
.hint { color: #888; font-size: .85rem; }
</style>
