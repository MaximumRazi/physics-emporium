
const DEMO=@DEMO@;const $=id=>document.getElementById(id);const show=(id,yes)=>$(id).classList.toggle("hidden",!yes);let ws,room="",token="",mult=1,clockEnd=0,readyEnd=0,state=null,leaving=false,pending=false,queued=null,mode="",timer=null,heartbeat=null,deadline=null,lastSignal=0,pollBusy=false,failures=0,generation=0;
function status(t){$("status").textContent=t}function error(t){$("error").textContent=t}
function save(){try{sessionStorage.setItem("arenaBeta",JSON.stringify({room,token,mult}))}catch{}}
function newToken(){return Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,"0")).join("")}
function clearTimers(){clearTimeout(timer);clearTimeout(deadline);clearInterval(heartbeat)}
function stop(text){clearTimers();mode="closed";if(ws)try{ws.close()}catch{};ws=null;pending=false;queued=null;status(text);$("status").classList.remove("live");$("submit").disabled=true;$("start").disabled=true}
function accept(v){if(v.type==="error"){error(v.message);pending=false;queued=null;if(v.fatal)stop("Room closed");else $("submit").disabled=false;return}
 if(v.type!=="state")return;if(state?.roundId===v.roundId&&Number.isSafeInteger(v.revision)&&v.revision<(state.revision??0))return;if(failures)error("");failures=0;if(queued&&v.ack>=queued.seq){queued=null;pending=false}
 render(v);$("submit").disabled=pending;status(mode==="poll"?"Order has been restored. Connected via HTTPS.":"● Live connection · WebSocket");$("status").classList.add("live");if(v.phase==="finished"){clearTimers()}
}
async function http(action){const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),6000);try{let r=await fetch("/room/"+room,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...action,token}),cache:"no-store",signal:controller.signal});let v=await r.json();if(!v.type)throw Error("Connection failed");return v}finally{clearTimeout(timeout)}}
async function poll(){if(mode!=="poll"||leaving||pollBusy)return;const gen=generation;pollBusy=true;try{
  let op=queued||{type:"join",mult},v=await http(op);if(gen!==generation||mode!=="poll")return;
  accept(v);if(v.type==="state"&&queued&&op!==queued){/* action queued during fetch; send it next */}
 }catch{if(gen!==generation)return;failures++;status("The ether is disturbed. Reconnecting…");$("status").classList.remove("live");if(failures>8)error("Still trying to reconnect. Check your internet connection.")}
 finally{if(gen===generation){pollBusy=false;if(mode==="poll"&&!leaving&&state?.phase!=="finished")timer=setTimeout(poll,queued?100:Math.min(8000,2000+failures*1000))}}
}
function fallback(){if(leaving||mode==="poll"||mode==="closed")return;clearTimers();mode="poll";const old=ws;ws=null;if(old)try{old.close()}catch{};status("The ether is disturbed. Trying another connection…");$("status").classList.remove("live");poll()}
function connect(c,t){clearTimers();generation++;show("transfer",false);room=c;token=t;save();leaving=false;mode="connecting";show("home",false);show("roomInfo",true);show("leave",true);$("code").textContent=c;status("Connecting to arena…");error("");if(ws)try{ws.close()}catch{};ws=null;
 if(new URLSearchParams(location.search).get("transport")==="poll"){fallback();return}
 let s;try{s=new WebSocket((location.protocol==="https:"?"wss:":"ws:")+"//"+location.host+"/room/"+c)}catch{fallback();return}ws=s;
 deadline=setTimeout(fallback,3500);s.onopen=()=>{if(ws!==s)return;s.send(JSON.stringify({type:"join",token,mult}));status("Connected · awaiting room")};
 s.onmessage=e=>{if(ws!==s)return;lastSignal=Date.now();if(e.data==="pong")return;let v;try{v=JSON.parse(e.data)}catch{return}if(v.type==="state"&&mode==="connecting"){mode="ws";clearTimeout(deadline);heartbeat=setInterval(()=>{if(state?.phase==="finished")return;if(Date.now()-lastSignal>25000){fallback();return}try{s.send("ping")}catch{fallback()}},10000)}
 accept(v);if(v.type==="error"&&!v.fatal&&mode==="connecting")fallback()};
 s.onclose=()=>{if(ws===s&&!leaving&&mode!=="closed"&&state?.phase!=="finished")fallback()};s.onerror=()=>{if(ws===s)fallback()};
}
function emit(o){if(DEMO){queueMicrotask(()=>rehearse(o));return true;}if(mode==="closed"||mode==="connecting"){error("Not connected yet.");return false}if(queued)return false;o.seq=state.ack+1;queued=o;pending=true;
 if(mode==="ws"&&ws?.readyState===1){try{ws.send(JSON.stringify(o));clearTimeout(timer);timer=setTimeout(()=>{if(queued===o)fallback()},4000)}catch{fallback()}}
 else if(mode==="poll"){clearTimeout(timer);poll()}return true;
}
const palette=['#65ddff','#ff977c','#b6ee76','#e0a6ff','#ffd568','#6befbe','#ffa6d9','#97acff'];
const colour=n=>palette[n-1]||'hsl('+Math.round((n*137.508)%360)+' 86% 73%)';
function oldTokenHTML(n){return '<span class="coin" style="--paint:'+colour(n)+'">'+n+'</span>'}
/* @FRAGMENT:prestige.js@ */
const goals=[
 ['thousand','Rounds scoring 1,000+','Order of the Thousand',[1,5,10,25,50,100]],
 ['bestScore','Best 10-question score','High honours',[1000,1050,1100]],
 ['rounds','Rounds completed','Contender',[1,5,10,25,50,100,250,500,1000]],
 ['right','Correct answers','Scholar',[10,50,100,250,500,1000,2500,5000,10000]],
 ['clean','First-try answers','Sharpshooter',[5,25,100,250,500,1000]],
 ['points','Points earned','Supernova',[100,500,1000,2500,5000,10000,25000,50000,100000]],
 ['perfect','All correct on first try','Flawless',[1,5,10,25,50,100]],
 ['recover','Correct after a retry','Second wind',[1,5,20,50,100]],
 ['final','Final questions solved','Finisher',[1,10,25,50,100]],
 ['wins','Outright wins','Champion',[1,5,10,25,50,100,250,500,1000]],
 ['podium','Top three with 4+ players','Podium',[1,5,10,25,50,100]],
 ['brutal','Brutal rounds with at least half correct','Titan',[1,5,10,25,50]],
 ['best','Best first-try streak in one round','On fire',[3,5,8,10]]
];
const winNames={1:'First Blood',5:'Contender',10:'Gladiator',25:'Challenger',50:'Veteran',100:'Centurion',250:'Arena Elite',500:'Grandmaster',1000:'Immortal'};
const key=(DEMO?'rehearsal.':'')+'superstars.arena.medals.1';
let profile={},storageOK=true,shownRound='';
try{profile=readProfile()}catch{storageOK=false}
function awards(v){
 if(v&&shownRound===room+v.roundId)return;
 let unlocked=[];
 if(v){
 shownRound=room+v.roundId;
 const id=room+'-'+v.roundId;
 if(v.completed===v.total&&v.right>0&&v.roundId&&!profile.done?.includes(id)){
 if(storageOK)refreshArena();if(profile.done?.includes(id))return;const before=arenaRank(profile);const delta={thousand:+(v.total===10&&v.score>=1000),rounds:1,right:v.right,clean:v.clean,points:v.score,perfect:+(v.clean===v.total),recover:v.right-v.clean,final:+v.finalRight,wins:+(v.rank===1&&v.table.filter(p=>p.rank===1).length===1),podium:+(v.playerCount>=4&&v.rank<=3),brutal:+(v.settings.tier===3&&2*v.right>=v.total)};
 for(const [k,,name,marks] of goals){
 const prev=profile[k]||0,next=k==='best'?Math.max(prev,v.best):k==='bestScore'?Math.max(prev,v.total===10?v.score:0):prev+delta[k];
 for(const m of marks)if(prev<m&&next>=m)unlocked.push((k==='wins'?winNames[m]:name)+' · '+m);
 profile[k]=next
 }
 profile.difficultyXP=(profile.difficultyXP||0)+xpBonus(delta,v.settings.tier);const after=arenaRank(profile);$('xpReceipt').textContent='+'+(after.xp-before.xp)+' XP · '+['','Novice','Challenger','Brutal'][v.settings.tier]+' ×'+xpMultiplier(v.settings.tier)+(after.level>before.level?' · Promoted to Level '+after.level+' '+after.title+'!':'');profile.done=[...(profile.done||[]).slice(-199),id];
 if(storageOK)try{localStorage.setItem(key,JSON.stringify(profile))}catch{storageOK=false}
 }
 announceAwards(unlocked.length?'New awards • '+unlocked.join('  /  '):v.completed!==v.total||!v.right?'Finish the round with a correct answer to earn progress.':'',unlocked.length>0);
 }
 renderPrestige();let count=0,total=0;
 $('collection').innerHTML=goals.map(([k,label,name,marks])=>{
 const n=profile[k]||0,goal=marks.find(x=>x>n)||marks.at(-1);
 count+=marks.filter(m=>m<=n).length; total+=marks.length;
 return '<article><b>'+name+'</b> · '+label+'<div class="meter"><progress max="'+goal+'" value="'+n+'"></progress> '+n.toLocaleString()+' / '+goal.toLocaleString()+'</div><div class="medals">'+marks.map(m=>'<span class="'+(n>=m?'earned':'')+(k==='wins'?' honour':'')+'">'+(k==='wins'?'<i>'+winNames[m]+'</i>':'')+(n>=m?'✓ ':'')+m.toLocaleString()+'</span>').join('')+'</div></article>'
 }).join('');
 $('tally').textContent='Arena awards · '+count+' / '+total;
 $('storeInfo').textContent=storageOK?'Saved in this browser. Complete a round with at least one correct answer to earn progress.':'Saved progress is unavailable. Existing storage has not been overwritten; new progress may be lost when you leave.';
}
awards();
/* @FRAGMENT:words.js@ *//* @FRAGMENT:tokens.js@ */function moveLane(row,p,max){
 const before=Number(row.dataset.score||0);
 if(before<p.score){
 const c=row.querySelector('.marker .coin');
 if(c){c.classList.remove('boost');void c.offsetWidth;c.classList.add('boost')}
 }
 row.dataset.score=p.score;row.style.setProperty('--distance',100*p.score/max+'%');
}
let podiumKey='';
function ceremony(v){
 const pane=$('podium');
 if(v.phase!=='finished'){show('podium',false);podiumKey='';return}
 show('podium',true);
 const k=JSON.stringify(v.table);if(k===podiumKey)return;podiumKey=k;
 pane.replaceChildren();
 const heading=document.createElement('h2');heading.textContent='Arena honours';pane.append(heading);
 const note=document.createElement('p');note.className='podnote';note.textContent=v.table.some(p=>p.score>0)?proclamation(v):'No points were scored. The honours remain unclaimed.';pane.append(note);if(!v.table.some(p=>p.score>0))return;
 const stage=document.createElement('div');stage.className='podiumStage';pane.append(stage);
 for(const [rank,metal,medal] of [[2,'silver','Silver'],[1,'gold','Gold'],[3,'bronze','Bronze']]){
  const place=document.createElement('div');place.className='place '+metal;
  const group=v.table.filter(p=>p.rank===rank&&p.score>0);
  if(!group.length)place.classList.add('empty');
  const shown=group.length>4?[...group.slice(0,3),group.find(p=>p.number===v.number&&!group.slice(0,3).includes(p))||group[3]]:group;
  for(const p of shown){const item=document.createElement('div');item.className='winner';item.innerHTML=tokenHTML(p.number)+'<b></b><div class="tiny"></div>';item.querySelector('b').textContent=p.alias+(p.number===v.number?' (you)':'');item.querySelector('.tiny').textContent=p.score+' pts';place.append(item)}
  if(group.length>shown.length){const more=document.createElement('div');more.className='tiny';more.textContent='+'+(group.length-shown.length)+' joint medallists';place.append(more)}
  const plinth=document.createElement('div');plinth.className='plinth';plinth.textContent=group.length?medal+' '+rank:'—';place.append(plinth);stage.append(place)
 }
}
/* @FRAGMENT:shared-track.js@ */
function race(v){
 const n=v.number;if(v.phase==='finished'&&!v.sample)awards(v);show("pin",true);renderStadium(v);
 $('identity').innerHTML=tokenHTML(n)+'<strong></strong><span></span>';
 $('identity').querySelector('strong').textContent='You · '+v.alias;
 $('identity').querySelector('span:last-child').textContent='#'+v.rank+' · '+v.score+' pts';
 const max=100*(v.total+1),table=$('table');
 for(const row of [...table.children])if(!v.table.some(p=>p.number===+row.dataset.num))row.remove();
 v.table.forEach((p,i)=>{
 let row=table.querySelector('[data-num="'+p.number+'"]');
 if(!row){
 row=document.createElement('div');row.dataset.num=p.number;
 row.className='lane'+(p.number===n?' mine':'');
 row.style.setProperty('--paint',colour(p.number));
 row.innerHTML='<div class="runner"><b></b><strong></strong></div><div class="track"><div class="rail"></div><div class="marker">'+tokenHTML(p.number)+'</div></div>';
 table.append(row)
 }
 if(table.children[i]!==row)table.insertBefore(row,table.children[i]);
 row.querySelector('b').textContent='#'+p.rank+'  '+p.alias+(p.number===n?' · You':'');
 row.querySelector('strong').textContent=p.score+' pts';
 moveLane(row,p,max)
 });
 const ownCoin=$('identity').querySelector('.coin'),r=arenaRank(profile);ownCoin.classList.add('frame-'+r.frame);ownCoin.title='Level '+r.level+' '+r.title;
}

function retryMessage(v){
 const left=3-v.wrong,penalty=v.index===v.total-1?30:15;
 return "Alas, not quite. −"+penalty+" points. "+left+" attempt"+(left===1?"":"s")+" left.";
}
function render(v){
 const entering=v.phase==="playing"&&state?.phase!=="playing";
 const preserve=v.phase==="playing"&&state?.phase==="playing"&&!!state.ready!==!!v.ready;
 const previousScroll=window.scrollY;
 const changed=!state||state.index!==v.index||state.question!==v.question;
 state=v;
 readyEnd=v.ready?Date.now()+(v.readyMs??20000):0;
 clockEnd=v.remaining==null?0:Date.now()+v.remaining;
 const last=v.last,finished=v.phase==="finished",lobby=v.phase==="lobby";
 const noMedals=finished&&!v.table.some(p=>p.score>0);
 show("game",true);show("scores",!finished);show("transfer",finished&&!DEMO);
 $("restoreArena").hidden=finished; $("undoArena").hidden=finished;
 $("alias").textContent=v.alias;
 $("score").textContent=v.score;
 $("phase").textContent=lobby?"Awaiting the assembled company":finished?"Proceedings are concluded.":"Proceedings under way";
 show("lobby",lobby);
 $("settings").textContent=v.settings.deck+" · "+["","Novice","Challenger","Brutal"][v.settings.tier]+" · "+v.total+" questions";
 $("waiting").textContent=v.playerCount+(v.playerCount===1?" contestant present. ":" contestants present. ")+(v.host?(DEMO?"The company awaits your pleasure.":"Share the room code, then begin."):"Awaiting the host.");
 show("start",v.host);
 $("start").disabled=v.playerCount<2||pending;
 show("ready",v.ready);
 $("showQuestion").disabled=pending;
 $("showQuestion").textContent=v.index===0?"Reveal first question":"Reveal next question";
 show("play",!!v.question||v.ready);
 $("play").classList.toggle("reviewing",!!v.ready);
 $("submit").classList.toggle("hidden",!!v.ready);
 $("skip").disabled=v.ready||pending;
 $("answer").disabled=!!v.ready;
 document.querySelectorAll("[data-key]").forEach(b=>b.disabled=v.ready||pending);
 show("end",finished||v.index===v.total);
 show("endRound",v.host&&v.phase==="playing");
 const position=v.ready&&v.index>0?v.index:v.index+1;
 $("progress").textContent="Question "+Math.min(position,v.total)+" of "+v.total+
   (v.index===v.total-1?(v.ready?" · NEXT: DOUBLE POINTS":" · THE STAKES ARE DOUBLED"):"");
 $("progressBar").style.width=(100*v.index/v.total)+"%";
 if(v.question)$("question").textContent=v.question;
 else if(v.ready&&v.index===0)$("question").textContent="Ready for the first question?";
 const retry=!!last?.retry;
 $("instruction").classList.toggle("retry",retry);
 $("instruction").textContent=retry?(v.instruction||"")+" · "+retryMessage(v):
   v.ready?(last?"Read the explanation below, or continue now.":"Reveal the first question when ready."):
   v.question?(v.instruction||"")+" · "+(3-(v.wrong||0))+" attempts left":"";
 if(changed){$("answer").value="";if(v.question&&matchMedia("(pointer:fine)").matches)$("answer").focus({preventScroll:true})}
 $("submit").disabled=pending;
 $("feedbackText").textContent=last&&!retry?
   (last.correct?"Quite so! +"+last.points+" points. ":
   (last.expired?"Your time has elapsed. ":last.exhausted?"Three attempts used. ":"")+"Answer: "+last.answer+". ")+(last.method||""):"";
 $("endTitle").textContent=finished?(noMedals?"No medals awarded":"Your final position: "+v.rank):"Round completed";
 $("endText").textContent=finished?"You scored "+v.score+" out of "+(100*(v.total+1))+" points.":"Waiting for the other players to finish.";
 $("tableTitle").textContent=finished?"Podium (ties share rank)":"Live standings";
 $("again").hidden=!finished||!v.host;
 $("againNote").textContent=!DEMO&&v.host&&finished?"A rematch opens a fresh room. Share its new code.":"";
 const finalRecorded=!!last&&!retry&&(last.questionIndex===v.total-1||(last.questionIndex==null&&v.completed===v.total));
 show("finalReceipt",finalRecorded);
 show("feedback",!!last&&!retry&&!finalRecorded);
 if(v.ready&&last)$("keys").append($("feedback"));else $("game").insertBefore($("feedback"),$("finalReceipt"));
 if(finalRecorded){
   $("finalAward").textContent="+"+last.points+" points"+(last.correct?" · Quite so!":last.expired?" · Your time has elapsed.":last.exhausted?" · Three attempts used.":" · Question passed.");
   $("finalMethod").textContent="Answer: "+last.answer+". "+(last.method||"");
 }
 updateClock(false);
 race(v);
 if(entering)window.scrollTo(0,0);else if(preserve)window.scrollTo(0,previousScroll);
}
function updateClock(allowAction=true){
 if(!DEMO&&(mode==="closed"||mode==="connecting"))return;
 if(state?.ready&&readyEnd){
   const ms=Math.max(0,readyEnd-Date.now());
   $("timer").textContent="Next question in "+Math.ceil(ms/1000)+" s";
   if(allowAction&&ms===0&&!pending&&!queued)emit({type:"show",index:state.index,auto:true});
   return;
 }
 if(!clockEnd||!state?.question)return;
 const ms=Math.max(0,clockEnd-Date.now()),elapsed=Math.max(0,60000*mult-ms);
 const base=ms>0?Math.max(0,100-Math.max(0,Math.ceil(elapsed/mult/1000)-10)-15*(state.wrong||0)):0;
 $("timer").textContent=Math.ceil(ms/1000)+" s · "+(base*(state.index===state.total-1?2:1))+" pts available";
 if(allowAction&&ms===0&&!pending&&!queued)emit({type:"skip",index:state.index});
}
setInterval(updateClock,200);
$("create").onclick=async()=>{try{$("create").disabled=true;error("");let r=await fetch("/create",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({deck:$("deck").value,tier:Number($("tier").value),len:Number($("len").value)})}),v=await r.json();if(!r.ok)throw Error(v.error);mult=Number($("mult").value);connect(v.code,newToken())}catch(e){error(e.message||"Could not create room")}finally{$("create").disabled=false}};
$("join").onsubmit=e=>{e.preventDefault();let c=$("joinCode").value.toUpperCase().trim();if(!/^[A-Z2-9]{6}$/.test(c)){error("Enter the six-character code.");return}mult=Number($("mult").value);connect(c,newToken())};
$("start").onclick=()=>emit({type:"start"});$("showQuestion").onclick=()=>emit({type:"show",index:state.index});document.addEventListener("keydown",e=>{if(e.key==="Enter"&&state?.ready&&!pending&&!e.target.closest("button")){e.preventDefault();emit({type:"show",index:state.index})}});$("skip").onclick=()=>emit({type:"skip",index:state.index});$("endRound").onclick=()=>{if(confirm("End the round now? Unfinished questions will score zero."))emit({type:"end"})};$("answerForm").onsubmit=e=>{e.preventDefault();if(pending||!state)return;let a=$("answer").value.trim();if(!a)return;error("");if(emit({type:"answer",index:state.index,answer:a})){pending=true;$("submit").disabled=true;$("answer").value=""}};document.querySelectorAll("[data-key]").forEach(b=>b.onclick=e=>{
 const a=$("answer"),key=b.dataset.key;
 if(key==="clear")a.value="";
 else if(key==="back")a.value=a.value.endsWith("sqrt(")?a.value.slice(0,-5):a.value.slice(0,-1);
 else if(a.value.length+key.length<=32)a.value+=key;
 if(e.detail>0&&matchMedia("(pointer:fine)").matches)a.focus({preventScroll:true});
});
$("standingsToggle").onclick=()=>{let expanded=$("scores").classList.toggle("expanded");$("standingsToggle").setAttribute("aria-expanded",expanded);$("standingsToggle").textContent=expanded?"Hide standings ▴":"Full standings ▾"};

$("copy").onclick=async()=>{try{await navigator.clipboard.writeText(room);status("Room code copied")}catch{status("Room code: "+room)}};$("leave").onclick=async()=>{if(leaving)return;const seated=!!state&&state.phase!=="finished"&&mode!=="closed";leaving=true;generation++;clearTimers();$("leave").disabled=true;try{sessionStorage.removeItem("arenaBeta")}catch{};const old=ws;ws=null;if(old)try{old.close()}catch{};
 // Wait briefly for the server to record the withdrawal, but never trap a player who is offline.
 if(seated)await Promise.race([http({type:"leave"}).catch(()=>{}),new Promise(r=>setTimeout(r,2000))]);
 location.reload()};
try{let p=JSON.parse(sessionStorage.getItem("arenaBeta"));if(!DEMO&&p?.room&&p?.token){mult=p.mult||1;connect(p.room,p.token)}}catch{}
const undoKey=key+'.undo';
function totals(p){
 const out={};
 for(const [k] of goals){
 const n=p[k]??0;
 if(!Number.isSafeInteger(n)||n<0||n>1e12)throw Error('Invalid Arena totals.');
 out[k]=n;
 }
 out.difficultyXP=p.difficultyXP??0;
 if(!Number.isSafeInteger(out.difficultyXP)||out.difficultyXP<0||out.difficultyXP>baseArenaXP(out))throw Error('Invalid difficulty XP.');
 const {rounds,right,clean,points,perfect,recover,final,wins,podium,brutal,best}=out;
 if(right>10*rounds||right<rounds||clean+recover!==right||points>1100*rounds||out.thousand>rounds||out.bestScore>1100||out.bestScore>points||best>10||best>clean||perfect*5>clean||[final,perfect,wins,podium,brutal].some(n=>n>rounds))throw Error('Inconsistent Arena totals.');
 return out
}
function packArena(p){
 return {format:'esat-superstars-arena',version:1,saved:new Date().toISOString(),totals:totals(p)}
}
function parseArena(raw){
 if(raw?.format!=='esat-superstars-arena'||raw.version!==1||!raw.totals||!goals.every(([k])=>Number.isSafeInteger(raw.totals[k])||(["thousand","bestScore"].includes(k)&&raw.totals[k]===undefined))||typeof raw.saved!=='string'||!Number.isFinite(Date.parse(raw.saved)))throw Error('Choose an Arena backup file. Solo backups belong in Solo progress.');
 return totals(raw.totals)
}
function summaryArena(p){return (p.rounds||0)+' rounds, '+(p.wins||0)+' wins, '+(p.points||0)+' points, '+arenaXP(p)+' XP'}
function reportArena(t){$('backupMsg').textContent=t}
function readProfile(){
 const raw=JSON.parse(localStorage.getItem(key)||'{}');
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Invalid saved Arena profile.');
 const checked=totals(raw);
 const done=raw.done??[];
 if(!Array.isArray(done)||!done.every(x=>typeof x==='string'&&x.length<=120))throw Error('Invalid round history.');
 return {...checked,done:done.slice(-200)};
}
function refreshArena(){
 if(storageOK)try{profile=readProfile()}catch{storageOK=false}
 awards();
}
function replaceArena(next,undo=false){
 if(room||!storageOK)throw Error('Leave the room and enable browser storage before restoring.');
 refreshArena();
 const current=totals(profile);
 if(!confirm((undo?'Undo the restore?':'Replace Arena progress on this device?')+'\n\nCurrent · '+summaryArena(current)+'\nReplacement · '+summaryArena(next)+'\n\nSolo stays unchanged.'))return;
 const replacement={...next,done:profile.done||[]};
 if(!undo)localStorage.setItem(undoKey,JSON.stringify({before:current,after:next}));
 localStorage.setItem(key,JSON.stringify(replacement));
 profile=replacement;
 awards();
 $('undoArena').hidden=undo;
 reportArena(undo?'Previous Arena progress restored.':'Arena progress restored. You can undo this until your next scored round.');
}
function undoAvailable(){
 try{let u=JSON.parse(localStorage.getItem(undoKey));return u&&JSON.stringify(totals(profile))===JSON.stringify(totals(u.after))?u:null}catch{return null}
}
$('saveArena').onclick=async()=>{
 try{
 refreshArena();
 const data=packArena(profile);
 if(!data.totals.rounds)throw Error('Complete a scored round before saving a backup.');
 const file=new File([JSON.stringify(data,null,2)],'Superstars-Arena-'+data.saved.slice(0,10)+'-'+data.totals.wins+'-wins.json',{type:'application/json'});
 if(navigator.canShare?.({files:[file]})&&navigator.share){
 try{await navigator.share({files:[file]});reportArena('Keep the file somewhere you can reach from your new phone.');return}catch(e){if(e.name==='AbortError')return}
 }
 const a=document.createElement('a');a.download=file.name;a.href=URL.createObjectURL(file);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 reportArena('Check Downloads for '+file.name+' and save a copy somewhere safe.');
 }catch(e){reportArena(e.message)}
};
let incoming=null;
$('restoreArena').onclick=()=>{$('arenaFile').value='';$('arenaFile').click()};
$('arenaFile').onchange=async e=>{
 incoming=null;$('previewArena').hidden=true;
 const file=e.target.files[0];if(!file)return;
 try{
 if(file.size>32000)throw Error('File too large for an Arena backup.');
 const raw=JSON.parse(await file.text());
 incoming=parseArena(raw);
 refreshArena();
 reportArena('Saved '+new Date(raw.saved).toLocaleDateString('en-GB')+' · '+summaryArena(incoming)+'. Current device · '+summaryArena(profile)+'. Restoring replaces these totals.');
 $('previewArena').hidden=false;
 }catch(e){reportArena(e instanceof SyntaxError?'This file is unreadable. Your progress is unchanged.':e.message)}
};
$('applyArena').onclick=()=>{try{if(incoming)replaceArena(incoming)}catch(e){reportArena('Restore failed. Check browser storage.')}finally{$('previewArena').hidden=true;incoming=null}};
$('cancelArena').onclick=()=>{incoming=null;$('previewArena').hidden=true;reportArena('Progress unchanged.')};
$('undoArena').onclick=()=>{try{refreshArena();let u=undoAvailable();if(!u)throw Error();replaceArena(totals(u.before),true)}catch{reportArena('Undo unavailable. Your current totals have been kept.')}};
function syncArena(){if(storageOK){refreshArena();$('undoArena').hidden=!!room||!undoAvailable()}}
window.addEventListener('storage',e=>{if(e.key===key)syncArena()});
syncArena();
$("again").onclick=async()=>{if(!state?.host||state.phase!=="finished")return;
 $("again").disabled=true;
 try{const res=await fetch("/create",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(state.settings)});const v=await res.json();if(!res.ok)throw Error(v.error);
 sessionStorage.setItem("arenaBeta",JSON.stringify({room:v.code,token:newToken(),mult}));location.reload()
 }catch(e){$("againNote").textContent="Could not open a new room. Please try again."}finally{$("again").disabled=false}};
