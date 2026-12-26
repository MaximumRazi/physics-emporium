'use strict';
// Physicist Top Trumps · two players. The server deals and decides; this page shows it.

// ===== 1. Basics =====
const $ = id => document.getElementById(id), show = (id, v) => { $(id).hidden = !v; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CATS = [
  { key: 'theory',     label: 'Theoretical Insight',  icon: '💡' },
  { key: 'experiment', label: 'Experimental Skill',   icon: '🔬' },
  { key: 'maths',      label: 'Mathematical Ability', icon: '🧮' },
  { key: 'influence',  label: 'Influence & Legacy',   icon: '🏛️' },
  { key: 'weirdness',  label: 'Weirdness Factor',     icon: '🌀' }
];
const label = k => CATS.find(c => c.key === k)?.label || k;
const SESSION = 'tt-duel-session', NAME = 'tt-duel-name';
const forcedPoll = new URLSearchParams(location.search).get('transport') === 'poll';

let pin = '', token = '', state = null, pending = null, busy = false, socket = null, transport = '', generation = 0;
let pollTimer = null, sendTimer = null, retryDelay = 0, lastSignal = 0, clockOffset = 0;
let shownRound = 0, animating = false, revealDone = false, shownFinish = '';

function note(t){ $('notice').textContent = t || ''; }
function makeToken(){ return Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join(''); }
function remember(){ try { sessionStorage.setItem(SESSION, JSON.stringify({ pin, token })); } catch {} }
function forget(){ try { sessionStorage.removeItem(SESSION); } catch {} }
function myName(){ try { return localStorage.getItem(NAME) || ''; } catch { return ''; } }

// ===== 2. Connection (WebSocket, with HTTPS polling as the fallback, as in the Duel) =====
async function api(path, data){
  const r = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), cache: 'no-store' });
  return r.json();
}
const roomPath = () => '/trumps/room/' + pin;
function stop(){
  generation++; clearTimeout(pollTimer); clearTimeout(sendTimer);
  if (socket){ socket.onclose = null; socket.close(); socket = null; }
  busy = false; pending = null; state = null; transport = ''; retryDelay = 0;
}
function joinMessage(){ return { type: 'join', token, name: $('name').value.trim() || myName() }; }
function accept(v){
  if (v.type === 'error'){
    note(v.message);
    if (v.fatal){ stop(); forget(); show('home', true); show('game', false); }
    return;
  }
  if (v.type !== 'state' || (state && v.revision < state.revision)) return;
  if (pending && v.ack >= pending.seq){ pending = null; clearTimeout(sendTimer); }
  if (Number.isFinite(v.serverNow)) clockOffset = v.serverNow - Date.now();
  state = v; note(''); render();
}
async function poll(data){
  const g = generation; if (busy) return; busy = true;
  try { const v = await api(roomPath(), data); if (g !== generation) return; busy = false; retryDelay = 0; accept(v); }
  catch { if (g !== generation) return; busy = false; retryDelay = Math.min(4000, retryDelay ? retryDelay * 2 : 500); note('Connection interrupted. Reconnecting…'); }
  finally { if (g === generation){ busy = false; schedulePoll(); } }
}
function schedulePoll(){
  clearTimeout(pollTimer);
  if (transport === 'poll' && pin) pollTimer = setTimeout(() => poll(pending || (state ? { type: 'state', token } : joinMessage())),
    retryDelay || (pending ? 20 : state?.phase === 'finished' ? 3000 : 400));
}
function fallback(g){
  if (g !== generation || transport === 'poll') return;
  if (socket){ socket.onclose = null; socket.close(); socket = null; }
  clearTimeout(sendTimer); transport = 'poll'; poll(joinMessage());
}
function connect(){
  const g = generation;
  if (forcedPoll){ fallback(g); return; }
  transport = 'ws';
  try { socket = new WebSocket((location.protocol === 'https:' ? 'wss:' : 'ws:') + '//' + location.host + roomPath()); }
  catch { fallback(g); return; }
  const opening = setTimeout(() => fallback(g), 2000);
  socket.onopen = () => { clearTimeout(opening); socket.send(JSON.stringify(joinMessage())); };
  socket.onmessage = e => { if (g !== generation) return; lastSignal = Date.now(); if (e.data === 'pong') return; try { accept(JSON.parse(e.data)); } catch { note('Invalid response.'); } };
  socket.onerror = () => { clearTimeout(opening); fallback(g); };
  socket.onclose = () => { clearTimeout(opening); fallback(g); };
}
// Tell the server this device is still here (it counts you away after 20 s of silence).
setInterval(() => {
  if (transport !== 'ws' || socket?.readyState !== 1 || state?.phase === 'finished') return;
  if (Date.now() - lastSignal > 25000){ fallback(generation); return; }
  try { socket.send('ping'); } catch { fallback(generation); }
}, 10000);
function sendAction(type, more = {}){
  if (!state || pending) return;
  pending = { type, token, seq: state.ack + 1, ...more };
  if (transport === 'ws' && socket?.readyState === WebSocket.OPEN){
    socket.send(JSON.stringify(pending)); const g = generation; sendTimer = setTimeout(() => fallback(g), 2500);
  } else if (!busy){ clearTimeout(pollTimer); poll(pending); }
  render();
}
function enter(code, t = makeToken()){
  stop(); pin = code; token = t; shownRound = 0; shownFinish = ''; animating = false;
  remember(); $('code').textContent = pin; show('home', false); show('game', true);
  $('headline').textContent = 'Connecting…'; connect();
}

// ===== 3. Drawing a card =====
// opts: clickable (your turn), chosen (category key), flag (text on that row),
//       mine (you chose it), hide (category whose number shows as "?")
function drawCard(box, c, opts = {}){
  box.className = 'tcard' + (opts.extra ? ' ' + opts.extra : '');
  box.replaceChildren();
  if (!c){ box.classList.add('back'); return; }
  const head = document.createElement('div'); head.className = 'head';
  const img = document.createElement('img'); img.className = 'portrait'; img.alt = c.name; img.src = 'https://physicsemporium.com/sanctum/frippery/top-trumps/' + c.img;
  const info = document.createElement('div');
  for (const [cls, text] of [['name', c.name], ['role', c.role], ['era', c.era]]){ const d = document.createElement('div'); d.className = cls; d.textContent = text; info.append(d); }
  head.append(img, info);
  const fact = document.createElement('div'); fact.className = 'fact'; fact.textContent = c.fact || c.blurb;
  const rows = document.createElement('div'); rows.className = 'rows';
  for (const cat of CATS){
    const row = document.createElement(opts.clickable ? 'button' : 'div'); row.className = 'row'; row.dataset.key = cat.key;
    const name = document.createElement('span'); name.textContent = cat.icon + '  ' + cat.label;
    const val = document.createElement('b'); val.textContent = opts.hide === cat.key ? '?' : c.stats[cat.key];
    row.append(name);
    if (opts.chosen === cat.key){
      row.classList.add('chosen'); if (opts.mine) row.classList.add('mine');
      if (opts.flag){ const f = document.createElement('span'); f.className = 'flag'; f.textContent = opts.flag; row.append(f); }
    }
    row.append(val);
    if (opts.clickable){ row.type = 'button'; row.setAttribute('aria-label', `Choose ${cat.label}: ${c.stats[cat.key]}`); row.onclick = () => pick(cat.key); }
    rows.append(row);
  }
  box.append(head, fact, rows);
}

// ===== 4. Rendering the state =====
function text(id, v){ $(id).textContent = v ?? ''; }
function rivalName(){ return state?.players[1 - state.number]?.name || 'Your friend'; }
function scoreboard(counts){
  const s = state, me = s.players[s.number];
  text('youName', (me?.name || 'You') + ' (you)'); text('themName', s.players[1 - s.number]?.name || 'Waiting…');
  const [a, b] = counts || [s.myCount, s.theirCount];
  text('youCount', a); text('themCount', b);
  $('tugYou').style.width = (a + b ? 100 * a / (a + b) : 50) + '%';
  text('potLabel', s.pot ? `${s.pot} card${s.pot === 1 ? '' : 's'} in the pot` : '');
  text('roundLabel', s.phase === 'lobby' ? 'Waiting to start' : s.settings.len === 'quick' ? `Round ${s.round} of ${s.cap}` : `Round ${s.round}`);
  text('rivalWho', rivalName());
  $('history').replaceChildren(...s.results.map(r => { const i = document.createElement('i'); i.className = r; i.title = r; return i; }));
}
function render(){
  const s = state; if (!s) return;
  const lobby = s.phase === 'lobby';
  show('lobby', lobby); show('board', !lobby); show('leave', true);
  document.body.classList.add('playing');
  $('board').classList.toggle('choosing', s.phase === 'choosing' && !animating);
  awayNotice();
  if (lobby){
    scoreboard([0, 0]);
    $('seats').replaceChildren(...s.players.map((p, i) => { const li = document.createElement('li'); li.textContent = p.name + (i === s.number ? ' (you)' : '') + (p.ready ? ' · ready' : ''); return li; }));
    const two = s.players.length === 2;
    text('lobbyText', two ? 'Both here. Press ready when you are.' : 'Share the code with your friend. They open this page and choose “Join”.');
    show('ready', two); $('ready').disabled = s.ready || !!pending;
    text('ready', s.ready ? 'Waiting for your friend…' : "I'm ready");
    return;
  }
  // A result we have not shown yet: play it, then the rest follows.
  if (s.last && s.last.round !== shownRound && (s.phase === 'reveal' || s.phase === 'finished')){
    if (!animating) reveal(s.last);
    return;
  }
  if (animating) return;
  if (s.phase === 'choosing'){
    shownRound = s.last?.round ?? 0; revealDone = false;
    scoreboard();
    show('end', false); setNext(false, 'Next round'); show('next', false);
    drawCard($('myCard'), s.myCard, { clickable: s.myTurn && !pending, extra: s.myTurn ? 'myturn' : '' });
    drawCard($('theirCard'), null);
    text('headline', s.myTurn ? 'Your turn' : `${rivalName()} is choosing…`);
    text('detail', s.myTurn ? 'Choose a category on your card.' : 'Your card is ready. Wait for their choice.');
    text('auto', '');
  } else {
    scoreboard();
    if (s.phase === 'finished' && !s.last){ setNext(false, 'Next round'); finish(); }
    else afterReveal();
  }
}
function setNext(on, label, gold){
  show('next', true);
  $('next').disabled = !on; text('next', label);
  $('next').classList.toggle('ready', !!gold);
}
// What the middle panel says once a result has been shown.
function afterReveal(){
  const s = state, L = s.last; if (!L) return;
  if (s.phase === 'finished'){ setNext(false, 'Next round'); finish(); return; }
  const rivalReady = s.players[1 - s.number]?.next;
  if (s.next) setNext(false, 'Waiting for ' + rivalName() + '…');
  else setNext(!pending, 'Next round', revealDone);
  text('auto', rivalReady && !s.next ? `${rivalName()} is ready for the next round.` : '');
}
function finish(){
  const s = state, o = s.outcome;
  if (shownFinish === s.roundId) { rematchButton(); return; }
  shownFinish = s.roundId; show('end', true);
  let title, body;
  if (o){
    title = o.result === 'win' ? 'You win!' : o.result === 'loss' ? 'Game over' : 'Game abandoned';
    body = o.result === 'win' ? (o.reason === 'withdrew' ? `${rivalName()} left the game, so it's yours.` : `${rivalName()} lost connection and didn't come back in time.`)
         : o.result === 'loss' ? 'You were away for more than a minute, so the game went to your friend.' : 'Neither player came back in time.';
  } else {
    title = s.lead > 0 ? 'You win the game!' : s.lead < 0 ? `${rivalName()} wins the game` : "It's a draw!";
    body = `Final count: you ${s.myCount}, ${rivalName()} ${s.theirCount}.` + (s.pot ? ` ${s.pot} card${s.pot === 1 ? '' : 's'} left in the pot.` : '');
    if (s.lead > 0 && !REDUCED) fireworks(3);
  }
  text('endTitle', title); text('endText', body);
  text('headline', title); text('detail', '');
  rematchButton();
}
function rematchButton(){
  const s = state;
  show('rematch', !s.rivalLeft && !s.outcome?.reason?.startsWith('withdrew'));
  $('rematch').disabled = s.rematch.mine || !!pending;
  text('rematch', s.rematch.mine ? `Waiting for ${rivalName()}…` : s.rematch.theirs ? `${rivalName()} wants a rematch: play again` : 'Play again');
}
function awayNotice(){
  const s = state, until = s?.rivalAwayUntil;
  if (!until || s.phase === 'finished'){ show('away', false); return; }
  const secs = Math.max(0, Math.ceil((until - (Date.now() + clockOffset)) / 1000));
  show('away', true);
  text('away', s.phase === 'lobby' ? `${rivalName()} lost connection. Their seat reopens in ${secs} s.` : `${rivalName()} lost connection. The game is yours in ${secs} s unless they come back.`);
}
setInterval(() => {
  if (!state) return;
  awayNotice();
  if (state.phase === 'reveal' && state.nextAt && !animating){
    const secs = Math.max(0, Math.ceil((state.nextAt - (Date.now() + clockOffset)) / 1000));
    if (!state.players[1 - state.number]?.next || state.next) text('auto', `Next round starts by itself in ${secs} s.`);
  }
}, 500);

// ===== 5. The reveal =====
async function reveal(L){
  animating = true; const g = generation, s = state, rival = rivalName();
  $('board').classList.remove('choosing');
  const alive = () => g === generation;
  show('end', false); setNext(false, 'Next round'); text('auto', '');
  // The counts before this round: the winner gained L.gained cards, the loser lost one.
  const before = L.result === 'win' ? [s.myCount - L.gained, s.theirCount + 1]
               : L.result === 'loss' ? [s.myCount + 1, s.theirCount - L.gained]
               : [s.myCount + 1, s.theirCount + 1];
  scoreboard(before);
  // a) whose choice, shown on your card
  drawCard($('myCard'), L.mine, { chosen: L.key, mine: L.pickedByMe, flag: L.pickedByMe ? 'YOU PICK' : `${rival.toUpperCase()} PICKS` });
  drawCard($('theirCard'), null);
  text('headline', L.pickedByMe ? `You chose ${label(L.key)}` : `${rival} chose ${label(L.key)}`);
  text('detail', `Your ${label(L.key)}: ${L.myValue}`);
  if (!REDUCED) await sleep(L.pickedByMe ? 500 : 1100); if (!alive()) return;
  // b) the rival's card turns over, its number still hidden
  drawCard($('theirCard'), L.theirs, { chosen: L.key, hide: L.key, extra: REDUCED ? '' : 'flip' });
  if (!REDUCED) await sleep(550); if (!alive()) return;
  // c) the rival's number counts up
  const val = $('theirCard').querySelector(`.row[data-key="${L.key}"] b`);
  if (!REDUCED){
    const t0 = performance.now(), dur = 900;
    await new Promise(res => { (function step(){ const f = Math.min(1, (performance.now() - t0) / dur); val.textContent = Math.round(L.theirValue * (1 - Math.pow(1 - f, 3))); f < 1 ? requestAnimationFrame(step) : res(); })(); });
    if (!alive()) return;
  }
  val.textContent = L.theirValue;
  // d) the verdict
  const margin = Math.abs(L.myValue - L.theirValue);
  if (L.result === 'win'){
    $('myCard').classList.add('win'); $('theirCard').classList.add('lose');
    banner(margin === 1 ? 'BY ONE POINT!' : 'You win the round!', `+${L.gained} card${L.gained === 1 ? '' : 's'}`, '');
    if (!REDUCED) fireworks(L.gained >= 3 ? 2 : 1);
    try { navigator.vibrate?.(60); } catch {}
    text('headline', 'You win the round!'); text('detail', `${L.myValue} beats ${L.theirValue}. You choose next.`);
  } else if (L.result === 'loss'){
    $('theirCard').classList.add('win'); $('myCard').classList.add('lose');
    banner(`${rival} wins the round`, `${L.theirValue} beats ${L.myValue}`, 'lose');
    text('headline', `${rival} wins the round`); text('detail', `${L.theirValue} beats ${L.myValue}. ${rival} chooses next.`);
  } else {
    banner('A tie!', `Both cards go into the pot`, 'tie');
    text('headline', 'A tie!'); text('detail', `Both ${L.myValue}. The pot goes to whoever wins the next round.`);
  }
  if (!REDUCED) await sleep(900); if (!alive()) return;
  shownRound = L.round; animating = false; revealDone = true;
  scoreboard(); render();
}
function banner(big, small, cls){
  const b = $('banner'); b.className = 'banner ' + cls; b.replaceChildren(big);
  if (small){ const s = document.createElement('small'); s.textContent = small; b.append(s); }
  requestAnimationFrame(() => b.classList.add('show'));
  setTimeout(() => b.classList.remove('show'), REDUCED ? 1200 : 1500);
}

// ===== 6. Fireworks =====
const fx = $('fx'), ctx = fx.getContext('2d'); let sparks = [], fxRunning = false;
function fireworks(bursts){
  fx.width = innerWidth; fx.height = innerHeight;
  const colours = ['#ffd27d', '#7fe0b0', '#8fd1ff', '#ff9fb3', '#ffffff'];
  for (let b = 0; b < bursts; b++){
    const x = innerWidth * (0.25 + 0.5 * Math.random()), y = innerHeight * (0.25 + 0.25 * Math.random()), delay = b * 350;
    for (let i = 0; i < 70; i++){
      const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 5;
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 60 + Math.random() * 30, born: performance.now() + delay, c: colours[i % colours.length] });
    }
  }
  if (!fxRunning){ fxRunning = true; requestAnimationFrame(drawSparks); }
}
function drawSparks(){
  const t = performance.now(); ctx.clearRect(0, 0, fx.width, fx.height);
  sparks = sparks.filter(p => p.life > 0);
  for (const p of sparks){
    if (t < p.born) continue;
    p.x += p.vx; p.y += p.vy; p.vy += 0.08; p.vx *= 0.985; p.life--;
    ctx.globalAlpha = Math.min(1, p.life / 40); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, 3, 3);
  }
  ctx.globalAlpha = 1;
  if (sparks.length) requestAnimationFrame(drawSparks); else { fxRunning = false; ctx.clearRect(0, 0, fx.width, fx.height); }
}

// ===== 7. Buttons =====
function pick(key){
  if (!state?.myTurn || pending) return;
  // Mark the choice at once; the result arrives from the server.
  const row = $('myCard').querySelector(`.row[data-key="${key}"]`); row?.classList.add('chosen', 'mine');
  sendAction('pick', { key, round: state.round });
}
$('next').onclick = () => { if (state?.phase === 'reveal' && !state.next) sendAction('next', { round: state.round }); };
$('ready').onclick = () => sendAction('ready');
$('rematch').onclick = () => sendAction('rematch');
$('copy').onclick = async () => { try { await navigator.clipboard.writeText(pin); note('Code copied.'); } catch { note('Code: ' + pin); } };
$('create').onclick = async () => {
  if ($('create').disabled) return; $('create').disabled = true; saveName();
  try { const v = await api('/trumps/create', { len: $('len').value }); if (v.code) enter(v.code); else note(v.error || 'Could not start a game.'); }
  catch { note('Could not connect.'); } finally { $('create').disabled = false; }
};
$('join').onsubmit = e => {
  e.preventDefault(); saveName();
  const c = $('joinCode').value.trim().toUpperCase();
  if (!/^[A-Z2-9]{6}$/.test(c)){ note('Enter the six-character code.'); return; }
  enter(c);
};
function saveName(){ try { localStorage.setItem(NAME, $('name').value.trim()); } catch {} }
$('leave').onclick = async () => {
  const live = state && !['lobby', 'finished'].includes(state.phase);
  if (live && !confirm('Leave the game? Your friend will win.')) return;
  const path = roomPath(), seated = !!(pin && token), body = { type: 'leave', token };
  stop(); forget(); $('leave').disabled = true;
  if (seated) await Promise.race([api(path, body).catch(() => {}), sleep(2000)]);
  location.reload();
};

// ===== 8. Start: fill in the name, rejoin a game this tab was already in =====
$('name').value = myName();
const fromLink = new URLSearchParams(location.search).get('code');
if (fromLink && /^[A-Za-z2-9]{6}$/.test(fromLink)) $('joinCode').value = fromLink.toUpperCase();
try {
  const saved = JSON.parse(sessionStorage.getItem(SESSION) || 'null');
  if (saved && /^[A-Z2-9]{6}$/.test(saved.pin) && /^[a-f0-9]{32}$/.test(saved.token)) enter(saved.pin, saved.token);
} catch {}
