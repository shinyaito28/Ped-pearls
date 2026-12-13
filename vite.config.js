import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { readdirSync } from 'node:fs'
import { version } from './package.json'

const digest = createHash('sha256')
for (const path of readdirSync('src', { recursive: true }).filter(p => /\.(jsx?|css|json)$/.test(p)).sort()) {
  digest.update(readFileSync('src/' + path, 'utf8').replaceAll('\r\n', '\n'))
}
const revision = process.env.GITHUB_SHA?.slice(0, 8) || 'local-' + digest.digest('hex').slice(0, 8)

// `base` defaults to '/' so Vercel root deploys work out of the box.
// GitHub Actions overrides it via `vite build --base=/Ped-pearls/` for the
// GitHub Pages sub-path deploy. See .github/workflows/deploy.yml.
export default defineConfig({
  define: {
    __RELEASE__: JSON.stringify(`v${version} · ${revision} · ${new Date().toISOString().slice(0,10)} UTC`)
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      includeManifestIcons: false,
      workbox: {
        cleanupOutdatedCaches: true,
        skipWaiting: true,
        clientsClaim: true,
      },
      manifest: {
        name: 'Pediatric Anesthesia Pearls',
        short_name: 'PedPearls',
        description: 'Pediatric Anesthesia Reference & Calculator',
        theme_color: '#0d9488',
        background_color: '#ffffff',
        display: 'standalone',
        icons: [
          {
            src: 'icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any'
          },
          {
            src: 'icon.png',
            sizes: '2048x2048',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      }
    })
  ],
})
