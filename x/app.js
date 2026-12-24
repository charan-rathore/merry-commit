"use strict";
const $ = (id) => document.getElementById(id);
const cv = $("c"), g = cv.getContext("2d"), W = 1080, H = 1350, CX = W / 2;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches, MAX = 40;
let state = { who: "", people: [], note: "" }, born = performance.now(), posing = false, job = 0;
const load = (src) => { const i = new Image(); i.src = src; return i; };
const fir = load("fir.webp?v=1"), nightPic = load("night.webp?v=1");
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const clamp = (v) => Math.max(0, Math.min(1, v)), ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const pop = (v) => { v = clamp(v); return 1 + 2.7 * (v - 1) ** 3 + 1.7 * (v - 1) ** 2; };
const layer = (w, h) => { const k = document.createElement("canvas"); k.width = w; k.height = h; return k; };

/* ---------- lamps: where each one hangs on the rendered tree [x, y, nearness] ---------- */
const LAMPS = [[138,1031,105],[122,1014,110],[131,1009,112],[141,1008,115],[144,1011,119],[151,1012,121],[165,1004,123],[179,989,125],[193,971,130],[212,969,130],[233,968,134],[241,974,135],[272,975,137],[310,966,139],[324,953,140],[348,940,141],[388,934,143],[416,938,144],[447,951,143],[478,953,144],[501,946,145],[549,932,146],[565,923,146],[601,923,145],[633,934,143],[666,946,142],[699,952,141],[714,946,141],[749,938,140],[775,934,137],[806,934,137],[814,948,133],[845,960,132],[865,966,131],[875,966,128],[881,962,125],[915,960,122],[913,963,119],[930,976,116],[932,990,113],[929,997,111],[926,999,107],[925,996,103],[937,990,102],[919,995,99],[912,1006,96],[167,959,98],[176,960,101],[162,962,104],[171,960,106],[169,945,110],[174,932,112],[188,916,116],[193,911,119],[196,914,121],[220,918,123],[224,912,126],[251,897,130],[266,885,131],[290,874,132],[308,867,135],[348,869,137],[377,876,138],[407,878,138],[430,868,139],[463,854,140],[501,846,140],[516,844,141],[554,851,141],[586,862,141],[611,864,140],[657,859,139],[677,853,137],[704,844,138],[732,848,136],[757,862,134],[781,875,132],[802,884,129],[832,881,127],[832,875,125],[855,871,123],[878,880,119],[884,891,118],[887,906,114],[889,915,111],[894,913,109],[891,911,105],[886,912,101],[895,918,98],[894,929,96],[210,904,94],[208,898,98],[211,884,101],[199,867,104],[209,851,109],[214,846,111],[216,848,114],[224,849,117],[251,842,120],[250,829,122],[271,810,125],[294,799,127],[323,796,129],[332,798,131],[365,804,132],[399,801,133],[414,786,135],[444,773,136],[489,766,136],[511,768,136],[553,778,136],[587,786,135],[607,785,136],[641,778,135],[664,772,133],[696,768,132],[720,773,131],[750,785,130],[774,802,126],[787,807,124],[808,801,123],[825,800,119],[835,797,118],[839,811,113],[856,826,110],[849,837,108],[865,844,105],[863,845,101],[851,840,98],[848,842,95],[254,826,95],[243,821,97],[249,805,100],[241,786,104],[249,771,108],[255,770,109],[265,767,114],[262,767,116],[283,756,120],[307,742,121],[320,727,123],[346,716,125],[375,713,127],[400,718,128],[424,721,129],[459,714,132],[477,704,132],[518,689,133],[543,685,133],[588,688,133],[610,698,132],[633,710,130],[666,713,128],[691,707,127],[722,699,126],[752,700,124],[759,710,122],[775,726,119],[794,738,117],[798,746,113],[810,744,110],[823,742,107],[816,744,104],[813,759,100],[808,774,97],[801,786,94],[295,737,94],[284,735,98],[279,734,100],[286,722,103],[287,702,107],[293,682,111],[304,671,113],[322,666,116],[325,668,118],[355,665,121],[377,655,123],[396,641,125],[433,624,127],[463,616,128],[499,622,127],[528,629,128],[549,634,128],[582,630,128],[620,625,126],[649,617,125],[669,615,125],[700,626,123],[717,640,120],[737,654,117],[751,658,115],[771,656,112],[776,657,108],[787,662,105],[788,673,103],[784,691,99],[771,703,96],[326,670,94],[315,652,97],[318,633,100],[320,621,104],[322,614,107],[337,614,110],[354,608,113],[365,594,116],[386,576,118],[415,559,120],[442,553,121],[478,552,123],[502,559,123],[533,560,124],[566,555,124],[601,548,123],[630,541,122],[660,543,120],[686,556,118],[697,572,115],[720,585,112],[736,589,109],[742,589,106],[741,586,104],[743,596,99],[742,610,96],[361,579,95],[357,560,99],[357,545,102],[358,538,106],[375,537,109],[391,530,112],[408,515,114],[430,495,117],[458,480,118],[496,474,119],[526,478,119],[562,486,119],[589,490,118],[616,488,117],[644,483,115],[670,483,112],[686,489,110],[697,505,107],[706,524,103],[710,538,99],[702,541,96],[394,502,97],[395,478,101],[396,456,105],[411,440,108],[435,437,110],[458,434,113],[489,430,114],[525,419,115],[553,407,115],[588,398,114],[615,405,112],[644,419,109],[662,436,106],[667,450,102],[666,453,99],[659,454,95],[436,412,96],[433,401,100],[439,390,105],[461,378,108],[492,361,110],[528,343,111],[565,334,110],[597,335,109],[619,350,106],[632,369,101],[625,383,97],[473,344,96],[470,328,101],[497,306,105],[538,285,106],[582,276,104],[587,280,98],[531,273,95]];
const glow = {};
function light(x, y, r, c, a) {
  if (!glow[c]) { const k = (glow[c] = layer(64, 64)), q = k.getContext("2d"), d = q.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, "#fff8e6"); d.addColorStop(0.1, c); d.addColorStop(0.28, c + "50"); d.addColorStop(1, c + "00"); q.fillStyle = d; q.fillRect(0, 0, 64, 64); }
  g.globalAlpha = a; g.drawImage(glow[c], x - r, y - r, r * 2, r * 2); g.globalAlpha = 1;
}

/* ---------- people: closest at the top, everyone facing you ---------- */
const SR = 74;
function bake(p, i) { // one round ornament per person, painted once
  const k = (p.disc ||= layer(SR * 2 + 20, SR * 2 + 20)), q = k.getContext("2d"), c = SR + 10, r = SR - 8;
  q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, k.width, k.height); q.translate(c, c);
  q.save(); q.beginPath(); q.arc(0, 0, r, 0, 7); q.clip();
  if (p.img.complete && p.img.naturalWidth) q.drawImage(p.img, -r, -r, r * 2, r * 2);
  else { q.fillStyle = ["#8f1326", "#14583a", "#1b4478", "#7a5010", "#4b2f73"][i % 5]; q.fillRect(-r, -r, r * 2, r * 2); q.fillStyle = "#fff"; q.font = `600 ${r}px Inter, sans-serif`; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText(p.name[0].toUpperCase(), 0, 4); }
  const v = q.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.3, 0, 0, r); v.addColorStop(0, "#fff0"); v.addColorStop(0.75, "#0000"); v.addColorStop(1, "#000a"); q.fillStyle = v; q.fillRect(-r, -r, r * 2, r * 2); q.restore();
  q.strokeStyle = "#ffffff80"; q.lineWidth = 5; q.lineCap = "round"; q.beginPath(); q.arc(0, 0, r - 9, 3.5, 4.4); q.stroke();
  q.strokeStyle = "#f3cf82"; q.lineWidth = 5; q.beginPath(); q.arc(0, 0, r + 3, 0, 7); q.stroke();
}
function arrange(people) {
  const n = people.length - 1, top = Math.max(1, people[1]?.n || 1);
  people.forEach((p, i) => { p.size = i ? Math.max(n > 24 ? 32 : 38, 48 * Math.sqrt((p.n || 1) / top)) : 62; });
  // pick the spacing whose last row comes out full
  const rows = (roomy) => { const out = []; let i = 1, y = 322; while (i <= n) { const w = 74 + (y - 240) * 0.445, row = []; let used = 0; while (i <= n && (used + people[i].size * 2 * roomy + 8 <= w * 2 || !row.length)) { used += people[i].size * 2 * roomy + 8; row.push(people[i++]); } out.push({ row, w, y, fill: used / (w * 2) }); y += Math.max(...row.map((p) => p.size)) * 2 + 26; } return out; };
  let best = rows(1.5); for (let k = 1; k < 1.9; k += 0.02) { const r = rows(k), score = (x) => (x.at(-1)?.fill || 0) - Math.abs((x.at(-1)?.y || 0) - 1010) / 260; if (score(r) > score(best)) best = r; }
  const end = best.at(-1)?.y || 0, squeeze = end > 1035 ? 713 / (end - 322) : 1;
  for (const { row, w, y } of best) { const total = row.reduce((z, p) => z + p.size * 2, 0), gap = Math.min(row.length > 1 ? (w * 2 - total) / row.length : 0, 90); let x = CX - (total + gap * row.length) / 2;
    for (const p of row) { const z = p.size * 2 + gap; p.px = x + z / 2; p.py = 322 + (y - 322) * squeeze + (1 - ((p.px - CX) / w) ** 2) * 16 + ((people.indexOf(p) * 7) % 5) * 5 - 10; p.shrink = Math.sqrt(squeeze); x += z; } }
  people.forEach((p, i) => { bake(p, i); p.img.onload = () => bake(p, i); });
}
const SHADE = (() => { const k = layer(128, 128), q = k.getContext("2d"), c = q.createRadialGradient(64, 64, 30, 64, 64, 64); c.addColorStop(0, "rgba(0,6,4,.6)"); c.addColorStop(1, "rgba(0,6,4,0)"); q.fillStyle = c; q.fillRect(0, 0, 128, 128); return k; })();
let hover = -1;
function spot(p, i) { return i ? { x: p.px, y: p.py, r: p.size * p.shrink } : { x: CX, y: 172, r: 62 }; }
function person(p, i, q, t) {
  const k = i ? pop((t - 1.1 - ((q.y - 300) / 760) * 1.1 - (i % 5) * 0.05) / 0.45) : pop((t - 0.8) / 0.5); if (k <= 0) return;
  const d = q.r * ((SR * 2 + 20) / (SR * 2)) * k * (hover === i ? 1.14 : 1);
  g.save(); g.translate(q.x, q.y - q.r - 16); if (i && !posing && !still) g.rotate(Math.sin(t * 1.1 + i * 2.1) * 0.022); g.translate(0, q.r + 16);
  if (i) {
    g.drawImage(SHADE, 5 - d * 1.25, 9 - d * 1.25, d * 2.5, d * 2.5);
    g.strokeStyle = "#d8b871"; g.lineWidth = 1.6; g.beginPath(); g.arc(0, -d - 5, 4.5, 0, 7); g.stroke(); const c = g.createLinearGradient(-6, 0, 6, 0); c.addColorStop(0, "#8c6a2c"); c.addColorStop(0.4, "#f6dfa2"); c.addColorStop(1, "#8c6a2c"); g.fillStyle = c; g.fillRect(-6, -d - 2, 12, 8);
  }
  g.drawImage(p.disc, -d, -d, d * 2, d * 2);
  if (p.n > 1) { const b = String(p.n), z = i ? Math.max(15, q.r * 0.4) : 25, w = z * 0.95 + b.length * z * 0.58; g.font = `600 ${z}px Inter, sans-serif`; g.fillStyle = i ? "#fbf6ea" : "#c8202f"; g.beginPath(); g.roundRect(q.r * 0.7 - w / 2, -q.r * 0.74 - z * 0.7, w, z * 1.4, z * 0.7); g.fill(); g.fillStyle = i ? "#12201a" : "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(b, q.r * 0.7, -q.r * 0.74 + 1); }
  g.restore();
}
function plate(x, y, text, size) {
  g.font = `500 ${size}px Inter, sans-serif`; const w = g.measureText(text).width + size; x = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, x));
  g.fillStyle = "#04070be6"; g.beginPath(); g.roundRect(x - w / 2, y - size * 0.75, w, size * 1.5, size * 0.75); g.fill(); g.fillStyle = "#f4f1ea"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, x, y + 1);
}
function star(t) {
  const s = pop((t - 0.5) / 0.6); if (s <= 0) return;
  const x = CX, y = 172, R = (state.people.length ? 120 : 70) * s;
  g.globalCompositeOperation = "lighter"; light(x, y, R * 3, "#ffc65c", 0.55 + 0.08 * Math.sin(t * 2)); g.globalCompositeOperation = "source-over";
  for (let k = 0; k < 10; k++) {
    const q = (n) => { const a = -Math.PI / 2 + (n * Math.PI) / 5, d = n % 2 ? R * 0.56 : R; return [x + d * Math.cos(a), y + d * Math.sin(a)]; };
    g.fillStyle = g.strokeStyle = k % 2 ? "#e0a53a" : "#ffe6a8"; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(...q(k)); g.lineTo(...q(k + 1)); g.closePath(); g.fill(); g.stroke();
  }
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
let spots = [];
function draw(t) {
  g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.fillStyle = "#0b1628"; g.fillRect(0, 0, W, H);
  if (nightPic.naturalWidth) g.drawImage(nightPic, 0, 0, W, H);
  fall(g, far, W, H, t, 0.35); if (fir.naturalWidth) g.drawImage(fir, 0, 0, W, H);
  // the lamps come on from the foot of the tree to the top
  g.globalCompositeOperation = "lighter";
  LAMPS.forEach(([x, y, z], i) => { const k = ease((t - 0.2 - (1100 - y) / 900) / 0.35); if (k) light(x, y, 11 + z * 0.075, "#ffb84d", k * (0.8 + 0.2 * Math.sin(t * 1.5 + i * 2.4))); });
  g.globalCompositeOperation = "source-over"; star(t);
  spots = state.people.map((p, i) => ({ p, i, q: spot(p, i) })); for (let i = spots.length - 1; i >= 0; i--) if (i !== hover) person(spots[i].p, i, spots[i].q, t); if (spots[hover]) person(spots[hover].p, hover, spots[hover].q, t);
  if (spots[0] && t > 1.2) plate(CX, 262, `@${spots[0].p.name}`, 23);
  if (!posing && spots[hover]) { const { p, q } = spots[hover]; plate(q.x, q.y + q.r + 26, `@${p.name}${p.n ? ` \u00b7 ${p.n} ${p.n === 1 ? "time" : "times"} this week` : ""}`, 25); }
  g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = "#fbf6ea"; g.font = '500 92px "Cormorant Garamond", Georgia, serif'; g.fillText("Merry Christmas", CX, 1264);
  g.fillStyle = "#c4d2e0"; g.font = "400 25px Inter, sans-serif"; g.fillText(state.who ? `@${state.who}${state.note ? " \u00b7 " + state.note : ""}` : "whoever talks to you most gets the star", CX, 1310);
  if (!posing) fall(g, near, W, H, t, 0.6);
}
const tick = (now) => { draw(still ? 30 : (now - born) / 1000); requestAnimationFrame(tick); };
const size = () => { sn.width = innerWidth; sn.height = innerHeight; }; size(); addEventListener("resize", size);
const page = (now) => { s2.clearRect(0, 0, sn.width, sn.height); fall(s2, sky, sn.width, sn.height, still ? 0 : now / 1000, 0.4); if (!still) requestAnimationFrame(page); };

/* ---------- people in, people out ---------- */
const API = "/api/circle", EXAMPLE = "huesofbanter";
const say = (s) => ($("status").textContent = s), HANDLE = /^\w{1,15}$/;
const clean = (s) => s.trim().replace(/^https?:\/\/(www\.|mobile\.)?(x|twitter)\.com\//i, "").replace(/^@/, "").replace(/[/?\s].*$/, "");
// handle, or handle~photo~count
function human(entry) {
  const [name, pic, n] = entry.split("~"), src = pic?.startsWith("https://pbs.twimg.com/") ? pic : pic ? `https://pbs.twimg.com/profile_images/${pic.replace(/\.(\w+)$/, "_bigger.$1")}` : `https://unavatar.io/x/${name}`;
  const img = new Image(); img.crossOrigin = "anonymous"; img.src = src; return { entry, name, img, src, n: +n || 0 };
}
function show(people) {
  state.people = people; hover = -1; arrange(people); $("list").replaceChildren(...people.slice(0, 16).map((p) => {
    const li = document.createElement("li"), a = document.createElement("a"), im = document.createElement("img"), s = document.createElement("span"), b = document.createElement("b");
    a.href = "https://x.com/" + p.name; a.target = "_blank"; a.rel = "noopener"; im.src = p.src; im.alt = ""; im.onerror = () => (im.style.visibility = "hidden"); s.textContent = "@" + p.name; b.textContent = p.n || ""; a.append(im, s, b); li.append(a); return li;
  }));
  $("tag").hidden = !people.length;
}
function link() {
  const q = new URLSearchParams({ x: state.who }); if (state.people.length && !state.counted) q.set("p", state.people.map((p) => p.entry).join(",")); if (state.total && !state.counted) q.set("t", state.total);
  history.replaceState(null, "", "?" + q.toString().replace(/%2C/g, ",").replace(/%7E/g, "~").replace(/%2F/g, "/"));
}
function owner(who, total, pic) {
  const [posts, folk] = (total || "").split("-").map(Number);
  state = { who, people: [], total: posts && folk ? total : "", note: posts && folk ? `${posts} replies and mentions from ${folk} people, last 7 days` : "" };
  $("who").value = who; $("mine").textContent = "@" + who; $("me").hidden = false; $("me").onerror = () => ($("me").hidden = true); $("me").src = pic || `https://unavatar.io/x/${who}`;
}
async function decorate(who, entries = [], total = "", home = false) {
  const id = ++job; owner(who, total); $("add").hidden = true; born = performance.now();
  if (entries.length) { show(entries.map(human)); say(state.note ? `${state.note}.` : `${entries.length} of your people are on the tree.`); return link(); }
  show([]); link(); say("Counting your last 7 days\u2026");
  try {
    const mine = who.toLowerCase() === EXAMPLE, file = () => fetch(`${EXAMPLE}.json`); let r = home ? await file() : await fetch(`${API}?handle=${who}`); if (!r.ok && mine) r = await file(); if (!r.ok) throw r; const d = await r.json(); if (id !== job) return;
    owner(who, `${d.posts}-${d.from}`); state.counted = true; show(d.people.slice(0, MAX).map((p) => human([p.handle, p.avatar, p.count].join("~")))); born = performance.now(); if (!home) link();
    say(d.people.length ? `${state.note}. Your top ${Math.min(MAX, d.people.length)} are on the tree.` : "Nobody replied to or mentioned you in the last 7 days. Add your people yourself.");
    if (!d.people.length) $("add").hidden = false;
  } catch { if (id === job) { $("add").hidden = false; say(""); $("friend").focus(); } }
}
$("f").onsubmit = (e) => { e.preventDefault(); const raw = $("who").value.trim(), w = clean(raw); HANDLE.test(w) && !/\s/.test(raw) ? decorate(w) : say("That doesn't look like an X handle."); };
$("add").onsubmit = (e) => {
  e.preventDefault(); const names = $("friend").value.split(/[\s,]+/).map(clean).filter((n, i, all) => HANDLE.test(n) && all.findIndex((m) => m.toLowerCase() === n.toLowerCase()) === i && !state.people.some((p) => p.name.toLowerCase() === n.toLowerCase()));
  if (!names.length) return say("Type a handle that isn't on the tree yet.");
  const was = state.people.length, next = [...state.people, ...names.map(human)].slice(0, MAX); show(next); $("friend").value = "";
  born = performance.now() - 4000; link(); say(next.length === MAX ? "Your tree is full." : `${next.length} of ${MAX} hung.`);
};
// point to see who, click to visit; on a phone the first tap shows the name
const under = (e) => { const r = cv.getBoundingClientRect(), x = ((e.clientX - r.left) * W) / r.width, y = ((e.clientY - r.top) * H) / r.height; return spots.findIndex((o) => Math.hypot(o.q.x - x, o.q.y - y) < o.q.r + 6); };
cv.onpointermove = (e) => { if (e.pointerType === "mouse") { hover = under(e); cv.style.cursor = hover >= 0 ? "pointer" : "default"; } };
cv.onpointerleave = (e) => { if (e.pointerType === "mouse") hover = -1; };
cv.onclick = (e) => { const i = under(e); if (i >= 0 && (matchMedia("(pointer: fine)").matches || i === hover)) window.open("https://x.com/" + state.people[i].name, "_blank", "noopener"); hover = i; };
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
const ENTRY = /^\w{1,15}(~(\d+\/[\w-]+\.(jpg|jpeg|png))?(~\d{1,4})?)?$/i;
if (HANDLE.test(who)) decorate(who, (q.get("p") || "").split(",").filter((e) => ENTRY.test(e)).slice(0, MAX), /^\d+-\d+$/.test(q.get("t") || "") ? q.get("t") : "");
else { decorate(EXAMPLE, [], "", true); history.replaceState(null, "", location.pathname); $("who").value = ""; }
