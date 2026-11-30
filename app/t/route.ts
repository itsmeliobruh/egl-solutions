// Tap relay for Jarvis calendar blocks (2026-11-30).
// Melio's phone is signed into several Google accounts, which breaks direct links to the Apps Script web app
// ("Sorry, unable to open the file at this time"). Links in his calendar blocks point here instead; this route calls
// the script server-side (no Google login attached) and shows the result. The link signature (s) is checked by the
// script, so this page can't be used to change anything without a link Jarvis made. Not linked anywhere on the site.

export const dynamic = "force-dynamic";

const BRIDGE =
  "https://script.google.com/macros/s/AKfycbwJ3UAuPq6ligr945JrtXrEJ-UfLIp3eqyMLNX4L7zBQ2WVq-TJFOjf01-etGH9PCHL/exec";

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
}

function page(title: string, sub: string, ok: boolean) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${esc(title)}</title></head>
<body style="margin:0;background:#080808;color:#F0EDE8;font-family:-apple-system,Helvetica,Arial,sans-serif;
display:flex;min-height:100vh;align-items:center;justify-content:center;text-align:center">
<div style="padding:32px 24px;max-width:420px">
<div style="font-size:30px;font-weight:700;color:${ok ? "#FF5500" : "#F0EDE8"}">${esc(title)}</div>
<div style="font-size:18px;margin-top:14px;line-height:1.4">${esc(sub)}</div>
<div style="font-size:14px;color:#8a8580;margin-top:22px">You can close this tab.</div>
</div></body></html>`;
  return new Response(html, {
    status: ok ? 200 : 400,
    headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex", "Cache-Control": "no-store" },
  });
}

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const e = q.get("e"), a = q.get("a"), s = q.get("s");
  if (!e || !a || !s) return page("Link not valid", "This link is missing pieces.", false);
  const url = `${BRIDGE}?e=${encodeURIComponent(e)}&a=${encodeURIComponent(a)}&s=${encodeURIComponent(s)}&fmt=json`;
  try {
    const r = await fetch(url, { redirect: "follow", cache: "no-store" });
    const j = (await r.json()) as { ok: boolean; label?: string; title?: string; msg?: string };
    if (!j.ok) return page("Couldn't do that", j.msg || "Something went wrong.", false);
    return page(j.label || "Done", j.title || "", true);
  } catch {
    return page("Couldn't reach the calendar", "Try the link again in a minute.", false);
  }
}
