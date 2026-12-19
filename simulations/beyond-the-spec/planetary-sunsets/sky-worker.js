/* Planetary Sunsets: background worker.
   Builds each atmosphere once (per world and haze setting), then computes the
   sky table for each Sun height asked for, so the page stays responsive. */
importScripts("sky-engine.js");
const E = self.SkyEngine;
let cacheKey = "", atm = null;

self.onmessage = (ev) => {
  const m = ev.data;
  const key = m.world + "|" + m.haze.toFixed(4);
  if (key !== cacheKey) { atm = E.buildAtmosphere(m.world, m.haze); cacheKey = key; }
  self.postMessage(compute(E, atm, m), [/* transferred below */]);
};

function compute(E, A, m) {
  const q = m.q === "hi" ? { ne: 120, np: 80, steps: 44 } : { ne: 52, np: 34, steps: 22 };
  const tab = E.skyTable(A, m.el, q);
  const sun = E.sunInfo(A, m.el);
  const zen = E.radiance(A, m.el * Math.PI / 180, Math.PI / 2 - 1e-4, 0, 60, E.makeRayScratch(), new Float64Array(E.NL));
  return { id: m.id, world: m.world, haze: m.haze, el: m.el, q: m.q, tab, sun, zen: Array.from(zen),
           T: Array.from(sun.T), info: summary(A) };
}

function summary(A) {
  return { tauR550: A.tauR[16], top: A.top, nAbove: A.Nabove, ch4Above: A.ch4Above || 0,
           aerTau550: A.aers.map(a => a.tau[16]), sunRadiusDeg: A.sunRadius * 180 / Math.PI };
}
