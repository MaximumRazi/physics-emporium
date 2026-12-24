'use strict';
const DEMO=false,$=id=>document.getElementById(id),show=(id,v)=>$(id).hidden=!v;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let pin='',token='',state=null,pending=null,busy=false,socket=null,transport='',generation=0,pollTimer=null,sendTimer=null,clockOffset=Date.now()-performance.now(),clockGood=false,clockSync=null,lastQuestion='',retryDelay=0,lastSignal=0,view='';
const SESSION='esat-duel-v2-session',forcedPoll=new URLSearchParams(location.search).get('transport')==='poll';
function note(text){$('notice').textContent=text||'';}
function now(){return performance.now()+clockOffset;}
function makeToken(){return Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');}
async function syncClock(){if(clockSync)return clockSync;clockSync=(async()=>{let best=null;for(let i=0;i<3;i++){try{let a=performance.now(),r=await fetch('/duel/time',{cache:'no-store'}),j=await r.json(),b=performance.now();if(Number.isFinite(j.serverNow)&&(!best||b-a<best.rtt))best={rtt:b-a,offset:j.serverNow-(a+b)/2};}catch{}if(i<2)await sleep(35);}if(best){clockOffset=best.offset;clockGood=true;}return clockGood;})().finally(()=>{clockSync=null;});return clockSync;}
function stop(){generation++;clearTimeout(pollTimer);clearTimeout(sendTimer);if(socket){socket.onclose=null;socket.close();socket=null;}busy=false;pending=null;state=null;transport='';retryDelay=0;}
async function api(path,data){const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),cache:'no-store'});return r.json();}
function roomPath(){return '/duel/room/'+pin;}
function remember(){try{sessionStorage.setItem(SESSION,JSON.stringify({pin,token}));}catch{}}
function forget(){try{sessionStorage.removeItem(SESSION);}catch{}}
function accept(v){
 if(v.type==='error'){note(v.message);if(v.fatal){stop();forget();show('home',true);show('board',false);show('room',false);}return;}
 if(v.type!=='state'||state&&v.revision<state.revision)return;
 if(pending&&v.ack>=pending.seq){pending=null;clearTimeout(sendTimer);}
 state=v;note('');render();
 if(state.phase==='loading'&&!state.loaded&&!pending&&!busy){const g=generation;syncClock().then(ok=>{if(g!==generation)return;if(ok&&state?.phase==='loading'&&!state.loaded&&!pending)sendAction('loaded');else if(!ok)note('Clock synchronisation failed. Reconnect to try again.');});}
}
async function poll(data){const g=generation;if(busy)return;busy=true;try{const v=await api(roomPath(),data);if(g!==generation)return;busy=false;retryDelay=0;accept(v);}catch{if(g!==generation)return;busy=false;retryDelay=Math.min(4000,retryDelay?retryDelay*2:500);note('Connection interrupted. Reconnecting…');}finally{if(g===generation){busy=false;schedulePoll();}}}
function schedulePoll(){clearTimeout(pollTimer);if(transport==='poll'&&pin)pollTimer=setTimeout(()=>poll(pending||{type:state?'state':'join',token}),retryDelay|| (pending?20:state?.phase==='finished'?3000:350));}
function fallback(g){if(g!==generation||transport==='poll')return;if(socket){socket.onclose=null;socket.close();socket=null;}clearTimeout(sendTimer);transport='poll';note('Using HTTPS fallback.');poll({type:'join',token});}
function connect(){const g=generation;syncClock();if(forcedPoll){fallback(g);return;}transport='ws';const scheme=location.protocol==='https:'?'wss:':'ws:';try{socket=new WebSocket(scheme+'//'+location.host+roomPath());}catch{fallback(g);return;}
 const opening=setTimeout(()=>fallback(g),2000);socket.onopen=()=>{clearTimeout(opening);socket.send(JSON.stringify({type:'join',token}));};socket.onmessage=e=>{if(g!==generation)return;lastSignal=Date.now();if(e.data==='pong')return;try{const v=JSON.parse(e.data);accept(v);}catch{note('Invalid response.');}};socket.onerror=()=>{clearTimeout(opening);fallback(g);};socket.onclose=()=>{clearTimeout(opening);fallback(g);};}
function enter(code,t=makeToken()){stop();pin=code;token=t;lastQuestion='';remember();$('code').textContent=pin;show('room',true);show('home',false);show('board',true);$('headline').textContent='Connecting to the duel…';connect();}
// Tell the server this device is still here, and switch connection if the socket has gone quiet.
setInterval(()=>{if(transport!=='ws'||socket?.readyState!==1||state?.phase==='finished')return;if(Date.now()-lastSignal>25000){fallback(generation);return;}try{socket.send('ping');}catch{fallback(generation);}},10000);
function sendAction(type,more={}){if(!state||pending)return;pending={type,token,seq:state.ack+1,index:state.index,...more};if(transport==='ws'&&socket?.readyState===WebSocket.OPEN){socket.send(JSON.stringify(pending));const g=generation;sendTimer=setTimeout(()=>fallback(g),2500);}else if(!busy){clearTimeout(pollTimer);poll(pending);}render();}
/* @FRAGMENT:prestige.js@ */
/* @FRAGMENT:honours.js@ */
// Turn a finished duel into the shared record. The winner is whoever the match was awarded to.
let shownDuel='';
function duelAwards(s){
 if(!s.roundId||shownDuel===s.roundId)return;
 shownDuel=s.roundId;$('xpReceipt').textContent='';
 const forfeited=!!s.outcome,completed=!forfeited||s.outcome.result==='win';let result=null;
 if(completed&&s.right>0){
  let run=0,low=0;for(const r of s.results){if(r.winner!==null)run+=r.winner===s.number?1:-1;low=Math.min(low,run);}
  // After a forfeit, the match counts as won unless you were behind. The special wins need a match played out.
  const won=forfeited?s.lead>=0:s.lead>0,played=won&&!forfeited;
  result=credit(pin+'-'+s.roundId,{duels:1,duelWins:+won,duelSeals:s.players[s.number].wins,duelRight:s.right,duelClean:s.clean,duelPerfect:+(!forfeited&&s.clean===s.results.length),duelEarly:+(played&&s.remaining>0),duelComebacks:+(played&&low<=-2),duelSudden:+(played&&s.results.length>s.settings.len),duelBrutal:+(won&&s.settings.tier===3)},{duelBest:s.best},s.settings.tier);
  if(result)$('xpReceipt').textContent=result.receipt;
 }
 const unlocked=result?.unlocked||[];
 announceAwards(unlocked.length?'New awards • '+unlocked.join('  /  '):!completed?'A forfeited duel earns no progress.':!s.right?'Finish a duel with at least one correct answer to earn progress.':'',unlocked.length>0);
 renderHonours();
}
function subtitle(len){return `Two scholars. ${Number(len)===18?'Eighteen':'Nine'} seals. One victor.`;}
function text(id,value){$(id).textContent=value??'';}
function render(){if(!state)return;const s=state,other=s.players[1-s.number],me=s.players[s.number],lead=s.lead,finished=s.phase==='finished',sudden=s.index>=s.settings.len;
 text('you',me.alias+' (you)');text('other',other?.alias||'Awaiting rival');text('yourWins',me.wins);text('theirWins',other?.wins||0);
 text('roundLabel',finished?'Proceedings concluded':sudden?'The Final Reckoning':`Seal ${Math.min(s.index+1,s.settings.len)} of ${s.settings.len}`);
 text('lead',lead===0?'Equilibrium':`${Math.abs(lead)} seal${Math.abs(lead)===1?'':'s'} ${lead>0?'up':'down'}`);
 text('settings',`${s.settings.deck} · ${['','Novice','Challenger','Brutal'][s.settings.tier]} · ${[0,60,75,90][s.settings.tier]*s.settings.pace}s shared clock`);
 $('seals').replaceChildren();const total=Math.max(s.settings.len,s.index+1,s.results.length);for(let i=0;i<total;i++){const result=s.results[i],div=document.createElement('div');div.className='seal';if(result){let cls=result.winner===null?'half':result.winner===s.number?'win':'loss';div.classList.add(cls);div.textContent=cls==='half'?'½':cls==='win'?'W':'L';div.setAttribute('aria-label',`Seal ${i+1}: ${cls}`);}else{div.textContent=i+1;if(i===s.index&&!finished)div.classList.add('current');} $('seals').append(div);}
 text('subtitle',subtitle(s.settings.len));
 const seal=s.roundId+':'+s.index;if(seal!==lastQuestion){lastQuestion=seal;$('answer').value='';}
 text('feedback',s.feedback);show('last',Boolean(s.last)&&!s.outcome&&['between','finished'].includes(s.phase));if(s.last){text('resultTitle',s.last.winner===null?(s.last.reason==='dead-heat'?'Arcane stalemate · dead heat':'Seal halved'):s.last.winner===s.number?'Seal claimed':'Seal lost');text('resultAnswer','Answer: '+s.last.answer);text('resultMethod',s.last.method);}
 const canReady=['lobby','between'].includes(s.phase)&&s.players.length===2;show('ready',canReady);$('ready').disabled=s.ready||!!pending;text('ready',s.ready?'Ready · awaiting rival':s.phase==='lobby'?'I am ready':'Ready for the next seal');
 text('waiting',s.phase==='lobby'&&s.players.length<2?'Share the room code with your rival.':canReady&&s.ready?'Both scholars must be ready before the question is revealed.':s.phase==='loading'?'Both devices are preparing the same question.':'');
 text('phase',finished?'The honours':s.phase==='between'?'The judgement':s.phase==='loading'?'The preparation':s.phase==='scheduled'?'The contest':'The summons');
 const gone=s.outcome;
 if(finished&&gone){text('headline',gone.result==='win'?'Supreme Archmage!':gone.result==='loss'?'The duel is forfeit.':'The duel was abandoned.');text('waiting',gone.result==='win'?(gone.reason==='withdrew'?'Thy rival withdrew. The match is yours.':'Thy rival did not return in time. The match is yours.'):gone.result==='loss'?'You were away for more than 60 seconds, so the match went to your rival.':'Neither scholar returned in time. No victor.');}
 else if(finished){text('headline',lead>0?'Supreme Archmage!':lead<0?'Thy rival has prevailed.':'An honourable draw.');text('waiting',lead===0?'Neither scholar could break the equilibrium.':s.remaining>0?`${Math.abs(lead)} & ${s.remaining} · Unassailable lead.`:'Match complete.');}
 else if(s.phase==='between')text('headline','The seal is settled.');else if(s.phase==='loading')text('headline','Preparing the spell…');else if(s.phase!=='scheduled')text('headline',s.players.length===2?'The duel awaits.':'Awaiting your rival.');
 show('xpReceipt',finished);if(finished)duelAwards(s);else{shownDuel='';announceAwards('');}
 document.body?.classList.toggle('duelling',s.phase!=='finished');
 show('rematch',finished&&!s.rivalLeft);$('rematch').disabled=s.rematch?.mine||!!pending;
 text('rematch',s.rematch?.mine?'Awaiting your rival’s answer':s.rematch?.theirs?'Accept the rematch':'Demand a rematch');
 text('leave',finished?'Leave the duel':'Withdraw with dignity');
 // On a phone, only what is needed for the current stage stays on screen (see duel.css).
 const sealing=['loading','scheduled'].includes(s.phase),next=sealing?'sealing':s.phase;
 document.body?.classList.toggle('matched',s.phase!=='lobby');document.body?.classList.toggle('sealing',sealing);
 if(!sealing)document.body?.classList.remove('counting');
 if(next!==view){view=next;globalThis.scrollTo?.(0,0);}
 tick();
}
function tick(){if(!state)return;const s=state,awayFor=s.rivalAwayUntil?Math.max(0,Math.ceil((s.rivalAwayUntil-now())/1000)):null;
 show('rival',awayFor!==null||s.phase==='finished'&&s.rivalLeft&&!s.outcome);
 text('rival',awayFor===null?'Thy rival has left.':s.phase==='lobby'?`Thy rival has lost connection. Their seat reopens in ${awayFor} s.`:`Thy rival has lost connection. The match is yours in ${awayFor} s unless they return.`);
 const scheduled=s.phase==='scheduled',t=now(),pre=scheduled&&t<s.revealAt,active=scheduled&&!pre;document.body?.classList.toggle('counting',pre);show('countdown',pre);show('qPanel',active);if(pre){text('headline','Ready thy mind.');text('countdown',Math.max(1,Math.ceil((s.revealAt-t)/1000)));}if(active){text('headline','Claim the seal!');text('question',s.question);text('instruction',s.instruction);const left=Math.max(0,s.deadline-t);text('timer',Math.ceil(left/1000)+' s');$('timebar').value=100*left/(s.deadline-s.revealAt);const locked=s.locked||!!pending||left<=0;for(const id of ['answer','submit','pass'])$(id).disabled=locked;for(const k of $('keys').children)k.disabled=locked;}}
setInterval(tick,35);
for(const key of ['7','8','9','/','⌫','4','5','6','√','(', '1','2','3',')','−','0','.','×10^','Clear']){const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=key;b.onclick=()=>{const a=$('answer');if(key==='Clear')a.value='';else if(key==='⌫')a.value=a.value.slice(0,-1);else if(a.value.length<32)a.value+=(key==='√'?'sqrt(':key==='×10^'?'e':key==='−'?'-':key);};$('keys').append(b);}
$('create').onclick=async()=>{if($('create').disabled)return;$('create').disabled=true;try{const v=await api('/duel/create',{deck:$('deck').value,tier:Number($('tier').value),len:Number($('len').value),pace:Number($('pace').value)});if(v.code)enter(v.code);else note(v.error||'Unable to create duel.');}catch{note('Unable to connect.');}finally{$('create').disabled=false;}};
$('join').onsubmit=e=>{e.preventDefault();const c=$('joinCode').value.trim().toUpperCase();if(!/^[A-Z2-9]{6}$/.test(c)){note('Enter a six-character room code.');return;}enter(c);};
$('ready').onclick=()=>sendAction('ready');$('answerForm').onsubmit=e=>{e.preventDefault();const a=$('answer');if(a.value.trim()&&!a.disabled){sendAction('answer',{answer:a.value.trim()});a.value='';}};$('pass').onclick=()=>sendAction('pass');
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(pin);note('Room code copied.');}catch{note('Room code: '+pin);}};
$('rematch').onclick=()=>sendAction('rematch');$('len').onchange=()=>text('subtitle',subtitle($('len').value));
$('leave').onclick=async()=>{
 const live=state&&!['lobby','finished'].includes(state.phase);
 if(live&&!confirm('Withdraw from the duel? Thy rival will win the match.'))return;
 const path=roomPath(),seated=!!(pin&&token),body={type:'leave',token};stop();forget();$('leave').disabled=true;
 // Wait briefly for the server to record it, but never trap a player who is offline.
 if(seated)await Promise.race([api(path,body).catch(()=>{}),sleep(2000)]);
 location.reload();
};
try{const saved=JSON.parse(sessionStorage.getItem(SESSION)||'null');if(saved&&/^[A-Z2-9]{6}$/.test(saved.pin)&&/^[a-f0-9]{32}$/.test(saved.token))enter(saved.pin,saved.token);}catch{}
renderHonours();
globalThis.addEventListener?.('storage',e=>{if(e.key===key&&storageOK){try{profile=readProfile()}catch{storageOK=false}renderHonours();}});
