import { db } from './database'

/** The longest text each field of the estimate form accepts. */
export const LIMITS = { name: 80, phone: 30, email: 120, zip: 10, service: 60, details: 2000 }
const REQUIRED = ['name', 'phone', 'zip'] as const

const DAY = 24 * 60 * 60 * 1000

/** Returns false when something is missing or too long. */
export function addRequest(form: FormData) {
  const values = Object.fromEntries(Object.keys(LIMITS).map((field) => [field, String(form.get(field) ?? '').trim()]))
  const fits = Object.entries(LIMITS).every(([field, max]) => values[field].length <= max)
  if (!fits || !REQUIRED.every((field) => values[field])) return false

  db()
    .prepare('insert into request (at, name, phone, email, zip, service, details) values (:at, :name, :phone, :email, :zip, :service, :details)')
    .run({ at: Date.now(), ...values })
  return true
}

export function requestsToday() {
  return Number(db().prepare('select count(*) as total from request where at > ?').get(Date.now() - DAY)!.total)
}
