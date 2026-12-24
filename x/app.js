"use strict";
const $ = (id) => document.getElementById(id);
const cv = $("c"), g = cv.getContext("2d"), W = 1080, H = 1350, CX = W / 2;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches, MAX = 15;
let state = { who: "", people: [], note: "" }, born = performance.now(), posing = false, job = 0;
const load = (src) => { const i = new Image(); i.src = src; return i; };
const wish = load("wish.png"), sleigh = load("../santa-x.png?v=7");
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const clamp = (v) => Math.max(0, Math.min(1, v)), ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const pop = (v) => { v = clamp(v); return 1 + 2.7 * (v - 1) ** 3 + 1.7 * (v - 1) ** 2; };
const layer = (w, h) => { const k = document.createElement("canvas"); k.width = w; k.height = h; return k; };

/* ---------- the tree: boughs of needles, painted once from the ground up ---------- */
const half = (y) => 14 + (y - 150) * 0.475;
function sprig(col, tip) {
  const k = layer(84, 52), q = k.getContext("2d"); q.lineCap = "round";
  for (let n = 0; n < 46; n++) {
    const u = n / 46, x = 4 + u * 62, side = n % 2 ? 1 : -1, len = 17 * (1 - u * 0.45) + rnd() * 4;
    q.strokeStyle = u > 0.55 && n % 3 ? tip : col; q.lineWidth = 1.7;
    q.beginPath(); q.moveTo(x, 26); q.lineTo(x + len * 0.72, 26 + side * len * 0.62); q.stroke();
  }
  q.strokeStyle = "#3b2918"; q.lineWidth = 2; q.beginPath(); q.moveTo(0, 26); q.lineTo(64, 26); q.stroke();
  return k;
}
const SPRIGS = [["#06200f", "#0a2c17"], ["#0b3a20", "#12502d"], ["#125230", "#1f7244"], ["#1b6a3f", "#379062"]].map((c) => sprig(...c));
const bulbs = [];
const tree = (() => {
  const k = layer(W, H), q = k.getContext("2d");
  const wood = q.createLinearGradient(CX - 30, 0, CX + 30, 0); wood.addColorStop(0, "#24160c"); wood.addColorStop(0.4, "#5b3a20"); wood.addColorStop(1, "#1c1008");
  q.fillStyle = wood; q.fillRect(CX - 28, 1000, 56, 130);
  for (let row = 0; row < 27; row++) {
    const y = 1052 - row * 33, w = half(y), count = Math.round(9 + w / 17);
    for (let b = 0; b < count; b++) {
      // outside boughs first, so the ones facing you sit on top
      const m = b % 2 ? 1 : -1, f = m * (1 - Math.floor(b / 2) / Math.ceil(count / 2)) + (rnd() - 0.5) * 0.08;
      const tx = CX + f * w * (0.93 + rnd() * 0.14), ty = y + (1 - f * f) * 34 + rnd() * 16 - 8;
      const sx = CX + f * w * 0.12, sy = y - w * 0.3 - 26, ang = Math.atan2(ty - sy, tx - sx), steps = 4 + Math.round(w / 44);
      for (let s = 0; s <= steps; s++) {
        const u = s / steps, x = sx + (tx - sx) * u, yy = sy + (ty - sy) * (u * 0.72 + u * u * 0.28), shade = Math.min(3, Math.floor(u * 3.2 + rnd() * 0.9));
        for (const turn of s === steps ? [0] : [0.55, -0.55]) {
          q.save(); q.translate(x, yy); q.rotate(ang + turn - (ang > 1.57 ? -0.12 : 0.12)); const z = 0.62 + rnd() * 0.22; q.scale(z, z); q.drawImage(SPRIGS[shade], -10, -26); q.restore();
        }
      }
      if (rnd() < 0.3 && Math.abs(f) < 0.97) bulbs.push([tx, ty, rnd() * 6.3, rnd()]);
      if (rnd() < 0.36) { q.fillStyle = "rgba(226,237,250,.8)"; for (let s = 0; s < 6; s++) { q.beginPath(); q.ellipse(tx - 16 + s * 6 + rnd() * 3, ty - 7 - Math.sin((s / 5) * 3.14) * 4 + rnd() * 2, 4.6, 2.6, 0, 0, 7); q.fill(); } }
    }
  }
  // round the shape off: darker to the sides and at the heart of the tree
  q.globalCompositeOperation = "source-atop";
  const s = q.createLinearGradient(CX - 440, 0, CX + 440, 0); s.addColorStop(0, "rgba(1,6,8,.62)"); s.addColorStop(0.38, "rgba(1,6,8,0)"); s.addColorStop(0.6, "rgba(1,6,8,0)"); s.addColorStop(1, "rgba(1,6,8,.72)");
  q.fillStyle = s; q.fillRect(0, 0, W, H);
  return k;
})();

/* ---------- lights ---------- */
const glow = {};
function light(x, y, r, c, a) {
  if (!glow[c]) { const k = (glow[c] = layer(64, 64)), q = k.getContext("2d"), d = q.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, "#fff8e6"); d.addColorStop(0.1, c); d.addColorStop(0.28, c + "50"); d.addColorStop(1, c + "00"); q.fillStyle = d; q.fillRect(0, 0, 64, 64); }
  g.globalAlpha = a; g.drawImage(glow[c], x - r, y - r, r * 2, r * 2); g.globalAlpha = 1;
}

/* ---------- the likes, replies and reposts that hang between people ---------- */
const CHARMS = [[540, 458, 0], [460, 628, 1], [620, 628, 0], [366, 800, 0], [540, 826, 2], [714, 800, 1], [273, 986, 1], [454, 1000, 0], [626, 1000, 1], [807, 986, 2]];
function charm([x, y, kind], i, t) {
  const k = pop((t - 1.6 - i * 0.05) / 0.4); if (k <= 0) return;
  g.save(); g.translate(x, y); g.rotate(Math.sin(t * 1.6 + i) * 0.1); g.scale(k, k);
  g.strokeStyle = "#caa65c"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -26); g.lineTo(0, -14); g.stroke();
  const [hi, lo] = [["#ff7fa6", "#c40f4c"], ["#8fd0ff", "#1168b3"], ["#6fe3b2", "#08794f"]][kind], c = g.createRadialGradient(-5, -6, 1, 0, 0, 20); c.addColorStop(0, hi); c.addColorStop(1, lo); g.fillStyle = g.strokeStyle = c;
  g.beginPath();
  if (kind === 0) { g.moveTo(0, 15); g.bezierCurveTo(-24, -2, -15, -19, 0, -8); g.bezierCurveTo(15, -19, 24, -2, 0, 15); g.fill(); }
  else if (kind === 1) { g.ellipse(0, -1, 16, 13, 0, 0, 7); g.moveTo(-4, 9); g.lineTo(-9, 19); g.lineTo(6, 11); g.fill(); }
  else { g.lineWidth = 5; g.lineJoin = "round"; g.moveTo(-15, 1); g.lineTo(-9, -7); g.lineTo(-3, 1); g.moveTo(-9, -5); g.lineTo(-9, 9); g.lineTo(3, 9); g.moveTo(3, -1); g.lineTo(9, 7); g.lineTo(15, -1); g.moveTo(9, 5); g.lineTo(9, -9); g.lineTo(-3, -9); g.stroke(); }
  g.fillStyle = "#ffffffb0"; if (kind < 2) { g.beginPath(); g.ellipse(-6, -7, 4, 2.4, -0.6, 0, 7); g.fill(); }
  g.restore();
}

/* ---------- people ---------- */
const ROWS = [[1, 172, 0, 62], [2, 372, 90, 50], [3, 546, 160, 47], [4, 718, 261, 45], [5, 892, 356, 44]];
function place(i) {
  let row = 0, first = 0; while (i >= first + ROWS[row][0]) first += ROWS[row++][0];
  const [n, y, w, r] = ROWS[row], u = n > 1 ? ((i - first) / (n - 1)) * 2 - 1 : 0;
  return { x: CX + u * w, y: y + (1 - u * u) * (n > 2 ? 20 : 0), r, row };
}
// the thread: one line through everyone, like a reply chain, from the last person up to the star
const chain = (() => {
  const at = Array.from({ length: MAX }, (_, i) => place(i)), rows = [4, 3, 2, 1, 0], out = [];
  rows.forEach((r, n) => { const p = at.filter((q) => q.row === r); out.push(...(n % 2 ? p.reverse() : p)); });
  return out;
})();
function thread(t) {
  const k = ease((t - 1.3) / 2.6); if (!k || !state.people.length) return;
  const p = new Path2D(); p.moveTo(chain[0].x, chain[0].y);
  for (let i = 1; i < chain.length; i++) { const a = chain[i - 1], b = chain[i]; if (a.row === b.row) p.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + 40, b.x, b.y); else p.bezierCurveTo(a.x + (a.x > CX ? 60 : -60), a.y - 50, b.x + (b.x > CX ? 70 : -70), b.y + 60, b.x, b.y); }
  g.save(); g.lineCap = "round"; g.setLineDash([3300 * k, 9999]);
  g.strokeStyle = "#0009"; g.lineWidth = 9; g.stroke(p); g.strokeStyle = "#cfd9de"; g.lineWidth = 4; g.stroke(p); g.restore();
}
function star(t) {
  const s = pop((t - 0.9) / 0.5); if (s <= 0) return;
  const { x, y } = place(0), R = (state.people.length ? 128 : 76) * s;
  g.globalCompositeOperation = "lighter"; light(x, y, R * 2.5, "#ffc65c", 0.6 + 0.08 * Math.sin(t * 2)); g.globalCompositeOperation = "source-over";
  for (let k = 0; k < 10; k++) { // ten facets, so it reads as cut metal
    const q = (n) => { const a = -Math.PI / 2 + (n * Math.PI) / 5, d = n % 2 ? R * 0.56 : R; return [x + d * Math.cos(a), y + d * Math.sin(a)]; };
    g.fillStyle = g.strokeStyle = k % 2 ? "#e0a53a" : "#ffe6a8"; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(...q(k)); g.lineTo(...q(k + 1)); g.closePath(); g.fill(); g.stroke();
  }
}
function person(p, i, t) {
  const at = 1.5 + (state.people.length - 1 - i) * 0.17, s = pop((t - at) / 0.45); if (s <= 0) return;
  const q = place(i), r = q.r, sway = i && !posing ? Math.sin(t * 1.3 + i * 1.7) * 0.035 : 0;
  g.save(); g.translate(q.x, q.y - r - 22); g.rotate(sway); g.translate(0, r + 22); g.scale(s, s);
  if (i) { g.strokeStyle = "#e9c46e"; g.lineWidth = 2; g.beginPath(); g.arc(0, -r - 15, 5, 0, 7); g.stroke(); g.fillStyle = "#e0b04a"; g.beginPath(); g.roundRect(-9, -r - 11, 18, 12, 3); g.fill(); }
  g.shadowColor = "#000d"; g.shadowBlur = 22; g.shadowOffsetY = 8; g.fillStyle = "#10151c"; g.beginPath(); g.arc(0, 0, r + 4, 0, 7); g.fill(); g.shadowColor = "transparent";
  g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip();
  if (p.img.complete && p.img.naturalWidth) g.drawImage(p.img, -r, -r, r * 2, r * 2);
  else { g.fillStyle = ["#a4152a", "#17683d", "#1d4f8f", "#8a5a12"][i % 4]; g.fillRect(-r, -r, r * 2, r * 2); g.fillStyle = "#fff"; g.font = `600 ${r}px Inter, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(p.name[0].toUpperCase(), 0, 3); }
  const v = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.3, 0, 0, r); v.addColorStop(0, "#fff0"); v.addColorStop(0.8, "#0001"); v.addColorStop(1, "#0009"); g.fillStyle = v; g.fillRect(-r, -r, r * 2, r * 2);
  g.restore();
  g.strokeStyle = "#ffffff8c"; g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); g.arc(0, 0, r - 7, 3.5, 4.4); g.stroke();
  g.strokeStyle = "#f1cc7c"; g.lineWidth = 3.5; g.beginPath(); g.arc(0, 0, r + 2, 0, 7); g.stroke();
  if (p.n) { const b = String(p.n), w = 18 + b.length * 12; g.font = "600 20px Inter, sans-serif"; g.fillStyle = i ? "#f4f1ea" : "#d7192d"; g.beginPath(); g.roundRect(r * 0.72 - w / 2, -r * 0.72 - 15, w, 30, 15); g.fill(); g.fillStyle = i ? "#0a0d12" : "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(b, r * 0.72, -r * 0.72 + 1); }
  const name = "@" + (p.name.length > 14 ? p.name.slice(0, 13) + "\u2026" : p.name); let size = i ? 19 : 23; const room = i ? [0, 172, 156, 168, 172][q.row] : 260; do g.font = `500 ${size--}px Inter, sans-serif`; while (g.measureText(name).width + 18 > room); const w = g.measureText(name).width + 18, y = r + (i ? 21 : 27);
  g.fillStyle = "#04070be0"; g.beginPath(); g.roundRect(-w / 2, y - 14, w, 28, 14); g.fill(); g.fillStyle = "#f4f1ea"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(name, 0, y + 1);
  g.restore();
}

/* ---------- Santa and the robins fly behind the tree, so nobody's face is covered ---------- */
function santa(t) {
  if (!sleigh.naturalWidth) return;
  const fw = sleigh.naturalWidth, fh = sleigh.naturalHeight / 16, z = 0.6;
  if (posing) return g.drawImage(sleigh, 0, 0, fw, fh, 40, 200, fw * z, fh * z);
  const k = ((t - 3.6 + 15) % 15) / 7; if (t < 3.6 || k > 1) return;
  g.drawImage(sleigh, 0, (Math.floor(t * 17) % 16) * fh, fw, fh, -fw * z + k * (W + fw * z), 330 - Math.sin(k * 3.14) * 40 - k * 130 + Math.sin(t * 3) * 6, fw * z, fh * z);
}

/* ---------- snow ---------- */
function crystal(R, kind) {
  const n = R * 2 + 8, k = layer(n, n), q = k.getContext("2d"); q.translate(n / 2, n / 2); q.strokeStyle = "#eef4ff"; q.lineCap = "round";
  const br = [[[0.42, 0.34], [0.68, 0.24]], [[0.34, 0.22], [0.56, 0.36], [0.78, 0.2]], [[0.55, 0.42]]][kind];
  for (let a = 0; a < 6; a++) { q.save(); q.rotate((a * Math.PI) / 3); q.lineWidth = Math.max(1, R * 0.09); q.beginPath(); q.moveTo(0, 0); q.lineTo(R, 0); for (const [at, len] of br) for (const s of [1, -1]) { q.moveTo(R * at, 0); q.lineTo(R * (at + len * 0.55), s * R * len * 0.8); } q.stroke(); q.restore(); }
  return k;
}
const CR = [crystal(6, 0), crystal(8, 1), crystal(10, 2), crystal(13, 0)];
const drops = (n) => Array.from({ length: n }, (_, i) => ({ x: rnd(), y: rnd(), k: i % 4, v: 15 + rnd() * 24, p: rnd() * 6, s: rnd() - 0.5, dot: i % 3 }));
function fall(q, list, w, h, t, a) {
  for (const f of list) {
    const x = f.x * w + Math.sin(t * 0.7 + f.p) * 16, y = ((f.y * h + t * f.v) % (h + 30)) - 15; q.globalAlpha = a * (f.dot ? 0.6 : 1);
    if (f.dot) { q.fillStyle = "#e6eeff"; q.beginPath(); q.arc(x, y, 1 + f.k * 0.45, 0, 7); q.fill(); }
    else { q.save(); q.translate(x, y); q.rotate(f.p + f.s * t); q.drawImage(CR[f.k], -CR[f.k].width / 2, -CR[f.k].height / 2); q.restore(); }
  }
  q.globalAlpha = 1;
}
const near = drops(80), far = drops(80), sky = drops(90), sn = $("snow"), s2 = sn.getContext("2d");

/* ---------- frame ---------- */
const night = g.createRadialGradient(CX, 640, 60, CX, 640, 900); night.addColorStop(0, "#0d1a1c"); night.addColorStop(0.55, "#05090d"); night.addColorStop(1, "#020305");
function draw(t) {
  g.globalAlpha = 1; g.fillStyle = night; g.fillRect(0, 0, W, H);
  fall(g, far, W, H, t, 0.4); santa(t);
  g.globalAlpha = 0.55; g.fillStyle = "#010304"; g.beginPath(); g.ellipse(CX, 1122, 380, 20, 0, 0, 7); g.fill(); g.globalAlpha = 1;
  // it grows from the ground up
  const k = ease(t / 1.1), top = 1140 - k * 1100; if (k) g.drawImage(tree, 0, top, W, 1140 - top, 0, top, W, 1140 - top);
  g.globalCompositeOperation = "lighter";
  bulbs.forEach(([x, y, p, c], i) => { const b = ease((t - 0.5 - (1080 - y) / 900) / 0.4); if (b) light(x, y, 21, c < 0.8 ? "#ffb347" : "#ff5a4a", b * (0.72 + 0.28 * Math.sin(t * 1.7 + p))); });
  g.globalCompositeOperation = "source-over";
  fall(g, near, W, H, t, 0.75); thread(t); if (state.people.length) CHARMS.forEach((c, i) => charm(c, i, t)); star(t);
  for (let i = state.people.length - 1; i >= 0; i--) person(state.people[i], i, t);
  const a = ease((t - 2.2) / 0.8);
  if (wish.naturalWidth) { g.globalAlpha = a; g.drawImage(wish, 60, 1112, 960, (960 * wish.naturalHeight) / wish.naturalWidth); }
  g.globalAlpha = a; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = "#c9d0da"; g.font = "400 27px Inter, sans-serif";
  g.fillText(state.who ? `@${state.who}${state.note ? " \u00b7 " + state.note : ""}` : "whoever talks to you most gets the star", CX, 1314); g.globalAlpha = 1;
}
const tick = (now) => { draw(still ? 30 : (now - born) / 1000); requestAnimationFrame(tick); };
const page = (now) => { sn.width = innerWidth; sn.height = innerHeight; fall(s2, sky, sn.width, sn.height, still ? 0 : now / 1000, 0.35); if (!still) requestAnimationFrame(page); };

/* ---------- people in, people out ---------- */
const say = (s) => ($("status").textContent = s), HANDLE = /^\w{1,15}$/;
const clean = (s) => s.trim().replace(/^https?:\/\/(www\.|mobile\.)?(x|twitter)\.com\//i, "").replace(/^@/, "").replace(/[/?\s].*$/, "");
// handle, or handle~photo~count
function human(entry) {
  const [name, pic, n] = entry.split("~"), src = pic?.startsWith("https://pbs.twimg.com/") ? pic : pic ? `https://pbs.twimg.com/profile_images/${pic.replace(/\.(\w+)$/, "_400x400.$1")}` : `https://unavatar.io/x/${name}`;
  const img = new Image(); img.crossOrigin = "anonymous"; img.src = src; return { entry, name, img, src, n: +n || 0 };
}
function show(people) {
  state.people = people; $("list").replaceChildren(...people.map((p) => {
    const li = document.createElement("li"), a = document.createElement("a"), im = document.createElement("img"), s = document.createElement("span"), b = document.createElement("b");
    a.href = "https://x.com/" + p.name; a.target = "_blank"; a.rel = "noopener"; im.src = p.src; im.alt = ""; im.onerror = () => (im.style.visibility = "hidden"); s.textContent = "@" + p.name; b.textContent = p.n || ""; a.append(im, s, b); li.append(a); return li;
  }));
  $("tag").hidden = !people.length;
}
function link() {
  const q = new URLSearchParams({ x: state.who }); if (state.people.length) q.set("p", state.people.map((p) => p.entry).join(",")); if (state.total) q.set("t", state.total);
  history.replaceState(null, "", "?" + q.toString().replace(/%2C/g, ",").replace(/%7E/g, "~").replace(/%2F/g, "/"));
}
function owner(who, total, pic) {
  const [posts, folk] = (total || "").split("-").map(Number);
  state = { who, people: [], total: posts && folk ? total : "", note: posts && folk ? `${posts} replies and mentions from ${folk} people, last 7 days` : "" };
  $("who").value = who; $("mine").textContent = "@" + who; $("me").hidden = false; $("me").onerror = () => ($("me").hidden = true); $("me").src = pic || `https://unavatar.io/x/${who}`;
}
async function decorate(who, entries = [], total = "") {
  const id = ++job; owner(who, total); $("add").hidden = true; born = performance.now();
  if (entries.length) { show(entries.map(human)); say(state.note ? `${state.note}. The top ${entries.length} are on the tree.` : `${entries.length} of your people are on the tree.`); return link(); }
  show([]); link(); say("Counting your last 7 days\u2026");
  try {
    const r = await fetch(`/api/circle?handle=${who}`); if (!r.ok) throw r; const d = await r.json(); if (id !== job) return;
    owner(who, `${d.posts}-${d.from}`); show(d.people.map((p) => human([p.handle, p.avatar, p.count].join("~")))); born = performance.now(); link();
    say(d.people.length ? `${state.note}.` : "Nobody replied to or mentioned you in the last 7 days. Add your people yourself.");
    if (!d.people.length) $("add").hidden = false;
  } catch { if (id === job) { $("add").hidden = false; say(""); $("friend").focus(); } }
}
$("f").onsubmit = (e) => { e.preventDefault(); const raw = $("who").value.trim(), w = clean(raw); HANDLE.test(w) && !/\s/.test(raw) ? decorate(w) : say("That doesn't look like an X handle."); };
$("add").onsubmit = (e) => {
  e.preventDefault(); const names = $("friend").value.split(/[\s,]+/).map(clean).filter((n, i, all) => HANDLE.test(n) && all.findIndex((m) => m.toLowerCase() === n.toLowerCase()) === i && !state.people.some((p) => p.name.toLowerCase() === n.toLowerCase()));
  if (!names.length) return say("Type a handle that isn't on the tree yet.");
  const was = state.people.length, next = [...state.people, ...names.map(human)].slice(0, MAX); show(next); $("friend").value = "";
  born = performance.now() - (was ? 2300 : 1000) ; link(); say(next.length === MAX ? "Your tree is full." : `${next.length} of ${MAX} hung.`);
};
cv.onclick = (e) => { const r = cv.getBoundingClientRect(), x = ((e.clientX - r.left) * W) / r.width, y = ((e.clientY - r.top) * H) / r.height, i = state.people.findIndex((_, i) => { const q = place(i); return Math.hypot(q.x - x, q.y - y) < q.r + 8; }); if (i >= 0) window.open("https://x.com/" + state.people[i].name, "_blank", "noopener"); };
$("tag").onclick = () => { const c = $("caption"), t = state.people.slice(0, 3).map((p) => "@" + p.name).filter((n) => !c.value.includes(n)); if (t.length) c.value = `${c.value.trim()}\n\n${t.join(" ")}`; fit(); };

const fit = () => { const c = $("caption"); c.style.height = "auto"; c.style.height = c.scrollHeight + "px"; };
$("caption").oninput = fit; addEventListener("resize", fit); document.fonts?.ready.then(fit);

/* ---------- out to X ---------- */
function save(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
function picture() {
  posing = true; draw(20); let url; try { url = cv.toDataURL("image/png"); } finally { posing = false; }
  return new File([Uint8Array.from(atob(url.split(",")[1]), (c) => c.charCodeAt(0))], "my-tree.png", { type: "image/png" });
}
$("png").onclick = () => { try { save(picture(), "my-tree.png"); say("Picture saved."); } catch { say("Couldn't save the picture."); } };
$("share").onclick = async () => {
  const text = $("caption").value.trim(), post = `https://x.com/intent/post?text=${encodeURIComponent(text)}`, file = picture();
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) { try { return await navigator.share({ files: [file], text }); } catch (e) { if (e.name === "AbortError") return; } }
  if (window.ClipboardItem && navigator.clipboard?.write) { try { await navigator.clipboard.write([new ClipboardItem({ "image/png": file })]); window.open(post, "_blank", "noopener"); return say("Picture copied. Paste it into your post."); } catch {} }
  window.open(post, "_blank", "noopener"); save(file, file.name); say("Picture saved. Drag it into your post.");
};
let audio;
$("vid").onclick = () => {
  if (!window.MediaRecorder || !cv.captureStream) return say("This browser can't record video. Save the picture instead.");
  const stream = cv.captureStream(30), music = $("music");
  try { if (!audio) { const c = new AudioContext(), s = c.createMediaElementSource(music), o = c.createMediaStreamDestination(); s.connect(o); s.connect(c.destination); audio = { c, o }; } audio.c.resume(); music.currentTime = 0; music.play(); stream.addTrack(audio.o.stream.getAudioTracks()[0]); } catch {}
  const type = ["video/mp4", "video/webm"].find((m) => MediaRecorder.isTypeSupported(m)), parts = [], rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 8e6 });
  rec.ondataavailable = (e) => parts.push(e.data);
  rec.onstop = () => { music.pause(); $("vid").disabled = false; save(new Blob(parts, { type }), "my-tree." + (type.includes("mp4") ? "mp4" : "webm")); say("Video saved."); };
  born = performance.now(); $("vid").disabled = true; say("Recording 11 seconds\u2026"); rec.start(); setTimeout(() => rec.stop(), 11000);
};

/* ---------- start ---------- */
requestAnimationFrame(tick); requestAnimationFrame(page);
const q = new URLSearchParams(location.search), who = clean(q.get("x") || "");
const EXAMPLE = "sinhaharsh12~2073640603754332160/ssHyhc-P.jpg~14,suvraadeep~2120135765892157440/oaJBbOoF.jpg~13,himalayanguy_7~2073554950844735488/e8gTYUXD.jpg~7,bunny__777~2135629758457384960/ViJJAunO.jpg~7,Kakcode~2101076123945955328/mcKaQVuo.jpg~6,AkshitaKejriwal~2055909113843138561/J4ce8Mht.jpg~6,Bee_Bombshell~2103126602922233856/MUGiHp_p.jpg~5,WajihaHaiderr~2135321981365157888/sLQVGKKD.jpg~5,shivanshgupta36~2093681845011660800/fU00d-oz.jpg~5,samtoosoon~2135808815115460608/6SAGcNMX.jpg~5,rpaiv17~2130365969625432064/xaoWkZ5K.jpg~4,Sammyahwr~2112913989122629632/X4sxY_MR.jpg~4,purvaasays~2092988880656216064/bV7a-dKf.jpg~4,sandyyy_dev~1956024496227225601/mG7PVi6u.jpg~4,allankoechke~2108325343861891072/HR9-LSP6.jpg~3";
const ENTRY = /^\w{1,15}(~(\d+\/[\w-]+\.(jpg|jpeg|png))?(~\d{1,4})?)?$/i;
if (HANDLE.test(who)) decorate(who, (q.get("p") || "").split(",").filter((e) => ENTRY.test(e)).slice(0, MAX), /^\d+-\d+$/.test(q.get("t") || "") ? q.get("t") : "");
else { decorate("huesofbanter", EXAMPLE.split(","), "268-144"); history.replaceState(null, "", location.pathname); $("who").value = ""; }
