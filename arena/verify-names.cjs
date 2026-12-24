const fs=require('fs'),assert=require('node:assert/strict');
const src=fs.readFileSync('arena-beta-worker.mjs','utf8');
const {drawCompany,adjectives,nouns}=new Function(src.slice(src.indexOf('function shuffle'),src.indexOf('const ALIASES='))+';return {drawCompany,adjectives,nouns}')();
assert.equal(new Set([...adjectives,...nouns]).size,100);
for(let i=0;i<1000;i++)assert.equal(new Set(drawCompany().join(' ').toLowerCase().split(' ')).size,60);
const mock=new Function('require','__dirname',fs.readFileSync('test-arena-beta.cjs','utf8').split('(async()=>')[0]+';return mockRoom')(require,__dirname);
(async()=>{const r=mock();await r.init({deck:'Mixed',tier:1,len:5});const join=i=>r.action({type:'join',token:i.toString(16).padStart(32,'0'),mult:1});let all=[];for(let i=0;i<8;i++)all.push((await join(i)).alias);assert.equal(new Set(all.join(' ').split(' ')).size,16);assert.equal((await join(8)).type,'error');for(let i=0;i<8;i++){const p=await join(i);assert.equal(p.number,i+1);assert.equal(p.alias,all[i])}console.log('PASS 1,000 draws and 8 rejoins')})()
