/* ============================================================================
   Laser laboratory: drawing and controls. The physics is in model.js.
   1. Set-up  2. The tube  3. Energy levels  4. Three processes  5. Graph
   6. Readout  7. Controls  8. Explainer tabs  9. Loop
   ========================================================================== */
"use strict";
/* 1. Set-up ---------------------------------------------------------------- */
const $ = id => document.getElementById(id), M = LaserModel, S = M.S, TAU = Math.PI * 2;
const RED = "255,74,60", UP = "#ff8a3d", LOW = "#5aa9ff", INK = "#EAF0FF", MUTED = "#AAB7DF", BRASS = "#D4AF6A";
const FONT = "Inter, system-ui, sans-serif";
let speed = 0.6, paused = false, pumpOn = true, w = 0.6, way = 2, clock = 0, glow = 0, beam = 0, trail = [], small = false;
function fit(c) {
  const r = c.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1), W = Math.round(r.width * d), H = Math.round(r.height * d);
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  const g = c.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, r.width, r.height); small = window.innerWidth <= 760;
  return [g, r.width, r.height];
}
function text(g, s, x, y, o = {}) { g.font = `${o.w || 400} ${o.s || 12}px ${FONT}`; g.fillStyle = o.c || MUTED; g.textAlign = o.a || "left"; g.textBaseline = o.b || "alphabetic"; g.fillText(s, x, y); }
function dot(g, x, y, r, c) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); }
/* a short piece of wave: centre cx,cy, unit direction ux,uy; phase(s) at distance s along it */
function wavelet(g, cx, cy, ux, uy, phase, o) {
  const half = o.half, amp = o.amp; g.beginPath();
  for (let i = 0; i <= 44; i++) { const s = -half + 2 * half * i / 44, e = Math.cos(Math.PI * s / (2 * half)) ** 2, a = amp * e * Math.sin(phase(s)); const x = cx + ux * s - uy * a, y = cy + uy * s + ux * a; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.strokeStyle = o.c; g.lineWidth = o.lw || 1.4; g.stroke();
}
function arrow(g, x0, y0, x1, y1, c, lw = 2, dash) {
  const a = Math.atan2(y1 - y0, x1 - x0), h = 6 + lw; g.strokeStyle = g.fillStyle = c; g.lineWidth = lw; g.setLineDash(dash || []);
  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - Math.cos(a) * h * 0.7, y1 - Math.sin(a) * h * 0.7); g.stroke(); g.setLineDash([]);
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - h * Math.cos(a - 0.42), y1 - h * Math.sin(a - 0.42)); g.lineTo(x1 - h * Math.cos(a + 0.42), y1 - h * Math.sin(a + 0.42)); g.fill();
}
/* 2. The tube -------------------------------------------------------------- */
function drawLaser() {
  const [g, W, H] = fit($("laser"));
  const x0 = W * 0.045, x1 = W * (small ? 0.80 : 0.82), L = x1 - x0, top = small ? 70 : 62, bot = H - (small ? 62 : 44), cy = (top + bot) / 2, h = Math.min((bot - top) / 2, 105);
  const X = x => x0 + x * L, Y = y => cy + y * h * 0.86, k = TAU * (small ? 16 : 34), on = pumpOn ? w : 0;
  // discharge glow and glass
  const gr = g.createLinearGradient(0, cy - h, 0, cy + h), a = 0.05 + 0.30 * on;
  gr.addColorStop(0, `rgba(255,120,150,${a * 0.35})`); gr.addColorStop(0.5, `rgba(255,120,150,${a})`); gr.addColorStop(1, `rgba(255,120,150,${a * 0.35})`);
  g.fillStyle = on ? gr : "rgba(255,255,255,0.025)"; g.beginPath(); g.roundRect(x0 + 5, cy - h, L - 10, 2 * h, 12); g.fill(); g.strokeStyle = "rgba(170,183,223,0.35)"; g.lineWidth = 1.2; g.stroke();
  // light inside, and the beam
  const band = (xa, xb, half, al) => { const q = g.createLinearGradient(0, cy - half, 0, cy + half); q.addColorStop(0, `rgba(${RED},0)`); q.addColorStop(0.5, `rgba(${RED},${al})`); q.addColorStop(1, `rgba(${RED},0)`); g.fillStyle = q; g.fillRect(xa, cy - half, xb - xa, 2 * half); };
  if (glow > 0.01) band(x0, x1, h * 0.95, Math.min(0.42, glow * 0.42));
  if (beam > 0.01) { band(x1, W, h * 0.75, Math.min(0.62, beam * 0.62)); }
  // atoms
  const r = small ? 2.6 : 3.8;
  for (const m of S.atoms) {
    const x = X(m.x), y = Y(m.y + 0.02 * Math.sin(m.a + clock * 0.9));
    if (m.s === 0) { g.beginPath(); g.arc(x, y, r * 0.8, 0, TAU); g.strokeStyle = "rgba(135,146,178,0.55)"; g.lineWidth = 1; g.stroke(); } else dot(g, x, y, r, m.s === 1 ? UP : LOW);
  }
  for (const f of S.flash) { g.beginPath(); g.arc(X(f.x), Y(f.y), r + 34 * (S.t - f.t), 0, TAU); g.strokeStyle = `rgba(255,220,200,${1 - (S.t - f.t) / 0.25})`; g.lineWidth = 1.3; g.stroke(); }
  // photons leaving sideways: they are lost
  g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip();
  for (const p of S.off) { const d = p.r * L, ux = Math.cos(p.th), uy = Math.sin(p.th); g.globalAlpha = Math.max(0, 1 - p.r / 0.42) * 0.75; wavelet(g, X(p.x) + ux * d, Y(p.y) + uy * d, ux, uy, s => k * s / L + p.f, { half: 17, amp: 3.6, c: `rgb(${RED})` }); }
  g.globalAlpha = 1;
  g.beginPath(); g.rect(x0, 0, W - x0, H); g.clip();   // nothing gets past the left-hand mirror
  // photons along the tube: every crest is where the wave says it should be, so those in step line up
  const wl = (p, d) => wavelet(g, X(p.x), Y(p.y), 1, 0, s => k * ((p.x + s / L) - d * M.V * S.t) + p.f, { half: small ? 17 : 23, amp: small ? 3 : 4.4, c: `rgba(255,${d < 0 ? "120,96" : "92,74"},0.92)` });
  const step = Math.max(1, Math.ceil(S.on.length / 170)); S.on.forEach((p, i) => { if (i % step === 0) wl(p, p.d); }); S.out.forEach(p => wl(p, 1));
  g.restore();
  // mirrors
  const mirror = (x, side, R) => { g.fillStyle = `rgba(190,215,255,${0.16 + 0.78 * R})`; g.beginPath(); g.roundRect(side < 0 ? x - 9 : x, cy - h - 7, 9, 2 * h + 14, 3); g.fill(); g.strokeStyle = "rgba(190,215,255,0.7)"; g.lineWidth = 1; if (R < 0.3) g.stroke(); };
  mirror(x0, -1, 1); mirror(x1, 1, S.R);
  const ly = cy - h - 13, sz = small ? 10.5 : 12;
  text(g, "mirror, 100%", x0 - 9, ly, { s: sz }); text(g, S.R > 0 ? `mirror, ${Math.round(S.R * 100)}%` : "no mirror", x1 + 9, ly, { s: sz, a: small ? "right" : "center" });
  const lit = beam > 0.06 && cAvg > 0.7 && S.R > 0; text(g, lit ? "laser beam" : "no beam", (x1 + W) / 2 + 4, cy + h * 0.75 + 16, { a: "center", s: sz, c: lit ? "#ff9a8f" : "#8892B0" });
}
/* 3. Energy levels --------------------------------------------------------- */
let eShow = [0, 0, 0, 0];
function drawLevels() {
  const [g, W, H] = fit($("levels")), on = pumpOn ? w : 0;
  text(g, "Energy levels", 12, 21, { c: INK, w: 600, s: 13 });
  const yU = 62, yL = yU + (H - 110) * 0.40, yG = H - 24, a0 = 12, a1 = W * 0.27, b0 = W * 0.42, b1 = W - 12;
  const lev = (xa, xb, y, c, lw = 2) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(xa, y); g.lineTo(xb, y); g.stroke(); };
  text(g, "helium", (a0 + a1) / 2, 40, { a: "center" }); text(g, "neon", (b0 + b1) / 2, 40, { a: "center" });
  lev(a0, a1, yU + 2, "#c8d2f0"); lev(a0, a1, yG, "#c8d2f0"); lev(b0, b1, yU, UP, 2.5); lev(b0, b1, yL, LOW, 2.5); lev(b0, b1, yG, "#8792b2");
  const fs = W < 300 ? 10.5 : 11.5;
  text(g, "20.61 eV", a0, yU + 17, { s: fs }); text(g, "20.66 eV", b0, yU - 6, { s: fs, c: UP }); text(g, "18.70 eV", b0, yL - 6, { s: fs, c: LOW }); text(g, "0 (ground state)", b0, yG + 15, { s: fs }); text(g, "0", a0, yG + 15, { s: fs });
  // atoms in each level: one dot each, with the number
  const many = (n, y, c) => { const per = Math.floor((b1 - b0 - 64) / 6.2), m = Math.min(n, per); for (let i = 0; i < m; i++) dot(g, b0 + 62 + i * 6.2, y - 10, 2.3, c); if (n > per) text(g, "…", b0 + 62 + per * 6.2 - 2, y - 7, { s: 11, c }); };
  many(S.n[1], yU, UP); many(S.n[2], yL, LOW);
  text(g, S.n[1], b1, yU + 15, { a: "right", c: UP, w: 700, s: 14 }); text(g, S.n[2], b1, yL + 15, { a: "right", c: LOW, w: 700, s: 14 }); text(g, S.n[0], b1, yG - 6, { a: "right", w: 700, s: 14 });
  // broken axis: the bottom gap is really nine times bigger than the top one
  const brk = (x0, x1, y) => { g.clearRect(x0, y - 4, x1 - x0, 8); };
  const tgt = [on, S.rate.pump / 30, S.rate.stim / 30, S.n[2] ? (S.blocked ? 0.03 : S.n[2] / 14) : 0]; tgt.forEach((v, i) => eShow[i] += 0.08 * (Math.min(1, v) - eShow[i]));
  const al = v => 0.18 + 0.82 * v;
  const xh = (a0 + a1) / 2; arrow(g, xh, yG - 3, xh, yU + 26, `rgba(200,210,240,${al(eShow[0])})`, 2);
  g.save(); g.translate(xh - 7, (yG + yU) / 2 + 12); g.rotate(-Math.PI / 2); text(g, "hit by an electron", 0, 0, { a: "center", s: fs }); g.restore();
  arrow(g, a1 + 4, yU + 1, b0 - 4, yU + 1, `rgba(255,138,61,${al(eShow[1])})`, 2.4); text(g, "collision", (a1 + b0) / 2, yU - 7, { a: "center", s: fs - 0.5 });
  const xr = b0 + (b1 - b0) * 0.30; arrow(g, xr, yU + 3, xr, yL - 18, `rgba(${RED},${al(eShow[2])})`, 2 + 3 * eShow[2]);
  text(g, W < 330 ? "1.96 eV, 633 nm" : "photon: 1.96 eV, 633 nm", xr + 11, (yU + yL) / 2 + 2, { s: fs, c: "#ff9a8f" });
  arrow(g, xr, yL + 3, xr, yG - 3, `rgba(135,170,230,${al(eShow[3])})`, 2, [5, 4]);
  text(g, S.blocked ? "stopped: atoms pile up" : "empties quickly", xr + 11, (yL + yG) / 2 + 8, { s: fs, c: S.blocked ? "#ffb86b" : MUTED });
}
/* 4. Three processes ------------------------------------------------------- */
const WAYS = [
  ["The photon’s energy matches the gap, so the atom can absorb it.", "The photon has gone. The atom is in the upper level."],
  ["Left alone, the atom drops down at a random moment.", "One photon, in a random direction, with a random phase."],
  ["A photon of exactly the right energy passes an excited atom.", "Two photons: same energy, same direction, in step."]];
function drawWays(t) {
  const [g, W, H] = fit($("ways")); text(g, "One atom, one photon", 12, 21, { c: INK, w: 600, s: 13 });
  const T = 5, u = (t % T) / T, hit = 0.42, cx = W * 0.42, y1 = 92, y2 = H - 72, mid = (y1 + y2) / 2, hw = Math.min(46, W * 0.15), done = u > hit;
  g.fillStyle = "rgba(255,255,255,0.03)"; g.beginPath(); g.arc(cx, mid, Math.max(hw + 14, (y2 - y1) / 2 + 15), 0, TAU); g.fill();
  for (const [y, c] of [[y1, UP], [y2, LOW]]) { g.strokeStyle = c; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx - hw, y); g.lineTo(cx + hw, y); g.stroke(); }
  const up = way === 0 ? done : !done, f = Math.min(1, Math.abs(u - hit) / 0.035), e = done ? f : 1, yy = way === 0 ? (done ? y2 + (y1 - y2) * e : y2) : (done ? y1 + (y2 - y1) * e : y1);
  dot(g, cx, yy - 8, 7, up ? UP : LOW); text(g, "−", cx, yy - 7.5, { a: "center", b: "middle", c: "#04060c", w: 700, s: 12 });
  if (done && u < hit + 0.09) { g.beginPath(); g.arc(cx, mid, 12 + 520 * (u - hit), 0, TAU); g.strokeStyle = `rgba(255,220,200,${1 - (u - hit) / 0.09})`; g.lineWidth = 1.5; g.stroke(); }
  const v = W * 1.25, k = TAU / 19, x = cx + (u - hit) * v, o = { half: 34, amp: 8, c: `rgb(${RED})`, lw: 2.2 }, ph = s => k * s;
  if (way === 0 && !done) wavelet(g, Math.min(x, cx), mid, 1, 0, ph, o);
  if (way === 1 && done) { const n = Math.floor(t / T), th = (Math.sin(n * 12.9898) * 43758.5453 % 1) * Math.PI, d = (u - hit) * v * 0.8; g.save(); g.beginPath(); g.rect(0, 64, W, H - 118); g.clip(); wavelet(g, cx + Math.cos(th) * d, mid + Math.sin(th) * d, Math.cos(th), Math.sin(th), s => k * s + n * 2.1, o); g.restore(); }
  if (way === 2) { if (!done) wavelet(g, x, mid, 1, 0, ph, o); else for (const s of [-1, 1]) wavelet(g, x, mid + s * 13 * Math.min(1, (u - hit) * 9), 1, 0, ph, o);
    if (u > hit + 0.13 && u < 0.9) { g.strokeStyle = "rgba(234,240,255,0.35)"; g.lineWidth = 1; g.setLineDash([3, 3]); for (const q of [-19, 0, 19]) { const c = x + q + 19 / 4; g.beginPath(); g.moveTo(c, mid - 32); g.lineTo(c, mid + 32); g.stroke(); } g.setLineDash([]); } }
  const words = WAYS[way][done ? 1 : 0].split(" "); let line = "", ly = H - 28; const lines = []; g.font = `400 12.5px ${FONT}`;
  for (const q of words) { if (g.measureText(line + q).width > W - 24) { lines.push(line); line = ""; } line += q + " "; } lines.push(line);
  lines.forEach((l, i) => text(g, l.trim(), W / 2, ly + (i - (lines.length - 1)) * 16 + 14, { a: "center", c: INK, s: 12.5 }));
}
/* 5. Graph ----------------------------------------------------------------- */
let curve = [], curveKey = "";
function drawGraph() {
  const [g, W, H] = fit($("graph")), l = 40, r = W - 14, t = 38, b = H - 38, max = 40, gx = x => l + (r - l) * x, gy = y => b - (b - t) * Math.min(1, y / max);
  text(g, "Light out against discharge current", 12, 21, { c: INK, w: 600, s: 13 });
  const key = S.R + "|" + S.blocked; if (key !== curveKey) { curveKey = key; trail = []; curve = []; for (let i = 0; i <= 100; i++) curve.push(M.theory(i / 100, S.R)); curve.th = M.threshold(S.R); }
  g.strokeStyle = "rgba(170,183,223,0.4)"; g.lineWidth = 1; g.beginPath(); g.moveTo(l, t); g.lineTo(l, b); g.lineTo(r, b); g.stroke();
  for (const y of [0, 20, 40]) text(g, y, l - 6, gy(y) + 4, { a: "right", s: 11 }); for (const x of [0, 50, 100]) text(g, x, gx(x / 100), b + 15, { a: x === 100 ? "right" : "center", s: 11 });
  text(g, "discharge current / % of maximum", (l + r) / 2, H - 7, { a: "center", s: 11 });
  g.save(); g.translate(12, (t + b) / 2); g.rotate(-Math.PI / 2); text(g, "photons out per second", 0, 0, { a: "center", s: 11 }); g.restore();
  if (curve.th != null) { const x = gx(curve.th); g.strokeStyle = "rgba(212,175,106,0.7)"; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(x, t); g.lineTo(x, b); g.stroke(); g.setLineDash([]); text(g, "threshold", x + 5, t + 11, { c: BRASS, s: 11.5 }); }
  else text(g, S.R === 0 ? "No mirror: it never reaches threshold" : "It never reaches threshold", (l + r) / 2, t + 26, { a: "center", c: BRASS, s: 12 });
  if (S.R === 1 && curve.th != null) text(g, "Lasing inside, but nothing gets out", (l + r) / 2 + 12, t + 34, { a: "center", c: BRASS, s: 12 });
  g.strokeStyle = `rgb(${RED})`; g.lineWidth = 2.2; g.beginPath(); curve.forEach((y, i) => i ? g.lineTo(gx(i / 100), gy(y)) : g.moveTo(gx(0), gy(y))); g.stroke();
  const px = gx(pumpOn ? w : 0), py = gy(S.rate.out); dot(g, px, py, 6.5, "#fff"); dot(g, px, py, 4, `rgb(${RED})`);
}
/* 6. Readout --------------------------------------------------------------- */
let said = 0, gAvg = 0, cAvg = 0;
function readout(force) {
  if (!force && clock - said < 0.25) return; said = clock;
  const up = S.n[1], lo = S.n[2], lasing = S.on.length > 25 && cAvg > 0.8;
  const st = !pumpOn && !lasing ? ["Discharge off", "warn"] : lasing ? (S.R === 1 ? ["Lasing, but the light can’t get out", "warn"] : ["Lasing", "good"]) : S.R === 0 ? ["Not lasing: the light passes through only once", "warn"] : up <= lo ? ["Not lasing: no population inversion", "warn"] : gAvg < 1 ? ["Not lasing: each round trip loses more than it gains", "warn"] : ["Building up…", "val"];
  $("readout").innerHTML = `<span class="item ${st[1]}">${st[0]}</span><span class="item">upper : lower = <span class="val">${up} : ${lo}</span></span><span class="item">a round trip multiplies the light by <span class="val">${gAvg.toFixed(2)}</span></span><span class="item">photons in the tube <span class="val">${S.on.length}</span></span>`;
}
/* 7. Controls -------------------------------------------------------------- */
function sync() {
  S.W = pumpOn ? w : 0; $("w").value = Math.round(w * 100); $("r").value = Math.round(S.R * 100); $("v").value = Math.round(speed * 100);
  $("oW").textContent = pumpOn ? Math.round(w * 100) + "%" : "off"; $("oR").textContent = Math.round(S.R * 100) + "%"; $("oV").textContent = "× " + speed.toFixed(2);
  $("btnPump").textContent = pumpOn ? "Switch the discharge off" : "Switch the discharge on"; $("btnBlock").classList.toggle("on", S.blocked); $("btnBlock").setAttribute("aria-pressed", S.blocked);
  $("btnPause").textContent = paused ? "Carry on" : "Pause"; readout(true);
}
$("w").oninput = e => { w = e.target.value / 100; pumpOn = true; sync(); }; $("r").oninput = e => { S.R = e.target.value / 100; sync(); }; $("v").oninput = e => { speed = e.target.value / 100; sync(); };
$("btnPump").onclick = () => { pumpOn = !pumpOn; sync(); }; $("btnBlock").onclick = () => { S.blocked = !S.blocked; sync(); }; $("btnPause").onclick = () => { paused = !paused; sync(); };
$("ways3").onclick = e => { const b = e.target.closest("button"); if (!b) return; way = +b.dataset.w; wayT = 0; document.querySelectorAll("#ways3 button").forEach(q => q.classList.toggle("on", q === b)); };
[["Laser on", .6, .8, 0, .6], ["Watch it start", .8, .8, 0, .6, 1], ["Below threshold", .07, .8, 0, .6], ["Take the mirror away", .6, 0, 0, .6], ["Perfect mirrors", .6, 1, 0, .6], ["No population inversion", .6, .8, 1, .6], ["Very slow motion", .6, .8, 0, .1]].forEach(([n, a, R, bl, v, fresh]) => {
  const b = document.createElement("button"); b.className = "chip"; b.textContent = n; b.onclick = () => { w = a; S.R = R; S.blocked = !!bl; speed = v; pumpOn = true; paused = false; if (fresh) M.reset(); sync(); }; $("presets").append(b); });
/* 8. Explainer tabs -------------------------------------------------------- */
const TABS = { how: "how-it-works", light: "laser-light", misconceptions: "misconceptions", exam: "exam-questions" };
$("tabs").onclick = async e => {
  const b = e.target.closest(".tab"); if (!b) return; const id = b.dataset.tab, p = $("tab-" + id);
  document.querySelectorAll(".tab").forEach(q => q.classList.toggle("active", q === b)); document.querySelectorAll(".tabPanel").forEach(q => q.classList.toggle("active", q === p));
  if (TABS[id] && !p.dataset.loaded) { p.dataset.loaded = 1; try { const r = await fetch(`content/${TABS[id]}.html?v=1`); if (!r.ok) throw 0; p.innerHTML = await r.text(); if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([p]); } catch (_) { p.dataset.loaded = ""; p.textContent = "This page didn’t load. Check your connection and open the tab again."; } }
};
/* 9. Loop ------------------------------------------------------------------ */
let last = 0, wayT = 0;
function frame(now) {
  const real = Math.min(0.05, (now - last) / 1000 || 0); last = now;
  if ($("tab-sim").classList.contains("active")) {
    if (!paused) { clock += real; wayT += real; let dt = real * speed * 1.4; while (dt > 0) { const h = Math.min(dt, 1 / 60); M.step(h); dt -= h; } }
    glow += 0.05 * (Math.min(1, S.on.length / 200) - glow); beam += 0.05 * (Math.min(1, S.rate.out / 24) - beam); gAvg += 0.04 * (M.gainRT() - gAvg); cAvg += 0.05 * (M.fieldPhase().coh - cAvg);
    drawLaser(); drawLevels(); drawWays(wayT); drawGraph(); readout();
  }
  requestAnimationFrame(frame);
}
M.reset(); S.R = 0.8; S.W = w; for (let i = 0; i < 1500; i++) M.step(1 / 60);   // open with the laser already running
gAvg = M.gainRT(); cAvg = M.fieldPhase().coh; glow = Math.min(1, S.on.length / 200); beam = Math.min(1, S.rate.out / 24);
sync(); requestAnimationFrame(frame);
