const riddles=[
 ['A cyclist gains 12 m/s in 4 s. Find the acceleration in m/s².',3,'Divide the change in velocity by the time.'],
 ['A 6 Ω resistor carries 2 A. Find the potential difference in volts.',12,'Multiply the current by the resistance.'],
 ['A square has an area of 81 cm². Find its perimeter in cm.',36,'Each side is 9 cm. Multiply by four.'],
 ['A wave travels at 24 m/s with a frequency of 6 Hz. Find its wavelength in metres.',4,'Divide the wave speed by the frequency.'],
 ['A mass of 3 kg accelerates at 4 m/s². Find the resultant force in newtons.',12,'Use F = ma.'],
 ['A current of 2 A flows for 15 s. Find the charge in coulombs.',30,'Charge is current multiplied by time.'],
 ['Find the value of 7² − 3².',40,'Use the difference of two squares: 4 × 10.'],
 ['A 20 W device runs for 3 s. Find the energy transferred in joules.',60,'Multiply power by time.'],
 ['Find the value of 15% of 80.',12,'10% is 8 and 5% is 4.'],
 ['A spring extends by 3 cm under a force of 6 N. Find its stiffness in N/m.',200,'Divide 6 N by 0.03 m.']
];
let guests=[],turn=0,marks=0,misses=0,started=0,readySince=0,right=0,clean=0,streak=0,best=0,finalRight=false,roundId="",sample=false;
function review(stage,last=null){
 const finished=stage==='finished',active=stage==='answer',lobby=stage==='lobby';
 const positions=guests.map((alias,i)=>({number:i+1,alias,score:i===0?marks:Math.round((i===1?95:i===2?77:10+(i*17%63))*(turn+(turn===riddles.length?1:0)))}));
 positions.sort((a,b)=>b.score-a.score||a.number-b.number);
 positions.forEach(p=>p.rank=1+positions.filter(x=>x.score>p.score).length);
 const own=positions.find(p=>p.number===1);
 const v={...own,roundId,completed:turn,right,clean,best,finalRight,sample,host:true,phase:lobby?'lobby':finished?'finished':'playing',total:riddles.length,index:turn,playerCount:guests.length,table:finished?positions.filter(p=>p.rank<=3):positions,settings:{deck:'Mixed',tier:+$('xpTier').value},remaining:active?Math.max(0,started+60000-Date.now()):null,wrong:misses,readyMs:stage==='ready'?Math.max(0,readySince+20000-Date.now()):null,ready:stage==='ready',last,question:active?riddles[turn][0]:null,instruction:'Give your answer as an integer.'};
 $('size').disabled=!lobby;$('xpTier').disabled=!lobby;pending=false;render(v);$('endRound').classList.add('hidden');$('fast').disabled=finished;
 $('leave').classList.remove('hidden');$('again').hidden=!finished;
 if(finished)$('game').scrollIntoView({block:'start'});
}
let company;
try{const saved=sessionStorage.getItem("rehearsalCompany");
 const names=JSON.parse(saved);
 if(Array.isArray(names)&&names.length===30&&names.every(x=>typeof x==='string'&&x.split(' ').length===2&&adjectives.includes(x.split(' ')[0])&&nouns.includes(x.split(' ')[1]))&&new Set(names.join(' ').split(' ')).size===60)company=names;
}catch{}
function recast(){
 if(!company){company=drawCompany(30);try{sessionStorage.setItem("rehearsalCompany",JSON.stringify(company))}catch{}}
 $('size').disabled=false;
 guests=company.slice(0,+$('size').value);turn=marks=misses=right=clean=streak=best=0;finalRight=sample=false;roundId=newToken();$('xpReceipt').textContent='';announceAwards('');
 $('duo').replaceChildren();$('table').replaceChildren();$('answer').value='';error('');review('lobby');window.scrollTo(0,0)
}
function rehearse(o){
 if(o.type==='start'){readySince=Date.now();review('ready');return}
 if(o.type==='show'){started=o.auto?readySince+20000:Date.now();review('answer');return}
 if(!state?.question||turn>=riddles.length)return;
 const [,a,method]=riddles[turn],expired=Date.now()>=started+60000;
 if(expired)o={type:'skip'};
 const entry=o.type==='answer'?o.answer.trim():'';
 const correct=o.type==='answer'&&/^-?\d+$/.test(entry)&&entry.length<=32&&BigInt(entry)===BigInt(a);
 if(o.type==='answer'&&!correct){misses++;if(misses<3){review('answer',{retry:true});return}}
 const questionIndex=turn,exhausted=misses>=3;
 const pts=correct?netPoints(scoreFor(Date.now()-started),misses)*(turn===riddles.length-1?2:1):0;
 if(correct){right++;if(!misses){clean++;streak++;best=Math.max(best,streak)}else streak=0;if(turn===riddles.length-1)finalRight=true}else streak=0; marks+=pts;turn++;misses=0;readySince=Date.now();review(turn===riddles.length?'finished':'ready',{correct,questionIndex,answer:a,method,points:pts,exhausted,expired})
}
$('size').onchange=$('xpTier').onchange=$('leave').onclick=recast;
$('again').onclick=()=>{company=null;recast()};
$('fast').onclick=()=>{sample=true;$('xpReceipt').textContent='Sample ceremony · No XP awarded';turn=riddles.length;marks=1075;review('finished',{correct:true,questionIndex:riddles.length-1,answer:200,method:riddles.at(-1)[2],points:200});announceAwards('Sample honours (not awarded) · Order of the Thousand / High honours · 1,050',true)};
$('home').remove();$('transfer').classList.add('hidden');$('connectionNotice').classList.add('hidden');document.querySelector('.hero').remove();
recast();

