# 1. Insert credited photographs into the Missing Middle pages.
#    Each entry: page file, anchor rule, image, caption, credit, source URL, licence label/URL, notes.
import io, sys
from PIL import Image

CC = ("CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/")
NASA = ("NASA image use policy", "https://www.nasa.gov/nasa-brand-center/images-and-media/")
CXC = ("Chandra image use policy", "https://chandra.harvard.edu/photo/image_use.html")

IMG = {
 # id: (file, credit, source page, licence, max width px, change note)
 'eht':  ('eso2208-eht-mwa.jpg','EHT Collaboration','https://www.eso.org/public/images/eso2208-eht-mwa/',CC,480,''),
 's2':   ('eso1825c.jpg','ESO/MPE/GRAVITY Collaboration','https://www.eso.org/public/images/eso1825c/',CC,420,''),
 'ocz':  ('heic2409b.jpg','ESA/Hubble &amp; NASA, M. Häberle (MPIA)','https://esahubble.org/images/heic2409b/',CC,900,''),
 'arch': ('potw1521a.jpg','NASA &amp; ESA','https://esahubble.org/images/potw1521a/',CC,560,''),
 'r136': ('eso1030a.jpg','ESO/P. Crowther/C.J. Evans','https://www.eso.org/public/images/eso1030a/',CC,900,''),
 'm15':  ('heic1321a.jpg','NASA, ESA','https://esahubble.org/images/heic1321a/',CC,520,''),
 'm82a': ('0094true_xray.jpg','NASA/SAO/G.Fabbiano et al.','https://chandra.harvard.edu/photo/2001/0094true/',CXC,420,''),
 'm82b': ('m82nu_xray.jpg','X-ray: NASA/CXC/Univ. of Toulouse/M.Bachetti et al','https://chandra.harvard.edu/photo/2014/m82nu/',CXC,480,''),
 'hlx':  ('heic1203a.jpg','NASA, ESA, and S. Farrell (University of Sydney, Australia and University of Leicester, UK)','https://esahubble.org/images/heic1203a/',CC,640,''),
 'occ':  ('heic2409c.jpg','ESA/Hubble &amp; NASA, M. Häberle (MPIA)','https://esahubble.org/images/heic2409c/',CC,520,''),
 'fermi':('fermi-lat-sky-gt1gev.jpg','NASA/DOE/Fermi LAT Collaboration','https://science.nasa.gov/mission/fermi/',NASA,760,'transparent background filled dark'),
 'lens': ('potw1151a-crop.jpg','ESA/Hubble &amp; NASA','https://esahubble.org/images/potw1151a/',CC,460,'cropped'),
 'n4874':('potw1138a.jpg','ESA/Hubble &amp; NASA','https://esahubble.org/images/potw1138a/',CC,560,''),

 'r136a1':('noirlab2220a.jpg','International Gemini Observatory/NOIRLab/NSF/AURA. Acknowledgment: Image processing: T.A. Rector (University of Alaska Anchorage/NSF NOIRLab), M. Zamani (NSF NOIRLab) &amp; D. de Martin (NSF NOIRLab)','https://noirlab.edu/public/images/noirlab2220a/',CC,520,''),
 'grave':('ligo20200902a.jpg','LIGO-Virgo/ Northwestern University / Frank Elavsky &amp; Aaron Geller','https://www.ligo.caltech.edu/image/ligo20200902a',("LIGO image use policy","https://www.ligo.caltech.edu/page/image-use-policy"),760,''),
 'liv':  ('ligo20150731c.jpg','Caltech/MIT/LIGO Lab','https://www.ligo.caltech.edu/image/ligo20150731c',("LIGO image use policy","https://www.ligo.caltech.edu/page/image-use-policy"),760,''),
}

CAP = {
 'eht': "Sagittarius A*, the black hole of about four million solar masses at the centre of our Galaxy, imaged by the Event Horizon Telescope (2022). The dark centre is the black hole’s shadow; the bright ring is hot gas whose light is bent round it. Pictures like this are the exception: most black holes are known only by what they do to their surroundings.",
 's2':  "The orbit of the star S2 round the centre of our Galaxy, built up from measurements by three generations of instruments. Kepler’s third law applied to this ellipse gives the mass inside it: about four million solar masses.",
 'ocz': "Zooming in to the centre of the star cluster Omega Centauri with Hubble. The marked spot in the right-hand panel is where seven fast-moving stars point to a black hole of at least 8200 solar masses (Häberle and colleagues, 2024).",
 'arch':"The Arches cluster near the centre of the Milky Way, seen by Hubble in infrared. Its stars are young enough that none of the heaviest should yet have died, which is why the absence of stars above about 150 solar masses here was taken as evidence for an upper limit.",
 'r136':"Zooming in from the Tarantula Nebula to the young cluster R136 in the Large Magellanic Cloud. Its brightest star, R136a1, is now estimated at about 200 solar masses, above the 150 solar-mass limit of 2006.",
 'm15': "Messier 15, one of the densest globular clusters in the Milky Way, seen by Hubble. Its core has collapsed, with stars crowded ever more tightly towards the centre. Fast stars there were first taken as evidence for a black hole of a few thousand solar masses, then shown to be explainable without one.",
 'm82a':"M82 in X-rays from Chandra, released in 2001. The bright points near the centre are X-ray sources in the galaxy’s star-forming core, among them M82 X-1, the brightest; the fainter glow is diffuse X-ray emission from hot gas.",
 'm82b':"M82 in X-rays, from the 2014 study that found M82 X-2 pulsing every 1.37 seconds. The pulses show it is a spinning neutron star, shining at far more than its own Eddington limit.",
 'hlx': "The edge-on galaxy ESO 243-49 seen by Hubble, with HLX-1 circled. A small blue cluster of stars surrounds the source, a hint that it may be the core of a dwarf galaxy swallowed by the larger one.",
 'occ': "The crowded central region of Omega Centauri, from the Hubble images used in 2024 to track the speeds of its stars over about twenty years.",
 'fermi':"The whole sky in gamma rays above 1 GeV, from the Large Area Telescope on NASA’s Fermi satellite, shown in Galactic coordinates. The bright band is the plane of the Milky Way. Minispikes round wandering black holes would add faint, steady gamma-ray points across this map.",
 'lens':"The Cosmic Horseshoe: light from a distant blue galaxy bent into an almost complete Einstein ring round a massive red galaxy in front of it, seen by Hubble. A black hole lens works the same way, on a far smaller angle.",
 'n4874':"NGC 4874, a giant elliptical galaxy at the centre of the Coma Cluster, seen by Hubble. The faint points of light round it are globular clusters, tens of thousands of them. Dynamical friction slowly drags the heaviest towards the centre, with any black holes they carry.",
 'r136a1':"R136a1 and its neighbours in the core of R136, imaged in 2022 by the Gemini South telescope with the Zorro camera. Separating the star cleanly from its neighbours brought its estimated mass down from about 300 to about 200 solar masses.",
 'grave':"The masses of black holes and neutron stars known in September 2020: those found by X-ray and radio astronomy in purple and yellow, those found by gravitational waves in blue and orange, with arrows from each merging pair to what it made. GW190521, at the top, made a black hole of about 142 solar masses.",
 'liv': "The LIGO detector at Livingston, Louisiana, from the air. Each arm is 4 km long; a strain of \\(10^{-21}\\) changes an arm’s length by about a thousandth of the width of a proton.",
}

def fig(key, prefix):
    f, credit, src, lic, mw, note = IMG[key]
    w, h = Image.open('images/' + f).size
    extra = f", {note}" if note else ""
    return (f'  <figure class="photo" style="--mw:{mw}px">\n'
            f'    <img src="{prefix}images/{f}" width="{w}" height="{h}" loading="lazy" alt="{CAP[key].split(". ")[0]}.">\n'
            f'    <figcaption>{CAP[key]}\n'
            f'      <span class="credit">Credit: <a href="{src}">{credit}</a>{extra}. <a href="{lic[1]}">{lic[0]}</a></span></figcaption>\n'
            f'  </figure>\n')

def place(path, key, mode, anchor, after_anchor2=None):
    prefix = '' if path == 'index.html' else '../'
    L = open(path, encoding='utf-8').read().split('\n')
    hits = [i for i, l in enumerate(L) if anchor in l]
    assert len(hits) == 1, (path, anchor, hits)
    i = hits[0]
    if after_anchor2:      # find next line whose strip() equals after_anchor2
        i = next(j for j in range(i + 1, len(L)) if L[j].strip() == after_anchor2)
    pos = i if mode == 'before' else i + 1
    if any(f'images/{IMG[key][0]}' in l for l in L): print('skip', key); return
    L[pos:pos] = fig(key, prefix).rstrip('\n').split('\n') + ['']
    open(path, 'w', encoding='utf-8').write('\n'.join(L)); print('placed', key, path, pos)

# 2. Placements (second batch, 19 December 2026; the first batch is already in the pages)
place('born-big/index.html','r136a1','before','<h3>The first stars probably came in groups')
place('listening-for-them/index.html','liv','before','<div class="watch"><b>Watch out.</b> A gravitational wave is not sound')
place('listening-for-them/index.html','grave','before','<h3>LISA is coming, twenty years late</h3>')
