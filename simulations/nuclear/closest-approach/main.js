// =========================================================
// main.js
// Entry point: build renderer, simulation, UI, and animation loop.
// =========================================================

import { DEFAULT_CONFIG } from "./config.js";
import { CanvasRenderer } from "./rendering.js";
import { RutherfordSimulation } from "./simulation.js";
import { UIController } from "./ui.js";
import { renderFAQ } from "./faq.js";

class AnimationLoop {
  constructor(callback){
    this.callback = callback;
    this.running = false;
    this.lastTime = 0;
    this.rafId = null;
  }

  start(){
    if(this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  stop(){
    this.running = false;
    if(this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = null;
  }

  loop(now){
    if(!this.running) return;
    const dt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    this.callback(dt);
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }
}

const cvSim = document.getElementById("cvSim");
const cvHist = document.getElementById("cvHist");

const renderer = new CanvasRenderer(cvSim, cvHist);
const sim = new RutherfordSimulation(structuredClone(DEFAULT_CONFIG), renderer);
const ui = new UIController(sim);

// Render FAQ into the Q&A tab
renderFAQ(document.getElementById("faqHost"));

// Initial sync (labels, math box, and config)
ui.syncToSim();
sim.resetAll();
ui.updateHUD();
ui.updateMathBox();

// Animation loop
const loop = new AnimationLoop((dt) => {
  if(sim.state.running){
    sim.step(dt);
  }
  ui.updateHUD();
});

loop.start();