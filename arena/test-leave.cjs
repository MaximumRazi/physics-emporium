/* Withdrawal, host handover, lobby seats, leader label and the December 2026 question fixes.
   Runs the actual generated Worker with in-memory storage. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const source=read('arena-beta-worker.mjs').replace(/^import[^\n]+\n/gm,'').replace('export default','const handler=').replace('export class','class');
const packed=JSON.parse(read('arena-bank.mjs').trim().slice(15,-1));
const {ArenaRoom,getBank}=new Function('const packed='+JSON.stringify(packed)+';class DurableObject{constructor(ctx){this.ctx=ctx}};class WebSocketRequestResponsePair{};'+source+';return {ArenaRoom,getBank}')();
function mock(){let row=null;return new ArenaRoom({storage:{sql:{exec(s,...a){if(s.startsWith('INSERT'))row=a[0];if(s.startsWith('DELETE'))row=null;return {toArray:()=>s.startsWith('SELECT')&&row?[{data:row}]:[]}}},setAlarm:async()=>{}},setWebSocketAutoResponse(){},getWebSockets:()=>[]},{})}
const T=n=>String(n).repeat(32);
async function setup(n){const r=mock();assert(await r.init({deck:'Mixed',tier:1,len:5}));const seq={};const act=(i,type,x={})=>r.action({token:T(i),type,...(['join','state','leave'].includes(type)?{}:{seq:seq[i]=(seq[i]||0)+1}),...x});for(let i=1;i<=n;i++)await act(i,'join',{mult:1});return {r,act}}
async function finish(r,act,i){for(let k=0;k<5;k++){await act(i,'show',{index:k});await act(i,'answer',{index:k,answer:r.load().questions[k].answer})}return act(i,'state')}
(async()=>{
 // The reported fault: one finishes, the other withdraws. The round must conclude at once.
 {const {r,act}=await setup(2);await act(1,'start');assert.equal((await finish(r,act,1)).phase,'playing');await act(2,'leave');const v=await act(1,'state');assert.equal(v.phase,'finished');assert.equal(v.score,600);assert.equal(v.rank,1)}
 // Withdrawal first, then the remaining player finishes.
 {const {r,act}=await setup(2);await act(1,'start');await act(2,'leave');assert.equal((await act(1,'state')).phase,'playing');assert.equal((await finish(r,act,1)).phase,'finished')}
 // Leaving in the middle of an open question; earlier points are kept; repeated messages do nothing.
 {const {r,act}=await setup(3);await act(1,'start');await act(2,'show',{index:0});await act(2,'answer',{index:0,answer:r.load().questions[0].answer});await act(2,'show',{index:1});await act(2,'leave');const rev=r.load().revision;await act(2,'leave');assert.equal(r.load().revision,rev);assert.equal(r.load().players[1].score,100);await finish(r,act,1);assert.equal((await act(1,'state')).phase,'playing');assert.equal((await finish(r,act,3)).phase,'finished')}
 // Host withdraws mid-round: the next player can end the round.
 {const {r,act}=await setup(3);await act(1,'start');await act(1,'leave');assert.equal((await act(2,'state')).host,true);assert.equal((await act(2,'end')).phase,'finished')}
 // Host withdraws from the lobby: seat freed, new host may start, names stay unique.
 {const {r,act}=await setup(3);await act(1,'leave');assert.equal(r.load().players.length,2);assert.equal((await act(2,'state')).host,true);await act(4,'join',{mult:1});await act(5,'join',{mult:1});const names=r.load().players.map(p=>p.alias);assert.equal(new Set(names).size,4);assert(names.every(Boolean));assert.equal((await act(2,'start')).phase,'playing')}
 // Everyone leaves the lobby, then someone new arrives and becomes host.
 {const {r,act}=await setup(1);await act(1,'leave');assert.equal((await act(2,'join',{mult:1})).host,true)}
 // Strangers cannot withdraw anybody.
 {const {act}=await setup(2);assert.equal((await act(9,'leave')).type,'error')}
 const bank=await getBank();
 for(const q of bank){const m=/^Calculate \((\d+)² − (\d+)²\) ÷ \((\d+) × (\d+)\)\.$/.exec(q.q);if(m){const [a,b,c,d]=m.slice(1).map(Number);assert.notEqual(a,b,q.q);assert.equal(a*a-b*b,Number(q.answer)*c*d,q.q)}
  const s=/^A (\w+) speeds up from (\d+) m\/s to (\d+) m\/s in (\d+) s/.exec(q.q);if(s){assert.equal(s[1],'car');assert.equal((s[3]-s[2])/s[4],Number(q.answer))}}
 assert(read('live-client.js').includes("'in the lead'"));
 console.log('PASS: withdrawal ends or continues the round correctly, host handover, lobby seats and names, repeat safety, question fixes.');
})().catch(e=>{console.error(e);process.exitCode=1});
