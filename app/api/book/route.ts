import { NextResponse } from 'next/server'
import { CALENDAR, LOCATION, ZONE, ghl, hasKey, openTimes } from '@/lib/ghlCalendar'

// Books the audit: finds or makes the contact in GoHighLevel, then puts a real appointment on the audit calendar. GoHighLevel's own
// workflow sends the confirmation and reminders.
const words = (x: unknown, most: number) => (typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, most) : '')
const no = (why: 'details' | 'taken' | 'busy' | 'down', status: number) => NextResponse.json({ ok: false, why }, { status })

// A light brake on robots: 6 tries in 10 minutes from one address (per server, so a brake, not a wall).
const tries = new Map<string, number[]>()
function tooMany(who: string) {
  const now = Date.now(), mine = (tries.get(who) || []).filter((t) => now - t < 6e5)
  mine.push(now)
  if (tries.size > 5000) tries.clear()
  tries.set(who, mine)
  return mine.length > 6
}

export async function POST(req: Request) {
  if (!hasKey()) return no('down', 503)
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null
  if (!b || typeof b !== 'object') return no('details', 400)
  if (words(b.website, 200)) return NextResponse.json({ ok: true })
  if (tooMany((req.headers.get('x-forwarded-for') || 'local').split(',')[0].trim())) return no('busy', 429)

  const name = words(b.name, 100), email = words(b.email, 160).toLowerCase(), start = words(b.time, 40)
  const digits = words(b.phone, 40).replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '')
  if (name.length < 2 || digits.length !== 10 || !/^\S+@\S+\.\S{2,}$/.test(email) || b.sure !== true || Number.isNaN(Date.parse(start))) return no('details', 400)

  // The visitor's time zone: GoHighLevel keeps it on the contact, and the thank-you page shows their own clock.
  let zone = words(b.zone, 60)
  try { new Intl.DateTimeFormat('en-US', { timeZone: zone }) } catch { zone = ZONE }
  if (!zone) zone = ZONE

  try {
    if (!(await openTimes()).some((d) => d.times.includes(start))) return no('taken', 409)
    const [firstName, ...rest] = name.split(' ')
    const { contact } = await ghl('/contacts/upsert', { locationId: LOCATION, firstName, lastName: rest.join(' '), name, email, phone: `+1${digits}`, timezone: zone })
    if (!contact?.id) throw new Error('no contact came back')
    const made = await ghl('/calendars/events/appointments', { calendarId: CALENDAR, locationId: LOCATION, contactId: contact.id, startTime: start, title: `${name}: Free Local Visibility Audit with EGL Marketing`, appointmentStatus: 'confirmed', toNotify: true })
    const id = made?.id || made?.appointment?.id
    if (!id) throw new Error('no appointment came back')
    const when = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-US', { timeZone: zone, ...o }).format(new Date(start))
    return NextResponse.json({ ok: true, date: when({ weekday: 'long', month: 'long', day: 'numeric' }), time: when({ hour: 'numeric', minute: '2-digit', timeZoneName: 'shortGeneric' }), change: `https://api.leadconnectorhq.com/widget/booking/${CALENDAR}?event_id=${id}` })
  } catch (e) {
    console.error('audit not booked:', e instanceof Error ? e.message : '')
    return no(/slot|available/i.test(e instanceof Error ? e.message : '') ? 'taken' : 'down', 502)
  }
}
