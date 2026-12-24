"use strict";
const $ = (id) => document.getElementById(id);
const cv = $("c"), g = cv.getContext("2d"), W = 1080, H = 1350, CX = W / 2;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches, MAX = 40;
let state = { who: "", people: [], note: "" }, born = performance.now(), posing = false, job = 0;
const load = (src) => { const i = new Image(); i.src = src; return i; };
const sleigh = load("../santa-x.png?v=7");
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const clamp = (v) => Math.max(0, Math.min(1, v)), ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const pop = (v) => { v = clamp(v); return 1 + 2.7 * (v - 1) ** 3 + 1.7 * (v - 1) ** 2; };
const layer = (w, h) => { const k = document.createElement("canvas"); k.width = w; k.height = h; return k; };

/* ---------- the space: a cone you can spin, seen from slightly above ---------- */
const view = { yaw: 0, spin: 0, tilt: 0.17, drag: null }, TURNS = 7, BASE = 1070, TALL = 1.02;
const radius = (h) => (1 - h) * 0.5 + 0.03;
function project(r, a, h) { const x = r * Math.cos(a), z = r * Math.sin(a), f = 2800 / (3.2 + z); return { x: CX + x * f, y: BASE - h * f * TALL + z * f * view.tilt, s: f / 875, z }; }

/* needles and lamps are points of light, drawn by the graphics card */
const GLC = layer(W, H), gl = GLC.getContext("webgl", { premultipliedAlpha: true, alpha: true, preserveDrawingBuffer: true, antialias: false });
const GPU = gl && (() => {
  const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o; }, p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, `
    attribute vec3 at; attribute vec3 from; attribute vec4 look; attribute vec3 tint;
    uniform float t, yaw, tilt, half_; varying vec4 c; varying float lamp;
    void main(){
      float k = clamp((t - look.z) / 1.7, 0., 1.); k = k*k*k*(k*(k*6.-15.)+10.);
      float a = at.y + yaw + (1.-k)*3.4; vec3 home = vec3(at.x*cos(a), at.z, at.x*sin(a)); vec3 p = mix(from, home, k);
      float f = 2800. / (3.2 + p.z), px = ${CX}. + p.x*f, py = ${BASE}. - p.y*f*${TALL} + p.z*f*tilt;
      gl_Position = (p.z >= 0.) == (half_ > .5) ? vec4(px/${W / 2}.-1., 1.-py/${H / 2}., 0., 1.) : vec4(3.,3.,0.,1.);
      lamp = look.y; float blur = abs(p.z + .22);
      float tw = lamp > .5 ? .78 + .22*sin(t*2.1 + look.w*6.28) : .9 + .1*sin(t + look.w*40.);
      gl_PointSize = look.x * f/875. * (1. + blur*(lamp > .5 ? .5 : 1.1));
      float near_ = clamp(.62 - p.z*.9, .16, 1.); c = vec4(tint, tw * near_ * (lamp > .5 ? 1. : 1./(1.+blur*1.6)) * (.25 + .75*k));
    }`));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `
    precision mediump float; varying vec4 c; varying float lamp;
    void main(){ float d = length(gl_PointCoord - .5)*2.; if (d > 1.) discard;
      if (lamp > .5) { float core = smoothstep(.17,.09,d), halo = pow(1.-d,3.)*.55; vec3 col = mix(c.rgb, vec3(1.,.97,.86), core)*(core+halo)*c.a; gl_FragColor = vec4(col, max(core*c.a, halo*.25*c.a)); }
      else { float e = smoothstep(1.,.55,d)*c.a; gl_FragColor = vec4(c.rgb*e, e*.8); } }`));
  gl.linkProgram(p); gl.useProgram(p);
  const D = [], hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const put = (r, a, h, size, lamp, delay, col) => { const q = rnd() * 6.283, w = 0.5 + rnd() * 1.1; D.push(r, a, h, Math.cos(q) * w, rnd() * 1.5 - 0.25, Math.sin(q) * w, size, lamp, delay, rnd(), ...hex(col)); };
  const G = ["#0f5a38", "#15764a", "#1d9560", "#2bb478", "#0c4a30"];
  for (let i = 0; i < 15000; i++) { const h = 1 - Math.sqrt(rnd()), tier = (h * 9) % 1; put((1 - h) * 0.5 * (0.7 + 0.42 * (1 - tier)) * (0.3 + 0.7 * rnd() ** 0.38) + 0.004, rnd() * 6.283, h, 4.2 + rnd() * 3.4, 0, rnd() * 0.9 + h * 0.5, G[(rnd() * 5) | 0]); }
  // the lamp string winds between the rows of people, from mint at the foot to gold at the top
  const L = ["#5fe3a1", "#8df0b0", "#ffd166", "#ffc14d", "#ffb03a"];
  for (let i = 0, n = 760; i < n; i++) { const h = 0.985 * (1 - Math.sqrt(1 - i / n)), k = Math.min(4, Math.floor(h * 4.2 + rnd() * 1.3)); put(radius(h) + 0.012, (h * 12 + 0.5) * 6.283, h, 27 + h * 9, 1, 0.5 + h * 1.6 + rnd() * 0.3, L[k]); }
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(D), gl.STATIC_DRAW);
  let off = 0; for (const [n, z] of [["at", 3], ["from", 3], ["look", 4], ["tint", 3]]) { const l = gl.getAttribLocation(p, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, z, gl.FLOAT, false, 52, off); off += z * 4; }
  gl.viewport(0, 0, W, H); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
  const u = (n) => gl.getUniformLocation(p, n), U = { t: u("t"), yaw: u("yaw"), tilt: u("tilt"), half_: u("half_") };
  return (t, back) => { gl.uniform1f(U.t, t); gl.uniform1f(U.yaw, view.yaw); gl.uniform1f(U.tilt, view.tilt); gl.uniform1f(U.half_, back); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, D.length / 13); g.drawImage(GLC, 0, 0); };
})();

const glow = {};
function light(x, y, r, c, a) {
  if (!glow[c]) { const k = (glow[c] = layer(64, 64)), q = k.getContext("2d"), d = q.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, "#fff8e6"); d.addColorStop(0.1, c); d.addColorStop(0.28, c + "50"); d.addColorStop(1, c + "00"); q.fillStyle = d; q.fillRect(0, 0, 64, 64); }
  g.globalAlpha = a; g.drawImage(glow[c], x - r, y - r, r * 2, r * 2); g.globalAlpha = 1;
}

/* ---------- people: closest at the top, then winding down and round the whole tree ---------- */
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
  people.forEach((p, i) => { p.size = i ? Math.max(n > 24 ? 31 : 36, 50 * Math.sqrt((p.n || 1) / top)) : 64; });
  // walk down the string, giving everyone room for their own width; stretch so the last one lands at the foot
  const walk = (step, put) => { let h = 0.86; for (let i = 1; i <= n; i++) { const p = people[i]; if (put) { p.h = h; p.a = -1.57 + (0.86 - h) * TURNS * 6.283; } h -= (step * (p.size + 16)) / (radius(h) * 875 * 6.283 * TURNS); } return h; };
  let lo = 0.2, hi = 30; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; walk(m) > 0.04 ? (lo = m) : (hi = m); }
  walk(Math.min(lo, n < 14 ? 5.2 : 9), true);
  // in the saved picture everyone faces you: rows across the front, wider as you go down
  // pick the spacing whose last row comes out full
  const rows = (roomy) => { const out = []; let i = 1, y = 300; while (i <= n) { const w = 60 + (y - 170) * 0.42, row = []; let used = 0; while (i <= n && (used + people[i].size * 2 * roomy + 8 <= w * 2 || !row.length)) { used += people[i].size * 2 * roomy + 8; row.push(people[i++]); } out.push({ row, w, y, fill: used / (w * 2) }); y += Math.max(...row.map((p) => p.size)) * 2 + 26; } return out; };
  let best = rows(1.5); for (let k = 1; k < 1.9; k += 0.02) { const r = rows(k), score = (x) => (x.at(-1)?.fill || 0) - Math.abs((x.at(-1)?.y || 0) - 965) / 260; if (score(r) > score(best)) best = r; }
  const end = best.at(-1)?.y || 0, squeeze = end > 985 ? 685 / (end - 300) : 1;
  for (const { row, w, y } of best) { const total = row.reduce((z, p) => z + p.size * 2, 0), gap = Math.min(row.length > 1 ? (w * 2 - total) / row.length : 0, 90); let x = CX - (total + gap * row.length) / 2;
    for (const p of row) { const z = p.size * 2 + gap; p.px = x + z / 2; p.py = 300 + (y - 300) * squeeze + (1 - ((p.px - CX) / w) ** 2) * 14; p.shrink = Math.sqrt(squeeze); x += z; } }
  people.forEach((p, i) => { bake(p, i); p.img.onload = () => bake(p, i); });
}
let hover = -1;
function spot(p, i, t) {
  if (!i) { const q = project(0, 0, 1.0); return { x: q.x, y: q.y - 26, r: p.size, z: -1 }; }
  if (posing) return { x: p.px, y: p.py, r: p.size * p.shrink, z: -0.4 };
  const k = clamp((t - 0.7 - (i / state.people.length) * 1.6) / 1.5), e = k * k * k * (k * (k * 6 - 15) + 10), a = p.a + view.yaw + (1 - e) * 4.5, q = project(radius(p.h) + 0.02 + (1 - e) * (0.55 + (i % 7) * 0.07), a, p.h * e + (1 - e) * ((i * 0.37) % 1.1));
  return { ...q, r: p.size * q.s * (0.35 + 0.65 * e), fade: Math.min(1, k * 4) };
}
function person(p, i, q) {
  if (q.fade === 0) return;
  const d = q.r * ((SR * 2 + 20) / (SR * 2)) * (hover === i ? 1.25 : 1), near = posing || !i ? 1 : clamp(0.62 - q.z * 1.3);
  g.globalAlpha = (q.fade ?? 1) * (0.16 + 0.84 * near); g.drawImage(p.disc, q.x - d, q.y - d, d * 2, d * 2);
  if (p.n > 1 && near > 0.6 && q.r > 15) { const b = String(p.n), z = Math.max(12, q.r * 0.42), w = z * 0.9 + b.length * z * 0.6; g.globalAlpha *= clamp((near - 0.6) * 4); g.font = `600 ${z}px Inter, sans-serif`; g.fillStyle = i ? "#f4f1ea" : "#d7192d"; g.beginPath(); g.roundRect(q.x + q.r * 0.72 - w / 2, q.y - q.r * 0.76 - z * 0.7, w, z * 1.4, z * 0.7); g.fill(); g.fillStyle = i ? "#0a0d12" : "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(b, q.x + q.r * 0.72, q.y - q.r * 0.76 + 1); }
  g.globalAlpha = 1;
}
function plate(x, y, text, size) {
  g.font = `500 ${size}px Inter, sans-serif`; const w = g.measureText(text).width + size; x = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, x));
  g.fillStyle = "#04070be6"; g.beginPath(); g.roundRect(x - w / 2, y - size * 0.75, w, size * 1.5, size * 0.75); g.fill(); g.fillStyle = "#f4f1ea"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, x, y + 1);
}
function star(t) {
  const s = pop((t - 2.3) / 0.6); if (s <= 0) return;
  const { x, y } = spot({ size: 62 }, 0), R = (state.people.length ? 122 : 70) * s;
  g.globalCompositeOperation = "lighter"; light(x, y, R * 3, "#ffc65c", 0.55 + 0.08 * Math.sin(t * 2)); g.globalCompositeOperation = "source-over";
  for (let k = 0; k < 10; k++) {
    const q = (n) => { const a = -Math.PI / 2 + (n * Math.PI) / 5, d = n % 2 ? R * 0.56 : R; return [x + d * Math.cos(a), y + d * Math.sin(a)]; };
    g.fillStyle = g.strokeStyle = k % 2 ? "#e0a53a" : "#ffe6a8"; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(...q(k)); g.lineTo(...q(k + 1)); g.closePath(); g.fill(); g.stroke();
  }
}

/* ---------- Santa and the robins circle the tree: in front one way, behind it the other ---------- */
function santa(t, back) {
  if (!sleigh.naturalWidth) return;
  const fw = sleigh.naturalWidth, fh = sleigh.naturalHeight / 16;
  if (posing) { if (back) g.drawImage(sleigh, 0, 0, fw, fh, 34, 190, fw * 0.58, fh * 0.58); return; }
  if (t < 4) return;
  const a = 3.3 + (t - 4) * 0.62, q = project(0.72, a, 0.72 + 0.1 * Math.sin(a * 0.5)), dir = Math.sin(a) < 0 ? 1 : -1; if (q.z > 0 !== back) return;
  const turn = Math.max(0.12, Math.abs(Math.sin(a))), z = 0.5 * q.s;
  g.save(); g.globalAlpha = clamp((t - 4) * 2) * (back ? 0.75 : 1); g.translate(q.x, q.y); g.scale(dir * turn, 1); g.drawImage(sleigh, 0, (Math.floor(t * 17) % 16) * fh, fw, fh, (-fw * z) / 2, (-fh * z) / 2, fw * z, fh * z); g.restore();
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
// a clear winter night: stars, a low moon behind the hills, pine woods in the mist, snow on the ground
function scenery(w, h, ground, glowX) {
  const k = layer(w, h), q = k.getContext("2d"), u = Math.max(w, h) / 1350, sky = q.createLinearGradient(0, 0, 0, ground); let sd = 5; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  sky.addColorStop(0, "#050b1c"); sky.addColorStop(0.45, "#0c1d3a"); sky.addColorStop(0.8, "#1d3f5f"); sky.addColorStop(1, "#3d6579"); q.fillStyle = sky; q.fillRect(0, 0, w, h);
  for (let i = 0; i < (w * h) / 6500; i++) { const y = rn() ** 1.5 * ground * 0.75; q.globalAlpha = (0.2 + rn() * 0.7) * (1 - y / ground); q.fillStyle = rn() < 0.2 ? "#ffe9c4" : "#e8f0ff"; q.beginPath(); q.arc(rn() * w, y, (0.5 + rn() ** 4 * 1.8) * u, 0, 7); q.fill(); } q.globalAlpha = 1;
  const haze = (x, y, r, c) => { const d = q.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, c); d.addColorStop(1, c.slice(0, 7) + "00"); q.fillStyle = d; q.fillRect(0, 0, w, h); };
  haze(w * 0.8, ground * 0.86, 620 * u, "#9cc4cf45");
  const ridge = (y, amp, c, f, p) => { q.fillStyle = c; q.beginPath(); q.moveTo(0, h); for (let x = 0; x <= w; x += 6) q.lineTo(x, y - amp * u * (0.5 + 0.5 * Math.sin((x / u) * f + p) + 0.35 * Math.sin((x / u) * f * 2.7 + p * 3) + 0.08 * Math.sin((x / u) * f * 11 + p))); q.lineTo(w, h); q.fill(); };
  ridge(ground - 96 * u, 120, "#2b506a", 0.0042, 1.2); ridge(ground - 60 * u, 84, "#1f4058", 0.0061, 4);
  const pine = (x, y, z, c) => { q.fillStyle = c; q.beginPath(); q.moveTo(x, y - z); for (let i = 1; i <= 7; i++) { const v = i / 7; q.lineTo(x + z * 0.21 * v * (0.85 + rn() * 0.3), y - z * (1 - v)); q.lineTo(x + z * 0.1 * v, y - z * (1 - v) - z * 0.025); } for (let i = 7; i >= 1; i--) { const v = i / 7; q.lineTo(x - z * 0.1 * v, y - z * (1 - v) - z * 0.025); q.lineTo(x - z * 0.21 * v * (0.85 + rn() * 0.3), y - z * (1 - v)); } q.fill(); };
  for (const [n, y, z, c, m] of [[46, -14, 105, "#1a3a4f", "#7fa6b42e"], [34, 2, 150, "#102a3a", "#6d95a626"], [20, 16, 205, "#091b27", "#00000000"]]) {
    const step = (w / u) / n * 1; for (let i = 0; i <= n * Math.max(1, w / u / 1350); i++) { const x = ((i + rn() * 0.7) * step) * u; if (m === "#00000000" && Math.abs(x - glowX) < 330 * u) continue; pine(x, ground + y * u, z * (0.62 + rn() * 0.55) * u, c); }
    const mist = q.createLinearGradient(0, ground - 120 * u, 0, ground + 30 * u); mist.addColorStop(0, m.slice(0, 7) + "00"); mist.addColorStop(1, m); q.fillStyle = mist; q.fillRect(0, ground - 120 * u, w, 160 * u);
  }
  const snow = q.createLinearGradient(0, ground, 0, h); snow.addColorStop(0, "#7d9fb4"); snow.addColorStop(0.18, "#40627c"); snow.addColorStop(1, "#0c1a2e"); q.fillStyle = snow; q.beginPath(); q.moveTo(0, h); for (let x = 0; x <= w; x += 8) q.lineTo(x, ground + (10 * Math.sin((x / u) * 0.006 + 1) + 5 * Math.sin((x / u) * 0.017)) * u); q.lineTo(w, h); q.fill();
  return k;
}
const night = (() => {
  const k = scenery(W, H, 1035, CX), q = k.getContext("2d"); q.save(); q.translate(CX, 1082); q.scale(1, 0.2);
  for (const [r, c] of [[560, "#ffd28a"], [300, "#ffe6b0"]]) { const d = q.createRadialGradient(0, 0, 0, 0, 0, r); d.addColorStop(0, c + "8c"); d.addColorStop(1, c + "00"); q.fillStyle = d; q.fillRect(-r, -r, r * 2, r * 2); } q.restore();
  const v = q.createLinearGradient(0, 1080, 0, H); v.addColorStop(0, "#07122200"); v.addColorStop(1, "#071222d0"); q.fillStyle = v; q.fillRect(0, 1080, W, H - 1080);
  const s = q.createRadialGradient(CX, 600, 0, CX, 600, 470); s.addColorStop(0, "#030a14b8"); s.addColorStop(0.6, "#030a1470"); s.addColorStop(1, "#030a1400"); q.fillStyle = s; q.fillRect(0, 0, W, H); return k;
})();
let spots = [];
function draw(t) {
  g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.drawImage(night, 0, 0);
  fall(g, far, W, H, t, 0.4); santa(t, true);
  const all = state.people.map((p, i) => ({ p, i, q: spot(p, i, t) })), rest = all.slice(1).sort((a, b) => b.q.z - a.q.z);
  GPU?.(t, 1); for (const o of rest) if (o.q.z >= 0) person(o.p, o.i, o.q);
  GPU?.(t, 0); star(t); for (const o of rest) if (o.q.z < 0) person(o.p, o.i, o.q);
  if (all[0]) { const s = pop((t - 2.5) / 0.5); if (s > 0) { all[0].q.r *= s; person(all[0].p, 0, all[0].q); plate(all[0].q.x, all[0].q.y + 86, `@${all[0].p.name}${all[0].p.n ? ` \u00b7 ${all[0].p.n}` : ""}`, 23); } }
  santa(t, false); spots = all;
  if (!posing && hover > 0 && all[hover]) { const { p, q } = all[hover]; plate(q.x, q.y + q.r * 1.3 + 24, `@${p.name}${p.n ? ` \u00b7 ${p.n} ${p.n === 1 ? "time" : "times"} this week` : ""}`, 25); }
  const a = ease((t - 2.8) / 0.8);
  g.globalAlpha = a; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = "#fbf6ea"; g.font = '500 104px "Cormorant Garamond", Georgia, serif'; g.fillText("Merry Christmas", CX, 1228);
  g.fillStyle = "#c4d2e0"; g.font = "400 27px Inter, sans-serif"; g.fillText(state.who ? `@${state.who}${state.note ? " \u00b7 " + state.note : ""}` : "whoever talks to you most gets the star", CX, 1290); g.globalAlpha = 1;
  if (!posing) fall(g, near, W, H, t, 0.55);
}
let then = 0;
const tick = (now) => { const dt = Math.min(0.05, (now - then) / 1000); then = now; if (!view.drag) { view.spin += ((still || hover > 0 ? 0 : 0.26) - view.spin) * Math.min(1, dt * 1.6); view.yaw += view.spin * dt; } draw(still ? 30 : (now - born) / 1000); requestAnimationFrame(tick); };
let back;
const paint = () => { const w = innerWidth, h = innerHeight; sn.width = w; sn.height = h; back = scenery(w, h, h * 0.9, -9999); const q = back.getContext("2d"), v = q.createLinearGradient(0, 0, w, 0); v.addColorStop(0, "#040a18b0"); v.addColorStop(0.6, "#040a1840"); v.addColorStop(1, "#040a1870"); q.fillStyle = v; q.fillRect(0, 0, w, h); };
paint(); let wide = innerWidth; addEventListener("resize", () => { if (innerWidth !== wide || innerHeight > sn.height) { wide = innerWidth; paint(); } if (still) page(0); });
const page = (now) => { s2.globalAlpha = 1; s2.drawImage(back, 0, 0); fall(s2, sky, sn.width, sn.height, still ? 0 : now / 1000, 0.55); if (!still) requestAnimationFrame(page); };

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
  born = performance.now() - (was ? 4000 : 1200); link(); say(next.length === MAX ? "Your tree is full." : `${next.length} of ${MAX} hung.`);
};
// drag to spin it, hover to see who, click to visit
const under = (e) => { const r = cv.getBoundingClientRect(), x = ((e.clientX - r.left) * W) / r.width, y = ((e.clientY - r.top) * H) / r.height; return spots.filter((o) => o.q.z < 0.05 && Math.hypot(o.q.x - x, o.q.y - y) < o.q.r + 6).sort((a, b) => a.q.z - b.q.z)[0]?.i ?? -1; };
let moved = 0;
cv.onpointerdown = (e) => { view.drag = { x: e.clientX, y: e.clientY, at: performance.now() }; moved = 0; cv.setPointerCapture(e.pointerId); };
cv.onpointermove = (e) => {
  const d = view.drag; if (!d) { hover = under(e); cv.style.cursor = hover >= 0 ? "pointer" : "grab"; return; }
  const dx = e.clientX - d.x, now = performance.now(); moved += Math.abs(dx) + Math.abs(e.clientY - d.y); hover = -1; cv.style.cursor = "grabbing";
  view.yaw -= dx * 0.008; if (e.pointerType === "mouse") view.tilt = Math.max(0.02, Math.min(0.5, view.tilt + (e.clientY - d.y) * 0.0015)); view.spin = Math.max(-5, Math.min(5, (-dx * 0.008) / Math.max(0.008, (now - d.at) / 1000))); view.drag = { x: e.clientX, y: e.clientY, at: now };
};
cv.onpointerup = (e) => { view.drag = null; if (moved > 6) return; const i = under(e); if (i < 0) return (hover = -1); if (e.pointerType !== "mouse" && hover !== i) return (hover = i); window.open("https://x.com/" + state.people[i].name, "_blank", "noopener"); };
cv.onpointercancel = () => (view.drag = null); cv.onpointerleave = () => (hover = -1);
$("tag").onclick = () => { const c = $("caption"), t = state.people.slice(0, 3).map((p) => "@" + p.name).filter((n) => !c.value.includes(n)); if (t.length) c.value = `${c.value.trim()}\n\n${t.join(" ")}`; fit(); };

const fit = () => { const c = $("caption"); c.style.height = "auto"; c.style.height = c.scrollHeight + "px"; };
$("caption").oninput = fit; addEventListener("resize", fit); document.fonts?.ready.then(fit);

/* ---------- out to X ---------- */
function save(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
function picture() {
  const cam = view.tilt; view.tilt = 0.17; posing = true; draw(20); let url; try { url = cv.toDataURL("image/png"); } finally { posing = false; view.tilt = cam; }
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
