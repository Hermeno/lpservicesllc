import { createHmac, timingSafeEqual } from 'node:crypto'
import type { AstroCookies } from 'astro'
import { ADMIN_USERS } from 'astro:env/server'
import { readSetting, writeSetting } from '../data/database'
import { hash, matches } from './password'

const COOKIE = 'panel'
const MONTH = 30 * 24 * 60 * 60

/** ADMIN_USERS is a list of name=hash with commas between them. Whoever is not in it cannot enter. */
const firstHash = (user: string) =>
  ADMIN_USERS?.split(',')
    .map((entry) => entry.trim().split('='))
    .find(([name]) => name === user)?.[1]

/** A password chosen in the panel counts until that user's hash changes on the server, which is how a lost one is replaced. */
function currentHash(user: string) {
  const first = firstHash(user)
  const chosen = readSetting<{ hash: string; replaces: string }>(`password ${user}`)
  return chosen && chosen.replaces === first ? chosen.hash : first
}

export async function isPassword(user: string, password: string) {
  const current = currentHash(user)
  return current !== undefined && matches(password, current)
}

export async function setPassword(user: string, password: string) {
  writeSetting(`password ${user}`, { hash: await hash(password), replaces: firstHash(user) })
}

/** Signed with the user's password hash, so a new password also closes every session that user has open. */
const sign = (session: string, key: string) => createHmac('sha256', key).update(session).digest()

export function signIn(cookies: AstroCookies, { protocol }: URL, user: string) {
  const session = `${user}.${Date.now() + MONTH * 1000}`
  cookies.set(COOKIE, `${session}.${sign(session, currentHash(user)!).toString('hex')}`, {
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

export function signedInUser(cookies: AstroCookies) {
  const [user = '', expires, signature = ''] = cookies.get(COOKIE)?.value.split('.') ?? []
  const key = currentHash(user)
  if (!key || !(Number(expires) > Date.now())) return undefined

  const given = Buffer.from(signature, 'hex')
  const expected = sign(`${user}.${expires}`, key)
  return given.length === expected.length && timingSafeEqual(given, expected) ? user : undefined
}
