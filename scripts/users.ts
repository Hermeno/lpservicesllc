// npm run users maria joao: makes a password for each user of the panel and the ADMIN_USERS that goes on the server.
import { randomInt } from 'node:crypto'
import { hash } from '../src/admin/password.ts'

const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789'
const newPassword = () =>
  Array.from({ length: 12 }, (_, i) => (i && i % 4 === 0 ? '-' : '') + LETTERS[randomInt(LETTERS.length)]).join('')

const names = process.argv.slice(2)
if (!names.length || names.some((name) => /[^a-z0-9]/.test(name))) {
  console.error('Escreva os nomes só com letras minúsculas sem acento e números: npm run users maria joao')
  process.exit(1)
}

const users = names.map((name) => ({ name, password: newPassword() }))
for (const { name, password } of users) console.log(`${name}: ${password}`)

const entries = await Promise.all(users.map(async ({ name, password }) => `${name}=${await hash(password)}`))
console.log(`ADMIN_USERS=${entries.join(',')}`)
