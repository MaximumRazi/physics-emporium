// Physicist Top Trumps · two players.
// The rules for one room. TT_CARDS comes from trumps-cards.js, which build.py writes
// from the Top Trumps page's own cards-data.js, so the two games always share one deck.
// Rooms live in the Arena's storage class under the prefix "tt:", apart from races and duels.
// Presence (away after 20 s, forfeit after 60 s) reuses the Duel's functions.

const TT_CATS = ["theory", "experiment", "maths", "influence", "weirdness"];
const TT_LENGTHS = { quick: { size: 10, cap: 20 }, classic: { size: 16, cap: 120 } };
const TT_NEXT_AUTO = 15000;          // a finished round moves on by itself after 15 s
const ttValid = s => !!s && Object.hasOwn(TT_LENGTHS, s.len);

// Names: letters, spaces, apostrophes and hyphens, at most 16 characters.
function ttName(raw, fallback){
  const s = String(raw ?? "").replace(/\s+/g, " ").trim();
  return /^[\p{L}][\p{L} '’-]{0,15}$/u.test(s) ? s : fallback;
}

// Deal fresh hands to the same seats. Chooser for round 1 is random.
function ttDeal(r, now){
  const size = TT_LENGTHS[r.settings.len].size;
  const ids = shuffle(TT_CARDS.map((_, i) => i)).slice(0, 2 * size);
  r.decks = [ids.slice(0, size), ids.slice(size)];
  r.pot = []; r.round = 1; r.last = null; r.results = [];
  r.chooser = crypto.getRandomValues(new Uint8Array(1))[0] % 2;
  r.phase = "choosing"; r.nextAt = null; r.outcome = null;
  r.roundId = crypto.randomUUID(); r.expires = now + TTL;
  for (const p of r.players){ p.ready = false; p.next = false; p.rematch = false; }
}

function newTrumps(settings, now = Date.now()){
  return { kind: "trumps", phase: "lobby", revision: 0, roundId: crypto.randomUUID(),
           settings: { len: settings.len }, players: [], decks: [[], []], pot: [],
           round: 0, chooser: 0, last: null, results: [], nextAt: null, expires: now + TTL };
}

const ttPlayer = (token, name) => ({ token, name, ack: 0, ready: false, next: false, rematch: false });

// The chooser picks a category: compare the two top cards and move them.
function ttResolve(r, key, now){
  const a = r.decks[0].shift(), b = r.decks[1].shift();
  const va = TT_CARDS[a][key], vb = TT_CARDS[b][key];
  const winner = va > vb ? 0 : vb > va ? 1 : null;
  let gained = 0;
  if (winner === null){
    r.pot.push(a, b);                                   // tie: both cards wait in the pot
  } else {
    const won = [a, b, ...r.pot]; gained = won.length - 1; // the winner's own card is not a gain
    r.decks[winner].push(...won); r.pot = [];
  }
  r.last = { round: r.round, key, cards: [a, b], values: [va, vb], winner, pickedBy: r.chooser, gained, pot: r.pot.length };
  r.results.push(winner);
  if (winner !== null) r.chooser = winner;              // the round's winner chooses next
  for (const p of r.players) p.next = false;
  const cap = TT_LENGTHS[r.settings.len].cap;
  if (!r.decks[0].length || !r.decks[1].length || r.round >= cap){
    r.phase = "finished"; r.expires = now + FINISH_TTL; r.nextAt = null;
  } else {
    r.phase = "reveal"; r.nextAt = now + TT_NEXT_AUTO;
  }
}

function ttAdvance(r){
  r.round++; r.phase = "choosing"; r.nextAt = null;
  for (const p of r.players) p.next = false;
}

function ttTick(r, now){
  if (r.phase === "reveal" && r.nextAt && now >= r.nextAt){ ttAdvance(r); return true; }
  return false;
}
const ttAlarmAt = r => r.phase === "reveal" && r.nextAt ? Math.min(r.expires, r.nextAt) : r.expires;

// Who is ahead on cards held (the pot belongs to nobody).
const ttLead = (r, n) => r.decks[n].length - r.decks[1 - n].length;

function ttCard(i){
  const c = TT_CARDS[i];
  return { id: i, name: c.name, role: c.role, era: c.era, img: c.img, wiki: c.wiki, blurb: c.blurb,
           fact: c.facts?.length ? c.facts[i % c.facts.length] : "",
           stats: Object.fromEntries(TT_CATS.map(k => [k, c[k]])) };
}

function ttView(r, p, now = Date.now()){
  const n = r.players.indexOf(p), other = r.players[1 - n];
  const playing = r.phase === "choosing" || r.phase === "reveal" || r.phase === "finished";
  const last = r.last ? { ...r.last, mine: ttCard(r.last.cards[n]), theirs: ttCard(r.last.cards[1 - n]),
                          myValue: r.last.values[n], theirValue: r.last.values[1 - n],
                          result: r.last.winner === null ? "tie" : r.last.winner === n ? "win" : "loss",
                          pickedByMe: r.last.pickedBy === n } : null;
  return {
    type: "state", kind: "trumps", roundId: r.roundId, revision: r.revision, phase: r.phase, serverNow: now,
    number: n, ack: p.ack, settings: r.settings, cap: TT_LENGTHS[r.settings.len].cap,
    round: r.round, myTurn: r.phase === "choosing" && r.chooser === n,
    players: r.players.map(v => ({ name: v.name, ready: v.ready, next: v.next })),
    myCount: playing ? r.decks[n].length : 0, theirCount: playing && other ? r.decks[1 - n].length : 0,
    pot: r.pot.length,
    // Only your own top card is ever sent while choosing; the rival's arrives with the result.
    myCard: r.phase === "choosing" && r.decks[n].length ? ttCard(r.decks[n][0]) : null,
    last, results: r.results.map(w => w === null ? "tie" : w === n ? "win" : "loss"),
    nextAt: r.nextAt, ready: p.ready, next: p.next, lead: playing && other ? ttLead(r, n) : 0,
    outcome: r.outcome ? { reason: r.outcome.reason, result: r.outcome.loser === null ? "void" : r.outcome.loser === n ? "loss" : "win" } : null,
    rivalAwayUntil: other?.awayUntil ?? null, rivalLeft: !!other?.left,
    rematch: { mine: !!p.rematch, theirs: !!other?.rematch }
  };
}

// Only server receipt time counts. Every action after joining carries seq = ack + 1.
function ttApply(r, a, now){
  const fail = (message, fatal = false) => ({ error: { type: "error", message, fatal }, changed: false });
  if (!a || typeof a.token !== "string" || !/^[a-f0-9]{32}$/.test(a.token)) return fail("Invalid session.", true);
  if (!r || now >= r.expires) return fail("This game has expired. Start a new one.", true);
  let changed = ttTick(r, now), p = r.players.find(x => x.token === a.token);
  if (a.type === "join"){
    if (!p){
      if (r.phase !== "lobby" || r.players.length >= 2) return { error: fail("This game is full or has started.", true).error, changed };
      p = ttPlayer(a.token, ttName(a.name, "Player " + (r.players.length + 1)));
      if (r.players.some(x => x.name === p.name)) p.name += " 2";
      r.players.push(p); if (r.players.length === 2) r.pairedAt = now; changed = true;
    }
    return { p, changed };
  }
  if (!p) return { error: fail("Session not found.", true).error, changed };
  if (a.type === "leave"){
    if (p.left) return { p, changed };
    p.left = true;
    if (r.phase === "lobby") duelFreeSeat(r, p);
    else if (r.phase !== "finished") duelForfeit(r, r.players.indexOf(p), "withdrew", now);
    return { p, changed: true };
  }
  if (a.type === "state" || !Number.isSafeInteger(a.seq) || a.seq !== p.ack + 1) return { p, changed };
  p.ack = a.seq; changed = true;
  const n = r.players.indexOf(p);
  if (a.type === "ready" && r.phase === "lobby" && r.players.length === 2){
    p.ready = true;
    if (r.players.every(x => x.ready)) ttDeal(r, now);
  } else if (a.type === "pick" && r.phase === "choosing" && r.chooser === n && a.round === r.round && TT_CATS.includes(a.key)){
    ttResolve(r, a.key, now);
  } else if (a.type === "next" && r.phase === "reveal" && a.round === r.round){
    p.next = true;
    if (r.players.every(x => x.next)) ttAdvance(r);
  } else if (a.type === "rematch" && r.phase === "finished" && !r.players.some(x => x.left)){
    p.rematch = true;
    if (r.players.every(x => x.rematch)) ttDeal(r, now);
  }
  return { p, changed };
}
