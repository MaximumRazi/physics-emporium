// =========================================================
// simulation.js
// Simulation state, particle model, spawning and stepping.
// =========================================================

import { CONST, clamp, rad, smoothstep } from "./physics.js";
import { thetaFromB, rMinFromB } from "./physics.js";
import { VISUAL } from "./config.js";
import { Histogram } from "./histogram.js";

export class SimulationState {
  constructor(){
    this.running = false;
    this.resetCounters();
  }

  resetCounters(){
    this.fired = 0;
    this.count10 = 0;
    this.count90 = 0;
    this.count150 = 0;
    this.countEnter = 0;
  }

  record(theta_deg, entered){
    this.fired += 1;
    if(theta_deg > 10) this.count10 += 1;
    if(theta_deg > 90) this.count90 += 1;
    if(theta_deg > 150) this.count150 += 1;
    if(entered) this.countEnter += 1;
  }
}

export class Particle {
  constructor({ x_fm, y_fm, theta_deg, theta_signed, rmin_fm, entered, col, L }){
    this.x_fm = x_fm;
    this.y_fm = y_fm;

    this.theta_deg = theta_deg;
    this.theta_signed = theta_signed;

    this.rmin_fm = rmin_fm;
    this.entered = entered;

    // Monotonic turning state (prevents backscatter visual bug)
    this.turn = 0;
    this.turning = false;
    this.doneTurning = false;

    this.phi = 0; // current direction angle (rad)
    this.L = L;

    this.col = col;
  }

  update(dt, view){
    // Visual speed scale
    const v = 0.60 * view.VIEW_RADIUS_FM; // fm/s

    // Start turning when reaching entrance of turn zone
    if(!this.turning && !this.doneTurning && this.x_fm >= -this.L){
      this.turning = true;
      this.turn = 0;
    }

    // Advance turning progress monotonically
    if(this.turning && !this.doneTurning){
      const dturn = (v / (2 * this.L)) * dt;
      this.turn = clamp(this.turn + dturn, 0, 1);

      this.phi = smoothstep(this.turn) * this.theta_signed;

      if(this.turn >= 1){
        this.doneTurning = true;
        this.turning = false;
        this.phi = this.theta_signed; // lock direction
      }
    }

    // If done turning, keep phi fixed
    if(this.doneTurning){
      this.phi = this.theta_signed;
    }

    // Move
    this.x_fm += v * Math.cos(this.phi) * dt;
    this.y_fm += v * Math.sin(this.phi) * dt;
  }
}

export class RutherfordSimulation {
  constructor(config, renderer){
    this.config = config;
    this.renderer = renderer;

    this.state = new SimulationState();
    this.hist = new Histogram(config.histogram.bins);
    this.particles = [];

    this.view = { VIEW_RADIUS_FM: 9000, SPAWN_X_FM: -0.92 * 9000 };
    this.syncVisualScale();

    this.accumulator = 0;
  }

  setConfig(nextConfig){
    this.config = nextConfig;

    // Histogram bins can change at runtime, so rebuild + reset.
    if(this.hist.bins !== nextConfig.histogram.bins){
      this.hist.setBins(nextConfig.histogram.bins);
      this.resetAll();
      return;
    }

    this.syncVisualScale();

    // If paused, still reflect config changes visually
    this.renderFrame();
  }

  start(){
    this.state.running = true;
  }

  pause(){
    this.state.running = false;
    // Freeze means no stepping, but we keep the last frame displayed.
  }

  // --- NEW: small helper so we can render without updating physics
  renderFrame(){
    this.renderer.drawSim(this);
    this.renderer.drawHistogram(this);
  }

  resetAll(){
    this.hist.clear();
    this.particles = [];
    this.state.resetCounters();
    this.accumulator = 0;

    // Hard wipe if available (prevents trail "ghosting" after reset)
    if(this.renderer && typeof this.renderer.hardClear === "function"){
      this.renderer.hardClear();
    }

    // Render immediately so reset is visible even while paused
    this.renderFrame();
  }

  syncVisualScale(){
    const bmax_fm = this.config.beam.bmax_fm;
    this.view.VIEW_RADIUS_FM = Math.max(600, bmax_fm * 1.05);
    this.view.SPAWN_X_FM = VISUAL.SPAWN_X_RATIO * this.view.VIEW_RADIUS_FM;
  }

  sampleB_withWeight(){
    const bmax_fm = this.config.beam.bmax_fm;
    const sampling = this.config.sampling.mode; // "area" or "b"
    const boost = this.config.sampling.boost;
    const boostStr = this.config.sampling.boostStr;

    const u = Math.random();

    const gamma0 = (sampling === "area") ? 0.5 : 1.0;
    const gamma = boost ? (gamma0 * boostStr) : gamma0;

    const bmag = bmax_fm * Math.pow(u, gamma);
    const sign = (Math.random() < 0.5) ? -1 : +1;
    const b_signed = sign * bmag;

    if(!boost) return { b_fm: b_signed, weight: 1.0 };

    const b = Math.max(1e-12, bmag);
    const x = b / bmax_fm;

    let f;
    if(sampling === "area") f = 2 * b / (bmax_fm * bmax_fm);
    else f = 1 / bmax_fm;

    const g = (1 / (gamma * bmax_fm)) * Math.pow(x, (1 / gamma) - 1);

    return { b_fm: b_signed, weight: f / g };
  }

  spawnParticle(){
    if(this.particles.length >= VISUAL.MAX_PARTICLES_ONSCREEN) return;

    const Z2 = this.config.nucleus.Z;
    const E_J = this.config.beam.energy_MeV * CONST.MeV_to_J;

    // Choose impact parameter and histogram weight
    const s = this.sampleB_withWeight();
    const b_fm = s.b_fm;
    const w = s.weight;

    // Scattering angle
    const b_m = Math.abs(b_fm) * CONST.fm_to_m;
    const theta_deg = thetaFromB(b_m, Z2, E_J);

    // Signed deflection direction (up/down)
    const sgn = (b_fm >= 0) ? +1 : -1;
    const theta_signed = sgn * rad(theta_deg);

    // Closest approach for this particle
    const rmin_m = rMinFromB(b_m, Z2, E_J);
    const rmin_fm = rmin_m / CONST.fm_to_m;

    // Would it enter assumed nuclear radius R?
    const entered = (rmin_fm < this.config.nucleus.R_fm);

    // Visual turning region size (purely for look/clarity)
    const L = clamp(0.055 * this.view.VIEW_RADIUS_FM, 250, 1800);

    const col = (entered && this.config.visual.highlightEnter)
      ? this.renderer.colourForEnter(0.95)
      : this.renderer.colourForTheta(theta_deg, 0.95);

    this.particles.push(new Particle({
      x_fm: this.view.SPAWN_X_FM,
      y_fm: b_fm,
      theta_deg,
      theta_signed,
      rmin_fm,
      entered,
      col,
      L
    }));

    this.hist.add(theta_deg, w);
    this.state.record(theta_deg, entered);
  }

  step(dt){
    // -------------------------------------------------------
    // 1) Update logic ONLY if running
    // -------------------------------------------------------
    if(this.state.running){
      // Spawn
      this.accumulator += dt * this.config.beam.rate;

      let spawned = 0;
      while(this.accumulator >= 1 && spawned < VISUAL.MAX_SPAWN_PER_FRAME){
        if(this.particles.length >= VISUAL.MAX_PARTICLES_ONSCREEN){
          this.accumulator = Math.min(this.accumulator, 10);
          break;
        }
        this.spawnParticle();
        this.accumulator -= 1;
        spawned += 1;
      }

      // Update and cull
      const survivors = [];
      for(const p of this.particles){
        p.update(dt, this.view);

        const ss = this.renderer.worldToScreenSim(this.view, p.x_fm, p.y_fm);
        const pad = VISUAL.OFFSCREEN_PAD_PX;

        const off = (ss.x < -pad || ss.x > ss.w + pad || ss.y < -pad || ss.y > ss.h + pad);
        if(!off) survivors.push(p);
      }
      this.particles = survivors;
    }

    // -------------------------------------------------------
    // 2) Render ALWAYS, even when paused
    // -------------------------------------------------------
    this.renderFrame();
  }
}
