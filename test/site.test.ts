// Starts the built site with an empty database and uses it like a visitor and like the owner.
import assert from 'node:assert/strict'
import { type ChildProcess, spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import { hash } from '../src/admin/password.ts'
import about from '../src/data/original/about.json' with { type: 'json' }
import business from '../src/data/original/business.json' with { type: 'json' }
import services from '../src/data/original/services.json' with { type: 'json' }

const PORT = '4399'
const ADDRESS = `127.0.0.1:${PORT}`
const PASSWORDS: Record<string, string> = { owner: 'a password for the test', helper: 'the password of someone else' }

const data = mkdtempSync(join(tmpdir(), 'site-'))
let server: ChildProcess
let owner: string

/** Asks the way Render does: the visitor uses https, and the server gets plain http. */
const ask = (path: string, headers: Record<string, string> = {}, body?: FormData) =>
  fetch(`http://${ADDRESS}${path}`, {
    method: body ? 'POST' : 'GET',
    body,
    redirect: 'manual',
    headers: { 'x-forwarded-proto': 'https', origin: `https://${ADDRESS}`, ...headers },
  })
const page = (path: string, cookie = '') => ask(path, { cookie })
const text = async (path: string, cookie?: string) => (await page(path, cookie)).text()
const send = (path: string, body: FormData, cookie = '') => ask(path, { cookie }, body)

function form(values: Record<string, string | Blob>) {
  const body = new FormData()
  for (const [name, value] of Object.entries(values)) body.append(name, value)
  return body
}

/** The form of a page of the panel, filled in with these texts. */
function pageForm(groups: Record<string, object>) {
  const body = new FormData()
  for (const [group, { items = [], ...values }] of Object.entries<any>(groups)) {
    for (const name in values) body.append(`${group}.${name}`, values[name])
    for (const item of items) for (const name in item) body.append(`${group}.items.${name}`, item[name])
  }
  return body
}

async function signIn(user = 'owner', password = PASSWORDS[user]) {
  const response = await send('/admin/login/', form({ user, password }))
  return response.headers.get('set-cookie')?.split(';')[0] ?? ''
}

before(async () => {
  const users = Object.entries(PASSWORDS).map(async ([user, password]) => `${user}=${await hash(password)}`)
  const ADMIN_USERS = (await Promise.all(users)).join(', ')
  server = spawn(process.execPath, ['dist/server/entry.mjs'], {
    env: { ...process.env, HOST: '127.0.0.1', PORT, DATA_DIR: data, ADMIN_USERS },
    stdio: ['ignore', 'ignore', 'inherit'],
  })
  for (let i = 0; i < 100 && !(await page('/').catch(() => undefined)); i++) await new Promise((done) => setTimeout(done, 100))
  owner = await signIn()
})

after(() => {
  server.kill()
  rmSync(data, { recursive: true })
})

test('the panel is closed to visitors', async () => {
  for (const path of ['/admin/home/', '/admin/requests/', '/%61dmin/requests/', '/admin/password/']) {
    assert.equal((await page(path)).headers.get('location'), '/admin/login/', path)
  }
  assert.equal((await page('/admin/home/', 'panel=owner.9999999999999.00')).status, 302)
  assert.equal((await send('/admin/business/', pageForm(business))).status, 401)
  assert.equal((await send('/admin/photo/', form({}))).status, 401)
  assert.equal((await page('/admin/home/', owner.replace('owner', 'helper'))).status, 302)
  assert.equal(await signIn('owner', PASSWORDS.helper), '')
  assert.equal(await signIn('stranger', PASSWORDS.owner), '')
})

test('what the owner saves shows on the site', async () => {
  const contacts = { ...business.contacts, phone: '203 555 0188', city: 'Waterbury', state: 'ct', facebook: 'facebook.com/example', instagram: '' }
  assert.equal((await send('/admin/business/', pageForm({ ...business, contacts }), owner)).status, 200)

  const site = await text('/about/')
  assert.match(site, /href="tel:\+12035550188"/)
  assert.match(site, /"addressLocality":"Waterbury","addressRegion":"CT"/)
  assert.match(site, /href="https:\/\/facebook\.com\/example"/)
  assert.doesNotMatch(site, /instagram/i)
})

test('a draft shows only in the preview', async () => {
  const draft = pageForm({ ...about, hero: { ...about.hero, title: 'Only a draft' } })
  assert.match(await (await send('/admin/preview/?section=about', draft, owner)).text(), /Only a draft/)
  assert.doesNotMatch(await text('/about/'), /Only a draft/)
})

test('a form with something wrong is refused and changes nothing', async () => {
  const [first, ...others] = services.list.items
  for (const wrong of [{ name: '' }, { scope: 'x'.repeat(41) }, { photo: 'https://example.com/photo-1x1' }]) {
    const list = { items: [{ ...first, ...wrong }, ...others] }
    assert.equal((await send('/admin/services/', pageForm({ ...services, list }), owner)).status, 400)
  }
  assert.match(await text('/services/'), /<h2[^>]*>Interior painting/)
})

test('a new service gets its own address', async () => {
  const [first] = services.list.items
  const items = [...services.list.items, { ...first, slug: '', name: 'Wallpaper removal' }, { ...first, slug: '' }]
  await send('/admin/services/', pageForm({ ...services, list: { items } }), owner)
  assert.match(await text('/contact/?service=wallpaper-removal'), /<option selected[^>]*>Wallpaper removal/)
  assert.match(await text('/services/'), /id="interior-painting-2"/)
})

test('a photo is served in every width, and other files are refused', async () => {
  const icon = await (await page('/icon.png')).blob()
  const photo = await (await send('/admin/photo/', form({ photo: icon }), owner)).text()
  const [, width] = photo.match(/^\/uploads\/[\w-]+-(\d+)x\d+$/)!

  assert.equal((await page(`${photo}/${width}.webp`)).headers.get('content-type'), 'image/webp')
  assert.equal((await page(`${photo}/1.webp`)).status, 404)
  assert.equal((await send('/admin/photo/', form({ photo: new Blob(['<svg/>']) }), owner)).status, 400)
})

test('a request for an estimate reaches the panel', async () => {
  const estimate = { name: 'Karen Whitfield', phone: '203-555-0163', email: '', zip: '06705', service: 'Interior painting', details: '' }
  assert.equal((await send('/request/', form(estimate))).headers.get('location'), '/contact/?sent#estimate')
  assert.equal((await send('/request/', form({ ...estimate, name: ' ' }))).status, 400)
  await send('/request/', form({ ...estimate, name: 'A robot', website: 'https://example.com' }))

  const requests = await text('/admin/requests/', owner)
  assert.match(requests, /Karen Whitfield/)
  assert.doesNotMatch(requests, /A robot/)
})

test('forms that are huge or on other sites, and endless attempts, are refused', async () => {
  assert.equal((await ask('/request/', { origin: 'https://example.com' }, form({}))).status, 403)

  for (const path of ['/request/', '/admin/login/']) {
    assert.equal((await send(path, form({ name: 'x'.repeat(200 * 1024) }))).status, 413)
  }

  const guess = () => ask('/admin/login/', { 'cf-connecting-ip': '203.0.113.9' }, form({ user: 'owner', password: 'guess' }))
  const answers = await Promise.all(Array.from({ length: 11 }, async () => (await guess()).text()))
  assert.equal(answers.filter((answer) => answer.includes('Muitas tentativas')).length, 1)
})

test('a new password closes the other sessions of that user only', async () => {
  const other = await signIn(' Owner ', PASSWORDS.owner)
  const helper = await signIn('helper')
  const next = 'another password'
  await send('/admin/password/', form({ current: PASSWORDS.owner, next, again: next }), owner)
  assert.equal((await page('/admin/home/', other)).status, 302)
  assert.equal((await page('/admin/home/', helper)).status, 200)
  assert.equal(await signIn(), '')
  assert.equal((await page('/admin/home/', await signIn('owner', next))).status, 200)
})
