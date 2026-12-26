// ============================================================================
// The Hive's labels
// ----------------------------------------------------------------------------
// The Chemistry Hive has stuck its own labels over a few signs in the Emporium.
// Any element with data-hive="<id>" gets a small hexagonal sticker over it,
// carrying the text in data-hive-text. Tapping the sticker peels it off for
// this visit. Beating the Hive at Top Trumps (Hard or Expert) restores one
// label for good on this device; Top Trumps calls HiveLabels.restoreOne().
//
// House rules: furniture only, never on anything a student studies from;
// two or three stickers on the whole site; no exclamation marks.
// ============================================================================
(function(){
  "use strict";

  // 1. Every label the Hive has taken, in the order wins restore them
  const ALL = ["front-laboratory", "laboratory-title"];
  const KEY = "emporium-hive-restored", PEELED = "emporium-hive-peeled";
  const read = (store, k) => { try { return JSON.parse(store.getItem(k) || "[]"); } catch { return []; } };
  const write = (store, k, v) => { try { store.setItem(k, JSON.stringify(v)); } catch {} };

  // 2. Restoring: called by Top Trumps after a win. Returns true if a label came back.
  window.HiveLabels = {
    restoreOne(){
      const done = read(localStorage, KEY), next = ALL.find(id => !done.includes(id));
      if (!next) return false;
      done.push(next); write(localStorage, KEY, done); return true;
    }
  };

  // 3. Styles for the sticker
  const css = `
    .hive-host{ position:relative; }
    .hive-sticker{
      position:absolute; inset:-3px -8px; z-index:3; display:flex; align-items:center; justify-content:center;
      padding:0 14px; margin:0; border:0; cursor:pointer; font:700 clamp(9px, 0.4em, 15px)/1.1 ui-monospace, Menlo, monospace; white-space:nowrap;
      letter-spacing:0.1em; text-transform:uppercase; color:#4a3200;
      -webkit-text-fill-color:#4a3200; text-shadow:none; -webkit-background-clip:border-box; background-clip:border-box;
      background:
        radial-gradient(circle at 30% 30%, rgba(255,255,255,0.35), transparent 60%),
        linear-gradient(160deg, #f3d27a, #d9a93f);
      clip-path: polygon(6% 0, 94% 0, 100% 50%, 94% 100%, 6% 100%, 0 50%);
      transform: rotate(-2.5deg); box-shadow:0 2px 6px rgba(0,0,0,0.35);
      transition: transform 0.45s ease, opacity 0.45s ease;
    }
    .hive-sticker::after{ content:"\\2B21"; margin-left:0.6em; opacity:0.55; font-size:1.1em; }
    .hive-sticker.peel{ transform: rotate(-14deg) translate(18px,-14px) scale(0.92); opacity:0; pointer-events:none; }
    .hive-sticker:focus-visible{ outline:2px solid #ffd27d; outline-offset:2px; }
    @media (prefers-reduced-motion: reduce){ .hive-sticker{ transition:none; } }
  `;

  // 4. Put a sticker on every label that has not been restored or peeled
  function stick(){
    const restored = read(localStorage, KEY), peeled = read(sessionStorage, PEELED);
    const targets = document.querySelectorAll("[data-hive]");
    if (!targets.length) return;
    const style = document.createElement("style"); style.textContent = css; document.head.append(style);
    targets.forEach(el => {
      const id = el.dataset.hive;
      if (restored.includes(id) || peeled.includes(id)) return;
      el.classList.add("hive-host");
      const s = document.createElement("button");
      s.type = "button"; s.className = "hive-sticker";
      s.textContent = el.dataset.hiveText || "Property of the Hive";
      s.title = "Peel";
      s.setAttribute("aria-label", `A label stuck on by the Hive: ${s.textContent}. Peel it off`);
      // The sticker sits inside links and buttons: peeling must not open them.
      const peel = e => {
        e.preventDefault(); e.stopPropagation();
        s.classList.add("peel");
        const p = read(sessionStorage, PEELED); if (!p.includes(id)){ p.push(id); write(sessionStorage, PEELED, p); }
        setTimeout(() => s.remove(), 500);
      };
      s.addEventListener("click", peel);
      s.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") peel(e); });
      el.append(s);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", stick); else stick();
})();
