/* ===== PIXEL SURVIVAL GAME SERVER =====
   One Room for each game code. A room only passes on what a player sends to the other players in it, and keeps nothing.
   So the players never connect to each other and can't see each other's internet address.
   Only the website can reach this Worker (site/_worker.js, /api/play), and it checks the log in first.

   To a player:   {"me":id,"all":[ids]} first, then {"j":id} joined, {"l":id} left, {"e":why} refused,
                  and the text of another player with the 8 letters of their id before it.
   From a player: any text goes to all others. "ping" is answered with "pong" while the room sleeps, which costs nothing. */
import {DurableObject} from 'cloudflare:workers';
const CAP=8,BIG=32000,FAST=60,GONE=90e3; // players in a room, letters in a message, messages in a second, silent for this long = not there any more
const idOf=ws=>(ws.deserializeAttachment()||{}).id,send=(ws,t)=>{try{ws.send(t)}catch(e){}},shut=(ws,code,why)=>{try{ws.close(code,why)}catch(e){}};

export class Room extends DurableObject{
 constructor(ctx,env){super(ctx,env);this.speed=new WeakMap();ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'))}
 open(){return this.ctx.getWebSockets().filter(ws=>ws.readyState===WebSocket.OPEN)}
 tell(text,not){for(const ws of this.open())if(idOf(ws)!==not)send(ws,text)}
 async fetch(req){
  if(req.headers.get('upgrade')!=='websocket')return new Response('ok');
  const id=req.headers.get('x-pix-id'),[mine,ws]=Object.values(new WebSocketPair()),answer=new Response(null,{status:101,webSocket:mine,headers:{'sec-websocket-protocol':'pix'}}),now=Date.now();
  for(const w of this.open()){const t=this.ctx.getWebSocketAutoResponseTimestamp(w),at=Math.max(t?+t:0,(w.deserializeAttachment()||{}).at||0);if(now-at>GONE)shut(w,4000,'silent')}
  const all=this.open(),old=all.filter(w=>idOf(w)===id),ids=[...new Set(all.map(idOf))].filter(i=>i!==id);
  const why=!all.length&&!req.headers.get('x-pix-new')?'none':ids.length>=CAP?'full':'';
  if(why){ws.accept();send(ws,JSON.stringify({e:why}));shut(ws,4004,why);return answer}
  this.ctx.acceptWebSocket(ws);ws.serializeAttachment({id,at:now});
  for(const w of old){send(w,'{"e":"again"}');shut(w,4001,'again')} // the same account came in again: the new one counts
  send(ws,JSON.stringify({me:id,all:ids}));this.tell(JSON.stringify({j:id}),id);return answer}
 webSocketMessage(ws,m){
  if(typeof m!=='string'||m.length>BIG)return shut(ws,1009,'big');
  const now=Date.now(),s=this.speed.get(ws)||{at:now,n:0};if(now-s.at>1000){s.at=now;s.n=0}this.speed.set(ws,s);if(++s.n>FAST)return shut(ws,4008,'fast');
  const id=idOf(ws);this.tell(id+m,id)}
 webSocketClose(ws){this.left(ws)}
 webSocketError(ws){this.left(ws)}
 left(ws){const id=idOf(ws);shut(ws,1000,'');if(!this.open().some(w=>w!==ws&&idOf(w)===id))this.tell(JSON.stringify({l:id}),id)}}

/* the path is the game code. "check" is a room that scripts/check-site.sh uses to see if everything works */
export default{fetch:(req,env)=>env.ROOM.getByName(new URL(req.url).pathname.slice(1)).fetch(req)};
