// =========================================================
// faq.js
// Q and A content stored as data, rendered into the DOM.
// =========================================================

export const FAQ_DATA = [
  {
    q: '1) What does "impact parameter" b mean?',
    a: [
      'Imagine the nucleus is a "target" and the alpha particle is fired in a straight line.',
      'The impact parameter b is the sideways offset from the centre line.',
      'Large b means the alpha passes far from the nucleus and is only deflected slightly.',
      'Small b means it passes close and can be deflected through a large angle.'
    ]
  },
  {
    q: '2) Closest approach (head-on) and an upper bound on nuclear size',
    a: [
      'For a head-on alpha (b = 0), the alpha slows down until it stops at the turning point, then it comes back.',
      'At that instant, all its kinetic energy has turned into electrostatic potential energy.'
    ],
    mono: [
      'E = k (Z1 e)(Z2 e) / r_min',
      '=> r_min = k Z1 Z2 e^2 / E  (Z1 = 2 for an alpha)'
    ],
    a2: [
      'If the scattering matches the Coulomb prediction down to this distance, it suggests the region where the positive charge is concentrated (the nucleus) must be smaller than this distance:',
      'R is less than or about r_min.',
      'This gives an upper bound on nuclear size.'
    ]
  },
  {
    q: "3) Derivation sketch of Mr Hassan's Rutherford scattering formula",
    a: [
      'A full derivation uses the fact that motion in an inverse-square force gives a conic section (here: a hyperbola).',
      'But the key ideas are just conservation of energy and angular momentum.'
    ],
    bullets: [
      'Angular momentum is conserved: L = m v b (far away).',
      'Energy is conserved: E = 1/2 m v^2 (far away), and at distance r we include Coulomb potential U(r).',
      'Solving the orbit gives: cot(theta/2) = 2 E b / (k Z1 Z2 e^2).'
    ],
    mono: [
      'theta(b) = 2 arctan(A / b)',
      'where A = k Z1 Z2 e^2 / (2E)'
    ]
  },
  {
    q: '4) Why are big-angle events rare?',
    bullets: [
      'Most particles have large b (especially for a real beam spread over area).',
      'Then A/b is small so theta is small.',
      'Large theta needs very small b, which is geometrically unlikely.'
    ]
  },
  {
    q: '5) Why a log plot helps',
    a: [
      'In a linear plot, the huge number of tiny-angle events can hide the rare large-angle events.',
      'A log plot makes small counts visible so you can see the tail.'
    ]
  },
  {
    q: '6) What does the nucleus-radius slider R mean in this simulation?',
    a: [
      'The ring labelled R is an "assumed nuclear radius". This simulation still uses the Coulomb formula for theta(b),',
      'but it also calculates each particle’s closest approach distance r_min(b).',
      'If r_min(b) is less than R, the particle would enter the assumed nuclear region, where the simple Coulomb-only model would no longer be reliable.',
      'Those events can be highlighted.'
    ]
  }
];

export function renderFAQ(hostEl){
  hostEl.innerHTML = "";

  for(const item of FAQ_DATA){
    const h3 = document.createElement("h3");
    h3.textContent = item.q;
    hostEl.appendChild(h3);

    const addP = (txt, cls) => {
      const p = document.createElement("p");
      if(cls) p.className = cls;
      p.textContent = txt;
      hostEl.appendChild(p);
    };

    if(item.a){
      for(const line of item.a) addP(line, item.small ? "small" : "");
    }

    if(item.mono){
      const box = document.createElement("div");
      box.className = "mono";
      box.textContent = item.mono.join("\n");
      hostEl.appendChild(box);
    }

    if(item.a2){
      for(const line of item.a2) addP(line, "");
    }

    if(item.bullets){
      const ul = document.createElement("ul");
      for(const b of item.bullets){
        const li = document.createElement("li");
        li.textContent = b;
        ul.appendChild(li);
      }
      hostEl.appendChild(ul);
    }

    if(item.smallNote){
      addP(item.smallNote, "small");
    }
  }
}
