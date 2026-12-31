import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'

/** The cost OWASP recommends for scrypt with 16 MB of memory. */
const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password, salt, 32, { p: 5 }, (error, key) => (error ? reject(error) : resolve(key))),
  )

export async function hash(password: string) {
  const salt = randomBytes(16)
  return `${salt.toString('hex')}:${(await derive(password, salt)).toString('hex')}`
}

export async function matches(password: string, stored: string) {
  const [salt, key] = stored.split(':').map((part) => Buffer.from(part, 'hex'))
  return timingSafeEqual(await derive(password, salt), key)
}
