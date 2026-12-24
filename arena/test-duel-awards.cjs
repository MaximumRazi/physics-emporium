/* Duel XP and awards: the browser code as shipped, run without a page. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const worker=fs.readFileSync('arena-beta-worker.mjs','utf8'),html=JSON.parse(worker.slice(worker.indexOf('const DUEL_HTML=')+16).trim().slice(0,-1));
const code=html.slice(html.indexOf('<script>')+8,html.indexOf('</script>'));
const race=fs.readFileSync('live-client.js','utf8'),backup=race.slice(race.indexOf('function packArena('),race.indexOf('function summaryArena('));
const part=code.slice(code.indexOf('const ranks='),code.indexOf('function subtitle('));
const els=new Map(),saved=new Map(),$=id=>{if(!els.has(id))els.set(id,{});return els.get(id)};
const ctx=vm.createContext({$,DEMO:false,pin:'ROOM22',localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)}});
vm.runInContext(part+backup,ctx);const run=s=>vm.runInContext(s,ctx);
let n=0;
// w: who took each seal (0 me, 1 rival, null halved)
function duel(w,more={}){const mine=w.filter(x=>x===0).length,theirs=w.filter(x=>x===1).length,len=more.len||9;ctx.s={roundId:'r'+ ++n,number:0,outcome:null,right:mine,clean:mine,best:mine,lead:mine-theirs,remaining:Math.max(0,len-w.length),results:w.map(winner=>({winner})),players:[{wins:mine},{wins:theirs}],settings:{tier:1,len},...more};const before=run('arenaXP(profile)');run('duelAwards(s)');return run('arenaXP(profile)')-before}
const P=k=>run('profile.'+k)||0;
assert.equal(duel([0,0,0,0,0]),105);                         // 5 + 5×10 + 5×5 + 25 flawless
assert.equal(P('duelWins'),1);assert.equal(P('duelEarly'),1);assert.equal(P('duelPerfect'),1);
assert.match($('wonAnnouncement').textContent,/First Hex · 1/);assert.match($('xpReceipt').textContent,/105 XP · Novice ×1/);
run('duelAwards(s)');run("shownDuel='';duelAwards(s)");assert.equal(run('arenaXP(profile)'),105);   // never twice
assert.equal(duel([0,0,0,0,0],{settings:{tier:3,len:9}}),210);assert.equal(P('duelBrutal'),1);
assert.equal(duel([1,1,1,0,1,1]),20);assert.equal(P('duelWins'),2);assert.equal(P('duels'),3);   // losers earn at the same rates
assert.equal(duel([1,1,0,0,0,0,0,null,null]),80);assert.equal(P('duelComebacks'),1);            // came back from two down
assert.equal(duel([0,1,0,1,0,1,0,1,null,0]),80);assert.equal(P('duelSudden'),1);assert.equal(P('duelEarly'),2);
assert.equal(duel([1,1,1,1,1]),0);assert.match($('wonAnnouncement').textContent,/at least one correct/);
let wins=P('duelWins');
assert.equal(duel([0,1],{outcome:{result:'loss'}}),0);assert.match($('wonAnnouncement').textContent,/forfeited/);
assert.equal(duel([0],{outcome:{result:'void'}}),0);
assert.equal(duel([0,0],{outcome:{result:'win'}}),35);assert.equal(P('duelWins'),wins+1);assert.equal(P('duelEarly'),2);assert.equal(P('duelPerfect'),2);
assert.equal(duel([1,1,0],{outcome:{result:'win'}}),20);assert.equal(P('duelWins'),wins+1);     // behind when the rival left
// Shared skill awards count both games; the race's own awards do not move.
assert.equal(run("amount(profile,'right')"),P('duelRight'));assert.equal(P('rounds'),0);assert.equal(P('wins'),0);
// Records and backups from before duels existed still load, and the new ones survive a round trip.
assert.equal(run('arenaXP(totals({rounds:1,right:10,clean:10,perfect:1,points:1100,best:10}))'),180);
assert.equal(run('arenaXP(parseArena(JSON.parse(JSON.stringify(packArena(profile)))))'),run('arenaXP(profile)'));
run('var old=packArena({rounds:1,right:4,clean:4,best:4,points:300});for(const k of duelTotals)delete old.totals[k]');assert.equal(run('arenaXP(parseArena(old))'),65);
assert.equal(run('arenaXP(readProfile())'),run('arenaXP(profile)'));
assert.throws(()=>run('totals({...profile,duelWins:999})'),/duel totals/);assert.throws(()=>run('totals({...profile,duelRight:99999})'),/duel totals/);
assert.equal(new Set(run('goals.map(g=>g[2])')).size,run('goals.length'));
console.log('PASS: duel XP rates, no double credit, forfeits, comebacks, sudden death, shared and separate awards, old and new backups.');
