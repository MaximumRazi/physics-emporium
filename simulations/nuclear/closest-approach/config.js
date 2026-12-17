// =========================================================
// config.js
// Central configuration and "visual constants".
// =========================================================

export const VISUAL = Object.freeze({
  SPAWN_X_RATIO: -0.92,
  VIEW_SCALE: 0.44,
  PARTICLE_RADIUS: 4.7,
  HIGHLIGHT_RADIUS: 7.3,
  NUCLEUS_CORE_RADIUS: 12,
  NUCLEUS_GLOW_RADIUS: 32,
  MAX_PARTICLES_ONSCREEN: 2000,
  OFFSCREEN_PAD_PX: 35,
  MAX_SPAWN_PER_FRAME: 250
});

export const DEFAULT_CONFIG = Object.freeze({
  nucleus: { Z: 79, R_fm: 12 },
  beam: { energy_MeV: 1.8, bmax_fm: 2400, rate: 320 },
  sampling: { mode: "area", boost: false, boostStr: 5.0 },
  histogram: { bins: 36, showTheory: true },
  visual: { trail: 0.80, highlightEnter: true }
});
