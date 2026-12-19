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

/* ============================================================================
   Series bar: previous / next arrows and a list of every page, at the top of
   the sticky reading-level bar (or in a bar of its own where a page has none).
   The left and right arrow keys also turn pages, unless the reader is typing,
   using a slider or a menu.
============================================================================ */
(function(){
  // 1. Where the series lives: series.js sits in the series' root folder
  const script = document.currentScript;
  const base = new URL("./", script ? script.src : location.href);
  const PAGES = [
    ["introduction/", "0", "Introduction"],
    ["born-big/", "1", "Born big: the first stars"],
    ["grown-in-a-crowd/", "2", "Grown in a crowd"],
    ["too-bright-to-be-small/", "3", "Too bright to be small"],
    ["weighing-the-invisible/", "4", "Weighing the invisible"],
    ["dark-matter-and-first-light/", "5", "Dark matter and the first light"],
    ["listening-for-them/", "6", "Listening for them"],
    ["sinking-to-the-centre/", "7", "Sinking to the centre"],
    ["then-and-now/", "8", "Then and now"]
  ];
  const EXTRA = [["derivations/", "Derivations"], ["", "All pages"]];

  function build(){
    if (document.querySelector(".sbar")) return;
    // 2. Which page is this?
    const here = location.pathname.replace(/index\.html$/, "");
    const rel = here.startsWith(base.pathname) ? here.slice(base.pathname.length) : "";
    const i = PAGES.findIndex(p => p[0] === rel);
    const extra = EXTRA.find(p => p[0] === rel);
    if (i < 0 && !extra) return;                     // the cover builds its own navigation
    const url = s => new URL(s, base).href;
    const prev = i > 0 ? PAGES[i - 1] : null, next = i >= 0 && i < PAGES.length - 1 ? PAGES[i + 1] : null;

    // 3. The bar
    const bar = document.createElement("nav"); bar.className = "sbar"; bar.setAttribute("aria-label", "Pages of The Missing Middle");
    const arrow = (p, dir) => p
      ? `<a class="sb-arrow" href="${url(p[0])}" rel="${dir}" title="Page ${p[1]}: ${p[2]}" aria-label="${dir === "prev" ? "Previous" : "Next"} page: ${p[2]}">${dir === "prev" ? "‹" : "›"}</a>`
      : `<span class="sb-arrow off" aria-hidden="true">${dir === "prev" ? "‹" : "›"}</span>`;
    const label = i >= 0 ? `<span class="sb-num">Page ${PAGES[i][1]}</span> ${PAGES[i][2]}` : extra[1];
    let items = PAGES.map((p, k) => `<li${k === i ? ' class="here"' : ""}><a href="${url(p[0])}"${k === i ? ' aria-current="page"' : ""}><span class="sb-num">${p[1]}</span>${p[2]}</a></li>`).join("");
    items += `<li class="sep"></li>` + EXTRA.map(p => `<li${p === extra ? ' class="here"' : ""}><a href="${url(p[0])}"><span class="sb-num">${p[0] ? "∂" : "▦"}</span>${p[1]}</a></li>`).join("");
    bar.innerHTML = `${arrow(prev, "prev")}<button type="button" class="sb-title" aria-expanded="false" aria-haspopup="true">${label}<span class="sb-caret" aria-hidden="true">▾</span></button>${arrow(next, "next")}<ul class="sb-menu" hidden>${items}</ul>`;

    // 4. Put it at the top of the sticky bar, or make a sticky bar for it
    let host = document.querySelector(".levels");
    if (host) host.prepend(bar);
    else {
      host = document.createElement("div"); host.className = "levels sb-only"; host.appendChild(bar);
      const after = document.querySelector(".byline") || document.querySelector("h1") || document.querySelector(".crumbs");
      after.after(host);
    }

    // 5. The menu
    const btn = bar.querySelector(".sb-title"), menu = bar.querySelector(".sb-menu");
    const shut = () => { menu.hidden = true; btn.setAttribute("aria-expanded", "false"); };
    btn.addEventListener("click", () => { const open = menu.hidden; menu.hidden = !open; btn.setAttribute("aria-expanded", String(open));
      if (open){ const h = menu.querySelector(".here a") || menu.querySelector("a"); h && h.focus(); } });
    document.addEventListener("click", e => { if (!bar.contains(e.target)) shut(); });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && !menu.hidden){ shut(); btn.focus(); return; }
      // 6. Arrow keys turn pages, except when the reader is busy with a control
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
      const t = e.target, tag = t && t.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA" || tag === "BUTTON" || (t && t.isContentEditable)) return;
      if (document.querySelector(".drv-overlay")) return;
      if (e.key === "ArrowLeft" && prev) location.href = url(prev[0]);
      if (e.key === "ArrowRight" && next) location.href = url(next[0]);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
