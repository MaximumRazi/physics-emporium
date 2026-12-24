const emblems='🦎 🦆 🛡️ 🐾 🐻 🦉 🐡 🦫 🦤 🦜 🪐 📈 ⚛️ 🎵 ⚡ 🧲 🕰️ 🌀 📡 🔭 🌟 💫 🌌 💥 ☄️ 🪨 ☀️ ✧ 🕳️ 🌐 👻 🗿 👺 💀 ⚗️ 🧙 🦇 👹 🐙 🐍 🫖 🍞 🍪 🥬 🧀 🍆 ♨️ 🧦 🌭 🥄'.split(' ');
const signs=Object.fromEntries(nouns.map((word,i)=>[word,emblems[i]]));
function tokenHTML(n){
 const alias=state?.table.find(x=>x.number===n)?.alias||(state?.number===n?state.alias:'');
 const glyph=signs[alias?.split(' ')[1]]||'✦';
 return '<span class="coin" style="--paint:'+colour(n)+'" aria-label="Player '+n+'">'+glyph+'<small>'+n+'</small></span>'
}
function proclamation(v){
 const winners=v.table.filter(p=>p.rank===1).map(p=>p.alias);
 return winners.length===1?winners[0]+' has prevailed.':winners.length===2?winners.join(' and ')+' share the honours.':winners.length+' contestants share the honours.'
}
