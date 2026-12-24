/* Shared by the Arena race and the Eldritch Duel, so both follow one set of rules:
   - XP is for getting questions right. Winning earns awards, never extra XP.
   - A round or duel counts only if it was completed with at least one correct answer.
   - Skill awards count both games. Each game also has awards of its own.
   Everything lives in one private record in this browser. */
// 1. Awards: [measure, what is counted, name, milestones, group]
const goals=[
 ['right','Correct answers','Scholar',[10,50,100,250,500,1000,2500,5000,10000],'skill'],
 ['clean','First-try answers','Sharpshooter',[5,25,100,250,500,1000],'skill'],
 ['recover','Correct after a retry','Second wind',[1,5,20,50,100],'skill'],
 ['perfect','All correct on first try','Flawless',[1,5,10,25,50,100],'skill'],
 ['best','Best first-try streak in one round or duel','On fire',[3,5,8,10],'skill'],
 ['rounds','Rounds completed','Contender',[1,5,10,25,50,100,250,500,1000],'race'],
 ['wins','Outright wins','Champion',[1,5,10,25,50,100,250,500,1000],'race'],
 ['points','Points earned','Supernova',[100,500,1000,2500,5000,10000,25000,50000,100000],'race'],
 ['thousand','Rounds scoring 1,000+','Order of the Thousand',[1,5,10,25,50,100],'race'],
 ['bestScore','Best 10-question score','High honours',[1000,1050,1100],'race'],
 ['final','Final questions solved','Finisher',[1,10,25,50,100],'race'],
 ['podium','Top three with 4+ players','Podium',[1,5,10,25,50,100],'race'],
 ['brutal','Brutal rounds with at least half correct','Titan',[1,5,10,25,50],'race'],
 ['duels','Duels completed','Duellist',[1,5,10,25,50,100,250],'duel'],
 ['duelWins','Duels won','Eldritch honours',[1,5,10,25,50,100,250],'duel'],
 ['duelSeals','Seals claimed','Sealbreaker',[10,50,100,250,500,1000,2500],'duel'],
 ['duelEarly','Duels won with seals to spare','Unassailable',[1,5,10,25,50],'duel'],
 ['duelComebacks','Duels won after trailing by two or more','Resurrection',[1,3,5,10,25],'duel'],
 ['duelSudden','Duels won in sudden death','The Final Reckoning',[1,3,5,10],'duel'],
 ['duelBrutal','Brutal duels won','Eldritch Titan',[1,5,10,25,50],'duel']
];
const goalGroups={skill:'Skill · every game',race:'The Arena race',duel:'The Eldritch Duel'};
const winNames={1:'First Blood',5:'Contender',10:'Gladiator',25:'Challenger',50:'Veteran',100:'Centurion',250:'Arena Elite',500:'Grandmaster',1000:'Immortal'};
const duelNames={1:'First Hex',5:'Hexer',10:'Spellbinder',25:'Warlock',50:'Doomcaller',100:'Eldritch Lord',250:'The Elder One'};
const honourNames={wins:winNames,duelWins:duelNames};
// 2. What is stored. Duel answers are kept apart from race answers so that each can be checked.
const raceTotals=['thousand','bestScore','rounds','right','clean','points','perfect','recover','final','wins','podium','brutal','best'];
const duelTotals=['duels','duelWins','duelSeals','duelRight','duelClean','duelPerfect','duelBest','duelEarly','duelComebacks','duelSudden','duelBrutal'];
function amount(p,k){
 const n=x=>p[x]||0;
 if(k==='right')return n('right')+n('duelRight');
 if(k==='clean')return n('clean')+n('duelClean');
 if(k==='recover')return n('recover')+n('duelRight')-n('duelClean');
 if(k==='perfect')return n('perfect')+n('duelPerfect');
 if(k==='best')return Math.max(n('best'),n('duelBest'));
 return n(k);
}
function totals(p){
 const out={};
 for(const k of [...raceTotals,...duelTotals]){
  const n=p[k]??0;
  if(!Number.isSafeInteger(n)||n<0||n>1e12)throw Error('Invalid Arena totals.');
  out[k]=n;
 }
 out.difficultyXP=p.difficultyXP??0;
 if(!Number.isSafeInteger(out.difficultyXP)||out.difficultyXP<0||out.difficultyXP>baseArenaXP(out))throw Error('Invalid difficulty XP.');
 const {rounds,right,clean,points,perfect,recover,final,wins,podium,brutal,best}=out;
 if(right>10*rounds||right<rounds||clean+recover!==right||points>1100*rounds||out.thousand>rounds||out.bestScore>1100||out.bestScore>points||best>10||best>clean||perfect*5>clean||[final,perfect,wins,podium,brutal].some(n=>n>rounds))throw Error('Inconsistent Arena totals.');
 // A duel has at most 18 seals plus three of sudden death, and a seal can be claimed only with a correct answer.
 if(out.duelRight>21*out.duels||out.duelRight<out.duels||out.duelClean>out.duelRight||out.duelSeals>out.duelRight||out.duelBest>21||out.duelBest>out.duelClean||out.duelPerfect*5>out.duelClean||out.duelWins>out.duels||out.duelPerfect>out.duels||[out.duelEarly+out.duelSudden,out.duelComebacks,out.duelBrutal].some(n=>n>out.duelWins))throw Error('Inconsistent duel totals.');
 return out;
}
// 3. The record in this browser
const key=(DEMO?'rehearsal.':'')+'superstars.arena.medals.1';
let profile={},storageOK=true;
function readProfile(){
 const raw=JSON.parse(localStorage.getItem(key)||'{}');
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Invalid saved Arena profile.');
 const checked=totals(raw);
 const done=raw.done??[];
 if(!Array.isArray(done)||!done.every(x=>typeof x==='string'&&x.length<=120))throw Error('Invalid round history.');
 return {...checked,done:done.slice(-200)};
}
try{profile=readProfile()}catch{storageOK=false}
// 4. Credit one finished round or duel, once. add is summed, top keeps the highest. Returns null if already credited.
function credit(id,add,top,tier){
 if(storageOK)try{profile=readProfile()}catch{storageOK=false}
 if(profile.done?.includes(id))return null;
 const before=arenaRank(profile),old=Object.fromEntries(goals.map(([k])=>[k,amount(profile,k)]));
 for(const [k,n] of Object.entries(add))profile[k]=(profile[k]||0)+n;
 for(const [k,n] of Object.entries(top))profile[k]=Math.max(profile[k]||0,n);
 profile.difficultyXP=(profile.difficultyXP||0)+xpBonus(add,tier);
 profile.done=[...(profile.done||[]).slice(-199),id];
 if(storageOK)try{localStorage.setItem(key,JSON.stringify(profile))}catch{storageOK=false}
 const after=arenaRank(profile),unlocked=[];
 for(const [k,,name,marks] of goals)for(const m of marks)if(old[k]<m&&amount(profile,k)>=m)unlocked.push((honourNames[k]?.[m]||name)+' · '+m.toLocaleString('en-GB'));
 return {unlocked,receipt:'+'+(after.xp-before.xp)+' XP · '+['','Novice','Challenger','Brutal'][tier]+' ×'+xpMultiplier(tier)+(after.level>before.level?' · Promoted to Level '+after.level+' '+after.title+'!':'')};
}
// 5. Rank card and award collection
function renderHonours(){
 renderPrestige();let count=0,total=0,group='';
 $('collection').innerHTML=goals.map(([k,label,name,marks,g])=>{
  const n=amount(profile,k),goal=marks.find(x=>x>n)||marks.at(-1),names=honourNames[k];
  count+=marks.filter(m=>m<=n).length;total+=marks.length;
  const heading=g===group?'':'<h3 class="award-group">'+goalGroups[g]+'</h3>';group=g;
  return heading+'<article><b>'+name+'</b> · '+label+'<div class="meter"><progress max="'+goal+'" value="'+n+'"></progress> '+n.toLocaleString()+' / '+goal.toLocaleString()+'</div><div class="medals">'+marks.map(m=>'<span class="'+(n>=m?'earned':'')+(names?' honour':'')+'">'+(names?'<i>'+names[m]+'</i>':'')+(n>=m?'✓ ':'')+m.toLocaleString()+'</span>').join('')+'</div></article>';
 }).join('');
 $('tally').textContent='Arena awards · '+count+' / '+total;
 $('storeInfo').textContent=storageOK?'Saved in this browser. Complete a round or duel with at least one correct answer to earn progress.':'Saved progress is unavailable. Existing storage has not been overwritten; new progress may be lost when you leave.';
}
