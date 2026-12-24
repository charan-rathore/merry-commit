import assert from "node:assert/strict";
import { count } from "./api/circle.js";
const users = [{ id: "1", username: "ada", profile_image_url: "https://pbs.twimg.com/profile_images/9/a_normal.jpg" }, { id: "2", username: "bob" }];
const posts = [{ id: "a", author_id: "2" }, { id: "b", author_id: "1" }, { id: "c", author_id: "1" }, { id: "c", author_id: "1" }];
assert.deepEqual(count(posts, users), { posts: 3, from: 2, people: [{ handle: "ada", count: 2, avatar: "9/a.jpg" }, { handle: "bob", count: 1, avatar: "" }] });
assert.deepEqual(count([], []), { posts: 0, from: 0, people: [] });
console.log("ok");
