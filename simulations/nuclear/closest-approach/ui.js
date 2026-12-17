// =========================================================
// ui.js (fixed for top buttons)
// - Works with startBtnTop/pauseBtnTop/resetBtnTop
// - Also supports legacy startBtn/pauseBtn/resetBtn if they exist
// - Does not crash if a button is missing
// =========================================================

import { CONST } from "./physics.js";

export class UIController {
  constructor(sim){
    this.sim = sim;

    // Tabs
    this.tabSim = document.getElementById("tabSim");
    this.tabQA = document.getElementById("tabQA");
    this.panelSim = document.getElementById("panelSim");
    this.panelQA = document.getElementById("panelQA");

    // Inputs
    this.presetEl = document.getElementById("preset");
    this.ZEl = document.getElementById("Z");
    this.EEl = document.getElementById("E");
    this.bmaxEl = document.getElementById("bmax");
    this.REl = document.getElementById("R");
    this.enterNucleusEl = document.getElementById("enterNucleus");

    this.samplingEl = document.getElementById("sampling");
    this.boostEl = document.getElementById("boost");
    this.boostStrEl = document.getElementById("boostStr");

    this.rateEl = document.getElementById("rate");
    this.trailEl = document.getElementById("trail");
    this.binsEl = document.getElementById("bins");
    this.theoryEl = document.getElementById("theory");

    // Value labels
    this.ZVal = document.getElementById("ZVal");
    this.EVal = document.getElementById("EVal");
    this.bmaxVal = document.getElementById("bmaxVal");
    this.RVal = document.getElementById("RVal");
    this.rateVal = document.getElementById("rateVal");
    this.trailVal = document.getElementById("trailVal");
    this.binsVal = document.getElementById("binsVal");
    this.boostVal = document.getElementById("boostVal");
    this.boostPill = document.getElementById("boostPill");

    // Status
    this.statusPill = document.getElementById("statusPill");
    this.statusPillTop = document.getElementById("statusPillTop"); // top bar pill
    this.mathBox = document.getElementById("mathBox");
    this.hintBox = document.getElementById("hintBox");

    // HUD
    this.hudN = document.getElementById("hudN");
    this.hudZ = document.getElementById("hudZ");
    this.hudE = document.getElementById("hudE");
    this.hudB = document.getElementById("hudB");
    this.hud10 = document.getElementById("hud10");
    this.hud90 = document.getElementById("hud90");
    this.hud150 = document.getElementById("hud150");
    this.hudEnter = document.getElementById("hudEnter");
    this.hudOn = document.getElementById("hudOn");

    // Buttons (top bar)
    this.startBtnTop = document.getElementById("startBtnTop");
    this.pauseBtnTop = document.getElementById("pauseBtnTop");
    this.resetBtnTop = document.getElementById("resetBtnTop");

    // Legacy buttons (optional)
    this.startBtn = document.getElementById("startBtn");
    this.pauseBtn = document.getElementById("pauseBtn");
    this.resetBtn = document.getElementById("resetBtn");

    this.bindTabs();
    this.bindPreset();
    this.bindInputs();
    this.bindButtons();

    this.setRunningUI(false);
  }

  // -------------------------------
  // Tabs
  // -------------------------------
  bindTabs(){
    if(this.tabSim && this.tabQA && this.panelSim && this.panelQA){
      this.tabSim.addEventListener("click", () => {
        this.tabSim.classList.add("active");
        this.tabQA.classList.remove("active");
        this.panelSim.classList.remove("hide");
        this.panelQA.classList.add("hide");
      });

      this.tabQA.addEventListener("click", () => {
        this.tabQA.classList.add("active");
        this.tabSim.classList.remove("active");
        this.panelQA.classList.remove("hide");
        this.panelSim.classList.add("hide");
      });
    }
  }

  // -------------------------------
  // Presets
  // -------------------------------
  bindPreset(){
    if(!this.presetEl || !this.ZEl) return;

    this.presetEl.addEventListener("change", () => {
      const v = this.presetEl.value;
      if(v === "au") this.ZEl.value = "79";
      if(v === "ag") this.ZEl.value = "47";
      if(v === "pb") this.ZEl.value = "82";
      this.syncToSim();
    });

    this.ZEl.addEventListener("input", () => {
      this.presetEl.value = "custom";
      this.syncToSim();
    });
  }

  // -------------------------------
  // Inputs
  // -------------------------------
  bindInputs(){
    const inputs = [
      this.EEl, this.bmaxEl, this.REl, this.enterNucleusEl,
      this.samplingEl, this.boostEl, this.boostStrEl,
      this.rateEl, this.trailEl, this.binsEl, this.theoryEl
    ].filter(Boolean);

    for(const el of inputs){
      const evt = (el.type === "checkbox") ? "change" : "input";
      el.addEventListener(evt, () => this.syncToSim());
    }
  }

  // -------------------------------
  // Buttons
  // -------------------------------
  bindButtons(){
    const doStart = () => { this.sim.start(); this.setRunningUI(true); };
    const doPause = () => { this.sim.pause(); this.setRunningUI(false); };
    const doReset = () => {
      this.sim.pause();
      this.sim.resetAll();
      this.updateHUD();
      this.updateMathBox();
      this.setRunningUI(false);
    };

    // Top bar
    if(this.startBtnTop) this.startBtnTop.addEventListener("click", doStart);
    if(this.pauseBtnTop) this.pauseBtnTop.addEventListener("click", doPause);
    if(this.resetBtnTop) this.resetBtnTop.addEventListener("click", doReset);

    // Legacy (if present)
    if(this.startBtn) this.startBtn.addEventListener("click", doStart);
    if(this.pauseBtn) this.pauseBtn.addEventListener("click", doPause);
    if(this.resetBtn) this.resetBtn.addEventListener("click", doReset);
  }

  setRunningUI(isRunning){
    if(this.statusPill){
      this.statusPill.textContent = isRunning ? "Running: Yes" : "Running: No";
    }
    if(this.statusPillTop){
      this.statusPillTop.textContent = isRunning ? "Running" : "Paused";
    }
  }

  // -------------------------------
  // Config
  // -------------------------------
  readConfigFromUI(){
    return {
      nucleus: {
        Z: parseInt(this.ZEl.value, 10),
        R_fm: parseFloat(this.REl.value)
      },
      beam: {
        energy_MeV: parseFloat(this.EEl.value),
        bmax_fm: parseFloat(this.bmaxEl.value),
        rate: parseFloat(this.rateEl.value)
      },
      sampling: {
        mode: this.samplingEl.value,
        boost: this.boostEl.checked,
        boostStr: parseFloat(this.boostStrEl.value)
      },
      histogram: {
        bins: parseInt(this.binsEl.value, 10),
        showTheory: this.theoryEl.checked
      },
      visual: {
        trail: parseFloat(this.trailEl.value),
        highlightEnter: this.enterNucleusEl.checked
      }
    };
  }

  syncLabels(){
    const cfg = this.readConfigFromUI();

    if(this.ZVal) this.ZVal.textContent = cfg.nucleus.Z.toString();
    if(this.EVal) this.EVal.textContent = cfg.beam.energy_MeV.toFixed(1);
    if(this.bmaxVal) this.bmaxVal.textContent = cfg.beam.bmax_fm.toFixed(0);
    if(this.RVal) this.RVal.textContent = cfg.nucleus.R_fm.toFixed(1);

    if(this.rateVal) this.rateVal.textContent = cfg.beam.rate.toFixed(0);
    if(this.trailVal) this.trailVal.textContent = cfg.visual.trail.toFixed(2);
    if(this.binsVal) this.binsVal.textContent = cfg.histogram.bins.toString();

    if(this.boostVal) this.boostVal.textContent = cfg.sampling.boostStr.toFixed(1);
    if(this.boostPill) this.boostPill.textContent = cfg.sampling.boost ? "On (weighted)" : "Off";

    if(this.hudZ) this.hudZ.textContent = cfg.nucleus.Z.toString();
    if(this.hudE) this.hudE.textContent = cfg.beam.energy_MeV.toFixed(1);
    if(this.hudB) this.hudB.textContent = cfg.beam.bmax_fm.toFixed(0);
  }

  updateHUD(){
    const st = this.sim.state;
    if(this.hudN) this.hudN.textContent = st.fired.toString();
    if(this.hud10) this.hud10.textContent = st.count10.toString();
    if(this.hud90) this.hud90.textContent = st.count90.toString();
    if(this.hud150) this.hud150.textContent = st.count150.toString();
    if(this.hudEnter) this.hudEnter.textContent = st.countEnter.toString();
    if(this.hudOn) this.hudOn.textContent = this.sim.particles.length.toString();
  }

  updateMathBox(){
    if(!this.mathBox || !this.hintBox) return;

    const cfg = this.readConfigFromUI();
    const E_J = cfg.beam.energy_MeV * CONST.MeV_to_J;

    const r0_m = (CONST.k * (CONST.Z1 * cfg.nucleus.Z) * CONST.e * CONST.e) / E_J;
    const r0_fm = r0_m / CONST.fm_to_m;

    const A_m = (CONST.k * (CONST.Z1 * cfg.nucleus.Z) * CONST.e * CONST.e) / (2 * E_J);
    const A_fm = A_m / CONST.fm_to_m;

    const b10_fm = A_fm / Math.tan((10 * Math.PI / 180) / 2);
    const p10 = (cfg.sampling.mode === "area")
      ? Math.pow(Math.min(1, b10_fm / cfg.beam.bmax_fm), 2)
      : Math.min(1, b10_fm / cfg.beam.bmax_fm);

    const boundText = (cfg.nucleus.R_fm <= r0_fm)
      ? "At this energy, a head-on alpha would stop OUTSIDE the assumed radius R."
      : "At this energy, a head-on alpha would reach INSIDE the assumed radius R.";

    this.mathBox.innerHTML =
      `Closest approach (head-on):\n` +
      `r_min(b=0) = k Z1 Z2 e^2 / E\n` +
      `-> r_min about <b>${r0_fm.toFixed(2)} fm</b>\n\n` +
      `Angle scale:\n` +
      `A = k Z1 Z2 e^2 / (2E) about <b>${A_fm.toFixed(2)} fm</b>\n` +
      `theta(b) = 2 arctan(A/b)\n\n` +
      `Beam rarity (very rough):\n` +
      `P(theta>10 deg) about <b>${p10.toExponential(2)}</b>\n\n` +
      `Nuclear-size idea:\n` +
      `Assumed R = <b>${cfg.nucleus.R_fm.toFixed(1)} fm</b>\n` +
      `-> ${boundText}`;

    this.hintBox.innerHTML =
      `Tip: Use low E and moderate b_max to see a strong central peak plus a visible tail.\n` +
      `Boost is ${cfg.sampling.boost ? "<b>ON</b> (histogram stays correct)" : "<b>OFF</b>."}`;
  }

  syncToSim(){
    const cfg = this.readConfigFromUI();
    this.syncLabels();
    this.sim.setConfig(cfg);
    this.updateMathBox();
  }
}
