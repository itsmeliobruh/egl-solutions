'use client'

import { motion } from 'framer-motion'
import { Check, ChevronDown } from 'lucide-react'
import SectionLabel from '@/components/shared/SectionLabel'

const BOOKING_URL = '/book?services_interested=✅+FREE+Consultation+-+Need+Help+Deciding'

type Item = { title: string; note?: string }
type Group = { result: string; how: string }
type Tier = {
  id: string
  name: string
  result: string
  who: string
  lead: string
  items: Item[]
  crm?: { title: string; groups: Group[] }
  popular?: boolean
}

const TIERS: Tier[] = [
  {
    id: 'get-noticed',
    name: 'Get Noticed',
    result: 'Get your phone ringing',
    who: 'You have steady customers and want more.',
    lead: 'What you get',
    items: [
      { title: '3 new ads a month' },
      { title: '1 shoot every month', note: 'We come to you and film your business.' },
      { title: 'Run on Facebook + Instagram' },
      { title: 'Landing page' },
    ],
    crm: {
      title: 'Simple CRM',
      groups: [
        { result: 'Catch every lead', how: 'Business phone number, instant reply to new leads, missed-call text back' },
        { result: 'Book the appointment', how: 'Booking calendar, booking notifications, appointment reminders' },
        { result: 'Know where every customer stands', how: 'Simple sales pipeline' },
      ],
    },
  },
  {
    id: 'stand-out',
    name: 'Stand Out',
    result: 'Be the one they pick',
    who: 'You have a team and room for more customers.',
    lead: 'Everything in Get Noticed, plus',
    popular: true,
    items: [
      { title: '4 videos, 1 per week', note: 'Each one comes ready to post, with a thumbnail and caption.' },
      { title: '3 new ads + winner', note: "Last month's best ad keeps running." },
      { title: 'Website + Google profile' },
    ],
    crm: {
      title: 'Custom CRM',
      groups: [
        { result: 'Win more leads', how: 'Follow-up on every lead, website chat, 1 inbox for texts, Facebook and Instagram' },
        { result: 'Win more customers', how: 'Photo requests, follow-up on every quote or estimate, no-show rebooking' },
        { result: 'Get more from every customer', how: 'After-visit check-in, Google reviews, referral ask, yearly check-in' },
        { result: "See what's working", how: 'Dashboard of leads and bookings' },
      ],
    },
  },
  {
    id: 'take-over',
    name: 'Take Over',
    result: 'Own your town',
    who: "You're established and want to be the only name people call.",
    lead: 'Everything in Stand Out, plus',
    items: [
      { title: 'Only business like yours in town', note: "We won't work with your competitor." },
      { title: 'AI receptionist, 24/7', note: 'Answers calls and texts and books the appointment.' },
      { title: 'Google LSA', note: 'Show up when someone is searching right now, where your business qualifies.' },
      { title: '8 videos, 2 per week' },
      { title: 'Offers, events, holiday posters', note: 'Limited to 8 per month.' },
      { title: 'We post it all for you' },
    ],
  },
]

const CARDS = [
  { h: 'No contract', body: <><b className="text-bone">Month to month, 30 days&apos; notice.</b> If we&apos;re not earning it, fire us. Most agencies lock you in for a year.</> },
  { h: 'You own everything', body: <>Your domain, your footage, your ad account, your Google profile, your number. <b className="text-bone">Leave and it all goes with you.</b></> },
  { h: 'Ad spend stays yours', body: <>Your ad budget goes <b className="text-bone">straight to Facebook, Instagram and Google.</b> It never runs through us.</> },
]

function TierCard({ t }: { t: Tier }) {
  return (
    <article
      id={t.id}
      className={`scroll-mt-24 flex flex-col bg-[#141210] rounded-[14px] border min-w-0 ${t.popular ? 'border-inferno shadow-inferno' : 'border-[#2A2622]'}`}
    >
      <div className="px-6 pt-6 pb-5 border-b border-[#2A2622]">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-[46px] leading-[0.95] tracking-[0.01em] text-bone">{t.name}</h3>
          {t.popular && (
            <span className="font-mono text-[11px] tracking-[0.06em] uppercase bg-inferno text-void px-2.5 py-1 rounded-md whitespace-nowrap">Best fit</span>
          )}
        </div>
        <p className="font-body text-bone text-lg font-semibold mt-1.5">{t.result}</p>
        <p className="font-body text-[#A9A197] text-[15px] leading-[1.45] mt-1 lg:min-h-[44px]">{t.who}</p>
      </div>
      <div className="px-6 pt-5 pb-2 flex-1">
        <p className="font-body text-[#C9C2B8] text-sm font-semibold">{t.lead}:</p>
        <ul>
          {t.items.map((it, i) => (
            <li key={it.title} className={`flex gap-3 py-3 ${i ? 'border-t border-[#2A2622]' : ''}`}>
              <Check aria-hidden className="w-4 h-4 text-inferno shrink-0 mt-1" strokeWidth={3} />
              <span className="min-w-0">
                <b className="font-body text-bone font-semibold block leading-snug">{it.title}</b>
                {it.note && <span className="font-body text-[#A9A197] text-sm leading-[1.45] block mt-0.5">{it.note}</span>}
              </span>
            </li>
          ))}
        </ul>
        {t.crm && (
          <details className="group border-t border-[#2A2622]">
            <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer flex items-center gap-3 min-h-[48px] py-2 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-inferno focus-visible:outline-offset-2">
              <Check aria-hidden className="w-4 h-4 text-inferno shrink-0" strokeWidth={3} />
              <b className="font-body text-bone font-semibold flex-1">{t.crm.title}</b>
              <ChevronDown aria-hidden className="w-5 h-5 text-inferno transition-transform group-open:rotate-180" />
            </summary>
            <ul className="pl-7 pb-3">
              {t.crm.groups.map((g) => (
                <li key={g.result} className="pt-1 pb-2.5">
                  <b className="font-body text-bone text-[15px] font-semibold block">{g.result}</b>
                  <span className="font-body text-[#A9A197] text-sm leading-[1.45] block">{g.how}</span>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
      <div className="px-6 pb-6 pt-3">
        <a
          href={BOOKING_URL}
          className={`block text-center font-display text-[23px] tracking-[0.02em] px-4 py-3 rounded-[10px] transition-colors ${
            t.popular ? 'bg-inferno text-void hover:bg-blaze' : 'border border-[#4A4038] text-bone hover:border-inferno'
          }`}
        >
          Get my free audit
        </a>
      </div>
    </article>
  )
}

export default function ServicesSection() {
  return (
    <section className="bg-[#0D0D0D] py-16 lg:py-20 px-4 grid-overlay scroll-mt-16" id="services">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
        >
          <SectionLabel label="Pick your plan" className="mb-3" />
          <h2 className="font-display text-5xl md:text-6xl text-bone tracking-wide leading-[0.95]">
            We film it, then run it as ads.
          </h2>
          <p className="font-body text-[#C9C2B8] text-[17px] leading-relaxed mt-4 max-w-[60ch]">
            Every month we come to your business, film it, and turn it into ads that bring you customers. Plans start at $1,500/month.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mt-9 grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch"
        >
          {TIERS.map((t) => (
            <TierCard key={t.name} t={t} />
          ))}
        </motion.div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-5">
          {CARDS.map((c) => (
            <div key={c.h} className="bg-[#141210] border border-[#2A2622] rounded-[14px] px-5 py-[18px]">
              <h4 className="font-mono text-[12px] tracking-[0.12em] uppercase text-inferno mb-1.5 font-medium">{c.h}</h4>
              <p className="font-body text-[#C9C2B8] text-[15px] leading-normal">{c.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
