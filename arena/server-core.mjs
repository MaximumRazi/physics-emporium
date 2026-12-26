import { DurableObject } from "cloudflare:workers";
import packed from "./arena-bank.mjs";
import art from "./arena-art.mjs";
let bankPromise;
function getBank(){return bankPromise??=new Response(new Blob([Uint8Array.from(atob(packed),x=>x.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).json()}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=crypto.getRandomValues(new Uint32Array(1))[0]%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
/* @FRAGMENT:words.js@ */
const ALIASES=["Quantum Badger","Vector Dragon","Atomic Raven","Photon Wolf","Cosmic Owl","Plasma Lynx","Neutron Fox","Circuit Hawk","Scalar Bear","Gravity Panther","Muon Viper","Orbit Falcon","Nova Tiger","Flux Otter","Pulse Kraken","Magnet Mantis","Quark Jackal","Ion Stag","Angular Shark","Fusion Cobra","Proton Spider","Tangent Bat","Wave Gecko","Entropy Tortoise","Comet Eagle","Lambda Moth","Radial Wasp","Helix Griffin","Volt Lion","Tensor Wyrm"];
function gcd(a,b){a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b]}return a}
function normal(s){s=String(s).trim().toLowerCase();if(/\d\s+\d/.test(s))return '!';return s.replace(/\s+/g,'').replaceAll('−','-').replaceAll('√','sqrt').replaceAll('×10^','e').replaceAll('x10^','e').replace(/sqrt(\d+)(?![\d(])/g,'sqrt($1)')}
// Check representation as well as numerical equality. Never evaluate a user's expression.
function rationalDecimal(s){if(!/^-?\d+\.\d+$/.test(s)||s.length>32)return null;let neg=s.startsWith('-'),[a,b]=s.replace(/^-/,'').split('.');let n=BigInt(a+b)*(neg?-1n:1n),d=10n**BigInt(b.length),g=gcd(n,d);return [n/g,d/g]}
function same(a,b){return !!a&&!!b&&a[0]===b[0]&&a[1]===b[1]}
function standard(s){let m=/^(-?\d(?:\.\d+)?)e(-?\d+|\+\d+)$/.exec(s);if(!m||s.length>32)return null;let a=m[1],e=Number(m[2]);if(!Number.isInteger(e)||Math.abs(e)>100||Math.abs(Number(a))<1||Math.abs(Number(a))>=10)return null;let frac=rationalDecimal(a.includes('.')?a:a+'.0');return frac?[frac[0],frac[1],e]:null}
function canonicalSurd(s){let m=/^(-?)(\d*)sqrt\((\d+)\)(?:\/(\d+))?$/.exec(s);if(!m||s.length>32)return null;let c=BigInt(m[2]||'1')*(m[1]?-1n:1n),d=BigInt(m[3]),den=BigInt(m[4]||'1');if(c===0n||d<=1n||d>100000n||den<=0n||gcd(c,den)!==1n)return null;for(let p=2n;p*p<=d;p++)if(d%(p*p)===0n)return null;return [c,d,den]}
function isCorrect(input,q){let s=normal(input),a=normal(q.answer);if(s.length>32)return false;try{
 if(q.format==='int')return /^-?\d+$/.test(s)&&BigInt(s)===BigInt(a);
 if(q.format==='frac'){let m=/^(-?\d+)\/(\d+)$/.exec(s);if(!m)return false;let n=BigInt(m[1]),d=BigInt(m[2]);if(d<=1n||gcd(n,d)!==1n)return false;let [num,den]=a.split('/').map(BigInt);return n===num&&d===den}
 if(q.format==='dec')return same(rationalDecimal(s),rationalDecimal(a));
 if(q.format==='std'){let x=standard(s),y=standard(a);return !!x&&!!y&&x.every((v,i)=>v===y[i])}
 if(q.format==='surd'||q.format==='rational'){let x=canonicalSurd(s),y=canonicalSurd(a);if(!x||!y)return false; // no redundant denominator or coefficient; root must be simplified
  if(/\/0*1$/.test(s)||/^(-?)0*1sqrt/.test(s))return false;
  return x.every((v,i)=>v===y[i])}
 return false;
 }catch{return false}}
function pretty(s){return String(s).replaceAll('sqrt','√').replace(/e(-?\d+)$/,' × 10^$1')}
/* @FRAGMENT:scoring.js@ */
function advanceQuestion(r,player,correct,points,at){let q=r.questions[player.index];player.completed=(player.completed||0)+1;
  if(correct)player.right=(player.right||0)+1;
  if(correct&&!player.wrong){player.clean=(player.clean||0)+1;player.run=(player.run||0)+1;player.best=Math.max(player.best||0,player.run)}else player.run=0;
  if(player.index===r.questions.length-1)player.finalRight=correct;
  player.score+=points;player.last={correct,points,questionIndex:player.index,answer:q.answer,method:q.method.split("Related skill")[0].trim()};player.index++;player.started=0;player.wrong=0;player.readySince=at;};
/* @FRAGMENT:deadlines.js@ */
// The engine and name pool support larger rooms; the public experience is deliberately small-group.
const PUBLIC_ROOM_LIMIT=8;
const TTL=3600000, FINISH_TTL=600000, ABC="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function code(){return Array.from(crypto.getRandomValues(new Uint8Array(6)), x=>ABC[x%ABC.length]).join("")}
/* @FRAGMENT:duel-core.js@ */
/* @FRAGMENT:trumps-cards.js@ */
/* @FRAGMENT:trumps-core.js@ */
const json=(x,status=200)=>Response.json(x,{status,headers:{"Cache-Control":"no-store"}});
const send=(ws,obj)=>{try{ws.send(JSON.stringify(obj))}catch{}};
async function boundedJSON(req){
 const reader=req.body?.getReader();
 if(!reader)throw Error('Missing request');
 const chunks=[];let bytes=0;
 while(true){
   const {done,value}=await reader.read();if(done)break;
   bytes+=value.byteLength;
   if(bytes>1024){await reader.cancel();const e=Error('Request too large');e.status=413;throw e;}
   chunks.push(value);
 }
 try{return JSON.parse(new TextDecoder().decode(new Uint8Array(chunks.flatMap(x=>Array.from(x)))))}
 catch{throw Error('Invalid JSON request')}
}
export default {async fetch(req,env){
 const u=new URL(req.url);
 if(req.method==="GET"&&["/","/preview","/duel"].includes(u.pathname))return new Response(u.pathname==="/duel"?DUEL_HTML:u.pathname==="/preview"?PREVIEW:HTML,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self'; connect-src 'self' wss:; base-uri 'none'; frame-ancestors 'none'"}});
 if(req.method==="GET"&&u.pathname.startsWith("/art/")){const name=u.pathname.slice(5);if(Object.hasOwn(art,name))return new Response(Uint8Array.from(atob(art[name]),x=>x.charCodeAt(0)),{headers:{"Content-Type":"image/webp","Cache-Control":"public, max-age=86400","X-Content-Type-Options":"nosniff"}});}
 // Two-player Top Trumps. Portraits and card art come from the Physics Emporium site.
 if(req.method==="GET"&&u.pathname==="/trumps")return new Response(TRUMPS_HTML,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' https://physicsemporium.com; connect-src 'self' wss:; base-uri 'none'; frame-ancestors 'none'"}});
 if(req.method==="GET"&&u.pathname==="/health")return json({ok:true,version:"arena-beta-15"});
 if(req.method==="GET"&&u.pathname==="/duel/time")return json({serverNow:Date.now()});
 if(req.method==="POST"&&u.pathname==="/duel/create"){
  if(req.headers.get("Origin")!==u.origin)return json({error:"Invalid origin"},403);
  let settings;try{settings=await boundedJSON(req)}catch(e){return json({error:e.message},e.status||400)};
  if(!duelValid(settings))return json({error:"Invalid duel settings"},400);
  for(let i=0;i<4;i++){let c=code();if(await env.ROOMS.getByName("duel:"+c).duelInit(settings))return json({code:c});}
  return json({error:"Try again"},503);
 }
 if(req.method==="POST"&&u.pathname==="/trumps/create"){
  if(req.headers.get("Origin")!==u.origin)return json({error:"Invalid origin"},403);
  let settings;try{settings=await boundedJSON(req)}catch(e){return json({error:e.message},e.status||400)};
  if(!ttValid(settings))return json({error:"Invalid game settings"},400);
  for(let i=0;i<4;i++){let c=code();if(await env.ROOMS.getByName("tt:"+c).trumpsInit(settings))return json({code:c});}
  return json({error:"Try again"},503);
 }
 if(req.method==="POST"&&u.pathname==="/create"){
  if(req.headers.get("Origin")!==u.origin)return json({error:"Invalid origin"},403);
  let settings;try{settings=await boundedJSON(req)}catch(e){return json({error:e.message},e.status||400)};if(!settings||typeof settings!=="object"||!['Mixed','Arithmetic','Maths 1','Maths 2','Physics'].includes(settings.deck)||![1,2,3].includes(Number(settings.tier))||![5,10].includes(Number(settings.len)))return json({error:"Invalid settings"},400);for(let i=0;i<4;i++){let c=code();if(await env.ROOMS.getByName(c).init(settings))return json({code:c});}
  return json({error:"Try again"},503);
 }
 const m=u.pathname.match(/^\/(duel\/|trumps\/)?room\/([A-Z2-9]{6})$/),prefix=m?({"duel/":"duel:","trumps/":"tt:"}[m[1]]||""):"";
 if(m&&req.headers.get("Upgrade")?.toLowerCase()==="websocket"&&req.headers.get("Origin")===u.origin)return env.ROOMS.getByName(prefix+m[2]).fetch(req);
 if(m&&req.method==="POST"&&req.headers.get("Origin")===u.origin){
  let data;try{data=await boundedJSON(req)}catch(e){return json({type:"error",message:e.message},e.status||400)}
  const result=await env.ROOMS.getByName(prefix+m[2]).action(data);return json(result,result.type==="error"?(result.fatal?410:400):200);
 }
 return json({error:"Not found"},404);
}};
export class ArenaRoom extends DurableObject {
 constructor(ctx,env){super(ctx,env);this.sql=ctx.storage.sql;this.sql.exec('CREATE TABLE IF NOT EXISTS room (id INTEGER PRIMARY KEY,data TEXT NOT NULL)');ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'))}
 load(){let x=this.sql.exec('SELECT data FROM room WHERE id=1').toArray()[0];return x?JSON.parse(x.data):null}
 save(r){this.sql.exec('INSERT OR REPLACE INTO room VALUES (1,?)',JSON.stringify(r))}
 async init(settings){if(this.load())return false;let deck=settings.deck,tier=Number(settings.tier),len=Number(settings.len);if(!['Mixed','Arithmetic','Maths 1','Maths 2','Physics'].includes(deck)||![1,2,3].includes(tier)||![5,10].includes(len))return false;
  let bank=await getBank(),pool=bank.filter(q=>q.tier===tier&&(deck==='Mixed'||q.deck===deck));let groups=new Map();for(let q of pool){if(!groups.has(q.family))groups.set(q.family,[]);groups.get(q.family).push(q)}let questions=[],facts=new Set();while(questions.length<len&&groups.size){for(let family of shuffle([...groups.keys()])){let g=groups.get(family);let avail=g.filter(q=>!facts.has(q.fact));if(!avail.length){groups.delete(family);continue}let q=avail[crypto.getRandomValues(new Uint32Array(1))[0]%avail.length];questions.push(q);facts.add(q.fact);if(questions.length===len)break}}if(questions.length!==len)return false;
  const expires=Date.now()+TTL;await this.ctx.storage.setAlarm(expires);if(this.load())return false;this.save({phase:'lobby',revision:0,company:drawCompany(),roundId:crypto.randomUUID(),questions,settings:{deck,tier,len},players:[],host:null,expires});return true}
 async duelInit(settings){if(this.load()||!duelValid(settings))return false;const r=await newDuel(settings);await this.ctx.storage.setAlarm(r.expires);if(this.load())return false;this.save(r);return true;}
 async trumpsInit(settings){if(this.load()||!ttValid(settings))return false;const r=newTrumps(settings);await this.ctx.storage.setAlarm(r.expires);if(this.load())return false;this.save(r);return true;}
 trumpsNext(r,now){return Math.min(ttAlarmAt(r),duelPresenceAt(r,now,p=>this.duelSeen(p)))}
 // As duelAction: record the action, note the sign of life, check on the rival, save, tell both devices.
 async trumpsAction(r,a){
  const now=Date.now(),step=ttApply(r,a,now),p=step.p;let changed=step.changed,touched=false;
  if(p&&r.players.includes(p)){
   if(p.awayUntil){p.awayUntil=null;changed=true;}
   if(changed||now-(p.seenAt||0)>=10000){p.seenAt=now;touched=true;}
  }
  if(changed||touched)changed=duelPresence(r,now,x=>this.duelSeen(x))||changed;
  if(changed)r.revision++;
  if(changed||touched){this.save(r);await this.ctx.storage.setAlarm(this.trumpsNext(r,now));}
  if(changed)this.broadcast(r);
  if(step.error)return step.error;
  return ttView(r,r.players.find(x=>x.token===a.token)||step.p);
 }
 async trumpsAlarm(r,now){
  const before=r.players.map(p=>p.token);let changed=ttTick(r,now);
  changed=duelPresence(r,now,p=>this.duelSeen(p))||changed;
  if(changed){r.revision++;this.save(r);this.broadcast(r);}
  for(const ws of this.ctx.getWebSockets()){const token=ws.deserializeAttachment()?.token;if(token&&before.includes(token)&&!r.players.some(p=>p.token===token))try{ws.close(1000,'Seat reopened')}catch{}}
  await this.ctx.storage.setAlarm(this.trumpsNext(r,now));
 }
 // Last sign of life: a recorded action, or the automatic reply to a socket's ping (which does not wake the room).
 duelSeen(p){let t=p.seenAt||0;for(const ws of this.ctx.getWebSockets())if(ws.deserializeAttachment()?.token===p.token)t=Math.max(t,this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime()||0);return t}
 duelNext(r,now){return Math.min(duelAlarmAt(r),duelPresenceAt(r,now,p=>this.duelSeen(p)))}
 async duelAction(r,a){
  const now=Date.now(),step=duelApply(r,a,now),p=step.p;let changed=step.changed,touched=false;
  if(p&&r.players.includes(p)){
   if(p.awayUntil){p.awayUntil=null;changed=true;}
   if(changed||now-(p.seenAt||0)>=10000){p.seenAt=now;touched=true;}
  }
  // Check on the rival here too, so that a busy player cannot keep postponing the alarm.
  if(changed||touched)changed=duelPresence(r,now,x=>this.duelSeen(x))||changed;
  if(changed)r.revision++;
  if(changed||touched)this.save(r);
  if(duelRematchAgreed(r)){
   const fresh=await newDuel(r.settings,now),current=this.load();
   // Another request may have been handled while the questions were drawn.
   r=current&&current.roundId===r.roundId&&duelRematchAgreed(current)?duelRematch(current,fresh,now):current||r;
   r.revision++;this.save(r);
  }
  if(changed||touched)await this.ctx.storage.setAlarm(this.duelNext(r,now));
  if(changed)this.broadcast(this.load()||r);
  if(step.error)return step.error;
  const latest=this.load()||r;return duelView(latest,latest.players.find(x=>x.token===a.token)||step.p);
 }
 async duelAlarm(r,now){
  const before=r.players.map(p=>p.token);let changed=duelTick(r,now);
  changed=duelPresence(r,now,p=>this.duelSeen(p))||changed;
  if(changed){r.revision++;this.save(r);this.broadcast(r);}
  // A device whose lobby seat was reopened must join again if it wakes up.
  for(const ws of this.ctx.getWebSockets()){const token=ws.deserializeAttachment()?.token;if(token&&before.includes(token)&&!r.players.some(p=>p.token===token))try{ws.close(1000,'Seat reopened')}catch{}}
  await this.ctx.storage.setAlarm(this.duelNext(r,now));
 }
 // Start a duellist's 60 s from the moment the connection closed. Races are unaffected.
 async webSocketClose(ws){
  try{ws.close()}catch{}
  const token=ws.deserializeAttachment()?.token,r=token&&this.load();if(!r||!["duel","trumps"].includes(r.kind)||r.phase==='finished')return;
  if(this.ctx.getWebSockets().some(x=>x!==ws&&x.deserializeAttachment()?.token===token))return;
  const p=r.players.find(x=>x.token===token);if(!p)return;
  const now=Date.now();p.seenAt=now;this.save(r);await this.ctx.storage.setAlarm(r.kind==="trumps"?this.trumpsNext(r,now):this.duelNext(r,now));
 }
 async fetch(){let r=this.load();if(!r||r.expires<Date.now())return new Response('Room expired',{status:404});if(this.ctx.getWebSockets().length>=80)return new Response('Room busy',{status:429});let [client,server]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(server);server.serializeAttachment({token:null});return new Response(null,{status:101,webSocket:client})}
 view(r,p){if(r.kind==="duel")return duelView(r,p);if(r.kind==="trumps")return ttView(r,p);let ranked=r.players.slice().sort((a,b)=>b.score-a.score||a.alias.localeCompare(b.alias)),rank=x=>1+ranked.filter(y=>y.score>x.score).length;let table=ranked.map(x=>({number:r.players.indexOf(x)+1,alias:x.alias,score:x.score,rank:rank(x)}));if(r.phase==='finished')table=table.filter(x=>x.rank<=3);let q=r.questions[p.index];let active=r.phase==='playing'&&q&&p.started;
  return {type:'state',revision:r.revision||0,phase:r.phase,host:r.host===p.token,number:r.players.indexOf(p)+1,roundId:r.roundId,completed:p.completed||0,right:p.right||0,clean:p.clean||0,best:p.best||0,finalRight:!!p.finalRight,alias:p.alias,score:p.score,index:p.index,total:r.questions.length,rank:rank(p),table,playerCount:r.players.length,settings:r.settings,question:active?q.q:null,instruction:active?q.instruction:null,remaining:active?Math.max(0,p.started+60000*p.mult-Date.now()):null,wrong:p.wrong,ack:p.ack,last:p.last??null,ready:!!q&&!p.started&&r.phase==='playing',readyMs:!!q&&!p.started&&r.phase==='playing'?Math.max(0,(p.readySince||Date.now())+20000-Date.now()):null} }
 broadcast(r){for(let ws of this.ctx.getWebSockets()){let p=r.players.find(x=>x.token===ws.deserializeAttachment()?.token);if(p)send(ws,this.view(r,p))}}
 async action(a){const fail=(message,fatal=false)=>({type:'error',message,fatal});if(!a||typeof a!=='object'||typeof a.token!=='string'||!/^[a-f0-9]{32}$/.test(a.token))return fail('Invalid session.',true);let r=this.load();if(!r||r.expires<Date.now())return fail('Room expired. Create a new room.',true);if(r.kind==="duel")return this.duelAction(r,a);if(r.kind==="trumps")return this.trumpsAction(r,a);let p=r.players.find(x=>x.token===a.token),changed=false,now=Date.now();
  const advance=(player,correct,points)=>{advanceQuestion(r,player,correct,points,now);changed=true};
  changed=tickRoom(r,now)||changed;
  if(a.type==='join'){if(!p){if(r.phase!=='lobby')return fail('This round has already started.',true);if(r.players.length>=PUBLIC_ROOM_LIMIT)return fail('Room full. Create another room for up to '+PUBLIC_ROOM_LIMIT+' players.',true);let mult=Number(a.mult);if(![1,1.25,1.5,2].includes(mult))return fail('Invalid time setting.');p={token:a.token,alias:(r.company||ALIASES).find(name=>!r.players.some(x=>x.alias===name)),score:0,index:0,started:0,wrong:0,ack:0,mult};r.players.push(p);if(!r.host)r.host=p.token;changed=true}}
  else{if(!p)return fail('Session not found.',true);
   // Withdrawal is idempotent and needs no sequence number, so it cannot be lost behind a queued answer.
   if(a.type==='leave'){if(!p.left&&r.phase!=='finished'){
     p.left=true;changed=true;
     if(r.phase==='lobby')r.players=r.players.filter(x=>x!==p);
     else{p.index=r.questions.length;p.started=0;}
     if(r.host===p.token)r.host=r.players.find(x=>!x.left)?.token??null;
   }}
   else if(a.type!=='state'&&Number.isSafeInteger(a.seq)&&a.seq===p.ack+1){
    if(a.type==='start'&&r.host===p.token&&r.phase==='lobby'&&r.players.length>=2){r.phase='playing';for(const x of r.players)x.readySince=now;}
    else if(a.type==='show'&&r.phase==='playing'&&p.index===a.index&&p.index<r.questions.length&&!p.started){p.started=now;p.last=null;}
    else if(a.type==='answer'&&r.phase==='playing'&&p.index===a.index&&p.started&&typeof a.answer==='string'&&a.answer.length<=32&&a.answer.trim()){let q=r.questions[p.index];if(isCorrect(a.answer,q)){let pts=netPoints(scoreFor(now-p.started,p.mult),p.wrong,15)*(p.index===r.questions.length-1?2:1);advance(p,true,pts)}else{p.wrong++;if(p.wrong>=3){advance(p,false,0);p.last.exhausted=true}else p.last={correct:false,retry:true};}}
    else if(a.type==='skip'&&r.phase==='playing'&&p.index===a.index&&p.started)advance(p,false,0);
    else if(a.type==='end'&&r.host===p.token&&r.phase==='playing'){for(let x of r.players){x.index=r.questions.length;x.started=0;} }
    p.ack=a.seq;changed=true;
   }}
  if(r.phase==='playing'&&r.players.every(x=>x.index===r.questions.length)){r.phase='finished';r.expires=now+FINISH_TTL;changed=true}
  if(changed){r.revision=(r.revision||0)+1;this.save(r);await this.ctx.storage.setAlarm(nextDeadline(r));this.broadcast(this.load()||r)}const latest=this.load()||r;return this.view(latest,latest.players.find(x=>x.token===p.token)||p)
 }
 async webSocketMessage(ws,message){if(typeof message!=='string'||message.length>1024){ws.close(1008,'Invalid message');return}let a;try{a=JSON.parse(message)}catch{return}if(!a||typeof a!=='object')return;let att=ws.deserializeAttachment()??{};if(a.type==='join'&&att.token)return;let token=a.type==='join'?a.token:att.token;if(!token)return;let result=await this.action({...a,token});if(result.type==='error'){send(ws,result);if(result.fatal)ws.close(1008,'Unavailable');return}if(a.type==='join'){for(let old of this.ctx.getWebSockets())if(old!==ws&&old.deserializeAttachment()?.token===token)try{old.close(1000,'Replaced')}catch{};ws.serializeAttachment({token})}send(ws,result)}
 async alarm(){let r=this.load();if(r&&r.expires>Date.now()){const now=Date.now();if(r.kind==="duel"){await this.duelAlarm(r,now);return;}if(r.kind==="trumps"){await this.trumpsAlarm(r,now);return;}let changed=tickRoom(r,now);if(r.phase==='playing'&&r.players.every(x=>x.index===r.questions.length)){r.phase='finished';r.expires=now+FINISH_TTL;changed=true}if(changed){r.revision=(r.revision||0)+1;this.save(r);this.broadcast(r)}await this.ctx.storage.setAlarm(nextDeadline(r));return}for(let ws of this.ctx.getWebSockets())try{ws.close(1000,'Room expired')}catch{};this.sql.exec('DELETE FROM room')}
}

