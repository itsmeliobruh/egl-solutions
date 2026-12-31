'use client'

import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, CalendarCheck, Car, CircleCheck, CircleHelp, Clock, Ghost, HeartPulse, Hourglass, House, Megaphone, Phone, Plus, Scissors, Star, Trophy, UserX, Utensils, type LucideIcon } from 'lucide-react'

// EGL's own audit form (Melio, 2026-12-30): four quick questions to tap on a dark card, then a cream page for their details.
// It sends to /api/audit, which hands the lead to GoHighLevel, and then opens the calendar with their details filled in.
const CARRY = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'services_interested']

const OTHER = 'Something else', UNSURE = 'Not sure'
type Tap = { key: 'kind' | 'stuck' | 'goal' | 'ads'; ask: string; about: string; picks: { name: string; Icon: LucideIcon }[] }
const TAPS: Tap[] = [
  { key: 'kind', ask: 'What kind of business do you run?', about: 'Tap one. It takes under a minute.', picks: [
    { name: 'Home services', Icon: House }, { name: 'Health & wellness', Icon: HeartPulse }, { name: 'Beauty', Icon: Scissors },
    { name: 'Food & drinks', Icon: Utensils }, { name: 'Auto', Icon: Car }, { name: OTHER, Icon: Plus } ] },
  { key: 'stuck', ask: "What's your biggest bottleneck right now?", about: 'Pick all that fit.', picks: [
    { name: 'Not enough leads', Icon: UserX }, { name: 'Leads go quiet', Icon: Ghost }, { name: 'Competitors beat us', Icon: Trophy },
    { name: 'No time for marketing', Icon: Hourglass }, { name: UNSURE, Icon: CircleHelp } ] },
  { key: 'goal', ask: 'What do you want more of?', about: "Pick the one that matters most right now.", picks: [
    { name: 'Phone calls', Icon: Phone }, { name: 'Bookings', Icon: CalendarCheck }, { name: 'Good reviews', Icon: Star }, { name: 'People who know us', Icon: Megaphone } ] },
  { key: 'ads', ask: 'Are you running ads right now?', about: 'On Facebook, Instagram, Google or anywhere else.', picks: [
    { name: 'Yes, right now', Icon: CircleCheck }, { name: 'We tried before', Icon: Clock }, { name: 'Not yet', Icon: Plus } ] },
]
const STEPS = TAPS.length + 1

type Values = { kind: string; stuck: string[]; goal: string; ads: string; name: string; business: string; phone: string; email: string; agree: boolean; website: string }
type Wrong = Partial<Record<keyof Values, string>>

const phoneOf = (v: string) => {
  const d = v.replace(/\D/g, '').replace(/^1(?=\d{10})/, '').slice(0, 10)
  return d.length > 6 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : d.length > 3 ? `(${d.slice(0, 3)}) ${d.slice(3)}` : d
}

function check(v: Values): Wrong {
  const w: Wrong = {}
  if (!v.kind.trim()) w.kind = 'Tell us what kind of business you run.'
  if (v.name.trim().length < 2) w.name = 'Add your name.'
  if (!v.business.trim()) w.business = 'Add your business name.'
  if (v.phone.replace(/\D/g, '').length !== 10) w.phone = 'Add a 10-digit phone number.'
  if (!/^\S+@\S+\.\S{2,}$/.test(v.email.trim())) w.email = 'Check your email address.'
  if (!v.agree) w.agree = 'Tick the box to keep going.'
  return w
}

export default function AuditForm({ id }: { id?: string }) {
  const [step, setStep] = useState(0), [picked, setPicked] = useState(''), [wrong, setWrong] = useState<Wrong>({}), [busy, setBusy] = useState(false), [failed, setFailed] = useState(false)
  const [v, setV] = useState<Values>({ kind: '', stuck: [], goal: '', ads: '', name: '', business: '', phone: '', email: '', agree: false, website: '' })
  const box = useRef<HTMLDivElement>(null), pre = id || 'audit'

  const set = <K extends keyof Values>(k: K, x: Values[K]) => { setV((was) => ({ ...was, [k]: x })); setWrong((was) => ({ ...was, [k]: undefined })) }
  const go = (to: number) => {
    setStep(to)
    if ((box.current?.getBoundingClientRect().top ?? 100) < 80) box.current?.scrollIntoView({ block: 'start' })
  }
  const pick = (key: Tap['key'], name: string) => {
    // The bottleneck takes as many as fit, then Next. "Not sure" stands alone and moves on.
    if (key === 'stuck') {
      if (name === UNSURE) { set('stuck', [UNSURE]); go(step + 1); return }
      const was = v.stuck.filter((x) => x !== UNSURE)
      set('stuck', was.includes(name) ? was.filter((x) => x !== name) : [...was, name])
      return
    }
    if (key === 'kind') setPicked(name)
    set(key, key === 'kind' && name === OTHER ? '' : name)
    go(step + 1)
  }

  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    const bad = check(v), first = Object.keys(bad)[0]
    setWrong(bad)
    if (first) { document.getElementById(`${pre}-${first}`)?.focus(); return }
    setBusy(true); setFailed(false)
    const here = new URLSearchParams(window.location.search), from: Record<string, string> = {}
    for (const k of CARRY) { const x = here.get(k); if (x) from[k] = x }
    try {
      const r = await fetch('/api/audit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...v, stuck: v.stuck.join(', '), from, page: window.location.pathname }) })
      if (!r.ok) throw new Error()
      const q = new URLSearchParams({ full_name: v.name.trim(), email: v.email.trim(), phone: v.phone, ...from })
      window.location.assign(`/schedule?${q}`)
    } catch { setBusy(false); setFailed(true) }
  }

  const field = (k: 'kind' | 'name' | 'business' | 'phone' | 'email', label: string, more: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div className="min-w-0">
      <label htmlFor={`${pre}-${k}`} className="block font-body text-[14.5px] font-semibold text-[#080808] mb-1">{label}</label>
      <input
        id={`${pre}-${k}`} name={k} value={v[k]} onChange={(e) => set(k, k === 'phone' ? phoneOf(e.target.value) : e.target.value)}
        aria-invalid={!!wrong[k]} aria-describedby={wrong[k] ? `${pre}-${k}-wrong` : undefined}
        className={`w-full h-[48px] rounded-xl border bg-white px-3 font-body text-[16px] text-[#080808] placeholder:text-[#8C847B] outline-none transition-shadow focus:border-inferno focus:shadow-[0_0_0_3px_rgba(255,85,0,.18)] ${wrong[k] ? 'border-[#B3261E]' : 'border-[#D8CDBD]'}`}
        {...more}
      />
      {wrong[k] && <p id={`${pre}-${k}-wrong`} className="font-body text-[14px] text-[#B3261E] mt-1">{wrong[k]}</p>}
    </div>
  )

  const top = (at: number, cream = false) => (
    <>
      <p className={`font-display text-[25px] leading-none tracking-wide ${cream ? 'text-[#C23F00]' : 'text-inferno'}`}>Free Local Visibility Audit</p>
      <div className="flex items-center gap-3 mt-3">
        <div className="flex-1 grid grid-cols-5 gap-1.5" aria-hidden="true">
          {Array.from({ length: STEPS }, (_, n) => <span key={n} className={`h-1.5 rounded-full transition-colors ${n <= at ? 'bg-inferno' : 'bg-[#2A2622]'}`} />)}
        </div>
        <span className={`font-mono text-[12px] ${cream ? 'text-[#5E564D]' : 'text-[#A9A197]'}`}>{at + 1} of {STEPS}</span>
      </div>
    </>
  )
  const back = (cream: boolean) => (
    <button type="button" onClick={() => go(step - 1)} className={`inline-flex items-center gap-1.5 min-h-[44px] pr-3 font-body text-[15px] ${cream ? 'text-[#5E564D] hover:text-[#080808]' : 'text-[#A9A197] hover:text-bone'}`}>
      <ArrowLeft aria-hidden className="w-4 h-4" /> Back
    </button>
  )

  // Every step sits in the same spot and only the current one shows, so the card is one size from the first question to the last page.
  const panel = (at: number) => `[grid-area:1/1] min-w-0 flex flex-col rounded-[20px] p-5 sm:p-6 shadow-inferno ${at === step ? '' : 'invisible'}`

  return (
    <div ref={box} id={id} data-audit-form className="scroll-mt-24 w-full max-w-[460px] mx-auto grid">
      {TAPS.map((t, at) => (
        <div key={t.key} data-step={at} aria-hidden={at !== step} className={`${panel(at)} border border-[#2A2622] bg-[#141210]`}>
          {top(at)}
          <h2 className="font-display text-[34px] leading-[1] tracking-wide text-bone mt-5 text-balance">{t.ask}</h2>
          <p className="font-body text-[15px] text-[#A9A197] mt-2">{t.about}</p>
          <div className="flex-1 grid grid-cols-2 auto-rows-fr gap-2.5 mt-4">
            {t.picks.map(({ name, Icon }, n) => {
              const on = t.key === 'stuck' ? v.stuck.includes(name) : (t.key === 'kind' ? picked : v[t.key]) === name
              return (
                <button
                  key={name} type="button" onClick={() => pick(t.key, name)} aria-pressed={on}
                  className={`relative flex flex-col items-start justify-center gap-3 min-h-[92px] rounded-xl border p-4 text-left font-body text-[15px] font-semibold text-bone transition-colors hover:border-inferno active:bg-[#1F1712] focus-visible:outline focus-visible:outline-2 focus-visible:outline-inferno focus-visible:outline-offset-2 ${on ? 'border-inferno bg-[#1F1712]' : 'border-[#39322D] bg-[#0B0A09]'} ${t.picks.length % 2 && n === t.picks.length - 1 ? 'col-span-2' : ''}`}
                >
                  <Icon aria-hidden className="w-6 h-6 text-inferno" strokeWidth={2} />
                  {name}
                  {on && t.key === 'stuck' && <CircleCheck aria-hidden className="absolute top-3 right-3 w-5 h-5 text-inferno" />}
                </button>
              )
            })}
          </div>
          {at > 0 && <div className="mt-2 -mb-2 h-[44px] flex items-center justify-between">
            {back(false)}
            {t.key === 'stuck' && (
              <button type="button" onClick={() => go(step + 1)} disabled={!v.stuck.length} className="inline-flex items-center gap-1.5 h-[44px] px-5 rounded-xl bg-inferno text-void font-display text-[22px] tracking-wide transition-colors hover:bg-blaze disabled:bg-[#2A2622] disabled:text-[#A9A197]">
                Next <ArrowRight aria-hidden className="w-5 h-5" />
              </button>
            )}
          </div>}
        </div>
      ))}

      <div data-step={TAPS.length} aria-hidden={step !== TAPS.length} className={`${panel(TAPS.length)} border border-[#F5F0E8] bg-[#F5F0E8]`}>
        {top(TAPS.length, true)}
        <h2 className="font-display text-[34px] leading-[1] tracking-wide text-[#080808] mt-5">Where can we reach you?</h2>
        <form onSubmit={send} noValidate className="flex-1 flex flex-col mt-3">
          <div className="grid grid-cols-2 gap-x-2.5 gap-y-3">
            {field('name', 'Your name', { autoComplete: 'name', placeholder: 'First and last' })}
            {field('business', 'Business name', { autoComplete: 'organization', placeholder: 'Your business' })}
            <div className={picked === OTHER ? '' : 'col-span-2'}>{field('phone', 'Cell phone', { type: 'tel', inputMode: 'tel', autoComplete: 'tel-national', placeholder: '(860) 555-0100' })}</div>
            {picked === OTHER && field('kind', 'Kind of business', { placeholder: 'Photography' })}
            <div className="col-span-2">{field('email', 'Email', { type: 'email', inputMode: 'email', autoComplete: 'email', placeholder: 'you@yourbusiness.com' })}</div>
          </div>
        <input tabIndex={-1} aria-hidden="true" autoComplete="off" name="website" value={v.website} onChange={(e) => set('website', e.target.value)} className="absolute -left-[9999px] w-px h-px" />
        <label className="flex gap-3 mt-3.5 cursor-pointer">
          <input id={`${pre}-agree`} type="checkbox" checked={v.agree} onChange={(e) => set('agree', e.target.checked)} className="mt-0.5 w-5 h-5 shrink-0 accent-[#FF5500]" />
          <span className="font-body text-[12.5px] leading-[1.45] text-[#5E564D]">
            I agree to EGL Marketing&apos;s <a href="/terms" target="_blank" className="underline text-[#080808]">Terms &amp; Conditions</a> and <a href="/privacy" target="_blank" className="underline text-[#080808]">Privacy Policy</a>, and to receive text messages about my inquiry, appointments and services, plus occasional marketing updates. Msg frequency varies. Msg &amp; data rates may apply. Reply HELP for help, STOP to opt out.
          </span>
        </label>
        {wrong.agree && <p className="font-body text-[14px] text-[#B3261E] mt-1.5">{wrong.agree}</p>}
        <button type="submit" disabled={busy} className="mt-4 w-full min-h-[58px] inline-flex items-center justify-center gap-2 rounded-xl bg-inferno text-void font-display text-[26px] tracking-wide transition-colors hover:bg-blaze disabled:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#080808] focus-visible:outline-offset-2">
          {busy ? 'One second...' : <>Pick my audit time <ArrowRight aria-hidden className="w-6 h-6" /></>}
        </button>
        <div className="mt-auto -mb-2 h-[44px]">{back(true)}</div>
        {failed && <p role="alert" className="font-body text-[14px] text-[#B3261E] mt-2">That didn&apos;t go through. Try again, or call or text us at (860) 200-3455.</p>}
      </form>
      </div>
    </div>
  )
}
