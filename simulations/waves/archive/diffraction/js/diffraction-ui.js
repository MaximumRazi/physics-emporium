
/* =======================================================================
   diffraction-ui.js
   -----------------------------------------------------------------------
   PURPOSE
   - Owns: DOM wiring, tab switching, tooltip system, rendering canvases.
   - Calls physics functions from diffraction-engine.js.
   - Loads explainer content from /content/*.html (scalable pedagogy).
======================================================================== */

import {
  clamp, sinc,
  intensityWithBandwidth,
  gaussianKernel, convolve1D,
  listVisibleOrders,
  gratingSpotsProfileMono,
  normaliseMono, normaliseShared
} from './diffraction-engine.js';

/* ======================================================================
   1) DOM HOOKUP
====================================================================== */
const els = {
  tabs: document.getElementById('tabs'),
  panels: document.querySelectorAll('.tabPanel'),
  contentHost: document.getElementById('contentHost'),

  teachMode: document.getElementById('teachMode'),
  viewportMode: document.getElementById('viewportMode'),
  presets: document.getElementById('presets'),
  specProfile: document.getElementById('specProfile'),
  lightMode: document.getElementById('lightMode'),

  mode: document.getElementById('mode'),
  N: document.getElementById('N'),
  linesPerMM: document.getElementById('linesPerMM'),
  openFrac: document.getElementById('openFrac'),
  spotFwhm: document.getElementById('spotFwhm'),

  lambda: document.getElementById('lambda'),
  a: document.getElementById('a'),
  d: document.getElementById('d'),
  L: document.getElementById('L'),
  blur: document.getElementById('blur'),
  band: document.getElementById('band'),
  overlay: document.getElementById('overlay'),

  rowN: document.getElementById('rowN'),
  rowLines: document.getElementById('rowLines'),
  rowOpenFrac: document.getElementById('rowOpenFrac'),
  rowSpot: document.getElementById('rowSpot'),
  rowD: document.getElementById('rowD'),
  rowLambda: document.getElementById('rowLambda'),

  NVal: document.getElementById('NVal'),
  linesVal: document.getElementById('linesVal'),
  openFracVal: document.getElementById('openFracVal'),
  spotFwhmVal: document.getElementById('spotFwhmVal'),

  lambdaVal: document.getElementById('lambdaVal'),
  aVal: document.getElementById('aVal'),
  dVal: document.getElementById('dVal'),
  LVal: document.getElementById('LVal'),
  blurVal: document.getElementById('blurVal'),
  bandVal: document.getElementById('bandVal'),

  resetBtn: document.getElementById('resetBtn'),
  challengeBtn: document.getElementById('challengeBtn'),
  revealBtn: document.getElementById('revealBtn'),

  predictionOverlay: document.getElementById('predictionOverlay'),
  predictHintBox: document.getElementById('predictHintBox'),

  screen: document.getElementById('screen'),
  plot: document.getElementById('plot'),
};

const ctxScreen = els.screen.getContext('2d');
const ctxPlot = els.plot.getContext('2d');

/* ======================================================================
   2) DEFAULTS + PRESETS
====================================================================== */
const defaults = {
  teachMode: 'show',
  viewportMode: 'auto',
  specProfile: 'gaussian',
  lightMode: 'mono',
  mode: 'multi',

  N: 2,
  linesPerMM: 600,
  openFrac: 0.45,
  spotFwhm_mm: 2.6,

  lambda_nm: 550,
  a_um: 40,
  d_um: 250,
  L_m: 2.0,

  blur_px: 3.0,
  band_nm: 3.0,
  overlay: 'all',
};

const presets = {
  'missing-order': { mode:'multi', N:4, lambda_nm:600, a_um:50, d_um:100, L_m:2.0, blur_px:3.5, band_nm:5.0, lightMode:'mono', viewportMode:'auto' },
  'rayleigh-limit': { mode:'multi', N:2, lambda_nm:550, a_um:30, d_um:35, L_m:1.5, blur_px:3.0, band_nm:6.0, lightMode:'mono', viewportMode:'auto' },
  'wide-slit-paradox': { mode:'multi', N:1, lambda_nm:500, a_um:200, d_um:500, L_m:3.0, blur_px:2.0, band_nm:2.0, lightMode:'mono', viewportMode:'auto' },

  /* “Exam standard”: 600 lines/mm, sodium 589 nm, fixed viewport */
  'grating-clean': { mode:'grating', linesPerMM:600, openFrac:0.45, spotFwhm_mm:2.2, lambda_nm:589, L_m:2.0, blur_px:0.8, band_nm:0.8, lightMode:'mono', viewportMode:'fixed' },
  'white-light-grating': { mode:'grating', linesPerMM:600, openFrac:0.45, spotFwhm_mm:2.4, lambda_nm:550, L_m:2.0, blur_px:0.8, band_nm:1.2, lightMode:'white', viewportMode:'fixed' },
  'white-light-double':  { mode:'multi', N:2, d_um:200, a_um:40, lambda_nm:550, L_m:2.0, blur_px:3.0, band_nm:4.0, lightMode:'white', viewportMode:'auto' },
};

/* ======================================================================
   3) TOOLTIP SYSTEM
   ----------------------------------------------------------------------
   Any label with attribute data-tip="..." automatically gets:
   - a small ⓘ icon
   - hover tooltip panel
====================================================================== */
function initTooltips(){
  const targets = document.querySelectorAll('[data-tip]');
  targets.forEach(label => {
    const text = label.getAttribute('data-tip') || '';
    const wrap = document.createElement('span');
    wrap.className = 'tipWrap';

    const icon = document.createElement('span');
    icon.className = 'tipIcon';
    icon.tabIndex = 0;
    icon.setAttribute('role', 'button');
    icon.setAttribute('aria-label', 'Help');
    icon.textContent = 'i';

    const tip = document.createElement('div');
    tip.className = 'tooltip';
    tip.innerHTML = text;

    wrap.appendChild(icon);
    wrap.appendChild(tip);

    label.appendChild(wrap);
  });
}

/* ======================================================================
   4) CONTENT LOADER FOR EXPLAINER TABS (scalable pedagogy)
====================================================================== */
const tabToFile = {
  'single': 'content/single-slit.html',
  'why': 'content/multi-slit.html',
  'grating': 'content/grating.html',
  'misconceptions': 'content/misconceptions.html',
  'exam': 'content/exam-questions.html',
};

async function loadContent(tabKey){
  const file = tabToFile[tabKey];
  if (!file) return;

  try{
    const res = await fetch(file, {cache:'no-store'});
    const html = await res.text();
    els.contentHost.innerHTML = html;

    /* after injecting new MathJax content, typeset */
    if (window.MathJax && MathJax.typeset) MathJax.typeset();

  } catch(err){
    els.contentHost.innerHTML = `
      <div class="content">
        <div class="callout">
          Couldn't load <span class="pill">${file}</span>.<br/>
          If you’re previewing locally, make sure you're using a local server (not file://).
        </div>
      </div>`;
  }
}

/* ======================================================================
   5) PHYSICS PARAMS (UI -> SI)
====================================================================== */
function getPhysicalParams(){
  const mode = els.mode.value;
  const lightMode = els.lightMode.value;

  /* In white mode we use a reference for “mono” computations */
  const lambda_nm_forSim = (lightMode === 'white') ? 550 : Number(els.lambda.value);
  const lambda_m = lambda_nm_forSim * 1e-9;
  const L_m = Number(els.L.value);

  let N, d_m, a_m;

  if (mode === 'multi'){
    N = Number(els.N.value);
    d_m = Number(els.d.value) * 1e-6;
    a_m = Number(els.a.value) * 1e-6;
  } else {
    const lines = Number(els.linesPerMM.value);
    d_m = 1e-3 / lines;
    N = 220; /* “large N” grating behaviour */
    const f = clamp(Number(els.openFrac.value), 0.05, 0.95);
    a_m = f * d_m; /* ensures a < d (physically plausible) */
  }

  return { mode, lightMode, N, lambda_m, a_m, d_m, L_m };
}

/* ======================================================================
   6) VIEWPORT (teaching-smart)
   - For multi-slit, we want fringes to move when λ changes.
   - So auto-zoom uses a *reference wavelength* (550 nm).
====================================================================== */
function computeScreenHalfWidth(){
  if (els.viewportMode.value === 'fixed') return 0.08;

  const {mode, a_m, d_m, L_m} = getPhysicalParams();
  const lambda_ref = 550e-9;

  let x_env = 0;
  const s_env = lambda_ref / a_m;
  if (Math.abs(s_env) < 1){
    x_env = L_m * Math.tan(Math.asin(s_env));
  } else x_env = 0.5;

  let x_ord = 0;
  const mMax = 3;
  const s_ord = (mMax * lambda_ref) / d_m;
  if (Math.abs(s_ord) < 1){
    x_ord = L_m * Math.tan(Math.asin(s_ord));
  } else if (Math.abs(lambda_ref/d_m) < 1){
    x_ord = L_m * Math.tan(Math.asin(lambda_ref/d_m));
  } else x_ord = 0.01;

  const half = Math.max(1.15*x_env, 1.15*x_ord);
  return clamp(half, 0.01, 0.50);
}

/* ======================================================================
   7) LIGHT COLOUR HELPERS
====================================================================== */
function wavelengthToRGB(lambdaNm){
  let r=0, g=0, b=0;
  if (lambdaNm >= 380 && lambdaNm < 440){ r = -(lambdaNm - 440) / (440 - 380); g=0; b=1; }
  else if (lambdaNm >= 440 && lambdaNm < 490){ r=0; g = (lambdaNm - 440) / (490 - 440); b=1; }
  else if (lambdaNm >= 490 && lambdaNm < 510){ r=0; g=1; b = -(lambdaNm - 510) / (510 - 490); }
  else if (lambdaNm >= 510 && lambdaNm < 580){ r = (lambdaNm - 510) / (580 - 510); g=1; b=0; }
  else if (lambdaNm >= 580 && lambdaNm < 645){ r=1; g = -(lambdaNm - 645) / (645 - 580); b=0; }
  else if (lambdaNm >= 645 && lambdaNm <= 700){ r=1; g=0; b=0; }

  let factor = 0;
  if (lambdaNm >= 380 && lambdaNm < 420) factor = 0.3 + 0.7*(lambdaNm - 380)/(420-380);
  else if (lambdaNm >= 420 && lambdaNm <= 645) factor = 1.0;
  else if (lambdaNm > 645 && lambdaNm <= 700) factor = 0.3 + 0.7*(700 - lambdaNm)/(700-645);
  else factor = 0;

  const gamma = 0.8;
  return {
    R: Math.floor(255 * Math.pow(r * factor, gamma)),
    G: Math.floor(255 * Math.pow(g * factor, gamma)),
    B: Math.floor(255 * Math.pow(b * factor, gamma)),
  };
}

/* ======================================================================
   8) SCREEN RENDERING
====================================================================== */
function drawBackdropGrid(){
  const W = els.screen.width, H = els.screen.height;
  ctxScreen.clearRect(0,0,W,H);

  ctxScreen.save();
  ctxScreen.globalAlpha = 0.18;
  ctxScreen.strokeStyle = "rgba(103,183,255,0.18)";
  for (let x=0; x<=W; x+=60){
    ctxScreen.beginPath();
    ctxScreen.moveTo(x, 0);
    ctxScreen.lineTo(x, H);
    ctxScreen.stroke();
  }
  ctxScreen.restore();

  ctxScreen.save();
  ctxScreen.globalAlpha = 0.40;
  ctxScreen.strokeStyle = "rgba(255,255,255,0.30)";
  ctxScreen.setLineDash([6,6]);
  ctxScreen.beginPath();
  ctxScreen.moveTo(W/2, 0);
  ctxScreen.lineTo(W/2, H);
  ctxScreen.stroke();
  ctxScreen.restore();
}

function drawScreenContinuousMono(bright, rgb){
  const W = els.screen.width, H = els.screen.height;
  drawBackdropGrid();

  const bandTop = Math.floor(H*0.18);
  const bandBot = Math.floor(H*0.82);

  const img = ctxScreen.createImageData(W, H);
  const data = img.data;

  for (let x=0; x<W; x++){
    const b = clamp(bright[x], 0, 1);
    for (let y=bandTop; y<=bandBot; y++){
      const yy = (y - (H/2)) / (H*0.34);
      const vFall = Math.exp(-2.6*yy*yy);
      const sparkle = (Math.random()-0.5)*0.015;
      const p = clamp(b*vFall + sparkle, 0, 1);

      const idx = (y*W + x)*4;
      data[idx+0] = Math.floor(rgb.R * p);
      data[idx+1] = Math.floor(rgb.G * p);
      data[idx+2] = Math.floor(rgb.B * p);
      data[idx+3] = 255;
    }
  }
  ctxScreen.putImageData(img, 0, 0);
}

function drawScreenContinuousWhite(br, bg, bb){
  const W = els.screen.width, H = els.screen.height;
  drawBackdropGrid();

  const bandTop = Math.floor(H*0.18);
  const bandBot = Math.floor(H*0.82);

  const img = ctxScreen.createImageData(W, H);
  const data = img.data;

  /* teaching primaries: clear dispersion */
  const cR = {R:255,G:0,B:0};
  const cG = {R:0,G:255,B:0};
  const cB = {R:0,G:100,B:255};

  for (let x=0; x<W; x++){
    for (let y=bandTop; y<=bandBot; y++){
      const yy = (y - (H/2)) / (H*0.34);
      const vFall = Math.exp(-2.6*yy*yy);
      const sparkle = (Math.random()-0.5)*0.012;

      const pr = clamp(br[x]*vFall + sparkle, 0, 1);
      const pg = clamp(bg[x]*vFall + sparkle, 0, 1);
      const pb = clamp(bb[x]*vFall + sparkle, 0, 1);

      const R = clamp(cR.R*pr + cG.R*pg + cB.R*pb, 0, 255);
      const G = clamp(cR.G*pr + cG.G*pg + cB.G*pb, 0, 255);
      const B = clamp(cR.B*pr + cG.B*pg + cB.B*pb, 0, 255);

      const idx = (y*W + x)*4;
      data[idx+0] = R;
      data[idx+1] = G;
      data[idx+2] = B;
      data[idx+3] = 255;
    }
  }
  ctxScreen.putImageData(img, 0, 0);
}

/* Grating overlays: order labels + “why only m=0” warning */
function drawGratingStatus(lambda_m, d_m, halfX){
  const W = els.screen.width;

  const mPhysMax = Math.floor(d_m / lambda_m);

  const thetaEdge = Math.atan(halfX / Number(els.L.value));
  const sEdge = Math.sin(thetaEdge);
  const mViewMax = Math.floor((d_m * sEdge) / lambda_m);

  ctxScreen.save();
  ctxScreen.font = "12px var(--mono)";
  ctxScreen.fillStyle = "rgba(240,244,255,0.75)";
  ctxScreen.fillText(`Grating: d=${(d_m*1e9).toFixed(0)} nm, λ=${(lambda_m*1e9).toFixed(0)} nm`, 16, 22);
  ctxScreen.fillText(`Max order possible: m ≤ ${mPhysMax}`, 16, 40);
  ctxScreen.fillText(`Inside viewport: |m| ≤ ${Math.max(0,mViewMax)}`, 16, 58);

  if (mPhysMax < 1){
    ctxScreen.fillStyle = "rgba(255,204,102,0.92)";
    ctxScreen.fillText(`No first order: λ > d. Reduce lines/mm or use shorter λ.`, 16, 82);
  }
  ctxScreen.restore();
}

function drawOrderLabels(orders, halfX){
  const W = els.screen.width, H = els.screen.height;
  ctxScreen.save();
  ctxScreen.font = "11px var(--mono)";
  ctxScreen.fillStyle = "rgba(255,255,255,0.70)";
  ctxScreen.textAlign = "center";

  for (const o of orders){
    if (o.m === 0) continue;
    if (Math.abs(o.m) > 4) continue;
    const px = (o.x_m/halfX + 1) * 0.5 * (W-1);
    ctxScreen.fillText(`m=${o.m}`, px, H - 10);
  }
  ctxScreen.restore();
}

/* ======================================================================
   9) PLOT RENDERING (normalised curves)
====================================================================== */
function drawPlot(xs, envelope, interference, total){
  const W = els.plot.width, H = els.plot.height;
  ctxPlot.clearRect(0,0,W,H);

  const m = {l:56, r:18, t:16, b:42};
  const pw = W - m.l - m.r;
  const ph = H - m.t - m.b;

  ctxPlot.save();
  ctxPlot.fillStyle = "rgba(0,0,0,0.20)";
  ctxPlot.fillRect(0,0,W,H);
  ctxPlot.restore();

  ctxPlot.save();
  ctxPlot.strokeStyle = "rgba(103,183,255,0.12)";
  for (let i=0; i<=8; i++){
    const x = m.l + (i/8)*pw;
    ctxPlot.beginPath(); ctxPlot.moveTo(x, m.t); ctxPlot.lineTo(x, m.t+ph); ctxPlot.stroke();
  }
  for (let j=0; j<=5; j++){
    const y = m.t + (j/5)*ph;
    ctxPlot.beginPath(); ctxPlot.moveTo(m.l, y); ctxPlot.lineTo(m.l+pw, y); ctxPlot.stroke();
  }
  ctxPlot.restore();

  ctxPlot.save();
  ctxPlot.strokeStyle = "rgba(255,255,255,0.32)";
  ctxPlot.lineWidth = 1.2;
  ctxPlot.beginPath();
  ctxPlot.moveTo(m.l, m.t);
  ctxPlot.lineTo(m.l, m.t+ph);
  ctxPlot.lineTo(m.l+pw, m.t+ph);
  ctxPlot.stroke();
  ctxPlot.restore();

  let maxTot = 0, maxInf = 0;
  for (let i=0; i<total.length; i++) maxTot = Math.max(maxTot, total[i]);
  for (let i=0; i<interference.length; i++) maxInf = Math.max(maxInf, interference[i]);
  maxTot = Math.max(maxTot, 1e-12);
  maxInf = Math.max(maxInf, 1e-12);

  function yPix(v01){ return m.t + (1 - v01)*ph; }
  function xPix(i){ return m.l + (i/(xs.length-1))*pw; }

  const o = els.overlay.value;
  const colEnv = "rgba(124,255,178,0.85)";
  const colInf = "rgba(255,204,102,0.85)";
  const colTot = "rgba(103,183,255,0.90)";

  const env01 = (v)=>clamp(v,0,1);
  const inf01 = (v)=>clamp(v/maxInf, 0, 1);
  const tot01 = (v)=>clamp(v/maxTot, 0, 1);

  function drawCurve(arr, mapFn, stroke, alpha){
    ctxPlot.save();
    ctxPlot.strokeStyle = stroke;
    ctxPlot.globalAlpha = alpha;
    ctxPlot.lineWidth = 2.2;
    ctxPlot.beginPath();
    for (let i=0; i<arr.length; i++){
      const x = xPix(i);
      const y = yPix(mapFn(arr[i]));
      if (i===0) ctxPlot.moveTo(x,y);
      else ctxPlot.lineTo(x,y);
    }
    ctxPlot.stroke();
    ctxPlot.restore();
  }

  if (o==='all'){
    drawCurve(envelope, env01, colEnv, 0.90);
    drawCurve(interference, inf01, colInf, 0.80);
    drawCurve(total, tot01, colTot, 0.95);
  } else if (o==='total'){
    drawCurve(total, tot01, colTot, 0.95);
  } else if (o==='envelope'){
    drawCurve(envelope, env01, colEnv, 0.95);
  } else {
    drawCurve(interference, inf01, colInf, 0.90);
  }

  ctxPlot.save();
  ctxPlot.fillStyle = "rgba(240,244,255,0.70)";
  ctxPlot.font = "12px var(--mono)";
  ctxPlot.fillText("Plot normalised: envelope E, fringe factor F/Fmax, intensity I/Imax", 10, 16);
  ctxPlot.restore();
}

/* ======================================================================
   10) PREDICT MODE + UI SYNC
====================================================================== */
let patternRevealed = true;

function syncReadouts(){
  els.NVal.textContent = `${els.N.value}`;
  els.linesVal.textContent = `${els.linesPerMM.value} lines/mm`;
  els.openFracVal.textContent = `${Number(els.openFrac.value).toFixed(2)} × d`;
  els.spotFwhmVal.textContent = `${Number(els.spotFwhm.value).toFixed(1)} mm`;

  els.lambdaVal.textContent = `${els.lambda.value} nm`;
  els.aVal.textContent = `${els.a.value} µm`;
  els.dVal.textContent = `${els.d.value} µm`;
  els.LVal.textContent = `${Number(els.L.value).toFixed(2)} m`;
  els.blurVal.textContent = `${Number(els.blur.value).toFixed(1)} px`;
  els.bandVal.textContent = `${Number(els.band.value).toFixed(1)} nm`;

  const mode = els.mode.value;

  if (mode === 'multi'){
    els.rowN.style.display = '';
    els.rowD.style.display = '';
    els.rowLines.style.display = 'none';
    els.rowOpenFrac.style.display = 'none';
    els.rowSpot.style.display = 'none';
  } else {
    els.rowN.style.display = 'none';
    els.rowD.style.display = 'none';
    els.rowLines.style.display = '';
    els.rowOpenFrac.style.display = '';
    els.rowSpot.style.display = '';
  }

  const white = (els.lightMode.value === 'white');
  els.lambda.disabled = white;
  els.lambdaVal.classList.toggle('disabled', white);

  if (els.teachMode.value === 'predict'){
    els.revealBtn.style.display = '';
    els.predictionOverlay.style.display = patternRevealed ? 'none' : 'block';
  } else {
    els.revealBtn.style.display = 'none';
    els.predictionOverlay.style.display = 'none';
    patternRevealed = true;
  }

  const {lambda_m, a_m, d_m, L_m} = getPhysicalParams();
  const xEnv = (L_m * (lambda_m/a_m) * 1000);
  const xOrd = (L_m * (lambda_m/d_m) * 1000);
  els.predictHintBox.textContent =
    `Hint: small-angle: x₁(env)≈Lλ/a≈${xEnv.toFixed(2)} mm,  x₁(order)≈Lλ/d≈${xOrd.toFixed(2)} mm.`;
}

let rafPending=false;
function scheduleUpdate(){
  if (rafPending) return;
  rafPending=true;
  requestAnimationFrame(()=>{ rafPending=false; updateNow(); });
}

function drawHiddenState(){
  ctxScreen.clearRect(0,0,els.screen.width, els.screen.height);
  ctxScreen.save();
  ctxScreen.fillStyle = "rgba(0,0,0,0.25)";
  ctxScreen.fillRect(0,0,els.screen.width, els.screen.height);
  ctxScreen.fillStyle = "rgba(240,244,255,0.65)";
  ctxScreen.font = "14px var(--mono)";
  ctxScreen.fillText("Pattern hidden (Predict mode). Click Reveal Pattern.", 18, 32);
  ctxScreen.restore();

  ctxPlot.clearRect(0,0,els.plot.width, els.plot.height);
  ctxPlot.save();
  ctxPlot.fillStyle = "rgba(0,0,0,0.20)";
  ctxPlot.fillRect(0,0,els.plot.width, els.plot.height);
  ctxPlot.fillStyle = "rgba(240,244,255,0.65)";
  ctxPlot.font = "14px var(--mono)";
  ctxPlot.fillText("Plot hidden (Predict mode). Reveal to see curves.", 18, 28);
  ctxPlot.restore();
}

/* ======================================================================
   11) MAIN UPDATE LOOP (compute → render)
====================================================================== */
function updateNow(){
  syncReadouts();

  if (els.teachMode.value === 'predict' && !patternRevealed){
    drawHiddenState();
    return;
  }

  const {mode, lightMode, N, lambda_m, a_m, d_m, L_m} = getPhysicalParams();
  const band_nm = Number(els.band.value);
  const halfX = computeScreenHalfWidth();
  const W = els.screen.width;

  /* --------
     Plot arrays: continuous Fraunhofer model (useful for explanation)
  -------- */
  const xs = new Float32Array(W);
  const envelope = new Float32Array(W);
  const interference = new Float32Array(W);
  const total = new Float32Array(W);

  const profile = els.specProfile.value;

  for (let px=0; px<W; px++){
    const x = (px/(W-1))*2*halfX - halfX;
    xs[px] = x;

    const theta = Math.atan(x / L_m);
    const Iref = intensityWithBandwidth(theta, lambda_m, band_nm, a_m, d_m, (mode==='grating') ? 220 : N, profile);

    envelope[px] = Iref.envelope;
    interference[px] = Iref.interference;
    total[px] = Iref.total;
  }

  /* --------
     Screen rendering
  -------- */
  if (mode === 'multi'){
    const blurUser = Number(els.blur.value);

    if (lightMode === 'mono'){
      let I = new Float32Array(W);
      for (let px=0; px<W; px++){
        const theta = Math.atan(xs[px]/L_m);
        I[px] = intensityWithBandwidth(theta, lambda_m, band_nm, a_m, d_m, N, profile).total;
      }
      if (blurUser > 0.05){
        const radius = Math.ceil(blurUser * 2.5);
        I = convolve1D(I, gaussianKernel(radius, blurUser));
      }
      const bright = normaliseMono(I);
      const rgb = wavelengthToRGB(Number(els.lambda.value));
      drawScreenContinuousMono(bright, rgb);

    } else {
      /* White light = mix 3 wavelengths, one shared normalisation */
      const wR = 650e-9, wG = 530e-9, wB = 460e-9;
      const bandWhite = Math.max(0.6, band_nm * 0.6);

      let IR=new Float32Array(W), IG=new Float32Array(W), IB=new Float32Array(W);
      for (let px=0; px<W; px++){
        const theta = Math.atan(xs[px]/L_m);
        IR[px] = intensityWithBandwidth(theta, wR, bandWhite, a_m, d_m, N, profile).total;
        IG[px] = intensityWithBandwidth(theta, wG, bandWhite, a_m, d_m, N, profile).total;
        IB[px] = intensityWithBandwidth(theta, wB, bandWhite, a_m, d_m, N, profile).total;
      }
      if (blurUser > 0.05){
        const radius = Math.ceil(blurUser * 2.5);
        const k = gaussianKernel(radius, blurUser);
        IR = convolve1D(IR, k); IG = convolve1D(IG, k); IB = convolve1D(IB, k);
      }

      const {br,bg,bb} = normaliseShared(IR, IG, IB);
      drawScreenContinuousWhite(br,bg,bb);
    }

  } else {
    /* Grating mode: use “spots” */
    const spotFwhm_mm = Number(els.spotFwhm.value);
    const blurCapped = Math.min(Number(els.blur.value), 1.2);

    if (lightMode === 'mono'){
      let I = gratingSpotsProfileMono({
        W, lambda_m, a_m, d_m, L_m, halfX_m: halfX,
        spotFwhm_mm, band_nm
      });

      if (blurCapped > 0.05){
        const radius = Math.ceil(blurCapped * 2.5);
        I = convolve1D(I, gaussianKernel(radius, blurCapped));
      }

      const bright = normaliseMono(I);
      const rgb = wavelengthToRGB(Number(els.lambda.value));
      drawScreenContinuousMono(bright, rgb);

      const orders = listVisibleOrders({lambda_m, a_m, d_m, L_m, halfX_m: halfX});
      drawOrderLabels(orders, halfX);
      drawGratingStatus(lambda_m, d_m, halfX);

    } else {
      const wR = 650e-9, wG = 530e-9, wB = 460e-9;

      let IR = gratingSpotsProfileMono({W, lambda_m:wR, a_m, d_m, L_m, halfX_m: halfX, spotFwhm_mm, band_nm});
      let IG = gratingSpotsProfileMono({W, lambda_m:wG, a_m, d_m, L_m, halfX_m: halfX, spotFwhm_mm, band_nm});
      let IB = gratingSpotsProfileMono({W, lambda_m:wB, a_m, d_m, L_m, halfX_m: halfX, spotFwhm_mm, band_nm});

      if (blurCapped > 0.05){
        const radius = Math.ceil(blurCapped * 2.5);
        const k = gaussianKernel(radius, blurCapped);
        IR = convolve1D(IR, k); IG = convolve1D(IG, k); IB = convolve1D(IB, k);
      }

      const {br,bg,bb} = normaliseShared(IR, IG, IB);
      drawScreenContinuousWhite(br,bg,bb);
      drawGratingStatus(550e-9, d_m, halfX); /* show reference λ info */
    }
  }

  drawPlot(xs, envelope, interference, total);
}

/* ======================================================================
   12) TAB SWITCHING
   - Simulation tab shows the sim grid
   - Explainer tabs load HTML into #contentHost
====================================================================== */
function showTab(tabKey){
  document.querySelectorAll('.tabBtn').forEach(b => b.classList.remove('active'));
  const btn = document.querySelector(`.tabBtn[data-tab="${tabKey}"]`);
  if (btn) btn.classList.add('active');

  els.panels.forEach(p => p.style.display = 'none');

  if (tabKey === 'sim'){
    document.getElementById('tab-sim').style.display = '';
    scheduleUpdate();
  } else {
    document.getElementById('tab-content').style.display = '';
    loadContent(tabKey);
  }
}

els.tabs.addEventListener('click', (e)=>{
  const btn = e.target.closest('.tabBtn');
  if (!btn) return;
  showTab(btn.dataset.tab);
});

/* ======================================================================
   13) APPLY SETTINGS / PRESETS
====================================================================== */
function applySettings(s){
  if (s.teachMode) els.teachMode.value = s.teachMode;
  if (s.viewportMode) els.viewportMode.value = s.viewportMode;
  if (s.specProfile) els.specProfile.value = s.specProfile;
  if (s.lightMode) els.lightMode.value = s.lightMode;

  if (s.mode) els.mode.value = s.mode;
  if (typeof s.N === 'number') els.N.value = s.N;
  if (typeof s.linesPerMM === 'number') els.linesPerMM.value = s.linesPerMM;
  if (typeof s.openFrac === 'number') els.openFrac.value = s.openFrac;
  if (typeof s.spotFwhm_mm === 'number') els.spotFwhm.value = s.spotFwhm_mm;

  if (typeof s.lambda_nm === 'number') els.lambda.value = s.lambda_nm;
  if (typeof s.a_um === 'number') els.a.value = s.a_um;
  if (typeof s.d_um === 'number') els.d.value = s.d_um;
  if (typeof s.L_m === 'number') els.L.value = s.L_m;

  if (typeof s.blur_px === 'number') els.blur.value = s.blur_px;
  if (typeof s.band_nm === 'number') els.band.value = s.band_nm;
  if (s.overlay) els.overlay.value = s.overlay;

  patternRevealed = (els.teachMode.value !== 'predict');
  scheduleUpdate();
}

/* ======================================================================
   14) INPUT WIRING
====================================================================== */
function maybeHideOnChange(){
  if (els.teachMode.value === 'predict') patternRevealed = false;
}

[
  els.teachMode, els.viewportMode, els.mode, els.N, els.linesPerMM, els.openFrac, els.spotFwhm,
  els.lightMode, els.lambda, els.a, els.d, els.L,
  els.blur, els.band, els.specProfile, els.overlay
].forEach(el => el.addEventListener('input', ()=>{ maybeHideOnChange(); scheduleUpdate(); }));

els.resetBtn.addEventListener('click', ()=>applySettings(defaults));

els.challengeBtn.addEventListener('click', ()=>{
  applySettings({
    mode:'multi', N:6, lambda_nm:532, a_um:20, d_um:200,
    L_m:2.5, blur_px:4.0, band_nm:6.0, overlay:'all',
    lightMode:'mono', viewportMode:'auto'
  });
});

els.revealBtn.addEventListener('click', ()=>{ patternRevealed = true; scheduleUpdate(); });

els.presets.addEventListener('change', ()=>{
  const key = els.presets.value;
  if (!key) return;
  applySettings(presets[key]);
  els.presets.value = "";
});

/* ======================================================================
   15) INIT
====================================================================== */
initTooltips();
applySettings(defaults);
showTab('sim');  /* default tab */
