import { createApp } from 'vue'
import Keycloak from 'keycloak-js'
import App from './App.vue'
import { loadConfig } from './config.js'

const config = await loadConfig()

const keycloak = new Keycloak({
  url: config.keycloakUrl,
  realm: config.realm,
  clientId: config.clientId
})

// check-sso: do not force a login, just find out whether one already exists.
// pkceMethod S256 is required because this is a public client with no secret.
await keycloak.init({ onLoad: 'check-sso', pkceMethod: 'S256' })

// Keep the access token fresh in the background.
setInterval(() => keycloak.updateToken(60).catch(() => keycloak.clearToken()), 30_000)

createApp(App)
  .provide('keycloak', keycloak)
  .provide('config', config)
  .mount('#app')
