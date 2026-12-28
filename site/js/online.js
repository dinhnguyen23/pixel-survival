/* ===== PLAYING ONLINE WITH FRIENDS =====
   PIXNET.join(code) goes into the room of a game code on the game server (rooms/worker.js). Everybody in the room has a "presence":
   one object with where they are, what they hit and what they say. Only what changed in it is sent.
   The players never connect to each other, so nobody can see the internet address of somebody else.
   window.PIXONLINE is set in js/server.js when the website goes live with a game server. */
const PIXNET=(()=>{'use strict';
const CAP=8,ABC='abcdefghjkmnpqrstuvwxyz23456789',CODE=/^[45][a-z2-9]{6}$/; // the first number of a code is the chapter
const code=n=>n+Array.from(crypto.getRandomValues(new Uint32Array(6)),v=>ABC[v%ABC.length]).join('');
/* what a player typed or pasted: a code, or a whole invite link */
const read=t=>{const s=String(t||'').toLowerCase(),m=/#play-(\w+)/.exec(s),c=(m?m[1]:s).replace(/[^a-z0-9]/g,'');return CODE.test(c)?c:''};
const show=c=>(c[0]+'-'+c.slice(1)).toUpperCase(),link=c=>new URL('./',location.href).href.split(/[?#]/)[0]+'#play-'+c;
const WHY={none:'There is no game with this code now. Ask your friend to start one and send you the new code.',full:'That game is full ('+CAP+' players).',out:'Log out and log in again, then you can play online.',slow:'Too many tries. Wait 15 minutes and try again.',again:'You joined this game on another screen, so it stopped here.'};
const why=e=>WHY[e&&e.code]||'No connection to the game server. Check your internet and try again.';
/* only what changed. The attack list of a boss (b.e) only when it is new */
const diff=(was,o)=>{const d={};let any=false;for(const k in o){const s=JSON.stringify(o[k]);if(was[k]===s)continue;any=true;was[k]=s;d[k]=o[k];if(k==='b'&&o.b){const e=JSON.stringify(o.b.e);if(was.be===e){d.b={...o.b};delete d.b.e}else was.be=e}}
 for(const k in was)if(k!=='be'&&!(k in o)){any=true;d[k]=null;delete was[k]}return any?d:null};
const patch=(o,d)=>{const n={...o};for(const k of Object.keys(d).slice(0,40)){if(k==='__proto__')continue;if(d[k]===null)delete n[k];else if(k==='b'&&!d.b.e&&o.b&&o.b.e)n.b={...d.b,e:o.b.e};else n[k]=d[k]}return n};
const wait=ms=>new Promise(f=>setTimeout(f,ms)),seen=()=>new Promise(f=>{if(!document.hidden)return f();document.addEventListener('visibilitychange',f,{once:true})});
async function join(code,make){let me='',ws=null,mine={},sent={},at=0,said=0,left=false,quiet=false,asked=0;const all=new Map(),hear=new Set(),lost=new Set();
 const fire=()=>{if(quiet)return;quiet=true;setTimeout(()=>{quiet=false;if(left)return;const t=Date.now(),c={peers:[{peer:me,me:true}]};for(const[id,p]of all)if(p.o&&t-p.t<12000)c.peers.push({peer:id,presence:p.o});for(const f of hear)f(c)},0)};
 const say=o=>{if(ws&&ws.readyState===1&&ws.bufferedAmount<2e5){ws.send(JSON.stringify(o));said=Date.now();return true}};
 // while the page is in the background the game stands still, so this player is in no room and leads no fight
 const now=()=>document.hidden?{...mine,r:'',b:null}:mine,whole=()=>{sent={};const o=now();diff(sent,o);say({f:o})};
 const end=e=>{if(left)return;leave();for(const f of lost)f(e)};
 function hello(m){if(typeof m!=='object'||!m)return;if(m.e)return end({code:m.e});if(m.me){me=m.me;for(const id of all.keys())if(!m.all.includes(id))all.delete(id);whole()}else if(m.j)whole();else if(m.l)all.delete(m.l);fire()}
 function got(t){at=Date.now();if(t==='pong')return;try{if(t[0]==='{')return hello(JSON.parse(t));const id=t.slice(0,8),m=JSON.parse(t.slice(8)),p=all.get(id)||{o:null};p.t=at;
  if(m.f&&typeof m.f==='object')p.o=patch({},m.f);else if(m.p&&typeof m.p==='object'&&p.o)p.o=patch(p.o,m.p);if(all.has(id)||all.size<CAP)all.set(id,p);fire()}catch(e){}}
 const connect=make=>new Promise((ok,no)=>{const s=new WebSocket(new URL((window.PIXSERVER||'/api/')+'play?code='+code+(make?'&new=1':''),location.href).href.replace(/^http/,'ws'),['pix',PIXSAVE.token||'none']);let open=false,bad='';
  const clock=setTimeout(()=>{bad='net';s.close();no({code:'net'})},12000);
  s.onmessage=e=>{if(typeof e.data!=='string')return;if(open){if(ws===s)got(e.data);return}let m;try{m=JSON.parse(e.data)}catch(x){return}
   if(m.me&&!bad){open=true;clearTimeout(clock);if(left)return s.close();ws=s;got(e.data);ok()}else if(m.e){bad=m.e;clearTimeout(clock);no({code:m.e})}};
  s.onclose=e=>{clearTimeout(clock);if(!open)return no({code:bad||'net'});if(ws!==s)return;ws=null;if(e.code===4001)end({code:'again'});else back()}});
 /* the connection broke (a phone changed from Wi-Fi to mobile data, or slept): come back as the same player */
 async function back(){for(let i=0;i<9&&!left;i++){await seen();await wait(Math.min(3000,300+i*500));if(left)return;try{return await connect(true)}catch(e){if(['full','out','slow'].includes(e.code))return end(e)}}end({code:'net'})}
 const tick=()=>{const t=Date.now();if(!ws)return;if(t-at>14000&&t-asked<7000){const s=ws;ws=null;s.close();return back()} // asked, but no answer
  if(t-asked>5000&&ws.readyState===1){asked=t;ws.send('ping')}
  if(ws.bufferedAmount<2e5){const d=diff(sent,now());if(d||t-said>3000)say({p:d||{}})}fire()};
 const clock=setInterval(tick,100),hide=()=>{if(document.hidden)tick()};
 function leave(){if(left)return;left=true;clearInterval(clock);document.removeEventListener('visibilitychange',hide);removeEventListener('pagehide',leave);const s=ws;ws=null;if(s)s.close(1000)}
 try{await connect(make)}catch(e){leave();throw e}
 document.addEventListener('visibilitychange',hide);addEventListener('pagehide',leave);
 return{code,leave,presence(o){mine=o},onPeers(f,gone){hear.add(f);if(gone)lost.add(gone);fire()}}}
return{CAP,on:!!window.PIXONLINE,code,read,show,link,why,join}})();
