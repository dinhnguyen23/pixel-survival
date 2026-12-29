/* ===== PIXEL SURVIVAL GAME SERVER =====
   One Room for each game. A room passes on what a player sends to the other players in it.
   So the players never connect to each other and can't see each other's internet address.
   Only the website can reach this Worker (site/_worker.js, /api/play and /api/games), and it checks the log in first.

   A room keeps a few things, so that the game goes on when the player who started it leaves, and when the whole team
   goes to the next chapter (everybody opens a new page for a moment): its name, the chapter, and who may come in.
   A new player asks first, unless a player of the same clan is in the game (x-pix-clan, from the website). The player who is in the game the longest (the "lead") gets the question and can say no.
   Nobody answers in AUTO seconds: the player comes in. Nobody there to ask: the player comes in.

   To a player:   {"me":id,"all":[ids],"ch":chapter,"name":name} first, or {"w":lead name} while the lead decides,
                  then {"j":id,"n":name} joined, {"l":id} left, {"c":chapter} the team goes on to this chapter,
                  {"q":id,"n":name} somebody asks to come in (only to the lead), {"e":why} refused,
                  {"pv":0|1} PVP off or on (also in the first message, with "host": the id of the host), {"h":id} a new host,
                  and the text of another player with the 8 letters of their id before it.
   From a player: "!y" or "!n" and an id: yes or no to a player who asks. "!c" and a chapter: the team goes on.
                  "!p0" or "!p1": PVP off or on, only from the host. "!s": the waiting room is over, the game starts ({"s":1} to everybody). Only a game made with x-pix-wait has a waiting room.
                  Any other text goes to all others. "ping" is answered with "pong" while the room sleeps, which costs nothing.

   The Lobby is one more Durable Object with the list of games that are going on now (GET /_list). */
import {DurableObject} from 'cloudflare:workers';
const CAP=99,BIG=32000,FAST=60,GONE=90e3,AUTO=20e3,GRACE=180e3,BEAT=60e3; // players, letters in a message, messages in a second, silent = not there, yes by itself, an empty room waits, the list hears from a room
const ATT=ws=>ws.deserializeAttachment()||{},idOf=ws=>ATT(ws).id,send=(ws,t)=>{try{ws.send(t)}catch(e){}},shut=(ws,code,why)=>{try{ws.close(code,why)}catch(e){}};
const clean=s=>{try{s=decodeURIComponent(s||'')}catch(e){s=''}return s.replace(/[\u0000-\u001f]/g,'').slice(0,20)||'?'};

export class Room extends DurableObject{
 constructor(ctx,env){super(ctx,env);this.speed=new WeakMap();this.told=0;ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'));
  ctx.blockConcurrencyWhile(async()=>{this.s=await ctx.storage.get('s')||null})}
 open(){return this.ctx.getWebSockets().filter(ws=>ws.readyState===WebSocket.OPEN)}
 members(){return this.open().filter(ws=>!ATT(ws).w)}
 waiting(){return this.open().filter(ws=>ATT(ws).w)}
 tell(text,not){for(const ws of this.members())if(idOf(ws)!==not)send(ws,text)}
 save(){return this.ctx.storage.put('s',this.s)}
 /* the lead: the player who first came in, of the ones who are here now */
 /* the host: the player who made the game while they are here, else the lead. Only the host turns PVP on and off */
 host(){const by=this.s&&this.members().find(ws=>idOf(ws)===this.s.by);return by||this.lead()}
 lead(){let best=null,t=Infinity;for(const ws of this.members()){const a=ATT(ws),at=this.s&&this.s.ok[a.id]||a.at;if(at<t){t=at;best=ws}}return best}
 name(){const m=this.members(),by=this.s&&m.find(ws=>idOf(ws)===this.s.by);if(by||!m.length)return this.s?this.s.name:'';const l=this.lead();return l?ATT(l).n:this.s.name}
 count(){return new Set(this.members().map(idOf)).size}
 /* the list of games: only when something changed, and once a minute so that it knows the game still goes on */
 list(now){if(!this.s||!this.s.code)return;const p=this.count(),info={n:this.name(),ch:this.s.ch,p,w:this.s.go===false?1:0,k:[...new Set(this.members().map(ws=>ATT(ws).k).filter(Boolean))].slice(0,30),at:Date.now()},key=JSON.stringify([info.n,info.ch,p,info.w,info.k]);
  if(!now&&key===this.last&&Date.now()-this.told<BEAT)return;if(!now&&key!==this.last&&Date.now()-this.told<2000)return;this.last=key;this.told=Date.now();
  this.ctx.waitUntil(this.env.LOBBY.getByName('all').put(this.s.code,info).catch(()=>{}))}
 async later(){const t=Date.now(),w=this.waiting().map(ws=>ATT(ws).at+AUTO),m=this.members().length,next=Math.min(...w,m?t+BEAT:this.s?(this.s.empty||t)+GRACE+1000:Infinity);if(next<Infinity)await this.ctx.storage.setAlarm(Math.max(t+1000,next))}
 async fetch(req){
  if(req.headers.get('upgrade')!=='websocket')return new Response('ok');
  const h=k=>req.headers.get(k)||'',id=h('x-pix-id'),n=clean(h('x-pix-name')),cl=/^[0-9a-f]{10}$/.test(h('x-pix-clan'))?h('x-pix-clan'):'',ch=+h('x-pix-ch')||1,make=!!h('x-pix-new'),[mine,ws]=Object.values(new WebSocketPair()),answer=new Response(null,{status:101,webSocket:mine,headers:{'sec-websocket-protocol':'pix'}}),now=Date.now();
  for(const w of this.open()){const t=this.ctx.getWebSocketAutoResponseTimestamp(w),at=Math.max(t?+t:0,ATT(w).at||0);if(now-at>GONE)shut(w,4000,'silent')}
  const no=why=>{ws.accept();send(ws,JSON.stringify({e:why}));shut(ws,4004,why);return answer};
  const m=this.members(),ids=[...new Set(m.map(idOf))].filter(i=>i!==id),over=this.s&&!m.length&&this.s.empty&&now-this.s.empty>GRACE;
  if(!this.s||over){if(!make)return no('none');this.s={code:h('x-pix-room'),name:n,by:id,ch,ok:{},made:now,empty:0,go:!h('x-pix-wait')}} // x-pix-wait: a waiting room first, the game starts with "!s"
  if(ids.length>=CAP)return no('full');
  if(this.s.no&&this.s.no[id]>now)return no('no'); // the lead said no: not again for a while
  if(!this.s.ok[id]&&ids.length&&!(cl&&m.some(w=>ATT(w).k===cl))){ // ask the lead. Somebody of the same clan is here: no question
   this.ctx.acceptWebSocket(ws);ws.serializeAttachment({id,at:now,n,w:1,k:cl});const l=this.lead();send(ws,JSON.stringify({w:l?ATT(l).n:this.name()}));if(l)send(l,JSON.stringify({q:id,n}));await this.later();return answer}
  this.ctx.acceptWebSocket(ws);ws.serializeAttachment({id,at:now,n,k:cl});await this.come(ws);return answer}
 /* a player is in: tell everybody */
 async come(ws){const a=ATT(ws),id=a.id;if(a.w){delete a.w;ws.serializeAttachment(a)}
  for(const w of this.open())if(w!==ws&&idOf(w)===id){send(w,'{"e":"again"}');shut(w,4001,'again')} // the same account came in again: the new one counts
  if(!this.s.ok[id])this.s.ok[id]=Date.now();this.s.empty=0;await this.save();
  const ids=[...new Set(this.members().map(idOf))].filter(i=>i!==id);
  send(ws,JSON.stringify({me:id,all:ids,ch:this.s.ch,name:this.name(),go:this.s.go===false?0:1,pv:this.s.pv?1:0,host:(()=>{const h=this.host();return h?idOf(h):id})(),who:this.members().filter(w=>idOf(w)!==id).map(w=>[idOf(w),ATT(w).n]).slice(0,CAP)}));this.tell(JSON.stringify({j:id,n:a.n}),id);if(id===this.s.by)this.tell(JSON.stringify({h:id}),id);this.list(true);await this.later()}
 async webSocketMessage(ws,m){
  if(typeof m!=='string'||m.length>BIG)return shut(ws,1009,'big');
  const now=Date.now(),s=this.speed.get(ws)||{at:now,n:0};if(now-s.at>1000){s.at=now;s.n=0}this.speed.set(ws,s);if(++s.n>FAST)return shut(ws,4008,'fast');
  const a=ATT(ws);if(a.w)return; // still waiting for a yes
  if(m[0]==='!'){const k=m[1],v=m.slice(2,12);
   if(k==='y'||k==='n'){const w=this.waiting().find(w=>idOf(w)===v);if(!w)return;if(k==='y')return this.come(w);(this.s.no=this.s.no||{})[v]=now+10*60e3;await this.save();send(w,'{"e":"no"}');return shut(w,4004,'no')}
   if(k==='s'&&this.s.go===false&&(a.id===this.s.by||this.lead()===ws)){this.s.go=true;await this.save();this.tell('{"s":1}');this.list(true);return}
   if(k==='p'&&(v==='0'||v==='1')&&this.host()===ws){this.s.pv=v==='1';await this.save();this.tell(JSON.stringify({pv:+v}));return}
   if(k==='c'&&/^[1-5]$/.test(v)&&+v!==this.s.ch){this.s.ch=+v;await this.save();this.tell(JSON.stringify({c:+v}));this.list(true)}return}
  this.tell(a.id+m,a.id);this.list()}
 async webSocketClose(ws){await this.left(ws)}
 async webSocketError(ws){await this.left(ws)}
 async left(ws){const a=ATT(ws),id=a.id,was=this.lead();shut(ws,1000,'');if(a.w||!this.s)return this.later();
  if(!this.members().some(w=>w!==ws&&idOf(w)===id))this.tell(JSON.stringify({l:id}),id);
  if(!this.members().length){this.s.empty=Date.now();await this.save()}
  const h=this.host();if(h&&!this.members().some(w=>idOf(w)===id))this.tell(JSON.stringify({h:idOf(h)})); // the host may have changed: tell who it is now
  const l=this.lead();if(l&&l!==was)for(const w of this.waiting())send(l,JSON.stringify({q:idOf(w),n:ATT(w).n})); // a new lead gets the questions
  this.list(true);await this.later()}
 async alarm(){const t=Date.now();if(!this.s)return;
  for(const w of this.waiting())if(t-ATT(w).at>=AUTO||!this.members().length)await this.come(w); // nobody said no
  if(!this.members().length&&this.s.empty&&t-this.s.empty>GRACE){const c=this.s.code;this.s=null;await this.ctx.storage.deleteAll();if(c)await this.env.LOBBY.getByName('all').del(c).catch(()=>{});return}
  this.list(true);await this.later()}}

/* the games that are going on now, for the list on the Home screen */
const OLD=3*BEAT;
export class Lobby extends DurableObject{
 constructor(ctx,env){super(ctx,env);ctx.blockConcurrencyWhile(async()=>{this.all=new Map(await ctx.storage.list())})}
 async put(code,info){if(!/^[a-z2-9]{6}$/.test(code))return;this.all.set(code,info);await this.ctx.storage.put(code,info)}
 async del(code){this.all.delete(code);await this.ctx.storage.delete(code)}
 async list(){const t=Date.now(),gone=[],out=[];for(const[c,i]of this.all){if(t-i.at>OLD)gone.push(c);else if(i.p>0)out.push({code:i.ch+c,name:i.n,ch:i.ch,p:i.p,w:i.w?1:0,k:i.k||[]})}
  for(const c of gone)this.all.delete(c);if(gone.length)await this.ctx.storage.delete(gone);out.sort((a,b)=>b.p-a.p||a.name.localeCompare(b.name));return out.slice(0,200)}}

/* the path is the room: the 6 letters of a game code, without the chapter in front. "check" is a room that scripts/check-site.sh uses to see if everything works */
export default{async fetch(req,env){const p=new URL(req.url).pathname.slice(1);
 if(p==='_list')return Response.json(await env.LOBBY.getByName('all').list());
 return env.ROOM.getByName(p).fetch(req)}};
