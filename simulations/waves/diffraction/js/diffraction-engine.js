
/* =======================================================================
   diffraction-engine.js
   -----------------------------------------------------------------------
   PURPOSE
   - All physics + numerical "engine" code lives here.
   - No DOM queries in this file (so it remains reusable / testable).
   - UI code will call these functions and then render.
   -----------------------------------------------------------------------
   A-LEVEL MODELLING NOTES
   - We assume Fraunhofer diffraction (far-field).
   - We model:
       Envelope: (sin α / α)^2 where α = π a sinθ / λ
       Interference (N slits): [sin(Nβ)/sin(β)]^2 where β = π d sinθ / λ
   - Total intensity = envelope × interference
   - For a "grating view" we render discrete orders as spots for pedagogy.
======================================================================== */

/* ---------------------------
   1) tiny helpers
--------------------------- */
export function clamp(x, lo, hi){ return Math.max(lo, Math.min(hi, x)); }

/* sinc(x) = sin x / x, with the removable singularity at x=0 */
export function sinc(x){
  return (Math.abs(x) < 1e-10) ? 1.0 : Math.sin(x)/x;
}

/* ---------------------------
   2) Fraunhofer intensity at angle θ
--------------------------- */
export function intensityAtTheta(theta, lambda_m, a_m, d_m, N){
  const s = Math.sin(theta);

  const alpha = Math.PI * a_m * s / lambda_m;
  const beta  = Math.PI * d_m * s / lambda_m;

  const envelope = Math.pow(sinc(alpha), 2);

  let interference;
  if (N === 1){
    interference = 1.0;
  } else if (Math.abs(beta) < 1e-10){
    /* limit as β → 0 is N^2 */
    interference = N*N;
  } else {
    interference = Math.pow(Math.sin(N*beta)/Math.sin(beta), 2);
  }

  return { envelope, interference, total: envelope*interference };
}

/* ---------------------------
   3) Bandwidth averaging
   - This is a *teaching* realism feature.
   - We sample λ around λ0 with either Gaussian or Lorentzian weights.
--------------------------- */
export function intensityWithBandwidth(theta, lambda0_m, band_nm, a_m, d_m, N, profile='gaussian'){
  const band = band_nm * 1e-9;
  if (band <= 1e-12){
    return intensityAtTheta(theta, lambda0_m, a_m, d_m, N);
  }

  const samples = 11; // odd for symmetry
  let wSum=0, env=0, inf=0, tot=0;

  for (let i=0; i<samples; i++){
    const t = (i/(samples-1))*2 - 1;   // -1..+1
    const lam = lambda0_m + t*(band/2);

    let w;
    if (profile === 'lorentzian'){
      const lorentzWidth = 0.5;
      w = 1 / (1 + (t/lorentzWidth)**2);
    } else {
      /* gaussian-ish */
      w = Math.exp(-3*t*t);
    }

    const I = intensityAtTheta(theta, lam, a_m, d_m, N);
    env += w*I.envelope;
    inf += w*I.interference;
    tot += w*I.total;
    wSum += w;
  }

  return { envelope: env/wSum, interference: inf/wSum, total: tot/wSum };
}

/* ---------------------------
   4) 1D gaussian blur
--------------------------- */
export function gaussianKernel(radius, sigma){
  const r = Math.max(0, Math.floor(radius));
  const k = [];
  let sum=0;
  for (let i=-r; i<=r; i++){
    const v = Math.exp(-(i*i)/(2*sigma*sigma));
    k.push(v); sum+=v;
  }
  for (let i=0; i<k.length; i++) k[i]/=sum;
  return k;
}

export function convolve1D(data, kernel){
  const r = Math.floor(kernel.length/2);
  const out = new Float32Array(data.length);
  for (let i=0; i<data.length; i++){
    let acc=0;
    for (let j=-r; j<=r; j++){
      const idx = clamp(i+j, 0, data.length-1);
      acc += data[idx]*kernel[j+r];
    }
    out[i]=acc;
  }
  return out;
}

/* ---------------------------
   5) Grating "spot" renderer (pedagogical)
   WHY WE DO THIS
   - For large N the peaks become extremely narrow.
   - Screen pixels may miss them if we sample the continuous formula.
   - Real students expect "spots with darkness between".
   - So for grating mode we place spots at the order angles:
        d sinθ = m λ
     and modulate brightness by the single-slit envelope.
--------------------------- */

/* Returns a list of visible orders with their screen x-position (metres) */
export function listVisibleOrders({lambda_m, a_m, d_m, L_m, halfX_m, mCap=12}){
  const orders = [];
  for (let m=-mCap; m<=mCap; m++){
    const s = (m * lambda_m) / d_m;
    if (Math.abs(s) >= 0.999) continue;

    const theta = Math.asin(s);
    const x_m = L_m * Math.tan(theta);

    if (Math.abs(x_m) > halfX_m*1.02) continue;

    /* envelope factor at this order angle */
    const alpha = Math.PI * a_m * Math.sin(theta) / lambda_m;
    const env = Math.pow(sinc(alpha), 2);

    orders.push({m, x_m, env});
  }
  return orders;
}

/* Build a 1D intensity array from "spots" for monochromatic grating */
export function gratingSpotsProfileMono({
  W,                    // number of horizontal pixels
  lambda_m, a_m, d_m, L_m,
  halfX_m,              // half-width of viewport in metres
  spotFwhm_mm=2.4,      // pedagogical spot width
  band_nm=0,            // optional spectral bandwidth
}){
  const fwhm_m = spotFwhm_mm * 1e-3;
  const sigma_m = fwhm_m / 2.355;

  const pxPerM = (W-1) / (2*halfX_m);
  const sigma_px = Math.max(0.6, sigma_m * pxPerM);

  const band = band_nm * 1e-9;
  const samples = (band_nm > 0.05) ? 7 : 1;

  const I = new Float32Array(W);

  for (let si=0; si<samples; si++){
    const t = (samples===1) ? 0 : (si/(samples-1))*2 - 1;
    const lam = lambda_m + t*(band/2);

    const orders = listVisibleOrders({lambda_m:lam, a_m, d_m, L_m, halfX_m});

    for (const o of orders){
      /* Convert x_m (metres) -> pixel index */
      const px0 = (o.x_m/halfX_m + 1) * 0.5 * (W-1);

      /* Slight down-weight for very high orders (realism + avoids clutter) */
      const mAbs = Math.abs(o.m);
      const orderWeight = 1 / (1 + 0.12*mAbs*mAbs);

      const amp = o.env * orderWeight;

      const r = Math.ceil(4*sigma_px);
      const i0 = Math.max(0, Math.floor(px0 - r));
      const i1 = Math.min(W-1, Math.ceil(px0 + r));

      for (let px=i0; px<=i1; px++){
        const z = (px - px0)/sigma_px;
        I[px] += amp * Math.exp(-0.5*z*z);
      }
    }
  }

  if (samples > 1){
    for (let i=0; i<W; i++) I[i] /= samples;
  }

  /* add a tiny baseline to avoid "perfect black" */
  for (let i=0; i<W; i++) I[i] += 0.004;

  return I;
}

/* ---------------------------
   6) Normalisation helpers for rendering
--------------------------- */

/* Monochrome: scale to [0,1] and apply a mild gamma for visibility */
export function normaliseMono(I, gamma=0.6){
  let Imax = 0;
  for (let i=0; i<I.length; i++) Imax = Math.max(Imax, I[i]);
  Imax = Math.max(Imax, 1e-12);

  const out = new Float32Array(I.length);
  for (let i=0; i<I.length; i++){
    out[i] = Math.pow(clamp(I[i]/Imax, 0, 1), gamma);
  }
  return out;
}

/* White-light: MUST share a single scale across RGB (prevents colour inversion illusions) */
export function normaliseShared(IR, IG, IB, gamma=0.6){
  let Imax = 0;
  for (let i=0; i<IR.length; i++){
    Imax = Math.max(Imax, IR[i], IG[i], IB[i]);
  }
  Imax = Math.max(Imax, 1e-12);

  const br = new Float32Array(IR.length);
  const bg = new Float32Array(IR.length);
  const bb = new Float32Array(IR.length);

  for (let i=0; i<IR.length; i++){
    br[i] = Math.pow(clamp(IR[i]/Imax, 0, 1), gamma);
    bg[i] = Math.pow(clamp(IG[i]/Imax, 0, 1), gamma);
    bb[i] = Math.pow(clamp(IB[i]/Imax, 0, 1), gamma);
  }
  return {br,bg,bb};
}
