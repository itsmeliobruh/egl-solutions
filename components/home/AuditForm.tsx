'use client'

import Script from 'next/script'
import { useRef, useState } from 'react'
import { ArrowLeft, Car, HeartPulse, House, Plus, Scissors, Utensils, type LucideIcon } from 'lucide-react'

// Two quick steps (Melio, 2026-12-30). Step 1 is ours: tap the kind of business. Step 2 is still GoHighLevel's own form
// ("Main: Website Form"), with the answer filled in through its `business_industry` field, so every lead, alert and the jump
// to the calendar work the way they always did. Its dark look is the form's Custom CSS in GoHighLevel.
const FORM = 'https://api.leadconnectorhq.com/widget/form/wBCLWyveluv1QqGnAKzL'
// What a link can carry into the form: where the person came from, and the service they pressed.
const CARRY = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'services_interested']

const KINDS: { name: string; Icon: LucideIcon }[] = [
  { name: 'Home services', Icon: House },
  { name: 'Health & wellness', Icon: HeartPulse },
  { name: 'Beauty', Icon: Scissors },
  { name: 'Food & drinks', Icon: Utensils },
  { name: 'Auto', Icon: Car },
  { name: 'Something else', Icon: Plus },
]

export default function AuditForm({ id }: { id?: string }) {
  const [src, setSrc] = useState(''), box = useRef<HTMLDivElement>(null)

  const pick = (kind: string) => {
    const here = new URLSearchParams(window.location.search), q = new URLSearchParams()
    if (kind !== 'Something else') q.set('business_industry', kind)
    for (const k of CARRY) { const v = here.get(k); if (v) q.set(k, v) }
    setSrc(`${q}` ? `${FORM}?${q}` : FORM)
    if ((box.current?.getBoundingClientRect().top ?? 100) < 80) box.current?.scrollIntoView({ block: 'start' })
  }

  return (
    <div ref={box} className="scroll-mt-24 w-full max-w-[460px] mx-auto rounded-[20px] border border-[#2A2622] bg-[#141210] p-5 sm:p-6 shadow-inferno" id={id} data-audit-form>
      <div className="flex items-center gap-3 min-h-[28px]">
        <div className="flex-1 grid grid-cols-2 gap-1.5" aria-hidden="true">
          <span className="h-1.5 rounded-full bg-inferno" />
          <span className={`h-1.5 rounded-full transition-colors ${src ? 'bg-inferno' : 'bg-[#2A2622]'}`} />
        </div>
        <span className="font-mono text-[12px] text-[#A9A197]">Step {src ? 2 : 1} of 2</span>
      </div>

      {!src ? (
        <>
          <h2 className="font-display text-[34px] leading-[1] tracking-wide text-bone mt-4">What kind of business do you run?</h2>
          <p className="font-body text-[15px] text-[#A9A197] mt-2">Tap one. Your audit is free, and you keep everything we find.</p>
          <div className="grid grid-cols-2 gap-2.5 mt-5">
            {KINDS.map(({ name, Icon }) => (
              <button
                key={name}
                type="button"
                onClick={() => pick(name)}
                className="group flex flex-col items-start gap-3 min-h-[92px] rounded-xl border border-[#39322D] bg-[#0B0A09] p-4 text-left font-body text-[15px] font-semibold text-bone transition-colors hover:border-inferno active:bg-[#1F1712] focus-visible:outline focus-visible:outline-2 focus-visible:outline-inferno focus-visible:outline-offset-2"
              >
                <Icon aria-hidden className="w-6 h-6 text-inferno" strokeWidth={2} />
                {name}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <h2 className="font-display text-[34px] leading-[1] tracking-wide text-bone mt-4">Where can we reach you?</h2>
          <button type="button" onClick={() => setSrc('')} className="inline-flex items-center gap-1.5 min-h-[44px] font-body text-[15px] text-[#A9A197] hover:text-bone">
            <ArrowLeft aria-hidden className="w-4 h-4" /> Change your business type
          </button>
          {/* As tall as the form at this width. Measure it again whenever the form changes in GoHighLevel: too short cuts off the button. */}
          <iframe src={src} id="inline-wBCLWyveluv1QqGnAKzL" data-form-id="wBCLWyveluv1QqGnAKzL" title="Main: Website Form" className="block w-full h-[668px] sm:h-[640px] border-0 bg-transparent" />
        </>
      )}
      {/* GoHighLevel's own script: it moves the whole page to the calendar once the form is sent. */}
      <Script src="https://link.msgsndr.com/js/form_embed.js" strategy="afterInteractive" />
    </div>
  )
}
