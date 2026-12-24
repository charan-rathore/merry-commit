import assert from "node:assert";
import { rank } from "./api/circle.js";
const users = [["1", "me"], ["2", "ann"], ["3", "bo"]].map(([id, username]) => ({ id, username, name: username }));
const out = rank("me", { includes: { users }, data: [
  { author_id: "1", in_reply_to_user_id: "2", entities: { mentions: [{ username: "ann" }, { username: "bo" }] } },
  { author_id: "3", in_reply_to_user_id: "1" },
  { author_id: "3", entities: { mentions: [{ username: "me" }] } },
] });
assert.deepEqual(out.map((p) => [p.handle, p.points]), [["bo", 6], ["ann", 3]]);
assert.deepEqual(rank("me", {}), []);
console.log("ok");
