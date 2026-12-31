'use client'

import { useRef } from 'react'
import { motion } from 'framer-motion'
import AuditForm from '@/components/home/AuditForm'
import ChatCTACard from '@/components/shared/ChatCTACard'
import { LEAD_FORM_ENABLED, openChatWidget } from '@/lib/siteConfig'
import ScrollArrows from '@/components/shared/ScrollArrows'
import type { HeroData } from '@/lib/types'

const DEFAULTS: HeroData = {
  badgeText: '',
  headlineL1: 'SEE WHY',
  headlineL2: 'CUSTOMERS',
  headlineL3prefix: 'CALL',
  headlineL3outline: 'YOUR',
  headlineL4: 'COMPETITORS',
  headlineL5: 'INSTEAD OF YOU.',
  subtext: 'Most Connecticut local businesses lose customers every week to competitors who show up first on Facebook, Instagram and Google. We fix that: we film your business, run your ads and keep your Google and website sharp, so the people who see you book with you.',
  ctaPrimary: '⚡ GET MY FREE LOCAL VISIBILITY AUDIT',
  ctaSecondary: 'VIEW PRICING',
}

// Hero copy lives here in code.
export default function Hero(_props: { data?: HeroData | null }) {
  const d = DEFAULTS
  // The desktop form card is scaled to exactly this block's height so the two columns line up.
  const textBlockRef = useRef<HTMLDivElement>(null)

  const scrollToForm = () => {
    if (!LEAD_FORM_ENABLED && openChatWidget()) return
    document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const scrollToPricing = () => {
    document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const scrollToProcess = () => {
    document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section className="relative overflow-hidden supports-[overflow:clip]:overflow-clip bg-void border-t border-[#1E1B18]" aria-label="Hero section">
      <div
        className="absolute left-0 top-0 bottom-0 w-1.5 z-10"
        style={{ background: 'linear-gradient(180deg, #FF5500, #CC3300)' }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 800px 600px at 95% 60%, rgba(255,85,0,0.18), transparent 65%)' }}
        aria-hidden="true"
      />
      <div className="noise-overlay" aria-hidden="true" />
      <div className="absolute inset-0 grid-overlay opacity-50 pointer-events-none" aria-hidden="true" />

      <div className="relative z-10 max-w-7xl mx-auto px-5 lg:px-16 w-full pt-16 pb-10 lg:pt-28 lg:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div>
            <div ref={textBlockRef}>
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="font-display text-[clamp(32px,10vw,48px)] sm:text-6xl lg:text-7xl text-bone leading-tight tracking-wider mb-3"
            >
              {/* Phones: 4 lines with COMPETITORS on an orange bar. sm and up: natural wrap. */}
              {d.headlineL1} {d.headlineL2}
              <br className="sm:hidden" />{' '}
              {d.headlineL3prefix}{' '}
              <span className="text-transparent" style={{ WebkitTextStroke: '2px #FF5500' }}>
                {d.headlineL3outline}
              </span>
              <br className="sm:hidden" />{' '}
              <span className="bg-inferno text-void px-2 sm:bg-transparent sm:text-inferno sm:px-0">
                {d.headlineL4}
              </span>
              <br className="sm:hidden" />{' '}
              {d.headlineL5}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="font-body text-light/80 text-base lg:text-lg leading-relaxed mb-4 lg:mb-0 lg:max-w-lg"
            >
              {d.subtext}
            </motion.p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-3 mb-0"
            >
              <button
                onClick={scrollToForm}
                className="lg:hidden inline-flex items-center justify-center gap-2 bg-inferno text-black font-display text-base px-6 py-3 rounded tracking-widest hover:bg-scorch transition-colors shadow-inferno"
              >
                ⚡ GET MY FREE LOCAL VISIBILITY AUDIT
              </button>
              <span className="lg:hidden self-center font-mono text-xs text-muted uppercase tracking-[0.2em]">
                or
              </span>
              <button
                onClick={scrollToProcess}
                className="lg:hidden inline-flex items-center justify-center gap-2 border border-[#3A3320] text-bone font-display text-sm tracking-widest px-6 py-3 rounded transition-all hover:text-inferno hover:border-inferno hover:shadow-[0_0_20px_rgba(255,85,0,0.35)]"
              >
                SEE HOW IT WORKS ↓
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.4 }}
            >
              <ScrollArrows className="lg:hidden" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="lg:hidden"
            >
              {LEAD_FORM_ENABLED ? <AuditForm id="contact-form" /> : <ChatCTACard />}
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="hidden lg:block"
          >
            {LEAD_FORM_ENABLED
              ? <AuditForm />
              : <ChatCTACard />}
          </motion.div>
        </div>

        {/* Stats bar + See how it works */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.6 }}
          className="mt-6 pt-6 border-t border-[#2A2320]"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#2A2320] rounded-lg overflow-hidden mb-8 lg:mb-0 lg:bg-transparent lg:gap-6 lg:rounded-none lg:overflow-visible">
            {[
              { value: '7–10', label: 'Days to launch' },
              { value: 'FREE', label: 'Local visibility audit' },
              { value: 'NEVER', label: 'Long-term contracts' },
              { value: '$1,500/mo', label: 'Plans starting at' },
            ].map((stat) => (
              <div key={stat.label} className="bg-[#0E0B09] lg:bg-transparent px-5 py-4 lg:p-0 flex flex-col justify-between">
                <div className="font-mono text-[10px] text-muted uppercase tracking-[0.12em] leading-tight mb-1.5">
                  {stat.label}
                </div>
                <div className="font-display text-3xl lg:text-2xl tracking-wide leading-none" style={{ color: '#FF5500' }}>
                  {stat.value}
                </div>
              </div>
            ))}
          </div>

          <div className="hidden lg:flex justify-center mt-4">
            <button
              onClick={scrollToProcess}
              className="inline-flex items-center gap-2 border border-[#3A3320] text-bone font-display text-sm tracking-widest px-8 py-3 rounded transition-all hover:text-inferno hover:border-inferno hover:shadow-[0_0_20px_rgba(255,85,0,0.35)]"
            >
              SEE HOW IT WORKS ↓
            </button>
          </div>

        </motion.div>
      </div>
    </section>
  )
}
