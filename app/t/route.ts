// Tap relay for Jarvis calendar blocks (2026-11-30).
// Melio's phone is signed into several Google accounts, which breaks direct links to the Apps Script web app
// ("Sorry, unable to open the file at this time"). Links in his calendar blocks point here instead; this route calls
// the script server-side (no Google login attached) and shows the result, with an optional note box (POST) whose text
// lands in the calendar block and the task's ClickUp comments. The link signature (s) is checked by the script, so
// this page can't change anything without a link Jarvis made. Not linked anywhere on the site.

export const dynamic = "force-dynamic";

const BRIDGE =
  "https://script.google.com/macros/s/AKfycbwJ3UAuPq6ligr945JrtXrEJ-UfLIp3eqyMLNX4L7zBQ2WVq-TJFOjf01-etGH9PCHL/exec";

type Result = { ok: boolean; label?: string; title?: string; msg?: string; when?: string; details?: string };

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
}

// Event time + description card (2026-12-03). Links arrive from the script as "label (url)"; the label becomes tappable.
function detailsCard(j?: Result) {
  if (!j || (!j.when && !j.details)) return "";
  const body = esc(j.details || "")
    .replace(/([^\n:(]+) \((https?:\/\/[^\s)]+)\)/g, (_m, label: string, url: string) =>
      `${label.match(/^\s*/)![0]}<a href="${url}" style="color:#FF5500" target="_blank" rel="noopener">${label.trim()}</a>`)
    .replace(/\n/g, "<br>");
  return `<div style="margin-top:22px;padding:16px;border-radius:12px;border:1px solid #333;background:#141414;text-align:left">
${j.when ? `<div style="font-size:14px;color:#8a8580;letter-spacing:.02em">${esc(j.when)}</div>` : ""}
${body ? `<div style="font-size:15px;line-height:1.5;margin-top:${j.when ? 10 : 0}px;word-wrap:break-word">${body}</div>` : ""}
</div>`;
}

function page(title: string, sub: string, ok: boolean, form?: { e: string; a: string; s: string }, info?: Result) {
  const noteForm = form
    ? `<form method="post" action="/t" style="margin-top:26px;text-align:left">
<input type="hidden" name="e" value="${esc(form.e)}"><input type="hidden" name="a" value="${esc(form.a)}">
<input type="hidden" name="s" value="${esc(form.s)}">
<label for="note" style="font-size:14px;color:#8a8580">${form.a === "jarvis" ? "Tell Jarvis what to do (optional), he reads it as your instructions" : "Add a note (optional), it goes into ClickUp"}</label>
<textarea id="note" name="note" rows="4" maxlength="1500" placeholder="${form.a === "jarvis" ? "What you want done, links, anything he should know" : "What happened, what's left, anything to remember"}"
style="display:block;width:100%;box-sizing:border-box;margin-top:8px;padding:12px;border-radius:12px;border:1px solid #333;
background:#141414;color:#F0EDE8;font-size:16px;font-family:inherit"></textarea>
<button type="submit" style="margin-top:12px;width:100%;padding:14px;border:0;border-radius:12px;background:#FF5500;
color:#080808;font-size:17px;font-weight:700">Save note</button></form>`
    : "";
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${esc(title)}</title></head>
<body style="margin:0;background:#080808;color:#F0EDE8;font-family:-apple-system,Helvetica,Arial,sans-serif;
display:flex;min-height:100vh;align-items:center;justify-content:center;text-align:center">
<div style="padding:32px 24px;width:100%;max-width:420px">
<div style="font-size:30px;font-weight:700;color:${ok ? "#FF5500" : "#F0EDE8"}">${esc(title)}</div>
<div style="font-size:18px;margin-top:14px;line-height:1.4">${esc(sub)}</div>
${detailsCard(info)}
${noteForm}
<div style="font-size:14px;color:#8a8580;margin-top:22px">${form ? "Or just close this tab." : "You can close this tab."}</div>
</div></body></html>`;
  return new Response(html, {
    status: ok ? 200 : 400,
    headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex", "Cache-Control": "no-store" },
  });
}

async function bridge(params: Record<string, string>): Promise<Result> {
  const qs = new URLSearchParams({ ...params, fmt: "json" }).toString();
  const r = await fetch(`${BRIDGE}?${qs}`, { redirect: "follow", cache: "no-store" });
  return (await r.json()) as Result;
}

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const e = q.get("e"), a = q.get("a"), s = q.get("s");
  if (!e || !a || !s) return page("Link not valid", "This link is missing pieces.", false);
  try {
    const j = await bridge({ e, a, s });
    if (!j.ok) return page("Couldn't do that", j.msg || "Something went wrong.", false);
    return page(a === "jarvis" ? "🤖 Handed to Jarvis" : j.label || "Done", j.title || "", true, { e, a, s }, j);
  } catch {
    return page("Couldn't reach the calendar", "Try the link again in a minute.", false);
  }
}

export async function POST(req: Request) {
  const f = await req.formData();
  const e = String(f.get("e") || ""), a = String(f.get("a") || ""), s = String(f.get("s") || "");
  const note = String(f.get("note") || "").trim();
  if (!e || !a || !s) return page("Link not valid", "This link is missing pieces.", false);
  if (!note) return page("No note added", "Nothing to save. You can close this tab.", true);
  try {
    const j = await bridge({ e, a, s, note, noteonly: "1" });
    if (!j.ok) return page("Couldn't save the note", j.msg || "Something went wrong.", false);
    return page(a === "jarvis" ? "Sent to Jarvis" : "Note saved", j.title || "", true, undefined, j);
  } catch {
    return page("Couldn't reach the calendar", "Try again in a minute.", false);
  }
}
