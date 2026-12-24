// Who talked to @handle most on X in the last 7 days? Counts every public reply and mention, once each.
// Needs X_BEARER_TOKEN (official X API, pay per use).
const HANDLE = /^[A-Za-z0-9_]{1,15}$/, PAGES = 40; // the window is 7 days; this only stops a runaway bill on huge accounts
export default async function handler(req, res) {
  const handle = String(req.query.handle || "").replace(/^@/, "");
  if (!HANDLE.test(handle)) return res.status(400).json({ error: "bad_handle" });
  const token = process.env.X_BEARER_TOKEN;
  if (!token) return res.status(503).json({ error: "x_not_connected" });
  const posts = [], users = [];
  let next = "";
  for (let page = 0; page < PAGES; page++) {
    const q = new URLSearchParams({ query: `(to:${handle} OR @${handle}) -from:${handle} -is:retweet`, max_results: "100", expansions: "author_id", "user.fields": "username,profile_image_url" });
    if (next) q.set("next_token", next);
    const r = await fetch(`https://api.x.com/2/tweets/search/recent?${q}`, { headers: { Authorization: `Bearer ${token}` } });
    if (!r.ok) return res.status(r.status === 429 ? 429 : 502).json({ error: r.status === 429 ? "busy" : "x_failed" });
    const body = await r.json();
    posts.push(...(body.data || [])); users.push(...(body.includes?.users || []));
    if (!(next = body.meta?.next_token)) break;
  }
  res.setHeader("Cache-Control", "public, s-maxage=21600, stale-while-revalidate=3600");
  return res.status(200).json({ handle, days: 7, partial: Boolean(next), ...count(posts, users) });
}

export function count(posts, users) {
  const byId = new Map(users.map((u) => [u.id, u])), tally = new Map();
  for (const p of new Map(posts.map((p) => [p.id, p])).values()) if (byId.has(p.author_id)) tally.set(p.author_id, (tally.get(p.author_id) || 0) + 1);
  const ranked = [...tally].sort((a, b) => b[1] - a[1]);
  return {
    posts: ranked.reduce((n, [, c]) => n + c, 0), from: ranked.length,
    people: ranked.slice(0, 15).map(([id, c]) => ({ handle: byId.get(id).username, count: c, avatar: (byId.get(id).profile_image_url || "").replace("https://pbs.twimg.com/profile_images/", "").replace("_normal", "") })),
  };
}
