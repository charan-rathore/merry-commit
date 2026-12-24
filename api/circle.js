// Who did @handle talk with on X in the last 7 days? Needs X_BEARER_TOKEN (official X API, pay per use).
const HANDLE = /^[A-Za-z0-9_]{1,15}$/;
export default async function handler(req, res) {
  const handle = String(req.query.handle || "").replace(/^@/, "");
  if (!HANDLE.test(handle)) return res.status(400).json({ error: "bad_handle" });
  const token = process.env.X_BEARER_TOKEN;
  if (!token) return res.status(503).json({ error: "x_not_connected" });
  const q = new URLSearchParams({
    query: `(from:${handle} OR to:${handle} OR @${handle}) -is:retweet`,
    max_results: "100",
    expansions: "author_id,in_reply_to_user_id,entities.mentions.username,referenced_tweets.id.author_id",
    "tweet.fields": "author_id,in_reply_to_user_id,entities,referenced_tweets",
    "user.fields": "username,name,profile_image_url",
  });
  const r = await fetch(`https://api.x.com/2/tweets/search/recent?${q}`, { headers: { Authorization: `Bearer ${token}` } });
  if (!r.ok) return res.status(r.status === 429 ? 429 : 502).json({ error: r.status === 429 ? "busy" : "x_failed" });
  const body = await r.json();
  res.setHeader("Cache-Control", "public, s-maxage=86400, stale-while-revalidate=3600");
  return res.status(200).json({ handle, days: 7, people: rank(handle, body) });
}

export function rank(handle, body) {
  const users = new Map((body.includes?.users || []).map((u) => [u.id, u]));
  const byName = new Map([...users.values()].map((u) => [u.username.toLowerCase(), u]));
  const refs = new Map((body.includes?.tweets || []).map((t) => [t.id, t]));
  const me = byName.get(handle.toLowerCase());
  const score = new Map();
  const add = (u, n) => {
    if (u && u.id !== me?.id) score.set(u.id, (score.get(u.id) || 0) + n);
  };
  for (const t of body.data || []) {
    const mine = me && t.author_id === me.id;
    const mentions = (t.entities?.mentions || []).map((m) => byName.get(m.username.toLowerCase())).filter(Boolean);
    if (mine) {
      add(users.get(t.in_reply_to_user_id), 3);
      for (const u of mentions) if (u.id !== t.in_reply_to_user_id) add(u, 1);
      for (const ref of t.referenced_tweets || []) if (ref.type === "quoted") add(users.get(refs.get(ref.id)?.author_id), 2);
    } else {
      add(users.get(t.author_id), me && t.in_reply_to_user_id === me.id ? 3 : 2);
    }
  }
  return [...score.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([id, points]) => {
      const u = users.get(id);
      return { handle: u.username, name: u.name, avatar: (u.profile_image_url || "").replace("_normal", "_bigger"), points };
    });
}
