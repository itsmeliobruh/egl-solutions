'use client'

import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, CalendarCheck, Check, Sun, Sunset } from 'lucide-react'

// EGL's own time picker (Melio, 2026-12-30), in the look of the audit form: tap a day, tap a time, book it.
export type Person = { name: string; phone: string; email: string }
type Day = { day: string; times: string[] }
const ZONE = 'America/New_York'
const at = (iso: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-US', { timeZone: ZONE, ...o }).format(new Date(iso))
const clock = (iso: string) => at(iso, { hour: 'numeric', minute: '2-digit' })
const early = (iso: string) => Number(at(iso, { hour: 'numeric', hourCycle: 'h23' })) < 12
const COVER = ["Who's seeing you on Facebook, Instagram and Google", 'Your reviews and ads next to your top competitors', 'What happens to a lead after they reach out', 'Your #1 bottleneck and the first fix we\'d make']
const ring = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-inferno focus-visible:outline-offset-2'
const tile = (on: boolean) => `rounded-xl border font-body text-bone transition-colors hover:border-inferno ${ring} ${on ? 'border-inferno bg-[#1F1712]' : 'border-[#39322D] bg-[#0B0A09]'}`

export default function TimePicker({ who, fallback }: { who: Person; fallback: React.ReactNode }) {
  const [days, setDays] = useState<Day[] | null>(null), [broken, setBroken] = useState(false), [day, setDay] = useState(''), [part, setPart] = useState<'am' | 'pm'>('am'), [time, setTime] = useState(''), [busy, setBusy] = useState(false), [step, setStep] = useState<1 | 2>(1)
  const [me, setMe] = useState(who), [edit, setEdit] = useState(!who.name || !who.phone || !who.email), [sure, setSure] = useState(false), [note, setNote] = useState('')
  const first = who.name.trim().split(' ')[0].slice(0, 20)

  const load = useCallback(() => fetch('/api/times').then((r) => (r.ok ? r.json() : Promise.reject())).then((x: { days: Day[] }) => {
    setDays(x.days)
    if (x.days[0]) { setDay(x.days[0].day); setPart(x.days[0].times.some(early) ? 'am' : 'pm') }
  }).catch(() => setBroken(true)), [])
  useEffect(() => { load() }, [load])

  if (broken) return <>{fallback}</>
  const now = days?.find((d) => d.day === day), am = now?.times.filter(early) ?? [], pm = now?.times.filter((t) => !early(t)) ?? [], list = part === 'am' ? am : pm
  const choose = (d: Day) => { setDay(d.day); setTime(''); if (!d.times.some((t) => early(t) === (part === 'am'))) setPart(part === 'am' ? 'pm' : 'am') }

  const go = (to: 1 | 2) => { setStep(to); setNote(''); window.scrollTo({ top: 0, behavior: 'instant' }) }
  const book = async () => {
    if (me.name.trim().length < 2 || me.phone.replace(/\D/g, '').length < 10 || !/^\S+@\S+\.\S{2,}$/.test(me.email.trim())) { setEdit(true); setNote('Check your name, phone and email.'); return }
    if (!sure) { setNote("Tick the box so we know you're coming."); return }
    setNote(''); setBusy(true)
    try {
      const r = await fetch('/api/book', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...me, time, sure }) })
      const x = await r.json()
      if (x.ok) {
        // The reschedule link goes last and as it is: the thank-you page reads everything after "reschedule=".
        const q = new URLSearchParams({ full_name: me.name.trim(), phone_raw: me.phone.trim(), email: me.email.trim(), appt_date: x.date, appt_time: x.time })
        window.location.assign(`/thank-you?${q}&reschedule=${x.change}`)
        return
      }
      if (x.why === 'taken') { setTime(''); await load(); setStep(1); setNote('Someone just took that time. Pick another one.') }
      else if (x.why === 'details') { setEdit(true); setNote('Check your name, phone and email.') }
      else throw new Error()
    } catch { setNote("That didn't go through. Try again, or call or text us at (860) 200-3455.") }
    setBusy(false)
  }
  const card = (at: 1 | 2) => `[grid-area:1/1] min-w-0 flex flex-col rounded-[20px] p-4 sm:p-6 shadow-inferno ${at === step ? '' : 'invisible'}`

  return (
    <div className="grid gap-8 lg:grid-cols-[460px_1fr] lg:gap-14 items-center">
      <div className="w-full max-w-[460px] mx-auto grid">
      <section aria-hidden={step !== 1} className={`${card(1)} border border-[#2A2622] bg-[#141210]`}>
        <div className="flex items-center justify-between">
          <p className="font-display text-[25px] leading-none tracking-wide text-inferno">Free Local Visibility Audit</p>
          <span className="font-mono text-[12px] text-[#A9A197]">Last step</span>
        </div>
        <h1 className="font-display text-[34px] leading-[1] tracking-wide text-bone mt-4">{first ? `${first}, pick your time` : 'Pick your time'}</h1>
        <p className="font-body text-[15px] text-[#A9A197] mt-2">About 45 minutes on Google Meet. No pressure.</p>

        {!days && <p role="status" className="font-body text-[15px] text-[#A9A197] h-[330px] grid place-items-center">Finding open times...</p>}
        {days && !days.length && <p className="font-body text-[16px] text-bone py-10">No open times online right now. Call or text us at <a href="tel:+18602003455" className="text-inferno underline">(860) 200-3455</a> and we&apos;ll find one.</p>}
        {!!days?.length && (
          <>
            {step === 1 && note && <p role="alert" className="font-body text-[15px] text-inferno mt-3">{note}</p>}
            <div className="grid grid-cols-3 gap-2 mt-4" role="group" aria-label="Day">
              {days.slice(0, 6).map((d) => (
                <button key={d.day} type="button" onClick={() => choose(d)} aria-pressed={d.day === day} className={`${tile(d.day === day)} py-3 text-center`}>
                  <span className="block text-[14px] text-[#A9A197]">{at(d.times[0], { weekday: 'short' })}</span>
                  <span className="block font-display text-[26px] leading-tight tracking-wide">{at(d.times[0], { month: 'short', day: 'numeric' })}</span>
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-1 mt-3 rounded-xl bg-[#0B0A09] border border-[#2A2622] p-1" role="group" aria-label="Part of the day">
              {([['am', 'Morning', Sun, am.length], ['pm', 'Afternoon', Sunset, pm.length]] as const).map(([k, name, Icon, n]) => (
                <button key={k} type="button" disabled={!n} onClick={() => { setPart(k); setTime('') }} aria-pressed={part === k} className={`h-[44px] rounded-lg inline-flex items-center justify-center gap-2 font-body text-[15px] font-semibold disabled:opacity-40 ${ring} ${part === k ? 'bg-[#2A2622] text-bone' : 'text-[#A9A197] hover:text-bone'}`}>
                  <Icon aria-hidden className={`w-4 h-4 ${part === k ? 'text-inferno' : ''}`} />{name}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2 mt-3 content-start min-h-[200px]" role="group" aria-label="Time">
              {list.map((t) => <button key={t} type="button" onClick={() => { setTime(t); setNote('') }} aria-pressed={t === time} className={`${tile(t === time)} h-[44px] text-[15px] font-semibold`}>{clock(t)}</button>)}
            </div>
            <button type="button" disabled={!time} onClick={() => go(2)} className={`mt-4 w-full min-h-[56px] inline-flex items-center justify-center gap-2 rounded-xl bg-inferno text-void font-display text-[25px] tracking-wide transition-colors hover:bg-blaze disabled:bg-[#2A2622] disabled:text-[#A9A197] ${ring}`}>
              {time ? <>{at(time, { weekday: 'long' })} at {clock(time)} <ArrowRight aria-hidden className="w-6 h-6" /></> : 'Tap a time'}
            </button>
            <p className="font-body text-[13px] text-[#A9A197] text-center mt-2.5">Times are Eastern (Connecticut).</p>
          </>
        )}
      </section>

      <section aria-hidden={step !== 2} className={`${card(2)} border border-[#F5F0E8] bg-[#F5F0E8]`}>
        <div className="flex items-center justify-between">
          <p className="font-display text-[25px] leading-none tracking-wide text-[#C23F00]">Free Local Visibility Audit</p>
          <span className="font-mono text-[12px] text-[#5E564D]">Last step</span>
        </div>
        <h2 className="font-display text-[34px] leading-[1] tracking-wide text-[#080808] mt-4">Does this look right?</h2>
        {time && (
          <div className="flex items-center gap-3 mt-4 rounded-xl bg-[#141210] p-4">
            <CalendarCheck aria-hidden className="w-7 h-7 shrink-0 text-inferno" />
            <div className="min-w-0">
              <p className="font-display text-[26px] leading-none tracking-wide text-bone">{at(time, { weekday: 'long', month: 'short', day: 'numeric' })}</p>
              <p className="font-body text-[15px] text-[#A9A197] mt-1">{clock(time)} Eastern, about 45 minutes</p>
            </div>
          </div>
        )}
        {edit ? (
          <div className="mt-4 space-y-2.5">
            {([['name', 'Your name', 'name', 'text'], ['phone', 'Cell phone', 'tel', 'tel'], ['email', 'Email', 'email', 'email']] as const).map(([k, label, auto, type]) => (
              <label key={k} className="block font-body text-[14.5px] font-semibold text-[#080808]">{label}
                <input value={me[k]} type={type} autoComplete={auto} onChange={(e) => setMe((was) => ({ ...was, [k]: e.target.value }))} className="mt-1 w-full h-[44px] rounded-xl border border-[#D8CDBD] bg-white px-3 font-normal text-[16px] outline-none focus:border-inferno focus:shadow-[0_0_0_3px_rgba(255,85,0,.18)]" />
              </label>
            ))}
          </div>
        ) : (
          <div className="flex items-start justify-between gap-3 mt-4 rounded-xl border border-[#D8CDBD] bg-white p-4">
            <div className="min-w-0 font-body text-[16px] leading-[1.6] text-[#080808]">
              <p className="font-semibold">{me.name}</p><p>{me.phone}</p><p className="break-all">{me.email}</p>
            </div>
            <button type="button" onClick={() => setEdit(true)} className="shrink-0 -my-2 min-h-[44px] pl-2 font-body text-[15px] font-semibold text-[#C23F00] underline">Change</button>
          </div>
        )}
        <label className="flex gap-3 mt-4 cursor-pointer">
          <input type="checkbox" checked={sure} onChange={(e) => { setSure(e.target.checked); setNote('') }} className="mt-0.5 w-5 h-5 shrink-0 accent-[#FF5500]" />
          <span className="font-body text-[15px] leading-[1.45] text-[#080808]">My info is right and I&apos;m committing to showing up to this call.</span>
        </label>
        <div className="mt-auto pt-4">
          {note && <p role="alert" className="font-body text-[14px] text-[#B3261E] mb-2">{note}</p>}
          <button type="button" onClick={book} disabled={busy} className={`disabled:opacity-70 w-full min-h-[56px] inline-flex items-center justify-center gap-2 rounded-xl bg-inferno text-void font-display text-[26px] tracking-wide transition-colors hover:bg-blaze ${ring}`}>{busy ? 'Booking it...' : <>Book my audit <ArrowRight aria-hidden className="w-6 h-6" /></>}</button>
          <button type="button" onClick={() => go(1)} className="mt-1 -mb-2 inline-flex items-center gap-1.5 min-h-[44px] pr-3 font-body text-[15px] text-[#5E564D] hover:text-[#080808]"><ArrowLeft aria-hidden className="w-4 h-4" /> Pick another time</button>
        </div>
      </section>
      </div>

      <section className="w-full max-w-[460px] mx-auto lg:mx-0">
        <h2 className="font-display text-[30px] lg:text-[46px] leading-[1] tracking-wide text-bone">What we&apos;ll cover</h2>
        <ul className="mt-4 lg:mt-6 space-y-3 lg:space-y-4">
          {COVER.map((x) => <li key={x} className="flex gap-3 font-body text-[15px] lg:text-[17px] text-bone"><Check aria-hidden strokeWidth={3} className="mt-1 w-4 h-4 shrink-0 text-inferno" />{x}</li>)}
        </ul>
        <p className="mt-5 font-body text-[15px] text-[#A9A197]">You keep the findings either way.</p>
      </section>
    </div>
  )
}
