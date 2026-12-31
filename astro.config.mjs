import sitemap from '@astrojs/sitemap'
import { defineConfig, fontProviders } from 'astro/config'

export default defineConfig({
  // Canonical links, the sitemap and robots.txt all follow this address.
  site: 'https://luciano-painting.onrender.com',
  trailingSlash: 'always',
  integrations: [sitemap()],
  image: { layout: 'constrained' },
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
