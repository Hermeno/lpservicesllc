import { createHmac, timingSafeEqual } from 'node:crypto'
import type { AstroCookies } from 'astro'
import { ADMIN_HASH } from 'astro:env/server'
import { readSetting, writeSetting } from '../data/database'
import { hash, matches } from './password'

const COOKIE = 'panel'
const MONTH = 30 * 24 * 60 * 60

/** The password chosen in the panel counts until ADMIN_HASH changes on the server, which is how a lost one is replaced. */
function currentHash() {
  const chosen = readSetting<{ hash: string; replaces?: string }>('password')
  return chosen && chosen.replaces === ADMIN_HASH ? chosen.hash : ADMIN_HASH
}

export async function isPassword(password: string) {
  const current = currentHash()
  return current !== undefined && matches(password, current)
}

export async function setPassword(password: string) {
  writeSetting('password', { hash: await hash(password), replaces: ADMIN_HASH })
}

/** Signed with the password hash, so a new password also closes every open session. */
const sign = (expires: string, key: string) => createHmac('sha256', key).update(expires).digest()

export function signIn(cookies: AstroCookies, { protocol }: URL) {
  const expires = String(Date.now() + MONTH * 1000)
  cookies.set(COOKIE, `${expires}.${sign(expires, currentHash()!).toString('hex')}`, {
    path: '/admin',
    maxAge: MONTH,
    httpOnly: true,
    sameSite: 'lax',
    secure: protocol === 'https:',
  })
}

export function signOut(cookies: AstroCookies) {
  cookies.delete(COOKIE, { path: '/admin' })
}

export function isSignedIn(cookies: AstroCookies) {
  const key = currentHash()
  const [expires, signature = ''] = cookies.get(COOKIE)?.value.split('.') ?? []
  if (!key || !expires || Number(expires) < Date.now()) return false

  const given = Buffer.from(signature, 'hex')
  const expected = sign(expires, key)
  return given.length === expected.length && timingSafeEqual(given, expected)
}
