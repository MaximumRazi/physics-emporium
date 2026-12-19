# 1. Build the series cover (missing-middle/index.html) and its card images.
#    Card images are cropped from images/ to 3:2 and credited on the card.
from PIL import Image
src = open('_checks/add_images.py', encoding='utf-8').read().split('def fig')[0]
ns = {}; exec(src, ns); IMG = ns['IMG']
by_file = {v[0]: v for v in IMG.values()}

# 2. Cards: folder, number, chapter, title, summary, image file, crop box as fractions (x0, y0, x1, y1) or None for centre
CARDS = [
 ("introduction/", "0", "Chapter 1", "Introduction", "Two families of black hole, small and huge, and the gap between them.", "eso2208-eht-mwa.jpg", None),
 ("born-big/", "1", "Chapter 2", "Born big: the first stars", "Could the first stars have been heavy enough to leave intermediate-mass black holes behind?", "potw1521a.jpg", None),
 ("grown-in-a-crowd/", "2", "Chapter 3", "Grown in a crowd", "Building a black hole in a dense star cluster: sinking, merging and runaway pile-ups.", "heic1321a.jpg", None),
 ("too-bright-to-be-small/", "3", "Chapter 4", "Too bright to be small", "Ultraluminous X-ray sources, and the Eddington limit that made them suspects.", "m82nu_xray.jpg", None),
 ("weighing-the-invisible/", "4", "Chapter 5", "Weighing the invisible", "Weighing black holes by the stars round them, and how black holes track their galaxies.", "heic2409c.jpg", None),
 ("dark-matter-and-first-light/", "5", "Chapter 6", "Dark matter and the first light", "Could these black holes be the dark matter, or have lit up the young Universe?", "potw1151a-crop.jpg", None),
 ("listening-for-them/", "6", "Chapter 6", "Listening for them", "Gravitational waves: the chirp of merging black holes, and what the middle ones would sound like.", "ligo20200902a.jpg", None),
 ("sinking-to-the-centre/", "7", "Appendix A", "Sinking to the centre", "Dynamical friction: how a heavy object spirals into the middle of a galaxy.", "potw1138a.jpg", None),
 ("then-and-now/", "8", "Chapter 7", "Then and now", "The 2006 questions scored against what is known now, with the original dissertation.", "heic2409b.jpg", (0.667, 0.0, 1.0, 1.0)),
]

def card_image(f, box):
    im = Image.open('images/' + f).convert('RGB'); W, H = im.size
    if box: im = im.crop((round(box[0]*W), round(box[1]*H), round(box[2]*W), round(box[3]*H))); W, H = im.size
    r = 3/2                                            # centre crop to 3:2
    if W/H > r: w = round(H*r); im = im.crop(((W-w)//2, 0, (W-w)//2 + w, H))
    else: h = round(W/r); im = im.crop((0, (H-h)//2, W, (H-h)//2 + h))
    im = im.resize((600, 400), Image.LANCZOS); out = 'images/cards/' + f
    im.save(out, quality=82, progressive=True); return 'images/cards/' + f

cards = []
for slug, n, ch, title, summ, f, box in CARDS:
    path = card_image(f, box); _, credit, srcpage, lic, _, _ = by_file[f]
    cards.append(f'''    <a class="card" href="{slug}">
      <img src="{path}" width="600" height="400" alt="" loading="lazy">
      <div class="cb"><div class="num">Page {n} · {ch}</div><h2>{title}</h2><p>{summ}</p></div>
    </a>
    <p class="cc">Image: {credit}, cropped. <a href="{srcpage}">Source</a> · <a href="{lic[1]}">{lic[0]}</a></p>''')

# Cards and their credit lines alternate; wrap each pair so the credit stays under its card
pairs = [c.split('\n    <p class="cc">') for c in cards]
grid = "\n".join(f'  <div class="cell">\n{a}\n    <p class="cc">{b}\n  </div>' for a, b in pairs)

# 3. The page
html = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>The Missing Middle: intermediate-mass black holes</title>

<!-- ============================================================================
  Mr Hassan’s Physics Emporium: The Missing Middle, series cover
  Built by _checks/build_cover.py from the card list there; edit that and re-run.
  1. Styles  2. Cover  3. Reading-level choice  4. Old links to the introduction
============================================================================ -->

<link rel="stylesheet" href="/assets/emporium-ui.css" />
<link rel="stylesheet" href="series.css" />
<style>
  /* 1. Cover styles */
  .cover h1{{ font-size:clamp(2.2rem, 4vw + 1rem, 3.4rem); margin-top:6px; }}
  .cover .standfirst{{ max-width:720px; }}
  .start{{ display:flex; flex-wrap:wrap; gap:12px 18px; align-items:center; margin:22px 0 8px; font-family:var(--font-ui); }}
  .btn{{ display:inline-block; background:var(--brass); color:#0b0e16; text-decoration:none; font-weight:700; padding:10px 18px; border-radius:999px; }}
  .btn:hover{{ filter:brightness(1.08); }}
  .pick{{ display:flex; align-items:center; gap:10px; flex-wrap:wrap; font-size:0.85rem; color:var(--muted); }}
  .pick .note{{ font-size:0.78rem; color:var(--faint); width:100%; }}
  .grid{{ display:grid; grid-template-columns:repeat(3, 1fr); gap:20px; margin:26px 0 10px; }}
  .cell{{ display:flex; flex-direction:column; }}
  .card{{ display:flex; flex-direction:column; flex:1; text-decoration:none; color:var(--ink); border:1px solid var(--border); border-radius:12px; overflow:hidden; background:#080b15; transition:transform .15s, border-color .15s; }}
  .card:hover, .card:focus{{ transform:translateY(-2px); border-color:rgba(212,175,106,0.6); outline:none; }}
  .card img{{ display:block; width:100%; height:auto; aspect-ratio:3/2; object-fit:cover; }}
  .card .cb{{ padding:12px 14px 14px; }}
  .card .num{{ font-family:var(--font-ui); font-size:0.72rem; letter-spacing:0.08em; text-transform:uppercase; color:var(--faint); }}
  .card h2{{ margin:4px 0 6px; font-size:1.12rem; color:var(--brass); line-height:1.3; }}
  .card p{{ margin:0; font-size:0.92rem; line-height:1.5; color:var(--muted); }}
  .cc{{ font-family:var(--font-ui); font-size:0.68rem; line-height:1.4; color:var(--faint); margin:5px 2px 0; }}
  .cc a{{ color:inherit; }}
  .more{{ display:grid; grid-template-columns:repeat(2, 1fr); gap:20px; margin:14px 0; }}
  .more a{{ display:block; text-decoration:none; color:var(--ink); border:1px dashed var(--border); border-radius:12px; padding:14px 16px; }}
  .more a:hover{{ border-color:rgba(212,175,106,0.6); }}
  .more b{{ color:var(--brass); }} .more span{{ display:block; color:var(--muted); font-size:0.92rem; margin-top:4px; }}
  @media (max-width:860px){{ .grid{{ grid-template-columns:repeat(2, 1fr); }} }}
  @media (max-width:560px){{ .grid, .more{{ grid-template-columns:1fr; }} }}
</style>
<script>
  // 4. Links made before the cover existed pointed at sections of the introduction (#s1 to #s6)
  if (/^#s[1-6]$/.test(location.hash)) location.replace("introduction/" + location.hash);
</script>
</head>

<body data-room="laboratory">
<div class="page cover">
  <div class="crumbs"><a href="../">Beyond the spec</a><span>›</span><span>The Missing Middle</span></div>

  <!-- 2. Cover -->
  <div class="series">A series in nine pages</div>
  <h1>The Missing Middle</h1>
  <p class="standfirst">Black holes come in two familiar sizes: a few times the Sun’s mass, left by dying stars, and millions to billions of times, at the centres of galaxies. Between them lies a missing middle, of about a hundred to a million solar masses. In 2006 not one had been confirmed. This series retells a 2006 MSc dissertation on them, chapter by chapter, and says what has been found since.</p>
  <div class="byline">Based on S. R. Hassan, <i>Intermediate Mass Black Holes</i> (MSc dissertation, Queen Mary, University of London, 2006; supervisor Prof. Bernard Carr).</div>

  <div class="start">
    <a class="btn" href="introduction/">Start reading →</a>
    <!-- 3. Reading-level choice, remembered by every page -->
    <div class="pick"><span>Read at</span>
      <div class="seg" id="segLevel">
        <button data-v="1" class="on">A-level</button>
        <button data-v="2">+ Going deeper</button>
        <button data-v="3">+ The dissertation</button>
      </div>
      <span class="note">Every page has three levels: the main text needs only A-level physics; “Going deeper” adds first-year university physics; “The dissertation” gives the 2006 argument as written. Your choice is remembered, and you can change it on any page.</span>
    </div>
  </div>

  <div class="grid">
{grid}
  </div>

  <div class="more">
    <a href="derivations/"><b>Derivations</b><span>Every equation the series uses, worked step by step. Each page links to these without losing your place.</span></a>
    <a href="then-and-now/Hassan-2006-Intermediate-Mass-Black-Holes.pdf"><b>The 2006 dissertation (PDF)</b><span>The original, 82 pages, 5.5 MB. Corrections are listed on page 8.</span></a>
  </div>
</div>

<script>
  // 3. Reading level: the same setting ("mm-level") that every page reads
  (function(){{
    const seg = document.getElementById("segLevel"), bs = [...seg.querySelectorAll("button")];
    let n = 1; try {{ n = +(localStorage.getItem("mm-level") || 1); }} catch (e) {{}}
    const show = v => bs.forEach(b => b.classList.toggle("on", +b.dataset.v === v));
    show(n);
    bs.forEach(b => b.addEventListener("click", () => {{ const v = +b.dataset.v; show(v); try {{ localStorage.setItem("mm-level", String(v)); }} catch (e) {{}} }}));
  }})();
</script>
</body>
</html>
'''
open('index.html', 'w', encoding='utf-8').write(html); print('cover written,', len(CARDS), 'cards')
