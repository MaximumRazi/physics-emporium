function renderStadium(v){
 document.body.classList.toggle('inBattle',v.phase==='playing');
 const mini=$('duo'); if(v.phase!=='playing'){mini.replaceChildren();ceremony(v);return}
 const max=100*(v.total+1),n=v.number,leader=v.table[0].score;
 let visible=v.table.length<=6?v.table:[...v.table.slice(0,5),v.table.find(p=>p.number===n&&!v.table.slice(0,5).some(x=>x.number===n))||v.table[5]];
 // Magnify the current score range rather than compress a close race into a few pixels.
 const low=Math.min(...visible.map(p=>p.score)),spread=leader-low,span=Math.min(max,Math.max(100,Math.ceil((spread+40)/25)*25));
 const lo=Math.max(0,Math.min(max-span,Math.floor((low-20)/25)*25)),hi=lo+span;
 // Ensure the axis contains every visible score, including the leader.
 const start=leader>hi?Math.min(max-span,leader-span):lo,end=start+span;
 if(!mini.querySelector('.sharedRace'))mini.innerHTML='<div class="sharedRace" aria-label="Shared race track, magnified score range"><div class="course"><div class="finishFlag" title="Maximum score"></div></div></div><div class="trackLegend"><span id="rangeStart"></span><span id="raceCaption"></span><span id="rangeEnd"></span></div><div class="leadProgress"><span></span></div><div id="leadCaption" class="trackLegend"></div>';
 const course=mini.querySelector('.course');course.style.setProperty('--rows',visible.length);course.querySelector('.finishFlag').classList.toggle('hidden',end!==max);
 $('rangeStart').textContent=start+' pts';$('rangeEnd').textContent=end+' pts';$('raceCaption').textContent='Magnified race · '+v.playerCount+' racers';
 mini.querySelector('.leadProgress span').style.width=(100*leader/max)+'%';$('leadCaption').textContent='Leader: '+leader+' / '+max+' pts'+(v.playerCount>6?' · top five + you':'');
 const keys=new Set();
 for(const [i,p] of visible.entries()){
 const id=String(p.number);keys.add(id);let el=course.querySelector('[data-racer="'+id+'"]');
 if(!el){el=document.createElement('div');el.className='racer';el.dataset.racer=id;el.innerHTML=tokenHTML(p.number)+'<span class="gapLabel"></span>';course.append(el)}
 const gap=leader-p.score,dist=100*(p.score-start)/span;
 el.classList.toggle('mine',p.number===n);el.classList.toggle('gapLeft',dist>50);
 el.title=p.alias+': '+p.score+' pts · '+(gap?'behind by '+gap:v.table.filter(x=>x.score===leader).length>1?'joint lead':'in the lead');el.setAttribute('aria-label',el.title);
 el.querySelector('.gapLabel').textContent=gap?'−'+gap:'Lead';el.style.left=dist+'%';el.style.top='calc('+i+' * var(--racerStep,28px) + var(--racerInset,16px))';
 }
 for(const el of course.querySelectorAll('[data-racer]'))if(!keys.has(el.dataset.racer))el.remove();
 ceremony(v)
}
