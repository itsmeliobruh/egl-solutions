// The audit calendar in GoHighLevel. Server only. The key is a private setting on Vercel (GHL_CALENDAR_KEY), never in this code:
// the repo is public.
export const CALENDAR = 'wFGbFB8J86G1btPMNuPz', LOCATION = 'h6fgMH3HbHnRNFHNRk3Z', ZONE = 'America/New_York'
const DAYS = 14

export const hasKey = () => !!process.env.GHL_CALENDAR_KEY

export async function ghl(path: string, body?: unknown) {
  const r = await fetch(`https://services.leadconnectorhq.com${path}`, {
    method: body ? 'POST' : 'GET', cache: 'no-store', signal: AbortSignal.timeout(12000), body: body ? JSON.stringify(body) : undefined,
    headers: { Authorization: `Bearer ${process.env.GHL_CALENDAR_KEY}`, Version: '2021-07-28', Accept: 'application/json', 'Content-Type': 'application/json' },
  })
  const x = await r.json().catch(() => ({}))
  if (!r.ok) throw Object.assign(new Error(`${path.split('?')[0]} ${r.status} ${typeof x?.message === 'string' ? x.message.slice(0, 160) : ''}`), { status: r.status })
  return x
}

// GoHighLevel decides what is open: hours, notice, how many a day, and what is already booked.
export async function openTimes(): Promise<{ day: string; times: string[] }[]> {
  const from = Date.now(), q = new URLSearchParams({ startDate: String(from), endDate: String(from + DAYS * 864e5), timezone: ZONE })
  const all = (await ghl(`/calendars/${CALENDAR}/free-slots?${q}`)) as Record<string, { slots?: string[] }>
  return Object.keys(all).filter((d) => /^\d{4}-\d\d-\d\d$/.test(d) && all[d]?.slots?.length).sort().map((d) => ({ day: d, times: all[d].slots as string[] }))
}
