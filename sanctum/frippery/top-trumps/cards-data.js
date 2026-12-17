// cards-data.js
// Put this file next to index.html
// Images go in: assets/physicists/<filename>.webp
// Exposes: window.ALL_CARDS = [...]

window.ALL_CARDS = [
  {
    name: "Abdus Salam",
    role: "Electroweak theory",
    era: "1926–1996",
    img: "assets/physicists/abdus-salam.webp",
    wiki: "https://en.wikipedia.org/wiki/Abdus_Salam",
    blurb: "Co-architect of electroweak unification; a key Standard Model builder.",
    facts: [
      "Shared the Nobel Prize for electroweak unification.",
      "Champion of international science development.",
      "Helped turn gauge theory into the language of particle physics."
    ],
    theory: 88, experiment: 55, maths: 92, influence: 87, weirdness: 78
  },
  {
    name: "Ada Lovelace",
    role: "Computing pioneer",
    era: "1815–1852",
    img: "assets/physicists/ada-lovelace.webp",
    wiki: "https://en.wikipedia.org/wiki/Ada_Lovelace",
    blurb: "Early visionary of general-purpose computation, long before electronic computers.",
    facts: [
      "Wrote famous notes on Babbage’s Analytical Engine.",
      "Anticipated that machines could manipulate symbols, not just numbers.",
      "A cultural icon of computational imagination."
    ],
    theory: 80, experiment: 20, maths: 92, influence: 92, weirdness: 78
  },
  {
    name: "Alan Turing",
    role: "Computation, codebreaking",
    era: "1912–1954",
    img: "assets/physicists/alan-turing.webp",
    wiki: "https://en.wikipedia.org/wiki/Alan_Turing",
    blurb: "Defined the limits of computation; wartime codebreaking; foundations of modern computing and AI debates.",
    facts: [
      "The ‘Turing machine’ is a core model of computation.",
      "Work at Bletchley Park was pivotal in WWII cryptanalysis.",
      "Proposed the Turing Test to discuss machine intelligence."
    ],
    theory: 90, experiment: 50, maths: 98, influence: 98, weirdness: 82
  },
  {
    name: "Albert Einstein",
    role: "Relativity, quantum hints",
    era: "1879–1955",
    img: "assets/physicists/albert-einstein.webp",
    wiki: "https://en.wikipedia.org/wiki/Albert_Einstein",
    blurb: "Special and general relativity reshaped space and time; also explained the photoelectric effect.",
    facts: [
      "Won the Nobel Prize for the photoelectric effect (not relativity).",
      "1905 included special relativity and E = mc².",
      "General relativity predicts gravitational lensing."
    ],
    theory: 98, experiment: 35, maths: 92, influence: 99, weirdness: 90
  },
  {
    name: "Annie Jump Cannon",
    role: "Stellar classification",
    era: "1863–1941",
    img: "assets/physicists/annie-jump-cannon.webp",
    wiki: "https://en.wikipedia.org/wiki/Annie_Jump_Cannon",
    blurb: "Created the OBAFGKM stellar classification still used today in astronomy.",
    facts: [
      "Classified hundreds of thousands of stars.",
      "Built a practical system that made astrophysics more systematic.",
      "A giant of careful observational cataloguing."
    ],
    theory: 70, experiment: 92, maths: 75, influence: 86, weirdness: 72
  },
  {
    name: "Chen-Ning Yang",
    role: "Gauge theory, parity",
    era: "b. 1922",
    img: "assets/physicists/chen-ning-yang.webp",
    wiki: "https://en.wikipedia.org/wiki/Chen-Ning_Yang",
    blurb: "Yang–Mills gauge theory underpins the Standard Model framework.",
    facts: [
      "Yang–Mills theory is central to modern particle physics.",
      "Parity violation overturned an assumed symmetry.",
      "Work spans particle and condensed matter physics."
    ],
    theory: 91, experiment: 60, maths: 90, influence: 87, weirdness: 75
  },
  {
    name: "Chien-Shiung Wu",
    role: "Parity violation experiment",
    era: "1912–1997",
    img: "assets/physicists/chien-shiung-wu.webp",
    wiki: "https://en.wikipedia.org/wiki/Chien-Shiung_Wu",
    blurb: "Experimental legend; her work confirmed parity violation in weak interactions.",
    facts: [
      "Parity was once believed universal in nature.",
      "Her beta decay experiments were exceptionally careful.",
      "Changed assumptions at the foundations of particle physics."
    ],
    theory: 86, experiment: 99, maths: 84, influence: 91, weirdness: 78
  },
  {
    name: "Christiaan Huygens",
    role: "Waves, optics, timekeeping",
    era: "1629–1695",
    img: "assets/physicists/christiaan-huygens.webp",
    wiki: "https://en.wikipedia.org/wiki/Christiaan_Huygens",
    blurb: "Huygens’ principle gives a powerful wavefront picture; also pioneered precision clocks.",
    facts: [
      "Huygens’ principle explains wavefront propagation elegantly.",
      "Built highly accurate pendulum clocks for navigation.",
      "Important early work in optics and astronomy."
    ],
    theory: 88, experiment: 78, maths: 84, influence: 86, weirdness: 66
  },
  {
    name: "David Bohm",
    role: "Quantum foundations",
    era: "1917–1992",
    img: "assets/physicists/david-bohm.webp",
    wiki: "https://en.wikipedia.org/wiki/David_Bohm",
    blurb: "Explored nonlocality and an alternative ‘pilot-wave’ approach to quantum theory.",
    facts: [
      "Pilot-wave theory offers deterministic dynamics with hidden variables.",
      "Nonlocality becomes explicit in Bohmian mechanics.",
      "A major figure in quantum interpretation debates."
    ],
    theory: 86, experiment: 35, maths: 88, influence: 82, weirdness: 92
  },
  {
    name: "Edward Witten",
    role: "String theory, QFT",
    era: "b. 1951",
    img: "assets/physicists/edward-witten.webp",
    wiki: "https://en.wikipedia.org/wiki/Edward_Witten",
    blurb: "Modern theoretical heavyweight; deep links between advanced maths and physics.",
    facts: [
      "A dominant influence in string theory and quantum field theory.",
      "Known for unusually powerful mathematical insight.",
      "Ideas often reshape whole research areas."
    ],
    theory: 94, experiment: 28, maths: 100, influence: 92, weirdness: 82
  },
  {
    name: "Edwin Hubble",
    role: "Expanding universe evidence",
    era: "1889–1953",
    img: "assets/physicists/edwin-hubble.webp",
    wiki: "https://en.wikipedia.org/wiki/Edwin_Hubble",
    blurb: "Showed galaxies lie beyond the Milky Way and strengthened the case for cosmic expansion.",
    facts: [
      "Demonstrated ‘spiral nebulae’ are separate galaxies.",
      "Linked redshift and distance (historically key).",
      "His name is attached to a law and a telescope."
    ],
    theory: 84, experiment: 92, maths: 78, influence: 95, weirdness: 76
  },
  {
    name: "Emmy Noether",
    role: "Symmetry & conservation",
    era: "1882–1935",
    img: "assets/physicists/emmy-noether.webp",
    wiki: "https://en.wikipedia.org/wiki/Emmy_Noether",
    blurb: "Noether’s theorem ties symmetries to conservation laws — one of physics’ deepest bridges.",
    facts: [
      "Time symmetry ↔ energy conservation.",
      "Space symmetry ↔ momentum conservation.",
      "Her ideas underpin modern field theory."
    ],
    theory: 95, experiment: 30, maths: 100, influence: 95, weirdness: 85
  },
  {
    name: "Enrico Fermi",
    role: "Nuclear physics, neutrons",
    era: "1901–1954",
    img: "assets/physicists/enrico-fermi.webp",
    wiki: "https://en.wikipedia.org/wiki/Enrico_Fermi",
    blurb: "Rare theory+experiment powerhouse; built the first controlled nuclear chain reaction.",
    facts: [
      "Led the first controlled chain reaction in a reactor.",
      "Fermi estimates: sharp reasoning with rough numbers.",
      "Contributed to beta decay theory and neutron physics."
    ],
    theory: 90, experiment: 96, maths: 88, influence: 92, weirdness: 74
  },
  {
    name: "Ernest Rutherford",
    role: "Nucleus, radioactivity",
    era: "1871–1937",
    img: "assets/physicists/ernest-rutherford.webp",
    wiki: "https://en.wikipedia.org/wiki/Ernest_Rutherford",
    blurb: "Gold-foil scattering revealed the atomic nucleus; founder of nuclear physics.",
    facts: [
      "Gold-foil scattering showed atoms have tiny dense nuclei.",
      "Coined the term ‘half-life’.",
      "A master of decisive, elegant experiments."
    ],
    theory: 86, experiment: 98, maths: 80, influence: 89, weirdness: 74
  },
  {
    name: "Erwin Schrödinger",
    role: "Wave mechanics",
    era: "1887–1961",
    img: "assets/physicists/erwin-schrodinger.webp",
    wiki: "https://en.wikipedia.org/wiki/Erwin_Schr%C3%B6dinger",
    blurb: "Schrödinger’s equation is the workhorse of quantum prediction.",
    facts: [
      "Wave mechanics offered a clean formulation of quantum theory.",
      "‘Schrödinger’s cat’ highlights measurement paradoxes.",
      "His ideas shaped how we teach quantum today."
    ],
    theory: 94, experiment: 40, maths: 93, influence: 88, weirdness: 92
  },
  {
    name: "Galileo Galilei",
    role: "Kinematics, astronomy",
    era: "1564–1642",
    img: "assets/physicists/galileo-galilei.webp",
    wiki: "https://en.wikipedia.org/wiki/Galileo_Galilei",
    blurb: "Made motion measurable and used telescopes to transform astronomy.",
    facts: [
      "Studied acceleration and projectiles systematically.",
      "Observed moons of Jupiter, challenging geocentrism.",
      "Pushed the ‘test + model’ approach to science."
    ],
    theory: 91, experiment: 96, maths: 86, influence: 96, weirdness: 70
  },
  {
    name: "Grace Hopper",
    role: "Compilers, computing",
    era: "1906–1992",
    img: "assets/physicists/grace-hopper.webp",
    wiki: "https://en.wikipedia.org/wiki/Grace_Hopper",
    blurb: "Helped make programming scalable by pioneering compilers and high-level languages.",
    facts: [
      "A key early compiler pioneer.",
      "Popularised ‘debugging’ folklore.",
      "Influenced how we think about programming languages."
    ],
    theory: 75, experiment: 20, maths: 88, influence: 92, weirdness: 70
  },
  {
    name: "Hans Bethe",
    role: "Stellar fusion theory",
    era: "1906–2005",
    img: "assets/physicists/hans-bethe.webp",
    wiki: "https://en.wikipedia.org/wiki/Hans_Bethe",
    blurb: "Explained how stars fuse hydrogen to power themselves — including the Sun.",
    facts: [
      "Mapped the proton–proton chain and CNO cycle mechanisms.",
      "Connected nuclear physics to astrophysics.",
      "Influenced both science and policy in the 20th century."
    ],
    theory: 88, experiment: 35, maths: 92, influence: 88, weirdness: 72
  },
  {
    name: "Heinrich Hertz",
    role: "Radio waves",
    era: "1857–1894",
    img: "assets/physicists/heinrich-hertz.webp",
    wiki: "https://en.wikipedia.org/wiki/Heinrich_Hertz",
    blurb: "Confirmed Maxwell’s electromagnetic waves in the lab — the birth of radio physics.",
    facts: [
      "Generated and detected radio waves experimentally.",
      "The unit ‘Hz’ is named after him.",
      "A landmark confirmation of theory."
    ],
    theory: 78, experiment: 95, maths: 78, influence: 90, weirdness: 64
  },
  {
    name: "Hendrik Lorentz",
    role: "Lorentz transformations",
    era: "1853–1928",
    img: "assets/physicists/hendrik-lorentz.webp",
    wiki: "https://en.wikipedia.org/wiki/Hendrik_Lorentz",
    blurb: "Lorentz transformations underpin special relativity and modern spacetime physics.",
    facts: [
      "Lorentz transformations are central to SR time dilation and length contraction.",
      "Lorentz force law is everywhere in electromagnetism.",
      "His work strongly influenced Einstein’s path."
    ],
    theory: 90, experiment: 35, maths: 93, influence: 87, weirdness: 70
  },
  {
    name: "Henrietta Leavitt",
    role: "Cepheid variables",
    era: "1868–1921",
    img: "assets/physicists/henrietta-leavitt.webp",
    wiki: "https://en.wikipedia.org/wiki/Henrietta_Swan_Leavitt",
    blurb: "Found the Cepheid period–luminosity relation: a key rung of the cosmic distance ladder.",
    facts: [
      "Turned variable stars into reliable distance indicators.",
      "Made galaxy-scale distance measurement possible.",
      "A triumph of careful data analysis."
    ],
    theory: 78, experiment: 90, maths: 82, influence: 92, weirdness: 70
  },
  {
    name: "Hippolyte Fizeau",
    role: "Speed of light measurements",
    era: "1819–1896",
    img: "assets/physicists/hippolyte-fizeau.webp",
    wiki: "https://en.wikipedia.org/wiki/Hippolyte_Fizeau",
    blurb: "Early terrestrial measurement of c; studied light in moving media.",
    facts: [
      "Measured c using a toothed-wheel method.",
      "Did classic experiments on light in moving water.",
      "Precision measurement pushing theory forward."
    ],
    theory: 68, experiment: 92, maths: 70, influence: 78, weirdness: 62
  },
  {
    name: "Isaac Newton",
    role: "Classical mechanics, gravity",
    era: "1643–1727",
    img: "assets/physicists/isaac-newton.webp",
    wiki: "https://en.wikipedia.org/wiki/Isaac_Newton",
    blurb: "Built the foundations of mechanics and gravity; transformed optics and maths.",
    facts: [
      "Co-invented calculus (independently of Leibniz).",
      "Worked at the Royal Mint chasing counterfeiters.",
      "Prism experiments showed white light contains colours."
    ],
    theory: 97, experiment: 70, maths: 98, influence: 100, weirdness: 92
  },
  {
    name: "James Clerk Maxwell",
    role: "Electromagnetism",
    era: "1831–1879",
    img: "assets/physicists/james-clerk-maxwell.webp",
    wiki: "https://en.wikipedia.org/wiki/James_Clerk_Maxwell",
    blurb: "Unified electricity and magnetism; predicted electromagnetic waves (light).",
    facts: [
      "Maxwell’s equations imply light is an electromagnetic wave.",
      "Key contributions to statistical physics.",
      "Did early work in colour photography."
    ],
    theory: 96, experiment: 45, maths: 96, influence: 98, weirdness: 70
  },
  {
    name: "J. J. Thomson",
    role: "Electron discovery",
    era: "1856–1940",
    img: "assets/physicists/jj-thomson.webp",
    wiki: "https://en.wikipedia.org/wiki/J._J._Thomson",
    blurb: "Identified the electron using cathode rays; reshaped atomic theory.",
    facts: [
      "Measured e/m for the electron from cathode rays.",
      "Proposed the ‘plum pudding’ model (historically important).",
      "Led the Cavendish Laboratory during a golden era."
    ],
    theory: 80, experiment: 92, maths: 78, influence: 90, weirdness: 60
  },
  {
    name: "Jocelyn Bell Burnell",
    role: "Pulsars",
    era: "b. 1943",
    img: "assets/physicists/jocelyn-bell-burnell.webp",
    wiki: "https://en.wikipedia.org/wiki/Jocelyn_Bell_Burnell",
    blurb: "Discovered the first pulsars as a student, transforming astrophysics.",
    facts: [
      "First pulsar signal was nicknamed ‘LGM’.",
      "Pulsars are rotating neutron stars emitting beams.",
      "A major advocate for fairness and inclusion in science."
    ],
    theory: 85, experiment: 95, maths: 84, influence: 88, weirdness: 76
  },
  {
    name: "Johannes Kepler",
    role: "Planetary motion",
    era: "1571–1630",
    img: "assets/physicists/johannes-kepler.webp",
    wiki: "https://en.wikipedia.org/wiki/Johannes_Kepler",
    blurb: "Found empirical laws of planetary motion using Tycho Brahe’s data.",
    facts: [
      "Planets move in ellipses, not circles.",
      "His laws helped pave the way to Newton’s gravity.",
      "A victory of theory fitting precise observations."
    ],
    theory: 90, experiment: 55, maths: 87, influence: 90, weirdness: 82
  },
  {
    name: "John Bell",
    role: "Bell’s theorem",
    era: "1928–1990",
    img: "assets/physicists/john-bell.webp",
    wiki: "https://en.wikipedia.org/wiki/John_Stewart_Bell",
    blurb: "Made quantum entanglement experimentally testable via Bell inequalities.",
    facts: [
      "Bell inequalities test ‘local realism’.",
      "Experiments support quantum entanglement.",
      "A cornerstone of quantum information thinking."
    ],
    theory: 92, experiment: 45, maths: 92, influence: 88, weirdness: 95
  },
  {
    name: "John von Neumann",
    role: "Maths, quantum, computing",
    era: "1903–1957",
    img: "assets/physicists/john-von-neumann.webp",
    wiki: "https://en.wikipedia.org/wiki/John_von_Neumann",
    blurb: "Foundational to quantum formalism and modern computer architecture.",
    facts: [
      "Von Neumann architecture shaped how computers are built.",
      "Contributed deeply to quantum foundations.",
      "Famously quick and powerful mental calculation."
    ],
    theory: 92, experiment: 25, maths: 100, influence: 96, weirdness: 78
  },
  {
    name: "Katherine Johnson",
    role: "Orbital mechanics (NASA)",
    era: "1918–2020",
    img: "assets/physicists/katherine-johnson.webp",
    wiki: "https://en.wikipedia.org/wiki/Katherine_Johnson",
    blurb: "Calculated mission-critical trajectories; master of applied maths under pressure.",
    facts: [
      "Verified crucial flight and re-entry calculations.",
      "Helped make early crewed spaceflight reliable.",
      "A symbol of mathematical excellence."
    ],
    theory: 82, experiment: 25, maths: 89, influence: 90, weirdness: 68
  },
  {
    name: "Leonard Susskind",
    role: "String theory, holography",
    era: "b. 1940",
    img: "assets/physicists/leonard-susskind.webp",
    wiki: "https://en.wikipedia.org/wiki/Leonard_Susskind",
    blurb: "String theory pioneer; major voice on holography and black hole information.",
    facts: [
      "Helped shape modern string theory.",
      "Key figure in holographic ideas connecting gravity and quantum theory.",
      "Known for unusually clear teaching."
    ],
    theory: 92, experiment: 30, maths: 90, influence: 86, weirdness: 87
  },
  {
    name: "Lise Meitner",
    role: "Nuclear fission",
    era: "1878–1968",
    img: "assets/physicists/lise-meitner.webp",
    wiki: "https://en.wikipedia.org/wiki/Lise_Meitner",
    blurb: "Helped explain nuclear fission; a major nuclear physicist working under harsh conditions.",
    facts: [
      "Key to the interpretation of fission.",
      "Worked in exile after fleeing Nazi Germany.",
      "Element meitnerium honours her."
    ],
    theory: 88, experiment: 90, maths: 82, influence: 87, weirdness: 73
  },
  {
    name: "Marie Curie",
    role: "Radioactivity",
    era: "1867–1934",
    img: "assets/physicists/marie-curie.webp",
    wiki: "https://en.wikipedia.org/wiki/Marie_Curie",
    blurb: "Pioneer of radioactivity; won Nobel Prizes in Physics and Chemistry.",
    facts: [
      "First person to win two Nobels in different sciences.",
      "Helped develop mobile X-ray units in WWI.",
      "Some lab notebooks remain radioactive."
    ],
    theory: 88, experiment: 97, maths: 82, influence: 95, weirdness: 72
  },
  {
    name: "Max Born",
    role: "Quantum foundations",
    era: "1882–1970",
    img: "assets/physicists/max-born.webp",
    wiki: "https://en.wikipedia.org/wiki/Max_Born",
    blurb: "The Born rule links wavefunctions to probabilities — essential for predictions.",
    facts: [
      "The Born rule converts amplitudes into measurable probabilities.",
      "Mentored and influenced many major physicists.",
      "Helped make quantum theory operational."
    ],
    theory: 88, experiment: 35, maths: 90, influence: 89, weirdness: 83
  },
  {
    name: "Max Planck",
    role: "Quantum theory",
    era: "1858–1947",
    img: "assets/physicists/max-planck.webp",
    wiki: "https://en.wikipedia.org/wiki/Max_Planck",
    blurb: "Introduced energy quantisation to explain black-body radiation — quantum era begins.",
    facts: [
      "Quantisation solved the black-body spectrum problem.",
      "Planck units set natural scales in physics.",
      "Initially saw quanta as a mathematical device."
    ],
    theory: 94, experiment: 35, maths: 88, influence: 93, weirdness: 76
  },
  {
    name: "Michael Faraday",
    role: "Induction, fields",
    era: "1791–1867",
    img: "assets/physicists/michael-faraday.webp",
    wiki: "https://en.wikipedia.org/wiki/Michael_Faraday",
    blurb: "Experimental genius; discovered induction and advanced the field concept.",
    facts: [
      "Induction underpins electric generators.",
      "Introduced field-line thinking.",
      "Minimal formal maths; immense intuition."
    ],
    theory: 78, experiment: 99, maths: 60, influence: 94, weirdness: 78
  },
  {
    name: "Murray Gell-Mann",
    role: "Quarks, particle classification",
    era: "1929–2019",
    img: "assets/physicists/murray-gell-mann.webp",
    wiki: "https://en.wikipedia.org/wiki/Murray_Gell-Mann",
    blurb: "Introduced quarks to tame the particle zoo; ‘Eightfold Way’ organiser.",
    facts: [
      "Quark model simplified hadron chaos.",
      "Helped organise particles via symmetry.",
      "A major architect of modern particle language."
    ],
    theory: 89, experiment: 25, maths: 92, influence: 89, weirdness: 83
  },
  {
    name: "Niels Bohr",
    role: "Atomic structure, interpretation",
    era: "1885–1962",
    img: "assets/physicists/niels-bohr.webp",
    wiki: "https://en.wikipedia.org/wiki/Niels_Bohr",
    blurb: "Bohr model explained spectra; major voice on measurement and complementarity.",
    facts: [
      "Quantised energy levels explained hydrogen spectra.",
      "Complementarity shaped quantum interpretation.",
      "Built a major centre for quantum theory."
    ],
    theory: 94, experiment: 55, maths: 86, influence: 92, weirdness: 80
  },
  {
    name: "Nikola Tesla",
    role: "AC power, invention",
    era: "1856–1943",
    img: "assets/physicists/nikola-tesla.webp",
    wiki: "https://en.wikipedia.org/wiki/Nikola_Tesla",
    blurb: "Electrical invention icon; AC power and engineering imagination (plus myth magnet).",
    facts: [
      "AC power transmission owes him a lot.",
      "Worked on motors, coils, and wireless concepts.",
      "A public legend grew around his persona."
    ],
    theory: 70, experiment: 96, maths: 82, influence: 90, weirdness: 99
  },
  {
    name: "Paul Dirac",
    role: "Relativistic quantum theory",
    era: "1902–1984",
    img: "assets/physicists/paul-dirac.webp",
    wiki: "https://en.wikipedia.org/wiki/Paul_Dirac",
    blurb: "Unified quantum and relativity; predicted antimatter; icon of mathematical elegance.",
    facts: [
      "Dirac equation predicted antimatter.",
      "Helped found the language of quantum field theory.",
      "Famous for minimal words and maximal precision."
    ],
    theory: 96, experiment: 30, maths: 99, influence: 90, weirdness: 90
  },
  {
    name: "Richard Feynman",
    role: "QED, diagrams, teaching",
    era: "1918–1988",
    img: "assets/physicists/richard-feynman.webp",
    wiki: "https://en.wikipedia.org/wiki/Richard_Feynman",
    blurb: "Quantum electrodynamics and Feynman diagrams; legendary intuition and teaching.",
    facts: [
      "Diagrams are visual bookkeeping for interactions.",
      "Helped explain QED with extraordinary accuracy.",
      "Known for sharp, playful problem-solving."
    ],
    theory: 93, experiment: 70, maths: 90, influence: 96, weirdness: 92
  },
  {
    name: "Robert Millikan",
    role: "Elementary charge",
    era: "1868–1953",
    img: "assets/physicists/robert-millikan.webp",
    wiki: "https://en.wikipedia.org/wiki/Robert_Andrews_Millikan",
    blurb: "Oil-drop experiment measured the elementary charge and showed quantisation clearly.",
    facts: [
      "Oil drops gave a clean value of e.",
      "Helped establish key constants of nature.",
      "A classic of careful experimental design."
    ],
    theory: 72, experiment: 96, maths: 72, influence: 84, weirdness: 58
  },
  {
    name: "Rosalind Franklin",
    role: "X-ray crystallography",
    era: "1920–1958",
    img: "assets/physicists/rosalind-franklin.webp",
    wiki: "https://en.wikipedia.org/wiki/Rosalind_Franklin",
    blurb: "Exceptional diffraction work; pivotal to molecular structure determination.",
    facts: [
      "X-ray diffraction demands precision and interpretation.",
      "Her methods were notably rigorous.",
      "A major influence on structural biology’s rise."
    ],
    theory: 80, experiment: 96, maths: 82, influence: 90, weirdness: 66
  },
  {
    name: "Satyendra Nath Bose",
    role: "Quantum statistics",
    era: "1894–1974",
    img: "assets/physicists/satyendra-nath-bose.webp",
    wiki: "https://en.wikipedia.org/wiki/Satyendra_Nath_Bose",
    blurb: "Bose–Einstein statistics describe bosons sharing quantum states; bosons are named after him.",
    facts: [
      "Bosons are named after Bose.",
      "Bose–Einstein statistics changed quantum counting.",
      "Led to Bose–Einstein condensates."
    ],
    theory: 88, experiment: 30, maths: 94, influence: 86, weirdness: 82
  },
  {
    name: "Stephen Hawking",
    role: "Black holes, cosmology",
    era: "1942–2018",
    img: "assets/physicists/stephen-hawking.webp",
    wiki: "https://en.wikipedia.org/wiki/Stephen_Hawking",
    blurb: "Predicted black hole radiation; brought cosmology to the public with rare clarity.",
    facts: [
      "Hawking radiation implies black holes can evaporate (in theory).",
      "Worked on singularities and early-universe cosmology.",
      "A cultural symbol of theoretical physics."
    ],
    theory: 90, experiment: 30, maths: 92, influence: 95, weirdness: 88
  },
  {
    name: "Steven Weinberg",
    role: "Electroweak theory",
    era: "1933–2021",
    img: "assets/physicists/steven-weinberg.webp",
    wiki: "https://en.wikipedia.org/wiki/Steven_Weinberg",
    blurb: "Electroweak unification co-architect; also wrote famously clear physics texts.",
    facts: [
      "Shared the Nobel Prize for electroweak unification.",
      "Wrote influential books shaping how physics is learned.",
      "Known for clarity and intellectual seriousness."
    ],
    theory: 90, experiment: 20, maths: 92, influence: 90, weirdness: 70
  },
  {
    name: "Subrahmanyan Chandrasekhar",
    role: "Stellar structure",
    era: "1910–1995",
    img: "assets/physicists/subrahmanyan-chandrasekhar.webp",
    wiki: "https://en.wikipedia.org/wiki/Subrahmanyan_Chandrasekhar",
    blurb: "Chandrasekhar limit predicts when white dwarfs collapse; master of stellar physics.",
    facts: [
      "Chandrasekhar limit is central to supernova physics.",
      "Early work faced harsh criticism, later vindicated.",
      "Wrote famously rigorous texts."
    ],
    theory: 94, experiment: 20, maths: 97, influence: 88, weirdness: 80
  },
  {
    name: "Vera Rubin",
    role: "Dark matter evidence",
    era: "1928–2016",
    img: "assets/physicists/vera-rubin.webp",
    wiki: "https://en.wikipedia.org/wiki/Vera_Rubin",
    blurb: "Galaxy rotation curves strongly supported the existence of dark matter.",
    facts: [
      "Rotation curves didn’t match visible mass.",
      "Forced cosmology to confront missing matter.",
      "Helped reshape modern astrophysics."
    ],
    theory: 86, experiment: 94, maths: 82, influence: 90, weirdness: 79
  },
  {
    name: "Werner Heisenberg",
    role: "Quantum mechanics",
    era: "1901–1976",
    img: "assets/physicists/werner-heisenberg.webp",
    wiki: "https://en.wikipedia.org/wiki/Werner_Heisenberg",
    blurb: "Matrix mechanics and the uncertainty principle — limits built into nature.",
    facts: [
      "Uncertainty is not just ‘bad equipment’.",
      "Matrix mechanics was an early complete formulation.",
      "Central founder of quantum theory."
    ],
    theory: 95, experiment: 35, maths: 90, influence: 90, weirdness: 88
  },
  {
    name: "Wolfgang Pauli",
    role: "Exclusion principle",
    era: "1900–1958",
    img: "assets/physicists/wolfgang-pauli.webp",
    wiki: "https://en.wikipedia.org/wiki/Wolfgang_Pauli",
    blurb: "Exclusion principle explains atomic structure; proposed the neutrino to rescue conservation.",
    facts: [
      "Exclusion principle explains shells and chemistry.",
      "Proposed the neutrino to fix beta decay accounting.",
      "‘Pauli effect’ jokes blamed him for broken kit."
    ],
    theory: 94, experiment: 30, maths: 92, influence: 88, weirdness: 96
  },
{
  name:"Archimedes",
  role:"Mechanics, buoyancy",
  era:"c. 287–212 BCE",
  img:"assets/physicists/archimedes.webp",
  wiki:"https://en.wikipedia.org/wiki/Archimedes",
  blurb:"A giant of ancient maths and mechanics; buoyancy and levers done properly.",
  facts:[
    "Archimedes’ principle links upthrust to displaced fluid weight.",
    "Turned geometry into physics before ‘physics’ existed.",
    "Legends aside, his real work is even cooler than the stories."
  ],
  theory:92, experiment:85, maths:98, influence:90, weirdness:80
},
{
  name:"Euclid",
  role:"Geometry (foundation)",
  era:"c. 300 BCE",
  img:"assets/physicists/euclid.webp",
  wiki:"https://en.wikipedia.org/wiki/Euclid",
  blurb:"Geometry’s rulebook; the language later physics leaned on heavily.",
  facts:[
    "Euclid’s Elements shaped mathematical thinking for ~2000 years.",
    "Optics was also tackled geometrically in antiquity.",
    "Physics loves clean axioms — Euclid set the template."
  ],
  theory:85, experiment:20, maths:99, influence:95, weirdness:65
},
{
  name:"Aristotle",
  role:"Natural philosophy",
  era:"384–322 BCE",
  img:"assets/physicists/aristotle.webp",
  wiki:"https://en.wikipedia.org/wiki/Aristotle",
  blurb:"Wrong on plenty of physics — but hugely influential in framing the questions.",
  facts:[
    "His ideas dominated European thought for centuries.",
    "Galileo and Newton partly define themselves by breaking from him.",
    "A reminder that ‘influence’ isn’t the same as ‘being right’."
  ],
  theory:70, experiment:25, maths:35, influence:95, weirdness:72
},
{
  name:"Ptolemy",
  role:"Astronomy, models",
  era:"c. 100–170",
  img:"assets/physicists/ptolemy.webp",
  wiki:"https://en.wikipedia.org/wiki/Ptolemy",
  blurb:"Geocentric model-maker; mathematically sophisticated even when the worldview was off.",
  facts:[
    "Epicycles were a serious attempt to match data.",
    "Shows how models can fit observations yet miss the underlying reality.",
    "Astronomy became quantitative long before telescopes."
  ],
  theory:78, experiment:35, maths:85, influence:90, weirdness:70
},
{
  name:"Ibn Sīnā (Avicenna)",
  role:"Natural philosophy",
  era:"980–1037",
  img:"assets/physicists/ibn-sina.webp",
  wiki:"https://en.wikipedia.org/wiki/Avicenna",
  blurb:"A polymath: philosophy, medicine, and serious thinking about nature and knowledge.",
  facts:[
    "One of history’s most influential scholars.",
    "Wrote on how we know things — that matters for science.",
    "Optics/refraction history is complex; he’s part of a broader chain."
  ],
  theory:82, experiment:30, maths:65, influence:92, weirdness:75
},
{
  name:"Ibn al-Haytham (Alhazen)",
  role:"Optics, scientific method",
  era:"965–1040",
  img:"assets/physicists/ibn-al-haytham.webp",
  wiki:"https://en.wikipedia.org/wiki/Ibn_al-Haytham",
  blurb:"Optics pioneer; pushed careful experimentation and reasoning about vision and light.",
  facts:[
    "Explained vision as light entering the eye (not rays leaving it).",
    "Did systematic optics experiments with lenses and apertures.",
    "A genuine early ‘scientific method’ vibe."
  ],
  theory:88, experiment:90, maths:82, influence:90, weirdness:78
},
{
  name:"Willebrord Snellius (Snell)",
  role:"Refraction (Snell’s law)",
  era:"1580–1626",
  img:"assets/physicists/willebrord-snellius.webp",
  wiki:"https://en.wikipedia.org/wiki/Willebrord_Snellius",
  blurb:"Name attached to the refraction law students meet early — angles and media behaving.",
  facts:[
    "Snell’s law links angles via refractive index.",
    "A cornerstone of lenses, fibres, and optical design.",
    "Refraction law has earlier roots too — history is a relay race."
  ],
  theory:80, experiment:55, maths:75, influence:88, weirdness:60
},
{
  name:"Thomas Young",
  role:"Interference, wave optics",
  era:"1773–1829",
  img:"assets/physicists/thomas-young.webp",
  wiki:"https://en.wikipedia.org/wiki/Thomas_Young_(scientist)",
  blurb:"Double-slit interference made waves hard to deny; also did colour vision theory.",
  facts:[
    "Young’s double-slit is the poster child for interference.",
    "Helped revive the wave theory of light.",
    "A real bridge between classical optics and modern physics."
  ],
  theory:88, experiment:78, maths:85, influence:92, weirdness:77
},
{
  name:"Amedeo Avogadro",
  role:"Molecular counting",
  era:"1776–1856",
  img:"assets/physicists/amedeo-avogadro.webp",
  wiki:"https://en.wikipedia.org/wiki/Amedeo_Avogadro",
  blurb:"Linked macroscopic gas volumes to microscopic particle numbers.",
  facts:["Avogadro’s law underpins the mole.","Equal volumes of gas contain equal numbers of molecules.","Vital for chemistry–physics crossover."],
  theory:85, experiment:45, maths:80, influence:90, weirdness:65
},
{
  name:"James Prescott Joule",
  role:"Energy & work",
  era:"1818–1889",
  img:"assets/physicists/james-prescott-joule.webp",
  wiki:"https://en.wikipedia.org/wiki/James_Prescott_Joule",
  blurb:"Showed that heat and work are interchangeable forms of energy.",
  facts:["Measured the mechanical equivalent of heat.","Energy conservation became quantitative.","Bridges mechanics and thermodynamics."],
  theory:82, experiment:88, maths:75, influence:92, weirdness:60
},
{
  name:"James Watt",
  role:"Power & engines",
  era:"1736–1819",
  img:"assets/physicists/james-watt.webp",
  wiki:"https://en.wikipedia.org/wiki/James_Watt",
  blurb:"Improved steam engines and formalised the idea of power.",
  facts:["The watt measures power.","Efficiency mattered because fuel cost money.","Engineering drove physics forward."],
  theory:60, experiment:85, maths:55, influence:95, weirdness:45
},
{
  name:"André-Marie Ampère",
  role:"Electric currents",
  era:"1775–1836",
  img:"assets/physicists/andre-marie-ampere.webp",
  wiki:"https://en.wikipedia.org/wiki/André-Marie_Ampère",
  blurb:"Linked electricity and magnetism via current interactions.",
  facts:["Defined current as a measurable quantity.","Ampère’s law is central to EM.","The ampere is named after him."],
  theory:85, experiment:70, maths:82, influence:90, weirdness:60
},
{
  name:"Georg Simon Ohm",
  role:"Electric circuits",
  era:"1789–1854",
  img:"assets/physicists/georg-simon-ohm.webp",
  wiki:"https://en.wikipedia.org/wiki/Georg_Ohm",
  blurb:"Discovered the linear relationship between voltage, current and resistance.",
  facts:["V = IR is empirically grounded.","Initially dismissed by contemporaries.","Every circuit student meets Ohm."],
  theory:75, experiment:80, maths:70, influence:95, weirdness:55
},
{
  name:"Joseph Fourier",
  role:"Heat & waves",
  era:"1768–1830",
  img:"assets/physicists/joseph-fourier.webp",
  wiki:"https://en.wikipedia.org/wiki/Joseph_Fourier",
  blurb:"Showed that complex behaviour can be decomposed into simple waves.",
  facts:["Fourier series appear everywhere.","Heat diffusion links to wave maths.","Vital in modern signal analysis."],
  theory:90, experiment:60, maths:95, influence:92, weirdness:75
},
{
  name:"Heinrich Lenz",
  role:"Electromagnetic induction",
  era:"1804–1865",
  img:"assets/physicists/heinrich-lenz.webp",
  wiki:"https://en.wikipedia.org/wiki/Heinrich_Lenz",
  blurb:"Explained why induced currents oppose their cause.",
  facts:["Lenz’s law preserves energy.","Crucial for generators.","Stops physics from cheating."],
  theory:78, experiment:75, maths:65, influence:88, weirdness:50
},
{
  name:"Wilhelm Weber",
  role:"Electromagnetic measurement",
  era:"1804–1891",
  img:"assets/physicists/wilhelm-weber.webp",
  wiki:"https://en.wikipedia.org/wiki/Wilhelm_Eduard_Weber",
  blurb:"Helped place electromagnetism on a quantitative footing.",
  facts:["Worked closely with Gauss.","Early EM unit systems.","Bridges theory and instrumentation."],
  theory:75, experiment:70, maths:70, influence:80, weirdness:55
},
{
  name:"Blaise Pascal",
  role:"Pressure & fluids",
  era:"1623–1662",
  img:"assets/physicists/blaise-pascal.webp",
  wiki:"https://en.wikipedia.org/wiki/Blaise_Pascal",
  blurb:"Explored pressure transmission and atmospheric effects.",
  facts:["Pascal’s principle governs hydraulics.","Pressure depends on depth.","Unit of pressure named after him."],
  theory:75, experiment:70, maths:80, influence:90, weirdness:60
},

// ===== Gases, thermo, fluids =====
{
  name:"Robert Boyle",
  role:"Gas laws",
  era:"1627–1691",
  img:"assets/physicists/robert-boyle.webp",
  wiki:"https://en.wikipedia.org/wiki/Robert_Boyle",
  blurb:"Showed pressure and volume are inversely related.",
  facts:["Boyle’s law is empirical.","Early modern experimentalist.","Key to kinetic theory later."],
  theory:65, experiment:85, maths:60, influence:90, weirdness:50
},
{
  name:"Jacques Charles",
  role:"Gas laws",
  era:"1746–1823",
  img:"assets/physicists/jacques-charles.webp",
  wiki:"https://en.wikipedia.org/wiki/Jacques_Charles",
  blurb:"Linked gas volume to temperature.",
  facts:["Leads naturally to absolute zero.","Important for ideal gas law.","Often taught via graphs."],
  theory:60, experiment:75, maths:55, influence:85, weirdness:45
},
{
  name:"Joseph Louis Gay-Lussac",
  role:"Gas laws",
  era:"1778–1850",
  img:"assets/physicists/joseph-louis-gay-lussac.webp",
  wiki:"https://en.wikipedia.org/wiki/Joseph_Louis_Gay-Lussac",
  blurb:"Related gas pressure to temperature at constant volume.",
  facts:["Completes the gas-law triad.","Important for real gases.","Strong experimental focus."],
  theory:60, experiment:80, maths:55, influence:85, weirdness:45
},
{
  name:"Hermann von Helmholtz",
  role:"Energy conservation",
  era:"1821–1894",
  img:"assets/physicists/hermann-von-helmholtz.webp",
  wiki:"https://en.wikipedia.org/wiki/Hermann_von_Helmholtz",
  blurb:"Unified energy ideas across physics.",
  facts:["Energy as a universal currency.","Bridged physiology and physics.","Deeply influential thinker."],
  theory:85, experiment:65, maths:80, influence:88, weirdness:65
},
{
  name:"Daniel Bernoulli",
  role:"Fluid dynamics",
  era:"1700–1782",
  img:"assets/physicists/daniel-bernoulli.webp",
  wiki:"https://en.wikipedia.org/wiki/Daniel_Bernoulli",
  blurb:"Linked pressure, speed and height in flowing fluids.",
  facts:["Bernoulli’s principle explains lift.","Energy in moving fluids.","Still used daily."],
  theory:80, experiment:70, maths:75, influence:90, weirdness:60
},
{
  name:"Ludwig Boltzmann",
  role:"Statistical mechanics",
  era:"1844–1906",
  img:"assets/physicists/ludwig-boltzmann.webp",
  wiki:"https://en.wikipedia.org/wiki/Ludwig_Boltzmann",
  blurb:"Explained entropy using probability and microstates.",
  facts:["Entropy links to disorder.","Defended atomic theory.","Statistical thinking revolutionised physics."],
  theory:92, experiment:45, maths:94, influence:92, weirdness:85
},

// ===== Big thinkers & optics / quantum bridges =====
{
  name:"J. Robert Oppenheimer",
  role:"Theoretical & nuclear physics",
  era:"1904–1967",
  img:"assets/physicists/j-robert-oppenheimer.webp",
  wiki:"https://en.wikipedia.org/wiki/J._Robert_Oppenheimer",
  blurb:"Led the Manhattan Project and shaped post-war physics culture.",
  facts:["Brilliant theorist.","Complex historical figure.","Shows physics is human."],
  theory:88, experiment:40, maths:85, influence:95, weirdness:70
},
{
  name:"Roger Penrose",
  role:"Mathematical physics",
  era:"b. 1931",
  img:"assets/physicists/roger-penrose.webp",
  wiki:"https://en.wikipedia.org/wiki/Roger_Penrose",
  blurb:"Used geometry to understand spacetime and gravity.",
  facts:["Singularity theorems.","Deep maths–physics crossover.","Not afraid of bold ideas."],
  theory:95, experiment:20, maths:98, influence:85, weirdness:90
},
{
  name:"Augustin-Jean Fresnel",
  role:"Wave optics",
  era:"1788–1827",
  img:"assets/physicists/augustin-jean-fresnel.webp",
  wiki:"https://en.wikipedia.org/wiki/Augustin-Jean_Fresnel",
  blurb:"Made diffraction and interference unavoidable.",
  facts:["Explained fringe patterns.","Strengthened wave theory.","Optics became quantitative."],
  theory:88, experiment:75, maths:85, influence:90, weirdness:70
},
{
  name:"Lord Rayleigh",
  role:"Waves & scattering",
  era:"1842–1919",
  img:"assets/physicists/lord-rayleigh.webp",
  wiki:"https://en.wikipedia.org/wiki/John_William_Strutt,_3rd_Baron_Rayleigh",
  blurb:"Explained why the sky is blue.",
  facts:["Rayleigh scattering ∝ 1/λ⁴.","Worked across physics.","Elegant analysis."],
  theory:85, experiment:70, maths:85, influence:88, weirdness:75
},
{
  name:"George Gabriel Stokes",
  role:"Fluids & waves",
  era:"1819–1903",
  img:"assets/physicists/george-gabriel-stokes.webp",
  wiki:"https://en.wikipedia.org/wiki/George_Gabriel_Stokes",
  blurb:"Unified fluid flow and wave attenuation.",
  facts:["Stokes’ law governs drag.","Important in optics.","Connects maths to reality."],
  theory:80, experiment:65, maths:85, influence:85, weirdness:55
},
{
  name:"Albert Michelson",
  role:"Interferometry",
  era:"1852–1931",
  img:"assets/physicists/albert-michelson.webp",
  wiki:"https://en.wikipedia.org/wiki/Albert_A._Michelson",
  blurb:"Measured light with unprecedented precision.",
  facts:["Michelson–Morley experiment.","Precision matters.","Null results can be powerful."],
  theory:72, experiment:90, maths:70, influence:92, weirdness:65
},
{
  name:"Louis de Broglie",
  role:"Wave–particle duality",
  era:"1892–1987",
  img:"assets/physicists/louis-de-broglie.webp",
  wiki:"https://en.wikipedia.org/wiki/Louis_de_Broglie",
  blurb:"Proposed that matter has wave properties.",
  facts:["Electrons have wavelengths.","Inspired Schrödinger.","Quantum bridge figure."],
  theory:90, experiment:45, maths:85, influence:90, weirdness:80
},
{
  name:"Hideki Yukawa",
  role:"Particle forces",
  era:"1907–1981",
  img:"assets/physicists/hideki-yukawa.webp",
  wiki:"https://en.wikipedia.org/wiki/Hideki_Yukawa",
  blurb:"Predicted force-carrying particles in nuclei.",
  facts:["Mesons mediate forces.","Early quantum field ideas.","Nobel Prize winner."],
  theory:88, experiment:35, maths:85, influence:85, weirdness:70
},
{
  name:"Wilhelm Röntgen",
  role:"X-rays",
  era:"1845–1923",
  img:"assets/physicists/wilhelm-rontgen.webp",
  wiki:"https://en.wikipedia.org/wiki/Wilhelm_R%C3%B6ntgen",
  blurb:"Discovered penetrating radiation accidentally.",
  facts:["First Nobel Prize in Physics.","Medical imaging revolution.","Didn’t patent his discovery."],
  theory:68, experiment:90, maths:60, influence:95, weirdness:65
},
{
  name:"Henri Becquerel",
  role:"Radioactivity",
  era:"1852–1908",
  img:"assets/physicists/henri-becquerel.webp",
  wiki:"https://en.wikipedia.org/wiki/Henri_Becquerel",
  blurb:"Discovered natural radioactivity, revealing that atoms are not indivisible.",
  facts:[
    "Radioactivity was discovered accidentally using uranium salts.",
    "Showed radiation did not require external energy input.",
    "Set the stage for Curie, Rutherford, and nuclear physics."
  ],
  theory:70,
  experiment:90,
  maths:55,
  influence:95,
  weirdness:65
},
{
  name: "Archimedes",
  img: "assets/physicists/archimedes.webp",
  role: "Mathematician & Natural Philosopher",
  era: "Ancient Greece (c. 287–212 BCE)",

  theory: 92,
  experiment: 70,
  maths: 98,
  influence: 96,
  weirdness: 80,

  blurb: "The greatest scientist of antiquity. Laid the foundations of mechanics, hydrostatics, and mathematical physics with astonishing rigour — centuries ahead of his time.",

  facts: [
    "Derived the law of buoyancy while bathing — allegedly shouting 'Eureka!' and running naked through Syracuse.",
    "Calculated areas and volumes using infinitesimal-style arguments nearly 2,000 years before calculus.",
    "Designed war machines that reportedly repelled Roman invasions of Syracuse.",
    "Considered theoretical understanding more important than practical application — a very modern attitude."
  ],

  wiki: "https://en.wikipedia.org/wiki/Archimedes"
}

];

