// Builds the pages for visitors as plain files and checks the two things they cannot do without the server.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { after, test } from 'node:test'

// Inside the project, where the build finds its packages.
const folder = mkdtempSync('.astro/plain-')
const site = join(folder, 'dist')
const page = (path: string) => readFileSync(join(site, path, 'index.html'), 'utf8')

after(() => rmSync(folder, { recursive: true }))

test('the plain files send the form by email and leave the panel to the server', () => {
  const env = { ...process.env, DATA_DIR: folder, SERVER_URL: 'https://panel.example.com' }
  execFileSync('node_modules/.bin/astro', ['build', '--outDir', site], { env })

  for (const path of ['', 'about', 'services', 'gallery']) assert.match(page(path), /<h1/, path)
  assert.match(page('contact'), /data-email="[^"]+@[^"]+"/)
  assert.match(page('admin'), /Abrindo o painel/)
  assert.ok(!existsSync(join(site, 'admin/login')))
  assert.ok(!existsSync(join(site, 'server')))
})
