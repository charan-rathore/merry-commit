"use strict";
const REPO = "charan-rathore/merry-commit", YEAR = 2026;
const $ = (id) => document.getElementById(id);
const cv = $("c"), g = cv.getContext("2d"), W = cv.width, H = cv.height;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let mode = "gh", state = { who: "", people: [], days: [], note: "" }, born = performance.now(), loadId = 0;

/* ---------- deterministic scenery ---------- */
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const needles = Array.from({ length: 2600 }, () => {
  const h = 1 - Math.sqrt(rnd()), tier = (h * 7) % 1;
  return { h, r: (1 - h) * 0.5 * (0.72 + 0.45 * (1 - tier)) * (0.35 + 0.65 * Math.pow(rnd(), 0.4)), a: rnd() * 6.283, c: ["#0f4a2c", "#16683c", "#1f8a4c", "#0b3a24"][(rnd() * 4) | 0] };
}).sort((a, b) => a.h - b.h);
const baubles = Array.from({ length: 70 }, (_, i) => ({ h: 0.03 + (i / 70) * 0.9, a: i * 2.4, c: ["#ffd166", "#ff5a4f", "#7ee2a0", "#fff2c2"][i % 4] }));

function project(r, a, h) {
  const x = r * Math.cos(a), z = r * Math.sin(a), f = 2500 / (3.2 + z);
  return { x: W / 2 + x * f, y: 930 - h * f * 0.93 + z * f * 0.14, s: f / 780, z };
}
const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => { v = clamp(v); return v * v * v * (v * (v * 6 - 15) + 10); };
const pop = (v) => { v = clamp(v); return 1 + 2.7 * Math.pow(v - 1, 3) + 1.7 * Math.pow(v - 1, 2); };

const glow = {};
function light(x, y, r, c, a = 1) {
  if (!glow[c]) {
    const k = document.createElement("canvas"); k.width = k.height = 64;
    const q = k.getContext("2d"), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "#fff"); gr.addColorStop(0.18, c); gr.addColorStop(0.4, c + "55"); gr.addColorStop(1, c + "00");
    q.fillStyle = gr; q.fillRect(0, 0, 64, 64); glow[c] = k;
  }
  g.globalAlpha = a; g.drawImage(glow[c], x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8);
  g.fillStyle = "#fff"; g.beginPath(); g.arc(x - r * 0.12, y - r * 0.16, r * 0.34, 0, 7); g.fill(); g.globalAlpha = 1;
}

/* ---------- people ---------- */
const SLOTS = [1, 2, 3, 4, 5];
function place(i, rot) {
  if (i === 0) return { x: W / 2, y: 140, r: 54 };
  let row = 0, first = 0;
  while (i >= first + SLOTS[row]) first += SLOTS[row++];
  const n = SLOTS[row], k = i - first, y = [0, 345, 505, 665, 815][row], width = [0, 190, 340, 500, 660][row];
  const x = W / 2 + (n === 1 ? 0 : (k / (n - 1) - 0.5) * width);
  return { x: x + Math.sin(rot * 2 + i) * 4, y: y + (n > 1 ? Math.pow((k / (n - 1) - 0.5) * 2, 2) * 26 : 0), r: [0, 46, 42, 38, 35][row] };
}
function face(url) {
  const img = new Image(); img.crossOrigin = "anonymous"; img.src = url; return img;
}
function drawPerson(p, q, k) {
  const s = pop(k); if (s <= 0) return;
  const r = q.r * s;
  g.save(); g.translate(q.x, q.y);
  g.strokeStyle = "#e9b949"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -r - 16); g.lineTo(0, -r); g.stroke();
  g.fillStyle = "#e9b949"; g.fillRect(-8, -r - 9, 16, 10);
  g.shadowColor = "#000a"; g.shadowBlur = 18; g.fillStyle = "#141a22"; g.beginPath(); g.arc(0, 0, r + 5, 0, 7); g.fill(); g.shadowBlur = 0;
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.save(); g.clip();
  if (p.img.complete && p.img.naturalWidth) g.drawImage(p.img, -r, -r, r * 2, r * 2);
  else { g.fillStyle = "#1f8a4c"; g.fill(); g.fillStyle = "#fff"; g.font = `600 ${r}px Inter, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(p.name[0].toUpperCase(), 0, 2); }
  g.restore();
  g.lineWidth = 5; g.strokeStyle = "#ffd98a"; g.beginPath(); g.arc(0, 0, r + 2, 0, 7); g.stroke();
  g.restore();
}
function star(x, y, R, a) {
  light(x, y, R * 0.8, "#ffd98a", 0.55 * a);
  g.fillStyle = "#ffe2a0"; g.globalAlpha = a; g.beginPath();
  for (let k = 0; k < 10; k++) { const q = -Math.PI / 2 + (k * Math.PI) / 5, d = k % 2 ? R * 0.52 : R; g.lineTo(x + d * Math.cos(q), y + d * Math.sin(q)); }
  g.closePath(); g.fill(); g.globalAlpha = 1;
}
function tag(x, y, text) {
  g.font = "500 27px Inter, sans-serif"; const w = g.measureText(text).width + 36;
  x = Math.max(w / 2 + 8, Math.min(W - w / 2 - 8, x));
  g.fillStyle = "#f3efe6"; g.beginPath(); g.roundRect(x - w / 2, y - 26, w, 48, 24); g.fill();
  g.fillStyle = "#0a0d12"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, x, y - 1);
}

/* ---------- Santa ---------- */
const sprite = new Image(); sprite.src = "santa.png";
function santa(t) {
  const loop = 13, k = (((t - 3) % loop) + loop) % loop / 7.5;
  if (t < 3 || k > 1 || !sprite.naturalWidth) return;
  const P = [[-420, 640], [220, 300], [760, 600], [1500, 190]], u = 1 - k;
  const at = (i) => u * u * u * P[0][i] + 3 * u * u * k * P[1][i] + 3 * u * k * k * P[2][i] + k * k * k * P[3][i];
  const fh = sprite.naturalHeight / 16, fw = sprite.naturalWidth, frame = Math.floor(t * 17) % 16;
  g.drawImage(sprite, 0, frame * fh, fw, fh, at(0) - fw / 2, at(1) - fh / 2 + Math.sin(t * 3.2) * 7, fw, fh);
}

/* ---------- the git tree: one command per branch, one light per day ---------- */
const CMDS = ["git init","git add .","git commit -m 'wip'","git push origin sleigh","gh pr create --title 'presents'",
  "LGTM · 2 approvals · checks passed","git blame elves.py  # oh. it was me","CONFLICT (content): merge nice_list.csv",
  "git rebase -i naughty..nice  # 47 commits, pray","git stash push -m 'presents, do not peek' ; git status",
  "git revert HEAD~1  # the coal was a mistake ; git log","git push --force  # never on christmas eve ; git reflog",
  "git checkout -b new-year-resolutions ; git branch -D old-me","git commit --amend --no-edit  # nobody has to know ; git push"];
const HUES = ["#7ee2a0", "#ffd98a", "#ff8a80", "#8cc8ff"];
const rowY = (i) => 205 + i * 47.5;
const half = (y) => 44 + ((y - 180) / 690) * 410;
const MONO = '500 25px "JetBrains Mono", "DejaVu Sans Mono", ui-monospace, monospace';
function lightString(t) {
  const days = state.days.length ? state.days : Array.from({ length: 365 }, () => ({ level: 0 }));
  g.globalCompositeOperation = "lighter";
  days.forEach((d, i) => {
    const u = i / Math.max(1, days.length - 1), k = ease((t - 0.3 - u * 1.9) / 0.4); if (!k) return;
    const y = 872 - u * 680, s = (u * 15) % 2, x = W / 2 + half(y) * 1.04 * (s < 1 ? s * 2 - 1 : 3 - s * 2);
    if (!d.level) { g.fillStyle = "#1d5b3a"; g.globalAlpha = 0.7 * k; g.beginPath(); g.arc(x, y + 22, 2.4, 0, 7); g.fill(); g.globalAlpha = 1; return; }
    light(x, y + 22, 2.6 + d.level * 0.9, ["", "#4fd675", "#c8f56a", "#ffd166", "#ff7a5c"][d.level], k * (0.7 + 0.3 * Math.sin(t * 3 + i * 1.7)));
  });
  g.globalCompositeOperation = "source-over";
}
function commandTree(t) {
  lightString(t);
  g.font = MONO; g.textBaseline = "middle"; g.textAlign = "left";
  CMDS.forEach((line, i) => {
    const n = Math.floor(clamp((t - 0.25 - i * 0.13) / 0.5) * line.length); if (!n) return;
    const y = rowY(i), shown = line.slice(0, n), hash = shown.indexOf("#");
    let x = W / 2 - g.measureText(line).width / 2;
    const parts = (hash < 0 ? shown : shown.slice(0, hash)).split(" ");
    parts.forEach((word, j) => {
      const c = /^(git|gh)$/.test(word) ? "#f3efe6" : /^CONFLICT|--force|HEAD/.test(word) ? "#ff8a80" : /^LGTM$/.test(word) ? "#7ee2a0" : j < 2 ? HUES[(i + j) % 4] : "#c5cede";
      g.lineWidth = 7; g.strokeStyle = "#04060a"; g.strokeText(word, x, y); g.fillStyle = c; g.fillText(word, x, y);
      x += g.measureText(word + " ").width;
    });
    if (hash >= 0) { const c = shown.slice(hash); g.strokeText(c, x, y); g.fillStyle = "#79849a"; g.fillText(c, x, y); }
  });
  g.fillStyle = "#4a2c18"; g.fillRect(W / 2 - 26, 912, 52, 42);
  const cmd = '$ git commit -m "merry christmas"', n = Math.floor(clamp((t - 2.3) / 1.4) * cmd.length);
  g.font = '500 28px "JetBrains Mono", "DejaVu Sans Mono", ui-monospace, monospace';
  const w = g.measureText(cmd).width; g.fillStyle = "#e8edf5"; g.fillText(cmd.slice(0, n), W / 2 - w / 2, 988);
  if (n && (n < cmd.length || Math.floor(t * 2) % 2 === 0)) g.fillRect(W / 2 - w / 2 + g.measureText(cmd.slice(0, n)).width + 3, 973, 13, 30);
}
// GitHub people hang from the branch tips, so they never cover a command
function tip(i) {
  if (i === 0) return { x: W / 2, y: 110, r: 46 };
  const row = 14 - Math.floor((i - 1) / 2) * 2, y = rowY(row) - 2;
  return { x: W / 2 + (i % 2 ? -1 : 1) * Math.min(W / 2 - 34, half(y) + 66), y, r: 27 };
}
const spot = (i, rot) => (mode === "gh" ? tip(i) : place(i, rot));

/* ---------- frame ---------- */
function draw(t) {
  g.clearRect(0, 0, W, H); g.fillStyle = "#04060a"; g.fillRect(0, 0, W, H);
  const rot = still ? 0.6 : t * 0.22;
  if (mode === "gh") commandTree(t);
  else {
  g.fillStyle = "#4a2c18"; g.fillRect(W / 2 - 22, 915, 44, 62);
  for (const n of needles) {
    const k = ease((t - n.h * 1.5) / 0.9); if (!k) continue;
    const q = project(n.r * k, n.a + rot, n.h);
    g.fillStyle = n.c; g.globalAlpha = 0.85 * k * (q.z < 0 ? 1 : 0.6);
    g.beginPath(); g.ellipse(q.x, q.y, 9 * q.s * (1 - n.h * 0.4), 4.5 * q.s, (q.x - W / 2) * 0.004, 0, 7); g.fill();
  }
  g.globalAlpha = 1; g.globalCompositeOperation = "lighter";
  const days = state.days;
  if (days.length) {
    days.forEach((d, i) => {
      const u = i / Math.max(1, days.length - 1), k = ease((t - 0.6 - u * 1.7) / 0.5); if (!k || !d.level) return;
      const q = project(0.5 * (1 - u) + 0.04, u * 6.283 * 9 + rot, u * 0.95);
      light(q.x, q.y, (2 + d.level * 1.4) * q.s, ["", "#4fd675", "#c8f56a", "#ffd166", "#ff7a5c"][d.level], k * (q.z < 0.1 ? 0.9 : 0.4));
    });
  }
  baubles.forEach((b, i) => {
    const k = ease((t - 1 - b.h * 1.3) / 0.6); if (!k) return;
    const q = project((1 - b.h) * 0.47 + 0.02, b.a + rot, b.h);
    light(q.x, q.y, 5 * q.s, b.c, k * (q.z < 0 ? 0.85 : 0.3) * (0.75 + 0.25 * Math.sin(t * 2.6 + i)));
  });
  g.globalCompositeOperation = "source-over";
  }
  const sk = ease((t - 2.1) / 0.6), people = state.people;
  const sy = mode === "gh" ? 110 : 140;
  if (sk) star(W / 2, sy, (people.length ? (mode === "gh" ? 82 : 100) : 52) * pop(sk), sk);
  people.forEach((p, i) => drawPerson(p, spot(i, rot), (t - 2.4 - (people.length - 1 - i) * 0.16) / 0.45));
  santa(still ? 0 : t);
  // each person gets their wish in turn
  const start = 2.4 + people.length * 0.16 + 0.4;
  if (people.length && t > start) {
    const i = Math.floor((t - start) / 1.6) % people.length, q = spot(i, rot);
    g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath(); g.arc(q.x, q.y, q.r + 11, 0, 7); g.stroke();
    tag(q.x, q.y + q.r + 42, `merry christmas, @${people[i].name}`);
  }
  const a = ease((t - 2.6) / 0.8);
  g.globalAlpha = a; g.textAlign = "center"; g.textBaseline = "alphabetic";
  g.fillStyle = "#ffd98a"; g.font = 'italic 112px "Instrument Serif", Georgia, serif'; g.fillText("merry christmas", W / 2, 1076);
  g.fillStyle = "#cfd5df"; g.font = "400 30px Inter, sans-serif"; g.fillText(state.who ? `from @${state.who}${state.note ? " · " + state.note : ""}` : "your tree is waiting", W / 2, 1134);
  g.globalAlpha = 1;
  treeFlakes(still ? 4 : t);
}
const tick = (now) => { draw(still ? 30 : (now - born) / 1000); requestAnimationFrame(tick); };

/* ---------- snowflakes: six arms, pre-drawn once ---------- */
function crystal(R, kind, blur) {
  const k = document.createElement("canvas"), n = Math.ceil(R * 2 + 8); k.width = k.height = n;
  const q = k.getContext("2d"); q.translate(n / 2, n / 2); q.strokeStyle = q.fillStyle = "#eef4ff"; q.lineCap = "round"; if (blur) q.filter = `blur(${blur}px)`;
  const br = [[[0.42, 0.34], [0.68, 0.24]], [[0.34, 0.22], [0.56, 0.36], [0.78, 0.2]], [[0.55, 0.42]]][kind];
  for (let a = 0; a < 6; a++) {
    q.save(); q.rotate((a * Math.PI) / 3); q.lineWidth = Math.max(1, R * 0.09); q.beginPath(); q.moveTo(0, 0); q.lineTo(R, 0); q.stroke();
    q.lineWidth = Math.max(0.8, R * 0.065);
    for (const [at, len] of br) for (const sg of [1, -1]) { q.beginPath(); q.moveTo(R * at, 0); q.lineTo(R * (at + len * 0.55), sg * R * len * 0.8); q.stroke(); }
    q.restore();
  }
  q.beginPath(); q.arc(0, 0, R * 0.16, 0, 7); q.fill(); return k;
}
const CRYSTALS = [crystal(7, 0, 0), crystal(9, 1, 0), crystal(11, 2, 0.4), crystal(13, 0, 0.6), crystal(20, 1, 2)];
function flake(q, img, x, y, angle, a) {
  q.save(); q.globalAlpha = a; q.translate(x, y); q.rotate(angle); q.drawImage(img, -img.width / 2, -img.height / 2); q.restore();
}
const treeSnow = Array.from({ length: 90 }, (_, i) => ({ x: Math.random(), y: Math.random(), k: i % 5, v: 16 + Math.random() * 22, p: Math.random() * 6, spin: Math.random() - 0.5, dot: i % 2 }));
function treeFlakes(t) {
  for (const f of treeSnow) {
    const x = f.x * W + Math.sin(t * 0.7 + f.p) * 18, y = ((f.y * H + t * f.v) % (H + 40)) - 20;
    if (f.dot) { g.globalAlpha = 0.45; g.fillStyle = "#e6eeff"; g.beginPath(); g.arc(x, y, 1.4 + f.k * 0.25, 0, 7); g.fill(); g.globalAlpha = 1; }
    else flake(g, CRYSTALS[f.k], x, y, f.p + f.spin * t, f.k === 4 ? 0.35 : 0.75);
  }
}

/* ---------- snow: flakes and a few contribution squares ---------- */
const sn = $("snow"), s2 = sn.getContext("2d");
const flakes = Array.from({ length: 120 }, (_, i) => ({ x: Math.random(), y: Math.random(), k: i % 4, v: 12 + Math.random() * 22, p: Math.random() * 6, spin: Math.random() - 0.5, sq: i % 11 === 0 }));
function snow(now) {
  const w = (sn.width = innerWidth), h = (sn.height = innerHeight), t = still ? 0 : now / 1000;
  for (const f of flakes) {
    const x = f.x * w + Math.sin(t * 0.6 + f.p) * 18, y = ((f.y * h + t * f.v) % (h + 30)) - 15;
    if (f.sq) { s2.globalAlpha = 0.45; s2.fillStyle = "#4fd675"; s2.beginPath(); s2.roundRect(x, y, 6, 6, 1.5); s2.fill(); }
    else flake(s2, CRYSTALS[f.k], x, y, f.p + f.spin * t, 0.3 + f.k * 0.12);
  }
  if (!still) requestAnimationFrame(snow);
}

/* ---------- data ---------- */
async function json(url) {
  const r = await fetch(url);
  if (!r.ok) { const e = new Error(); e.status = r.status; e.body = await r.json().catch(() => ({})); throw e; }
  return r.json();
}
// Who you dealt with, from public GitHub events.
function githubCircle(events, me, days) {
  const since = Date.now() - days * 864e5, score = new Map();
  const add = (login, n) => { if (login && login.toLowerCase() !== me.toLowerCase() && !/\[bot\]$|bot$/i.test(login) && login !== "Copilot") score.set(login, (score.get(login) || 0) + n); };
  for (const e of events) {
    if (Date.parse(e.created_at) < since) continue;
    const p = e.payload || {}, repoOwner = e.repo?.name.split("/")[0], owner = e.org && e.org.login === repoOwner ? null : repoOwner;
    const author = p.issue?.user?.login || p.pull_request?.user?.login;
    if (e.type === "PullRequestReviewEvent" || e.type === "PullRequestReviewCommentEvent") add(author || owner, 3);
    else if (e.type === "IssueCommentEvent" || e.type === "IssuesEvent") { add(author, 3); add(owner, 1); }
    else if (e.type === "PullRequestEvent" || e.type === "PushEvent" || e.type === "CommitCommentEvent") add(owner, 3);
    else if (e.type === "ForkEvent" || e.type === "WatchEvent") add(owner, 1);
    else if (e.type === "MemberEvent") add(p.member?.login, 3);
  }
  return [...score.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([login]) => login);
}
const ghPerson = (login) => ({ name: login, img: face(`https://avatars.githubusercontent.com/${login}?s=160`), url: `?u=${login}` });
const ENTRY = /^\w{1,15}(~\d+\/[\w-]+\.(jpg|jpeg|png))?$/i;
function xPerson(entry, avatar) {
  const [h, pic] = entry.split("~");
  return { name: h, img: face(avatar || (pic ? `https://pbs.twimg.com/profile_images/${pic.replace(/\.(\w+)$/, "_400x400.$1")}` : `https://unavatar.io/x/${h}`)), url: `https://x.com/${h}` };
}

function show(people) {
  state.people = people;
  const box = $("circle"); box.textContent = "";
  for (const p of people) { const a = document.createElement("a"); a.href = p.url; a.textContent = "@" + p.name; if (mode === "x") { a.target = "_blank"; a.rel = "noopener"; } box.append(a); }
}
const say = (s) => ($("status").textContent = s);

async function growGitHub(who, id) {
  say("Reading your week…");
  const [cal, ev] = await Promise.allSettled([
    json(`https://github-contributions-api.jogruber.de/v4/${who}?y=${YEAR}`),
    json(`https://api.github.com/users/${who}/events/public?per_page=100`),
  ]);
  if (id !== loadId) return;
  if (cal.status === "rejected" && (ev.status === "rejected" && ev.reason.status === 404)) { state.who = ""; return say(`No GitHub user called "${who}". Check the spelling.`); }
  state.days = cal.status === "fulfilled" ? cal.value.contributions.filter((d) => Date.parse(d.date) <= Date.now() + 864e5) : [];
  const total = state.days.reduce((n, d) => n + d.count, 0);
  state.note = total ? `${total.toLocaleString("en-US")} contributions in ${YEAR}` : "";
  born = performance.now();
  if (ev.status === "rejected") { show([]); gifts(who, id); return say("GitHub is rate limiting this network, so your people can't load yet. Try again in an hour."); }
  let span = 7, logins = githubCircle(ev.value, who, 7);
  if (logins.length < 3) { span = 30; logins = githubCircle(ev.value, who, 30); }
  show(logins.map(ghPerson));
  say(logins.length ? `${logins.length} ${logins.length === 1 ? "person" : "people"} from your last ${span} days on GitHub.` : "A quiet month with other people's repos. Your lights are still on the tree.");
  gifts(who, id);
}
async function growX(who, id, manual) {
  const hang = (list) => { show(list.map((h) => xPerson(h))); born = performance.now(); say(`${list.length} of your people are on the tree.`); };
  if (manual.length) { $("manual").hidden = false; $("people").value = manual.map((h) => "@" + h.split("~")[0]).join(", "); return hang(manual); }
  say("Looking through the last 7 days…");
  try {
    const d = await json(`/api/circle?handle=${who}`);
    if (id !== loadId) return;
    show(d.people.map((p) => xPerson(p.handle, p.avatar))); born = performance.now();
    say(d.people.length ? `${d.people.length} people from your last 7 days on X.` : "No replies or mentions found in the last 7 days.");
  } catch (e) {
    if (id !== loadId) return;
    show([]); born = performance.now(); $("manual").hidden = false;
    say(e.status === 429 ? "X is busy. Add your people by hand for now." : "Automatic X lookup isn't switched on yet. Add your people below.");
  }
}
function setMode(m) {
  mode = m; $("t-gh").setAttribute("aria-selected", m === "gh"); $("t-x").setAttribute("aria-selected", m === "x");
  $("who").placeholder = m === "gh" ? "your GitHub username" : "your X handle";
  $("examples").hidden = m !== "gh"; $("giftbox").hidden = m !== "gh"; $("manual").hidden = true;
}
function load(who, manual = []) {
  who = who.trim().replace(/^https?:\/\/(www\.)?(github\.com|x\.com|twitter\.com)\//i, "").replace(/^@/, "").replace(/[/?].*$/, "");
  const ok = mode === "gh" ? /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i : /^\w{1,15}$/;
  if (!ok.test(who)) return say(mode === "gh" ? "That doesn't look like a GitHub username." : "That doesn't look like an X handle.");
  const id = ++loadId;
  $("who").value = who; $("clear").hidden = false; $("manual").hidden = true; $("gifts").textContent = "";
  state = { who, people: [], days: [], note: "" }; show([]);
  const q = new URLSearchParams(mode === "gh" ? { u: who } : manual.length ? { x: who, p: manual.join(",") } : { x: who });
  history.replaceState(null, "", "?" + q.toString().replace(/%2C/g, ",").replace(/%7E/g, "~").replace(/%2F/g, "/"));
  born = performance.now();
  mode === "gh" ? growGitHub(who, id) : growX(who, id, manual);
}
let issues;
async function gifts(who, id) {
  $("give").href = `https://github.com/${REPO}/issues/new?title=${encodeURIComponent("gift for @" + who)}&body=${encodeURIComponent("Merry Christmas! Press submit to put your gift under the tree.")}`;
  try { issues = issues || (await json(`https://api.github.com/repos/${REPO}/issues?state=open&per_page=100`)); } catch { return; }
  if (id !== loadId) return;
  const seen = new Set();
  for (const i of issues) {
    if (i.pull_request || i.title.trim().toLowerCase() !== `gift for @${who}`.toLowerCase() || seen.has(i.user.login)) continue;
    seen.add(i.user.login);
    const a = document.createElement("a"), img = document.createElement("img");
    a.href = `?u=${i.user.login}`; a.title = `A gift from @${i.user.login}`; img.src = i.user.avatar_url; img.alt = a.title; a.append(img); $("gifts").append(a);
  }
}

/* ---------- controls ---------- */
$("t-gh").onclick = () => { setMode("gh"); $("who").value = ""; $("who").focus(); say(""); };
$("t-x").onclick = () => { setMode("x"); $("who").value = ""; $("who").focus(); say(""); };
$("f").onsubmit = (e) => { e.preventDefault(); load($("who").value); };
$("manual").onsubmit = (e) => {
  e.preventDefault();
  const list = [...new Set($("people").value.split(/[\s,]+/).map((h) => h.replace(/^@/, "")).filter((h) => /^\w{1,15}$/.test(h)))].slice(0, 15);
  if (!list.length) return say("Add at least one handle.");
  load(state.who || $("who").value, list);
};
$("who").oninput = () => ($("clear").hidden = !$("who").value);
$("clear").onclick = () => { $("who").value = ""; $("clear").hidden = true; $("who").focus(); };
for (const b of $("examples").querySelectorAll("button")) b.onclick = () => load(b.textContent);
cv.onclick = (e) => {
  const r = cv.getBoundingClientRect(), x = ((e.clientX - r.left) * W) / r.width, y = ((e.clientY - r.top) * H) / r.height;
  const i = state.people.findIndex((_, i) => { const q = spot(i, 0); return Math.hypot(q.x - x, q.y - y) < q.r + 10; });
  if (i < 0) return;
  mode === "gh" ? load(state.people[i].name) : window.open(state.people[i].url, "_blank", "noopener");
};
const music = $("music");
$("sound").onclick = () => {
  const on = music.paused;
  on ? music.play().catch(() => say("Your browser blocked the sound.")) : music.pause();
  $("sound").textContent = on ? "Sound on" : "Sound off"; $("sound").setAttribute("aria-pressed", on);
};
function save(blob, name) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
// the picture is the finished tree, drawn once Santa has flown past
function picture() {
  const was = born; born = performance.now() - 20000; draw(20);
  let url; try { url = cv.toDataURL("image/png"); } finally { born = was; }
  const bin = atob(url.split(",")[1]), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new File([bytes], "my-christmas-tree.png", { type: "image/png" });
}
$("png").onclick = () => { try { save(picture(), "my-christmas-tree.png"); say("Picture saved."); } catch { say("Couldn't save the picture."); } };
$("share").onclick = async () => {
  const text = $("caption").value.trim() || (state.people.length ? "my christmas tree, with the people i talked to on it" : "my year as a christmas tree");
  const post = `https://x.com/intent/post?text=${encodeURIComponent(text + "\n\ngrow yours:")}&url=${encodeURIComponent(location.href)}`;
  let file; try { file = picture(); } catch { return window.open(post, "_blank", "noopener"); }
  // phones: the share sheet hands X the picture and the caption together
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], text: `${text}\n\ngrow yours: ${location.href}` }); return; } catch (e) { if (e.name === "AbortError") return; }
  }
  // computers: X links can't carry a picture, so put it on the clipboard (or in Downloads)
  if (window.ClipboardItem && navigator.clipboard?.write) {
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": file })]);
      window.open(post, "_blank", "noopener"); return say("Picture copied. Paste it into your post.");
    } catch {}
  }
  window.open(post, "_blank", "noopener"); save(file, file.name); say("Picture saved. Drag it into your post.");
};
let audio;
$("vid").onclick = () => {
  if (!window.MediaRecorder || !cv.captureStream) return say("This browser can't record video. Save the picture instead.");
  const stream = cv.captureStream(30);
  try {
    if (!audio) { const ctx = new AudioContext(), src = ctx.createMediaElementSource(music), out = ctx.createMediaStreamDestination(); src.connect(out); src.connect(ctx.destination); audio = { ctx, out }; }
    audio.ctx.resume(); music.currentTime = 0; music.play(); stream.addTrack(audio.out.stream.getAudioTracks()[0]);
  } catch {}
  const type = ["video/mp4", "video/webm"].find((m) => MediaRecorder.isTypeSupported(m)), parts = [];
  const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 8e6 });
  rec.ondataavailable = (e) => parts.push(e.data);
  rec.onstop = () => { music.pause(); $("sound").textContent = "Sound off"; $("vid").disabled = false; save(new Blob(parts, { type }), "my-christmas-tree." + (type.includes("mp4") ? "mp4" : "webm")); say("Video saved."); };
  born = performance.now(); $("vid").disabled = true; say("Recording 11 seconds…"); rec.start(); setTimeout(() => rec.stop(), 11000);
};

/* ---------- start ---------- */
window.film = (t, days, who, note) => { state = { who, people: [], days, note }; mode = "gh"; draw(t); return cv.toDataURL("image/jpeg", 0.93); };
if (!location.hash.includes("film")) { requestAnimationFrame(tick); requestAnimationFrame(snow); }
const q = new URLSearchParams(location.search);
if (q.get("x")) { setMode("x"); load(q.get("x"), (q.get("p") || "").split(",").filter((h) => ENTRY.test(h)).slice(0, 15)); }
else { setMode("gh"); load(q.get("u") || "charan-rathore"); }
