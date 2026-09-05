import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Only used by `npm run dev` inside the frontend-dev compose override.
// The production build is plain static files and reads none of this.
export default defineConfig({
  plugins: [vue()],
  server: {
    host: true,
    port: 5173,
    // The browser reaches Vite through nginx on port 80, so the hot-reload
    // websocket has to be told to connect there, not to 5173.
    hmr: {
      clientPort: Number(process.env.VITE_HMR_CLIENT_PORT || 80)
    },
    // Vite rejects requests with an unknown Host header; nginx forwards
    // "friends.test", so it has to be allowed explicitly.
    allowedHosts: [process.env.VITE_ALLOWED_HOST || 'friends.test'],
    // Windows bind mounts do not deliver file change events reliably.
    watch: { usePolling: true, interval: 300 }
  }
})
