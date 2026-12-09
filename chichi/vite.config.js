import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/** /3years, /3years<3, /3years%3C3 … → /3years/ (the anniversary arcade). */
function threeYearsRedirect() {
  const redirect = (req, res, next) => {
    const path = decodeURIComponent((req.url ?? '').split('?')[0])
    if (/^\/3years(?!\/)/i.test(path)) {
      res.writeHead(302, { Location: '/3years/' })
      return res.end()
    }
    next()
  }
  return {
    name: 'three-years-redirect',
    // block bodies on purpose: a returned function would be run as a post-hook
    configureServer(server) {
      server.middlewares.use(redirect)
    },
    configurePreviewServer(server) {
      server.middlewares.use(redirect)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [threeYearsRedirect(), react()],
  server: {
    host: true, // reachable from a phone on the same Wi-Fi
  },
  build: {
    rollupOptions: {
      // Two separate pages: the story game at / and the anniversary arcade at /3years/
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        threeyears: fileURLToPath(new URL('./3years/index.html', import.meta.url)),
      },
    },
  },
})
