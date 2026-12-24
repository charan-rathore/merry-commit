// Who talked to @handle most on X in the last 7 days? Every public reply and mention, counted once each.
// Reads X search through Firecrawl (FIRECRAWL_API_KEY, 5 credits per page of about 20 posts).
const HANDLE = /^[A-Za-z0-9_]{1,15}$/;
export const DAY = 86400;
const LANES = 4, MAX_CALLS = +process.env.MAX_PAGES || 60; // the window is 7 days; this only stops a runaway bill on huge accounts

export default async function handler(req, res) {
  const handle = String(req.query.handle || "").replace(/^@/, "");
  if (!HANDLE.test(handle)) return res.status(400).json({ error: "bad_handle" });
  const key = process.env.FIRECRAWL_API_KEY;
  if (!key) return res.status(503).json({ error: "not_connected" });
  try {
    const { posts, partial } = await lastWeek(handle, (query) => search(query, key));
    // one visitor pays for everyone who opens the same tree in the next six hours
    res.setHeader("Cache-Control", "public, s-maxage=21600, stale-while-revalidate=3600");
    return res.status(200).json({ handle, days: 7, partial, ...count(posts, handle) });
  } catch { return res.status(502).json({ error: "x_failed" }); }
}

async function search(query, key, tries = 4) {
  for (let n = 0; ; n++) {
    const r = await fetch("https://api.firecrawl.dev/v2/scrape", {
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ alexandria: { provider: "anyapi", capability: "twitter/search", options: { query, queryType: "Latest", fields: "id,authorUsername,authorImage,createdUtc" } } }),
    }).catch(() => ({ ok: false, status: 0, json: async () => ({}) })); // a dropped connection gets another try too
    const body = await r.json().catch(() => ({})), one = [body.data?.alexandria].flat()[0];
    if (r.ok && one && !one.error) return one.data?.output?.data?.items || [];
    if (n + 1 >= tries) throw new Error(one?.error?.code || `http ${r.status}`);
    await new Promise((ok) => setTimeout(ok, 1000 * 2 ** n)); // busy or timed out: wait and ask again
  }
}

// Not every source hands back a next page, so page by time: ask for everything before the oldest post seen.
export async function lastWeek(handle, find, now = Math.floor(Date.now() / 1000)) {
  const start = now - 7 * DAY, seen = new Map(), days = Array.from({ length: 7 }, (_, i) => [start + i * DAY, start + (i + 1) * DAY]);
  let calls = 0, partial = false;
  const lane = async () => {
    for (let day; (day = days.pop()); ) {
      let [since, until] = day;
      while (until > since) {
        if (calls++ >= MAX_CALLS) { partial = true; return; }
        const page = await find(`@${handle} -from:${handle} since_time:${since} until_time:${until}`);
        const inside = page.filter((p) => p.createdUtc >= since && p.createdUtc < until + 1), fresh = inside.filter((p) => !seen.has(p.id));
        fresh.forEach((p) => seen.set(p.id, p));
        if (!fresh.length || page.length < 15) break;
        until = Math.min(...inside.map((p) => p.createdUtc)) + 1; // +1 keeps posts made in the same second
      }
    }
  };
  await Promise.all(Array.from({ length: LANES }, lane));
  return { posts: [...seen.values()], partial };
}

export function count(posts, handle) {
  const people = new Map();
  for (const p of posts) {
    const id = p.authorUsername?.toLowerCase(); if (!id || id === handle.toLowerCase()) continue;
    const one = people.get(id) || { handle: p.authorUsername, count: 0, last: 0, avatar: (p.authorImage || "").replace("https://pbs.twimg.com/profile_images/", "").replace("_normal", "") };
    one.count++; one.last = Math.max(one.last, p.createdUtc); people.set(id, one);
  }
  const ranked = [...people.values()].sort((a, b) => b.count - a.count || b.last - a.last); // ties: whoever spoke last
  return { posts: ranked.reduce((n, p) => n + p.count, 0), from: ranked.length, people: ranked.slice(0, 150).map(({ last, ...p }) => p) };
}
