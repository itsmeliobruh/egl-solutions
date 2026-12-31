import type { Metadata } from 'next'
import AuditForm from '@/components/home/AuditForm'

// A private page to try the new audit form on (Melio, 2026-12-30). Nothing links to it.
export const metadata: Metadata = { title: 'Audit form test', robots: { index: false, follow: false } }

export default function Page() {
  return <main className="min-h-screen bg-[#080808] px-4 pt-28 pb-16"><AuditForm /></main>
}
