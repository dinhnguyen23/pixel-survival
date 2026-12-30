/* ===== PLAYER ACCOUNTS =====
   One account for the menu and all chapters: a username, a password and the save of every chapter.
   It is one text in this browser (localStorage). On a website with an account server (js/server.js) it also syncs
   with the server, so the same username and password work on every device. Without one it stays on this device.
   A new name makes a new account, a known name logs in. The password itself is never saved, only a scrambled check of it.
   Chapter 4 had its own accounts before: those are found by name and joined to this one. */
const PIXSAVE=(()=>{
const SRV=window.PIXSERVER||'',SLOTS=['look','ch1','ch23','ch4','ch5'],PARTS={ch1:'Chapter 1',ch23:'Chapter 2 + 3',ch4:'Chapter 4',ch5:'Chapter 5'};
const HEAD='PIXEL SURVIVAL SAVE FILE',LINE='--- game data, please do not change the lines below ---',PRE='pixfile player ';
let game=null,me=null,box=null,btn=null,busy=false,last='',lastAt=0,msg='',bad=false,ask=null,spot=null;
const LS={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const el=(t,p={},...k)=>{const e=document.createElement(t);Object.assign(e,p);e.append(...k);return e};
const mix=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(b>>>0).toString(36)+(a>>>0).toString(36)};
const hash=(salt,p)=>{let h=salt+p;for(let i=0;i<3000;i++)h=mix(salt+h+p);return h};
const H4=s=>{let h=7;for(const c of String(s))h=(h*33+c.charCodeAt(0))%4294967291;return h.toString(36)}; // the same as H in school.js (Chapters 4 and 5)
const clean=n=>String(n||'').normalize('NFC').replace(/[\\/:*?"<>|\x00-\x1f]/g,'').replace(/\s+/g,' ').trim().slice(0,20);
const fileOf=n=>'player '+n.toLowerCase()+'.txt';
const time=(d=new Date())=>{const z=n=>String(n).padStart(2,'0');return`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`};
const toText=d=>[HEAD,'name: '+d.name,'pass: '+d.pass,'playing: '+(d.playing||'new player'),'saved: '+d.saved,LINE,...SLOTS.filter(k=>d[k]).map(k=>k+': '+d[k])].join('\r\n')+'\r\n';
function toData(t){t=String(t).replace(/^\ufeff/,'');if(!t.startsWith(HEAD))return null;const d={};for(const l of t.split(/\r?\n/)){const m=/^(name|pass|playing|saved|look|ch1|ch23|ch4|ch5): (.*)$/.exec(l);if(m)d[m[1]]=m[2]}return d.name?d:null}
const read=n=>n?toData(LS.get('pixfile '+fileOf(n))||''):null;
const write=d=>localStorage.setItem('pixfile '+fileOf(d.name),toText(d));
const players=()=>{const a=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(PRE)){const d=toData(localStorage.getItem(k));if(d)a.push(d)}}}catch(e){}return a};
/* 'pixgone': the last deleted account (n: name, at: when) and the keys of their Chapter 4 accounts (k), because those also have copies elsewhere in this browser */
const gone=()=>{let g=null;try{g=JSON.parse(LS.get('pixgone')||'null')}catch(e){}return g&&Array.isArray(g.k)?g:{k:[],n:'',at:0}},isGone=key=>gone().k.includes(key);
/* passwords */
const mkPass=p=>{const s=mix(Math.random()+'|'+Date.now());return s+'.'+hash(s,p)};
const okPass=(pass,p)=>{const q=String(pass||'').split('.');return q[0]==='c4'?q.length===3&&H4(q[1]+p)===q[2]:q.length===2&&hash(q[0],p)===q[1]}; // c4: a password that came from an old Chapter 4 account
/* the old Chapter 4 accounts */
const db4=()=>{try{const d=JSON.parse(LS.get('ps4_db')||'null'),l=d&&d.accs||{};for(const u in l)if(isGone(l[u].key))delete l[u];return l}catch(e){return{}}};
const code4=a=>{const b=btoa(encodeURIComponent(JSON.stringify(a)));return JSON.stringify({slot:0,acc:'PSA-'+b+'-'+H4(b)})};
const read4=t=>{const p=String(t).replace(/\s/g,'').split('-');if(p.length!==3||p[0]!=='PSA'||H4(p[1])!==p[2])return null;try{const a=JSON.parse(decodeURIComponent(atob(p[1])));return a&&typeof a.u==='string'&&typeof a.key==='string'?a:null}catch(e){return null}};
const acc4=d=>{try{return read4(JSON.parse(d.ch4).acc)}catch(e){return null}};
const owner=a=>players().find(d=>d.ch4&&(acc4(d)||{}).key===a.key)||null;
const ok4=(a,p)=>a.px?okPass(a.px,p):H4(a.salt+p)===a.h;
const find4=n=>{const u=n.trim().toLowerCase();const all=db4();return Object.hasOwn(all,u)?all[u]:null};
const from4=(a,name,pass)=>({name,pass,playing:'Chapter 4: menu, '+(a.coins|0)+' coins',saved:time(),ch4:code4(a)});
/* only this chapter's own line changes, the other chapters keep theirs. Chapter 5 also changes the line of Chapter 4 (more: coins, friends and looks are the same account) */
let held=false; // hold(): save nothing more from this page (it is about to load again)
async function store(now){if(!me||!game||busy||loading||leaving||held)return;let g=null;try{g=game.get()}catch(e){}if(!g){const m=now&&SRV&&meta(me.name);if(m&&Object.keys(m.d).length)sync();return}const more=g.more||{},key=g.data+'|'+(g.look||'')+Object.keys(more).map(k=>core(k,more[k])).join('|');if(key===last){const m=now&&SRV&&meta(me.name);if(m&&Object.keys(m.d).length)sync();return} // saved here already, but maybe not sent yet
 if(!now&&Date.now()-lastAt<15000)return;busy=true;
 try{const d=read(me.name)||me;if(g.look)g.look=carry(d.look,g.look);mark(d,g);d[game.id]=g.data;Object.assign(d,more);if(g.look)d.look=g.look;if(!g.quiet)d.playing=g.status;d.saved=time();write(d);me=d;last=key;bad=false}catch(e){bad=true}lastAt=Date.now();busy=false;badge();if(now)sync()}
const badge=()=>{if(!btn)return;btn.style.display=bad?'block':'none';PIXLANG.show(!!(game&&(game.lang||game.menu)()))};
/* ===== THE ACCOUNT SERVER =====
   'pixsync player NAME.txt' remembers for one account: uid and t (the log in), and for each part of the save
   r: its number on the server, d: changed here and not sent yet, s: what it says, a: when, p: a check of what was sent last. */
let askedGone=false,net='',loading=false,leaving=false,waiting=false,syncing=null,again=false,sentAt=0;const clash={};
const meta=n=>{try{return JSON.parse(LS.get('pixsync '+fileOf(n))||'null')}catch(e){return null}},setMeta=(n,m)=>LS.set('pixsync '+fileOf(n),JSON.stringify(m)),newMeta=s=>({uid:s.uid,t:s.token,r:{},d:{},s:{},a:{},p:{}});
async function call(path,body,token){const text=JSON.stringify(body),stop=new AbortController(),clock=setTimeout(()=>stop.abort(),15000);let r,o;
 try{r=await fetch(SRV+path,{method:'POST',headers:Object.assign({'content-type':'application/json'},token?{authorization:'Bearer '+token}:{}),body:text,keepalive:text.length<20000,signal:stop.signal});o=await r.json()}catch(e){throw Object.assign(new Error('net'),{code:'net'})}finally{clearTimeout(clock)}
 if(!r.ok)throw Object.assign(new Error(o.error),{code:['server','setup','none'].includes(o.error)?'net':o.error});return o}
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''),newSalt=()=>hex(crypto.getRandomValues(new Uint8Array(16)));
/* the password never leaves this device: the server only gets this key, and keeps only a check of the key */
async function keyOf(p,salt){const t=new TextEncoder(),k=await crypto.subtle.importKey('raw',t.encode(p.normalize('NFC')),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:t.encode(salt),iterations:300000},k,256))}
/* what goes to the server. Chapter 4 keeps a password check inside its save: that stays here */
const send=(slot,v)=>{if(!v||slot!=='ch4')return v||'';try{const o=JSON.parse(v),a=read4(o.acc);a.h=a.salt=a.px='';return JSON.stringify({slot:o.slot,acc:JSON.parse(code4(a)).acc})}catch(e){return''}};
/* to see if something really changed: Chapters 4 and 5 also stamp the time in their save */
const core=(slot,v)=>{if(v&&slot==='ch5')try{const o=JSON.parse(v);return JSON.stringify([o.slot,o.s,o.a])}catch(e){return v}if(!v||slot!=='ch4')return v||'';try{const o=JSON.parse(v),a=read4(o.acc);a.h=a.salt=a.px=a.at=0;return o.slot+JSON.stringify(Object.keys(a).sort().filter(k=>a[k]!==null).map(k=>[k,a[k]]),(k,v)=>v===null?undefined:v)}catch(e){return v}};
const partOf=t=>/^Chapter 1/.test(t)?'ch1':/^Chapter [23]/.test(t)?'ch23':/^Chapter 4/.test(t)?'ch4':/^Chapter 5/.test(t)?'ch5':'';
/* before a save is written: remember what is new, so that it is sent */
function mark(d,g){const m=SRV&&meta(d.name);if(!m)return;const id=game.id;if(core(id,g.data)!==core(id,d[id])){m.d[id]=1;m.s[id]=g.status;m.a[id]=Date.now()}for(const k in g.more||{})if(core(k,g.more[k])!==core(k,d[k])){m.d[k]=1;m.a[k]=Date.now()}if(g.look&&g.look!==d.look)m.d.look=1;setMeta(d.name,m)}
const holds=slot=>!!game&&(game.id===slot||(game.also||[]).includes(slot)),playingNow=slot=>holds(slot)&&!loading&&!game.menu();
/* the coins and lives of a device (SET.wal, see PURSE in js/shared.js): its first four numbers only grow, so the bigger one is the newer one */
const size=l=>Array.isArray(l)?l.slice(0,4).reduce((n,v)=>n+(+v||0),0):0;
/* the finished chapters (SET.done) and the open lock of Chapters 4 and 5 (SET.open) only grow, until the player starts over (SET.reset). gain: a gets what only b has */
const gain=(a,b)=>{const x=a.SET=a.SET||{},y=b.SET||{};let n=0;for(const k in y.done||{})if(y.done[k]&&!(x.done||{})[k]){x.done={...x.done,[k]:1};n++}if(y.open&&!x.open){x.open=1;n++}
 for(const k in y.wal||{})if(size(y.wal[k])>size((x.wal||{})[k])){x.wal={...x.wal,[k]:y.wal[k]};n++}return n};
/* a look that a chapter writes from its own memory does not lose them */
const carry=(was,t)=>{try{const a=JSON.parse(t),b=JSON.parse(was||'{}');return((a.SET||{}).reset||0)===((b.SET||{}).reset||0)&&gain(a,b)?JSON.stringify(a):t}catch(e){return t}};
const mixLook=(mine,other)=>{try{const a=JSON.parse(mine),b=JSON.parse(other),x=(a.SET||{}).reset||0,y=(b.SET||{}).reset||0;if(x!==y)return x>y?mine:other;const newer=((a.SET||{}).at||0)>((b.SET||{}).at||0)?a:b,o=newer===a?b:a;for(const k in o.OWN)if(o.OWN[k]&&!newer.OWN[k])newer.OWN[k]=o.OWN[k];gain(newer,o);return JSON.stringify(newer)}catch(e){return other}}; // skins bought on either device stay, but not the ones from before the player started over
function take(d,m,slot,s){d[slot]=s.data;m.r[slot]=s.rev;m.s[slot]=s.status;m.a[slot]=s.at;delete m.d[slot];if(slot==='ch4')LS.set('pixch4new '+(acc4(d)||{}).key,'1');const top=Object.keys(PARTS).filter(k=>d[k]&&m.a[k]).sort((x,y)=>m.a[y]-m.a[x])[0];if(top&&m.s[top]){d.playing=m.s[top];d.saved=time(new Date(m.a[top]))}}
function sync(){if(!SRV||!me||leaving)return Promise.resolve();if(syncing){again=true;return syncing}
 return syncing=trade().catch(()=>{net='off'}).finally(()=>{syncing=null;shown();if(again){again=false;return sync()}})}
async function trade(){const n=me.name;let m=meta(n);if(!m||!m.t){net='out';if(m&&m.uid&&!askedGone){askedGone=true;const r=await call('name',{name:n,uid:m.uid}).catch(()=>({}));if(r.gone)drop(n)}return}net=net||'wait';shown();sentAt=Date.now();
 let d=read(n)||me;const push={},have={};for(const k of SLOTS){have[k]=clash[k]?clash[k].rev:m.r[k]||0;if(m.d[k]&&!clash[k]){const data=send(k,d[k]);push[k]={data,status:m.s[k]||'',base:m.r[k]||0}}}
 let r;try{r=await call('sync',{push,have,uid:m.uid},m.t)}catch(e){if(e.code==='gone')return drop(n);if(e.code==='out'){m=meta(n);if(m){delete m.t;setMeta(n,m)}net='out'}else net=e.code==='big'?'big':'off';
  if(net==='off'){m=meta(n);if(m){for(const k in push)m.p[k]=mix(push[k].data);setMeta(n,m)}}return} // it may have arrived although no answer came back
 if(!me||me.name!==n||leaving)return;m=meta(n);d=read(n)||me;if(!m||m.uid!==r.uid)return;let mine=false,look=false;
 for(const k of SLOTS){const s=r.slots[k];if(!s)continue;
  if(r.ok.includes(k)){m.r[k]=s.rev;delete m.p[k];if(send(k,d[k])===push[k].data)delete m.d[k];else again=again||!game;continue}
  if(s.data===undefined||s.rev===m.r[k])continue;
  if(core(k,s.data)===core(k,d[k])){m.r[k]=s.rev;m.s[k]=s.status;m.a[k]=s.at;delete m.d[k]}
  else if(m.d[k]&&m.p[k]===mix(s.data)){m.r[k]=s.rev;delete m.p[k];again=true}
  else if(k==='look'){const both=mixLook(d.look||'',s.data),more=both!==s.data;take(d,m,k,s);d.look=both;if(more){m.d.look=1;again=true}look=true}
  else if(!d[k]&&!m.r[k]&&!playingNow(k)||!m.d[k]&&!playingNow(k)){take(d,m,k,s);if(holds(k))mine=true}
  else clash[k]=s}
 if(r.name!==n&&!(fileOf(r.name)!==fileOf(n)&&read(r.name))){d.name=r.name;if(fileOf(r.name)!==fileOf(n)){localStorage.removeItem('pixfile '+fileOf(n));localStorage.removeItem('pixsync '+fileOf(n))}LS.set('pixon',r.name);LS.set('pixlast',r.name)}
 write(d);setMeta(d.name,m);me=d;net='ok';if(loading)return;
 if(look&&game&&game.look)try{game.look(JSON.parse(d.look))}catch(e){}
 if(mine){last='';if(game.login)game.login(d);else if(game.begin)game.begin()}
 badge();dress();if(!askClash()&&!waiting&&(box||spot)&&!ask)draw()}
/* the same chapter was played on two devices: the player picks */
function askClash(){const k=Object.keys(clash)[0];if(!k||!me)return false;if(ask&&ask.pick===k)return true;const s=clash[k],m=meta(me.name)||newMeta({});
 const pick=other=>{const d=read(me.name)||me,m=meta(me.name);delete clash[k];ask=null;
  if(other){take(d,m,k,s);write(d);setMeta(d.name,m);me=d;if(holds(k)){leaving=true;location.reload();return}}
  else{m.r[k]=s.rev;m.d[k]=1;setMeta(d.name,m)}
  if(!askClash()){if(game)close();else draw()}sync()};
 const next={pick:k,here:[m.s[k]||(partOf(me.playing||'')===k?me.playing:PARTS[k]),m.a[k]],there:[s.status||PARTS[k],s.at],use:pick};if(!box&&!spot)open();ask=next;draw();return true}
/* the first log in of an account on this device */
async function join(d,pw){const salt=newSalt(),s=await call('register',{name:d.name,salt,key:await keyOf(pw,salt)}),m=newMeta(s);d.name=s.name;fresh(d,m);setMeta(d.name,m)}
const fresh=(d,m)=>{for(const k of SLOTS)if(d[k]){m.d[k]=1;m.r[k]=0;if(partOf(d.playing||'')===k){m.s[k]=d.playing;m.a[k]=Date.parse(String(d.saved).replace(' ','T'))||Date.now()}}};
const trouble=e=>say(e.code==='slow'?'Too many tries. Wait 15 minutes and try again.':e.code==='net'?'No connection to the server. Try again in a moment.':'It did not work: '+(e.code||e.message));
async function goNet(d,m,pw,mode){if(mode==='new'&&!meta(d.name)){say('One moment...');try{await join(d,pw)}catch(e){return e.code==='taken'?taken(d,pw):trouble(e)}}write(d);msg=m;return enterDone(d)}
async function enterDone(d){for(const k in clash)delete clash[k];const m=msg;me=d;loading=true;try{await sync()}finally{loading=false}if(!me)return;const now=me&&read(me.name)||d;use(now);dress();msg=m;done();if(!askClash()&&spot&&joined)joined()}
function taken(d,pw){const old=d.name;ask={title:'CHOOSE A USERNAME',text:'Another player already has this username. Choose a new one for your save.',name:true,go:'OK',yes:async v=>{const n=clean(v);if(n.length<2)return say('Use 2 to 20 letters or numbers.');if(read(n)&&fileOf(n)!==fileOf(old))return say('That username is taken.');
  const x=Object.assign({},d,{name:n});say('One moment...');try{await join(x,pw)}catch(e){return e.code==='taken'?say('That username is taken.'):trouble(e)}if(!meta(old))localStorage.removeItem('pixfile '+fileOf(old));write(x);msg='Your new account is ready!';return enterDone(x)},no:()=>{ask=null;draw()}};draw()}
async function enterNet(raw,p){const n=clean(raw);say('One moment...');let r,s;try{r=await call('name',{name:n,uid:(meta(n)||{}).uid})}catch(e){return e.code==='net'?enterHere(raw,p,'off'):trouble(e)}
 if(r.gone){forget(n);if(!r.known)return say('This account was deleted. Press the button again to make a new one with this name.')}
 const d=read(n),a=find4(raw);let m=meta(n);
 if(!r.known){if(m&&d&&okPass(d.pass,p))return say('This username was changed on another device. Log in with the new one.');return enterHere(raw,p,'new')}
 try{s=await call('login',{name:n,key:await keyOf(p,r.salt)})}catch(e){if(e.code==='net')return enterHere(raw,p,'off');if(e.code!=='wrong')return trouble(e);
  if(!m&&d&&okPass(d.pass,p))return taken(d,p);if(!m&&!d&&a&&ok4(a,p))return taken(from4(a,n,mkPass(p)),p);return say('Wrong password. If this is not your account, choose another username.')}
 const x=d||{saved:time()};x.name=s.name;x.pass=mkPass(p);if(m&&m.uid===s.uid)m.t=s.token;else{m=newMeta(s);fresh(x,m)}
 const go=()=>{setMeta(x.name,m);write(x);msg='';return enterDone(x)},add=()=>{x.ch4=code4(a);m.d.ch4=1;m.r.ch4=0;m.s.ch4=from4(a,n,'').playing;m.a.ch4=a.at||Date.now()};
 if(a&&!x.ch4&&!m.r.ch4){if(ok4(a,p))add();else{ask={text:'There is also an old Chapter 4 account with this name. It has a different password. Type that password to join them.',yes:v=>{if(!ok4(a,v))return say('Wrong password.');add();return go()},no:go};return draw()}}
 return go()}
/* skin and settings, which PIXUI changes: they are in 'di_save' for this browser and in the account */
let lookT=0,joined=null,beside=()=>[]; // beside: more buttons next to LOG OUT on the Home screen
/* quiet: it goes to the server with the next save, not right now */
function look(t,quiet){const d=me&&(read(me.name)||me);if(d)t=carry(d.look,t);LS.set('di_save',t);if(!d)return;if(d.look===t)return;const m=SRV&&meta(d.name);if(m){m.d.look=1;setMeta(d.name,m)}d.look=t;try{write(d)}catch(e){return}me=d;if(quiet)return;clearTimeout(lookT);lookT=setTimeout(sync,1200)}
/* on the Home screen: the browser takes the look of the player who is logged in */
function dress(){if(game||!me)return;const d=read(me.name)||me,t=LS.get('di_save');if(d.look)LS.set('di_save',d.look);else if(t)look(t)}
/* is there a game to continue in chapter n? here: yes, any: the shared save of Chapters 2 and 3 is in use ('here' or the number of the other one) */
function saved(n){const d=me&&(read(me.name)||me),no={here:false,any:'',status:''};if(!d)return no;const slot={1:'ch1',2:'ch23',3:'ch23',4:'ch4',5:'ch5'}[n],v=d[slot],m=meta(d.name),s=m&&m.s[slot]||(partOf(d.playing||'')===slot?d.playing:'');if(!v)return no;
 if(slot==='ch23'){const at=v.startsWith('PS3-')?3:2;return{here:at===n,any:at===n?'here':String(at),status:s}}
 if(n===4){const a=acc4(d);return{here:!!(a&&Array.isArray(a.slots)&&a.slots.some(Boolean)),any:'',status:s}}
 if(n===5)try{return{here:JSON.parse(v).s.some(Boolean),any:'',status:s}}catch(e){return no}
 return{here:true,any:'here',status:s}}
/* what the saves themselves show, also the ones from before Chapters 4 and 5 had a lock. done: finished chapters, four and five: played that chapter already.
   The achievements in HUB_ACH don't count for that, because they also come from the shop and from codes */
const HUB_ACH=['cls','gun','c500','cont','tester','idea','phone'];
function past(){const d=me&&(read(me.name)||me),done=[];if(!d)return{done,four:false,five:false};const c=String(d.ch23||'').split('-'),v=(c[1]||'').split('.');let five={};
 try{if(JSON.parse(d.ch1).voidFightState==='ended')done.push(1)}catch(e){}if(c[0]==='PS2'&&v[8]==='1')done.push(2);if(c[0]==='PS3'&&v[11]==='1')done.push(3);try{five=JSON.parse(d.ch5)||{}}catch(e){}
 const a=acc4(d)||{},ach=a.ach||{},some=l=>Array.isArray(l)&&l.some(Boolean);if(ach.end||some(a.slots)&&a.slots.some(s=>s&&s.done))done.push(4);
 return{done,four:some(a.slots)||a.deaths>0||Object.keys(ach).some(k=>!HUB_ACH.includes(k)),five:some(five.s)||Object.keys(five.a||{}).length>0}}
/* start over as a new player: the games of all other chapters are gone here and, with the next sync, on every device. Chapter 4 does its own part first */
function reset(){const d=Object.assign({},read(me.name)||me),m=SRV&&meta(d.name),at=Date.now();
 for(const[k,v]of[['ch1',''],['ch23',''],['ch5',JSON.stringify({slot:0,at,s:[null,null,null],a:{}})]]){if(!d[k]&&!v)continue;d[k]=v;if(m){m.d[k]=1;m.s[k]='';m.a[k]=at}}
 write(d);if(m)setMeta(d.name,m);me=d;last='';return store(true)}
/* achievements of Chapters 4 and 5 with coins to claim */
function claims(){const d=me&&(read(me.name)||me);if(!d)return 0;let five={};try{five=JSON.parse(d.ch5).a||{}}catch(e){}return[(acc4(d)||{}).ach||{},five].reduce((n,l)=>n+Object.values(l).filter(x=>x===1).length,0)}
/* a line in the account box that tells how the sync goes */
const NET={ok:'Synced. Log in with the same username on any device to play on.',wait:'Syncing...',off:'No connection to the server. The game saves here and syncs later.',out:'This device does not sync now. Log out and log in again.',big:'This save is too big to sync. It stays on this device.'};
const netText=()=>net==='ok'||net==='wait'||!NET[net]?'':NET[net],shown=()=>{const e=(box||spot)&&q('.ps');if(e)e.textContent=netText()};
const care=()=>{const now=()=>sync();document.addEventListener('visibilitychange',()=>{if(!document.hidden)now()});addEventListener('online',now);setInterval(()=>{if(!me||document.hidden||Date.now()-sentAt<60000)return;const m=meta(me.name);if(m&&m.t&&(net==='off'||Object.keys(m.d).some(k=>!clash[k])))now()},5000)};
/* log in and out. 'pixon' is the player who is logged in, for the menu and every chapter */
function use(d){me=d;last='';lastAt=0;ask=null;LS.set('pixlast',d.name);LS.set('pixon',d.name);if(game){if(d.look&&game.look)try{game.look(JSON.parse(d.look))}catch(e){}if(game.login)game.login(d)}badge()}
function found(){const n=LS.get('pixon');if(n!==null)return read(n);
 // first visit since the accounts became one: a player who stayed logged in to Chapter 4 stays logged in
 try{const o=JSON.parse(LS.get('ps4_db')||'null'),a=o&&o.on&&Object.values(o.accs).find(q=>q.key===o.on);if(!a)return null;const w=owner(a);if(w)return w;const name=clean(a.u);if(!name||read(name))return null;const d=from4(a,name,a.px||'c4.'+a.salt+'.'+a.h);write(d);return d}catch(e){return null}}
/* the next player on this device starts with their own finished chapters, coins and lives */
const fresh4=()=>{try{const o=JSON.parse(LS.get('di_save'));delete o.SET.done;delete o.SET.open;delete o.SET.wal;LS.set('di_save',JSON.stringify(o))}catch(e){}};
async function out(){await store(true);if(SRV&&me){const n=me.name;await Promise.race([sync(),new Promise(f=>setTimeout(f,4000))]);const m=meta(n);if(m&&m.t){call('logout',{},m.t).catch(()=>{});delete m.t;setMeta(n,m)}for(const k in clash)delete clash[k];net=''}me=null;ask=null;msg='';LS.set('pixon','');fresh4();if(game&&game.out)game.out();badge();draw()}
const free=n=>{let i=2;while(read(n.slice(0,17)+' '+i)||find4(n.slice(0,17)+' '+i))i++;return n.slice(0,17)+' '+i};
function enterHere(raw,p,mode=''){const n=clean(raw);if(!n)return say('Type your name.');if(!p)return say('Type your password.');
 let d=read(n)||read(clean(raw.replace(/\./g,''))),a=find4(raw),o=a&&owner(a);if(!d&&o)d=o;
 const go=(d,m='',pw=p)=>{if(String(d.pass).startsWith('c4.')||!d.pass){d.pass=mkPass(pw)}if(mode)return goNet(d,m,pw,mode);write(d);msg=m;use(d);dress();done();if(spot&&joined)joined()};
 if(d){const link=a&&!o&&!d.ch4;
  if(!d.pass||okPass(d.pass,p)){if(!link)return go(d);if(ok4(a,p)){d.ch4=code4(a);return go(d)}
   ask={text:'There is also an old Chapter 4 account with this name. It has a different password. Type that password to join them.',yes:q=>{if(!ok4(a,q))return say('Wrong password.');d.ch4=code4(a);return go(d)},no:()=>go(d)};return draw()}
  if(a&&ok4(a,p)){if(o)return go(o);if(link){ask={text:'This is your old Chapter 4 password. Chapters 1 to 3 have an account with this name and a different password. Type that password to join them.',yes:q=>{if(!okPass(d.pass,q))return say('Wrong password.');d.ch4=code4(a);return go(d,'',q)},no:()=>go(from4(a,free(n),mkPass(p)),'That name was taken, so your username is new. You see it here.')};return draw()}
   return go(from4(a,free(n),mkPass(p)),'That name was taken, so your username is new. You see it here.')}
  return say('Wrong password. If this is not your account, choose another username.')}
 if(a)return ok4(a,p)?go(from4(a,n,mkPass(p))):say('Wrong password. If this is not your account, choose another username.');
 if(n.length<2)return say('Use 2 to 20 letters or numbers.');if(p.length<4)return say('The password needs 4 letters or more.');
 if(mode==='off')return say('No connection to the server. You need internet to log in on this device for the first time.');
 return go({name:n,pass:mkPass(p),saved:time()},'Your new account is ready!')}
/* one button: a known name logs in, a new name registers */
async function enter(raw,p){if(waiting)return;waiting=true;try{return await(SRV&&clean(raw)&&p?enterNet(raw,p):enterHere(raw,p))}finally{waiting=false}}
/* Chapter 4 can change the username and the password */
const check=p=>!!me&&okPass(me.pass,p);
/* both give back '' when it worked, or what went wrong */
const errText=e=>({taken:'That username is taken.',wrong:'The password now is wrong.',out:NET.out,slow:'Too many tries. Wait 15 minutes and try again.'})[e.code]||'No connection to the server. Try again in a moment.';
async function rename(n){n=clean(n);if(!me)return 'Log in first.';const old=me.name,moved=fileOf(n)!==fileOf(old);if(moved&&read(n))return 'That username is taken.';
 if(SRV){const m=meta(old);try{await call('rename',{name:n},m&&m.t)}catch(e){return errText(e)}}
 const d=Object.assign({},read(old)||me,{name:n}),m=meta(old);write(d);if(m)setMeta(n,m);if(moved){localStorage.removeItem('pixfile '+fileOf(old));localStorage.removeItem('pixsync '+fileOf(old))}me=d;LS.set('pixlast',n);LS.set('pixon',n);badge();return ''}
async function repass(was,p){if(!me)return 'Log in first.';if(SRV){const m=meta(me.name);try{const r=await call('name',{name:me.name}),salt=newSalt();await call('password',{key:await keyOf(was,r.salt||salt),salt,next:await keyOf(p,salt)},m&&m.t)}catch(e){return errText(e)}}
 const d=Object.assign({},read(me.name)||me,{pass:mkPass(p)});write(d);me=d;return ''}
/* delete the account, on the server and here. It gives back '' when it worked, or what went wrong */
async function erase(p){if(!me)return 'Log in first.';const n=me.name;
 if(SRV){const m=meta(n);try{const r=await call('name',{name:n});await call('remove',{key:await keyOf(p,r.salt||newSalt())},m&&m.t)}catch(e){return e.code==='wrong'?'Wrong password.':errText(e)}}
 else if(!okPass(me.pass,p))return 'Wrong password.';drop(n);return ''}
const without=(o,key)=>{for(const u in o.accs)if(o.accs[u].key===key){delete o.accs[u];if(o.last===u)o.last=''}};
/* Chapters 4 and 5 keep a second copy of their accounts in IndexedDB */
function copy4(key){try{const q=indexedDB.open('ps4',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onsuccess=()=>{const b=q.result,t=b.transaction('s','readwrite'),s=t.objectStore('s'),g=s.get('db');t.oncomplete=()=>b.close();g.onsuccess=()=>{try{const o=JSON.parse(g.result);without(o,key);s.put(JSON.stringify(o),'db')}catch(e){}}}}catch(e){}}
/* everything of an account that is in this browser */
function forget(n){const d=read(n)||{},key=(acc4(d)||{}).key,g=gone(),del=k=>{try{localStorage.removeItem(k)}catch(e){}};
 if(key){g.k=[...g.k.filter(k=>k!==key),key].slice(-50);for(const f of['ps4_db','ps5_db'])try{const o=JSON.parse(LS.get(f)||'null');if(!o)continue;if(f==='ps5_db'){delete o[key];delete o[key+'~a']}else without(o,key);LS.set(f,JSON.stringify(o))}catch(e){}del('pixch4new '+key);copy4(key)}
 del('pixfile '+fileOf(n));del('pixsync '+fileOf(n));const here=x=>fileOf(LS.get(x)||'')===fileOf(n);if(here('pixlast'))del('pixlast');if(here('pixon')){del('di_save');LS.set('pixon','')}
 LS.set('pixgone',JSON.stringify({k:g.k,n,at:Date.now()}))}
/* this account does not exist any more: deleted here, on another device or in another tab. A chapter goes back to the Home screen */
function drop(n,told){if(!told)forget(n);if(!me||fileOf(me.name)!==fileOf(n))return;for(const k in clash)delete clash[k];clearTimeout(lookT);me=null;ask=null;net='';last='';
 if(game){if(game.gone)game.gone();if(told&&Date.now()-gone().at<3000)forget(n);close();badge();PIXUI.home()}else{PIXUI.close();msg=bye();draw()}}
const bye=()=>Date.now()-gone().at<6000?'The account is deleted.':'';
const q=s=>(box||spot).querySelector(s);
/* the account box: in the menu it is part of the page, in a chapter it is a window */
const say=t=>{msg=t;const m=(box||spot)&&q('.pm');if(m)m.textContent=t};
const B=(t,f,c='')=>el('button',{textContent:t,className:c,type:'button',onclick:async()=>{try{await f()}catch(e){say('It did not work: '+(e.message||e.name))}}});
const field=(label,p)=>el('label',{},label,el('input',Object.assign({spellcheck:false,autocapitalize:'none'},p)));
const small=t=>el('p',{className:'s',textContent:t});
let opt={};  // open(name,{word,no,then,soft}): word = the text of CLOSE, no = what it does instead of closing, then = what happens after a log in in this window
const close=()=>{if(box)box.remove();box=null;msg='';ask=null;opt={}};
/* after a log in inside a chapter, the window closes */
const done=()=>{if(box){const t=opt.then;close();if(t)t()}else draw()};
// under the name: only the coins and the title (js/shared.js). Two texts, so that js/lang.js knows both
const rank=()=>{if(typeof PIXUI==='undefined')return[];const s=PIXUI.standing();return[el('span',{textContent:s.coins}),' · ',el('span',{textContent:s.title})]};
function draw(){const w=box?box.firstChild:spot;if(!w)return;w.replaceChildren();w.dataset.view=ask?'ask':me?'in':'out'; // css/menu.css puts 'in' and 'out' in one row on a wide screen
 if(ask&&ask.pick){const a=ask,part=(t,[what,at],f,b)=>[el('p',{className:'s',textContent:t}),el('p',{textContent:what}),...(at?[small(time(new Date(at)))]:[]),B(b,f,'go')];w.append(el('h3',{textContent:'WHICH SAVE DO YOU WANT?'}),el('p',{textContent:'You played this chapter on two devices. Choose the one to keep. The other one is deleted.'}),...part('This device',a.here,()=>a.use(false),'KEEP THIS DEVICE'),...part('Other device',a.there,()=>a.use(true),'USE THE OTHER DEVICE'));msg=''}
 else if(ask&&ask.name){const a=ask,go=()=>a.yes(q('.pn').value);w.append(el('h3',{textContent:a.title}),el('p',{textContent:a.text}),field('Username',{className:'pn',maxLength:20,autocomplete:'off'}),B(a.go,go,'go'),B('NOT NOW',()=>a.no()));msg=''}
 else if(ask){const a=ask,go=()=>a.yes(q('.pp').value);w.append(el('h3',{textContent:'JOIN YOUR ACCOUNTS'}),el('p',{textContent:a.text}),field('Password',{className:'pp',type:'password',maxLength:40,autocomplete:'off'}),B('JOIN',go,'go'),B('NOT NOW',()=>a.no()));msg=''}
 else if(me){w.append(el('h3',{textContent:'HELLO '+me.name.toUpperCase()}),el('p',{},...rank()));
  if(box)w.append(B('CLOSE',close,'go'));
  // only a problem with the sync is said here, not that all is well (the Home screen stays short)
  w.append(el('div',{className:'pwb'},...(box?[]:beside()),B('LOG OUT',out)),SRV?el('p',{className:'s ps',textContent:netText()}):small('Your account stays in this browser on this device.'))}
 else{w.append(el('h3',{textContent:'LOG IN / REGISTER'}),small('One account for all chapters. A new username makes a new account.'),
   field('Username',{className:'pn',maxLength:20,value:LS.get('pixlast')||'',autocomplete:'username'}),field('Password',{className:'pp',type:'password',maxLength:40,autocomplete:'current-password'}),
   B('LOG IN / REGISTER',()=>enter(q('.pn').value,q('.pp').value),'go'));
  if(box)w.append(B(opt.word||'CLOSE',opt.no||close));
  if(SRV)w.append(small('Make up a new password, not one you use somewhere else, and remember it. A lost password can not be brought back.'));
  else w.append(small('Make up a new password, not one you use somewhere else. Your account stays in this browser on this device.'))}
 w.append(el('p',{className:'pm',textContent:msg,role:'status'}))}
function keys(b){for(const t of['keydown','keyup','keypress','pointerdown','pointerup','pointermove','touchstart','touchmove','mousedown','click'])b.addEventListener(t,e=>{e.stopPropagation();if(t==='keydown'&&e.key==='Enter'&&e.target.tagName==='INPUT'){const g=b.querySelector('.go');if(g)g.click()}})}
function open(name,o){const m=msg;close();msg=m;opt=o||{};box=el('div',{id:'pixsave',className:opt.soft?'soft':''},el('div',{className:'pw'}));keys(box);document.body.append(box);draw();if(name&&q('.pn'))q('.pn').value=name}
/* the menu page */
function mount(place,f,buttons){spot=place;joined=f;beside=buttons||beside;place.classList.add('pw');keys(place);const look=()=>{const d=found();me=null;msg=d?'':bye();ask=null;if(bye())copy4(gone().k.at(-1)); // again, because a chapter that closes may not finish it
if(d){me=d;LS.set('pixon',d.name);dress()}draw();if(!askClash())sync()};look();if(SRV)care();addEventListener('storage',e=>{if(e.key==='pixon'||e.key==='pixgone')look()});return look}
/* a chapter */
function start(g){game=g;btn=el('button',{id:'pixbtn',type:'button',textContent:'NOT SAVED!'});
 for(const t of['pointerdown','mousedown','touchstart'])btn.addEventListener(t,e=>e.stopPropagation());
 btn.onclick=e=>{e.stopPropagation();btn.blur();store(true)};document.body.append(btn);
 Promise.resolve(g.ready).then(async()=>{let d=found();if(SRV)care();if(d&&SRV&&(meta(d.name)||{}).t){me=d;loading=true;box=el('div',{id:'pixsave'},el('div',{className:'pw'},el('h3',{textContent:'LOADING YOUR SAVE'})));keys(box);document.body.append(box);await Promise.race([sync(),new Promise(f=>setTimeout(f,4000))]);loading=false;close();d=me&&(read(me.name)||d)}
  if(d)use(d);else badge();if(g.begin&&g.menu())g.begin();if(d)askClash()});
 addEventListener('storage',e=>{if(e.key==='pixgone'&&me&&fileOf(gone().n)===fileOf(me.name))drop(me.name,true)});
 setInterval(()=>{badge();store(false)},500);const now=()=>store(true);document.addEventListener('visibilitychange',()=>{if(document.hidden)now()});window.addEventListener('pagehide',now)}
/* ask the account server something as the player who is logged in, for js/players.js */
const api=(path,body={})=>{const m=me&&SRV&&meta(me.name);return m&&m.t?call(path,body,m.t).catch(e=>{if(e.code==='out')sync();throw e}):Promise.reject(Object.assign(new Error('out'),{code:'out'}))};
/* usernames of the friends from before there was one list for all players */
const oldFriends=()=>{const a=me&&acc4(read(me.name)||me);return[...new Set((a&&Array.isArray(a.fr)?a.fr:[]).map(f=>clean(f&&f.u)).filter(Boolean))]};
/* the look was changed on this page (the pet in SETTING): the chapter that is open takes it at once, before it saves its own copy again */
function relook(){try{if(game&&game.look)game.look(JSON.parse(LS.get('di_save')||'{}'))}catch(e){}}
return{hold:()=>{held=true},relook,start,mount,open,out,look,saved,past,claims,four:()=>me&&acc4(read(me.name)||me)||null,api,oldFriends,reset,items:()=>((acc4(me&&(read(me.name)||me)||{})||{}).items||[]).length,say,data:k=>me&&(read(me.name)||me)[k]||'',check,rename,repass,erase,isGone,now:()=>store(true),online:!!SRV,get token(){const m=me&&SRV&&meta(me.name);return m&&m.t||''},get pass(){return me?me.pass:''},get name(){return me?me.name:''}}})();
