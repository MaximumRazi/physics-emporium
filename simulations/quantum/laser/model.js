/* ============================================================================
   How a laser works: the physics model (no drawing here, so it can be tested)

   Every neon atom and every photon along the tube is followed one at a time.
   ATOMS     state 0 ground, 1 upper laser level (20.66 eV), 2 lower (18.70 eV)
     0 -> 1  helium passes on its energy, at a rate W set by the discharge
     1 -> 2  spontaneous emission (rate A, any direction) or stimulated emission
     2 -> 1  absorption of a photon travelling along the tube
     2 -> 0  quick loss of energy, no red light (mean time TL)
   PHOTONS   those along the tube cross atoms one by one. At each atom they are
             near enough to, with probability PHIT: upper -> a second photon in
             step with the light already there; lower -> the photon is absorbed.
   MIRRORS   left reflects everything, right reflects a fraction R; a further
             fraction LOSS is lost at each mirror.
   Nothing tells the model when to lase: the threshold comes out of the counting.
   ========================================================================== */
const LaserModel = (() => {
  const N = 220, V = 1.6, WMAX = 0.32, A = 0.6, AXIS = 0.04, PHIT = 0.075, BAND = 0.18, LOSS = 0.04, MAXPH = 1500, BINS = 60;
  const GAIN = N * BAND * PHIT;               // gain per pass when every atom is in the upper level
  const S = { t: 0, W: 0.6, R: 0.8, blocked: false, atoms: [], on: [], off: [], out: [], n: [N, 0, 0],
              ev: { stim: 0, spon: 0, abs: 0, pump: 0 }, rate: { out: 0, stim: 0, spon: 0, abs: 0, pump: 0 }, flash: [], mean: 0 };
  const tl = () => S.blocked ? 25 : 0.2;
  function reset() { S.atoms = []; for (let i = 0; i < N; i++) S.atoms.push({ x: 0.02 + 0.96 * Math.random(), y: 2 * Math.random() - 1, s: 0, a: Math.random() * 6.28 }); S.on = []; S.off = []; S.out = []; S.t = 0; S.mean = 0; for (const k in S.rate) S.rate[k] = 0; S.flash = []; }
  const clampY = y => Math.max(-1 + BAND, Math.min(1 - BAND, y));
  function fieldPhase() { let c = 0, s = 0; for (const p of S.on) { c += Math.cos(p.f); s += Math.sin(p.f); } return { f: Math.atan2(s, c), coh: S.on.length ? Math.hypot(c, s) / S.on.length : 0 }; }
  function step(dt) {
    S.t += dt;
    const ev = { out: 0, stim: 0, spon: 0, abs: 0, pump: 0 }, W = S.W * WMAX, kl = 1 / tl();
    const bins = Array.from({ length: BINS }, () => []);
    for (const a of S.atoms) {
      if (a.s === 0) { if (Math.random() < 1 - Math.exp(-W * dt)) { a.s = 1; ev.pump++; } }
      else if (a.s === 2) { if (Math.random() < 1 - Math.exp(-kl * dt)) a.s = 0; }
      else if (Math.random() < 1 - Math.exp(-A * dt)) {
        a.s = 2; ev.spon++;
        if (Math.random() < AXIS) { if (S.on.length < MAXPH) S.on.push({ x: a.x, y: clampY(a.y), d: Math.random() < 0.5 ? -1 : 1, f: Math.random() * 6.283 }); }
        else { const th = (0.12 + 0.76 * Math.random()) * Math.PI * (Math.random() < 0.5 ? 1 : -1); S.off.push({ x: a.x, y: a.y, th, r: 0, f: Math.random() * 6.283 }); }
      }
      bins[Math.min(BINS - 1, Math.floor(a.x * BINS))].push(a);
    }
    const fp = fieldPhase().f, keep = [], born = [];
    for (const p of S.on) {
      const x0 = p.x, x1 = p.x + p.d * V * dt; let alive = true;
      const lo = Math.min(x0, x1), hi = Math.max(x0, x1);
      for (let b = Math.max(0, Math.floor(lo * BINS)); b <= Math.min(BINS - 1, Math.floor(hi * BINS)) && alive; b++) for (const a of bins[b]) {
        if (a.s === 0 || a.x <= lo || a.x > hi || Math.abs(a.y - p.y) > BAND || Math.random() > PHIT) continue;
        if (a.s === 1) { a.s = 2; ev.stim++; S.flash.push({ x: a.x, y: a.y, t: S.t }); if (S.on.length + born.length < MAXPH) born.push({ x: Math.max(0, Math.min(1, x1 + 0.12 * (Math.random() - 0.5))), y: clampY(a.y), d: p.d, f: fp }); }
        else { a.s = 1; ev.abs++; alive = false; break; }
      }
      if (!alive) continue;
      p.x = x1;
      if (p.x >= 1) { if (Math.random() < LOSS) continue; if (Math.random() < S.R) { p.x = 2 - p.x; p.d = -1; } else { ev.out++; S.out.push({ x: p.x, y: p.y, f: p.f }); continue; } }
      else if (p.x <= 0) { if (Math.random() < LOSS) continue; p.x = -p.x; p.d = 1; }
      keep.push(p);
    }
    S.on = keep.concat(born);
    for (const p of S.out) p.x += V * dt; S.out = S.out.filter(p => p.x < 1.6);
    for (const p of S.off) p.r += V * dt; S.off = S.off.filter(p => p.r < 0.6);
    S.flash = S.flash.filter(f => S.t - f.t < 0.25);
    S.n = [0, 0, 0]; for (const a of S.atoms) S.n[a.s]++;
    const k = 1 - Math.exp(-dt / 2.5); for (const q in S.rate) S.rate[q] += k * (ev[q] / dt - S.rate[q]); S.mean += k * (S.on.length - S.mean);
  }
  /* Steady state from the rate equations, for the graph.
     D = (upper - lower)/N needed for each round trip to break even */
  const lossRT = R => -Math.log(R) - 2 * Math.log(1 - LOSS);
  const Dth = R => R <= 0 ? Infinity : lossRT(R) / (2 * GAIN);
  function theory(w, R) {
    const W = w * WMAX, T = tl(), D = Dth(R), l = T * W * (1 - D) / (1 + 2 * T * W), u = D + l;
    const S0 = N * (W * (1 - u - l) - A * u);          // stimulated emissions a second, less absorptions
    return S0 > 0 ? S0 * (-Math.log(R)) / lossRT(R) : 0;
  }
  function threshold(R) { if (!isFinite(Dth(R))) return null; for (let w = 0; w <= 1.0001; w += 0.002) { const W = w * WMAX, T = tl(), D = Dth(R), l = T * W * (1 - D) / (1 + 2 * T * W), u = D + l; if (W * (1 - u - l) - A * u > 0) return w; } return null; }
  /* What one round trip does to the light. With few photons it comes from the numbers of
     atoms; with many, from the photons actually gained, because the light uses up the
     excited atoms where it is brightest. */
  const gainRT = () => { const mirrors = S.R * (1 - LOSS) ** 2, few = Math.exp(2 * GAIN * (S.n[1] - S.n[2]) / N);
    const f = Math.max(0, Math.min(1, (S.mean - 15) / 25)), many = Math.exp((S.rate.stim - S.rate.abs) / Math.max(1, S.mean) * 2 / V); return mirrors * (few * (1 - f) + many * f); };
  return { S, N, V, step, reset, theory, threshold, gainRT, fieldPhase, Dth };
})();
if (typeof module !== "undefined") module.exports = LaserModel;
