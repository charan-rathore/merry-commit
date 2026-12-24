import assert from "node:assert/strict";
import handler, { lastWeek, count, DAY } from "./api/circle.js";
const now = 1798136269, start = now - 7 * DAY;
// a fake X: newest first, 20 a page, no next-page cursor, like the real source
const world = Array.from({ length: 317 }, (_, i) => ({ id: String(i), authorUsername: i % 3 ? "ada" : "Bob", authorImage: "https://pbs.twimg.com/profile_images/9/a_normal.jpg", createdUtc: start + Math.floor((i / 317) * 7 * DAY) }));
for (let i = 0; i < 5; i++) world.push({ ...world[100], id: "same-second-" + i });
world.push({ id: "old", authorUsername: "ghost", createdUtc: start - 50 });
const find = (all) => async (q) => { const [, s, u] = q.match(/since_time:(\d+) until_time:(\d+)/).map(Number); return all.filter((p) => p.createdUtc >= s && p.createdUtc < u).sort((a, b) => b.createdUtc - a.createdUtc).slice(0, 20); };
const week = await lastWeek("me", find(world), now);
assert.equal(week.posts.length, 322); assert.equal(week.partial, false); // everything, once, and nothing older than 7 days
const out = count(week.posts, "me"); assert.equal(out.posts, 322); assert.equal(out.from, 2); assert.equal(out.people[0].handle, "ada"); assert.equal(out.people[0].avatar, "9/a.jpg");
// one very busy day
const busy = Array.from({ length: 400 }, (_, i) => ({ id: "b" + i, authorUsername: "u" + (i % 40), createdUtc: now - 10 - i * 60 }));
assert.equal((await lastWeek("me", find(busy), now)).posts.length, 400);
// a huge account stops at the limit and says so
const huge = Array.from({ length: 5000 }, (_, i) => ({ id: "h" + i, authorUsername: "x", createdUtc: now - 10 - i * 100 }));
assert.equal((await lastWeek("me", find(huge), now)).partial, true);
assert.deepEqual(count([], "me"), { posts: 0, from: 0, people: [] });
assert.equal(count([{ id: "1", authorUsername: "ME", createdUtc: 1 }], "me").posts, 0);
const res = { status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; }, setHeader() {} };
await handler({ query: { handle: "bad handle!" } }, res); assert.equal(res.code, 400);
await handler({ query: { handle: "ok" } }, res); assert.equal(res.code, 503);
console.log("ok");
