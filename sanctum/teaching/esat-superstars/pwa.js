(() => {
  'use strict';
  const box=document.getElementById('app-install');
  const button=document.getElementById('install-app');
  const help=document.getElementById('install-help');
  const status=document.getElementById('offline-status');
  let promptEvent=null;
  const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  const refresh=()=>{box.hidden=standalone(); if(standalone()){help.hidden=true;button.hidden=true;}};
  refresh();
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;refresh();});
  window.addEventListener('appinstalled',()=>{promptEvent=null;box.hidden=true;});
  button.addEventListener('click',async()=>{
    if(promptEvent){
      const p=promptEvent;promptEvent=null;
      try {await p.prompt();await p.userChoice;} catch {help.hidden=false;}
      if(!help.hidden)button.setAttribute('aria-expanded','true');
    } else {help.hidden=!help.hidden;button.setAttribute('aria-expanded',String(!help.hidden));}
  });
  if(!('serviceWorker' in navigator)||!window.isSecureContext)return;
  const show=s=>{status.hidden=false;status.textContent=s;};
  navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(reg=>{
    const check=()=>{if(reg.waiting)show('Update ready. Close all Superstars tabs and reopen after your round.');};
    check();reg.addEventListener('updatefound',()=>{const w=reg.installing;if(w)w.addEventListener('statechange',check);});
    navigator.serviceWorker.ready.then(()=>{show('Ready for offline practice on this device.');check();});
  }).catch(()=>show('Offline setup unavailable. You can still practise online.'));
})();