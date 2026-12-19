// Prototype: star – binary scattering experiments (full 3-body, G = 1, binary mass 1, separation 1)
function makeRng(s){ return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const rand = makeRng(12345);
function gauss(){ let u = 0, v = 0; while (u === 0) u = rand(); v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function encounter(m3, sig, opts = {}){
  const m1 = 0.5, m2 = 0.5, M = m1 + m2 + m3;
  // binary in xy plane, circular, random phase; L_b along +z
  const ph = 2 * Math.PI * rand(), vb = Math.sqrt((m1 + m2) / 1);
  let p = [[-m2 / (m1 + m2) * Math.cos(ph), -m2 / (m1 + m2) * Math.sin(ph), 0], [m1 / (m1 + m2) * Math.cos(ph), m1 / (m1 + m2) * Math.sin(ph), 0], [0, 0, 0]];
  let v = [[m2 / (m1 + m2) * vb * Math.sin(ph), -m2 / (m1 + m2) * vb * Math.cos(ph), 0], [-m1 / (m1 + m2) * vb * Math.sin(ph), m1 / (m1 + m2) * vb * Math.cos(ph), 0], [0, 0, 0]];
  // incoming star: velocity at infinity from Maxwellian (sigma per component)
  const vinf = [sig * gauss(), sig * gauss(), sig * gauss()], s = Math.hypot(...vinf), u = vinf.map(c => c / s);
  // impact parameter up to bmax with focusing, pericentre up to rpmax
  const rpmax = opts.rpmax || 4, bmax = rpmax * Math.sqrt(1 + 2 * (1 + m3) / (rpmax * s * s)), b = bmax * Math.sqrt(rand());
  // perpendicular unit vectors
  let e1 = Math.abs(u[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]; const d = e1[0] * u[0] + e1[1] * u[1] + e1[2] * u[2];
  e1 = e1.map((c, i) => c - d * u[i]); const n1 = Math.hypot(...e1); e1 = e1.map(c => c / n1);
  const e2 = [u[1] * e1[2] - u[2] * e1[1], u[2] * e1[0] - u[0] * e1[2], u[0] * e1[1] - u[1] * e1[0]];
  const ang = 2 * Math.PI * rand(), D = opts.D || 200;
  const off = e1.map((c, i) => b * (Math.cos(ang) * c + Math.sin(ang) * e2[i]));
  // start at distance ~D along -u; speed from energy conservation (Kepler about binary mass)
  const r0 = off.map((c, i) => c - D * u[i]), R0 = Math.hypot(...r0);
  // keep angular momentum b*s: approximate by aiming with same direction (fine for D >> b)
  { // approach phase: star in the point-mass field of the binary (relative coordinates)
    let q = r0.slice(), w = u.map(c => c * Math.sqrt(s * s + 2 * M / R0)); const MU = M;
    const ac = q => { const r = Math.hypot(...q); return q.map(c => -MU * c / (r * r * r)); };
    let A = ac(q);
    while (Math.hypot(...q) > 12){ const r = Math.hypot(...q), dt = 0.005 * Math.sqrt(r * r * r / MU);
      for (let k = 0; k < 3; k++){ w[k] += 0.5 * dt * A[k]; q[k] += dt * w[k]; } A = ac(q); for (let k = 0; k < 3; k++) w[k] += 0.5 * dt * A[k]; }
    p[2] = q; v[2] = w; }
  // recentre COM
  const mm = [m1, m2, m3];
  for (let k = 0; k < 3; k++){ let cp = 0, cv = 0; for (let i = 0; i < 3; i++){ cp += mm[i] * p[i][k]; cv += mm[i] * v[i][k]; } for (let i = 0; i < 3; i++){ p[i][k] -= cp / M; v[i][k] -= cv / M; } }
  const L0 = cross(p[2], v[2]);
  // integrate: KDK leapfrog, adaptive dt
  const acc = q => { const a = [[0,0,0],[0,0,0],[0,0,0]]; let dtm = 1e9;
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++){ const dx = q[j][0]-q[i][0], dy = q[j][1]-q[i][1], dz = q[j][2]-q[i][2], r2 = dx*dx+dy*dy+dz*dz, r = Math.sqrt(r2), r3 = r2 * r;
      for (let k = 0; k < 3; k++){ const dk = [dx,dy,dz][k]; a[i][k] += mm[j] * dk / r3; a[j][k] -= mm[i] * dk / r3; }
      dtm = Math.min(dtm, Math.sqrt(r3 / (mm[i] + mm[j]))); }
    return [a, dtm]; };
  const E = () => { let K = 0, U = 0; for (let i = 0; i < 3; i++){ K += 0.5 * mm[i] * (v[i][0]**2 + v[i][1]**2 + v[i][2]**2); for (let j = i + 1; j < 3; j++) U -= mm[i] * mm[j] / Math.hypot(p[i][0]-p[j][0], p[i][1]-p[j][1], p[i][2]-p[j][2]); } return K + U; };
  const E0 = E(); let [a, dtm] = acc(p), t = 0, steps = 0; const eta = opts.eta || 0.01, tmax = opts.tmax || 3000;
  const path = opts.path ? [] : null;
  while (t < tmax){
    const dt = eta * dtm;
    for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) v[i][k] += 0.5 * dt * a[i][k];
    for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) p[i][k] += dt * v[i][k];
    [a, dtm] = acc(p);
    for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) v[i][k] += 0.5 * dt * a[i][k];
    t += dt; steps++;
    { const rc = opts.rcoll || 0; if (rc > 0) for (let i = 0; i < 2; i++){ if (Math.hypot(p[i][0]-p[2][0], p[i][1]-p[2][1], p[i][2]-p[2][2]) < rc) return { kind: "collision", steps }; } }
    if (path && steps % 4 === 0) path.push(p.map(q => [q[0], q[1]]));
    // stop when one body is far and unbound from the other two
    if (steps % 20 === 0){ const done = escaper(); if (done) return finish(done); }
  }
  return { kind: "trapped", steps };
  function escaper(){
    for (let i = 0; i < 3; i++){ const j = (i + 1) % 3, k = (i + 2) % 3, mjk = mm[j] + mm[k];
      const cp = [0,1,2].map(c => (mm[j] * p[j][c] + mm[k] * p[k][c]) / mjk), cv = [0,1,2].map(c => (mm[j] * v[j][c] + mm[k] * v[k][c]) / mjk);
      const r = [0,1,2].map(c => p[i][c] - cp[c]), w = [0,1,2].map(c => v[i][c] - cv[c]), R = Math.hypot(...r), W2 = w[0]**2 + w[1]**2 + w[2]**2;
      if (R > 12 && r[0]*w[0] + r[1]*w[1] + r[2]*w[2] > 0){ const mu = mm[i] * mjk / (mm[i] + mjk), eps = 0.5 * W2 - (mm[i] + mjk) / R;
        if (eps > 0) return { i, r, w, R, eps, mjk }; } }
    return null; }
  function finish(o){
    // speed at infinity of the escaper relative to the remaining pair, then velocity of escaper in COM frame at infinity
    const vrel = Math.sqrt(2 * o.eps), frac = mm[0] + mm[1] + mm[2];
    const vstar = vrel * o.mjk / frac;   // escaper speed in the COM frame
    const L = cross(o.r, o.w), Lz = L[2] / Math.hypot(...L);
    return { kind: o.i === 2 ? "flyby" : "exchange", esc: o.i, vinf: s, vout: o.i === 2 ? vstar : null, vrel, cosIn: L0[2] / Math.hypot(...L0), cosOut: Lz, dE: Math.abs(E() / E0 - 1), steps, path };
  }
}
function cross(a, b){ return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]; }
module.exports = { encounter };
