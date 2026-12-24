
function tickRoom(r,now){let changed=false;if(r.phase!=="playing")return changed;
 for(const p of r.players){while(p.index<r.questions.length){
  if(!p.started){if(!p.readySince){p.readySince=now;changed=true}const due=p.readySince+20000;if(now<due)break;p.started=due;p.last=null;changed=true}
  const expires=p.started+60000*p.mult;if(now<expires)break;
  advanceQuestion(r,p,false,0,expires);p.last.expired=true;changed=true;
 }}return changed}
function nextDeadline(r){let next=r.expires;if(r.phase==='playing')for(const p of r.players)if(p.index<r.questions.length)next=Math.min(next,p.started?p.started+60000*p.mult:(p.readySince||Date.now())+20000);return next}
