import { NextResponse } from 'next/server'
import { elsewhere, tooMany, who } from '@/lib/brake'

// Takes a lead from EGL's own audit form and hands it to GoHighLevel: the workflow "EGL | Website Audit Form" starts from this
// address, makes or updates the contact and tells the team. The address is a private setting on Vercel (GHL_AUDIT_HOOK), never in this code: the repo is public.
const HOOK = process.env.GHL_AUDIT_HOOK || ''
const KEEP = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'services_interested']

const words = (x: unknown, most: number) => (typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, most) : '')

export async function POST(req: Request) {
  let b: Record<string, unknown>
  try { b = await req.json() } catch { return NextResponse.json({ ok: false }, { status: 400 }) }
  if (!b || typeof b !== 'object') return NextResponse.json({ ok: false }, { status: 400 })
  // Only a robot fills in the hidden box. It gets a yes, and nothing is sent.
  if (words(b.website, 200)) return NextResponse.json({ ok: true })
  if (elsewhere(req) || tooMany('audit', who(req), 8, 6e5)) return NextResponse.json({ ok: false }, { status: 429 })

  const name = words(b.name, 100), business = words(b.business, 120), email = words(b.email, 160).toLowerCase()
  const digits = words(b.phone, 40).replace(/\D/g, '').replace(/^1(?=\d{10}$)/, ''), kind = words(b.kind, 80)
  if (name.length < 2 || !business || !kind || digits.length !== 10 || !/^\S+@\S+\.\S{2,}$/.test(email) || b.agree !== true) return NextResponse.json({ ok: false }, { status: 400 })

  const [first, ...rest] = name.split(' '), from = (b.from && typeof b.from === 'object' ? b.from : {}) as Record<string, unknown>
  const goal = words(b.goal, 200), now = words(b.now, 200)
  const lead = {
    full_name: name, first_name: first, last_name: rest.join(' '), email, phone: `+1${digits}`, business_name: business, business_type: kind,
    bottleneck: words(b.stuck, 200), goal: [goal && `Wants more: ${goal}`, now && `Marketing now: ${now}`].filter(Boolean).join('. '),
    sms_consent: 'Yes', consent_date: new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' }), source: ['Website audit form', words(from.utm_source, 40), words(from.utm_campaign, 60)].filter(Boolean).join(' - '), page: words(b.page, 80),
    ...Object.fromEntries(KEEP.map((k) => [k, words(from[k], 160)])),
  }
  // Until the address is set on Vercel the visitor still goes on to the calendar, and booking there puts them in GoHighLevel.
  if (!HOOK) { console.error('audit lead not handed over: GHL_AUDIT_HOOK is not set'); return NextResponse.json({ ok: true }) }
  try {
    const r = await fetch(HOOK, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead), signal: AbortSignal.timeout(8000) })
    if (!r.ok) throw new Error(String(r.status))
  } catch (e) {
    console.error('audit lead not handed over', e instanceof Error ? e.message : '')
    return NextResponse.json({ ok: false }, { status: 502 })
  }
  return NextResponse.json({ ok: true })
}
