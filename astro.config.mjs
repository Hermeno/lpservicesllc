import node from '@astrojs/node'
import sitemap from '@astrojs/sitemap'
import { defineConfig, envField, fontProviders, passthroughImageService } from 'astro/config'

/** With SERVER_URL, the build makes only the pages for visitors, as plain files. They need no server, so they never sleep. */
const isPlain = Boolean(process.env.SERVER_URL)

const plainPages = {
  name: 'plain-pages',
  hooks: {
    'astro:route:setup': ({ route }) => {
      const isPanel = route.component.includes('/admin/') && !route.component.endsWith('/index.astro')
      if (route.component.endsWith('.astro') && !isPanel) route.prerender = true
    },
  },
}

export default defineConfig({
  // Canonical links, the sitemap and robots.txt all follow this address.
  site: 'https://luciano-painting.onrender.com',
  trailingSlash: 'always',
  output: 'server',
  adapter: node({ mode: 'standalone', bodySizeLimit: 30 * 1024 * 1024 }),
  // Render receives https and hands every request over as http.
  security: { allowedDomains: [{ protocol: 'https' }] },
  // Browsers keep everything under /assets/ for a year.
  build: {
    assets: 'assets',
    concurrency: 4,
    // Render publishes everything in dist, so the plain files go straight there and the unused server stays out.
    ...(isPlain && { client: './', server: '../.astro/server/' }),
  },
  // Photos are resized once, in src/data/photos.ts. Without this, anyone could keep the server busy asking for more sizes.
  image: { service: passthroughImageService() },
  integrations: [isPlain && plainPages, sitemap({ filter: (page) => !page.includes('/admin/') })],
  env: {
    schema: {
      ADMIN_USERS: envField.string({ context: 'server', access: 'secret', optional: true }),
      SERVER_URL: envField.string({ context: 'client', access: 'public', optional: true }),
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
