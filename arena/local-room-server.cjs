/* Local-only rehearsal adapter. Uses the actual generated Worker, with
   in-memory Durable Object storage and HTTP polling. No deployment or
   production data; WebSockets deliberately not implemented here. */
const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'arena-beta-worker.mjs'),'utf8').replace(/^import[^\n]+\n/gm,'').replace('export default','const handler=').replace('export class','class');
const packed=JSON.parse(fs.readFileSync(path.join(__dirname,'arena-bank.mjs'),'utf8').trim().slice(15,-1));
const art=JSON.parse(fs.readFileSync(path.join(__dirname,'arena-art.mjs'),'utf8').trim().slice(15,-1));
const {ArenaRoom,handler}=new Function('const art='+JSON.stringify(art)+';const packed='+JSON.stringify(packed)+';class DurableObject{constructor(ctx){this.ctx=ctx}};class WebSocketRequestResponsePair{};'+source+';return {ArenaRoom,handler}')();
const rooms=new Map();
function getRoom(code){
 if(rooms.has(code))return rooms.get(code);
 let row=null,alarm=null,room;
 const ctx={storage:{sql:{exec(statement,...args){
   if(statement.startsWith('INSERT')) row=args[0];
   if(statement.startsWith('DELETE')){row=null;rooms.delete(code)}
   return {toArray:()=>statement.startsWith('SELECT')&&row?[{data:row}]:[]};
 }},setAlarm:async when=>{
   if(alarm)clearTimeout(alarm);
   alarm=setTimeout(()=>room.alarm().catch(console.error),Math.max(0,when-Date.now()));
   alarm.unref();
 }},setWebSocketAutoResponse(){},getWebSockets:()=>[]};
 room=new ArenaRoom(ctx,{});rooms.set(code,room);
 return room;
}
const env={ROOMS:{getByName:getRoom}};
const server=http.createServer(async(req,res)=>{
 try{
   if(req.headers.host!=='127.0.0.1:8767'){res.writeHead(403).end();return}
   let input;
   if(req.method!=='GET'&&req.method!=='HEAD'){
     const chunks=[];let n=0;
     for await(const chunk of req){n+=chunk.length;if(n>16384){res.writeHead(413).end();return}chunks.push(chunk)}
     input=Buffer.concat(chunks);
   }
   const url='http://127.0.0.1:8767'+req.url;
   const response=await handler.fetch(new Request(url,{method:req.method,headers:req.headers,body:input}),env);
   let bytes=Buffer.from(await response.arrayBuffer());
   if(response.headers.get('content-type')?.includes('text/html')){
     let page=bytes.toString('utf8').replace('https://physicsemporium.com/sanctum/learning/esat-superstars/','http://127.0.0.1:8765/menu.html');
     page=page.replace('<main>','<main><p class="tiny" style="color:#e8c88c">Local playtest · rooms use HTTP polling and disappear when this server stops.</p>');
     bytes=Buffer.from(page);
   }
   res.writeHead(response.status,Object.fromEntries(response.headers));res.end(bytes);
 }catch(e){console.error(e);res.writeHead(500,{'Content-Type':'application/json'});res.end(JSON.stringify({type:'error',message:'Local playtest error'}))}
});
server.on('upgrade',(req,socket)=>socket.destroy());
if(require.main===module)server.listen(8767,'127.0.0.1',()=>console.log('Local Duel playtest: http://127.0.0.1:8767/duel?transport=poll'));
module.exports=server;
