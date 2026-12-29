/* ===== PLAYING TOGETHER IN CHAPTERS 1, 2 AND 3 =====
   Chapters 4 and 5 have their own code for it. These chapters use this file: the Home screen opens the page as
   chapter-1.html?CODE#play (or #new for the player who starts the game), and PIXTEAM.start joins the room (js/online.js).
   - The world is the same for everybody: it is made from the game code (seeded).
   - Everybody sends where they are, how they look and their health. The others are drawn where they are (draw).
   - What changes the world for everybody goes to the others as a small event: emit(kind, data). The chapter says in on
     what to do with the events of the others. A tree that falls, a hit on a monster, a monster that dies.
   - More players: more monsters and more to collect, everything comes back faster (more), and monsters get more health (tough).
   Not saved: a game for many players starts new every time, like in Chapters 4 and 5. */
const PIXTEAM=(()=>{'use strict';
const c=PIXNET.read(location.search),code=c&&/^#(play|new)$/.test(location.hash)?c:'',make=location.hash==='#new';
let net=null,me=()=>null,on={},eid=0,ev=[],shown=-1,badge=null;const peers=new Map();
const count=()=>net?net.count:1,more=()=>PIXNET.more(count()),tough=()=>PIXNET.tough(count());
/* a number times more(), rounded up or down by chance: 1 wood with 2 players is 2 or 3 wood */
const gain=v=>{const x=v*more(),i=Math.floor(x);return i+(Math.random()<x-i?1:0)};
/* the same random numbers on every screen of the team, for the parts of the world that f makes */
function seeded(f,salt=''){if(!code)return f();let h=7;for(const ch of code+salt)h=(h*31+ch.charCodeAt(0))>>>0;const old=Math.random;Math.random=()=>{h=(h*1664525+1013904223)>>>0;return h/4294967296};try{return f()}finally{Math.random=old}}
/* health of monsters: hp and mh (or the names in k) grow with the team. The health from the chapter is kept in base */
function toughen(list,hp='hp',mh='mh'){const t=tough();for(const m of list||[]){if(!m)continue;if(!m._base)m._base=m[mh];const n=Math.max(1,Math.round(m._base*t));if(n!==m[mh]){m[hp]=Math.max(m[hp]>0?1:0,Math.round(m[hp]*n/m[mh]));m[mh]=n}}}
const emit=(k,d)=>{if(!net)return;ev.push([++eid,k,d]);if(ev.length>30)ev.shift()};
const num=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+v)?+v:0)),lab=(s,n=20)=>typeof s==='string'?s.slice(0,n):'';
function got(c){const ids=new Set();for(const p of c.peers){if(p.me||!p.presence)continue;const q=p.presence;if(q.v!==1)continue;ids.add(p.peer);let o=peers.get(p.peer);
  if(!o){o={id:p.peer,x:num(q.x,-1e4,1e5),y:num(q.y,-1e4,1e5),seen:Array.isArray(q.e)&&q.e.length?num(q.e[q.e.length-1][0],0,1e9):0};peers.set(p.peer,o);note((lab(q.n)||'Somebody')+' joined.')}
  const a0=o.a;o.n=lab(q.n)||'?';o.a=lab(String(q.a),20);o.tx=num(q.x,-1e4,1e5);o.ty=num(q.y,-1e4,1e5);if(a0!==o.a){o.x=o.tx;o.y=o.ty}o.f=q.f?1:0;o.m=q.m?1:0;o.h=num(q.h,0,99);o.mh=num(q.mh,1,99);o.x2=q.x2&&typeof q.x2==='object'?q.x2:{};
  o.lk=q.lk&&typeof q.lk==='object'&&JSON.stringify(q.lk).length<2000?q.lk:null;
  if(Array.isArray(q.e))for(const e of q.e.slice(-30)){if(!Array.isArray(e)||!(num(e[0],0,1e9)>o.seen))continue;o.seen=num(e[0],0,1e9);const f=on[lab(String(e[1]),4)];if(f)try{f(e[2],o)}catch(x){}}}
 for(const[k,o]of peers)if(!ids.has(k)){note((o.n||'Somebody')+' left.');peers.delete(k)}paint()}
/* where the others are: a little closer every frame, so they move smoothly */
let t0=0;const step=t=>{const dt=Math.min(.1,(t-t0)/1000||0);t0=t;for(const o of peers.values()){const k=Math.min(1,dt*12);o.x+=(o.tx-o.x)*k;o.y+=(o.ty-o.y)*k;o.ph=(o.ph||0)+(o.m?dt*8:0)}requestAnimationFrame(step)};
const here=a=>[...peers.values()].filter(o=>o.a===String(a)&&o.a!=='');
/* the name and the health over somebody: g is the canvas, x and y the middle of the top of the head.
   The name is in tiny letters of 3 x 5 pixels, so that it does not cover the game. Letters with marks lose them (Đức: DUC) */
const FONT={A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',M:'57755',N:'57775',O:'25552',P:'65644',Q:'25563',R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247','0':'75557','1':'26227','2':'61247','3':'61216','4':'55711','5':'74616','6':'34757','7':'71222','8':'75757','9':'75716','-':'00700','_':'00007','.':'00002'};
const glyph=c=>[...(FONT[c]||'00000')].map(Number); // 5 rows, each a number of 3 bits: 4 = left, 2 = middle, 1 = right
const plain=n=>String(n).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'D').toUpperCase();
function tag(g,o,x,y){const u=Math.max(1,Math.round(g.p||1)),t=plain(o.n).slice(0,16),w=(t.length*4-1)*u,R=v=>Math.round(v/u)*u;let X=R(x-w/2);const Y=R(y-8*u); // u: canvas pixels in one hard pixel (2 in chapters 2 and 3)
 g.fillStyle='rgba(0,0,0,.55)';g.fillRect(X-u,Y-u,w+2*u,7*u);g.fillStyle='#e8f0ff';
 for(const c of t){if(c!==' '){const rows=glyph(c);rows.forEach((r,j)=>{for(let i=0;i<3;i++)if(r>>(2-i)&1)g.fillRect(X+i*u,Y+j*u,u,u)})}X+=4*u}
 const bx=R(x),by=R(y);g.fillStyle='#000';g.fillRect(bx-9*u,by,18*u,3*u);g.fillStyle='#ff4d63';g.fillRect(bx-8*u,by+u,R(16*u*Math.max(0,Math.min(1,o.h/o.mh))),u)}
/* the number of players, top middle. A tap shows who */
function paint(){if(!net)return;if(!badge){badge=document.createElement('button');badge.type='button';badge.id='pixteam';badge.dataset.raw=1;badge.onclick=e=>{e.stopPropagation();note([PIXLANG.t(PIXSAVE.name+' (you)'),...[...peers.values()].map(o=>o.n)].join(', '),6,true)};for(const k of['pointerdown','touchstart','mousedown'])badge.addEventListener(k,e=>e.stopPropagation());document.body.append(badge)}
 const t='👥 '+count();if(badge.textContent!==t)badge.textContent=t}
let noteT=0;function note(t,s=3,raw){let n=document.getElementById('pixteamnote');if(!n){n=document.createElement('p');n.id='pixteamnote';n.dataset.raw=1;n.setAttribute('role','status');document.body.append(n)}n.textContent=raw?t:PIXLANG.t(t);n.hidden=false;clearTimeout(noteT);noteT=setTimeout(()=>{n.hidden=true},s*1000)}
const stop=(t)=>{if(badge)badge.remove();badge=null;PIXUI.screen('MULTIPLAYER',[PIXUI.el('p',{className:'plast',textContent:t})],PIXUI.home,'HOME')};
/* o.me(): what this player sends ({a: the place, x, y, f: looks left, m: walks, h, mh, lk: the look}). o.on: what to do with events.
   o.ready(mode): the game starts, with the mode from SETTING */
async function start(o){me=o.me;on=o.on||{};
 if(!PIXSAVE.name)return stop('Multiplayer needs an account. Go back to the Home screen and log in.');
 PIXUI.screen('MULTIPLAYER',[PIXUI.el('p',{className:'plast',textContent:'Joining the game... This can take a moment.'})],null);
 try{net=await PIXNET.join(code,make)}catch(e){net=null;return stop(PIXNET.why(e))}
 net.onPeers(got,e=>{net=null;stop(PIXNET.why(e))});PIXUI.close();requestAnimationFrame(step);
 setInterval(()=>{if(!net)return;const q=me();net.presence(q?{v:1,n:PIXSAVE.name,...q,e:ev}:{v:1,n:PIXSAVE.name,a:'',e:ev})},100);paint();
 note(make?'Your game is open. Other players see it in MULTIPLAYER on the Home screen.':'You joined the game of '+(net.name||'your team')+'.',5);
 o.ready(PIXUI.mode())}
return{code,start,seeded,emit,here,tag,toughen,gain,get on(){return!!net},get count(){return count()},more,tough}})();
