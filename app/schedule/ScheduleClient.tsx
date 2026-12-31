'use client'

import { useSearchParams } from 'next/navigation'
import Script from 'next/script'
import { CheckCircle, ChevronRight } from 'lucide-react'
import ScaledGHLEmbed from '@/components/shared/ScaledGHLEmbed'
import TimePicker from './TimePicker'
import OfferDetails, { type OfferDetailsContent } from '@/components/shared/OfferDetails'

// Audit details (moved out of the GHL calendar, whose title/description/details
// toggles are off as of 2026-11-20). Another landing page can pass its own.
const AUDIT_DETAILS: OfferDetailsContent = {
  intro: "Before we talk, we look at your business and what you sent us. On the call we'll find what's costing you customers:",
  bullets: [
    'Your numbers: leads, customers, and what each one is worth',
    "Who's seeing you on Facebook, Instagram and Google right now",
    "Your reviews and ads next to your top competitors'",
    'A live test of your form and phone, the way a customer reaches you',
    'What happens to a lead after they reach out',
    'Your #1 bottleneck, what it costs you, and the first fix we\'d make',
  ],
  outro: "No pressure. You keep the findings either way. If it makes sense, we'll show you how we'd fix it.",
}

const GHL_CALENDAR_BASE = 'https://api.leadconnectorhq.com/widget/booking/wFGbFB8J86G1btPMNuPz'

// Vertical space (px) taken up by everything on screen besides the embed
// itself — navbar + section padding + heading block + step indicator —
// so the calendar scales to fill exactly what's left and the whole page
// fits without scrolling.
const RESERVED = 460

export default function ScheduleClient() {
  const params = useSearchParams()

  // Build calendar URL with all passed params forwarded into the iframe src
  const calendarUrl = (() => {
    const p = new URLSearchParams()
    const name  = params.get('full_name') || params.get('name') || ''
    const email = params.get('email') || ''
    const phone = params.get('phone') || params.get('phone_raw') || ''
    const service = params.get('services_interested') || ''
    // GHL's booking form only prefills its name field from `full_name`.
    if (name)    p.set('full_name', name)
    if (email)   p.set('email', email)
    if (phone)   p.set('phone', phone)
    if (service) p.set('notes', service)
    // Forward UTM tags (e.g. from the business card QR) so GHL keeps the source.
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
      const v = params.get(key)
      if (v) p.set(key, v)
    }
    const qs = p.toString()
    return qs ? `${GHL_CALENDAR_BASE}?${qs}` : GHL_CALENDAR_BASE
  })()

  const old = (
    <main className="min-h-screen bg-[#080808]">
      <div className="max-w-3xl mx-auto px-4 pt-20 pb-8">

        {/* Header */}
        <div className="text-center mb-6">
          <p className="font-mono text-[10px] text-[#FF5500] uppercase tracking-[0.22em] mb-3">
            Step 2 of 2
          </p>
          <h1 className="font-display text-4xl md:text-5xl text-white tracking-wide mb-3">
            PICK YOUR AUDIT TIME
          </h1>
          <p className="font-body text-[#AAAAAA] text-sm max-w-md mx-auto mb-2">
            Choose a time that works for you. Plan on about 45 minutes: we&apos;ll walk through your audit together, with no pressure.
          </p>
          <OfferDetails {...AUDIT_DETAILS} />
          <span className="inline-flex items-center gap-2 bg-[#FF5500]/10 border border-[#FF5500]/30 rounded-full px-4 py-1.5">
            <span className="w-2 h-2 rounded-full bg-[#FF5500] animate-pulse" />
            <span className="font-mono text-[10px] text-[#FF5500] uppercase tracking-[0.18em]">
              FREE LOCAL VISIBILITY AUDIT
            </span>
          </span>
        </div>

        {/* Step indicator above calendar */}
        <div className="flex items-center justify-center gap-2 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold bg-[#FF5500]/20 text-[#FF5500]">
              <CheckCircle size={14} />
            </div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#666]">Your Info</span>
          </div>
          <ChevronRight size={14} className="text-[#444]" />
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold bg-[#FF5500] text-white">
              2
            </div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-white">Pick a Time</span>
          </div>
        </div>

        <ScaledGHLEmbed
          src={calendarUrl}
          iframeId="inline-wFGbFB8J86G1btPMNuPz"
          title="Schedule a call with EGL Marketing"
          // Measured 2026-11-18 (GHL no longer reports height): desktop
          // ~990px max; phone up to ~1395px (time-slot list). 700 cut it off.
          fallbackHeight={1000}
          mobileFallbackHeight={1420}
          scaleToFit={false}
          reservedSpace={RESERVED}
        />

      </div>

      <Script src="https://link.msgsndr.com/js/form_embed.js" strategy="afterInteractive" />
    </main>
  )
  const who = { name: params.get('full_name') || params.get('name') || '', phone: params.get('phone') || params.get('phone_raw') || '', email: params.get('email') || '' }
  return (
    <main className="min-h-screen bg-[#080808]">
      <div className="max-w-5xl mx-auto px-5 pt-[76px] lg:pt-28 pb-14"><TimePicker who={who} fallback={old} /></div>
    </main>
  )
}
