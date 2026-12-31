'use client'

import { ArrowUp, CheckCircle } from 'lucide-react'
import AuditForm from '@/components/home/AuditForm'

// Funnel content under the step-1 form (Melio, 2026-11-20: "this page needs to be a funnel,
// explaining everything, not just a form"). The form stays on top for people who are ready;
// everything below answers the questions of people who aren't yet.
const AUDIT_GETS = [
  { t: 'How you stack up', d: 'Your Facebook and Instagram, ads and videos, Google profile, reviews and website, side by side with the top businesses in your town.' },
  { t: 'Where customers slip away', d: 'The exact spots people find you, then pick someone else instead. We even test your form and phone live, the way a customer would.' },
  { t: 'A clear plan', d: "What we'd fix first, and the plan and price for your business if it makes sense." },
]
const AUDIT_STEPS = [
  { n: '01', t: 'Fill this out', d: 'One minute. Your name, your business and how to reach you.' },
  { n: '02', t: 'Pick a time', d: 'Choose a slot that works for you on the next screen.' },
  { n: '03', t: 'We walk you through it', d: 'About 45 minutes on a live screen-share. You keep the findings either way.' },
]
const AUDIT_TRUST = [
  { h: 'No contract', p: "Month to month, 30 days' notice. If we're not earning it, fire us." },
  { h: 'Ad spend stays yours', p: 'Your ad budget goes straight to Facebook, Instagram and Google. It never runs through us.' },
  { h: 'You own everything', p: 'Your domain, footage, ad account, Google profile and number. Leave and it all goes with you.' },
]
const AUDIT_FAQ = [
  { q: 'Is it really free?', a: 'Yes. No card, no catch. You keep everything we find.' },
  { q: 'Is this a sales call?', a: "Honestly? Partly. You get the full audit no matter what. If it looks like a fit, we'll show you the plan and price. If not, we'll tell you straight up." },
  { q: 'Do I need to prepare anything?', a: 'No. We do the research before the call. Just show up.' },
  { q: 'What do you actually do?', a: 'We film your business, run your Facebook and Instagram ads and keep your Google and website sharp, so more people book with you. Plans start at $1,500/month.' },
]

function AuditFunnel() {
  const label = 'font-mono text-[10px] text-[#FF5500] uppercase tracking-[0.22em] mb-3'
  const h2 = 'font-display text-3xl md:text-4xl text-white tracking-wide mb-6'
  return (
    <div className="mt-14 space-y-14">
      <section>
        <p className={label}>What you get</p>
        <h2 className={h2}>WHAT THE AUDIT SHOWS YOU</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {AUDIT_GETS.map((g) => (
            <div key={g.t} className="rounded-xl border border-[#2A2622] bg-[#141210] p-5">
              <CheckCircle size={18} className="text-[#FF5500] mb-3" />
              <h3 className="font-body font-semibold text-white mb-1">{g.t}</h3>
              <p className="font-body text-sm text-[#A9A197] leading-relaxed">{g.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <p className={label}>How it works</p>
        <h2 className={h2}>THREE STEPS, ABOUT AN HOUR TOTAL</h2>
        <div className="space-y-4">
          {AUDIT_STEPS.map((s) => (
            <div key={s.n} className="flex gap-4">
              <div className="w-11 h-11 rounded-full border-2 border-[#FF5500] flex items-center justify-center flex-shrink-0 bg-[#FF5500]/10">
                <span className="font-display text-sm text-[#FF5500] tracking-wider">{s.n}</span>
              </div>
              <div>
                <h3 className="font-display text-xl text-white tracking-wide">{s.t}</h3>
                <p className="font-body text-sm text-[#A9A197] leading-relaxed">{s.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <p className={label}>If it&apos;s a fit</p>
        <h2 className={h2}>NO LOCK-IN. NO GAMES.</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {AUDIT_TRUST.map((c) => (
            <div key={c.h} className="rounded-xl border border-[#2A2622] bg-[#141210] p-5">
              <h3 className="font-mono text-[12px] tracking-[0.12em] uppercase text-[#FF5500] mb-2">{c.h}</h3>
              <p className="font-body text-sm text-[#C9C2B8] leading-relaxed">{c.p}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <p className={label}>Questions</p>
        <h2 className={h2}>BEFORE YOU BOOK</h2>
        <div className="rounded-xl border border-[#2A2622] divide-y divide-[#2A2622]">
          {AUDIT_FAQ.map((f) => (
            <details key={f.q} className="group px-5 py-4">
              <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer flex justify-between items-center gap-4 font-body font-medium text-white">
                {f.q}
                <span className="text-[#FF5500] text-xl leading-none group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="font-body text-sm text-[#A9A197] leading-relaxed mt-3">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="text-center pb-4">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex w-full items-center justify-center gap-2 bg-[#FF5500] text-black font-display text-xl tracking-widest px-6 py-4 rounded hover:bg-[#CC4400] transition-colors"
        >
          <ArrowUp size={18} /> BOOK MY FREE AUDIT
        </button>
      </div>
    </div>
  )
}

// The form is EGL's own (Melio, 2026-12-30). It sends the lead to GoHighLevel, then opens the time picker on /schedule.
export default function BookingClient() {
  return (
    <main className="min-h-screen bg-[#080808]">
      <div className="max-w-3xl mx-auto px-4 pt-20 lg:pt-28 pb-8">
        <div className="text-center mb-6">
          <p className="font-mono text-[10px] text-[#FF5500] uppercase tracking-[0.22em] mb-3">
            Free local visibility audit
          </p>
          <h1 className="font-display text-4xl md:text-5xl text-white tracking-wide mb-3">
            SEE EXACTLY WHERE YOU&apos;RE LOSING CUSTOMERS
          </h1>
          <p className="font-body text-[#AAAAAA] text-sm max-w-md mx-auto">
            A free, no-pressure screen-share of your ads, content, Google profile and website, next to the top businesses in your town. Fill this out and we&apos;ll have it ready before your call.
          </p>
        </div>

        <AuditForm />

        <AuditFunnel />
      </div>
    </main>
  )
}
