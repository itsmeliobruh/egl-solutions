import { NextResponse } from 'next/server'
import { hasKey, openTimes } from '@/lib/ghlCalendar'

// The open times on the audit calendar, for the time picker on /schedule.
export const dynamic = 'force-dynamic'

export async function GET() {
  if (!hasKey()) return NextResponse.json({ ok: false }, { status: 503 })
  try {
    return NextResponse.json({ ok: true, days: await openTimes() })
  } catch (e) {
    console.error('open times not read:', e instanceof Error ? e.message : '')
    return NextResponse.json({ ok: false }, { status: 502 })
  }
}
