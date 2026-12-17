// =========================================================
// physics.js
// Pure physics and unit conversions for the Rutherford lab.
// No DOM, no canvas.
// =========================================================

export const CONST = Object.freeze({
  k: 8.9875517923e9,          // Coulomb constant (N m^2 C^-2)
  e: 1.602176634e-19,         // elementary charge (C)
  MeV_to_J: 1.602176634e-13,  // 1 MeV in Joules
  fm_to_m: 1e-15,             // 1 fm in metres
  Z1: 2,                      // alpha charge number
  mAlpha: 6.644657e-27        // alpha mass (kg), approx
});

export function rad(deg){ return deg * Math.PI / 180; }
export function deg(rad){ return rad * 180 / Math.PI; }

export function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
export function lerp(a, b, t){ return a + (b - a) * t; }
export function smoothstep(t){
  const u = clamp(t, 0, 1);
  return u * u * (3 - 2 * u);
}

// Mr Hassan's Rutherford angle formula
// theta(b) = 2 arctan(A/b), where A = k Z1 Z2 e^2 / (2E)
export function thetaFromB(b_m, Z2, E_J){
  if(b_m <= 1e-35) return 180;
  const A = (CONST.k * (CONST.Z1 * Z2) * CONST.e * CONST.e) / (2 * E_J);
  const theta = 2 * Math.atan(A / b_m);
  return deg(theta);
}

// Closest approach for general impact parameter b
export function rMinFromB(b_m, Z2, E_J){
  const Q = (CONST.Z1 * Z2) * CONST.e * CONST.e;
  const b = CONST.k * Q;

  if(b_m <= 1e-35){
    return (CONST.k * Q) / E_J; // head-on
  }

  const v = Math.sqrt(2 * E_J / CONST.mAlpha);
  const L = CONST.mAlpha * v * b_m;
  const a = (L * L) / (2 * CONST.mAlpha);

  const disc = b * b + 4 * a * E_J;
  const u = (-b + Math.sqrt(disc)) / (2 * a); // u = 1/r
  return 1 / u;
}
