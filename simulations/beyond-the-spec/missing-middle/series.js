/* ============================================================================
   The Missing Middle: shared behaviour (series.js)
   Derivation links: <a class="drv" href="…/derivations/#id">derivation</a>.
   Clicking opens that derivation in a side panel (a bottom sheet on phones),
   fetched once from the derivations page and typeset with MathJax, so the
   reader keeps their place. If anything fails, the link simply navigates.
============================================================================ */
(function(){
  let cache = null, overlay = null, lastFocus = null;
  function close(){ if (overlay){ overlay.remove(); overlay = null; document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); } }
  async function getDoc(url){
    if (cache && cache.url === url) return cache.doc;
    const r = await fetch(url, { credentials: "same-origin" }); if (!r.ok) throw new Error("fetch failed");
    const doc = new DOMParser().parseFromString(await r.text(), "text/html"); cache = { url, doc }; return doc;
  }
  async function open(a, e){
    const u = new URL(a.href, location.href), id = u.hash.slice(1); if (!id) return;
    e.preventDefault(); lastFocus = a;
    try {
      const doc = await getDoc(u.origin + u.pathname), sec = doc.getElementById(id); if (!sec) throw new Error("no section");
      const node = document.importNode(sec, true); node.removeAttribute("id");
      node.querySelectorAll('a[href^="#"]').forEach(l => { l.href = u.origin + u.pathname + l.getAttribute("href"); });
      close();
      overlay = document.createElement("div"); overlay.className = "drv-overlay"; overlay.setAttribute("role", "dialog"); overlay.setAttribute("aria-modal", "true");
      const panel = document.createElement("div"); panel.className = "drv-panel"; panel.tabIndex = -1;
      const bar = document.createElement("div"); bar.className = "drv-bar";
      bar.innerHTML = `<a href="${u.href}">Open on the derivations page</a>`;
      const btn = document.createElement("button"); btn.type = "button"; btn.textContent = "Close ✕"; btn.onclick = close; bar.appendChild(btn);
      panel.appendChild(bar); panel.appendChild(node); overlay.appendChild(panel);
      overlay.addEventListener("click", ev => { if (ev.target === overlay) close(); });
      document.body.appendChild(overlay); document.body.style.overflow = "hidden"; panel.focus();
      if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([panel]).catch(() => {});
    } catch (err){ location.href = a.href; }
  }
  document.addEventListener("click", e => { const a = e.target.closest && e.target.closest("a.drv"); if (a) open(a, e); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
})();
