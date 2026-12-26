// Two-player Top Trumps, run against the local adapter only (never the public Worker).
const assert = require('node:assert/strict'), { randomBytes } = require('node:crypto');
const server = require('./local-room-server.cjs'), base = 'http://127.0.0.1:8767';
async function request(path, data){
  const r = await fetch(base + path, { method: 'POST', headers: { Origin: base, 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  return r.json();
}
const CATS = ['theory', 'experiment', 'maths', 'influence', 'weirdness'];

(async () => {
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(8767, '127.0.0.1', resolve); });
  const html = await (await fetch(base + '/trumps')).text();
  assert(html.includes('Physicist Top Trumps') && !html.includes('@TRUMPS'));
  assert.equal((await request('/trumps/create', { len: 'endless' })).error, 'Invalid game settings');

  async function newGame(len, names = ['Ada', 'Max']){
    const made = await request('/trumps/create', { len }); assert.match(made.code, /^[A-Z2-9]{6}$/);
    const path = '/trumps/room/' + made.code, tokens = [randomBytes(16).toString('hex'), randomBytes(16).toString('hex')], seq = [0, 0];
    const act = (n, type, extra = {}) => request(path, { token: tokens[n], type, ...(['join', 'state', 'leave'].includes(type) ? {} : { seq: ++seq[n] }), ...extra });
    const a = await act(0, 'join', { name: names[0] }), b = await act(1, 'join', { name: names[1] });
    assert.equal(a.number, 0); assert.equal(b.number, 1); assert.equal(b.players[0].name, names[0]);
    return { path, act };
  }

  // 1. A full quick game played out by both players
  const { path, act } = await newGame('quick', ['Ada', '<script>']);
  assert.equal((await act(0, 'state')).players[1].name, 'Player 2', 'unsafe name replaced');
  assert.equal((await request(path, { type: 'join', token: randomBytes(16).toString('hex') })).type, 'error', 'third player refused');
  await act(0, 'ready'); let s = await act(1, 'ready');
  assert.equal(s.phase, 'choosing'); assert.equal(s.myCount + s.theirCount, 20); assert.equal(s.round, 1);
  let rounds = 0, ties = 0;
  while (true){
    const v = [await act(0, 'state'), await act(1, 'state')];
    if (v[0].phase === 'finished') break;
    assert.equal(v[0].phase, 'choosing');
    const chooser = v[0].myTurn ? 0 : 1; assert.equal(v[1 - chooser].myTurn, false);
    // Only your own card is sent while choosing.
    assert(v[0].myCard && v[1].myCard && v[0].myCard.id !== v[1].myCard.id);
    assert(!JSON.stringify({ ...v[0], last: null }).includes(JSON.stringify(v[1].myCard.name)), 'rival card hidden');
    // The other player cannot choose, a wrong round number is ignored, a bad category is ignored.
    await act(1 - chooser, 'pick', { key: 'maths', round: v[0].round });
    await act(chooser, 'pick', { key: 'maths', round: v[0].round + 5 });
    await act(chooser, 'pick', { key: 'charm', round: v[0].round });
    assert.equal((await act(0, 'state')).phase, 'choosing');
    const card = v[chooser].myCard, key = CATS.reduce((b, k) => card.stats[k] > card.stats[b] ? k : b, CATS[0]);
    const r = await act(chooser, 'pick', { key, round: v[0].round }); rounds++;
    assert(['reveal', 'finished'].includes(r.phase)); assert.equal(r.last.key, key); assert.equal(r.last.myValue, card.stats[key]);
    if (r.last.result === 'tie') ties++;
    assert.equal(r.myCount + r.theirCount + r.pot, 20, 'cards conserved');
    const o = await act(1 - chooser, 'state');
    assert.equal(o.last.theirs.name, card.name, 'rival sees the chooser’s card after the reveal');
    assert.equal(o.last.result, { win: 'loss', loss: 'win', tie: 'tie' }[r.last.result]);
    if (r.phase === 'finished') break;
    const n1 = await act(0, 'next', { round: r.round }); assert.equal(n1.phase, 'reveal', 'one Next is not enough');
    const n2 = await act(1, 'next', { round: r.round }); assert.equal(n2.phase, 'choosing'); assert.equal(n2.round, r.round + 1);
  }
  assert(rounds <= 20, 'quick game ends by round 20');
  const end = [await act(0, 'state'), await act(1, 'state')];
  assert.equal(end[0].lead, -end[1].lead); assert.equal(end[0].outcome, null);

  // 2. Rematch needs both
  let m = await act(0, 'rematch'); assert.equal(m.phase, 'finished'); assert(m.rematch.mine);
  m = await act(1, 'rematch'); assert.equal(m.phase, 'choosing'); assert.equal(m.round, 1); assert.equal(m.myCount + m.theirCount, 20);
  assert.equal(m.results.length, 0);

  // 3. Leaving in the middle hands the game to the other player
  await act(1, 'leave');
  const after = await act(0, 'state'); assert.equal(after.phase, 'finished'); assert.deepEqual(after.outcome, { reason: 'withdrew', result: 'win' });
  assert.equal((await act(0, 'rematch')).phase, 'finished', 'no rematch once someone has left');

  // 4. Classic: 16 cards each, played until one hand is empty (or the 120-round cap)
  const c = await newGame('classic'); await c.act(0, 'ready'); s = await c.act(1, 'ready'); assert.equal(s.myCount + s.theirCount, 32);
  let guard = 0;
  while (s.phase !== 'finished' && guard++ < 200){
    const v = [await c.act(0, 'state'), await c.act(1, 'state')], ch = v[0].myTurn ? 0 : 1;
    const r = await c.act(ch, 'pick', { key: CATS[guard % 5], round: v[0].round });
    if (r.phase === 'finished'){ s = r; break; }
    await c.act(0, 'next', { round: r.round }); s = await c.act(1, 'next', { round: r.round });
  }
  assert.equal(s.phase, 'finished');
  const fin = await c.act(0, 'state');
  assert(fin.myCount === 0 || fin.theirCount === 0 || fin.round === 120, 'classic ends with an empty hand');

  // 5. Lobby: leaving before the start just frees the seat
  const d = await newGame('quick'); await d.act(1, 'leave');
  const lob = await d.act(0, 'state'); assert.equal(lob.phase, 'lobby'); assert.equal(lob.players.length, 1);

  // 6. A finished round moves on by itself after 15 s if nobody presses Next
  const e = await newGame('quick'); await e.act(0, 'ready'); s = await e.act(1, 'ready');
  const ch = s.myTurn ? 1 : 0, w = await e.act(ch, 'state');
  const rr = await e.act(ch, 'pick', { key: 'maths', round: w.round }); assert.equal(rr.phase, 'reveal');
  await new Promise(r => setTimeout(r, 15400));
  const moved = await e.act(0, 'state'); assert.equal(moved.phase, 'choosing'); assert.equal(moved.round, 2);

  console.log(`PASS: page served, settings checked, names cleaned, third player refused, hidden hands, only the chooser can pick, stale and invalid picks ignored, ${rounds}-round quick game (${ties} ties) with cards conserved, both Next presses needed, rematch, withdrawal forfeits, classic plays to an empty hand, lobby seat reopens, round moves on by itself after 15 s.`);
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => server.close());
