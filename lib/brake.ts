import { createHmac, randomBytes, timingSafeEqual } from 'crypto'

// Slows robots down on the form and the calendar. Counts are per server, so this is a brake, not a wall. Server only.
const seen = new Map<string, number[]>()

/** True once `who` has done `what` more than `most` times in `span` ms. */
export function tooMany(what: string, who: string, most: number, span: number): boolean {
  const key = `${what}:${who}`, now = Date.now(), mine = (seen.get(key) || []).filter((t) => now - t < span)
  mine.push(now)
  if (seen.size > 20000) seen.clear()
  seen.set(key, mine)
  return mine.length > most
}

export const who = (req: Request) => (req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for') || 'local').split(',')[0].trim()

/** A request from another website's page. No origin at all is let through: some browsers leave it out. */
export function elsewhere(req: Request): boolean {
  const from = req.headers.get('origin'), host = req.headers.get('x-forwarded-host') || req.headers.get('host')
  if (!from) return false
  try { return new URL(from).host !== host } catch { return true }
}

// A ticket is handed out with the open times and has to come back with the booking, once, not sooner than a person could tap through.
const YOUNG = 3000, OLD = 12 * 3600e3, used = new Map<string, number>()
const sign = (x: string) => createHmac('sha256', process.env.GHL_CALENDAR_KEY || '').update(`ticket:${x}`).digest('base64url')
export const ticket = () => { const x = `${Date.now()}.${randomBytes(9).toString('base64url')}`; return `${x}.${sign(x)}` }
export function goodTicket(t: string): boolean {
  const [at, nonce, mark] = t.split('.')
  if (!at || !nonce || !mark) return false
  const want = Buffer.from(sign(`${at}.${nonce}`)), got = Buffer.from(mark), age = Date.now() - Number(at)
  return want.length === got.length && timingSafeEqual(want, got) && age > YOUNG && age < OLD && !used.has(nonce)
}
export function useTicket(t: string) {
  const now = Date.now()
  for (const [k, at] of used) if (now - at > OLD) used.delete(k)
  used.set(t.split('.')[1], now)
}
