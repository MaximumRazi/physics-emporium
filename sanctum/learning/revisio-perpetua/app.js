/* Revisio Perpetua - student revision app (plan v2, 16 Dec 2026; decisions items 150-154).
 *
 * Sections:
 *   1. Rules (the scheduler's settings, all in one place)      6. Choosing a session
 *   2. Small helpers                                            7. Screens
 *   3. Dates                                                    8. The card viewer
 *   4. Storage on the phone                                     9. Backup and restore
 *   5. Evidence and scheduling (what a score does)             10. Start
 *   5b. Milestones (trap rounds unlocked, badges)              11. Updates ("Update ready")
 *
 * Nothing here talks to a server. Progress stays on the phone.
 */
'use strict';

// ====================================================================================================
// 1. RULES - settled by the scheduling simulation and Razi's rulings (items 153-154)
// ====================================================================================================
const RULES = {
  session: 10,                    // questions in a session
  gaps: [1, 3, 7, 21, 60],        // days until a question may come back after 1, 2, 3... correct answers in a row
  // By session length (the student chooses in Settings; item 159). mix: try again, consolidate, new, check.
  // throttle: reviews waiting. Up to the first figure, all the new questions; up to the second, two thirds
  // of them; beyond it, a third rounded down (never 0). At ten: 3, 2, 1 (item 153); fifteen: 4, 3, 1; twenty: 6, 4, 2.
  // Checked by _tools/student_app_session_length_sim_2026-12-16.py, whose SIZES table must match this one.
  sizes: {
    10: { mix: [3, 3, 3, 1], throttle: [7, 20] },
    15: { mix: [4, 5, 4, 2], throttle: [10, 30] },
    20: { mix: [6, 6, 6, 2], throttle: [14, 40] },
  },
  fastTrack: 3,                   // a 2 at first sight waits the third gap (7 days), not the first
  secureGap: 7,                   // Secure: a second independent 2, at least this many days after last seen
  establishedGap: 35,             // Well established: a further 2 at least this many days after last seen
  history: 8,                     // exposures remembered per question
  trapRound: 5,                   // trap questions in a trap round
  trapNeed: 5,                    // a topic's trap rounds unlock at this many questions Recalled or better...
  trapCards: 2,                   // ...from at least this many knowledge cards (plan section 13); never locked again
  updateCheck: 10,                // minutes between looks for a newer version (home screen only)
};
function sessionSize() { return typeof S === 'object' && S && RULES.sizes[S.len] ? S.len : RULES.session; }
const STATES = ['Not yet tried', 'Practised', 'Recalled', 'Secure', 'Well established'];
const YEARS = ['Lower Sixth', 'Upper Sixth'];

// ====================================================================================================
// 2. SMALL HELPERS
// ====================================================================================================
const app = document.getElementById('app');

/** el('button', {class: 'btn', onclick: f}, 'Text', child...) */
function el(tag, attrs, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (k === 'class') node.className = v;
    else if (k === 'checked' || k === 'disabled' || k === 'hidden' || k === 'value') node[k] = v;
    else if (k === 'style') node.style.cssText = v;          // through the style object, so a strict CSP allows it
    else node.setAttribute(k, v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) node.append(kid);
  return node;
}
function show(...nodes) { app.replaceChildren(...nodes.flat().filter(Boolean)); window.scrollTo(0, 0); }
function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
/** A question to the student, asked in the page (no browser pop-ups). Resolves true or false. */
function ask(message, yes, no) {
  return new Promise(resolve => {
    const done = value => { box.close(); box.remove(); resolve(value); };
    const box = el('dialog', { class: 'ask' }, el('p', {}, message), el('div', { class: 'row' },
      el('button', { class: 'btn', type: 'button', onclick: () => done(false) }, no || 'Cancel'),
      el('button', { class: 'btn primary', type: 'button', onclick: () => done(true) }, yes)));
    box.addEventListener('cancel', e => { e.preventDefault(); done(false); });
    document.body.append(box);
    box.showModal();
  });
}
function plural(n, word) { return `${n} ${word}${n === 1 ? '' : 's'}`; }
function header(title, back) {
  return el('div', { class: 'mast' },
    back ? el('button', { class: 'back', type: 'button', onclick: back }, '‹ Back') : el('a', { class: 'brand', href: '../' }, '‹ Learning resources'),
    title ? el('span', { class: 'sub small' }, title) : null);
}

// ====================================================================================================
// 3. DATES - whole days in the phone's own time zone
// ====================================================================================================
function today() {
  const now = new Date();
  return Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000) + (store.get('test', 0) || 0);
}
function weekOf(day) { return Math.floor((day + 3) / 7); }      // weeks run Monday to Sunday

// ====================================================================================================
// 4. STORAGE ON THE PHONE (localStorage; every access guarded, plan 5.8)
// ====================================================================================================
const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem('pe.' + key); return v == null ? fallback : JSON.parse(v); } catch (e) { return fallback; }
  },
  set(key, value) { try { localStorage.setItem('pe.' + key, JSON.stringify(value)); return true; } catch (e) { return false; } },
  clear() { try { for (const k of ['settings', 'topics', 'q', 'weeks', 'badges']) localStorage.removeItem('pe.' + k); } catch (e) { /* nothing to clear */ } },
};
let S, T, Q, W, B;                  // settings, ticked topics, per-question history, sessions per week, badges
let BANK, CARDS, VERSION;
function loadState() {
  S = store.get('settings', { done: false, year: null, option: null, goal: 3, sessions: 0, nb: [] });
  T = store.get('topics', []);
  Q = store.get('q', {});
  W = store.get('weeks', {});
  B = store.get('badges', {});
  S.nb = S.nb || []; S.tr = S.tr || [];      // tr: topics whose trap rounds are unlocked
}
const save = {
  settings() { store.set('settings', S); }, topics() { store.set('topics', T); },
  q() { store.set('q', Q); }, weeks() { store.set('weeks', W); }, badges() { store.set('badges', B); },
};

// ====================================================================================================
// 5. EVIDENCE AND SCHEDULING - what one score does to one question (plan 5.3 and 5.4)
// ====================================================================================================
function lastSeen(r) { return r.x[r.x.length - 1]; }                 // [day, score, independent]
function hasMet(q) { const r = Q[q.id]; return !!(r && r.x.length); }

/** Records a score of 2, 1 or 0. Returns what changed, for the screen to say. */
function record(q, score) {
  const day = today();
  const r = Q[q.id] || (Q[q.id] = { x: [], s: 0, st: 0, n2: 0, due: day, zr: 0, sk: 0 });
  const first = r.x.length === 0;
  const before = r.s;
  // Independent = the first time this question is seen today. A same-day retry helps learning
  // but earns no credit (plan 5.4).
  const independent = first || lastSeen(r)[0] !== day;
  const since = first ? 0 : day - lastSeen(r)[0];
  let comeback = false;
  if (first) r.f = score;
  if (score === 2) {
    if (independent) {
      r.n2++;
      if (r.d2 == null) r.d2 = day;
      if (r.s === 3 && since >= RULES.establishedGap) r.s = 4;
      else if (r.s < 3 && r.n2 >= 2 && since >= RULES.secureGap) {
        r.s = 3;
        if (r.z && !r.cb) { r.cb = 1; comeback = true; }           // had a 0 once, now secure: a comeback
      } else if (r.s < 2) r.s = 2;
      if (first && RULES.fastTrack) r.st = RULES.fastTrack - 1;      // known at first sight: skip the short gaps
      r.st++;
      r.due = day + RULES.gaps[Math.min(r.st, RULES.gaps.length) - 1];
      r.zr = 0;
    }
  } else {
    r.s = 1; r.n2 = 0; r.st = 0;                                     // any 0 or 1 reopens the question
    if (score === 1) { r.due = day + 1; r.zr = 0; } else {
      r.due = day; r.z = 1;
      if (independent) {
        if (++r.zr >= 2) { r.sk = S.sessions + 2; r.zr = 0; }        // missed twice running: not the very next session
        queueNeighbour(q);
      }
    }
  }
  r.x.push([day, score, independent ? 1 : 0]);
  if (r.x.length > RULES.history) r.x.shift();
  r.v = q.v; r.rv = q.rv;
  save.q();
  return { comeback, before, after: r.s };
}

/** After a 0, one other question on the same card joins the next session (plan 5.3). */
function queueNeighbour(q) {
  if (!q.c) return;
  const same = BANK.questions.filter(o => o.c === q.c && o.id !== q.id && isTicked(o) && !heldBack(o));
  const pick = same.find(hasMet) || same[0];
  if (pick && !S.nb.includes(pick.id)) { S.nb.push(pick.id); save.settings(); }
}

/** A reworded question whose meaning changed is reopened; a typo keeps its evidence (plan 4.5). */
function applyResets() {
  const day = today();
  let changed = false;
  for (const q of BANK.questions) {
    const r = Q[q.id];
    if (r && r.rv && r.rv !== q.rv) {
      if (r.s > 2) r.s = 2;
      r.st = 0; r.n2 = Math.min(r.n2, 1); r.due = day; r.rv = q.rv; changed = true;
    }
  }
  if (changed) save.q();
}

// ====================================================================================================
// 5b. MILESTONES - trap rounds unlocked and badges (plan 5.6). Counted, never shares of the bank;
//     once earned, never taken away.
// ====================================================================================================
/** A topic's trap questions stay out of ordinary sessions until its trap round unlocks (item 159).
 *  One already met carries on being reviewed. */
function heldBack(q) { return q.k === 'c' && !S.tr.includes(q.t) && !hasMet(q); }
function trapsOf(key) { return BANK.questions.filter(q => q.t === key && q.k === 'c'); }
/** A topic's evidence towards its trap rounds: questions Recalled or better, and the cards they sit on. */
function trapEvidence(key) {
  const good = BANK.questions.filter(q => q.t === key && Q[q.id] && Q[q.id].s >= 2);
  return { n: good.length, cards: new Set(good.map(q => q.c).filter(Boolean)).size };
}
function countState(s) { return Object.values(Q).filter(r => r.s >= s).length; }
const BADGES = [
  { k: 'secure', name: 'First secure', what: 'Your first question secure.', need: 1, count: () => countState(3) },
  { k: 'established', name: 'Well established', what: 'Your first question well established.', need: 1, count: () => countState(4) },
  { k: 'comebacks', name: 'Ten comebacks', what: 'Ten questions you once missed, now secure.', need: 10, count: () => Object.values(Q).filter(r => r.cb).length },
  { k: 'traps', name: 'Trap spotter', what: 'Ten trap questions secure.', need: 10, count: () => BANK.questions.filter(q => q.k === 'c' && Q[q.id] && Q[q.id].s >= 3).length },
  { k: 'weeks', name: 'Back again', what: 'Sessions in four separate weeks.', need: 4, count: () => Object.values(W).filter(n => n > 0).length },
];
/** Unlocks and awards whatever has just been earned. Returns what is new, for the screen to say. */
function milestones() {
  const rounds = [], badges = [];
  for (const t of BANK.topics) {
    if (S.tr.includes(t.k) || !trapsOf(t.k).length) continue;
    const e = trapEvidence(t.k);
    if (e.n >= RULES.trapNeed && e.cards >= RULES.trapCards) { S.tr.push(t.k); rounds.push(t.name); }
  }
  if (rounds.length) save.settings();
  for (const b of BADGES) if (!B[b.k] && b.count() >= b.need) { B[b.k] = today(); badges.push(b); }
  if (badges.length) save.badges();
  return { rounds, badges };
}
function dayText(day) {
  return new Date(day * 86400000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

// ====================================================================================================
// 6. CHOOSING A SESSION (plan 5.3 with the throttle of item 153)
// ====================================================================================================
function isTicked(q) { return q.o ? (S.option === q.o && T.includes(q.o)) : T.includes(q.t); }

/** Take k from a list already in priority order, going round the topics in turn. */
function spread(list, k, start) {
  const groups = new Map();
  for (const q of list) { const key = q.g || q.t; if (!groups.has(key)) groups.set(key, []); groups.get(key).push(q); }
  let keys = [...groups.keys()];
  if (keys.length) { const s = start % keys.length; keys = keys.slice(s).concat(keys.slice(0, s)); }
  const out = [];
  while (out.length < k && keys.some(key => groups.get(key).length)) {
    for (const key of keys) if (groups.get(key).length && out.length < k) out.push(groups.get(key).shift());
  }
  return out;
}

/** The next session: [{q, cat}]. `only` limits it to one topic (the Topics screen). */
function planSession(only) {
  const day = today();
  const pool = BANK.questions.filter(q => only ? q.t === only : isTicked(q));
  const met = pool.filter(hasMet), unmet = pool.filter(q => !hasMet(q) && !heldBack(q));
  const eligible = met.filter(q => Q[q.id].due <= day && (Q[q.id].sk || 0) <= S.sessions);
  const ls = q => lastSeen(Q[q.id]);
  const again = eligible.filter(q => ls(q)[1] < 2).sort((a, b) => ls(b)[0] - ls(a)[0]);            // most recent error first
  const settled = q => Q[q.id].st >= RULES.gaps.length;
  const cons = eligible.filter(q => ls(q)[1] === 2 && !settled(q)).sort((a, b) => Q[a.id].due - Q[b.id].due);
  const check = shuffle(eligible.filter(q => ls(q)[1] === 2 && settled(q)).sort((a, b) => ls(a)[0] - ls(b)[0]).slice(0, 10));
  const forced = pool.filter(q => S.nb.includes(q.id) && !again.includes(q));

  // Throttle: fewer new questions while there is consolidating to do; never none.
  const size = sessionSize(), rule = RULES.sizes[size];
  const want = { again: rule.mix[0], consolidate: rule.mix[1], fresh: rule.mix[2], check: rule.mix[3] };
  const waiting = again.length + cons.length;
  const fresh = waiting <= rule.throttle[0] ? want.fresh : waiting <= rule.throttle[1] ? Math.round(2 * want.fresh / 3) : Math.max(Math.floor(want.fresh / 3), 1);
  want.consolidate += want.fresh - fresh; want.fresh = fresh;

  const picks = [];
  const take = (list, k, cat, around) => {
    const left = list.filter(q => !picks.some(p => p.q === q));
    const got = around ? spread(left, k, S.sessions) : left.slice(0, Math.max(k, 0));
    for (const q of got) picks.push({ q, cat });
  };
  take(again, want.again, 'again');
  take(forced, 1, 'consolidate');
  take(cons, want.consolidate - picks.filter(p => p.cat === 'consolidate').length, 'consolidate', true);
  take(unmet, want.fresh, 'fresh', true);
  take(check, want.check, 'check');
  for (const [list, cat, around] of [[again, 'again'], [cons, 'consolidate', true], [unmet, 'fresh', true], [check, 'check']]) {
    take(list, size - picks.length, cat, around);
  }
  return shuffle(picks);
}
function describe(picks) {
  const n = cat => picks.filter(p => p.cat === cat).length;
  const parts = [];
  if (n('again')) parts.push(`${n('again')} to try again`);
  if (n('consolidate')) parts.push(`${n('consolidate')} to consolidate`);
  if (n('fresh')) parts.push(`${n('fresh')} new`);
  if (n('check')) parts.push(`${n('check')} to check`);
  return parts.join(', ');
}
/** A trap round: five of a topic's trap questions. Recent misses first, then unseen, then those due,
 *  then the ones not seen for longest. */
function planTrapRound(key) {
  const day = today();
  const rank = q => { const r = Q[q.id]; return !r || !r.x.length ? 1 : lastSeen(r)[1] < 2 ? 0 : r.due <= day ? 2 : 3; };
  const seen = q => hasMet(q) ? lastSeen(Q[q.id])[0] : 0;
  const picks = shuffle(trapsOf(key)).sort((a, b) => rank(a) - rank(b) || seen(a) - seen(b)).slice(0, RULES.trapRound);
  return shuffle(picks).map(q => ({ q, cat: 'trap' }));
}

// ====================================================================================================
// 7. SCREENS
// ====================================================================================================
// ---- 7.1 First run -------------------------------------------------------------------------------
function firstRun() {
  show(
    header(),
    el('h1', {}, 'Revisio Perpetua'),
    el('p', { class: 'sub' }, 'Latin for “perpetual revision”, with a nod to the perpetual motion machine, which physics says can’t exist. This one runs on short sessions, a few times a week, that turn what you have been taught into what you know.'),
    el('h2', {}, 'Which year are you in?'),
    el('div', { class: 'stack' }, YEARS.map(y => el('button', { class: 'btn', type: 'button', onclick: () => { S.year = y; firstTopics(); } }, y))));
}
function setYear(year) {
  S.year = year;
  if (year === 'Upper Sixth') for (const t of BANK.topics) if (t.year === 'Lower Sixth' && !T.includes(t.k)) T.push(t.k);
}
function firstTopics() {
  T = [];
  setYear(S.year);
  const upper = S.year === 'Upper Sixth';
  show(
    header('Getting started'),
    el('h2', {}, 'What have you been taught so far?'),
    el('p', { class: 'sub' }, upper ? 'Your Lower Sixth topics are ticked. Tick the Upper Sixth topics you have covered. You can change this at any time.'
      : 'Tick the topics you have covered. You can change this at any time.'),
    !upper && el('button', { class: 'btn quiet', type: 'button', onclick: () => { T = [BANK.topics[0].k]; firstDone(); } }, 'We’ve just started'),
    topicTicks(upper ? 'Upper Sixth' : 'Lower Sixth'),
    upper && optionPicker(),
    el('button', { class: 'btn primary', type: 'button', onclick: () => { if (!T.length) T = [BANK.topics[0].k]; firstDone(); } }, 'Continue'));
}
function firstDone() {
  save.topics();
  show(
    header('Getting started'),
    el('h2', {}, 'How it works'),
    el('div', { class: 'stack' },
      el('p', {}, 'Each session is ten questions (you can choose 15 or 20 in Settings). Decide on your answer before you look, then mark yourself honestly: 2, 1 or 0.'),
      el('p', {}, 'A question you miss comes back. A question you know is left alone for longer each time.'),
      el('p', { class: 'note' }, 'Your answers and progress stay on this phone.')),
    el('h2', {}, 'How many sessions a week will you aim for?'),
    goalPicker(),
    installHelp(),
    el('button', { class: 'btn primary', type: 'button', onclick: () => { S.done = true; save.settings(); home(); } }, 'Start'));
}
function goalPicker(after) {
  const row = el('div', { class: 'row', style: 'grid-template-columns:repeat(3,1fr)' });
  const draw = () => row.replaceChildren(...[2, 3, 4].map(n => el('button', {
    class: 'btn', type: 'button', 'aria-pressed': String(S.goal === n), onclick: () => { S.goal = n; save.settings(); draw(); if (after) after(); },
  }, String(n))));
  draw();
  return row;
}
function sizePicker() {
  const row = el('div', { class: 'row', style: 'grid-template-columns:repeat(3,1fr)' });
  const draw = () => row.replaceChildren(...Object.keys(RULES.sizes).map(Number).map(n => el('button', {
    class: 'btn', type: 'button', 'aria-pressed': String(sessionSize() === n), onclick: () => { S.len = n; save.settings(); planned = null; draw(); },
  }, String(n))));
  draw();
  return row;
}
/** What is kept and where (item 159). Rewrite this when sharing scores is built (plan section 6). */
function privacyNote() {
  return el('details', { class: 'panel' }, el('summary', {}, 'Privacy'),
    el('p', { class: 'small' }, 'Your marks and progress are kept on this phone, in this browser’s own storage. The app sends nothing you do to anyone. There are no accounts, no cookies and no tracking.'),
    el('p', { class: 'small' }, 'Anything you type in the answer box is not marked and not saved.'),
    el('p', { class: 'small' }, 'Like any website, the company that hosts the app (Cloudflare) can record the technical details of a request, such as an IP address, when the app loads or updates. The app does not use these.'),
    el('p', { class: 'small' }, 'To remove everything, use “Erase my progress” below. Clearing this site’s data in your browser removes it too.'));
}
function installHelp() {
  return el('details', { class: 'panel' }, el('summary', {}, 'Put it on your home screen'),
    el('p', { class: 'small' }, 'iPhone: open this page in Safari, tap Share, then “Add to Home Screen”. Open it from the home screen from then on: a Safari tab may not keep your progress.'),
    el('p', { class: 'small' }, 'Android: open the browser menu and tap “Install app” or “Add to Home screen”.'));
}
function topicTicks(year) {
  return el('div', { class: 'stack' }, BANK.topics.filter(t => !year || t.year === year).map(t => el('label', { class: 'tick' },
    el('input', { type: 'checkbox', checked: T.includes(t.k), onchange: e => { T = e.target.checked ? [...T, t.k] : T.filter(k => k !== t.k); save.topics(); planned = null; } }),
    el('span', {}, t.name), el('small', {}, String(t.n)))));
}
function optionPicker() {
  const box = el('div', { class: 'stack' });
  const draw = () => box.replaceChildren(
    el('h3', {}, 'Your option (you can leave this for later)'),
    ...BANK.options.map(o => el('label', { class: 'tick' },
      el('input', { type: 'radio', name: 'option', checked: S.option === o.k, disabled: !o.n, onchange: () => {
        T = T.filter(k => !BANK.options.some(x => x.k === k)); S.option = o.k; T.push(o.k); save.settings(); save.topics(); planned = null; draw();
      } }),
      el('span', {}, o.name), el('small', {}, o.n ? String(o.n) : 'Coming soon'))));
  draw();
  return box;
}

// ---- 7.2 Home ------------------------------------------------------------------------------------
let planned = null;                 // the session shown on the home screen, kept until it is used
let plannedDay = 0;                 // ...or until the day changes (an app left open overnight plans afresh)
function weekLine() {
  const done = W[weekOf(today())] || 0;
  const pips = el('span', { class: 'pips', 'aria-hidden': 'true' },
    Array.from({ length: Math.min(Math.max(S.goal, done), 8) }, (_, i) => el('i', { class: i < done ? 'on' : '' })));
  return el('p', { class: 'week' }, done >= S.goal ? `This week: ${plural(done, 'session')}. Goal met.` : `This week: ${done} of ${S.goal} sessions.`, pips);
}
function home() {
  milestones();                     // quietly: progress made before this version, or restored from a backup
  if (!planned || plannedDay !== today()) { planned = planSession(); plannedDay = today(); }
  const mistakes = BANK.questions.filter(q => hasMet(q) && lastSeen(Q[q.id])[1] < 2).length;
  show(
    header(S.year),
    el('h1', {}, 'Revisio Perpetua'),
    el('p', { class: 'sub' }, 'Little and often.'),
    el('div', { class: 'rule' }),
    el('div', { id: 'updateSlot', class: 'stack' }),
    planned.length
      ? el('div', { class: 'stack' },
        el('button', { class: 'btn primary', type: 'button', onclick: () => startSession(planned, 'session') }, 'Start today’s session'),
        el('p', { class: 'sub' }, (planned.length < sessionSize() ? `A shorter session, ${plural(planned.length, 'question')}: ` : '') + describe(planned) + '.'))
      : el('div', { class: 'stack' },
        el('p', { class: 'note' }, 'There is nothing to ask yet. Tick the topics you have been taught.'),
        el('button', { class: 'btn primary', type: 'button', onclick: topics }, 'Choose topics')),
    weekLine(),
    el('div', { class: 'row' },
      el('button', { class: 'btn', type: 'button', onclick: mistakesScreen }, mistakes ? `My mistakes (${mistakes})` : 'My mistakes'),
      el('button', { class: 'btn', type: 'button', onclick: trapRounds }, 'Trap rounds'),
      el('button', { class: 'btn', type: 'button', onclick: topics }, 'Topics'),
      el('button', { class: 'btn', type: 'button', onclick: progress }, 'Progress')),
    el('button', { class: 'btn quiet', type: 'button', onclick: settings }, 'Settings'));
  drawUpdate();
  checkForUpdate();
}

// ---- 7.3 A session: question, answer, score ------------------------------------------------------
let run = null;                     // {items, i, kind, topic, results, comebacks, extraDone}; kind: session, mistakes or trap
function startSession(picks, kind, topic) {
  if (kind === 'session') { planned = null; S.nb = []; save.settings(); }
  run = { items: picks.slice(), i: 0, kind, topic, results: [], comebacks: [], extraDone: false, main: picks.length };
  question();
}
function topicName(q) {
  const t = BANK.topics.find(x => x.k === q.t) || BANK.options.find(x => x.k === q.t);
  return q.g ? q.g : (t ? t.name : '');
}
function progressBar() { return el('div', { class: 'progressbar' }, el('i', { style: `width:${Math.round(100 * run.i / run.items.length)}%` })); }
function question() {
  const { q, cat } = run.items[run.i];
  const again = run.i >= run.main;
  show(
    header(null, async () => { if (await ask('Leave this session? The questions you have marked are saved.', 'Leave', 'Stay')) home(); }),
    progressBar(),
    el('div', { class: 'kicker' }, el('span', {}, again ? 'One more go' : `${run.kind === 'trap' ? 'Trap' : 'Question'} ${run.i + 1} of ${run.main}`), el('span', {}, topicName(q))),
    el('p', { class: 'question' }, q.q),
    el('textarea', { 'aria-label': 'Your answer (optional, not saved)', placeholder: 'Type your answer if you like. It is not marked or saved.' }),
    el('div', { class: 'spacer' }),
    el('div', { class: 'stack' },
      el('button', { class: 'btn primary', type: 'button', onclick: () => answer(null) }, 'I’ve got an answer'),
      el('button', { class: 'btn', type: 'button', onclick: () => answer(0) }, 'I can’t remember')));
}
function answer(preset) {
  const { q } = run.items[run.i];
  let chosen = preset, locked = false, outcome = null;
  const feedback = el('p', { class: 'feedback', role: 'status' });
  const after = el('div', { class: 'stack' });
  const labels = [[2, 'Got it all'], [1, 'Got part of it'], [0, 'Missed it']];
  const buttons = labels.map(([n, text]) => el('button', {
    class: `btn score s${n}`, type: 'button', 'aria-label': `${n} marks: ${text}`, onclick: () => { if (!locked) { chosen = n; draw(); } },
  }, el('b', {}, String(n)), text));
  const commit = () => {                 // the score is fixed once the card is opened or the student moves on
    if (locked) return;
    locked = true;
    outcome = record(q, chosen);
    run.results.push({ q, score: chosen, extra: run.i >= run.main });
    if (outcome.comeback) run.comebacks.push(q);
    draw();
  };
  const next = () => {
    commit();
    run.i++;
    if (run.i >= run.items.length && !run.extraDone) {        // a 0 is offered once more at the end; no credit for it
      run.extraDone = true;
      const zeros = run.results.filter(r => r.score === 0).map(r => ({ q: r.q, cat: 'again' }));
      run.items.push(...zeros);
    }
    if (run.i < run.items.length) question(); else endSession();
  };
  function draw() {
    buttons.forEach((b, i) => { b.setAttribute('aria-pressed', String(labels[i][0] === chosen)); b.disabled = locked && labels[i][0] !== chosen; });
    if (chosen == null) { feedback.textContent = 'Mark your own answer.'; after.replaceChildren(); return; }
    if (!locked) {
      feedback.textContent = preset === 0 && chosen === 0 ? 'Marked as missed. If you did know it, change the mark.' : ['Missed this time. It will come back.', 'Part of it. The rest is worth a look.', 'Got it.'][chosen];
    } else if (outcome && outcome.after !== outcome.before && outcome.after >= 2) {
      feedback.textContent = outcome.comeback ? 'A comeback: you missed this once and it is now secure.' : `This question is now ${STATES[outcome.after].toLowerCase()}.`;
    }
    after.replaceChildren(
      q.c ? el('button', { class: 'btn', type: 'button', onclick: () => { commit(); openCard(q); } }, 'Open the card') : null,
      el('button', { class: 'btn primary', type: 'button', onclick: next }, run.i + 1 < run.items.length ? 'Next question' : 'Finish'));
  }
  show(
    header(null, async () => { if (await ask('Leave this session? The questions you have marked are saved.', 'Leave', 'Stay')) home(); }),
    progressBar(),
    el('p', { class: 'sub asked' }, q.q),
    el('p', { class: 'answer' }, q.a),
    q.d ? el('img', { class: 'drawing', alt: 'The answer drawn', src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(q.d) }) : null,
    q.acc ? el('p', {}, el('b', {}, 'Also accept: '), q.acc.join('; ')) : null,
    q.chk ? el('div', { class: 'note' }, el('b', {}, 'Check your answer'), el('ul', { class: 'checks' }, q.chk.map(c => el('li', {}, c)))) : null,
    q.k === 'c' ? el('p', { class: 'note' }, 'Full marks needs both what is wrong and why.') : null,
    feedback,
    el('div', { class: 'scores' }, buttons),
    after);
  draw();
}
function endSession() {
  const mainResults = run.results.filter(r => !r.extra);
  const kind = run.kind, topic = run.topic;
  let goalMet = false;
  if (kind === 'session') {
    S.sessions++; save.settings();
    const w = weekOf(today()); W[w] = (W[w] || 0) + 1; save.weeks();
    goalMet = W[w] === S.goal;                                       // said once, at the session that reaches it
  }
  const news = milestones();
  const total = mainResults.reduce((a, r) => a + r.score, 0);
  const missed = mainResults.filter(r => r.score < 2);
  const comebacks = run.comebacks;
  planned = null;
  show(
    header(kind === 'trap' ? 'Trap round finished' : 'Session finished'),
    el('h1', {}, mainResults.length ? `${total} of ${mainResults.length * 2}` : 'Done'),
    el('p', { class: 'sub' }, `${plural(mainResults.filter(r => r.score === 2).length, 'question')} right, ${missed.length} to come back.`),
    comebacks.length ? el('div', { class: 'note' }, el('b', {}, plural(comebacks.length, 'comeback') + ': '), 'missed once, now secure.', el('ul', { class: 'checks' }, comebacks.map(q => el('li', {}, q.q)))) : null,
    goalMet ? el('p', { class: 'note' }, `That is your goal for this week: ${plural(S.goal, 'session')}.`) : null,
    news.rounds.length ? el('p', { class: 'note' }, el('b', {}, `${news.rounds.length === 1 ? 'Trap round' : 'Trap rounds'} unlocked: `), news.rounds.join(', ') + '. You will find them under Trap rounds on the home screen.') : null,
    news.badges.map(b => el('p', { class: 'note' }, el('b', {}, `Milestone: ${b.name}. `), b.what)),
    missed.length ? el('h2', {}, 'Worth another look') : null,
    el('ul', { class: 'list' }, missed.map(r => el('li', {},
      el('p', { class: 'q' }, r.q.q), el('p', { class: 'a' }, r.q.a),
      r.q.c ? el('button', { class: 'linkish', type: 'button', onclick: () => openCard(r.q) }, 'Open the card') : null))),
    el('div', { class: 'stack' },
      kind === 'trap'
        ? el('button', { class: 'btn primary', type: 'button', onclick: () => startSession(planTrapRound(topic), 'trap', topic) }, 'Another trap round')
        : el('button', { class: 'btn primary', type: 'button', onclick: () => { const p = planSession(); if (p.length) startSession(p, 'session'); else home(); } }, 'Another session'),
      el('button', { class: 'btn', type: 'button', onclick: home }, 'Home')));
  run = null;
}

// ---- 7.4 My mistakes -----------------------------------------------------------------------------
function mistakesScreen() {
  const list = BANK.questions.filter(q => hasMet(q) && lastSeen(Q[q.id])[1] < 2);
  const groups = new Map();
  for (const q of list) { const name = topicName(q); if (!groups.has(name)) groups.set(name, []); groups.get(name).push(q); }
  show(
    header('My mistakes', home),
    el('h1', {}, 'My mistakes'),
    list.length
      ? [el('p', { class: 'sub' }, 'Every question you last marked 0 or 1. Practising here helps, but a question only counts as recalled when you get it right on a later day.'),
        el('button', { class: 'btn primary', type: 'button', onclick: () => startSession(shuffle(list).slice(0, sessionSize()).map(q => ({ q, cat: 'again' })), 'mistakes') }, `Practise ${Math.min(list.length, sessionSize())} of them`),
        ...[...groups].map(([name, qs]) => [el('h3', {}, `${name} (${qs.length})`),
          el('ul', { class: 'list' }, qs.map(q => el('li', {}, el('p', { class: 'q' }, q.q),
            q.c ? el('button', { class: 'linkish', type: 'button', onclick: () => openCard(q) }, 'Open the card') : null)))])]
      : el('p', { class: 'note' }, 'Nothing here. Questions you mark 0 or 1 wait here until you get them right.'));
}

// ---- 7.4b Trap rounds (plan 5.6; unlock rule: plan section 13) -----------------------------------
function trapRounds() {
  milestones();
  const rows = BANK.topics.filter(t => T.includes(t.k) && trapsOf(t.k).length).map(t => {
    const traps = trapsOf(t.k), met = traps.filter(hasMet);
    if (!S.tr.includes(t.k)) {
      const e = trapEvidence(t.k);
      const sofar = e.n >= RULES.trapNeed ? `${e.n} so far, all from one card` : `${e.n} so far`;
      return el('li', { class: 'locked' }, el('p', { class: 'q' }, t.name),
        el('p', { class: 'a' }, `Locked. Recall ${RULES.trapNeed} questions on this topic, from at least two cards: ${sofar}.`));
    }
    const secure = met.filter(q => Q[q.id].s >= 3).length;
    return el('li', {}, el('p', { class: 'q' }, t.name),
      el('p', { class: 'a' }, met.length ? `${secure} secure of the ${met.length} you have tried. ${met.length} of ${traps.length} explored.` : `${plural(traps.length, 'trap')}, none tried yet.`),
      el('button', { class: 'btn', type: 'button', onclick: () => startSession(planTrapRound(t.k), 'trap', t.k) }, `Start a round of ${Math.min(RULES.trapRound, traps.length)}`));
  });
  show(
    header('Trap rounds', home),
    el('h1', {}, 'Trap rounds'),
    el('p', { class: 'sub' }, 'Each trap is a statement that sounds right and is not: a mistake students often make in the exam. Say what is wrong, and why. A topic’s traps stay out of your ordinary sessions until its round is unlocked.'),
    rows.length ? el('ul', { class: 'list' }, rows) : el('p', { class: 'note' }, 'Tick a topic you have been taught to see its trap rounds here.'));
}

// ---- 7.5 Topics ----------------------------------------------------------------------------------
function topics() {
  const section = year => [el('h3', {}, year), el('div', { class: 'stack' }, BANK.topics.filter(t => t.year === year).map(t => el('div', { class: 'tick' },
    el('input', { type: 'checkbox', id: 't-' + t.k, checked: T.includes(t.k), onchange: e => { T = e.target.checked ? [...T, t.k] : T.filter(k => k !== t.k); save.topics(); planned = null; } }),
    el('label', { for: 't-' + t.k, style: 'flex:1' }, t.name),
    el('button', { class: 'linkish small', type: 'button', onclick: () => { const p = planSession(t.k); if (p.length) startSession(p, 'session'); } }, 'Practise'))))];
  show(
    header('Topics', home),
    el('h1', {}, 'Topics'),
    el('p', { class: 'sub' }, 'Tick what you have been taught. Today’s session draws on every ticked topic; “Practise” gives a session on one topic.'),
    section('Lower Sixth'), section('Upper Sixth'), optionPicker());
}

// ---- 7.6 Progress: the card map (plan 5.6) -------------------------------------------------------
function progress() {
  const counts = [0, 0, 0, 0, 0];
  for (const q of BANK.questions) if (hasMet(q)) counts[Q[q.id].s]++;
  const bands = [];
  const groupsFor = key => {
    const groups = new Map();                    // card (or question group) -> questions
    for (const q of BANK.questions.filter(x => x.t === key)) {
      const g = q.c || q.g || 'other';
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(q);
    }
    return groups;
  };
  const tile = (id, qs) => {
    const met = qs.filter(hasMet);
    const secure = met.filter(q => Q[q.id].s >= 3).length;
    const established = met.filter(q => Q[q.id].s === 4).length;
    const successes = met.filter(q => Q[q.id].s >= 2).length;
    const title = CARDS.cards[id] ? CARDS.cards[id].t : (id === 'other' ? 'Applications' : id);
    let level = 0, line = 'Not yet tried';
    if (met.length) {
      level = 1; line = `${secure} of ${met.length} practised ${met.length === 1 ? 'question' : 'questions'} secure`;
      if (successes === 1 && !secure) line = 'Early evidence';
      else if (successes && !secure) level = 2;
      if (secure) level = 3;
      if (established && established * 2 >= met.length) level = 4;
    }
    return el('div', { class: `tile l${level}` }, el('b', {}, title), line, el('small', {}, `${met.length} of ${qs.length} explored`));
  };
  const keys = [...BANK.topics.map(t => [t.k, t.name]), ...BANK.options.filter(o => o.k === S.option).map(o => [o.k, o.name])];
  for (const [key, name] of keys) {
    if (!T.includes(key)) continue;
    const groups = groupsFor(key);
    const all = [...groups.values()].flat().filter(hasMet);
    bands.push(el('div', { class: 'band' }, el('b', {}, name), el('span', { class: 'small' }, `${all.filter(q => Q[q.id].s >= 3).length} secure`)),
      el('div', { class: 'tiles' }, [...groups].map(([id, qs]) => tile(id, qs))));
  }
  const swatch = (n, text) => el('span', {}, el('i', { style: `background:var(--s${n})` }), text);
  show(
    header('Progress', home),
    el('h1', {}, 'Progress'),
    el('p', {}, `${counts[3] + counts[4]} secure, of which ${counts[4]} well established. ${counts[2]} recalled once. ${counts[1]} still being practised. ${plural(Object.values(Q).filter(r => r.cb).length, 'comeback')}: missed once, now secure.`),
    el('p', { class: 'sub small' }, 'Secure means right on two different days, the second at least a week after you last saw the question. Well established means right again at least five weeks later.'),
    el('h3', {}, 'Milestones'),
    el('ul', { class: 'list badges' }, BADGES.map(b => B[b.k]
      ? el('li', { class: 'earned' }, el('p', { class: 'q' }, b.name), el('p', { class: 'a' }, `${b.what} Earned ${dayText(B[b.k])}.`))
      : el('li', {}, el('p', { class: 'q' }, b.name), el('p', { class: 'a' }, b.need > 1 ? `${b.what} ${Math.min(b.count(), b.need)} of ${b.need} so far.` : `${b.what} Not yet.`)))),
    el('h3', {}, 'Your cards'),
    el('div', { class: 'key' }, swatch(1, 'Practised'), swatch(2, 'Recalled'), swatch(3, 'Secure'), swatch(4, 'Well established')),
    bands.length ? bands : el('p', { class: 'note' }, 'Tick a topic to see its cards here.'));
}

// ---- 7.7 Settings --------------------------------------------------------------------------------
function settings() {
  const status = el('p', { class: 'feedback', role: 'status' });
  const codeBox = el('textarea', { 'aria-label': 'Backup code', placeholder: 'Paste your backup code here' });
  const paste = el('div', { class: 'stack', hidden: true }, codeBox,
    el('button', { class: 'btn', type: 'button', onclick: () => { if (codeBox.value.trim()) restore(codeBox.value, status); } }, 'Restore this code'));
  const fileIn = el('input', { type: 'file', accept: '.txt,text/plain', hidden: true, onchange: async e => { const f = e.target.files[0]; if (f) restore(await f.text(), status); } });
  let code = null;                  // made now, so that Copy can run inside the tap itself (phones insist on that)
  backupCode().then(c => { code = c; });
  const notYet = () => { if (!code) status.textContent = 'One moment, then tap again.'; return !code; };
  show(
    header('Settings', home),
    el('h1', {}, 'Settings'),
    el('h3', {}, 'Year'),
    el('div', { class: 'row' }, YEARS.map(y => el('button', { class: 'btn', type: 'button', 'aria-pressed': String(S.year === y), onclick: () => { setYear(y); save.settings(); save.topics(); planned = null; settings(); } }, y))),
    el('h3', {}, 'Sessions a week'), goalPicker(),
    el('h3', {}, 'Questions in a session'), sizePicker(),
    el('h3', {}, 'Topics and option'), el('button', { class: 'btn', type: 'button', onclick: topics }, 'Choose topics'),
    el('h3', {}, 'Backup'),
    el('p', { class: 'sub small' }, 'Your progress lives only on this phone. Save a backup before changing phone or clearing your browser.'),
    el('div', { class: 'row' },
      el('button', { class: 'btn', type: 'button', onclick: async () => { if (notYet()) return; try { await navigator.clipboard.writeText(code); status.textContent = 'Backup code copied.'; } catch (e) { status.textContent = 'Could not copy. Use “Save as a file”.'; } } }, 'Copy backup code'),
      el('button', { class: 'btn', type: 'button', onclick: () => { if (notYet()) return; const a = el('a', { href: URL.createObjectURL(new Blob([code], { type: 'text/plain' })), download: 'revisio-perpetua-backup.txt' }); a.click(); status.textContent = 'Backup saved.'; } }, 'Save as a file'),
      el('button', { class: 'btn', type: 'button', onclick: () => { paste.hidden = !paste.hidden; } }, 'Restore from a code'),
      el('button', { class: 'btn', type: 'button', onclick: () => fileIn.click() }, 'Restore from a file')),
    paste, fileIn, status,
    privacyNote(),
    installHelp(),
    el('h3', {}, 'Start again'),
    el('button', { class: 'btn', type: 'button', onclick: async () => {
      if (await ask('Erase all your progress on this phone?', 'Erase') && await ask('This cannot be undone. Erase everything?', 'Erase everything')) {
        store.clear(); loadState(); planned = null; firstRun();
      }
    } }, 'Erase my progress'),
    el('p', { class: 'sub small' }, `Version ${VERSION.content || ''}${VERSION.shell ? '-' + VERSION.shell : ''} · ${BANK.questions.length} questions`));
}

// ====================================================================================================
// 8. THE CARD VIEWER - the knowledge card, full screen, only after scoring
// ====================================================================================================
const cardLayer = document.getElementById('cardLayer');
const cardHost = document.getElementById('cardHost');
let cardRoot = null;
const CARD_EXTRA = `
  :host { color-scheme: dark; }
  .wrap { font: 16px/1.55 system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: var(--ink); max-width: 40rem; margin: 0 auto; }
  .card { margin: 0; } .card .fig, .card .tx { display: block; }
  svg { max-width: 100%; height: auto; }
  .hot { outline: 3px solid var(--och); outline-offset: 3px; border-radius: 6px; }`;
function openCard(q) {
  const card = CARDS.cards[q.c];
  if (!card) return;
  if (!cardRoot) {
    cardRoot = cardHost.attachShadow({ mode: 'open' });
    const sheet = new CSSStyleSheet();                               // a constructed sheet: allowed by a strict CSP
    sheet.replaceSync(CARDS.css + CARD_EXTRA);
    cardRoot.adoptedStyleSheets = [sheet];
  }
  const lower = S.year === 'Lower Sixth' && q.c6 && card.h6;       // the Lower Sixth version where there is one
  cardRoot.innerHTML = `<div class="wrap">${lower ? card.h6 : card.h}</div>`;
  document.getElementById('cardTopic').textContent = card.tp;
  if (q.tr) {                                                       // a trap question opens its own trap, highlighted
    const trap = cardRoot.querySelector(`[data-trap="${q.tr}"]`);
    if (trap) { const d = trap.closest('details'); if (d) d.open = true; trap.classList.add('hot'); setTimeout(() => trap.scrollIntoView({ block: 'center' }), 50); }
  }
  cardLayer.hidden = false;
  cardHost.scrollTop = 0;
  document.getElementById('cardClose').focus();
}
document.getElementById('cardClose').addEventListener('click', () => { cardLayer.hidden = true; });

// ====================================================================================================
// 9. BACKUP AND RESTORE (plan 5.8) - everything except anything waiting to be sent
// ====================================================================================================
function checksum(text) {            // FNV-1a, enough to catch a damaged or cut-off code
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}
/** Squeezes or unsqueezes bytes with the browser's own deflate (a phone too old to have it gets the plain code). */
async function pipe(bytes, stream) {
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
}
/** ATH2 = compressed, ATH1 = plain; restore reads both. The checksum is of the text inside. */
async function backupCode() {
  const json = JSON.stringify({ settings: S, topics: T, q: Q, weeks: W, badges: B });
  let bytes = new TextEncoder().encode(json), tag = 'ATH1';
  if (typeof CompressionStream === 'function') {
    try { bytes = await pipe(bytes, new CompressionStream('deflate')); tag = 'ATH2'; } catch (e) { bytes = new TextEncoder().encode(json); }
  }
  let binary = '';
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
  return `${tag}.${btoa(binary)}.${checksum(json)}`;
}
async function restore(code, status) {
  try {
    const [tag, b64, sum] = code.trim().split('.');
    if (tag !== 'ATH1' && tag !== 'ATH2') throw new Error('not a backup code');
    let bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    if (tag === 'ATH2') bytes = await pipe(bytes, new DecompressionStream('deflate'));
    const json = new TextDecoder().decode(bytes);
    if (checksum(json) !== sum) throw new Error('damaged');
    const data = JSON.parse(json);
    if (!await ask('Replace the progress on this phone with this backup?', 'Replace')) return;
    S = data.settings; T = data.topics; Q = data.q; W = data.weeks || {}; B = data.badges || {};
    S.nb = S.nb || []; S.tr = S.tr || [];
    save.settings(); save.topics(); save.q(); save.weeks(); save.badges();
    planned = null;
    status.textContent = 'Progress restored.';
  } catch (e) { status.textContent = 'That backup could not be read. Check that you copied all of it.'; }
}

// ====================================================================================================
// 10. START
// ====================================================================================================
async function start() {
  try {
    const get = async (url) => { const r = await fetch(url, { cache: 'no-cache' }); if (!r.ok) throw new Error(url); return r.json(); };   // always ask the server whether it has changed
    [BANK, CARDS, VERSION] = await Promise.all([get('data/bank.json'), get('data/cards.json'), get('version.json').catch(() => ({}))]);
  } catch (e) {
    show(el('p', { class: 'note' }, 'The questions could not be loaded. Check your connection and open the app again.'));
    return;
  }
  loadState();
  applyResets();
  if (S.done && S.year) home(); else firstRun();
}
start();
// Offline: the service worker keeps the last copy that loaded (not available inside every viewer).
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => { /* the app works without it */ });
}

// ====================================================================================================
// 11. UPDATES - "Update ready" (plan 5.9). The page never reloads itself: a newer version is offered
//     on the home screen only, so it cannot arrive in the middle of a session. version.json carries
//     two fingerprints, written by build_student_app.py: `content` (questions and cards) and `shell`
//     (the app's own files).
// ====================================================================================================
let updateReady = false, lastCheck = 0;
function drawUpdate() {
  const slot = document.getElementById('updateSlot');
  if (!slot || !updateReady) return;
  slot.replaceChildren(el('div', { class: 'note update' },
    el('p', {}, el('b', {}, 'Update ready. '), 'A newer version of the app is waiting. Your progress is kept.'),
    el('button', { class: 'btn small', type: 'button', onclick: () => location.reload() }, 'Update now')));
}
async function checkForUpdate() {
  if (updateReady || !VERSION || navigator.onLine === false || Date.now() - lastCheck < RULES.updateCheck * 60000) return;
  lastCheck = Date.now();
  try {
    const r = await fetch('version.json', { cache: 'no-store' });
    if (!r.ok) return;
    const v = await r.json();
    if ((v.content && v.content !== VERSION.content) || (v.shell && v.shell !== VERSION.shell)) { updateReady = true; drawUpdate(); }
  } catch (e) { /* no signal: look again later */ }
}
// Coming back to an app left open: on the home screen, look for an update and, on a new day, plan afresh.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || !BANK || !document.getElementById('updateSlot')) return;
  if (plannedDay !== today()) home(); else checkForUpdate();
});
