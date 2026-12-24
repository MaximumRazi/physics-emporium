/* Withdrawal, disconnection, lobby seats and rematches, using the generated Worker with a controlled clock. */
const fs=require('node:fs'),assert=require('node:assert/strict');
const packed=JSON.parse(fs.readFileSync('arena-bank.mjs','utf8').trim().slice(15,-1));
const source=fs.readFileSync('arena-beta-worker.mjs','utf8').replace(/^import[^\n]+\n/gm,'').replace('export default','const handler=').replace('export class','class');
let clock=1e9;const FakeDate={now:()=>clock};
const {ArenaRoom}=new Function('Date','const packed='+JSON.stringify(packed)+';class DurableObject{constructor(ctx){this.ctx=ctx}};class WebSocketRequestResponsePair{};'+source+';return {ArenaRoom}')(FakeDate);
const T=n=>String(n).repeat(32);
async function setup(){
 let row=null,alarm=null;const sockets=[];
 const room=new ArenaRoom({storage:{sql:{exec(s,...a){if(s.startsWith('INSERT'))row=a[0];if(s.startsWith('DELETE'))row=null;return {toArray:()=>s.startsWith('SELECT')&&row?[{data:row}]:[]}}},setAlarm:async t=>{alarm=t}},setWebSocketAutoResponse(){},getWebSockets:()=>sockets,getWebSocketAutoResponseTimestamp:ws=>ws.ping?new Date(ws.ping):null},{});
 assert(await room.duelInit({deck:'Arithmetic',tier:1,len:9,pace:1}));
 const act=(n,type,x={})=>{const r=room.load(),p=r.players.find(p=>p.token===T(n));return room.action({token:T(n),type,...(p&&!['join','state','leave'].includes(type)?{seq:p.ack+1,index:r.index}:{}),...x})};
 // Advance time, firing alarms exactly when they fall due. alive: players whose devices keep polling.
 const wait=async(ms,alive=[])=>{const end=clock+ms;while(clock<end){clock=Math.min(end,clock+1000);for(const n of alive)await act(n,'state');for(let k=0;alarm!==null&&alarm<=clock&&k<5;k++){alarm=null;await room.alarm()}}};
 const begin=async()=>{for(const n of [1,2])await act(n,'ready');for(const n of [1,2])await act(n,'loaded');await wait(3000,[1,2])};
 return {room,act,wait,begin,sockets,r:()=>room.load()};
}
(async()=>{
 // Withdrawing at each stage of a match gives it to the rival, whatever the score.
 for(const stage of ['loading','scheduled','between']){const f=await setup();await f.act(1,'join');await f.act(2,'join');
  if(stage==='loading'){await f.act(1,'ready');await f.act(2,'ready')}else await f.begin();
  if(stage==='between'){const q=f.r().questions[0];await f.act(2,'answer',{answer:q.answer});await f.wait(1000,[1,2])}
  assert.equal(f.r().phase,stage);await f.act(2,'leave');const v=await f.act(1,'state');assert.equal(v.phase,'finished');assert.deepEqual(v.outcome,{reason:'withdrew',result:'win'});assert(v.rivalLeft);
  const rev=f.r().revision;await f.act(2,'leave');assert.equal(f.r().revision,rev);await f.act(1,'rematch');assert.equal(f.r().phase,'finished')}
 // Lobby: the seat reopens, nobody forfeits, and names stay different.
 {const f=await setup();await f.act(1,'join');await f.act(2,'join');await f.act(2,'ready');await f.act(1,'leave');let v=await f.act(2,'state');assert.equal(v.phase,'lobby');assert.equal(v.players.length,1);assert.equal(v.ready,false);v=await f.act(3,'join');assert.equal(new Set(v.players.map(p=>p.alias)).size,2)}
 // Lost connection: shown as away, then forfeits at 60 s, not before.
 {const f=await setup();await f.act(1,'join');await f.act(2,'join');await f.begin();for(const n of [1,2])await f.act(n,'pass');assert.equal(f.r().phase,'between');
  await f.wait(15000,[1]);assert.equal((await f.act(1,'state')).rivalAwayUntil,null);await f.wait(15000,[1]);assert((await f.act(1,'state')).rivalAwayUntil>clock);
  await f.wait(20000,[1]);assert.equal(f.r().phase,'between');await f.wait(25000,[1]);let v=await f.act(1,'state');assert.deepEqual(v.outcome,{reason:'disconnected',result:'win'});v=await f.act(2,'join');assert.equal(v.outcome.result,'loss');assert.equal(v.rivalLeft,false)}
 // Coming back within 60 s carries on as before.
 {const f=await setup();await f.act(1,'join');await f.act(2,'join');await f.begin();for(const n of [1,2])await f.act(n,'pass');await f.wait(45000,[1]);await f.act(2,'join');assert.equal((await f.act(1,'state')).rivalAwayUntil,null);await f.wait(120000,[1,2]);assert.equal(f.r().phase,'between')}
 // A quiet player whose socket still answers pings is present; a frozen socket is not.
 {const f=await setup();await f.act(1,'join');await f.act(2,'join');await f.begin();for(const n of [1,2])await f.act(n,'pass');
  const ws={ping:0,deserializeAttachment:()=>({token:T(2)}),send(){},close(){}};f.sockets.push(ws);for(let i=0;i<18;i++){ws.ping=clock;await f.wait(10000,[1])}assert.equal(f.r().phase,'between');await f.wait(65000,[1]);assert.equal(f.r().outcome.reason,'disconnected')}
 // Both vanish: no victor.
 {const f=await setup();await f.act(1,'join');await f.act(2,'join');await f.begin();for(const n of [1,2])await f.act(n,'pass');await f.wait(90000);assert.equal((await f.act(1,'state')).outcome.result,'void')}
 // A host may spend minutes sharing the code. The 60 s starts only when a rival arrives.
 {const f=await setup();await f.act(1,'join');await f.wait(300000);assert.equal(f.r().players.length,1);await f.act(2,'join');await f.wait(30000,[2]);assert.equal(f.r().players.length,2);await f.wait(40000,[2]);assert.equal(f.r().players.length,1);assert.equal((await f.act(1,'join')).players.length,2)}
 // Rematch: needs both, keeps names, starts clean with new questions, and can be played.
 {const f=await setup();await f.act(1,'join');await f.act(2,'join');const names=f.r().players.map(p=>p.alias);
  for(let i=0;i<5;i++){await f.begin();const q=f.r().questions[f.r().index];await f.act(1,'answer',{answer:q.answer});await f.wait(1000,[1,2])}
  assert.equal(f.r().phase,'finished');assert.equal((await f.act(1,'state')).feedback,'');const id=f.r().roundId;
  assert.equal((await f.act(1,'rematch')).phase,'finished');assert((await f.act(2,'state')).rematch.theirs);const v=await f.act(2,'rematch');
  assert.equal(v.phase,'loading');assert.notEqual(v.roundId,id);assert.equal(v.results.length,0);assert.deepEqual(v.players.map(p=>p.alias),names);assert(v.players.every(p=>p.wins===0));
  for(const n of [1,2])await f.act(n,'loaded');await f.wait(3000,[1,2]);await f.act(2,'answer',{answer:f.r().questions[0].answer});await f.wait(1000,[1,2]);assert.equal(f.r().results[0].winner,1)}
 console.log('PASS: withdrawal, 60 s disconnection rule, return in time, quiet but connected players, both away, lobby seats, and rematches.');
})().catch(e=>{console.error(e);process.exitCode=1});
