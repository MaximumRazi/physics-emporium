// =========================================================
// histogram.js
// =========================================================

import { clamp } from "./physics.js";

export class Histogram {
  constructor(bins){
    this.setBins(bins);
  }

  setBins(bins){
    this.bins = Math.max(1, Math.floor(bins));
    this.data = new Float64Array(this.bins);
  }

  clear(){
    this.data.fill(0);
  }

  index(theta_deg){
    const x = clamp(theta_deg, 0, 180 - 1e-9);
    const i = Math.floor((x / 180) * this.bins);
    return clamp(i, 0, this.bins - 1);
  }

  add(theta_deg, weight = 1.0){
    this.data[this.index(theta_deg)] += weight;
  }

  max(){
    let m = 0;
    for(let i = 0; i < this.data.length; i++){
      if(this.data[i] > m) m = this.data[i];
    }
    return Math.max(1e-12, m);
  }
}
