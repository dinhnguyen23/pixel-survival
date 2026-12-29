/* ===== PLAYING TOGETHER (MULTIPLAYER) =====
   PIXNET.join(code) goes into the room of a game on the game server (rooms/worker.js). Everybody in the room has a "presence":
   one object with where they are, what they hit and what they say. Only what changed in it is sent.
   The players never connect to each other, so nobody can see the internet address of somebody else.
   A game code is the chapter and 6 letters (4abcdef). The 6 letters are the room: it stays when the team goes on to the next chapter.
   Players don't type codes: MULTIPLAYER on the Home screen lists the games that go on now (PIXNET.games), and a new player asks to come in.
   The lead of the room (the player who is in it the longest) sees the question here, with yes already picked.
   window.PIXONLINE is set in js/server.js when the website goes live with a game server. */
const PIXNET=(()=>{'use strict';
const CAP=99,ABC='abcdefghjkmnpqrstuvwxyz23456789',CODE=/^[1-5][a-z2-9]{6}$/,YES=10; // players, the letters of a code, seconds until a question is yes by itself
const code=n=>n+Array.from(crypto.getRandomValues(new Uint32Array(6)),v=>ABC[v%ABC.length]).join('');
/* a code from an address or an old invite link */
const read=t=>{const s=String(t||'').toLowerCase(),m=/#play-(\w+)/.exec(s),c=(m?m[1]:s).replace(/[^a-z0-9]/g,'');return CODE.test(c)?c:''};
const show=c=>(c[0]+'-'+c.slice(1)).toUpperCase(),link=c=>new URL('./',location.href).href.split(/[?#]/)[0]+'#play-'+c;
const WHY={cancel:'You did not join.',none:'This game is over. Pick another game in the list, or start a new one.',full:'That game is full ('+CAP+' players).',out:'Log out and log in again, then you can play together.',slow:'Too many tries. Wait 15 minutes and try again.',again:'You joined this game on another screen, so it stopped here.',no:'The players of that game said no this time. Pick another game, or start your own.'};
const why=e=>WHY[e&&e.code]||'No connection to the game server. Check your internet and try again.';
/* more players: more monsters and more to collect, and everything comes back faster. 2 players: x2.5. Monsters and bosses get more health, but less than the number of players: 2 players: x1.75 */
const more=n=>n>1?1.25*n:1,tough=n=>n>1?1+.75*(n-1):1;
/* the games that go on now: [{code, name, ch, p}] */
const games=async()=>(await PIXSAVE.api('games',{})).list.filter(g=>CODE.test(g.code));
/* only what changed. The attack list of a boss (b.e) only when it is new */
const diff=(was,o)=>{const d={};let any=false;for(const k in o){const s=JSON.stringify(o[k]);if(was[k]===s)continue;any=true;was[k]=s;d[k]=o[k];if(k==='b'&&o.b){const e=JSON.stringify(o.b.e);if(was.be===e){d.b={...o.b};delete d.b.e}else was.be=e}}
 for(const k in was)if(k!=='be'&&!(k in o)){any=true;d[k]=null;delete was[k]}return any?d:null};
const patch=(o,d)=>{const n={...o};for(const k of Object.keys(d).slice(0,40)){if(k==='__proto__')continue;if(d[k]===null)delete n[k];else if(k==='b'&&!d.b.e&&o.b&&o.b.e)n.b={...d.b,e:o.b.e};else n[k]=d[k]}return n};
const wait=ms=>new Promise(f=>setTimeout(f,ms)),seen=()=>new Promise(f=>{if(!document.hidden)return f();document.addEventListener('visibilitychange',f,{once:true})});

/* ---------- small boxes on top of the game: who asks to come in, waiting for a yes, the team goes on ---------- */
const box=(...k)=>{const d=document.createElement('div');d.className='pixnet';d.setAttribute('role','alertdialog');d.append(...k);(document.getElementById('pixnets')||(()=>{const s=document.createElement('div');s.id='pixnets';document.body.append(s);return s})()).append(d);return d};
const txt=t=>{const p=document.createElement('p');p.textContent=t;return p};
const btn=(t,f,go)=>{const b=document.createElement('button');b.type='button';b.className='pb'+(go?' go':'');b.textContent=t;b.onclick=e=>{e.stopPropagation();f()};for(const k of['pointerdown','touchstart','mousedown','keydown'])b.addEventListener(k,e=>e.stopPropagation());return b};
/* somebody asks: yes in YES seconds, unless the lead says no */
function ask(id,n,answer){let s=YES,done=false;const yes=btn('',()=>end(true),true),d=box(txt(n+' wants to play with you.'),yes,btn('NO',()=>end(false)));
 const paint=()=>{yes.textContent='LET IN ('+s+')'};paint();const clock=setInterval(()=>{if(--s<=0)end(true);else paint()},1000);
 function end(y){if(done)return;done=true;clearInterval(clock);d.remove();answer(id,y)}return{gone(){if(!done){done=true;clearInterval(clock);d.remove()}}}}

/* the page of a chapter, for a code. In the frame of the Home screen the Home screen opens it, so that HOME still works */
function go(c){if(parent!==self)parent.postMessage('pix-room-'+c,'*');else{const p=PIXUI.CHAPTERS.find(x=>x.n===+c[0]).page;location.href=p+(window.PIXSERVER?'':'.html')+'?'+c+'#play'}}
let live=null; // the game this page is in now
try{Object.defineProperty(window,'PIXINTEAM',{get:()=>!!live})}catch(e){} // the Home screen asks its frame: in a game with others? Then no invites pop up

/* o: wait = make a waiting room first, lobby = this page is the waiting room, auto(name) = let this player in without a question,
   started() = the waiting room is over, move(ch) = the team goes on to chapter ch */
async function join(code,make,o={}){let me='',ws=null,mine={},sent={},at=0,said=0,left=false,quiet=false,asked=0,n=0,moving=false,room={name:'',ch:+code[0],go:1},waitBox=null;const people=new Map(),pvs=new Set();const all=new Map(),hear=new Set(),lost=new Set(),ids=new Set(),asks=new Map();
 const fire=()=>{if(quiet)return;quiet=true;setTimeout(()=>{quiet=false;if(left)return;const t=Date.now(),c={peers:[{peer:me,me:true}]};for(const[id,p]of all)if(p.o&&t-p.t<12000)c.peers.push({peer:id,presence:p.o});for(const f of hear)f(c)},0)};
 const say=o=>{if(ws&&ws.readyState===1&&ws.bufferedAmount<2e5){ws.send(JSON.stringify(o));said=Date.now();return true}};
 // while the page is in the background the game stands still, so this player is in no room and leads no fight
 const now=()=>document.hidden?{...mine,r:'',b:null}:mine,whole=()=>{sent={};const o=now();diff(sent,o);say({f:o})};
 const end=e=>{if(left)return;leave();for(const f of lost)f(e)};
 /* the team goes on to chapter ch: everybody opens it, a few seconds later */
 const move=(ch,sec=6)=>{if(moving||ch===+code[0])return;moving=true;const c=ch+code.slice(1);box(txt('The team goes on to Chapter '+ch+'!'));if(o.move)o.move(ch);setTimeout(()=>{leave();go(c)},sec*1000)};
 function hello(m){if(typeof m!=='object'||!m)return;if(m.e)return end({code:m.e});
  if(m.me){me=m.me;ids.clear();for(const i of m.all)ids.add(i);for(const id of all.keys())if(!m.all.includes(id))all.delete(id);room={name:String(m.name||''),ch:+m.ch||room.ch,go:m.go===0?0:1,pv:m.pv?1:0,host:String(m.host||m.me)};people.clear();if(Array.isArray(m.who))for(const w of m.who)if(Array.isArray(w))people.set(String(w[0]),String(w[1]||'?').slice(0,20));whole();if(room.go&&room.ch!==+code[0]&&!o.lobby)move(room.ch,0)}
  else if(m.j){ids.add(m.j);people.set(String(m.j),String(m.n||'?').slice(0,20));whole()}else if(m.l){ids.delete(m.l);all.delete(m.l);people.delete(String(m.l))}
  else if(m.s){room.go=1;if(o.started)o.started()}
  else if('pv' in m){room.pv=m.pv?1:0;for(const f of pvs)f(!!room.pv)}else if(m.h){room.host=String(m.h);for(const f of pvs)f(!!room.pv)}
  else if(m.q){if(asks.has(m.q))return;if(o.auto&&o.auto(String(m.n||''))){if(ws&&ws.readyState===1)ws.send('!y'+m.q);return} // an invited friend comes in without a question
   asks.set(m.q,ask(m.q,String(m.n||'?').slice(0,20),(id,y)=>{asks.delete(id);if(ws&&ws.readyState===1)ws.send('!'+(y?'y':'n')+id)}))}
  else if(m.c)move(+m.c);fire()}
 function got(t){at=Date.now();if(t==='pong')return;try{if(t[0]==='{')return hello(JSON.parse(t));const id=t.slice(0,8),m=JSON.parse(t.slice(8)),p=all.get(id)||{o:null};p.t=at;
  if(m.f&&typeof m.f==='object')p.o=patch({},m.f);else if(m.p&&typeof m.p==='object'&&p.o)p.o=patch(p.o,m.p);if(all.has(id)||all.size<CAP)all.set(id,p);ids.add(id);fire()}catch(e){}}
 const connect=make=>new Promise((ok,no)=>{const s=new WebSocket(new URL((window.PIXSERVER||'/api/')+'play?code='+code+(make?'&new=1':'')+(make&&o.wait?'&wait=1':''),location.href).href.replace(/^http/,'ws'),['pix',PIXSAVE.token||'none']);let open=false,bad='';
  let clock=setTimeout(()=>{bad='net';s.close();no({code:'net'})},12000);
  s.onmessage=e=>{if(typeof e.data!=='string')return;if(open){if(ws===s)got(e.data);return}let m;try{m=JSON.parse(e.data)}catch(x){return}
   if(m.w!==undefined&&!bad){clearTimeout(clock);clock=setTimeout(()=>{bad='net';s.close();no({code:'net'})},45000); // the lead decides: wait longer
    if(!waitBox&&!left)waitBox=box(txt('Asking '+String(m.w).slice(0,20)+' to let you in...'),btn('CANCEL',()=>{bad='net';s.close();no({code:'cancel'})}));return}
   if(m.me&&!bad){open=true;clearTimeout(clock);if(waitBox){waitBox.remove();waitBox=null}if(left)return s.close();ws=s;got(e.data);ok()}else if(m.e){bad=m.e;clearTimeout(clock);no({code:m.e})}};
  s.onclose=e=>{clearTimeout(clock);if(waitBox){waitBox.remove();waitBox=null}if(!open)return no({code:bad||'net'});if(ws!==s)return;ws=null;if(e.code===4001)end({code:'again'});else back()}});
 /* the connection broke (a phone changed from Wi-Fi to mobile data, or slept): come back as the same player */
 async function back(){for(let i=0;i<9&&!left;i++){await seen();await wait(Math.min(3000,300+i*500));if(left)return;try{return await connect(true)}catch(e){if(['full','out','slow','no','none'].includes(e.code))return end(e)}}end({code:'net'})}
 /* many players: each one sends a little less often, so that the room is not too busy */
 const tick=()=>{const t=Date.now();if(!ws)return;if(t-at>14000&&t-asked<7000){const s=ws;ws=null;s.close();return back()} // asked, but no answer
  if(t-asked>5000&&ws.readyState===1){asked=t;ws.send('ping')}
  const k=Math.max(1,Math.ceil((ids.size+1)/10));if(++n%k===0&&ws.bufferedAmount<2e5){const d=diff(sent,now());if(d||t-said>3000)say({p:d||{}})}fire()};
 const clock=setInterval(tick,100),hide=()=>{if(document.hidden)tick()};
 function leave(){if(left)return;left=true;clearInterval(clock);for(const a of asks.values())a.gone();asks.clear();document.removeEventListener('visibilitychange',hide);removeEventListener('pagehide',leave);const s=ws;ws=null;if(s)s.close(1000);if(live===r)live=null}
 const r={code,leave,presence(o){mine=o},onPeers(f,gone){hear.add(f);if(gone)lost.add(gone);fire()},
  get count(){return ids.size+1},get name(){return room.name},get started(){return!!room.go},get people(){return[...people.values()]},
  /* PVP for the whole game: only the host (who made it, or the lead) turns it on and off. onPvp(f): f(on) when it changes or the host changes */
  get pvp(){return!!room.pv},get host(){return!!me&&room.host===me},setPvp(on){if(r.host&&ws&&ws.readyState===1)ws.send('!p'+(on?1:0))},onPvp(f){pvs.add(f)},
  /* the waiting room is over: the game starts for everybody (only the lead or the one who made it can) */
  start(){if(ws&&ws.readyState===1)ws.send('!s')},
  /* this player finished the chapter: the whole team goes on to chapter ch */
  next(ch,sec=6){if(ch<1||ch>5||left)return;if(ws&&ws.readyState===1)ws.send('!c'+ch);move(ch,sec)}};
 try{await connect(make)}catch(e){leave();throw e}
 if(make&&r.host&&typeof PIXUI!=='undefined'&&PIXUI.look().SET.pvp===true)r.setPvp(true); // a new game: PVP as the host likes it, off unless they turned it on
 document.addEventListener('visibilitychange',hide);addEventListener('pagehide',leave);live=r;
 return r}
return{CAP,on:!!window.PIXONLINE,code,read,show,link,why,join,games,more,tough,get live(){return live}}})();
