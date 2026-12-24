const ranks=[
 [0,'Apprentice','iron'],[100,'Acolyte','copper'],[350,'Initiate','silver'],[750,'Adept','jade'],[1500,'Magus','amethyst'],[3000,'Certified Fire Sorcerer','brass'],[6000,'Archmage','sapphire'],[12000,'Grand Magus','ruby'],[25000,'Arcane GOAT','astral'],[50000,'Immortal Fire GOAT','celestial']
];
function baseArenaXP(p){
 const count=k=>Number.isSafeInteger(p[k])&&p[k]>=0? p[k]:0;
 // The same rates for both games: 5 to finish, 10 a correct answer, 5 more on the first try, 25 for a flawless result.
 return 5*(count('rounds')+count('duels'))+10*(count('right')+count('duelRight'))+5*(count('clean')+count('duelClean'))+25*(count('perfect')+count('duelPerfect'));
}
function arenaXP(p){
 const bonus=Number.isSafeInteger(p.difficultyXP)&&p.difficultyXP>=0?p.difficultyXP:0;
 return baseArenaXP(p)+Math.min(baseArenaXP(p),bonus);
}
function xpMultiplier(tier){return tier===3?2:tier===2?1.5:1;}
function xpBonus(delta,tier){return Math.floor(baseArenaXP(delta)*(xpMultiplier(tier)-1));}
function arenaRank(p){
 const xp=arenaXP(p),i=ranks.findLastIndex(([threshold])=>xp>=threshold);
 return {xp,level:i+1,title:ranks[i][1],frame:ranks[i][2],floor:ranks[i][0],next:ranks[i+1]||null};
}
function renderPrestige(){
 const r=arenaRank(profile),n=r.next;
 $('prestigeBadge').className='prestige-emblem frame-'+r.frame;
 $('prestigeTitle').textContent='Level '+r.level+' · '+r.title;
 $('prestigeXP').textContent=r.xp.toLocaleString('en-GB')+' XP';
 $('prestigeMeter').max=n?n[0]-r.floor:1;
 $('prestigeMeter').value=n?r.xp-r.floor:1;
 $('prestigeNext').textContent=n?(n[0]-r.xp).toLocaleString('en-GB')+' XP to '+n[1]:'Highest rank attained';
 $('prestigeGallery').innerHTML=ranks.map(([xp,title,frame],i)=>'<div class="prestige-rank'+(i+1===r.level?' current':'')+'"><span class="prestige-emblem frame-'+frame+'" aria-hidden="true">✦</span><span><b>'+title+'</b><small>Level '+(i+1)+' · '+xp.toLocaleString('en-GB')+' XP'+(i+1<=r.level?' · attained':'')+'</small></span></div>').join('');
}


let awardAnimation=0;
function announceAwards(message,animate=false){
 const generation=++awardAnimation;
 const reserve=$('wonReserve'),typed=$('wonText'),announcement=$('wonAnnouncement');
 $('won').hidden=!message;
 reserve.textContent=message; // reserve the final height from the start
 announcement.textContent=message; // announce once, not one character at a time
 const reduced=typeof matchMedia!=='function'||matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!message||!animate||reduced||typeof requestAnimationFrame!=='function'){
   typed.textContent=message;
   return;
 }
 const letters=Array.from(message),duration=Math.min(4500,Math.max(500,letters.length*17));
 const start=performance.now();
 typed.textContent='';
 function tick(now){
   if(generation!==awardAnimation)return;
   const count=Math.min(letters.length,Math.max(1,Math.floor((now-start)/duration*letters.length)));
   typed.textContent=letters.slice(0,count).join('');
   if(count<letters.length)requestAnimationFrame(tick);
 }
 requestAnimationFrame(tick);
}
