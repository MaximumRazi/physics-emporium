// cards-data.js
// One object per physicist. Portraits live in assets/physicists/<slug>.webp
// Exposes: window.ALL_CARDS = [...]
// Stats are 0-100: theory, experiment, maths, influence, weirdness.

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
    blurb: "Reorganised the Harvard stellar classes into the OBAFGKM sequence still used today.",
    facts: [
      "Classified around 350,000 stars by their spectra.",
      "Her ordering turned out to be a temperature sequence, hottest (O) to coolest (M).",
      "The first woman to receive an honorary doctorate from Oxford."
    ],
    theory: 70, experiment: 92, maths: 75, influence: 86, weirdness: 72
  },
  {
    name: "Chen-Ning Yang",
    role: "Gauge theory, parity",
    era: "1922–2025",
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
      "Parity conservation was once believed to hold for every interaction.",
      "Her 1956 cobalt-60 beta decay experiment showed the weak interaction violates it.",
      "Lee and Yang won the 1957 Nobel Prize for the prediction; she was left out."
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
      "Huygens’ principle treats every point on a wavefront as a source of secondary wavelets.",
      "Invented the pendulum clock in 1656, the most accurate clock of its age.",
      "Discovered Titan and correctly described Saturn’s rings."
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
    blurb: "Noether’s theorem ties symmetries to conservation laws: one of physics’ deepest bridges.",
    facts: [
      "Time-translation symmetry ↔ energy conservation.",
      "Space-translation symmetry ↔ momentum conservation.",
      "Rotational symmetry ↔ angular momentum conservation."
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
    blurb: "Interpreted Geiger and Marsden’s alpha scattering results: the atom has a tiny, dense, positive nucleus.",
    facts: [
      "Geiger and Marsden fired alpha particles at gold foil; about 1 in 8000 bounced back.",
      "Coined the term ‘half-life’ and named alpha and beta radiation.",
      "Won the 1908 Nobel Prize in Chemistry, to his amusement."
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
    blurb: "Explained how stars, including the Sun, release energy by fusing hydrogen into helium.",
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
    blurb: "Confirmed Maxwell’s electromagnetic waves in the lab: the birth of radio physics.",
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
    era: "1642–1727",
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
    blurb: "The Born rule links wavefunctions to probabilities: essential for every prediction.",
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
    blurb: "Introduced energy quantisation, E = hf, to explain black-body radiation: the quantum era begins.",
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
    blurb: "Combined quantum mechanics with special relativity for the electron; predicted antimatter.",
    facts: [
      "The Dirac equation predicted the positron, found by Anderson in 1932.",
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
      "Feynman diagrams are visual bookkeeping for particle interactions.",
      "QED’s predictions agree with experiment to better than one part in a billion.",
      "Showed the Challenger O-ring failure with a glass of iced water."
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
    blurb: "Matrix mechanics and the uncertainty principle: limits built into nature.",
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
    name: "Archimedes",
    role: "Mechanics, buoyancy",
    era: "c. 287–212 BCE",
    img: "assets/physicists/archimedes.webp",
    wiki: "https://en.wikipedia.org/wiki/Archimedes",
    blurb: "A giant of ancient maths and mechanics; buoyancy and levers done properly.",
    facts: [
      "Archimedes’ principle: upthrust equals the weight of fluid displaced.",
      "Gave the law of the lever and bounded π between 3 10/71 and 3 1/7.",
      "The ‘Eureka!’ bath story was written down two centuries after his death."
    ],
    theory: 92, experiment: 85, maths: 98, influence: 90, weirdness: 80
  },
  {
    name: "Euclid",
    role: "Geometry (foundation)",
    era: "c. 300 BCE",
    img: "assets/physicists/euclid.webp",
    wiki: "https://en.wikipedia.org/wiki/Euclid",
    blurb: "Geometry’s rulebook; the language later physics leaned on heavily.",
    facts: [
      "Euclid’s Elements shaped mathematical thinking for about 2000 years.",
      "Also wrote Optics, treating light as straight-line rays.",
      "Physics loves clean axioms; Euclid set the template."
    ],
    theory: 85, experiment: 20, maths: 99, influence: 95, weirdness: 65
  },
  {
    name: "Aristotle",
    role: "Natural philosophy",
    era: "384–322 BCE",
    img: "assets/physicists/aristotle.webp",
    wiki: "https://en.wikipedia.org/wiki/Aristotle",
    blurb: "Wrong on plenty of physics, but hugely influential in framing the questions.",
    facts: [
      "His ideas dominated European thought for centuries.",
      "Galileo and Newton partly define themselves by breaking from him.",
      "A reminder that ‘influence’ isn’t the same as ‘being right’."
    ],
    theory: 70, experiment: 25, maths: 35, influence: 95, weirdness: 72
  },
  {
    name: "Ptolemy",
    role: "Astronomy, models",
    era: "c. 100–170",
    img: "assets/physicists/ptolemy.webp",
    wiki: "https://en.wikipedia.org/wiki/Ptolemy",
    blurb: "Geocentric model-maker; mathematically sophisticated even when the worldview was off.",
    facts: [
      "Epicycles were a serious attempt to match data.",
      "Shows how models can fit observations yet miss the underlying reality.",
      "Astronomy became quantitative long before telescopes."
    ],
    theory: 78, experiment: 35, maths: 85, influence: 90, weirdness: 70
  },
  {
    name: "Ibn Sīnā (Avicenna)",
    role: "Natural philosophy",
    era: "980–1037",
    img: "assets/physicists/ibn-sina.webp",
    wiki: "https://en.wikipedia.org/wiki/Avicenna",
    blurb: "A polymath: philosophy, medicine, and serious thinking about nature and knowledge.",
    facts: [
      "One of history’s most influential scholars.",
      "Wrote on how we come to know things, which matters for science.",
      "Argued that the speed of light must be finite."
    ],
    theory: 82, experiment: 30, maths: 65, influence: 92, weirdness: 75
  },
  {
    name: "Ibn al-Haytham (Alhazen)",
    role: "Optics, scientific method",
    era: "965–1040",
    img: "assets/physicists/ibn-al-haytham.webp",
    wiki: "https://en.wikipedia.org/wiki/Ibn_al-Haytham",
    blurb: "Optics pioneer; pushed careful experimentation and reasoning about vision and light.",
    facts: [
      "Explained vision as light entering the eye (not rays leaving it).",
      "Did systematic optics experiments with lenses and apertures.",
      "A genuine early ‘scientific method’ vibe."
    ],
    theory: 88, experiment: 90, maths: 82, influence: 90, weirdness: 78
  },
  {
    name: "Willebrord Snellius (Snell)",
    role: "Refraction (Snell’s law)",
    era: "1580–1626",
    img: "assets/physicists/willebrord-snellius.webp",
    wiki: "https://en.wikipedia.org/wiki/Willebrord_Snellius",
    blurb: "His name is on the refraction law every student meets: n₁ sin θ₁ = n₂ sin θ₂.",
    facts: [
      "Snell’s law links angles via refractive index.",
      "A cornerstone of lenses, fibres, and optical design.",
      "Ibn Sahl described the same law in 984, six centuries earlier."
    ],
    theory: 80, experiment: 55, maths: 75, influence: 88, weirdness: 60
  },
  {
    name: "Thomas Young",
    role: "Interference, wave optics",
    era: "1773–1829",
    img: "assets/physicists/thomas-young.webp",
    wiki: "https://en.wikipedia.org/wiki/Thomas_Young_(scientist)",
    blurb: "Double-slit interference made waves hard to deny; also did colour vision theory.",
    facts: [
      "Young’s double-slit is the poster child for interference.",
      "Helped revive the wave theory of light.",
      "A real bridge between classical optics and modern physics."
    ],
    theory: 88, experiment: 78, maths: 85, influence: 92, weirdness: 77
  },
  {
    name: "Amedeo Avogadro",
    role: "Molecular counting",
    era: "1776–1856",
    img: "assets/physicists/amedeo-avogadro.webp",
    wiki: "https://en.wikipedia.org/wiki/Amedeo_Avogadro",
    blurb: "Proposed that equal volumes of gas at the same temperature and pressure hold equal numbers of molecules.",
    facts: [
      "Avogadro’s hypothesis (1811) was largely ignored for about 50 years.",
      "The Avogadro constant, 6.02 × 10²³ mol⁻¹, was named after him later; he never measured it.",
      "He was first to distinguish clearly between atoms and molecules of a gas."
    ],
    theory: 85, experiment: 45, maths: 80, influence: 90, weirdness: 65
  },
  {
    name: "James Prescott Joule",
    role: "Energy & work",
    era: "1818–1889",
    img: "assets/physicists/james-prescott-joule.webp",
    wiki: "https://en.wikipedia.org/wiki/James_Prescott_Joule",
    blurb: "Showed that work and heating are interchangeable ways of transferring energy.",
    facts: [
      "Measured the mechanical equivalent of heat with a falling-weight paddle wheel.",
      "Joule heating: a current I in resistance R dissipates power I²R.",
      "A brewer by trade, he did much of his research at home."
    ],
    theory: 82, experiment: 88, maths: 75, influence: 92, weirdness: 60
  },
  {
    name: "James Watt",
    role: "Power & engines",
    era: "1736–1819",
    img: "assets/physicists/james-watt.webp",
    wiki: "https://en.wikipedia.org/wiki/James_Watt",
    blurb: "His separate condenser made steam engines far more efficient.",
    facts: [
      "Defined the horsepower to sell engines to mine owners.",
      "The SI unit of power, the watt, is one joule per second.",
      "His engines used about a quarter of the coal of Newcomen’s."
    ],
    theory: 60, experiment: 85, maths: 55, influence: 95, weirdness: 45
  },
  {
    name: "André-Marie Ampère",
    role: "Electric currents",
    era: "1775–1836",
    img: "assets/physicists/andre-marie-ampere.webp",
    wiki: "https://en.wikipedia.org/wiki/André-Marie_Ampère",
    blurb: "Showed that parallel currents attract or repel: the founder of electrodynamics.",
    facts: [
      "Two parallel wires carrying currents the same way attract.",
      "The ampere was defined from this force until 2019.",
      "Maxwell called him ‘the Newton of electricity’."
    ],
    theory: 85, experiment: 70, maths: 82, influence: 90, weirdness: 60
  },
  {
    name: "Georg Simon Ohm",
    role: "Electric circuits",
    era: "1789–1854",
    img: "assets/physicists/georg-simon-ohm.webp",
    wiki: "https://en.wikipedia.org/wiki/Georg_Ohm",
    blurb: "Found that the current through a metal conductor at constant temperature is proportional to the potential difference.",
    facts: [
      "Ohm’s law is I ∝ V; R = V/I defines resistance for any component.",
      "A filament lamp does not obey Ohm’s law because it heats up.",
      "His 1827 work was dismissed at first and cost him his teaching post."
    ],
    theory: 75, experiment: 80, maths: 70, influence: 95, weirdness: 55
  },
  {
    name: "Joseph Fourier",
    role: "Heat & waves",
    era: "1768–1830",
    img: "assets/physicists/joseph-fourier.webp",
    wiki: "https://en.wikipedia.org/wiki/Joseph_Fourier",
    blurb: "Showed that any repeating signal can be built from sine waves.",
    facts: [
      "Invented Fourier series to solve the equation for heat flow.",
      "Fourier analysis is behind MP3s, JPEGs and spectrum analysers.",
      "Was the first to suggest the atmosphere keeps the Earth warm (1820s)."
    ],
    theory: 90, experiment: 60, maths: 95, influence: 92, weirdness: 75
  },
  {
    name: "Heinrich Lenz",
    role: "Electromagnetic induction",
    era: "1804–1865",
    img: "assets/physicists/heinrich-lenz.webp",
    wiki: "https://en.wikipedia.org/wiki/Heinrich_Lenz",
    blurb: "The induced current always flows to oppose the change that causes it.",
    facts: [
      "Lenz’s law is a consequence of conservation of energy.",
      "Explains the minus sign in Faraday’s law, ε = −N dΦ/dt.",
      "A magnet dropped through a copper pipe falls slowly because of it."
    ],
    theory: 78, experiment: 75, maths: 65, influence: 88, weirdness: 50
  },
  {
    name: "Wilhelm Weber",
    role: "Electromagnetic measurement",
    era: "1804–1891",
    img: "assets/physicists/wilhelm-weber.webp",
    wiki: "https://en.wikipedia.org/wiki/Wilhelm_Eduard_Weber",
    blurb: "Put electromagnetism on a quantitative footing with precise absolute measurements.",
    facts: [
      "Built an electromagnetic telegraph with Gauss in 1833.",
      "The SI unit of magnetic flux, the weber, is named after him.",
      "With Kohlrausch, measured the ratio of electrical units that equals the speed of light."
    ],
    theory: 75, experiment: 70, maths: 70, influence: 80, weirdness: 55
  },
  {
    name: "Blaise Pascal",
    role: "Pressure & fluids",
    era: "1623–1662",
    img: "assets/physicists/blaise-pascal.webp",
    wiki: "https://en.wikipedia.org/wiki/Blaise_Pascal",
    blurb: "Showed that pressure applied to a confined fluid is transmitted equally throughout it.",
    facts: [
      "Pascal’s principle is the basis of hydraulic brakes and jacks.",
      "Had a barometer carried up a mountain to show air pressure falls with height.",
      "Built one of the first mechanical calculators, aged 19."
    ],
    theory: 75, experiment: 70, maths: 80, influence: 90, weirdness: 60
  },
  {
    name: "Robert Boyle",
    role: "Gas laws",
    era: "1627–1691",
    img: "assets/physicists/robert-boyle.webp",
    wiki: "https://en.wikipedia.org/wiki/Robert_Boyle",
    blurb: "For a fixed mass of gas at constant temperature, pressure is inversely proportional to volume.",
    facts: [
      "Boyle’s law: pV = constant at constant temperature.",
      "Used an air pump to show sound does not travel through a vacuum.",
      "A founder of the Royal Society."
    ],
    theory: 65, experiment: 85, maths: 60, influence: 90, weirdness: 50
  },
  {
    name: "Jacques Charles",
    role: "Gas laws",
    era: "1746–1823",
    img: "assets/physicists/jacques-charles.webp",
    wiki: "https://en.wikipedia.org/wiki/Jacques_Charles",
    blurb: "For a fixed mass of gas at constant pressure, volume is proportional to absolute temperature.",
    facts: [
      "Extrapolating his V–θ graph to zero volume points to absolute zero, −273 °C.",
      "Flew in the first hydrogen balloon in 1783.",
      "Never published his law; Gay-Lussac did, crediting him."
    ],
    theory: 60, experiment: 75, maths: 55, influence: 85, weirdness: 45
  },
  {
    name: "Joseph Louis Gay-Lussac",
    role: "Gas laws",
    era: "1778–1850",
    img: "assets/physicists/joseph-louis-gay-lussac.webp",
    wiki: "https://en.wikipedia.org/wiki/Joseph_Louis_Gay-Lussac",
    blurb: "Published the pressure law: at constant volume, pressure is proportional to absolute temperature.",
    facts: [
      "With Boyle’s and Charles’s laws, it combines into pV/T = constant for an ideal gas.",
      "Rose to 7000 m in a balloon to sample the upper air.",
      "Found that gases react in simple whole-number volume ratios."
    ],
    theory: 60, experiment: 80, maths: 55, influence: 85, weirdness: 45
  },
  {
    name: "Hermann von Helmholtz",
    role: "Energy conservation",
    era: "1821–1894",
    img: "assets/physicists/hermann-von-helmholtz.webp",
    wiki: "https://en.wikipedia.org/wiki/Hermann_von_Helmholtz",
    blurb: "Gave one of the first general statements of conservation of energy (1847).",
    facts: [
      "Argued that energy is never created or destroyed, only transferred.",
      "Measured the speed of nerve signals: about 30 m s⁻¹.",
      "Invented the ophthalmoscope to look inside the eye."
    ],
    theory: 85, experiment: 65, maths: 80, influence: 88, weirdness: 65
  },
  {
    name: "Daniel Bernoulli",
    role: "Fluid dynamics",
    era: "1700–1782",
    img: "assets/physicists/daniel-bernoulli.webp",
    wiki: "https://en.wikipedia.org/wiki/Daniel_Bernoulli",
    blurb: "Linked pressure, speed and height along a streamline in a moving fluid.",
    facts: [
      "Where a fluid speeds up, its pressure falls.",
      "Bernoulli alone does not explain lift: wings work by pushing air downwards.",
      "An early kinetic theory: gas pressure comes from molecules hitting the walls."
    ],
    theory: 80, experiment: 70, maths: 75, influence: 90, weirdness: 60
  },
  {
    name: "Ludwig Boltzmann",
    role: "Statistical mechanics",
    era: "1844–1906",
    img: "assets/physicists/ludwig-boltzmann.webp",
    wiki: "https://en.wikipedia.org/wiki/Ludwig_Boltzmann",
    blurb: "Explained entropy by counting the microscopic arrangements of a system.",
    facts: [
      "S = k ln W is carved on his tombstone in Vienna.",
      "The Boltzmann constant k links molecular energy to temperature.",
      "Defended the reality of atoms when many physicists doubted them."
    ],
    theory: 92, experiment: 45, maths: 94, influence: 92, weirdness: 85
  },
  {
    name: "J. Robert Oppenheimer",
    role: "Theoretical & nuclear physics",
    era: "1904–1967",
    img: "assets/physicists/j-robert-oppenheimer.webp",
    wiki: "https://en.wikipedia.org/wiki/J._Robert_Oppenheimer",
    blurb: "Theoretical physicist who directed the Los Alamos laboratory in the Manhattan Project.",
    facts: [
      "Predicted with Snyder in 1939 that massive stars can collapse into black holes.",
      "The Born–Oppenheimer approximation is still used throughout chemistry.",
      "Later opposed the hydrogen bomb and lost his security clearance."
    ],
    theory: 88, experiment: 40, maths: 85, influence: 95, weirdness: 70
  },
  {
    name: "Roger Penrose",
    role: "Mathematical physics",
    era: "b. 1931",
    img: "assets/physicists/roger-penrose.webp",
    wiki: "https://en.wikipedia.org/wiki/Roger_Penrose",
    blurb: "Used geometry to show that black hole formation is a robust prediction of general relativity.",
    facts: [
      "Shared the 2020 Nobel Prize in Physics for his singularity theorem.",
      "Penrose tilings cover a plane without ever repeating.",
      "With his father, popularised the ‘impossible’ Penrose triangle."
    ],
    theory: 95, experiment: 20, maths: 98, influence: 85, weirdness: 90
  },
  {
    name: "Augustin-Jean Fresnel",
    role: "Wave optics",
    era: "1788–1827",
    img: "assets/physicists/augustin-jean-fresnel.webp",
    wiki: "https://en.wikipedia.org/wiki/Augustin-Jean_Fresnel",
    blurb: "Built the mathematical wave theory that explained diffraction and interference.",
    facts: [
      "The Poisson spot, meant to ridicule his theory, was observed and confirmed it.",
      "Showed light is a transverse wave, explaining polarisation.",
      "The Fresnel lens transformed lighthouses."
    ],
    theory: 88, experiment: 75, maths: 85, influence: 90, weirdness: 70
  },
  {
    name: "Lord Rayleigh",
    role: "Waves & scattering",
    era: "1842–1919",
    img: "assets/physicists/lord-rayleigh.webp",
    wiki: "https://en.wikipedia.org/wiki/John_William_Strutt,_3rd_Baron_Rayleigh",
    blurb: "Explained why the sky is blue and discovered argon.",
    facts: [
      "Rayleigh scattering intensity is proportional to 1/λ⁴, so blue scatters most.",
      "Won the 1904 Nobel Prize in Physics for discovering argon.",
      "The Rayleigh criterion sets the smallest angle a telescope can resolve."
    ],
    theory: 85, experiment: 70, maths: 85, influence: 88, weirdness: 75
  },
  {
    name: "George Gabriel Stokes",
    role: "Fluids & waves",
    era: "1819–1903",
    img: "assets/physicists/george-gabriel-stokes.webp",
    wiki: "https://en.wikipedia.org/wiki/George_Gabriel_Stokes",
    blurb: "Pioneer of viscous fluid flow and fluorescence.",
    facts: [
      "Stokes’ law gives the drag on a small sphere moving slowly through a viscous fluid: F = 6πηrv.",
      "Named and explained fluorescence.",
      "Held the Lucasian chair at Cambridge, like Newton, for 54 years."
    ],
    theory: 80, experiment: 65, maths: 85, influence: 85, weirdness: 55
  },
  {
    name: "Albert Michelson",
    role: "Interferometry",
    era: "1852–1931",
    img: "assets/physicists/albert-michelson.webp",
    wiki: "https://en.wikipedia.org/wiki/Albert_A._Michelson",
    blurb: "Measured the speed of light with unprecedented precision.",
    facts: [
      "The Michelson–Morley experiment (1887) found no sign of the ether.",
      "First American to win a Nobel Prize in the sciences (1907).",
      "Interferometers like his detected gravitational waves in 2015."
    ],
    theory: 72, experiment: 90, maths: 70, influence: 92, weirdness: 65
  },
  {
    name: "Louis de Broglie",
    role: "Wave–particle duality",
    era: "1892–1987",
    img: "assets/physicists/louis-de-broglie.webp",
    wiki: "https://en.wikipedia.org/wiki/Louis_de_Broglie",
    blurb: "Proposed that matter has wave properties, with λ = h/p.",
    facts: [
      "Electron diffraction confirmed his idea in 1927.",
      "Proposed it in his PhD thesis and won the 1929 Nobel Prize.",
      "Inspired Schrödinger’s wave equation."
    ],
    theory: 90, experiment: 45, maths: 85, influence: 90, weirdness: 80
  },
  {
    name: "Hideki Yukawa",
    role: "Particle forces",
    era: "1907–1981",
    img: "assets/physicists/hideki-yukawa.webp",
    wiki: "https://en.wikipedia.org/wiki/Hideki_Yukawa",
    blurb: "Predicted the pion as the exchange particle of the strong force between nucleons.",
    facts: [
      "Used the short range of the force to estimate the pion’s mass.",
      "The pion was found in cosmic rays in 1947.",
      "Japan’s first Nobel laureate (Physics, 1949)."
    ],
    theory: 88, experiment: 35, maths: 85, influence: 85, weirdness: 70
  },
  {
    name: "Wilhelm Röntgen",
    role: "X-rays",
    era: "1845–1923",
    img: "assets/physicists/wilhelm-rontgen.webp",
    wiki: "https://en.wikipedia.org/wiki/Wilhelm_R%C3%B6ntgen",
    blurb: "Discovered X-rays in 1895 while experimenting with cathode-ray tubes.",
    facts: [
      "Won the first Nobel Prize in Physics, 1901.",
      "His first X-ray image was of his wife’s hand, wedding ring included.",
      "Refused to patent X-rays so anyone could use them."
    ],
    theory: 68, experiment: 90, maths: 60, influence: 95, weirdness: 65
  },
  {
    name: "Henri Becquerel",
    role: "Radioactivity",
    era: "1852–1908",
    img: "assets/physicists/henri-becquerel.webp",
    wiki: "https://en.wikipedia.org/wiki/Henri_Becquerel",
    blurb: "Discovered natural radioactivity, revealing that atoms are not indivisible.",
    facts: [
      "Radioactivity was discovered accidentally using uranium salts.",
      "Showed radiation did not require external energy input.",
      "Set the stage for Curie, Rutherford, and nuclear physics."
    ],
    theory: 70, experiment: 90, maths: 55, influence: 95, weirdness: 65
  },
  {
    name: "Robert Hooke",
    role: "Elasticity, microscopy",
    era: "1635–1703",
    img: "assets/physicists/robert-hooke.webp",
    wiki: "https://en.wikipedia.org/wiki/Robert_Hooke",
    blurb: "Found that the extension of a spring is proportional to the force applied, up to the limit of proportionality.",
    facts: [
      "Published his law in 1676 as an anagram, ceiiinosssttuv: ut tensio, sic vis (as the extension, so the force).",
      "His Micrographia (1665) gave biology the word ‘cell’.",
      "No confirmed portrait of him survives; this 1680 painting by Mary Beale may show him."
    ],
    theory: 75, experiment: 90, maths: 65, influence: 88, weirdness: 80
  },
  {
    name: "Charles-Augustin de Coulomb",
    role: "Electrostatics",
    era: "1736–1806",
    img: "assets/physicists/charles-augustin-de-coulomb.webp",
    wiki: "https://en.wikipedia.org/wiki/Charles-Augustin_de_Coulomb",
    blurb: "Showed the force between two charges is proportional to the product of the charges and inversely proportional to the square of their separation.",
    facts: [
      "Measured tiny electric forces with a torsion balance of his own design.",
      "The coulomb, the SI unit of charge, is named after him.",
      "Trained as a military engineer and spent nine years building a fort in Martinique."
    ],
    theory: 72, experiment: 90, maths: 75, influence: 90, weirdness: 55
  },
  {
    name: "Alessandro Volta",
    role: "Electric cells",
    era: "1745–1827",
    img: "assets/physicists/alessandro-volta.webp",
    wiki: "https://en.wikipedia.org/wiki/Alessandro_Volta",
    blurb: "Built the voltaic pile in 1800: the first battery, and the first steady electric current.",
    facts: [
      "The pile was a stack of zinc and copper discs separated by brine-soaked card.",
      "The volt, the unit of potential difference, is named after him.",
      "Also discovered methane, collecting it from marsh mud in 1776."
    ],
    theory: 65, experiment: 92, maths: 55, influence: 92, weirdness: 62
  },
  {
    name: "Lord Kelvin",
    role: "Thermodynamics, absolute temperature",
    era: "1824–1907",
    img: "assets/physicists/lord-kelvin.webp",
    wiki: "https://en.wikipedia.org/wiki/Lord_Kelvin",
    blurb: "Proposed an absolute temperature scale whose zero is absolute zero, independent of any substance.",
    facts: [
      "0 K is −273.15 °C; the kelvin is the SI unit of temperature.",
      "Knighted for his work on the first lasting transatlantic telegraph cable (1866).",
      "Estimated the Earth’s age at tens of millions of years: far too young, because radioactive heating was unknown."
    ],
    theory: 88, experiment: 85, maths: 88, influence: 94, weirdness: 65
  },
  {
    name: "Gustav Kirchhoff",
    role: "Circuits, spectroscopy",
    era: "1824–1887",
    img: "assets/physicists/gustav-kirchhoff.webp",
    wiki: "https://en.wikipedia.org/wiki/Gustav_Kirchhoff",
    blurb: "Gave the circuit laws for current and potential difference, and founded spectroscopy with Bunsen.",
    facts: [
      "His two circuit laws are conservation of charge and conservation of energy.",
      "With Bunsen, showed each element has its own spectral lines, and found caesium and rubidium that way.",
      "Coined the term ‘black body’ in 1860."
    ],
    theory: 88, experiment: 82, maths: 88, influence: 90, weirdness: 55
  },
  {
    name: "Henry Cavendish",
    role: "Gravitation, chemistry",
    era: "1731–1810",
    img: "assets/physicists/henry-cavendish.webp",
    wiki: "https://en.wikipedia.org/wiki/Henry_Cavendish",
    blurb: "Measured the gravitational pull between lead spheres in his own house (1798): the first lab measurement of gravity between ordinary masses.",
    facts: [
      "Found the Earth’s mean density to be about 5.5 times that of water; G was later calculated from his data.",
      "Discovered hydrogen, which he called ‘inflammable air’ (1766).",
      "So shy that he left notes for his servants rather than speak to them."
    ],
    theory: 70, experiment: 97, maths: 78, influence: 85, weirdness: 99
  },
  {
    name: "Hans Geiger",
    role: "Radiation detection",
    era: "1882–1945",
    img: "assets/physicists/hans-geiger.webp",
    wiki: "https://en.wikipedia.org/wiki/Hans_Geiger",
    blurb: "With Marsden, fired alpha particles at gold foil: the results Rutherford used to discover the nucleus.",
    facts: [
      "The Geiger–Müller tube (1928) counts ionising radiation as electrical pulses.",
      "Worked under Rutherford at Manchester from 1907.",
      "The Geiger–Nuttall law links an alpha emitter’s half-life to the energy of its alpha particles."
    ],
    theory: 60, experiment: 94, maths: 60, influence: 84, weirdness: 55
  },
  {
    name: "James Chadwick",
    role: "Neutron discovery",
    era: "1891–1974",
    img: "assets/physicists/james-chadwick.webp",
    wiki: "https://en.wikipedia.org/wiki/James_Chadwick",
    blurb: "Discovered the neutron in 1932, explaining why nuclei are heavier than their protons alone.",
    facts: [
      "Showed the radiation from alpha-bombarded beryllium was a neutral particle with about the proton’s mass.",
      "Won the 1935 Nobel Prize in Physics.",
      "Spent the whole of the First World War interned in a camp near Berlin."
    ],
    theory: 70, experiment: 95, maths: 65, influence: 88, weirdness: 55
  },
  {
    name: "Christian Doppler",
    role: "Waves, astronomy",
    era: "1803–1853",
    img: "assets/physicists/christian-doppler.webp",
    wiki: "https://en.wikipedia.org/wiki/Christian_Doppler",
    blurb: "Predicted in 1842 that motion of a source or observer changes the observed frequency of a wave.",
    facts: [
      "Tested in 1845 by Buys Ballot, with trumpeters on a moving train.",
      "For light it gives redshift: z = Δλ/λ ≈ v/c when v ≪ c.",
      "Used today in speed guns, weather radar and ultrasound blood-flow scans."
    ],
    theory: 85, experiment: 40, maths: 82, influence: 90, weirdness: 62
  },
  {
    name: "Cecilia Payne-Gaposchkin",
    role: "Stellar composition",
    era: "1900–1979",
    img: "assets/physicists/cecilia-payne-gaposchkin.webp",
    wiki: "https://en.wikipedia.org/wiki/Cecilia_Payne-Gaposchkin",
    blurb: "Showed in 1925 that stars are made mostly of hydrogen and helium.",
    facts: [
      "Was persuaded to call her result ‘almost certainly not real’; Russell confirmed it four years later.",
      "Her PhD thesis has been called the most brilliant ever written in astronomy.",
      "Became the first woman to head a department at Harvard (1956)."
    ],
    theory: 88, experiment: 85, maths: 82, influence: 88, weirdness: 72
  }
];
