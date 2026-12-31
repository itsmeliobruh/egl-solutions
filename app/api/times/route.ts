import { NextResponse } from 'next/server'
import { hasKey, openTimes } from '@/lib/ghlCalendar'
import { ticket, tooMany, who } from '@/lib/brake'

// The open times on the audit calendar, for the time picker on /schedule. Kept for half a minute so a crowd doesn't use up GoHighLevel's
// limit; ?fresh=1 looks again, after somebody took a time. Booking always looks again by itself.
let kept: { at: number; days: Awaited<ReturnType<typeof openTimes>> } | null = null
export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  if (!hasKey()) return NextResponse.json({ ok: false }, { status: 503 })
  if (tooMany('times', who(req), 60, 6e5)) return NextResponse.json({ ok: false }, { status: 429 })
  try {
    if (!kept || Date.now() - kept.at > 3e4 || new URL(req.url).searchParams.has('fresh')) kept = { at: Date.now(), days: await openTimes() }
    return NextResponse.json({ ok: true, days: kept.days, ticket: ticket() })
  } catch (e) {
    console.error('open times not read:', e instanceof Error ? e.message : '')
    return NextResponse.json({ ok: false }, { status: 502 })
  }
}
