// =========================================================
// rendering.js
// Canvas renderer for the simulation and histogram.
// No spawning logic, no DOM event wiring.
// =========================================================

import { clamp, lerp, rad } from "./physics.js";
import { VISUAL } from "./config.js";
import { CONST } from "./physics.js";

export function roundRectPath(ctx, x, y, w, h, r){
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export class CanvasRenderer {
  constructor(cvSim, cvHist){
    this.cvSim = cvSim;
    this.cvHist = cvHist;
    this.ctxSim = cvSim.getContext("2d");
    this.ctxHist = cvHist.getContext("2d");

    // One-frame hard-clear flags (used to make Reset truly wipe)
    this.forceClearSimNext = true;
    this.forceClearHistNext = true;

    this.resizeAll();
    window.addEventListener("resize", () => this.resizeAll());
  }

  // -------------------------------
  // Resizing (HiDPI safe)
  // -------------------------------
  resizeCanvas(cv, ctx){
    const r = cv.getBoundingClientRect();
    cv.width = Math.max(1, Math.floor(r.width * devicePixelRatio));
    cv.height = Math.max(1, Math.floor(r.height * devicePixelRatio));
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  }

  resizeAll(){
    this.resizeCanvas(this.cvSim, this.ctxSim);
    this.resizeCanvas(this.cvHist, this.ctxHist);

    // After resize, force a full repaint
    this.forceClearSimNext = true;
    this.forceClearHistNext = true;
  }

  // -------------------------------
  // Clears
  // -------------------------------
  requestHardClear(){
    this.forceClearSimNext = true;
    this.forceClearHistNext = true;
  }

  hardClear(){
    const wS = this.cvSim.width / devicePixelRatio;
    const hS = this.cvSim.height / devicePixelRatio;
    const wH = this.cvHist.width / devicePixelRatio;
    const hH = this.cvHist.height / devicePixelRatio;

    this.ctxSim.clearRect(0, 0, wS, hS);
    this.ctxHist.clearRect(0, 0, wH, hH);

    this.forceClearSimNext = true;
    this.forceClearHistNext = true;
  }

  // -------------------------------
  // Coords
  // -------------------------------
  worldToScreenSim(view, x_fm, y_fm){
    const w = this.cvSim.width / devicePixelRatio;
    const h = this.cvSim.height / devicePixelRatio;
    const cx = w / 2;
    const cy = h / 2;
    const scale = Math.min(w, h) * VISUAL.VIEW_SCALE / view.VIEW_RADIUS_FM;
    return { x: cx + x_fm * scale, y: cy + y_fm * scale, scale, w, h, cx, cy };
  }

  // -------------------------------
  // Colours
  // -------------------------------
  colourForTheta(theta_deg, alpha = 0.95){
    const t = clamp(theta_deg / 180, 0, 1);

    let hue;
    if(t < 0.7) hue = lerp(55, 0, t / 0.7);
    else hue = lerp(0, 320, (t - 0.7) / 0.3);

    const sat = lerp(75, 95, t);
    const light = lerp(60, 58, t);
    return `hsla(${hue.toFixed(1)}, ${sat.toFixed(1)}%, ${light.toFixed(1)}%, ${alpha})`;
  }

  colourForEnter(alpha = 0.95){
    return `rgba(0, 220, 255, ${alpha})`;
  }

  // -------------------------------
  // Simulation canvas
  // -------------------------------
  drawSim(sim){
    const w = this.cvSim.width / devicePixelRatio;
    const h = this.cvSim.height / devicePixelRatio;

    const ctx = this.ctxSim;
    const cfg = sim.config;
    const view = sim.view;

    // Fade background for trails, but allow a one-frame hard clear (Reset)
    const trailStrength = clamp(cfg.visual.trail, 0, 1);

    const alpha = this.forceClearSimNext ? 1.0 : (1.0 - trailStrength);
    this.forceClearSimNext = false;

    ctx.fillStyle = `rgba(7,13,26,${alpha})`;
    ctx.fillRect(0, 0, w, h);

    const c = this.worldToScreenSim(view, 0, 0);

    // Beam axis
    ctx.strokeStyle = "rgba(255,255,255,0.10)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(c.x - c.scale * view.VIEW_RADIUS_FM, c.y);
    ctx.lineTo(c.x + c.scale * view.VIEW_RADIUS_FM, c.y);
    ctx.stroke();

    // Nucleus marker (not to scale)
    ctx.beginPath();
    ctx.fillStyle = "rgba(59,130,246,0.85)";
    ctx.arc(c.x, c.y, VISUAL.NUCLEUS_CORE_RADIUS, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.fillStyle = "rgba(59,130,246,0.18)";
    ctx.arc(c.x, c.y, VISUAL.NUCLEUS_GLOW_RADIUS, 0, Math.PI * 2);
    ctx.fill();

    // Head-on closest approach ring
    const E_J = cfg.beam.energy_MeV * CONST.MeV_to_J;
    const r0_m = (CONST.k * (CONST.Z1 * cfg.nucleus.Z) * CONST.e * CONST.e) / E_J;
    const r0_fm = r0_m / CONST.fm_to_m;

    const ring0 = this.worldToScreenSim(view, r0_fm, 0);
    const r0_px = Math.abs(ring0.x - c.x);

    ctx.beginPath();
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = "rgba(34,197,94,0.55)";
    ctx.lineWidth = 2;
    ctx.arc(c.x, c.y, r0_px, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Assumed nucleus radius ring R
    const ringR = this.worldToScreenSim(view, cfg.nucleus.R_fm, 0);
    const R_px = Math.abs(ringR.x - c.x);

    ctx.beginPath();
    ctx.strokeStyle = "rgba(255,255,255,0.25)";
    ctx.lineWidth = 2;
    ctx.arc(c.x, c.y, R_px, 0, Math.PI * 2);
    ctx.stroke();

    // Particles
    for(const p of sim.particles){
      const s = this.worldToScreenSim(view, p.x_fm, p.y_fm);

      const useCyan = (p.entered && cfg.visual.highlightEnter);
      ctx.fillStyle = useCyan ? this.colourForEnter(0.95) : p.col;

      ctx.beginPath();
      ctx.arc(s.x, s.y, VISUAL.PARTICLE_RADIUS, 0, Math.PI * 2);
      ctx.fill();

      if(p.theta_deg >= 10){
        ctx.beginPath();
        ctx.strokeStyle = useCyan ? "rgba(0,220,255,0.55)" : "rgba(255,255,255,0.50)";
        ctx.lineWidth = 1.0;
        ctx.arc(s.x, s.y, VISUAL.HIGHLIGHT_RADIUS, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Legend
    const lx = 14;
    const ly = h - 74;
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 1;

    roundRectPath(ctx, lx, ly, 260, 58, 12);
    ctx.fill();
    ctx.stroke();

    ctx.font = "12px system-ui";
    ctx.fillStyle = "rgba(235,244,255,0.92)";
    ctx.fillText("Colour shows scattering angle theta", lx + 10, ly + 18);

    for(let i = 0; i < 6; i++){
      const t = i / 5;
      const th = 180 * t;
      ctx.fillStyle = this.colourForTheta(th, 0.95);
      ctx.fillRect(lx + 10 + i * 34, ly + 26, 28, 10);
    }

    ctx.fillStyle = "rgba(159,176,208,0.9)";
    ctx.font = "10px ui-monospace";
    ctx.fillText("0 deg", lx + 10, ly + 48);
    ctx.fillText("180 deg", lx + 10 + 5 * 34, ly + 48);

    ctx.fillStyle = "rgba(0,220,255,0.95)";
    ctx.fillRect(lx + 160, ly + 42, 12, 8);
    ctx.fillStyle = "rgba(159,176,208,0.9)";
    ctx.font = "10px system-ui";
    ctx.fillText("entered R", lx + 178, ly + 49);

    // Ring labels
    ctx.fillStyle = "rgba(34,197,94,0.85)";
    ctx.font = "11px ui-monospace";
    ctx.fillText("r_min(b=0)", c.x + r0_px + 6, c.y - 6);

    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.fillText("R", c.x + R_px + 6, c.y + 12);
  }

  // -------------------------------
  // Histogram canvas
  // -------------------------------
  drawHistogram(sim){
    const w = this.cvHist.width / devicePixelRatio;
    const h = this.cvHist.height / devicePixelRatio;
    const ctx = this.ctxHist;

    // Histogram is redrawn fully each frame, but we keep a hard clear option.
    if(this.forceClearHistNext){
      ctx.clearRect(0, 0, w, h);
      this.forceClearHistNext = false;
    }

    ctx.fillStyle = "rgba(7,13,26,1)";
    ctx.fillRect(0, 0, w, h);

    const padL = 60, padR = 14, padT = 18, padB = 30;
    const midGap = 18;
    const panelH = (h - padT - padB - midGap) / 2;

    const topY1 = padT;
    const topY0 = padT + panelH;
    const botY1 = padT + panelH + midGap;
    const botY0 = botY1 + panelH;

    const x0 = padL;
    const x1 = w - padR;

    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.font = "13px system-ui";
    ctx.fillText("Intensity vs Scattering Angle", padL, 16);

    ctx.fillStyle = "rgba(159,176,208,0.8)";
    ctx.font = "11px system-ui";
    ctx.fillText("Linear", padL, topY1 + 12);
    ctx.fillText("Log10(count+1)", padL, botY1 + 12);

    const bins = sim.hist.bins;
    const histArr = sim.hist.data;
    const maxCount = Math.max(1e-12, sim.hist.max());
    const bw = (x1 - x0) / bins;

    // 0 deg axis line
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x0, topY1);
    ctx.lineTo(x0, botY0);
    ctx.stroke();

    // Grid + y labels (top)
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    for(let g = 0; g <= 4; g++){
      const yy = lerp(topY0, topY1, g / 4);
      ctx.beginPath();
      ctx.moveTo(x0, yy);
      ctx.lineTo(x1, yy);
      ctx.stroke();

      const val = (maxCount * (g / 4));
      ctx.fillStyle = "rgba(159,176,208,0.95)";
      ctx.font = "11px ui-monospace";
      ctx.fillText(val.toFixed(0), 10, yy + 4);
    }

    // Bars (top)
    for(let i = 0; i < bins; i++){
      const cVal = histArr[i];
      const barH = (cVal / maxCount) * (topY0 - topY1);
      const x = x0 + i * bw;
      const y = topY0 - barH;

      const thetaDeg = (i + 0.5) * (180 / bins);
      ctx.fillStyle = this.colourForTheta(thetaDeg, 0.55);
      ctx.fillRect(x, y, bw, barH);
    }

    // Theory overlay (shape only)
    if(sim.config.histogram.showTheory){
      const theoryVals = new Array(bins);
      let tMax = 0;

      for(let i = 0; i < bins; i++){
        const thetaDeg = (i + 0.5) * (180 / bins);
        const th = rad(thetaDeg);
        const s = Math.sin(th / 2);
        const val = 1 / Math.pow(Math.max(s, 0.02), 4);
        theoryVals[i] = val;
        if(val > tMax) tMax = val;
      }

      const scale = maxCount / (tMax * 0.35);

      ctx.beginPath();
      for(let i = 0; i < bins; i++){
        const x = x0 + (i + 0.5) * bw;
        const yVal = theoryVals[i] * scale;
        const y = topY0 - clamp(yVal / maxCount, 0, 1) * (topY0 - topY1);
        if(i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(34,197,94,0.85)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Bottom log plot
    const logVals = new Array(bins);
    let maxLog = 1e-9;
    for(let i = 0; i < bins; i++){
      const lv = Math.log10(histArr[i] + 1);
      logVals[i] = lv;
      if(lv > maxLog) maxLog = lv;
    }

    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    for(let g = 0; g <= 4; g++){
      const yy = lerp(botY0, botY1, g / 4);
      ctx.beginPath();
      ctx.moveTo(x0, yy);
      ctx.lineTo(x1, yy);
      ctx.stroke();

      const val = (maxLog * (g / 4));
      ctx.fillStyle = "rgba(159,176,208,0.95)";
      ctx.font = "11px ui-monospace";
      ctx.fillText(val.toFixed(2), 10, yy + 4);
    }

    for(let i = 0; i < bins; i++){
      const lv = logVals[i];
      const barH = (lv / maxLog) * (botY0 - botY1);
      const x = x0 + i * bw;
      const y = botY0 - barH;

      const thetaDeg = (i + 0.5) * (180 / bins);
      ctx.fillStyle = this.colourForTheta(thetaDeg, 0.40);
      ctx.fillRect(x, y, bw, barH);
    }

    // x-axis labels
    ctx.fillStyle = "rgba(159,176,208,0.9)";
    ctx.font = "11px ui-monospace";
    ctx.fillText("0 deg", x0 - 4, h - 10);
    ctx.fillText("90 deg", (x0 + x1) / 2 - 16, h - 10);
    ctx.fillText("180 deg", x1 - 42, h - 10);
  }
}
