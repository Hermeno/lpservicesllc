import type { APIContext } from 'astro'

const WINDOW = 15 * 60 * 1000

let since = 0
const counts = new Map<string, number>()

/** shortcut: counts in memory, so a restart clears it; move it to the database if there is ever a second server. */
export function tooMany(action: string, max: number, { request, clientAddress }: Pick<APIContext, 'request' | 'clientAddress'>) {
  if (Date.now() - since > WINDOW) {
    since = Date.now()
    counts.clear()
  }

  // A single IPv6 connection owns every address that starts with the same four groups.
  const address = (request.headers.get('cf-connecting-ip') ?? clientAddress).split(':', 4).join(':')
  const key = `${action} ${address}`
  const count = (counts.get(key) ?? 0) + 1
  counts.set(key, count)
  return count > max
}
