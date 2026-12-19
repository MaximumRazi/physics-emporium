const { encounter } = require("./page4_scatter_proto.js");
for (const [name, m3, rc] of [["IMBH binary 2x500, star 0.5", 5e-4, 0.001], ["stellar binary 2x1, star 0.5", 0.25, 0.05]]){
  const sig = 10 / 133; let bad = 0, n = 0, fly = 0, exch = 0, trap = 0, al = 0, alIn = 0, alStrong = 0, nStrong = 0, sup = 0, supIn = 0, ej = 0, dEmax = 0, steps = 0;
  const t0 = Date.now(); const N = 2000;
  for (let k = 0; k < N; k++){ const r = encounter(m3, sig, { rcoll: rc }); n++; steps += r.steps;
    if (r.kind === "trapped" || r.kind === "collision"){ trap++; continue; } if (r.kind === "exchange"){ exch++; continue; }
    fly++; dEmax = Math.max(dEmax, r.dE); if (r.dE > 1e-3) bad++;
    if (r.cosOut > 0) al++; if (r.cosIn > 0) alIn++;
    const ch = Math.abs(r.vout / r.vinf - 1); if (ch > 0.1){ nStrong++; if (r.cosOut > 0) alStrong++; }
    if (r.vout > 3 * sig && r.vout < 4 * sig) sup++; if (r.vinf > 3 * sig && r.vinf < 4 * sig) supIn++; if (r.vout > 4 * sig) ej++;
  }
  console.log(name, `ms/enc ${((Date.now()-t0)/N).toFixed(2)} steps/enc ${(steps/N).toFixed(0)} | flyby ${fly} exch ${exch} trapped ${trap} | aligned in ${(alIn/fly*100).toFixed(1)}% out ${(al/fly*100).toFixed(1)}% | strong ${nStrong}: aligned ${(alStrong/nStrong*100).toFixed(1)}% | 3-4 sigma: in ${supIn} out ${sup}; >4 sigma ${ej} | max dE ${dEmax.toExponential(1)} bad ${bad}`);
}
