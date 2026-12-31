// npm run password: makes a password for the panel and the ADMIN_HASH that goes on the server.
import { randomInt } from 'node:crypto'
import { hash } from '../src/admin/password.ts'

const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789'
const password = Array.from({ length: 16 }, (_, i) => (i && i % 4 === 0 ? '-' : '') + LETTERS[randomInt(LETTERS.length)]).join('')

console.log(`Senha: ${password}\nADMIN_HASH=${await hash(password)}`)
