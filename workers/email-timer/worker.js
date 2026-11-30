// Starts the summary email on time. GitHub's own schedule starts runs hours late, and waiting for
// the send time inside a GitHub run costs Actions minutes once the repo is private. This Cloudflare
// Worker runs on Cloudflare's timer (free plan) every half hour and, only when an email is due in
// one of the household time zones, asks GitHub to run "Daily summary email" once. That run sends
// what is due and stops, so each email costs about a minute of Actions time.
//
// Settings (wrangler.toml [vars] and a secret):
//   TIMEZONES     the households' time zones, commas between, e.g. "America/Los_Angeles"
//   GITHUB_REPO   owner/name of the repo, e.g. "phuvu0107/Home-Assistance"
//   GH_DISPATCH_TOKEN  secret: a fine-grained token for that one repo with "Actions: Read and write"
//                 (it can start workflows, not change code)

// When each email goes out, local time. Keep in step with SEND_AT in sync/daily_email.py.
export const SEND_AT = [[7, 30], [12, 0], [17, 0], [21, 0]];

// True when one of the send times falls in the half hour that starts at `now` in one of the zones.
export function emailDue(now, zones) {
  return zones.some((tz) => {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(now).map((p) => [p.type, Number(p.value)]));
    const mins = parts.hour * 60 + parts.minute;
    return SEND_AT.some(([h, m]) => { const d = mins - (h * 60 + m); return d >= 0 && d < 30; });
  });
}

export const zonesOf = (env) => String(env.TIMEZONES || 'America/Los_Angeles').split(',').map((z) => z.trim()).filter(Boolean);

async function startEmail(env) {
  const res = await fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/actions/workflows/daily-email.yml/dispatches`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.GH_DISPATCH_TOKEN}`, Accept: 'application/vnd.github+json', 'User-Agent': 'hometide-email-timer', 'X-GitHub-Api-Version': '2022-11-28' },
    body: JSON.stringify({ ref: env.GITHUB_REF || 'main', inputs: { timer: 'true' } }),
  });
  if (res.status !== 204) throw new Error(`GitHub said ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

export default {
  async scheduled(event, env, ctx) {
    // A run starting a few seconds late still belongs to its half hour.
    const now = new Date(event.scheduledTime + 60_000);
    if (emailDue(now, zonesOf(env))) ctx.waitUntil(startEmail(env));
  },
  // Opening the worker's address shows when it would start the email next; it never starts one.
  async fetch(request, env) {
    const zones = zonesOf(env);
    let t = Math.ceil(Date.now() / 1800_000) * 1800_000;
    while (!emailDue(new Date(t + 60_000), zones)) t += 1800_000;
    return new Response(`Hometide email timer is running.\nTime zones: ${zones.join(', ')}\nNext email run: ${new Date(t).toISOString()}\n`, { headers: { 'content-type': 'text/plain' } });
  },
};
