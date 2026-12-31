'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, CalendarCheck, Check, ChevronDown, ChevronLeft, ChevronRight, Globe, Sun, Sunset } from 'lucide-react'

// EGL's own time picker (Melio, 2026-12-30), in the look of the audit form: tap a day on the month, tap a time, book it.
export type Person = { name: string; phone: string; email: string }
type Day = { day: string; times: string[] }
const HOME = 'America/New_York'
const COMMON: [string, string][] = [['America/New_York', 'Eastern time'], ['America/Chicago', 'Central time'], ['America/Denver', 'Mountain time'], ['America/Phoenix', 'Arizona time'], ['America/Los_Angeles', 'Pacific time'], ['America/Anchorage', 'Alaska time'], ['Pacific/Honolulu', 'Hawaii time']]
const show = (iso: string, zone: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-US', { timeZone: zone, ...o }).format(new Date(iso))
const zoneName = (z: string) => COMMON.find(([k]) => k === z)?.[1] ?? `${z.split('/').pop()?.replace(/_/g, ' ')} time`
// The visitor's own zone. One that keeps the same clock as a common one (Detroit, Indiana...) shows as that one.
function homeZone(): string {
  try {
    const z = Intl.DateTimeFormat().resolvedOptions().timeZone
    const same = (k: string) => ['2027-01-15T12:00:00Z', '2027-07-15T12:00:00Z'].every((d) => show(d, k, { dateStyle: 'short', timeStyle: 'short' }) === show(d, z, { dateStyle: 'short', timeStyle: 'short' }))
    return !z ? HOME : COMMON.find(([k]) => k === z)?.[0] ?? COMMON.find(([k]) => same(k))?.[0] ?? z
  } catch { return HOME }
}
const allZones = (): string[] => { try { return Intl.supportedValuesOf('timeZone') } catch { return [] } }
// Days are compared as yyyy-mm-dd in the visitor's zone. A month is yyyy-mm.
const ymd = (iso: string, zone: string) => new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso))
const monthPlus = (m: string, n: number) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1)).toISOString().slice(0, 7)
const monthName = (m: string) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long', year: 'numeric' }).format(new Date(`${m}-01T12:00:00Z`))
const PER_DAY = 3 // the calendar's own limit in GoHighLevel (Booking rules); change it here if it changes there
const COVER = ["Who's seeing you on Facebook, Instagram and Google", 'Your reviews and ads next to your top competitors', 'What happens to a lead after they reach out', 'Your #1 bottleneck and the first fix we\'d make']
const ring = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-inferno focus-visible:outline-offset-2'
const tile = (on: boolean) => `rounded-xl border font-body text-bone transition-colors hover:border-inferno ${ring} ${on ? 'border-inferno bg-[#1F1712]' : 'border-[#39322D] bg-[#0B0A09]'}`

export default function TimePicker({ who, fallback }: { who: Person; fallback: React.ReactNode }) {
  const [open, setOpen] = useState<string[] | null>(null), [pass, setPass] = useState(''), [zone, setZone] = useState(HOME), [zones, setZones] = useState<string[]>([]), [broken, setBroken] = useState(false), [day, setDay] = useState(''), [part, setPart] = useState<'am' | 'pm'>('am'), [time, setTime] = useState(''), [busy, setBusy] = useState(false), [step, setStep] = useState<1 | 2 | 3>(1), [month, setMonth] = useState('')
  const [me, setMe] = useState(who), [edit, setEdit] = useState(!who.name || !who.phone || !who.email), [sure, setSure] = useState(false), [note, setNote] = useState('')
  const first = who.name.trim().split(' ')[0].slice(0, 20)

  const at = (iso: string, o: Intl.DateTimeFormatOptions) => show(iso, zone, o), clock = (iso: string) => at(iso, { hour: 'numeric', minute: '2-digit' })
  const dayOf = (iso: string, z = zone) => ymd(iso, z), early = (iso: string, z = zone) => Number(show(iso, z, { hour: 'numeric', hourCycle: 'h23' })) < 12

  // Open times come as moments, so they can be put under the right day for whoever is looking.
  const load = useCallback((z: string, fresh = false) => fetch(`/api/times${fresh ? '?fresh=1' : ''}`).then((r) => (r.ok ? r.json() : Promise.reject())).then((x: { days: Day[]; ticket: string }) => {
    const all = x.days.flatMap((d) => d.times)
    setOpen(all); setPass(x.ticket)
    if (all[0]) { setDay(''); setMonth(ymd(all[0], z).slice(0, 7)) }
  }).catch(() => setBroken(true)), [])
  useEffect(() => {
    const t = setTimeout(() => { const z = homeZone(); setZone(z); setZones(allZones()); load(z) })
    return () => clearTimeout(t)
  }, [load])

  const days = useMemo(() => {
    if (!open) return null
    const by = new Map<string, string[]>()
    for (const t of open) { const d = ymd(t, zone); by.set(d, [...(by.get(d) ?? []), t]) }
    return [...by].map(([d, times]): Day => ({ day: d, times }))
  }, [open, zone])

  if (broken) return <>{fallback}</>
  const now = days?.find((d) => d.day === day), am = now?.times.filter((t) => early(t)) ?? [], pm = now?.times.filter((t) => !early(t)) ?? [], list = part === 'am' ? am : pm
  const choose = (d: Day) => { setDay(d.day); setTime(''); setPart(d.times.some((t) => early(t)) ? 'am' : 'pm'); go(2) }
  // From the month we are in to the last one with an open day.
  const today = ymd(new Date().toISOString(), zone), firstMonth = today.slice(0, 7), lastMonth = days?.length ? days[days.length - 1].day.slice(0, 7) : firstMonth
  const dates = month ? [...Array<null>(new Date(`${month}-01T12:00:00Z`).getUTCDay()).fill(null), ...Array.from({ length: new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7), 0)).getUTCDate() }, (_, n) => `${month}-${String(n + 1).padStart(2, '0')}`)] : []
  const cells = [...dates, ...Array<null>(Math.max(0, 42 - dates.length)).fill(null)] // always 6 rows, so the card keeps its size
  // A picked time stays picked in another zone: it is the same moment, just under its new day and hour.
  const rezone = (z: string) => {
    const keep = time || now?.times[0] || open?.[0]
    setZone(z)
    if (keep) { setDay(dayOf(keep, z)); setMonth(dayOf(keep, z).slice(0, 7)); setPart(early(keep, z) ? 'am' : 'pm') }
  }

  const go = (to: 1 | 2 | 3) => { setStep(to); setNote(''); window.scrollTo({ top: 0, behavior: 'instant' }) }
  const book = async () => {
    if (me.name.trim().length < 2 || me.phone.replace(/\D/g, '').length < 10 || !/^\S+@\S+\.\S{2,}$/.test(me.email.trim())) { setEdit(true); setNote('Check your name, phone and email.'); return }
    if (!sure) { setNote("Tick the box so we know you're coming."); return }
    setNote(''); setBusy(true)
    try {
      const r = await fetch('/api/book', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...me, time, sure, zone, ticket: pass }) })
      const x = await r.json()
      if (x.ok) {
        // The reschedule link goes last and as it is: the thank-you page reads everything after "reschedule=".
        const q = new URLSearchParams({ full_name: me.name.trim(), phone_raw: me.phone.trim(), email: me.email.trim(), appt_date: x.date, appt_time: x.time })
        window.location.assign(`/thank-you?${q}&reschedule=${x.change}`)
        return
      }
      if (x.why === 'taken') { setTime(''); await load(zone, true); setStep(1); setNote('Someone just took that time. Pick another one.') }
      else if (x.why === 'details') { setEdit(true); setNote('Check your name, phone and email.') }
      else if (x.why === 'stale') { const r2 = await fetch('/api/times'); if (r2.ok) setPass((await r2.json()).ticket); setNote('This page was open a while. Wait a few seconds and press it again.') }
      else throw new Error()
    } catch { setNote("That didn't go through. Try again, or call or text us at (860) 200-3455.") }
    setBusy(false)
  }
  const card = (at: 1 | 2 | 3) => `[grid-area:1/1] min-w-0 flex flex-col rounded-[20px] p-4 sm:p-6 shadow-inferno ${at === step ? '' : 'invisible'}`

  return (
    <div className="grid gap-8 lg:grid-cols-[460px_1fr] lg:gap-14 items-center">
      <div className="w-full max-w-[460px] mx-auto grid">
      <section aria-hidden={step !== 1} className={`${card(1)} border border-[#2A2622] bg-[#141210]`}>
        <div className="flex items-center justify-between">
          <p className="font-display text-[25px] leading-none tracking-wide text-inferno">Free Local Visibility Audit</p>
          <span className="font-mono text-[12px] text-[#A9A197]">Last step</span>
        </div>
        <h1 className="font-display text-[34px] leading-[1] tracking-wide text-bone mt-4">{first ? `${first}, pick your day` : 'Pick your day'}</h1>
        <p className="font-body text-[15px] text-[#A9A197] mt-2">45 minutes on Google Meet. No pressure.</p>

        {!days && <p role="status" className="font-body text-[15px] text-[#A9A197] h-[330px] grid place-items-center">Finding open times...</p>}
        {days && !days.length && <p className="font-body text-[16px] text-bone py-10">No open times online right now. Call or text us at <a href="tel:+18602003455" className="text-inferno underline">(860) 200-3455</a> and we&apos;ll find one.</p>}
        {!!days?.length && (
          <>
            {step === 1 && note && <p role="alert" className="font-body text-[15px] text-inferno mt-3">{note}</p>}
            <div className="flex items-center justify-between mt-3">
              <button type="button" aria-label="Month before" disabled={month <= firstMonth} onClick={() => setMonth(monthPlus(month, -1))} className={`w-11 h-11 grid place-items-center rounded-lg text-bone disabled:opacity-25 ${ring}`}><ChevronLeft aria-hidden className="w-5 h-5" /></button>
              <p aria-live="polite" className="font-display text-[26px] leading-none tracking-wide text-bone">{monthName(month)}</p>
              <button type="button" aria-label="Month after" disabled={month >= lastMonth} onClick={() => setMonth(monthPlus(month, 1))} className={`w-11 h-11 grid place-items-center rounded-lg text-bone disabled:opacity-25 ${ring}`}><ChevronRight aria-hidden className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-7 gap-1 mt-1 text-center" role="group" aria-label="Day">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((x) => <span key={x} aria-hidden className="font-body text-[12.5px] text-[#A9A197] pb-1">{x}</span>)}
              {cells.map((c, n) => {
                const d = c && days.find((x) => x.day === c)
                if (!c) return <span key={n} className="h-[40px] sm:h-[44px]" />
                return d
                  ? <button key={c} type="button" onClick={() => choose(d)} aria-pressed={c === day} aria-label={at(d.times[0], { weekday: 'long', month: 'long', day: 'numeric' })} className={`h-[40px] sm:h-[44px] rounded-lg bg-inferno text-void font-body text-[17px] font-bold transition-colors hover:bg-blaze ${ring} ${c === day ? 'ring-2 ring-bone' : ''}`}>{+c.slice(8)}</button>
                  : <span key={c} className={`h-[40px] sm:h-[44px] grid place-items-center rounded-lg font-body text-[15px] text-[#6F675E] line-through ${c === today ? 'border border-[#39322D]' : ''}`}>{+c.slice(8)}</span>
              })}
            </div>
            <div className="mt-auto pt-4">
              <p className="rounded-xl border border-[#39322D] bg-[#0B0A09] px-4 py-3 font-body text-[15px] text-bone"><span className="font-semibold text-inferno">Only {days.length} {days.length === 1 ? 'day' : 'days'} open right now.</span> We take {PER_DAY} audits a day, max.</p>
            </div>
          </>
        )}
      </section>

      <section aria-hidden={step !== 2} className={`${card(2)} border border-[#2A2622] bg-[#141210]`}>
        <div className="flex items-center justify-between">
          <p className="font-display text-[25px] leading-none tracking-wide text-inferno">Free Local Visibility Audit</p>
          <span className="font-mono text-[12px] text-[#A9A197]">Last step</span>
        </div>
        {now && (
          <>
            <button type="button" onClick={() => go(1)} className={`mt-4 w-full h-[46px] inline-flex items-center justify-center gap-2 rounded-xl border border-inferno font-body text-[16px] font-semibold text-bone transition-colors hover:bg-[#1F1712] ${ring}`}><ArrowLeft aria-hidden className="w-5 h-5 text-inferno" /> Back to calendar</button>
            <h2 className="font-display text-[34px] leading-[1] tracking-wide text-bone mt-4">{at(now.times[0], { weekday: 'long', month: 'short', day: 'numeric' })}</h2>
            <div className="grid grid-cols-2 gap-1 mt-3 rounded-xl bg-[#0B0A09] border border-[#2A2622] p-1" role="group" aria-label="Part of the day">
              {([['am', 'Morning', Sun, am.length], ['pm', 'Afternoon', Sunset, pm.length]] as const).map(([k, name, Icon, n]) => (
                <button key={k} type="button" disabled={!n} onClick={() => { setPart(k); setTime('') }} aria-pressed={part === k} className={`h-[44px] rounded-lg inline-flex items-center justify-center gap-2 font-body text-[15px] font-semibold disabled:opacity-40 ${ring} ${part === k ? 'bg-[#2A2622] text-bone' : 'text-[#A9A197] hover:text-bone'}`}>
                  <Icon aria-hidden className={`w-4 h-4 ${part === k ? 'text-inferno' : ''}`} />{name}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2 mt-3 content-start min-h-[200px] max-h-[254px] overflow-y-auto" role="group" aria-label="Time">
              {list.map((t) => <button key={t} type="button" onClick={() => { setTime(t); setNote('') }} aria-pressed={t === time} className={`${tile(t === time)} h-[44px] text-[15px] font-semibold`}>{clock(t)}</button>)}
            </div>
            <label className={`relative mt-3 mb-3 flex w-fit items-center gap-2 h-[44px] rounded-lg px-2 font-body text-[14px] text-[#A9A197] hover:text-bone focus-within:outline focus-within:outline-2 focus-within:outline-inferno`}>
              <Globe aria-hidden className="w-4 h-4 text-inferno" /> Times are in <span className="font-semibold text-bone underline underline-offset-4">{zoneName(zone)}</span><ChevronDown aria-hidden className="w-4 h-4" />
              <select aria-label="Time zone" value={zone} onChange={(e) => rezone(e.target.value)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-[16px] text-[#080808]">
                <optgroup label="Common">
                  {!COMMON.some(([k]) => k === zone) && <option value={zone}>{zoneName(zone)}</option>}
                  {COMMON.map(([k, name]) => <option key={k} value={k}>{name}</option>)}
                </optgroup>
                <optgroup label="Everywhere else">
                  {zones.filter((z) => z !== zone && !COMMON.some(([k]) => k === z)).map((z) => <option key={z} value={z}>{z.replace(/_/g, ' ')}</option>)}
                </optgroup>
              </select>
            </label>
            <button type="button" disabled={!time} onClick={() => go(3)} className={`mt-auto w-full min-h-[56px] inline-flex items-center justify-center gap-2 rounded-xl bg-inferno text-void font-display text-[25px] tracking-wide transition-colors hover:bg-blaze disabled:bg-[#2A2622] disabled:text-[#A9A197] ${ring}`}>
              {time ? <>{at(time, { weekday: 'long' })} at {clock(time)} <ArrowRight aria-hidden className="w-6 h-6" /></> : 'Tap a time'}
            </button>
          </>
        )}
      </section>

      <section aria-hidden={step !== 3} className={`${card(3)} border border-[#F5F0E8] bg-[#F5F0E8]`}>
        <div className="flex items-center justify-between">
          <p className="font-display text-[25px] leading-none tracking-wide text-[#C23F00]">Free Local Visibility Audit</p>
          <span className="font-mono text-[12px] text-[#5E564D]">Last step</span>
        </div>
        <button type="button" onClick={() => go(2)} className={`mt-4 w-full h-[46px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#C23F00] bg-white font-body text-[16px] font-semibold text-[#080808] transition-colors hover:bg-[#FFF6EF] ${ring}`}><ArrowLeft aria-hidden className="w-5 h-5 text-[#C23F00]" /> Back to times</button>
        <h2 className="font-display text-[34px] leading-[1] tracking-wide text-[#080808] mt-4">Does this look right?</h2>
        {time && (
          <div className="flex items-center gap-3 mt-4 rounded-xl bg-[#141210] p-4">
            <CalendarCheck aria-hidden className="w-7 h-7 shrink-0 text-inferno" />
            <div className="min-w-0">
              <p className="font-display text-[26px] leading-none tracking-wide text-bone">{at(time, { weekday: 'long', month: 'short', day: 'numeric' })}</p>
              <p className="font-body text-[15px] text-[#A9A197] mt-1">{clock(time)} {zoneName(zone)}, 45 minutes</p>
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
