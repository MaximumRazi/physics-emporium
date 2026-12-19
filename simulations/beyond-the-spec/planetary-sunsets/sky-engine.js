/* ============================================================================
   Mr Hassan’s Physics Emporium: Planetary Sunsets, the sky engine

   Works out the colour and brightness of the sky, the ground and the Sun's disc
   seen by someone standing on (or floating in) the atmosphere of another world.
   Nothing is painted by hand: every colour comes from a spectrum.

   1. Wavelengths, sunlight and the eye (colour-matching functions)
   2. Optical data: Rayleigh scattering, methane, ozone
   3. The worlds (atmosphere data and sources)
   4. Building an atmosphere: optical properties at each height
   5. Transmittance tables (how much sunlight survives a path)
   6. Multiple scattering: a two-stream solution for the diffuse light
   7. The sky seen from the ground (single scattering + diffuse light)
   8. Converting spectra to screen colour
   9. Export

   Model summary
   - Atmosphere: a spherical shell; gas density falls off exponentially with
     height (scale height H); particles (dust, haze, cloud) in layers.
   - 34 wavelengths, 385–715 nm.
   - Gas: Rayleigh scattering, cross-section ∝ λ^−4.08, scaled from air by the
     square of each gas's refractivity. Absorption by methane and (Earth) ozone.
   - Particles: optical depth ∝ λ^−α, single-scattering albedo ω(λ) (how much
     is scattered rather than absorbed), Henyey–Greenstein phase functions.
     Large particles (Mars dust) get a diffraction peak whose width ∝ λ / r.
   - Light scattered once from the Sun's beam is followed exactly along every
     line of sight (with the phase functions). Light scattered more than once
     comes from a two-stream (delta-Eddington scaled) solution in thin layers,
     with the Sun's beam attenuated through the curved atmosphere
     (the "pseudo-spherical" method used in climate models).
   - Sunlight: a 5772 K black body; the Sun's angular size ∝ 1/distance.
============================================================================ */
(function (root) {
"use strict";

/* ============================================================================
   1. WAVELENGTHS, SUNLIGHT AND THE EYE
============================================================================ */
const NL = 34;                                   // number of wavelengths
const LAM = new Float64Array(NL);                // nm
for (let i = 0; i < NL; i++) LAM[i] = 385 + 10 * i;
const DLAM = 10;                                 // nm per bin

// 1a. CIE 1931 2° colour-matching functions (Wyman, Sloan & Shirley 2013 fit)
function lobe(x, mu, s1, s2) { const t = (x - mu) / (x < mu ? s1 : s2); return Math.exp(-0.5 * t * t); }
const XBAR = new Float64Array(NL), YBAR = new Float64Array(NL), ZBAR = new Float64Array(NL);
for (let i = 0; i < NL; i++) {
  const l = LAM[i];
  XBAR[i] = 1.056 * lobe(l, 599.8, 37.9, 31.0) + 0.362 * lobe(l, 442.0, 16.0, 26.7) - 0.065 * lobe(l, 501.1, 20.4, 26.2);
  YBAR[i] = 0.821 * lobe(l, 568.8, 46.9, 40.5) + 0.286 * lobe(l, 530.9, 16.3, 31.1);
  ZBAR[i] = 1.217 * lobe(l, 437.0, 11.8, 36.0) + 0.681 * lobe(l, 459.0, 26.0, 13.8);
}
const KM = 683;                                  // lm per W at 555 nm

// 1b. The Sun: a 5772 K black body. Radiance of the disc in W m⁻² sr⁻¹ nm⁻¹.
const T_SUN = 5772;
const SUN_L = new Float64Array(NL);
for (let i = 0; i < NL; i++) {
  const l = LAM[i] * 1e-9, h = 6.62607015e-34, c = 2.99792458e8, k = 1.380649e-23;
  SUN_L[i] = 2 * h * c * c / Math.pow(l, 5) / (Math.exp(h * c / (l * k * T_SUN)) - 1) * 1e-9;
}
const SUN_RADIUS_1AU = 4.6524e-3;                // rad (angular radius seen from 1 AU)

/* ============================================================================
   2. OPTICAL DATA
============================================================================ */
// 2a. Rayleigh cross-section of air at 550 nm (Bucholtz 1995), m² per molecule
const SIGMA_AIR_550 = 4.513e-31;
const RAYLEIGH_EXP = 4.08;                       // includes the slight dispersion of n
// Cross-section relative to air ≈ ((n−1)/(n−1)_air)² × (King factor ratio)
const GAS_RATIO = { air: 1.0, N2: 1.02, CO2: 2.55, H2He_J: 0.187, H2He_S: 0.197, H2He_U: 0.215 };

// 2b. Methane absorption coefficient k, (km-amagat)⁻¹, base e, 10 nm averages at
//     giant-planet temperatures. Band positions and strengths approximated from
//     Karkoschka (1994, 1998): weak bands at 486, 543, 576, 597 nm, moderate at
//     619 and 667 nm, strong at 703 and 727 nm.
const CH4_K = [0.0012,0.0013,0.0015,0.0016,0.0018,0.0020,0.0025,0.0030,0.0040,0.0060,
               0.012,0.010,0.012,0.010,0.008,0.025,0.045,0.015,0.020,0.045,
               0.035,0.085,0.070,0.22,0.25,0.070,0.050,0.060,0.12,0.080,
               0.12,0.30,0.45,0.35];
const KM_AMAGAT = 2.687e28;                      // molecules m⁻² in 1 km-amagat

// 2c. Ozone (Chappuis band) cross-section, 10⁻²¹ cm², and a 300 Dobson column
const O3_SIG = [0,0.005,0.01,0.02,0.05,0.10,0.20,0.35,0.50,0.70,1.0,1.3,1.6,1.9,2.4,2.9,3.2,
                3.6,4.0,4.6,4.6,5.0,5.1,4.6,4.2,3.5,2.8,2.3,1.9,1.6,1.3,1.0,0.85,0.70];
const O3_COLUMN = 8.07e22;                       // m⁻² (300 DU)

// 2d. Spectra given at 400, 450 … 700 nm, interpolated onto the 34 wavelengths
function spec7(v) {
  const out = new Float64Array(NL);
  for (let i = 0; i < NL; i++) {
    const x = Math.min(6, Math.max(0, (LAM[i] - 400) / 50));
    const j = Math.min(5, Math.floor(x)), f = x - j;
    out[i] = v[j] * (1 - f) + v[j + 1] * f;
  }
  return out;
}
const flat = v => [v, v, v, v, v, v, v];

/* ============================================================================
   3. THE WORLDS
   P: pressure where you are (bar). h0: your height above the lowest surface
   in the model (km): the ground, or a deep cloud deck on a giant planet.
   H: gas scale height near you (km). mu: mean molecular mass (u). g: m s⁻².
   aer: particle layers. tau: vertical optical depth at 550 nm.
   main: true marks the layer the "dust / haze / cloud" slider scales.
============================================================================ */
const WORLDS = {
  earth: {
    name: "Earth", R: 6371, g: 9.81, mu: 28.97, P: 1.013, H: 8.0, h0: 0.0015, gas: "air", dAU: 1.0,
    o3: true, albedo: [0.06, 0.08, 0.10, 0.12, 0.14, 0.18, 0.25],
    hazeName: "Haze",
    where: "Standing on the ground at sea level.",
    aer: [ { main: true, tau: 0.08, alpha: 1.3, omega: flat(0.93), g: 0.70, prof: { kind: "exp", H: 1.2 } } ]
  },
  mars: {
    name: "Mars", R: 3390, g: 3.71, mu: 43.3, P: 0.0061, H: 10.9, h0: 0.0015, gas: "CO2", dAU: 1.524,
    albedo: [0.07, 0.09, 0.12, 0.17, 0.24, 0.28, 0.30],
    hazeName: "Dust",
    where: "Standing on the ground in a crater, like the rovers.",
    aer: [ { main: true, tau: 0.5, alpha: 0.0, omega: [0.75, 0.84, 0.90, 0.935, 0.96, 0.97, 0.975],
             reff: 1.5, gb: 0.5, prof: { kind: "exp", H: 10.9 } } ]
  },
  venus: {
    name: "Venus", R: 6052, g: 8.87, mu: 43.4, P: 92, H: 14.0, h0: 0.0015, gas: "CO2", dAU: 0.723,
    albedo: [0.06, 0.07, 0.08, 0.09, 0.10, 0.11, 0.12],
    hazeName: "Cloud",
    where: "Standing on the ground at 92 bar and 460 °C.",
    aer: [ { main: true, tau: 30, alpha: 0.2, omega: [0.990, 0.997, 0.999, 0.9995, 0.9995, 0.9995, 0.9995],
             g: 0.75, prof: { kind: "layer", z0: 48, z1: 70 } },
           { tau: 0.3, alpha: 0.5, omega: [0.95, 0.98, 0.99, 0.995, 0.995, 0.995, 0.995], g: 0.7,
             prof: { kind: "layer", z0: 70, z1: 90 } } ]
  },
  jupiter: {
    name: "Jupiter", R: 69911, g: 24.79, mu: 2.22, P: 0.6, H: 20, h0: 4.5, gas: "H2He_J", dAU: 5.20,
    ch4: { mix: 0.0018 },
    albedo: [0.55, 0.60, 0.68, 0.76, 0.82, 0.86, 0.88],
    hazeName: "Haze",
    where: "Floating at 0.6 bar, just above the ammonia-ice clouds.",
    aer: [ { main: true, tau: 0.6, alpha: 0.5, omega: [0.80, 0.86, 0.92, 0.96, 0.98, 0.99, 0.99], g: 0.6,
             prof: { kind: "layer", z0: 4.5, z1: 32 } },
           { tau: 0.05, alpha: 1.0, omega: [0.85, 0.9, 0.95, 0.97, 0.98, 0.98, 0.98], g: 0.65,
             prof: { kind: "layer", z0: 60, z1: 120 } } ]
  },
  saturn: {
    name: "Saturn", R: 58232, g: 10.44, mu: 2.07, P: 1.0, H: 46, h0: 18.7, gas: "H2He_S", dAU: 9.54,
    ch4: { mix: 0.0045 },
    albedo: [0.58, 0.64, 0.72, 0.80, 0.85, 0.87, 0.88],
    hazeName: "Haze",
    where: "Floating at 1 bar, above the ammonia-ice clouds and under a thick haze.",
    aer: [ { main: true, tau: 2.5, alpha: 0.6, omega: [0.85, 0.90, 0.94, 0.97, 0.985, 0.99, 0.99], g: 0.65,
             prof: { kind: "layer", z0: 18.7, z1: 125 } } ]
  },
  uranus: {
    name: "Uranus", R: 25362, g: 8.69, mu: 2.64, P: 1.0, H: 27.5, h0: 44, gas: "H2He_U", dAU: 19.2,
    ch4: { mix: 0.02 },
    albedo: flat(0.5),
    hazeName: "Haze",
    where: "Floating at 1 bar, the level astronomers call a giant planet's surface.",
    aer: [ { main: true, tau: 2.0, alpha: 0.3, omega: [0.95, 0.97, 0.97, 0.97, 0.96, 0.95, 0.94], g: 0.6,
             prof: { kind: "layer", z0: 25, z1: 44 } },
           { main: true, tau: 0.15, alpha: 0.8, omega: [0.88, 0.93, 0.95, 0.95, 0.94, 0.92, 0.90], g: 0.6,
             prof: { kind: "exp", H: 27.5, base: 44 } } ]   // thicker 1–2 bar haze than Neptune (Irwin et al. 2024)
  },
  neptune: {
    name: "Neptune", R: 24622, g: 11.15, mu: 2.53, P: 1.0, H: 21, h0: 34, gas: "H2He_U", dAU: 30.1,
    ch4: { mix: 0.02 },
    albedo: flat(0.5),
    hazeName: "Haze",
    where: "Floating at 1 bar, the level astronomers call a giant planet's surface.",
    aer: [ { main: true, tau: 0.4, alpha: 0.3, omega: [0.95, 0.97, 0.97, 0.97, 0.96, 0.95, 0.94], g: 0.6,
             prof: { kind: "layer", z0: 19, z1: 34 } },
           { main: true, tau: 0.08, alpha: 0.8, omega: [0.88, 0.93, 0.95, 0.95, 0.94, 0.92, 0.90], g: 0.6,
             prof: { kind: "exp", H: 21, base: 34 } } ]
  },
  titan: {
    name: "Titan", R: 2575, g: 1.352, mu: 27.5, P: 1.467, H: 25, h0: 0.0015, gas: "N2", dAU: 9.54,
    ch4: { mix: 0.03, H: 15 },
    albedo: [0.05, 0.07, 0.09, 0.11, 0.13, 0.15, 0.17],
    hazeName: "Haze",
    where: "Standing on the ground, as the Huygens probe did in 2005.",
    aer: [ { main: true, tau: 3.5, alpha: 1.5, omega: [0.62, 0.72, 0.81, 0.87, 0.90, 0.93, 0.95], g: 0.65,
             prof: { kind: "exp", H: 60 } } ]
  },
  pluto: {
    name: "Pluto", R: 1188, g: 0.62, mu: 28.0, P: 1.1e-5, H: 30, h0: 0.0015, gas: "N2", dAU: 39.5,
    albedo: [0.50, 0.58, 0.66, 0.72, 0.77, 0.80, 0.82],
    hazeName: "Haze",
    where: "Standing on nitrogen ice.",
    aer: [ { main: true, tau: 0.004, alpha: 2.0, omega: flat(0.97), g: 0.65, prof: { kind: "exp", H: 50 } } ]
  }
};

/* ============================================================================
   4. BUILDING AN ATMOSPHERE
   Optical properties are tabulated on a height grid z (km above the lowest
   surface): extinction, scattering by gas, scattering by each particle lobe,
   and the delta-scaled values used for the diffuse light.
============================================================================ */
const NZ = 384;                                  // fine height grid for coefficients

function profileDensity(p, z) {                  // per km, integrates to 1 over height
  if (p.kind === "exp") {
    const b = p.base || 0;
    return z < b ? 0 : Math.exp(-(z - b) / p.H) / p.H;
  }
  // layer with soft edges (2% of its thickness)
  const w = p.z1 - p.z0, e = Math.max(0.02 * w, 0.05);
  const s = 1 / (1 + Math.exp(-(z - p.z0) / e)) * (1 / (1 + Math.exp((z - p.z1) / e)));
  return s / w;
}

function buildAtmosphere(key, hazeScale) {
  const W = WORLDS[key];
  const A = { key, W, R: W.R, h0: W.h0, dAU: W.dAU };

  // 4a. Gas column above the lowest surface, molecules m⁻²
  const Pfloor = W.P * 1e5 * Math.exp(W.h0 / W.H);                 // Pa
  const Ncol = Pfloor / (W.mu * 1.66054e-27 * W.g);
  A.Ncol = Ncol;
  A.Nabove = W.P * 1e5 / (W.mu * 1.66054e-27 * W.g);               // above you
  const tauR = new Float64Array(NL);
  for (let i = 0; i < NL; i++) tauR[i] = Ncol * SIGMA_AIR_550 * GAS_RATIO[W.gas] * Math.pow(550 / LAM[i], RAYLEIGH_EXP);
  A.tauR = tauR;

  // 4b. Absorbing gases (vertical optical depths and their profiles)
  const absorbers = [];
  if (W.ch4) {
    const u = W.ch4.mix * Ncol / KM_AMAGAT;                         // km-amagat
    absorbers.push({ tau: Float64Array.from(CH4_K, k => k * u), prof: { kind: "exp", H: W.ch4.H || W.H } });
    A.ch4Above = W.ch4.mix * A.Nabove / KM_AMAGAT;
  }
  if (W.o3) absorbers.push({ tau: Float64Array.from(O3_SIG, s => s * 1e-25 * O3_COLUMN),
                             prof: { kind: "layer", z0: 15, z1: 35 } });

  // 4c. Particle layers: optical depth, albedo, phase lobes
  const lobes = [];   // each: {aer index, weight(λ) of that layer's scattering, g(λ)}
  const aers = W.aer.map((a, ai) => {
    const tau = new Float64Array(NL), om = spec7(a.omega);
    const scale = a.main ? hazeScale : 1;
    for (let i = 0; i < NL; i++) tau[i] = a.tau * scale * Math.pow(550 / LAM[i], a.alpha);
    const L = { tau, om, prof: a.prof, lobes: [] };
    if (a.reff) {
      // Large particles: diffraction carries half the extinction into a forward
      // peak of width ∝ λ/r; the rest (refracted, partly absorbed) is broad.
      const wd = new Float64Array(NL), gd = new Float64Array(NL), wb = new Float64Array(NL), gbA = new Float64Array(NL);
      for (let i = 0; i < NL; i++) {
        wd[i] = Math.min(1, 0.5 / om[i]);
        gd[i] = 1 - 0.34 * (LAM[i] / 1000) / a.reff;
        wb[i] = 1 - wd[i]; gbA[i] = a.gb;
      }
      L.lobes.push({ w: wd, g: gd }, { w: wb, g: gbA });
    } else {
      L.lobes.push({ w: new Float64Array(NL).fill(1), g: new Float64Array(NL).fill(a.g) });
    }
    return L;
  });
  A.aers = aers;

  // 4d. Top of the model atmosphere
  let top = 14 * W.H + W.h0;
  for (const a of W.aer) top = Math.max(top, a.prof.kind === "layer" ? a.prof.z1 + 10 : (a.prof.base || 0) + 8 * a.prof.H);
  A.top = top;

  // 4e. Coefficient tables on the height grid zf[k] = top (k/(NZ−1))²
  const zf = new Float64Array(NZ);
  for (let k = 0; k < NZ; k++) zf[k] = top * (k / (NZ - 1)) ** 2;
  const nLobes = aers.reduce((s, a) => s + a.lobes.length, 0);
  const ext = new Float64Array(NZ * NL), extS = new Float64Array(NZ * NL);
  const scaR = new Float64Array(NZ * NL), scaS = new Float64Array(NZ * NL), gS = new Float64Array(NZ * NL);
  const scaLobe = new Float64Array(nLobes * NZ * NL);
  const lobeList = [];
  aers.forEach(a => a.lobes.forEach(lb => lobeList.push(lb)));
  for (let k = 0; k < NZ; k++) {
    const z = zf[k];
    const ng = Math.exp(-z / W.H) / W.H;                                 // gas, per km
    const na = aers.map(a => profileDensity(a.prof, z));
    const nab = absorbers.map(b => profileDensity(b.prof, z));
    for (let i = 0; i < NL; i++) {
      const sR = tauR[i] * ng;
      let e = sR, eS = sR, sS = sR, gsum = 0;
      absorbers.forEach((b, bi) => { const s = b.tau[i] * nab[bi]; e += s; eS += s; });
      let li = 0;
      aers.forEach((a, ai) => {
        const ea = a.tau[i] * na[ai], sa = a.om[i] * ea;
        e += ea;
        a.lobes.forEach(lb => {
          const s = sa * lb.w[i], g = lb.g[i], f = g * g;              // delta-M (Joseph 1976)
          scaLobe[(li * NZ + k) * NL + i] = s;
          eS += ea * lb.w[i] - s * f;                                    // scaled extinction share
          sS += s * (1 - f);
          gsum += s * (1 - f) * ((g - f) / (1 - f));
          li++;
        });
        eS += ea * (1 - a.lobes.reduce((t, lb) => t + lb.w[i], 0));     // (lobe weights sum to 1)
      });
      ext[k * NL + i] = e; extS[k * NL + i] = eS;
      scaR[k * NL + i] = sR; scaS[k * NL + i] = sS; gS[k * NL + i] = sS > 0 ? gsum / sS : 0;
    }
  }
  Object.assign(A, { zf, ext, extS, scaR, scaS, gS, scaLobe, lobeList, nLobes });
  A.albedo = spec7(W.albedo);
  A.sunRadius = SUN_RADIUS_1AU / W.dAU;
  A.E0 = Float64Array.from(SUN_L, L => L * Math.PI * A.sunRadius * A.sunRadius);   // W m⁻² nm⁻¹
  buildTransmittance(A);
  buildDiffuse(A);
  return A;
}

// Height-grid lookup: index and fraction for height z
function zIndex(A, z) {
  const x = Math.sqrt(Math.max(0, Math.min(z, A.top)) / A.top) * (NZ - 1);
  const k = Math.min(NZ - 2, Math.floor(x));
  return [k, x - k];
}

/* ============================================================================
   5. TRANSMITTANCE TABLES
   Optical depth from height z, along a ray at cos(zenith angle) = m, to space.
   Infinite if the ray hits the ground. Two tables: true, and delta-scaled.
============================================================================ */
const NZT = 112, NMT = 144;
function mt(j) { const v = -1 + 2 * j / (NMT - 1); return Math.sign(v) * v * v; }

// 5a. Table heights: half spread evenly in √z, half spread evenly in optical depth,
//     so table points crowd where the light changes fastest (cloud tops, haze edges).
function buildTableGrid(A) {
  const i550 = 16, cum = new Float64Array(NZ);           // optical depth from the ground up
  for (let k = 1; k < NZ; k++)
    cum[k] = cum[k - 1] + 0.5 * (A.ext[(k - 1) * NL + i550] + A.ext[k * NL + i550]) * (A.zf[k] - A.zf[k - 1]);
  const tot = cum[NZ - 1] || 1, m = new Float64Array(NZ);
  for (let k = 0; k < NZ; k++) m[k] = 0.5 * Math.sqrt(A.zf[k] / A.top) + 0.5 * cum[k] / tot;
  const zt = new Float64Array(NZT);
  let k = 0;
  for (let i = 0; i < NZT; i++) {
    const target = i / (NZT - 1);
    while (k < NZ - 2 && m[k + 1] < target) k++;
    const f = m[k + 1] > m[k] ? Math.min(1, Math.max(0, (target - m[k]) / (m[k + 1] - m[k]))) : 0;
    zt[i] = A.zf[k] + f * (A.zf[k + 1] - A.zf[k]);
  }
  zt[0] = 0; zt[NZT - 1] = A.top;
  for (let i = 1; i < NZT; i++) if (zt[i] <= zt[i - 1]) zt[i] = zt[i - 1] + 1e-6;
  // fast lookup from height to fractional table index
  const NLK = 4096, lk = new Float32Array(NLK + 1);
  let i = 0;
  for (let q = 0; q <= NLK; q++) {
    const z = A.top * q / NLK;
    while (i < NZT - 2 && zt[i + 1] < z) i++;
    lk[q] = i + Math.min(1, Math.max(0, (z - zt[i]) / (zt[i + 1] - zt[i])));
  }
  A.zt = zt; A.ztLookup = lk;
}
function ztFrac(A, z) {
  const q = Math.max(0, Math.min(1, z / A.top)) * 4096, i = Math.min(4095, Math.floor(q)), f = q - i;
  return A.ztLookup[i] * (1 - f) + A.ztLookup[i + 1] * f;
}

// 5b. Optical depth along each ray, summed shell by shell (exact for the
//     tabulated coefficients): a ray with impact parameter p crosses the shell
//     between radii a and b over a length √(b² − p²) − √(a² − p²); shells
//     below its starting height are crossed twice if it first heads down.
function buildTransmittance(A) {
  buildTableGrid(A);
  const odT = new Float32Array(NZT * NMT * NL), odS = new Float32Array(NZT * NMT * NL);
  const R = A.R, rs = Float64Array.from(A.zf, z => R + z);
  const eT = new Float64Array((NZ - 1) * NL), eS = new Float64Array((NZ - 1) * NL);
  for (let k = 0; k < NZ - 1; k++) for (let i = 0; i < NL; i++) {
    eT[k * NL + i] = 0.5 * (A.ext[k * NL + i] + A.ext[(k + 1) * NL + i]);
    eS[k * NL + i] = 0.5 * (A.extS[k * NL + i] + A.extS[(k + 1) * NL + i]);
  }
  const accT = new Float64Array(NL), accS = new Float64Array(NL);
  const len = (x, y, p2) => Math.sqrt(Math.max(0, y * y - p2)) - Math.sqrt(Math.max(0, x * x - p2));
  for (let a = 0; a < NZT; a++) {
    const r = R + A.zt[a];
    for (let b = 0; b < NMT; b++) {
      const m = mt(b), base = (a * NMT + b) * NL, p2 = r * r * (1 - m * m);
      if (m < 0 && p2 < R * R) { for (let i = 0; i < NL; i++) { odT[base + i] = 1e9; odS[base + i] = 1e9; } continue; }
      const rmin = m >= 0 ? r : Math.sqrt(p2);
      accT.fill(0); accS.fill(0);
      for (let k = 0; k < NZ - 1; k++) {
        const ra = rs[k], rb = rs[k + 1];
        if (rb <= rmin) continue;
        const lo = Math.max(ra, rmin);
        let L;
        if (m >= 0 || lo >= r) L = len(lo, rb, p2);                     // crossed once
        else if (rb <= r) L = 2 * len(lo, rb, p2);                       // below the start: down and back up
        else L = 2 * len(lo, r, p2) + len(r, rb, p2);
        if (L <= 0) continue;
        const o = k * NL;
        for (let i = 0; i < NL; i++) { accT[i] += eT[o + i] * L; accS[i] += eS[o + i] * L; }
      }
      for (let i = 0; i < NL; i++) { odT[base + i] = accT[i]; odS[base + i] = accS[i]; }
    }
  }
  A.odT = odT; A.odS = odS;
}

// Transmittance from height z towards a direction with cosine m, into out[]
function transmit(A, table, z, m, out) {
  const x = ztFrac(A, z);
  const a = Math.min(NZT - 2, Math.floor(x)), fa = x - a;
  const v = Math.sign(m) * Math.sqrt(Math.abs(Math.max(-1, Math.min(1, m))));
  const y = (v + 1) / 2 * (NMT - 1);
  const b = Math.min(NMT - 2, Math.floor(y)), fb = y - b;
  const p00 = (a * NMT + b) * NL, p01 = p00 + NL, p10 = p00 + NMT * NL, p11 = p10 + NL;
  const blocked = table[p00] > 1e8 || table[p01] > 1e8 || table[p10] > 1e8 || table[p11] > 1e8;
  const w00 = (1 - fb) * (1 - fa), w01 = fb * (1 - fa), w10 = (1 - fb) * fa, w11 = fb * fa;
  for (let i = 0; i < NL; i++) {
    if (blocked) {        // next to the planet's shadow: blend transmittances, so the edge is soft
      const t = q => q > 700 ? 0 : Math.exp(-q);
      out[i] = t(table[p00 + i]) * w00 + t(table[p01 + i]) * w01 + t(table[p10 + i]) * w10 + t(table[p11 + i]) * w11;
    } else {
      const od = table[p00 + i] * w00 + table[p01 + i] * w01 + table[p10 + i] * w10 + table[p11 + i] * w11;
      out[i] = od > 700 ? 0 : Math.exp(-od);
    }
  }
  return out;
}

/* ============================================================================
   6. MULTIPLE SCATTERING: TWO-STREAM DIFFUSE LIGHT
   For each solar direction (cosine ms at the column), the atmosphere is cut
   into thin layers. Each layer reflects and transmits diffuse light (exact
   two-stream formulae for a uniform layer) and is lit by the Sun's beam, which
   reaches it through the curved atmosphere. An adding sweep upwards and a
   sweep downwards give the diffuse fluxes up (U) and down (D) at every level,
   per unit solar irradiance. Mean intensity J = (U + D)/(2π).
============================================================================ */
const NMS = 72;
function msOf(j) { return -0.75 + 1.75 * j / (NMS - 1); }

function buildDiffuse(A) {
  // 6a. Layer boundaries: thin in optical depth (≤ 0.3 at 550 nm) and in height
  const zb = [0];
  const i550 = Math.round((550 - 385) / 10);
  const ext550 = z => { const [k, f] = zIndex(A, z); return A.extS[k * NL + i550] * (1 - f) + A.extS[(k + 1) * NL + i550] * f; };
  while (zb[zb.length - 1] < A.top && zb.length < 900) {
    const z = zb[zb.length - 1];
    let dz = Math.min(A.top / 80, A.W.H / 3);
    for (let pass = 0; pass < 3; pass++) {          // look ahead: the densest point in the step sets its size
      let emax = 0;
      for (let q = 0; q <= 8; q++) emax = Math.max(emax, ext550(z + dz * q / 8));
      dz = Math.max(0.01, Math.min(dz, 0.3 / Math.max(emax, 1e-12)));
    }
    zb.push(Math.min(A.top, z + dz));
  }
  const NLay = zb.length - 1;
  // 6b. Each layer's scaled optical depth, albedo and asymmetry (midpoint rule, 3 sub-samples)
  const tau = new Float64Array(NLay * NL), om = new Float64Array(NLay * NL), gg = new Float64Array(NLay * NL);
  const Rl = new Float64Array(NLay * NL), Tl = new Float64Array(NLay * NL);
  for (let l = 0; l < NLay; l++) {
    const dz = zb[l + 1] - zb[l];
    for (let i = 0; i < NL; i++) { let e = 0, s = 0, gs = 0;
      for (let q = 0; q < 3; q++) {
        const [k, f] = zIndex(A, zb[l] + (q + 0.5) / 3 * dz), o0 = k * NL + i, o1 = o0 + NL;
        const ee = A.extS[o0] * (1 - f) + A.extS[o1] * f, ss = A.scaS[o0] * (1 - f) + A.scaS[o1] * f;
        e += ee; s += ss; gs += ss * (A.gS[o0] * (1 - f) + A.gS[o1] * f);
      }
      const t = e / 3 * dz, w = e > 0 ? Math.min(0.999999, s / e) : 0, g = s > 0 ? gs / s : 0;
      tau[l * NL + i] = t; om[l * NL + i] = w; gg[l * NL + i] = g;
      // hemispheric-mean two-stream coefficients
      const g1 = 2 - w * (1 + g), g2 = w * (1 - g), kk = Math.sqrt(Math.max(0, g1 * g1 - g2 * g2));
      let R, T;
      if (kk * t < 1e-4) { R = g2 * t / (1 + g1 * t); T = 1 / (1 + g1 * t); }
      else { const ex = Math.exp(-kk * t), e2 = ex * ex;
             const den = kk * (1 + e2) + g1 * (1 - e2);
             R = g2 * (1 - e2) / den; T = 2 * kk * ex / den; }
      Rl[l * NL + i] = R; Tl[l * NL + i] = T;
    }
  }
  // 6c. Solve for every solar direction; store J and D on the NZT grid
  const J = new Float32Array(NZT * NMS * NL), Dn = new Float32Array(NZT * NMS * NL);
  const Utop = new Float64Array(NMS * NL);                     // diffuse light leaving the top
  const Ra = new Float64Array(NLay + 1), Sa = new Float64Array(NLay + 1);
  const U = new Float64Array(NLay + 1), D = new Float64Array(NLay + 1);
  const Sup = new Float64Array(NLay), Sdn = new Float64Array(NLay);
  const tb = new Float64Array(NL), zmid = new Float64Array(NLay);
  for (let l = 0; l < NLay; l++) zmid[l] = 0.5 * (zb[l] + zb[l + 1]);
  const Ebeam = new Float64Array(NLay * NL);
  for (let j = 0; j < NMS; j++) {
    const ms = msOf(j);
    for (let l = 0; l < NLay; l++) { transmit(A, A.odS, zmid[l], ms, tb); for (let i = 0; i < NL; i++) Ebeam[l * NL + i] = tb[i]; }
    transmit(A, A.odS, 0, ms, tb);
    for (let i = 0; i < NL; i++) {
      // sources from the Sun's beam in each layer, split up/down (Eddington γ3)
      for (let l = 0; l < NLay; l++) {
        const p = l * NL + i, Q = om[p] * tau[p] * Ebeam[p];
        const up = Math.min(1, Math.max(0, (2 - 3 * gg[p] * ms) / 4));
        const a = (1 + Tl[p]) / 2, b = Rl[p] / 2;
        Sup[l] = Q * (up * a + (1 - up) * b);
        Sdn[l] = Q * ((1 - up) * a + up * b);
      }
      // adding sweep from the ground up
      const alb = A.albedo[i];
      Ra[0] = alb; Sa[0] = alb * Math.max(0, ms) * tb[i];
      for (let l = 0; l < NLay; l++) {
        const p = l * NL + i, R = Rl[p], T = Tl[p], den = 1 - R * Ra[l];
        Ra[l + 1] = R + T * T * Ra[l] / den;
        Sa[l + 1] = T * (Ra[l] * (R * Sa[l] + Sdn[l]) / den + Sa[l]) + Sup[l];
      }
      // sweep down from space (no diffuse light coming in from above)
      D[NLay] = 0; U[NLay] = Sa[NLay]; Utop[j * NL + i] = U[NLay];
      for (let l = NLay - 1; l >= 0; l--) {
        const p = l * NL + i, R = Rl[p], T = Tl[p];
        D[l] = (T * D[l + 1] + R * Sa[l] + Sdn[l]) / (1 - R * Ra[l]);
        U[l] = Ra[l] * D[l] + Sa[l];
      }
      // map onto the table heights
      let l = 0;
      for (let a2 = 0; a2 < NZT; a2++) {
        const z = A.zt[a2];
        while (l < NLay - 1 && zb[l + 1] < z) l++;
        const f = Math.min(1, Math.max(0, (z - zb[l]) / (zb[l + 1] - zb[l])));
        const u = U[l] * (1 - f) + U[l + 1] * f, d = D[l] * (1 - f) + D[l + 1] * f;
        J[(a2 * NMS + j) * NL + i] = (u + d) / (2 * Math.PI);
        Dn[(a2 * NMS + j) * NL + i] = d;
      }
    }
  }
  A.J = J; A.Dn = Dn; A.Utop = Utop; A.nLayers = NLay;
}

// Bilinear lookup of a (height, solar cosine) table into out[]
function lookupMS(A, table, z, ms, out) {
  const x = ztFrac(A, z);
  const a = Math.min(NZT - 2, Math.floor(x)), fa = x - a;
  const y = Math.max(0, Math.min(NMS - 1.0001, (ms + 0.75) / 1.75 * (NMS - 1)));
  const b = Math.floor(y), fb = y - b;
  const p00 = (a * NMS + b) * NL, p01 = p00 + NL, p10 = p00 + NMS * NL, p11 = p10 + NL;
  for (let i = 0; i < NL; i++)
    out[i] = (table[p00 + i] * (1 - fb) + table[p01 + i] * fb) * (1 - fa) + (table[p10 + i] * (1 - fb) + table[p11 + i] * fb) * fa;
  return out;
}

/* ============================================================================
   7. THE SKY SEEN FROM WHERE YOU STAND
   Radiance along one line of sight: march out from the eye; at each step add
   (sunlight scattered once, with the phase functions) + (diffuse light
   scattered again), both dimmed by the path back to the eye. A line of sight
   that reaches the ground adds the light the ground reflects.
============================================================================ */
const PR = c => 3 / (16 * Math.PI) * (1 + c * c);                       // Rayleigh phase
const HG = (c, g) => (1 - g * g) / (4 * Math.PI * Math.pow(1 + g * g - 2 * g * c, 1.5));

function makeRayScratch() {
  return { L: new Float64Array(NL), Tacc: new Float64Array(NL), ts: new Float64Array(NL), js: new Float64Array(NL),
           S: new Float64Array(NL), ph: null };
}

// el, dphi: elevation of the line of sight and its azimuth from the Sun (radians)
function radiance(A, sunEl, el, dphi, steps, scr, out) {
  const R = A.R, r0 = R + A.h0, Rt = R + A.top;
  const dx = Math.cos(el) * Math.cos(dphi), dy = Math.cos(el) * Math.sin(dphi), dz = Math.sin(el);
  const sx = Math.cos(sunEl), sz = Math.sin(sunEl);
  const cosTh = dx * sx + dz * sz;
  // phase values for this scattering angle
  const nLb = A.nLobes;
  if (!scr.ph || scr.ph.length !== nLb * NL) scr.ph = new Float64Array(nLb * NL);
  const ph = scr.ph, pr = PR(cosTh);
  for (let li = 0; li < nLb; li++) for (let i = 0; i < NL; i++) ph[li * NL + i] = HG(cosTh, A.lobeList[li].g[i]);
  // where the ray ends: ground or space
  const b = r0 * dz, cg = r0 * r0 - R * R, disc = b * b - cg;
  let tEnd, hitGround = false;
  if (dz < 0 && disc > 0 && -b - Math.sqrt(disc) > 0) { tEnd = -b - Math.sqrt(disc); hitGround = true; }
  else tEnd = -b + Math.sqrt(b * b - r0 * r0 + Rt * Rt);
  const { L, Tacc, ts, js, S } = scr;
  L.fill(0); Tacc.fill(1);
  let tPrev = 0;
  for (let s = 1; s <= steps; s++) {
    const t = tEnd * Math.pow(s / steps, 1.6);
    const tm = 0.5 * (t + tPrev), dt = t - tPrev; tPrev = t;
    const px = tm * dx, py = tm * dy, pz = r0 + tm * dz;
    const rr = Math.sqrt(px * px + py * py + pz * pz), h = rr - R;
    const msl = (px * sx + pz * sz) / rr;                               // Sun's cosine overhead here
    transmit(A, A.odT, h, msl, ts);
    lookupMS(A, A.J, h, msl, js);
    const [k, f] = zIndex(A, h), o0 = k * NL, o1 = o0 + NL;
    let alive = false;
    for (let i = 0; i < NL; i++) {
      const e = A.ext[o0 + i] * (1 - f) + A.ext[o1 + i] * f;
      let ss = (A.scaR[o0 + i] * (1 - f) + A.scaR[o1 + i] * f) * pr;
      for (let li = 0; li < nLb; li++) {
        const q = (li * NZ + k) * NL + i;
        ss += (A.scaLobe[q] * (1 - f) + A.scaLobe[q + NL] * f) * ph[li * NL + i];
      }
      const src = ss * ts[i] + (A.scaS[o0 + i] * (1 - f) + A.scaS[o1 + i] * f) * js[i];
      const ed = e * dt;
      const w = ed > 1e-6 ? (1 - Math.exp(-ed)) / e : dt;
      L[i] += Tacc[i] * src * w;
      Tacc[i] *= Math.exp(-ed);
      if (Tacc[i] > 1e-5) alive = true;
    }
    if (!alive) break;
  }
  if (hitGround) {
    const px = tEnd * dx, py = tEnd * dy, pz = r0 + tEnd * dz, rr = Math.sqrt(px * px + py * py + pz * pz);
    const msg = (px * sx + pz * sz) / rr;
    transmit(A, A.odS, 0, msg, ts);
    lookupMS(A, A.Dn, 0, msg, js);
    for (let i = 0; i < NL; i++) L[i] += Tacc[i] * A.albedo[i] / Math.PI * (Math.max(0, msg) * ts[i] + js[i]);
  }
  for (let i = 0; i < NL; i++) out[i] = L[i] * A.E0[i];              // W m⁻² sr⁻¹ nm⁻¹
  return out;
}

// 7a. The whole sky as a table over (elevation, azimuth from the Sun)
function skyTable(A, sunElDeg, q) {
  const Ne = q.ne, Np = q.np, steps = q.steps, elMin = q.elMin ?? -30;
  const XYZ = new Float32Array(Ne * Np * 3);
  const scr = makeRayScratch(), spec = new Float64Array(NL);
  const uMin = -Math.sqrt(-elMin / 90), sunEl = sunElDeg * Math.PI / 180;
  for (let a = 0; a < Ne; a++) {
    const u = uMin + (1 - uMin) * a / (Ne - 1);
    const el = Math.sign(u) * u * u * Math.PI / 2;
    for (let b = 0; b < Np; b++) {
      const w = b / (Np - 1), dphi = w * w * Math.PI;
      radiance(A, sunEl, el, dphi, steps, scr, spec);
      const c = toXYZ(spec), p = (a * Np + b) * 3;
      XYZ[p] = c[0]; XYZ[p + 1] = c[1]; XYZ[p + 2] = c[2];
    }
  }
  return { XYZ, Ne, Np, uMin };
}

// 7b. The Sun's own light: direct beam through the atmosphere to your eye
function sunInfo(A, sunElDeg) {
  const ms = Math.sin(sunElDeg * Math.PI / 180);
  const T = transmit(A, A.odT, A.h0, ms, new Float64Array(NL));
  const Ts = transmit(A, A.odS, A.h0, ms, new Float64Array(NL));
  const D = lookupMS(A, A.Dn, A.h0, ms, new Float64Array(NL));
  const top = new Float64Array(NL), disc = new Float64Array(NL), ground = new Float64Array(NL);
  for (let i = 0; i < NL; i++) {
    top[i] = SUN_L[i]; disc[i] = SUN_L[i] * T[i];
    ground[i] = A.E0[i] * (Math.max(0, ms) * Ts[i] + D[i]);           // irradiance on level ground
  }
  const Yt = toXYZ(top)[1], Yd = toXYZ(disc)[1];
  return { T, discXYZ: toXYZ(disc), lumTrans: Yd / Yt, illuminance: toXYZ(ground)[1],
           topIlluminance: toXYZ(Float64Array.from(A.E0, (e) => e * Math.max(0, ms)))[1],
           radiusDeg: A.sunRadius * 180 / Math.PI };
}

/* ============================================================================
   8. SPECTRA TO SCREEN COLOUR
   XYZ with Y in cd m⁻². Eyes adapted to sunlight in space: the white balance
   makes the Sun's own spectrum neutral.
============================================================================ */
// 7c. Check: the world's colour seen from space with the Sun behind you
//     (reflectance = diffuse light leaving the top ÷ sunlight arriving, Sun overhead)
function colourFromSpace(A) {
  const j = NMS - 1, refl = new Float64Array(NL), spec = new Float64Array(NL);
  for (let i = 0; i < NL; i++) { refl[i] = A.Utop[j * NL + i]; spec[i] = refl[i] * SUN_L[i]; }
  return { refl, xyz: toXYZ(spec) };
}

function toXYZ(spec) {
  let X = 0, Y = 0, Z = 0;
  for (let i = 0; i < NL; i++) { X += spec[i] * XBAR[i]; Y += spec[i] * YBAR[i]; Z += spec[i] * ZBAR[i]; }
  return [X * DLAM * KM, Y * DLAM * KM, Z * DLAM * KM];
}
function xyzToLinRGB(X, Y, Z) {
  return [ 3.2406 * X - 1.5372 * Y - 0.4986 * Z,
          -0.9689 * X + 1.8758 * Y + 0.0415 * Z,
           0.0557 * X - 0.2040 * Y + 1.0570 * Z];
}
const SUN_WB = (() => { const c = toXYZ(SUN_L), r = xyzToLinRGB(c[0], c[1], c[2]);
                        return [r[1] / r[0], 1, r[1] / r[2]]; })();
function wavelengthRGB(l) {           // display colour of a single wavelength (for graphs)
  const i = Math.max(0, Math.min(NL - 1, Math.round((l - 385) / 10)));
  let [r, g, b] = xyzToLinRGB(XBAR[i], YBAR[i], ZBAR[i]);
  const m = Math.min(r, g, b); if (m < 0) { r -= m; g -= m; b -= m; }
  const M = Math.max(r, g, b) || 1;
  return [r / M, g / M, b / M].map(v => Math.round(255 * Math.pow(v, 1 / 2.2)));
}

/* ============================================================================
   9. EXPORT
============================================================================ */
const SkyEngine = { NL, LAM, WORLDS, buildAtmosphere, skyTable, sunInfo, radiance, makeRayScratch,
                    toXYZ, xyzToLinRGB, colourFromSpace, SUN_WB, SUN_L, wavelengthRGB, transmit };
if (typeof module !== "undefined" && module.exports) module.exports = SkyEngine;
else root.SkyEngine = SkyEngine;
})(typeof window !== "undefined" ? window : this);
