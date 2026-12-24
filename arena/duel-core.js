// Version 2 candidate. Match play is isolated from Arena race records.
const DUEL_REVEAL=3000, DUEL_DEAD_HEAT=100, DUEL_EXTRA=3;
// A silent player is shown as away after 20 s (devices signal every 10 s) and forfeits after 60 s.
const DUEL_AWAY=20000, DUEL_GRACE=60000;
const duelValid=s=>s&&['Mixed','Arithmetic','Maths 1','Maths 2','Physics'].includes(s.deck)&&[1,2,3].includes(Number(s.tier))&&[9,18].includes(Number(s.len))&&[1,1.5,2].includes(Number(s.pace??1));
async function newDuel(settings, now=Date.now()){
 const deck=settings.deck,tier=Number(settings.tier),len=Number(settings.len),pace=Number(settings.pace??1);
 const pool=(await getBank()).filter(q=>q.tier===tier&&(deck==='Mixed'||q.deck===deck));
 const groups=new Map();for(const q of shuffle(pool)){if(!groups.has(q.family))groups.set(q.family,[]);groups.get(q.family).push(q)}
 const facts=new Set(),questions=[];while(questions.length<len+DUEL_EXTRA&&groups.size){for(const family of shuffle([...groups.keys()])){const g=groups.get(family);let q;while(g.length&&!q){const candidate=g.pop();if(!facts.has(candidate.fact))q=candidate}if(!q){groups.delete(family);continue}facts.add(q.fact);questions.push(q);if(questions.length===len+DUEL_EXTRA)break;}}
 if(questions.length!==len+DUEL_EXTRA)throw Error('Not enough distinct questions');
 return {kind:'duel',phase:'lobby',revision:0,roundId:crypto.randomUUID(),settings:{deck,tier,len,pace},company:drawCompany(2),questions,players:[],index:0,results:[],revealAt:null,deadline:null,first:null,expires:now+TTL};
}
const duelWins=(r,n)=>r.results.filter(x=>x.winner===n).length;
const duelPlayer=(token,alias)=>({token,alias,ack:0,ready:false,loaded:false,wrong:0,passed:false,correctAt:null,right:0,clean:0,run:0,best:0,feedback:''});
function duelSettle(r,winner,now,reason){
 for(const p of r.players){p.run=p.correctAt!==null&&!p.wrong?(p.run||0)+1:0;p.best=Math.max(p.best||0,p.run);}
 const q=r.questions[r.index];r.results.push({winner,reason,question:q.q,answer:q.answer,method:q.method.split('Related skill')[0].trim()});
 const lead=duelWins(r,0)-duelWins(r,1),remaining=Math.max(0,r.settings.len-r.results.length);
 if(Math.abs(lead)>remaining||r.results.length>=r.questions.length){r.phase='finished';r.expires=now+FINISH_TTL;}
 else if(r.results.length>=r.settings.len&&lead!==0){r.phase='finished';r.expires=now+FINISH_TTL;}
 else{r.phase='between';r.index++;for(const p of r.players){p.ready=false;p.loaded=false;p.wrong=0;p.passed=false;p.correctAt=null;p.feedback='';}}
 if(r.phase==='finished')for(const p of r.players)p.feedback='';
 r.revealAt=null;r.deadline=null;r.first=null;
}
// End the match early. loser is a seat number, or null when both players vanished.
function duelForfeit(r,loser,reason,now){
 r.outcome={loser,reason};r.phase='finished';r.expires=now+FINISH_TTL;
 r.revealAt=null;r.deadline=null;r.first=null;
 for(const p of r.players){p.feedback='';p.awayUntil=null;}
}
// Before the match starts nobody can forfeit: the seat simply opens again.
function duelFreeSeat(r,p){r.players=r.players.filter(x=>x!==p);for(const x of r.players){x.ready=false;x.awayUntil=null;}}
// seen(p) gives the last moment the server heard from that player's device.
function duelPresence(r,now,seen){
 if(r.phase==='finished'||r.players.length<2)return false;
 const last=r.players.map(p=>Math.max(seen(p),r.pairedAt||0)),gone=last.map((t,i)=>i).filter(i=>now-last[i]>=DUEL_GRACE);
 if(gone.length){
  if(r.phase==='lobby')for(const p of gone.map(i=>r.players[i]))duelFreeSeat(r,p);
  else duelForfeit(r,gone.length===1?gone[0]:null,gone.length===1?'disconnected':'abandoned',now);
  return true;
 }
 let changed=false;
 r.players.forEach((p,i)=>{const until=now-last[i]>=DUEL_AWAY?last[i]+DUEL_GRACE:null;if((p.awayUntil??null)!==until){p.awayUntil=until;changed=true;}});
 return changed;
}
// When to look again: at the away mark, at the forfeit, and every 10 s while somebody is away.
function duelPresenceAt(r,now,seen){
 if(r.phase==='finished'||r.players.length<2)return Infinity;
 return Math.max(now+250,Math.min(...r.players.map(p=>{const t=Math.max(seen(p),r.pairedAt||0);return now>=t+DUEL_AWAY?Math.min(t+DUEL_GRACE,now+10000):t+DUEL_AWAY;})));
}
// Same players, same settings, new questions. Both have agreed, so the first seal is prepared at once.
function duelRematch(r,fresh,now){
 return {...fresh,company:r.company,revision:r.revision,pairedAt:now,phase:'loading',players:r.players.map(p=>({...duelPlayer(p.token,p.alias),ack:p.ack,seenAt:p.seenAt,ready:true}))};
}
const duelRematchAgreed=r=>r.phase==='finished'&&r.players.length===2&&r.players.every(p=>p.rematch&&!p.left);
function duelTick(r,now){
 if(r.phase!=='scheduled')return false;
 if(r.first&&now>r.first.at+DUEL_DEAD_HEAT){duelSettle(r,r.first.player,now,'first');return true;}
 if(now>=r.deadline){duelSettle(r,r.first?.player??null,now,r.first?'first':'time');return true;}
 return false;
}
function duelAlarmAt(r){return r.phase==='scheduled'?Math.min(r.expires,r.deadline,r.first?r.first.at+DUEL_DEAD_HEAT+1:Infinity):r.expires;}
function duelView(r,p,now=Date.now()){
 const n=r.players.indexOf(p),preloaded=['loading','scheduled'].includes(r.phase),q=r.questions[r.index],lead=duelWins(r,n)-duelWins(r,1-n);
 const remaining=Math.max(0,r.settings.len-r.results.length);
 return {type:'state',roundId:r.roundId,revision:r.revision,phase:r.phase,serverNow:now,number:n,alias:p.alias,ack:p.ack,index:r.index,settings:r.settings,players:r.players.map((v,i)=>({alias:v.alias,wins:duelWins(r,i),ready:v.ready,loaded:v.loaded})),results:r.results.map(v=>({winner:v.winner,reason:v.reason})),last:r.results.at(-1)??null,lead,remaining,revealAt:r.revealAt,deadline:r.deadline,question:preloaded?q.q:null,instruction:preloaded?q.instruction:null,ready:p.ready,loaded:p.loaded,wrong:p.wrong,locked:p.passed||p.correctAt!==null,feedback:p.feedback,right:p.right,clean:p.clean,best:p.best||0,outcome:r.outcome?{reason:r.outcome.reason,result:r.outcome.loser===null?'void':r.outcome.loser===n?'loss':'win'}:null,rivalAwayUntil:r.players[1-n]?.awayUntil??null,rivalLeft:!!r.players[1-n]?.left,rematch:{mine:!!p.rematch,theirs:!!r.players[1-n]?.rematch}};
}
// Only server receipt time is authoritative; client timestamps are never accepted.
function duelApply(r,a,now){
 const fail=(message,fatal=false)=>({error:{type:'error',message,fatal},changed:false});
 if(!a||typeof a.token!=='string'||!/^[a-f0-9]{32}$/.test(a.token))return fail('Invalid session.',true);
 if(!r||now>=r.expires)return fail('Duel expired. Create a new room.',true);
 let changed=duelTick(r,now),p=r.players.find(x=>x.token===a.token);
 if(a.type==='join'){
  if(!p){if(r.phase!=='lobby'||r.players.length>=2)return {error:fail('This duel is full or has started.',true).error,changed};p=duelPlayer(a.token,r.company.find(name=>!r.players.some(x=>x.alias===name)));r.players.push(p);if(r.players.length===2)r.pairedAt=now;changed=true;}
  return {p,changed};
 }
 if(!p)return {error:fail('Session not found.',true).error,changed};
 // Withdrawal needs no sequence number, so it cannot be lost behind a queued answer, and repeating it does nothing.
 if(a.type==='leave'){
  if(p.left)return {p,changed};
  p.left=true;
  if(r.phase==='lobby')duelFreeSeat(r,p);
  else if(r.phase!=='finished')duelForfeit(r,r.players.indexOf(p),'withdrew',now);
  return {p,changed:true};
 }
 if(a.type==='state'||!Number.isSafeInteger(a.seq)||a.seq!==p.ack+1)return {p,changed};
 p.ack=a.seq;changed=true;
 if(a.index!==r.index)return {p,changed}; // Old or duplicated actions cannot affect a later seal.
 if(a.type==='rematch'&&r.phase==='finished'&&!r.players.some(x=>x.left))p.rematch=true;
 else if(a.type==='ready'&&['lobby','between'].includes(r.phase)&&r.players.length===2){
  p.ready=true;if(r.players.every(x=>x.ready)){r.phase='loading';for(const x of r.players)x.loaded=false;}
 }else if(a.type==='loaded'&&r.phase==='loading'){
  p.loaded=true;if(r.players.every(x=>x.loaded)){r.phase='scheduled';r.revealAt=now+DUEL_REVEAL;r.deadline=r.revealAt+([0,60,75,90][r.settings.tier]*r.settings.pace*1000);}
 }else if(['answer','pass'].includes(a.type)&&r.phase==='scheduled'&&now>=r.revealAt&&now<r.deadline&&!p.passed&&p.correctAt===null){
  const n=r.players.indexOf(p),other=r.players[1-n];
  if(a.type==='pass'){p.passed=true;p.feedback='You yield this seal.';}
  else if(typeof a.answer==='string'&&a.answer.trim()&&a.answer.length<=32){
   if(isCorrect(a.answer,r.questions[r.index])){
    p.correctAt=now;p.right++;if(!p.wrong)p.clean++;p.feedback='Correct. Awaiting judgement…';
    if(r.first){duelSettle(r,null,now,'dead-heat');return {p,changed};}
    r.first={player:n,at:now};
   }else{p.wrong++;p.feedback=p.wrong>=3?'Three attempts spent.':'Not quite. Try again.';if(p.wrong>=3)p.passed=true;}
  }
  if(r.first&&r.players[1-r.first.player].passed)duelSettle(r,r.first.player,now,'first');
  else if(p.passed&&other.passed)duelSettle(r,null,now,'yield');
 }
 return {p,changed};
}
