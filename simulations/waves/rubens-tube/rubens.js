/* Mr Hassan's Rubens tube. The model is described at the top of index.html. */
"use strict";
const $ = id => document.getElementById(id);

/* ============================================================================
   3. CONSTANTS
============================================================================ */
const C = 450;                 // speed of sound in methane / m s^-1
const L = 1.5;                 // length of the tube / m
const NH = 64;                 // number of holes
const EPS = 0.08;              // loss for one trip along the tube
const BETA = 0.6;              // share of gulped-in air that comes straight back out
const RHO = 0.66;              // density of methane / kg m^-3
const CD = 0.6, D_HOLE = 1e-3; // discharge coefficient, hole diameter / m
const F1 = C / (2 * L);        // first resonance: 150 Hz
const HOLES = Array.from({ length: NH }, (_, i) => L * (i + 0.5) / NH);
const PREF = 20e-6;            // 0 dB, rms pressure / Pa
// Tallest flame that fits in the picture / m. Music starts with little gas, so its small flames are drawn larger.
const hMax = () => S.mode === "music" ? Math.max(0.066, 1.25 * flameHeight(1)) : 0.115;
const START = { tone: { db: 135, ps: 50 }, music: { db: 148, ps: 8 } };   // each mode remembers its own two settings
const ORD = n => n + (n % 10 === 1 && n % 100 !== 11 ? "st" : n % 10 === 2 && n % 100 !== 12 ? "nd" : n % 10 === 3 && n % 100 !== 13 ? "rd" : "th");

/* ============================================================================
   4. STATE
============================================================================ */
const S = { mode: "tone", f: 450, db: 135, ps: 50, inside: true, sound: false, sweep: false,
            xa: 1.0, xb: 0.75, moved: false, cyc: 0, t: 0 };
const heights = new Float32Array(NH);   // smoothed flame heights / m

/* ============================================================================
   5. PHYSICS
============================================================================ */
const peakPa = () => Math.SQRT2 * PREF * Math.pow(10, S.db / 20);   // loudness slider as a pressure amplitude

/* Size of the sound pressure at x, for a pure tone. Complex cosine over complex sine. */
function toneAmp(x, f = S.f, P = peakPa()) {
  const k = 2 * Math.PI * f / C, s = L - x, a = EPS * s / L;
  const top = Math.hypot(Math.cos(k * s) * Math.cosh(a), Math.sin(k * s) * Math.sinh(a));
  const bot = Math.hypot(Math.sin(k * L) * Math.cosh(EPS), Math.cos(k * L) * Math.sinh(EPS));
  return P * EPS * top / bot;
}
/* Flow through a hole, as a multiple of the flow with no sound. r = Δp / gas pressure. */
const flow = r => r >= 0 ? Math.sqrt(r) : -Math.sqrt(-r);
const fuel = r => r >= 0 ? Math.sqrt(r) : -BETA * Math.sqrt(-r);
/* Mean fuel flow over a cycle when the sound amplitude is a × the gas pressure. */
function meanFuel(a, fn = fuel) {
  let s = 0; const N = 240;
  for (let i = 0; i < N; i++) s += fn(1 + a * Math.cos(2 * Math.PI * (i + 0.5) / N));
  return s / N;
}
/* Roper: height of a laminar jet flame of methane (9.52 volumes of air per volume of gas). */
function flameHeight(ratio, ps = S.ps) {
  const q = CD * Math.PI * D_HOLE * D_HOLE / 4 * Math.sqrt(2 * ps / RHO) * Math.max(0, ratio);
  return 1330 * q / Math.log(1 + 1 / 9.52);
}
const nearestN = () => Math.max(1, Math.round(S.f / F1));
const onResonance = () => Math.abs(S.f - nearestN() * F1) < 8;

/* Put the two lenses on a pressure antinode and the pressure node beside it, near the middle. */
function snapLenses() {
  const lam = C / S.f; let best = 0, node = lam / 4, d = 9;
  for (let m = 0; m * lam / 2 <= L + 1e-9; m++) {
    const x = L - m * lam / 2, e = Math.abs(x - L / 2);
    if (e < d - 1e-6) { d = e; best = x; }
  }
  node = best + lam / 4 <= L ? best + lam / 4 : best - lam / 4;
  S.xa = Math.max(0, best); S.xb = Math.min(L, Math.max(0, node)); S.moved = false;
}
function placeName(x) {
  const ph = Math.abs(Math.cos(2 * Math.PI * S.f / C * (L - x)));
  return ph > 0.97 ? "a pressure antinode" : ph < 0.17 ? "a pressure node" : "a point in between";
}

/* ============================================================================
   6. FLAMES (WebGL, with a plain canvas version if WebGL is missing)
============================================================================ */
const flameCv = $("flames"); let gl = null, prog, U = {}, tex, g2 = null;
const VS = "attribute vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }";
const FS = `
precision highp float;
uniform vec2 res; uniform float t, y0, x0, sp, scl; uniform sampler2D H;
float hash(float n){ return fract(sin(n*12.9898)*43758.5453); }
float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); float a=i.x+i.y*57.;
  return mix(mix(hash(a),hash(a+1.),f.x),mix(hash(a+57.),hash(a+58.),f.x),f.y)*2.-1.; }
float hAt(float i){ vec4 c=texture2D(H,vec2((i+.5)/${NH}.,.5)); return (c.r*255.*256.+c.g*255.)/65535.*scl; }
void main(){
  vec2 q=gl_FragCoord.xy; float y=q.y-y0, fi=(q.x-x0)/sp;
  vec3 col=vec3(.012,.016,.03)*(1.+.6*q.y/res.y);
  /* warm light thrown on the dark room */
  float g=0.; for(int k=0;k<16;k++){ float i=(float(k)+.5)*${NH}./16.; float h=hAt(floor(i));
    vec2 d=vec2(q.x-(x0+i*sp), y-h*.5); g+=h*sp*.06*exp(-dot(d,d)/(9000.+h*h*3.)); }
  col+=vec3(1.,.42,.12)*g*.00042;
  if(y>-2.){
    float base=floor(fi);
    for(int k=-2;k<=2;k++){
      float i=base+float(k); if(i<0.||i>${NH-1}.) continue;
      float h=hAt(i); if(h<1.5) continue;
      float s=hash(i+3.);
      h*=1.+.07*n2(vec2(t*5.+s*40.,i*3.1))+.04*n2(vec2(t*13.,i*7.7));
      float u=y/h; if(u>1.15) continue;
      float up=max(u,0.);
      float sway=(n2(vec2(y*.028-t*4.2,i*.9+s*9.))*.42+n2(vec2(t*.7,i*.11))*.35)*sp*up*min(1.,h/60.);
      float dx=q.x-(x0+(i+.5)*sp)-sway;
      float W=min(sp*.62, 3.+h*.17);
      float w=W*(.34+1.35*sqrt(up)*exp(-up*.9))*pow(max(1.-u,0.),.62)+.35;
      float r=abs(dx)/w;
      float body=(1.-smoothstep(.25,1.2,r))*(1.-smoothstep(.72,1.0,u));
      float lum=smoothstep(16.,75.,h);                                  /* short flames burn blue */
      float yl=smoothstep(.04,.42,up)*lum;                              /* soot glows above the base */
      vec3 hot=mix(vec3(1.,.36,.05),vec3(1.,.80,.36),pow(max(1.-r,0.),.8));
      hot=mix(hot,vec3(1.,.42,.06),smoothstep(.55,1.05,up)*.7);
      col+=hot*body*yl*1.75;
      float rim=smoothstep(.25,.85,r)*body*1.6+.35*body;
      col+=vec3(.10,.30,1.)*rim*(1.-yl)*mix(.95,exp(-up*3.2),lum);
      col+=vec3(1.,.35,.06)*exp(-r*r*.55)*.10*lum*(1.-u*.8);             /* halo */
    }
  }
  col=1.-exp(-col*1.35);
  gl_FragColor=vec4(pow(col,vec3(.88)),1.);
}`;
function initGL() {
  gl = flameCv.getContext("webgl", { antialias: false, alpha: false, preserveDrawingBuffer: false });
  if (!gl) { g2 = flameCv.getContext("2d"); return; }
  const mk = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  prog = gl.createProgram();
  gl.attachShader(prog, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
  for (const n of ["res", "t", "y0", "x0", "sp", "scl", "H"]) U[n] = gl.getUniformLocation(prog, n);
  tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
    gl.texParameteri(gl.TEXTURE_2D, a, b);
}
flameCv.addEventListener("webglcontextlost", e => { e.preventDefault(); gl = null; });
flameCv.addEventListener("webglcontextrestored", initGL);

/* Where things sit in the flame panel, in CSS pixels */
function geom() {
  const w = $("flamePanel").clientWidth, h = $("flamePanel").clientHeight, small = w < 560;
  const x0 = small ? 40 : 96, x1 = w - (small ? 16 : 44), R = small ? 40 : Math.min(70, h * 0.2);
  const bottom = h - 24, top = bottom - R;
  return { w, h, x0, x1, top, bottom, R, small, room: top - (small ? 50 : 38), X: x => x0 + (x1 - x0) * x / L };
}
const pxData = new Uint8Array(NH * 4);
function drawFlames(G) {
  const perM = G.room / hMax();
  if (gl) {
    const d = Math.min(1.5, window.devicePixelRatio || 1), W = Math.round(G.w * d), H = Math.round(G.h * d);
    if (flameCv.width !== W || flameCv.height !== H) { flameCv.width = W; flameCv.height = H; }
    for (let i = 0; i < NH; i++) { const v = Math.round(65535 * Math.min(1, heights[i] / hMax())); pxData[4 * i] = v >> 8; pxData[4 * i + 1] = v & 255; pxData[4 * i + 3] = 255; }
    gl.viewport(0, 0, W, H);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, NH, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, pxData);
    gl.uniform2f(U.res, W, H); gl.uniform1f(U.t, S.t % 600); gl.uniform1f(U.y0, (G.h - G.top) * d);
    gl.uniform1f(U.x0, G.x0 * d); gl.uniform1f(U.sp, (G.x1 - G.x0) / NH * d); gl.uniform1f(U.scl, G.room * d); gl.uniform1i(U.H, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  } else if (g2) {
    fit(flameCv, g2); g2.fillStyle = "#05070d"; g2.fillRect(0, 0, G.w, G.h); g2.globalCompositeOperation = "lighter";
    for (let i = 0; i < NH; i++) {
      const x = G.X(HOLES[i]), h = heights[i] * perM * (1 + 0.05 * Math.sin(S.t * 11 + i * 2.3)), w = Math.min((G.x1 - G.x0) / NH * 0.7, 3 + h * 0.15);
      const gr = g2.createLinearGradient(0, G.top, 0, G.top - h);
      gr.addColorStop(0, "rgba(50,110,255,0.8)"); gr.addColorStop(0.25, "rgba(255,190,80,0.9)"); gr.addColorStop(1, "rgba(255,90,20,0)");
      g2.fillStyle = gr; g2.beginPath(); g2.moveTo(x, G.top); g2.quadraticCurveTo(x - w * 1.6, G.top - h * 0.35, x, G.top - h); g2.quadraticCurveTo(x + w * 1.6, G.top - h * 0.35, x, G.top); g2.fill();
    }
    g2.globalCompositeOperation = "source-over";
  }
}
function fit(cv, g) {
  const d = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); return [w, h];
}

/* ============================================================================
   7. TUBE DRAWING
============================================================================ */
const tubeCv = $("tube"), tg = tubeCv.getContext("2d");
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const DOTS = Array.from({ length: 1500 }, (_, i) => ({ x: (i + rnd()) / 1500, y: rnd(), j: rnd() * 6.28 }));
const squash = a => 0.55 * Math.tanh(a * 0.45);     // how much movement to draw for a given sound / gas pressure ratio
const FONT = "Inter, system-ui, sans-serif";

/* Pressure at x now, in units of the gas pressure (slow motion for a tone) */
function nowRatio(x) {
  if (S.mode === "tone") {
    const k = 2 * Math.PI * S.f / C;
    return Math.sign(Math.cos(k * (L - x))) * toneAmp(x) / S.ps * Math.cos(2 * Math.PI * S.cyc);
  }
  return 0;
}
function drawTube(G) {
  const g = tg; fit(tubeCv, g);
  const { x0, x1, top, bottom, R, X, small } = G, mid = (top + bottom) / 2;
  const music = S.mode === "music";
  // brass body
  const br = g.createLinearGradient(0, top, 0, bottom);
  [[0, "#6b4a1c"], [0.10, "#f0cf86"], [0.28, "#c79a4a"], [0.6, "#8a6226"], [0.88, "#4d3410"], [1, "#2c1c08"]].forEach(c => br.addColorStop(...c));
  g.fillStyle = br; g.beginPath(); g.roundRect(x0 - 4, top, x1 - x0 + 8, R, 5); g.fill();
  // light from the flames on the top of the brass
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < NH; i++) {
    const a = Math.min(1, heights[i] / 0.09) * (0.93 + 0.07 * Math.sin(S.t * 9 + i));
    g.fillStyle = `rgba(255,150,50,${0.30 * a})`; g.fillRect(X(HOLES[i]) - (x1 - x0) / NH / 2, top, (x1 - x0) / NH, R * 0.16);
  }
  g.globalCompositeOperation = "source-over";
  // cutaway window
  if (S.inside) {
    const wy = top + R * 0.17, wh = R * 0.70;
    g.save(); g.beginPath(); g.roundRect(x0 + 3, wy, x1 - x0 - 6, wh, 4); g.clip();
    g.fillStyle = "#070c18"; g.fillRect(x0, wy, x1 - x0, wh);
    const cols = small ? 90 : 180, cw = (x1 - x0) / cols;
    for (let i = 0; i < cols; i++) {
      const x = L * (i + 0.5) / cols;
      if (music) { const a = Math.min(1, rmsAt(x) / peakPa() / 1.4); g.fillStyle = `rgba(103,183,255,${0.05 + 0.5 * a})`; }
      else { const r = nowRatio(x), v = Math.tanh(r * 0.45); g.fillStyle = v > 0 ? `rgba(103,183,255,${0.10 + 0.55 * v})` : `rgba(103,183,255,${0.10 * (1 + v)})`; }
      const ax = Math.round(x0 + i * cw); g.fillRect(ax, wy, Math.round(x0 + (i + 1) * cw) - ax, wh);
    }
    if (!music) {
      const k = 2 * Math.PI * S.f / C, c = Math.cos(2 * Math.PI * S.cyc), res = toneAmp(L) / S.ps, amp = squash(res);
      g.fillStyle = "rgba(255,226,170,0.85)";
      const n = small ? 600 : DOTS.length;
      for (let i = 0; i < n; i++) {
        const d = DOTS[Math.floor(i * DOTS.length / n)], s = L * (1 - d.x), ph = k * s;
        const s2 = s - amp * Math.sin(ph) * c / k;
        g.fillRect(X(L - s2) + Math.sin(S.t * 7 + d.j) * 0.7, wy + d.y * wh + Math.cos(S.t * 8 + d.j * 2) * 0.7, 1.5, 1.5);
      }
    }
    // envelope of the pressure
    g.strokeStyle = "rgba(234,240,255,0.9)"; g.lineWidth = 1.6;
    const ref = music ? peakPa() * 1.4 : Math.max(peakPa() * 1.05, 1);
    for (const sg of [1, -1]) {
      g.beginPath();
      for (let i = 0; i <= 200; i++) { const x = L * i / 200, a = Math.min(1, (music ? rmsAt(x) : toneAmp(x)) / ref); g[i ? "lineTo" : "moveTo"](X(x), wy + wh / 2 - sg * a * wh * 0.44); }
      g.stroke();
    }
    g.restore();
  }
  // holes
  g.fillStyle = "#1a1005"; for (const x of HOLES) g.fillRect(X(x) - 1, top - 0.5, 2, 3);
  // loudspeaker, end cap, gas supply
  const sx = small ? 6 : 26;
  g.fillStyle = "#1d2436"; g.strokeStyle = "#3d4a6b"; g.lineWidth = 1.2;
  g.beginPath(); g.roundRect(sx, top - 6, x0 - sx - 14, R + 12, 5); g.fill(); g.stroke();
  const push = music ? 2.2 * Math.max(-1, Math.min(1, M.drive)) : 2.2 * Math.sin(2 * Math.PI * S.cyc);
  g.fillStyle = "#0c101b"; g.beginPath(); g.moveTo(x0 - 5, top + 3); g.lineTo(x0 - 16 + push, mid - R * 0.16); g.lineTo(x0 - 16 + push, mid + R * 0.16); g.lineTo(x0 - 5, bottom - 3); g.closePath(); g.fill(); g.strokeStyle = "#7485b0"; g.stroke();
  g.fillStyle = "#c79a4a"; g.beginPath(); g.roundRect(x1 + 2, top - 4, 9, R + 8, 3); g.fill();
  if (!small) { g.save(); g.translate(sx + 15, mid); g.rotate(-Math.PI / 2); txt(g, "loudspeaker", 0, 4, "#AAB7DF", 11, "center"); g.restore(); }
  // ruler
  g.strokeStyle = "rgba(170,183,223,0.6)"; g.lineWidth = 1;
  for (let i = 0; i <= 15; i++) { const x = X(i / 10); g.beginPath(); g.moveTo(x, bottom + 3); g.lineTo(x, bottom + (i % 5 ? 6 : 9)); g.stroke(); if (!(i % 5)) txt(g, (i / 10).toFixed(1) + " m", x, bottom + 20, "#AAB7DF", 11, "center"); }
  // lenses
  if (!music) for (const [x, n, c] of [[S.xa, "A", "#FFCC66"], [S.xb, "B", "#7CFFB2"]]) {
    const px = X(x), rr = R * 0.44;
    g.strokeStyle = c; g.lineWidth = 2.5; g.beginPath(); g.arc(px, mid, rr, 0, 7); g.stroke();
    g.fillStyle = c; g.beginPath(); g.arc(px, bottom + 1, 9, 0, 7); g.fill(); txt(g, n, px, bottom + 5, "#10131c", 12, "center", 700);
  }
}
function txt(g, s, x, y, c = "#AAB7DF", size = 12, al = "left", w = 400) { g.font = `${w} ${size}px ${FONT}`; g.fillStyle = c; g.textAlign = al; g.fillText(s, x, y); }

/* ============================================================================
   8. INSIDE VIEWS
============================================================================ */
const ldots = Array.from({ length: 420 }, () => ({ s: rnd() * 2 - 1, y: rnd(), j: rnd() * 6.28 }));
const LENS = [["lensA", "xa", "A", "#FFCC66"], ["lensB", "xb", "B", "#7CFFB2"]].map(([id, key, name, col]) =>
  ({ cv: $(id), g: $(id).getContext("2d"), key, name, col, jet: [], acc: 0 }));

function drawLens(Z, dt) {
  const g = Z.g, [w, h] = fit(Z.cv, g); if (!w || !h) return;
  const x = S[Z.key], k = 2 * Math.PI * S.f / C, a = toneAmp(x) / S.ps, th = 2 * Math.PI * S.cyc;
  const sg = Math.sign(Math.cos(k * (L - x))) || 1, r = 1 + sg * a * Math.cos(th), q = flow(r), mean = meanFuel(a);
  // --- cutaway on the left
  const cw = Math.min(w * 0.40, 250), cx = cw / 2 + 8, wall = h * 0.52, floor = h - 14, hx = Math.max(5, cw * 0.035);
  g.save(); g.beginPath(); g.rect(8, 0, cw, h); g.clip();
  const v = Math.tanh((r - 1) * 0.45);
  g.fillStyle = "#070c18"; g.fillRect(8, wall, cw, floor - wall);
  g.fillStyle = `rgba(103,183,255,${v > 0 ? 0.12 + 0.45 * v : 0.12 * (1 + v)})`; g.fillRect(8, wall, cw, floor - wall);
  // gas particles: φ is the phase distance from the right-hand closed end
  const ph0 = k * (L - x), span = 1.0, amp = squash(toneAmp(L) / S.ps), c = Math.cos(th);
  g.fillStyle = "#FFE2AA";
  for (const d of ldots) {
    const p = ph0 - d.s * 1.7 * span, p2 = p - amp * Math.sin(p) * c;
    const px = cx + (ph0 - p2) / span * cw / 2;
    g.beginPath(); g.arc(px + Math.sin(S.t * 6 + d.j) * 1.2, wall + 7 + d.y * (floor - wall - 12) + Math.cos(S.t * 7 + d.j * 2) * 1.2, 1.7, 0, 7); g.fill();
  }
  // jet through the hole: gas out (gold), air in (blue)
  Z.acc += Math.abs(q) * dt * 60; const reach = wall - 26;
  while (Z.acc > 1 && Z.jet.length < 300) { Z.acc--; const out = q > 0;
    Z.jet.push({ out, x: out ? (Math.random() - 0.5) * hx * 1.6 : (Math.random() - 0.5) * cw * 0.5, y: out ? 0 : 20 + Math.random() * 26, u: 0, life: 0, x0: 0 }); }
  Z.acc = Math.min(Z.acc, 2);
  for (const p of Z.jet) {
    p.life += dt;
    if (p.out) { p.y += (28 + 62 * Math.min(2.2, Math.max(0.15, Math.abs(q)))) * dt; p.x += p.x * dt * 0.7 + (Math.random() - 0.5) * 0.4; }
    else { const e = Math.max(0, p.y); if (p.y > 0) { p.y -= (30 + 14 * Math.max(0, -q) * 2) * dt; p.x *= 1 - Math.min(1, dt * 60 / (e + 10)); } else { p.y -= 34 * dt; p.x += (Math.random() - 0.5) * 2; } }
    const al = Math.max(0, p.out ? 1 - p.y / reach : 1 - p.life / 1.9);
    g.fillStyle = p.out ? `rgba(255,190,80,${al})` : `rgba(150,205,255,${al})`;
    g.beginPath(); g.arc(cx + p.x, wall - p.y, p.out ? 2 : 2.3, 0, 7); g.fill();
  }
  Z.jet = Z.jet.filter(p => p.out ? p.y < reach : p.life < 1.9);
  // brass wall with its hole
  g.fillStyle = "#c79a4a"; g.fillRect(8, wall - 3, cw / 2 - hx, 7); g.fillRect(cx + hx, wall - 3, cw / 2 - hx, 7);
  g.fillStyle = "#7a5622"; g.fillRect(8, floor, cw, 5);
  g.restore();
  g.fillStyle = Z.col; g.beginPath(); g.arc(18, 17, 9, 0, 7); g.fill(); txt(g, Z.name, 18, 21, "#10131c", 12, "center", 700);
  const nm = placeName(x);
  txt(g, (w < 420 ? "" : "At ") + nm.replace(/^a /, w < 420 ? "" : "a "), 33, 21, "#EAF0FF", 13, "left", 600);
  const state = q < 0 ? "air drawn in" : r > 1.15 ? "gas squeezed" : r < 0.85 ? "gas thinned" : Math.abs(a) < 0.25 && amp > 0.1 ? "gas slides sideways" : "gas at rest";
  g.fillStyle = "rgba(4,6,12,0.82)"; g.beginPath(); g.roundRect(cx - 62, floor - 21, 124, 19, 9); g.fill();
  txt(g, state, cx, floor - 7, q < 0 ? "#9CD0FF" : "#EAF0FF", 11.5, "center", 600);
  // --- graphs on the right
  const gx = cw + 24 + (w < 420 ? 4 : 30), gw = w - gx - 12, ga = 34, gh = (h - ga - 30) / 2, gb = ga + gh + 18;
  const lim = Math.max(1.6, 1 + peakPa() / S.ps * Math.min(1, toneAmp(L) / peakPa() + 0.02)), lo = Math.min(-0.15, 2 - lim - 0.1), hi = lim * 1.08;
  const qh = Math.sqrt(hi) * 1.05, ql = lo < 0 ? -Math.sqrt(-lo) * 1.05 : 0;
  const plot = (y0, a0, b0, fn, col, title) => {
    const Y = v => y0 + gh * (b0 - v) / (b0 - a0);
    g.fillStyle = "rgba(255,255,255,0.025)"; g.fillRect(gx, y0, gw, gh);
    g.fillStyle = "rgba(103,183,255,0.13)"; g.fillRect(gx, Y(0), gw, Math.max(0, y0 + gh - Y(0)));
    g.strokeStyle = "rgba(234,240,255,0.45)"; g.lineWidth = 1; g.beginPath(); g.moveTo(gx, Y(0)); g.lineTo(gx + gw, Y(0)); g.stroke();
    txt(g, "0", gx - 5, Y(0) + 4, "#AAB7DF", 10.5, "right");
    g.setLineDash([5, 4]); g.strokeStyle = "rgba(234,240,255,0.7)"; g.beginPath(); g.moveTo(gx, Y(1)); g.lineTo(gx + gw, Y(1)); g.stroke(); g.setLineDash([]);
    g.strokeStyle = col; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 160; i++) { const v = fn(1 + sg * a * Math.cos(4 * Math.PI * i / 160)); g[i ? "lineTo" : "moveTo"](gx + gw * i / 160, Y(v)); } g.stroke();
    const f = ((S.cyc % 2) + 2) % 2 / 2; g.fillStyle = "#fff"; g.beginPath(); g.arc(gx + gw * f, Y(fn(r)), 4, 0, 7); g.fill();
    txt(g, title, gx, y0 - 4, col, 11.5, "left", 600);
    return Y;
  };
  plot(ga, lo, hi, v => v, "#67B7FF", gw < 330 ? "Pressure" : "Pressure inside, above atmospheric");
  const Y = plot(gb, ql, qh, flow, "#FFB347", gw < 330 ? "Flow" : "Flow out of the hole");
  g.strokeStyle = Z.col; g.lineWidth = 2.5; g.beginPath(); g.moveTo(gx, Y(mean)); g.lineTo(gx + gw, Y(mean)); g.stroke();
  txt(g, `average for flame: ${Math.round(mean * 100)}%`, gx + gw, gb - 4, Z.col, 11.5, "right", 700);
  txt(g, gw < 330 ? "dashed: no sound" : "dashed: with no sound", gx + gw, ga - 4, "#AAB7DF", 11, "right");
  txt(g, "time (slowed down)", gx + gw, h - 3, "#8892B0", 10, "right");
}

/* ============================================================================
   9. MUSIC: the samples travel along the tube as real waves
============================================================================ */
const M = { ctx: null, an: null, el: null, src: null, out: null, buf: new Float32Array(8192), last: 0, D2: 320, ring: null, pos: 0, hp: 0, hpIn: 0,
            level: 0.02, drive: 0, taps: [], modes: new Float32Array(17), rms: new Float32Array(49), playing: false, demo: null, name: "" };
const NT = 48;                                                       // listening points used for the equaliser and envelope
function rmsAt(x) { const u = x / L * NT, i = Math.min(NT - 1, Math.floor(u)); return M.rms[i] + (M.rms[i + 1] - M.rms[i]) * (u - i); }
function audio() {
  if (!M.ctx) {
    M.ctx = new (window.AudioContext || window.webkitAudioContext)();
    M.an = M.ctx.createAnalyser(); M.an.fftSize = 8192; M.spk = M.ctx.createGain(); M.an.connect(M.spk).connect(M.ctx.destination);
    M.last = M.ctx.currentTime; setupTube(M.ctx.sampleRate);
  }
  if (M.ctx.state === "suspended") M.ctx.resume();
  return M.ctx;
}
function setupTube(rate) {
  M.rate = rate; M.D2 = Math.round(2 * L / C * rate); M.ring = new Float32Array(1024 * Math.ceil((M.D2 + 2) / 1024 + 1)); M.pos = 0;
  const tap = x => { const d = Math.round(x / C * rate); return [d, M.D2 - d]; };
  M.taps = HOLES.map(tap); M.eqTaps = Array.from({ length: NT + 1 }, (_, i) => tap(L * i / NT));
}
/* Push n new samples through the tube; return the mean fuel ratio at every hole. */
function tubeStep(s, from, n) {
  const N = M.ring.length, r = Math.exp(-2 * EPS), sum = new Float64Array(NH), hpK = Math.exp(-2 * Math.PI * 120 / M.rate);
  const sq = new Float64Array(NT + 1), mo = new Float64Array(17); let e = 0, cnt = 0;
  const target = peakPa() / Math.SQRT2 * 1.5; let gain = target / M.level;
  for (let i = 0; i < n; i++) {
    const inp = s[from + i]; M.hp = hpK * (M.hp + inp - M.hpIn); M.hpIn = inp;         // a small loudspeaker is weak below about 120 Hz
    const p = M.pos = (M.pos + 1) % N;
    M.ring[p] = M.hp + r * M.ring[(p - M.D2 + N) % N];
    const end = M.ring[p] + M.ring[(p - M.D2 + N) % N]; e += end * end;
    if (Math.abs(end) > 4 * M.level) { M.level = Math.abs(end) / 4; gain = target / M.level; }   // a sudden start: turn down at once
    if (i % 2 === 0) for (let j = 0; j < NH; j++) { const t = M.taps[j]; sum[j] += fuel(1 + gain * (M.ring[(p - t[0] + N) % N] + M.ring[(p - t[1] + N) % N]) / S.ps); }
    if (i % 6 === 0) { cnt++;
      for (let j = 0; j <= NT; j++) { const t = M.eqTaps[j]; tapv[j] = M.ring[(p - t[0] + N) % N] + M.ring[(p - t[1] + N) % N]; sq[j] += tapv[j] ** 2; }
      for (let m = 1; m <= 16; m++) { let a = 0; for (let j = 0; j <= NT; j++) a += tapv[j] * COS[m][j]; mo[m] += a * a; } }
  }
  // slow volume control, so quiet and loud tracks both work but beats still show
  const rms = Math.sqrt(e / n); const k = Math.min(1, n / M.rate / (rms > M.level ? 0.3 : 1.2));
  M.level = Math.max(0.004, M.level + (rms - M.level) * k); M.drive = gain * M.hp / S.ps / 2;
  const kk = Math.min(1, n / M.rate / 0.07);
  for (let j = 0; j <= NT; j++) M.rms[j] += (gain * Math.sqrt(sq[j] / cnt) - M.rms[j]) * kk;
  for (let m = 1; m <= 16; m++) { const v = gain * Math.sqrt(2 * mo[m] / cnt); M.modes[m] += (v - M.modes[m]) * (v > M.modes[m] ? Math.min(1, kk * 2) : kk * 0.6); }
  const q = Math.ceil(n / 2); return sum.map(v => v / q);
}
const tapv = new Float32Array(NT + 1);
const COS = Array.from({ length: 17 }, (_, m) => Float32Array.from({ length: NT + 1 }, (_, j) => Math.cos(m * Math.PI * j / NT) * 2 / NT * (j === 0 || j === NT ? 0.5 : 1)));

function musicFrame() {
  if (!M.ctx) return null;
  const now = M.ctx.currentTime; let n = Math.round((now - M.last) * M.rate); if (n <= 0) return undefined; M.last = now;
  n = Math.min(n, M.buf.length); M.an.getFloatTimeDomainData(M.buf);
  return tubeStep(M.buf, M.buf.length - n, n);
}
function playFile(file) {
  const c = audio(); stopDemo(); stopLive();
  if (!M.el) { M.el = new Audio(); M.el.loop = true; M.src = c.createMediaElementSource(M.el); M.src.connect(M.an);
    M.el.onerror = () => { if (M.el.src) { M.playing = false; $("trackName").textContent = "This browser can’t play that file. MP3, M4A and WAV usually work."; $("btnPlay").hidden = true; } }; }
  if (M.url) URL.revokeObjectURL(M.url); M.url = URL.createObjectURL(file); M.el.src = M.url; M.name = file.name; M.level = 0.02;
  M.el.play().then(() => setPlaying(true)).catch(() => {});
}
function setPlaying(on) { M.playing = on; $("btnPlay").hidden = false; $("btnPlay").textContent = !on ? "Play" : M.live ? "Stop listening" : "Pause"; $("trackName").textContent = (!on ? "Paused: " : M.live ? "Listening to " : "Playing: ") + M.name; readout(); }

/* A short original tune, made here rather than downloaded. Every note is a harmonic of the tube
   (a multiple of 150 Hz), like a bugle call, so each one draws a clear pattern. */
const TUNE = [ // [harmonic, length in beats]
  [3, 1], [4, 1], [5, 1], [6, 2], [5, 1], [4, 2],  [2, 1], [3, 1], [4, 1], [5, 2], [4, 1], [3, 2],
  [4, 1], [5, 1], [6, 1], [8, 2], [6, 1], [5, 2],  [9, 1], [8, 1], [6, 1], [5, 1], [3, 1], [4, 1], [2, 2] ];
function startDemo() {
  const c = audio(); if (M.el) M.el.pause(); stopDemo(); stopLive();
  const out = c.createGain(); out.gain.value = 0.5; out.connect(M.an); const beat = 0.42; let i = 0, b = 0, next = c.currentTime + 0.05;
  const voice = (t, f, d, ty, v, cut) => { const o = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter(); o.type = ty; o.frequency.value = f; l.frequency.value = cut;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.02); g.gain.setValueAtTime(v, t + d * 0.7); g.gain.linearRampToValueAtTime(0, t + d); o.connect(l).connect(g).connect(out); o.start(t); o.stop(t + d + 0.02); };
  const tick = () => { while (next < c.currentTime + 0.25) { const [n, d] = TUNE[i % TUNE.length];
      voice(next, n * F1, d * beat * 0.95, "triangle", 0.6, 3000);
      for (let k = 0; k < d; k++, b++) { const t = next + k * beat;
        if (b % 2 === 0) { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.1); g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.24); o.connect(g).connect(out); o.start(t); o.stop(t + 0.26); }
        else voice(t, F1, beat * 0.5, "sine", 0.22, 800); }
      i++; next += d * beat; } };
  tick(); M.demo = { id: setInterval(tick, 60), out }; M.name = "the built-in tune"; M.level = 0.1; setPlaying(true);
}
function stopDemo() { if (M.demo) { clearInterval(M.demo.id); M.demo.out.disconnect(); M.demo = null; } }

/* Live sound: another browser tab (Chrome and Edge on a computer) or, elsewhere, the microphone.
   It is analysed here and never recorded or sent anywhere. It isn't played again, which would echo. */
const CAN_SHARE = !!(navigator.userAgentData && !navigator.userAgentData.mobile && navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia);
const CAN_MIC = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
const RAW = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };
async function startLive() {
  const c = audio(); let st;
  try {
    if (CAN_SHARE) {
      const opt = { video: { frameRate: 1 }, audio: RAW, selfBrowserSurface: "exclude", systemAudio: "include" };
      if (window.CaptureController) { opt.controller = new CaptureController(); }
      const ask = navigator.mediaDevices.getDisplayMedia(opt); st = await ask;
      try { if (opt.controller) opt.controller.setFocusBehavior("no-focus-change"); } catch { /* a whole screen has no tab to switch to */ }
    } else st = await navigator.mediaDevices.getUserMedia({ audio: RAW });
  } catch (e) {
    $("trackName").textContent = e.name === "NotAllowedError" ? "Nothing was shared." : "This device couldn’t give the page any sound."; return;
  }
  const au = st.getAudioTracks()[0];
  if (!au) { st.getTracks().forEach(t => t.stop()); $("trackName").textContent = "No sound was shared. Try again: pick a tab, and switch on “Also share tab audio”."; return; }
  if (S.mode !== "music") { st.getTracks().forEach(t => t.stop()); return; }
  if (M.el) M.el.pause(); stopDemo(); stopLive();
  M.spk.gain.value = 0; M.live = { st, node: c.createMediaStreamSource(new MediaStream([au])) }; M.live.node.connect(M.an);
  au.onended = () => { if (M.live && M.live.st === st) pauseMusic(); };
  M.name = CAN_SHARE ? "the shared sound" : "the microphone"; M.level = 0.05; setPlaying(true);
}
function stopLive() { if (!M.live) return; M.live.node.disconnect(); M.live.st.getTracks().forEach(t => { t.onended = null; t.stop(); }); M.live = null; M.spk.gain.value = 1; }
function pauseMusic() { if (!M.playing) return; if (M.live) { stopLive(); setPlaying(false); $("btnPlay").hidden = true; $("trackName").textContent = "Stopped listening."; return; }
  if (M.demo) stopDemo(); else if (M.el) M.el.pause(); setPlaying(false); }

/* Pure-tone sound */
let osc = null, og = null;
function tone() {
  const want = S.sound && S.mode === "tone";
  if (want && !osc) { const c = audio(); osc = c.createOscillator(); og = c.createGain(); og.gain.value = 0; osc.connect(og).connect(c.destination); osc.start(); }
  if (osc) { osc.frequency.setTargetAtTime(S.f, M.ctx.currentTime, 0.02); og.gain.setTargetAtTime(want ? 0.02 + 0.10 * (S.db - 105) / 43 : 0, M.ctx.currentTime, 0.03); }
}

/* ============================================================================
   10. EQUALISER
============================================================================ */
const eqCv = $("eq"), eg = eqCv.getContext("2d");
function drawEq() {
  const g = eg, [w, h] = fit(eqCv, g); if (!w) return; const small = w < 560, x0 = 16, y1 = h - 38, y0 = small ? 58 : 46, bw = (w - 2 * x0) / 16;
  let best = 1; for (let m = 2; m <= 16; m++) if (M.modes[m] > M.modes[best]) best = m;
  const on = M.modes[best] > S.ps * 0.05;
  txt(g, "A real equaliser: one bar for each harmonic of the tube", x0, 20, "#EAF0FF", small ? 12 : 14, "left", 600);
  txt(g, on ? `Strongest now: ${ORD(best)} harmonic, ${best * F1} Hz` : "Play something to see which harmonics it excites", small ? x0 : w - x0, small ? 38 : 20, on ? "#7CFFB2" : "#AAB7DF", 12.5, small ? "left" : "right", 600);
  const ref = peakPa() * 1.6;
  for (let m = 1; m <= 16; m++) {
    const x = x0 + (m - 1) * bw, v = Math.min(1, M.modes[m] / ref), bh = Math.max(2, v * (y1 - y0));
    g.fillStyle = "rgba(255,255,255,0.03)"; g.fillRect(x + 3, y0, bw - 6, y1 - y0);
    const gr = g.createLinearGradient(0, y1, 0, y0); gr.addColorStop(0, "#2f74c9"); gr.addColorStop(0.6, "#67B7FF"); gr.addColorStop(1, "#d6ebff");
    g.fillStyle = m === best && on ? "#7CFFB2" : gr; g.fillRect(x + 3, y1 - bh, bw - 6, bh);
    if (!small || m % 2) { txt(g, small ? m : ORD(m), x + bw / 2, y1 + 14, "#EAF0FF", 11, "center", 600); txt(g, m * F1 + (small ? "" : " Hz"), x + bw / 2, y1 + 28, "#AAB7DF", 10, "center"); }
  }
}

/* ============================================================================
   11. READOUT
============================================================================ */
function readout() {
  const it = (s, c = "val") => `<span class="item"><span class="${c}">${s}</span></span>`;
  if (S.mode === "music") {
    $("readout").innerHTML = it(M.playing ? (S.ps <= 15 ? "Low gas, loud sound: flames leap up where the sound is strongest" : "Plenty of gas: flames dip where the sound is strongest") : M.name ? "Paused" : "Choose a music file, or drop one here") + it("every frequency acts along the whole tube, all at once");
    return;
  }
  const n = nearestN(), on = onResonance(), lam = C / S.f, A = toneAmp(L) / S.ps, hA = meanFuel(A), sg = hA > 1.01 ? "antinodes" : "nodes";
  const flat = Math.abs(hA - 1) < 0.03;
  $("readout").innerHTML =
    it(on ? `${ORD(n)} harmonic: resonance` : `between resonances (nearest ${n * F1} Hz)`, on ? "good" : "val") +
    it(`λ = ${lam.toFixed(2)} m`) + it(`node to node ${(lam / 2).toFixed(2)} m`) +
    it(flat ? "flames almost level" : `tallest flames at the pressure ${sg}`, flat ? "val" : sg === "antinodes" ? "warn" : "good") +
    (A > 1 ? it("air gulped in at the antinodes", "val") : "");
}

/* ============================================================================
   12. CONTROLS
============================================================================ */
function sync(move = false) {
  $("f").value = S.f; $("db").value = S.db; $("ps").value = S.ps;
  $("oF").textContent = Math.round(S.f) + " Hz"; $("oDb").textContent = `${S.db.toFixed(0)} dB (±${Math.round(peakPa())} Pa)`; $("oPs").textContent = S.ps + " Pa";
  if (move) snapLenses(); tone(); readout();
}
function setMode(m) {
  if (m !== S.mode) { START[S.mode] = { db: S.db, ps: S.ps }; Object.assign(S, START[m]); }
  S.mode = m; S.sweep = false; $("btnSweep").classList.remove("on");
  for (const b of $("mode").children) b.classList.toggle("on", b.dataset.mode === m);
  const mu = m === "music"; $("toneRow").hidden = mu; $("musicRow").hidden = !mu; $("insideRow").hidden = mu; $("eqPanel").hidden = !mu;
  $("fWrap").classList.toggle("off", mu); $("f").disabled = mu; if (!mu) pauseMusic(); sync();
}
$("mode").onclick = e => { if (e.target.dataset.mode) setMode(e.target.dataset.mode); };
$("f").oninput = e => { S.f = +e.target.value; S.sweep = false; $("btnSweep").classList.remove("on"); sync(true); };
$("db").oninput = e => { S.db = +e.target.value; sync(); };
$("ps").oninput = e => { S.ps = +e.target.value; sync(); };
$("btnSound").onclick = () => { S.sound = !S.sound; $("btnSound").textContent = S.sound ? "Sound on" : "Sound off"; $("btnSound").classList.toggle("on", S.sound); tone(); };
$("btnSweep").onclick = () => { S.sweep = !S.sweep; if (S.sweep && S.f > 1500) S.f = 100; $("btnSweep").classList.toggle("on", S.sweep); };
$("btnInside").onclick = () => { S.inside = !S.inside; $("btnInside").classList.toggle("on", S.inside); };
$("btnFile").onclick = () => $("file").click();
$("file").onchange = e => { if (e.target.files[0]) playFile(e.target.files[0]); e.target.value = ""; };
$("btnDemo").onclick = startDemo;
$("btnLive").onclick = startLive; $("btnLive").hidden = !CAN_SHARE && !CAN_MIC; $("btnLive").textContent = CAN_SHARE ? "Use sound from another tab" : "Use the microphone";
$("btnPlay").onclick = () => { if (M.playing) pauseMusic(); else if (M.el && M.url && M.name !== "the built-in tune") { audio(); M.el.play().then(() => setPlaying(true)).catch(() => {}); } else startDemo(); };
const panel = $("flamePanel");
document.addEventListener("dragover", e => e.preventDefault());
document.addEventListener("drop", e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) { setMode("music"); playFile(f); } });
// drag a lens along the tube
let drag = null; const xAt = e => { const G = geom(), b = tubeCv.getBoundingClientRect(); return Math.min(L, Math.max(0, (e.clientX - b.left - G.x0) / (G.x1 - G.x0) * L)); };
tubeCv.onpointerdown = e => { if (S.mode !== "tone") return; const G = geom(); if (e.clientY - tubeCv.getBoundingClientRect().top < G.top - 6) return;
  const x = xAt(e); drag = Math.abs(x - S.xa) <= Math.abs(x - S.xb) ? "xa" : "xb"; S[drag] = x; tubeCv.setPointerCapture(e.pointerId); };
tubeCv.onpointermove = e => { if (drag) S[drag] = xAt(e); };
tubeCv.onpointerup = tubeCv.onpointercancel = () => { drag = null; };

[["3rd harmonic", 450, 135, 50], ["First harmonic", 150, 135, 50], ["8th harmonic", 1200, 135, 50], ["Between resonances", 525, 135, 50],
 ["Quiet: no gulping", 450, 124, 50], ["Make the pattern reverse", 450, 147, 8]].forEach(([t, f, db, ps]) => {
  const b = document.createElement("button"); b.className = "chip"; b.textContent = t;
  b.onclick = () => { setMode("tone"); Object.assign(S, { f, db, ps }); S.sweep = false; $("btnSweep").classList.remove("on"); sync(true); }; $("presets").append(b); });
{ const b = document.createElement("button"); b.className = "chip"; b.textContent = "Built-in tune"; b.onclick = () => { setMode("music"); Object.assign(S, { db: 148, ps: 8 }); sync(); startDemo(); }; $("presets").append(b); }

/* ============================================================================
   13. EXPLAINER TABS
============================================================================ */
const TAB_FILES = { how: "content/how-it-works.html", music: "content/playing-music.html", misconceptions: "content/misconceptions.html", exam: "content/exam-questions.html" }, loaded = {};
$("tabs").onclick = async e => {
  const key = e.target.dataset.tab; if (!key) return;
  document.querySelectorAll(".tab").forEach(b => b.classList.toggle("active", b === e.target));
  document.querySelectorAll(".tabPanel").forEach(p => p.classList.toggle("active", p.id === "tab-" + key));
  if (TAB_FILES[key] && !loaded[key]) try {
    const r = await fetch(TAB_FILES[key]); if (!r.ok) throw 0; $("tab-" + key).innerHTML = await r.text(); loaded[key] = true;
    if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([$("tab-" + key)]);
  } catch { $("tab-" + key).innerHTML = "<p>This page couldn’t be loaded. Check your connection and try again.</p>"; }
};

/* ============================================================================
   14. LOOP
============================================================================ */
let prev = performance.now(), roTick = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - prev) / 1000)); prev = now; S.t += dt; S.cyc += dt * 0.33;
  if (S.sweep && S.mode === "tone") { S.f = S.f >= 1600 ? 60 : Math.min(1600, S.f + dt * 45); sync(true); }
  let target = null;
  if (S.mode === "music") { if (M.playing) { const m = musicFrame(); target = m === undefined ? "hold" : m; } else { M.modes.fill(0); M.rms.fill(0); M.drive = 0; } }
  const k = 1 - Math.exp(-dt / (S.mode === "music" ? 0.055 : 0.12));
  if (target !== "hold") for (let i = 0; i < NH; i++) {
    const ratio = S.mode === "tone" ? meanFuel(toneAmp(HOLES[i]) / S.ps) : target ? target[i] : 1;
    heights[i] += (flameHeight(ratio) - heights[i]) * k;
  }
  if (!$("tab-sim").classList.contains("active")) return;
  const G = geom(); if (G.w < 10) return;
  drawFlames(G); drawTube(G);
  if (S.mode === "tone") LENS.forEach(Z => drawLens(Z, dt)); else { drawEq(); if (++roTick % 20 === 0) readout(); }
}
try { initGL(); } catch (e) { console.warn(e); gl = null; }
sync(true); for (let i = 0; i < NH; i++) heights[i] = flameHeight(1);
requestAnimationFrame(frame);
