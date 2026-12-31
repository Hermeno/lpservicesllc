import node from '@astrojs/node'
import sitemap from '@astrojs/sitemap'
import { defineConfig, envField, fontProviders, passthroughImageService } from 'astro/config'

export default defineConfig({
  // Canonical links, the sitemap and robots.txt all follow this address.
  site: 'https://luciano-painting.onrender.com',
  trailingSlash: 'always',
  output: 'server',
  adapter: node({ mode: 'standalone', bodySizeLimit: 30 * 1024 * 1024 }),
  // Render receives https and hands every request over as http.
  security: { allowedDomains: [{ protocol: 'https' }] },
  // Browsers keep everything under /assets/ for a year.
  build: { assets: 'assets', concurrency: 4 },
  // Photos are resized once, in src/data/photos.ts. Without this, anyone could keep the server busy asking for more sizes.
  image: { service: passthroughImageService() },
  integrations: [sitemap({ filter: (page) => !page.includes('/admin/') })],
  env: {
    schema: {
      ADMIN_USERS: envField.string({ context: 'server', access: 'secret', optional: true }),
      DATA_DIR: envField.string({ context: 'server', access: 'secret', default: 'data' }),
    },
  },
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Manrope',
      cssVariable: '--font-manrope',
      weights: ['200 800'],
      styles: ['normal'],
      subsets: ['latin'],
    },
  ],
})
