'use strict';
/* ===== THE SCHOOL ENGINE: the parts that Chapters 4 and 5 share word for word =====
   The pages of Chapters 4 and 5 load this file before their own code, so a browser that opened one chapter (or the Home screens, which use Chapter 5) already has it.
   These are functions (and the time of the last change of room): they run later, with the data and the state of the chapter that is open. Change one here and it changes in both chapters.
   To share more: a function that is the same in both chapters can move here; one that becomes different goes back into each chapter file. */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const H=s=>{let h=7;for(const c of String(s))h=(h*33+c.charCodeAt(0))%4294967291;return h.toString(36)};
const norm=s=>String(s).toUpperCase().replace(/\s/g,'');
const storeLocal=()=>{idb.put(JSON.stringify(DB));try{localStorage.setItem('ps4_db',JSON.stringify(DB))}catch(e){storeOK=false}};
async function push(){clearTimeout(cloudT);if(!cloud||!dirty.size)return;if(cloudBusy){cloudAgain=true;return}cloudBusy=true;
 for(const key of[...dirty]){const a=Object.values(DB.accs).find(q=>q.key===key);dirty.delete(key);if(a)try{await cloud.db.doc(cloud.path+'/'+key).set(JSON.parse(JSON.stringify(a)));cloud.ok=true}catch(e){cloud.ok=false;dirty.add(key);break}}
 cloudBusy=false;if(cloudAgain){cloudAgain=false;push()}}
function adopt(a){if(!a)return false;for(const u in DB.accs){const b=DB.accs[u];if(b.key===a.key){if((b.at||0)>=a.at)return false;delete DB.accs[u];if(A===b)A=a}}
 if(DB.accs[a.u]){let n=2;while(DB.accs[a.u+n])n++;a.u=(a.u+n).slice(0,24)}DB.accs[a.u]=a;DB.n=Math.max(DB.n,a.id);if(!DB.last)DB.last=a.u;return true}
async function pull(){if(!cloud)return;try{const s=await cloud.db.collection(cloud.path).get();for(const d of s.docs)adopt(cleanAcc(d.data()));if(!(s.metadata&&s.metadata.fromCache)){const have=new Map(s.docs.map(d=>[d.data().key,d.data().at||0]));for(const a of Object.values(DB.accs))if(!(have.get(a.key)>=a.at))dirty.add(a.key)}storeLocal();cloud.ok=true;push()}catch(e){cloud.ok=false}}
const limit=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(r,ms))]);
const key=()=>Math.random().toString(36).slice(2,12)+Date.now().toString(36);
function cleanAcc(o){if(!o||typeof o!=='object'||typeof o.u!=='string'||typeof o.h!=='string')return null;const n=(v,d=0)=>Number.isFinite(+v)?Math.max(0,Math.floor(+v)):d,t=(v,m,d='')=>typeof v==='string'?v.slice(0,m):d,hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(v)?v:d,own=(x,ok)=>Array.isArray(x)?[...new Set(x.filter(q=>typeof q==='string'&&Object.hasOwn(ok,q)))]:[];
 const s=o.set||{},k=o.skin||{},b=s.bind||{},a={u:t(o.u,24),name:t(o.name,20,o.u),salt:t(o.salt,40),h:t(o.h,20),px:t(o.px,60),key:/^[a-z0-9]{6,40}$/.test(o.key)?o.key:key(),at:n(o.at),desc:t(o.desc,200),joined:t(o.joined,20),id:n(o.id,1),coins:n(o.coins),classes:own(o.classes,CLS),cls:'',own:own(o.own,ITEM),eq:{},ach:{},deaths:n(o.deaths),used:{},slots:[0,1,2].map(i=>o.slots&&o.slots[i]?cleanSlot(o.slots[i]):null),
 items:(Array.isArray(o.items)?o.items:[]).slice(0,12).filter(i=>i&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(i.img)&&['head','shirt','backpack','hand'].includes(i.at)).map(i=>({n:t(i.n,20),at:i.at,img:i.img,pr:n(i.pr),ts:n(i.ts),s16:PNG.test(i.s16)&&i.s16.length<1800?i.s16:'',from:t(i.from,20)})),
 set:{light:cl(+s.light||1,.6,1.5),zoom:cl(+s.zoom||1,.8,1.5),shake:s.shake!==false,sound:s.sound!==false,music:cl(s.music===undefined?.6:+s.music||0),bind:(()=>{const k={up:t(b.up,12,'')||'arrowup',left:t(b.left,12,'')||'arrowleft',down:t(b.down,12,'')||'arrowdown',right:t(b.right,12,'')||'arrowright'};return!b.own&&Object.values(k).some(v=>['s','c','d'].includes(v))?{up:'arrowup',left:'arrowleft',down:'arrowdown',right:'arrowright'}:Object.assign(k,b.own?{own:1}:{})})()},
 skin:{shirt:hex(k.shirt,'#2f6fb0'),pants:hex(k.pants,'#5c3a22'),hair:hex(k.hair,'#4a3018'),skin:hex(k.skin,'#f2c396'),backpack:hex(k.backpack,'#255a92'),wing:hex(k.wing,'#ffffff'),skirt:k.skirt?1:0,long:k.long?1:0,who:/^(old[01]|[a-z]{3,12})$/.test(k.who)?k.who:''}};
 if(a.classes.includes(o.cls))a.cls=o.cls;for(const i of a.own)if(o.eq&&o.eq[ITEM[i].s]===i)a.eq[ITEM[i].s]=i;for(const i of[...Object.keys(ACH),...Object.keys(PIXUI.GEN)])if(o.ach&&(o.ach[i]===1||o.ach[i]===2))a.ach[i]=o.ach[i];a.rs=n(o.rs);a.wl={r:n((o.wl||{}).r),d:{}};for(const q of Object.keys((o.wl||{}).d||{}).slice(0,200))if(/^[a-z0-9]{8}$/.test(q)&&Array.isArray(o.wl.d[q]))a.wl.d[q]=[n(o.wl.d[q][0]),n(o.wl.d[q][1])];a.more=n(o.more);a.more5=n(o.more5);for(const z of['am','ap']){a[z]={};for(const q of Object.keys(o[z]||{}))if(/^[45][a-z0-9]{2,9}$/.test(q)&&[1,2,3].includes(o[z][q]))a[z][q]=o[z][q]}for(const i of[GGH,SECRET])if(o.used&&o.used[i])a.used[i]=1;a.ban=cl(n(o.ban),0,15);a.banT=n(o.banT);a.good=n(o.good);a.hash=n(o.hash);a.day=t(o.day,12);a.buys=n(o.buys);a.reps=n(o.reps);const PL=/^[a-z0-9]{3,12}$/;a.fol=(Array.isArray(o.fol)?o.fol:[]).slice(0,100).map(cleanPro).filter(Boolean);a.flw=(Array.isArray(o.flw)?o.flw:[]).filter(x=>x&&PL.test(x.p)).slice(0,2000).map(x=>({p:x.p,n:t(x.n,20)}));a.blk=(Array.isArray(o.blk)?o.blk:[]).filter(x=>PL.test(x)).slice(0,200);
 a.mk=(Array.isArray(o.mk)?o.mk:[]).map(cleanItem).filter(Boolean).slice(0,20);for(const z of['by','sold']){a[z]={};for(const q of Object.keys(o[z]||{}).slice(0,200))if(PL.test(q))a[z][q]=n(o[z][q])}
 a.fr=(Array.isArray(o.fr)?o.fr:[]).slice(0,60).map(cleanPro).filter(Boolean);a.on=o.on?1:0;a.out=(Array.isArray(o.out)?o.out:[]).filter(x=>x&&/^[a-z0-9]{3,12}$/.test(x.p)&&typeof x.o==='string').slice(0,60).map(x=>({p:x.p,o:x.o.slice(0,200),n:t(x.n,20)}));a.no=(Array.isArray(o.no)?o.no:[]).filter(x=>/^[a-z0-9]{3,12}$/.test(x)).slice(0,200);a.rq=(Array.isArray(o.rq)?o.rq:[]).slice(0,60).filter(x=>/^[a-z0-9]{3,12}$/.test(x));a.wear=Number.isInteger(o.wear)&&a.items[o.wear]?o.wear:null;return a}
/* friends: a public profile holds only what other players may see. No password, no coins, no saves. */
const pid=a=>H('friend'+a.key),byPid=p=>Object.values(DB.accs).find(a=>pid(a)===p);
const myPro=a=>({p:pid(a),u:a.u,n:a.name,d:a.desc,j:a.joined,c:a.cls,s:a.skin,e:a.eq,a:Object.keys(a.ach).filter(k=>k in ACH).length,w:a.ach.end?1:0,f:a.fr.length});
function cleanPro(o){if(!o||typeof o!=='object'||typeof o.p!=='string'||!/^[a-z0-9]{3,12}$/.test(o.p)||typeof o.u!=='string')return null;const t=(v,m)=>typeof v==='string'?v.slice(0,m):'',n=v=>cl(Math.floor(+v)||0,0,999),s=o.s||{},x={p:o.p,u:t(o.u,24),n:t(o.n,20)||t(o.u,20),d:t(o.d,200),j:t(o.j,12),c:Object.hasOwn(CLS,String(o.c))?o.c:'',s:{},e:{},a:Math.min(22,n(o.a)),w:o.w?1:0,f:n(o.f)};
 for(const k of['shirt','pants','hair','skin','backpack','wing'])if(/^#[0-9a-f]{6}$/i.test(s[k]))x.s[k]=s[k];x.s.skirt=s.skirt?1:0;x.s.long=s.long?1:0;if(PIXHERO.get(s.who))x.s.who=s.who;for(const k of['head','shirt','back','eye','hand','hood','pet']){const i=o.e&&o.e[k];if(typeof i==='string'&&Object.hasOwn(ITEM,i)&&ITEM[i].s===k)x.e[k]=i}if(typeof o.o==='string'&&o.o)x.o=o.o.slice(0,200);return x}
/* short friend code: ps-<look, class, achievements, player>-<check>-<username> */
const plain=t=>String(t).replace(/[\u200b-\u200f\u2060\ufeff\u00ad]/g,'').replace(/[\u2010-\u2015\u2212]/g,'-').replace(/\u00a0/g,' ');
const frCode=a=>{const m=myPro(a),b=CK.map(k=>b36(PX.indexOf(m.s[k]))).join('')+b36((m.s.skirt?1:0)+(m.s.long?2:0)+(m.w?4:0))+b36(Object.keys(CLS).indexOf(m.c)+1)+SLK.map(k=>b36((IK().indexOf(m.e[k])+1)%36)).join('')+b36(m.a)+m.p,n=encodeURIComponent(m.u).toLowerCase();return'ps-'+b+'-'+chk(b+n)+'-'+n};
function rdShort(t){t=plain(t);const m=/ps-([a-z0-9]{18,27})-([a-z0-9]{2})-(\S+)/i.exec(t);if(!m)return null;const b=m[1].toLowerCase(),n=m[3].toLowerCase();if(chk(b+n)!==m[2].toLowerCase())return null;const v=i=>parseInt(b[i],36),s={},e={};CK.forEach((k,i)=>s[k]=PX[v(i)]);s.skirt=v(6)&1;s.long=v(6)&2;SLK.forEach((k,i)=>e[k]=IK()[v(8+i)-1]);let u='';try{u=decodeURIComponent(n)}catch(x){return null}return cleanPro({p:b.slice(15),u,n:u,s,e,c:Object.keys(CLS)[v(7)-1],a:v(14),w:v(6)&4})}
async function netPub(){clearTimeout(netT);if(!cloud||cloud.write===false)return;const l={};for(const a of Object.values(DB.accs))if(a.on)l[pid(a)]=Object.assign(myPro(a),{out:[...a.fr.filter(f=>f.o).map(f=>f.p),...a.out.map(f=>f.p)]});const s=JSON.stringify(l);if(s===netLast||(s==='{}'&&!netLast))return;try{await cloud.db.doc('players/'+cloud.id).set({list:JSON.parse(s)});netLast=s;netErr=''}catch(e){netErr='no'}}
async function netSync(){if(!cloud)return;let s;try{s=await cloud.db.collection('players').limit(1000).get()}catch(e){netErr='no';return}
 const m=new Map();for(const d of s.docs){const l=d.data().list;if(!l||typeof l!=='object')continue;if(d.id===cloud.id&&!netLast)netLast='?';for(const k of Object.keys(l).slice(0,20)){const x=cleanPro(Object.assign({},l[k],{o:d.id}));if(!x||x.p!==k)continue;x.out=Array.isArray(l[k].out)?l[k].out.filter(q=>typeof q==='string').slice(0,200):[];m.set(d.id+'/'+k,x)}}NET=m;
 if(!A||!A.on||(s.metadata&&s.metadata.fromCache))return;const me=pid(A);let ch=false;
 for(const q of A.out.slice()){const x=NET.get(q.o+'/'+q.p);if(x&&x.out.includes(me)){A.out=A.out.filter(z=>z!==q);befriend(cleanPro(x));ch=true}}
 for(const f of A.fr.slice())if(f.o){const x=NET.get(f.o+'/'+f.p);if(x&&!x.out.includes(me)){A.fr=A.fr.filter(z=>z!==f);ch=true}else if(x)A.fr[A.fr.indexOf(f)]=cleanPro(x)}
 if(ch)save()}
const asks=()=>A&&A.on?[...NET.values()].filter(x=>x.o!==cloud.id&&x.out.includes(pid(A))&&!A.no.includes(x.p)&&!A.fr.some(f=>f.p===x.p)&&!A.out.some(q=>q.p===x.p)):[];
function rdFr(t){const q=rdShort(t);if(q)return q;const p=String(t).replace(/\s/g,'').split('-');if(p.length!==3||p[0]!=='PSF'||H(p[1])!==p[2])return null;try{return cleanPro(JSON.parse(decodeURIComponent(atob(p[1]))))}catch(e){return null}}
const cleanItem=x=>x&&typeof x==='object'&&/^[a-z0-9]{3,12}$/.test(x.p)&&PNG.test(x.img)&&x.img.length<1800&&['head','shirt','backpack','hand'].includes(x.at)?{p:x.p,id:cl(Math.floor(+x.id)||0,0,1e15),n:String(x.n||'').slice(0,20),s:String(x.s||'').slice(0,20),at:x.at,pr:cl(Math.floor(+x.pr)||0,0,9999),img:x.img}:null;
const accCode=a=>{const b=btoa(encodeURIComponent(JSON.stringify(a)));return'PSA-'+b+'-'+H(b)};
function rdAcc(t){const p=String(t).replace(/\s/g,'').split('-');if(p.length!==3||p[0]!=='PSA'||H(p[1])!==p[2])return null;try{return cleanAcc(JSON.parse(decodeURIComponent(atob(p[1]))))}catch(e){return null}}
const newAcc=(u,pw,girl)=>{const salt=Math.random().toString(36).slice(2);let old={};try{old=JSON.parse(localStorage.getItem('di_save')||'null')||{}}catch(e){}
 const own=['flame','bat','wings','horns'].filter(k=>old.OWN&&old.OWN[k]);
 return{u,name:u,key:key(),at:Date.now(),salt,h:H(salt+pw),desc:'',joined:new Date().toLocaleDateString('en-GB'),id:++DB.n,coins:0,cls:'',classes:[],own,eq:{},ach:{},am:{},ap:{},rs:0,wl:{r:0,d:{}},more:0,more5:0,deaths:0,used:{},slots:[null,null,null],items:[],ban:0,banT:0,good:0,hash:0,fol:[],flw:[],blk:[],mk:[],by:{},sold:{},day:'',buys:0,reps:0,fr:[],rq:[],out:[],no:[],on:0,
 set:{light:1,zoom:1,shake:!matchMedia('(prefers-reduced-motion:reduce)').matches,sound:true,music:.6,bind:{up:'arrowup',left:'arrowleft',down:'arrowdown',right:'arrowright'}},
 skin:girl?{shirt:'#e87fb0',pants:'#e87fb0',hair:'#4a3018',skin:'#f2c396',backpack:'#b04a80',wing:'#ffffff',skirt:1,long:1}:{shirt:'#2f6fb0',pants:'#5c3a22',hair:'#4a3018',skin:'#f2c396',backpack:'#255a92',wing:'#ffffff',skirt:0,long:0}}};
function loot(s){const fill=n=>Array.from({length:n},()=>Math.random()<.65?RI(2,5):0),two=(a,v)=>{const i=RI(0,a.length-1);let j=RI(0,a.length-2);if(j>=i)j++;a[i]=v;a[j]=v+1};
 s.l=fill(16);s.d=fill(9);s.t=fill(5);two(s.l,10);two(s.d,12);two(s.t,14);s.lo=s.do=s.to=0}
function newSlot(k){const s=JSON.parse(JSON.stringify(SLOT0));s.v=1;s.diff=DK.indexOf(k);s.lives=DIFF[k].l;s.code=String(RI(0,9999)).padStart(4,'0');loot(s);if(k==='tester')Object.assign(s,{key:1,note:1,paper:1,codeOn:1,left:1,ph:9,ps:9,nade:9});return s}
const has=c=>A&&(A.cls==='admin'||A.cls===c),tester=()=>S&&S.diff===3;
function snd(f,d=.12,ty='square',to=0,v=.05){if(!A||!A.set.sound)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),q=ac.createGain(),t=ac.currentTime;o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(q).connect(ac.destination);o.start();o.stop(t+d)}catch(e){}}
function say(t,s=3){$('msg').textContent=t;$('msg').classList.remove('hid');msgT=s}
function pay(n){A.coins=Math.max(0,A.coins+n);if(A.coins>=500&&!A.ach.c500){const q=scene;got('c500')}save()}
/* ===== player sprite, 16x16 ===== */
const F=(c,k,x,y,w,h)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};
function imgOf(src){if(!imgs[src]){const i=new Image();i.src=src;imgs[src]=i}return imgs[src]}
function heldItem(c,k){c.save();c.translate(14,9);
 if(k==='sword'){c.rotate(.6);F(c,'#dfe6f0',-1,-11,3,9);F(c,'#fff',-1,-11,1,9);F(c,'#e8c04a',-3,-2,7,2);F(c,'#5b3a1e',-1,0,3,4)}
 else if(k==='spear'){c.rotate(.5);F(c,'#2f86c4',-1,-12,2,22);c.fillStyle='#5cc0f2';c.beginPath();c.moveTo(0,-20);c.lineTo(3,-12);c.lineTo(5,-9);c.lineTo(0,-8);c.lineTo(-5,-9);c.lineTo(-3,-12);c.fill();F(c,'#17507e',-1,-2,2,2)}
 else if(k==='saw'){F(c,'#f2c12e',-3,-3,6,6);F(c,'#1a1a1a',3,-2,10,4);for(let i=0;i<5;i++)F(c,'#888',3+i*2,(i%2?-3:2),1,1)}
 else if(k==='dagger'){c.rotate(.6);F(c,'#8fe0b0',-1,-7,2,6);F(c,'#333',-2,-1,4,1);F(c,'#222',-1,0,2,3)}
 else if(k==='fist'){F(c,'#2a2430',-2,-2,7,6);F(c,'#b58be0',1,-1,3,3)}
 else if(k==='chain'){for(let i=0;i<4;i++){c.strokeStyle='#c9b6d8';c.lineWidth=1;c.strokeRect(-1+i*2,-1+(i%2),2,2)}c.fillStyle='#e8e0f0';c.beginPath();c.moveTo(7,-3);c.lineTo(15,-1);c.lineTo(7,3);c.fill();F(c,'#5b1a6b',9,-1,2,1)}
 else if(k==='great'){c.rotate(.55);F(c,'#c9d2e6',-2,-17,5,14);F(c,'#fff',-2,-17,2,14);F(c,'#2446c4',-5,-3,11,3);F(c,'#14224a',-1,0,3,5)}
 else if(k==='axe'){c.rotate(.5);F(c,'#5b3a1e',-1,-9,2,14);F(c,'#d63a4a',1,-10,5,6);c.rotate(.9);F(c,'#5b3a1e',-1,-8,2,12);F(c,'#2f5fd0',1,-9,5,6)}
 else if(k==='claw'){for(const q of[-2,1,4]){c.fillStyle='#1b2a5c';c.beginPath();c.moveTo(0,q);c.lineTo(8,q-2);c.lineTo(0,q+2);c.fill()}}
 else if(k==='gun'){F(c,'#222',-1,-2,8,3);F(c,'#222',-1,0,3,4)}
 else if(k==='ray'){F(c,'#3f7fe0',-2,-1,5,4);c.fillStyle='#ff9aa8';c.beginPath();c.arc(4,0,3,0,TAU);c.fill();F(c,'#58e0c0',6,-1,5,2)}
 else if(k==='blaster'){F(c,'#1a1a22',-3,-3,10,7);F(c,'#3fb0ff',6,-2,3,5)}
 else if(k==='taser'){F(c,'#ffd54a',-1,-2,6,3);F(c,'#222',-1,0,3,4);F(c,'#8fe9ff',5,-3,1,1);F(c,'#8fe9ff',6,-1,2,1)}
 c.restore()}
const eyeS=(c,x,y)=>{F(c,'#fff',x,y,5,3);F(c,'#2446c4',x+2,y,2,3);F(c,'#000',x+3,y+1,1,1)};
function sprite(c,o={}){const a=o.acc||A||{skin:{},eq:{}},k=a.skin,q=o.plain?{}:a.eq||{},hero=!o.plain&&!o.shirt&&PIXHERO.get(k.who),cls=hero?'':o.cls??a.cls,is=x=>cls===x||(x==='curse'&&q.eye==='eye'),b=o.bob||0;
 let sh=k.shirt||'#2f6fb0',pa=k.pants||'#5c3a22',ha=k.hair||'#4a3018',sk=k.skin||'#f2c396',bp=k.backpack||'#255a92';if(o.shirt){sh=o.shirt;pa=o.pants}
 if(cls==='gambler'){sh=pa='#15151c';bp='#15151c'}if(cls==='spy'){sh='#3a3f48';pa='#23262c'}if(cls==='assassin'){sh='#26407f';pa='#1a2d5e';ha='#1b2a5c';bp='#14224a'}if(cls==='guardian'){sh=pa='#a83a2c';ha='#1b2a5c';bp='#2446c4'}if(cls==='driver'){sh='#d98a2b';pa='#2f4a7a'}if(cls==='admin'){sh=pa=ha=sk=bp='#0d0d12'}
 c.save();if(o.flip){c.translate(16,0);c.scale(-1,1)}
 if(cls==='strong'){c.translate(8,16);c.scale(1.18,1.12);c.translate(-8,-16)}
 if(hero)PIXHERO.draw(c,{...k,eq:q},b);else{ // a picked character looks the same in every chapter. Without one: the colours, and the clothes of the class
 if(q.back==='wings'){const w=k.wing||'#fff';F(c,w,-4,2-b,4,6);F(c,w,-6,-b,3,4);F(c,w,-3,7,3,3)}
 PIXHERO.behind(c,q,b);if(k.long&&cls!=='admin')F(c,ha,2,0,3,9);
 if(q.hand)deco(c,q.hand);
 F(c,pa,4,11-b,3,5+b);F(c,pa,9,11+b,3,5-b);if(k.skirt&&!o.shirt&&!['gambler','spy','assassin','admin'].includes(cls)){F(c,sk,4,13-b,3,3+b);F(c,sk,9,13+b,3,3-b);F(c,pa,2,11,12,3)}
 F(c,sh,3,5,10,7);
 if(q.shirt==='flame'){F(c,'#ff7a1a',4,10,2,2);F(c,'#ff7a1a',7,8,2,4);F(c,'#ff7a1a',10,9,2,3)}
 if(q.shirt==='suit'){F(c,'#fff',3,5,10,7);F(c,'#111',3,5,3,2);F(c,'#111',10,5,3,2);F(c,'#111',3,10,3,2);F(c,'#111',10,10,3,2);F(c,'#a64bd6',7,7,2,2)}
 if(q.shirt==='binary'){F(c,'#0c1a10',3,5,10,7);for(let i=0;i<7;i++)F(c,'#58e07a',4+(i*3)%8,5+i,1,1)}
 if(cls==='cyborg'){F(c,'#4a4f66',8,5,5,7);F(c,'#58e0a0',9,7,2,1);F(c,'#a64bd6',10,9,2,2);F(c,'#4a4f66',9,11+b,3,5-b)}
 if(cls==='grief'){F(c,'#2a2430',3,5,5,7);F(c,'#2a2430',4,11-b,3,5+b)}
 F(c,sk,4,0,8,6);F(c,ha,3,-1,10,3);
 if(cls==='grief'){F(c,'#2a2430',4,0,4,6);F(c,'#b58be0',9,3,2,3)}
 if(cls==='cyborg'){F(c,'#4a4f66',8,0,5,6);F(c,'#ff4d63',10,3,2,1)}
 if(is('curse')&&cls!=='admin'){F(c,'#fff',7,2,5,3);F(c,'#6a1b9a',9,2,2,3);F(c,'#000',10,3,1,1)}
 else if(cls==='smiley'){F(c,'#222',6,2,1,2);F(c,'#222',10,2,1,2);F(c,'#222',6,4,2,1);F(c,'#222',9,4,2,1);F(c,'#222',8,3,1,1)}
 else if(cls==='admin'){F(c,'#fff',9,3,2,1)}
 else if(cls!=='cyborg')F(c,'#2a2018',9,3,2,2);
 if(cls==='scientist'||cls==='lumberjack'){F(c,'#111',4,2,8,1);F(c,cls==='scientist'?'#9fe7ff':'#f2c12e',8,2,4,3)}
 if(cls==='spy'){F(c,'#17191e',1,-1,14,2);F(c,'#17191e',4,-4,8,3)}
 if(cls==='assassin'){F(c,'#1b2a5c',4,4,8,2);F(c,'#1b2a5c',3,-1,10,3)}
 if(q.hood==='hoodie'){F(c,'#f3eafa',3,-2,5,8);F(c,'#15151c',8,-2,5,3);F(c,'#f3eafa',3,5,10,7);F(c,'#e87fb0',5,7,2,3);F(c,'#111',9,6,1,5);F(c,sk,8,1,4,5);F(c,'#2a2018',9,3,2,2)}
 if(cls==='guardian'){F(c,'#1b2a5c',3,-2,10,5);F(c,'#1b2a5c',2,-6,2,5);F(c,'#1b2a5c',12,-6,2,5);F(c,'#58e0a0',8,2,4,2)}
 if(cls==='berserker'){for(const[x,y]of[[5,1],[6,2],[4,7],[6,8],[8,7],[5,12],[10,13]])F(c,'#e0303f',x,y,2,1);F(c,'#e0303f',9,2,3,3);F(c,'#fff',10,3,1,1)}
 if(cls==='monster'){eyeS(c,6,2);F(c,'#1b2a5c',5,6,6,5);for(let i=0;i<3;i++){F(c,'#fff',5+i*2,6,1,1);F(c,'#fff',6+i*2,10,1,1)}F(c,'#1b2a5c',-2,4,2,2);F(c,'#1b2a5c',-3,7,3,2);F(c,'#1b2a5c',-2,10,2,2);F(c,'#1b2a5c',5,13,1,2);F(c,'#1b2a5c',10,13,1,2)}
 if(cls==='driver'){F(c,'#2446c4',3,-2,10,3);F(c,'#2446c4',11,0,4,1)}
 F(c,bp,0,6,3,5);if(q.back==='pack8'){F(c,'#a64bd6',0,5,3,7);F(c,'#fff',1,6,1,1);F(c,'#fff',1,9,1,1)}if(q.back==='bat')F(c,'#c98a4b',1,1,2,6);
 if(q.head==='crown'){F(c,'#6a1b9a',3,-3,10,3);for(const x of[3,7,11]){F(c,'#6a1b9a',x,-7,2,4);F(c,'#9ff0cf',x,-8,1,2)}F(c,'#9ff0cf',6,-2,1,1);F(c,'#9ff0cf',9,-2,1,1)}
 if(q.head==='cap'){F(c,'#111',2,-2,12,2);F(c,'#111',4,-5,8,3)}
 if(q.head==='horns'){F(c,'#15151c',3,-2,10,3);F(c,'#2a4bd0',4,-1,8,1);F(c,'#fff',3,-6,2,4);F(c,'#fff',11,-6,2,4)}PIXHERO.front(c,q)}
 if(!o.plain&&a.wear!=null&&a.items&&a.items[a.wear]){const it=a.items[a.wear],im=imgOf(it.img),p={head:[3,-9,10,10],shirt:[3,5,10,7],backpack:[-3,4,7,9],hand:[-7,0,10,14]}[it.at];if(im.complete&&im.width)c.drawImage(im,...p)}
 if(cls==='gambler'&&!o.held){F(c,'#ffd54a',13,1-Math.abs(Math.sin(now*3))*4,2,3)}
 if(o.held)heldItem(c,o.held);
 c.restore()}
function pic(w,h,s,fn){const c=document.createElement('canvas');c.width=w*s;c.height=h*s;const q=PIXL(c,s);q.scale(s,s);fn(q);q.end();return c}
/* run a test for every player on this screen */
const each=f=>{const r0=room,s0=scene;for(const q of LP.slice()){if(q.down>0)continue;P=q;f();if(room!==r0||scene!==s0)break}P=LP[0]};
const maxHp=()=>(P.awT>0?15:has('assassin')||has('guardian')?10:has('driver')?8:7)+(P.xh||0)+(has('strong')?2:0);
const shake=n=>{if(A&&A.set.shake)shk=Math.max(shk,n)};
const puff=(x,y,c,n=10,v=70)=>{for(let i=0;i<n&&fxp.length<400;i++)fxp.push({x,y,vx:R(-v,v),vy:R(-v,v/2),t:R(.3,.8),c,s:R(2,5)})};
/* ===== rooms ===== */
function exit(x,y,w,h,to,px,py,lock){return{x:x*T,y:y*T,w:w*T,h:h*T,to,px:px*T,py:py*T,lock}}
function keep(){save();drawInv()}
function search(k,i){const a={l:'lo',d:'do',t:'to'}[k];S[a]|=1<<i;let v=S[k][i];snd(300,.08);const gm=has('gambler');
 if(k==='l'&&Math.random()<1/8e6){S.phone=1;keep();paper('phone');return}
 if((v===10||(v===11&&gm))&&!S.key){S.key=1;say('You found a KEY!');snd(700,.3,'triangle',1400)}
 else if((v===12||(v===13&&gm))&&!S.paper){S.paper=1;keep();paper('paper');return}
 else if((v===14||(v===15&&gm))&&!S.codeOn){S.codeOn=1;got('code');say('A number is scratched inside: '+S.code,6);snd(700,.3,'triangle',1400)}
 else if(has('monster')&&P.rv>0&&k!=='t'&&Math.random()<.3){P.rv=0;say('You found a HEART STONE! All 5 lives are back.')}
 else if(v>=10){v=RI(2,5);pay(v);say('+'+v+' ECOH Coins')}
 else if(v){pay(v);say('+'+v+' ECOH Coins');snd(900,.1,'square',1300)}else say('Empty.',1.2);
 keep()}
function wall(x,y){const r=room,m=9;for(const[a,b]of[[-m,-3],[m,-3],[-m,8],[m,8]]){const X=x+a,Y=y+b;
  if(r.maze){const i=Math.floor(X/T/r.z),j=Math.floor(Y/T/r.z);if(!r.maze[j]||r.maze[j][i]!==0)return true;continue}
  const inEx=r.ex.some(e=>X>=e.x-4&&X<=e.x+e.w+4&&Y>=e.y-4&&Y<=e.y+e.h+4);
  if(!inEx&&(X<T*.8||Y<T*.95||X>(r.w-.8)*T||Y>(r.h-.8)*T))return true;if(X<2||Y<2||X>r.w*T-2||Y>r.h*T-2)return true;
  for(const s of r.sol)if(X>s[0]&&X<s[0]+s[2]&&Y>s[1]&&Y<s[1]+s[3])return true}return false}
const shotWall=(x,y)=>x<T*.5||y<T*.5||x>(room.w-.5)*T||y>(room.h-.5)*T||(room.maze&&wall(x,y));
function targets(){const a=[...en];if(B&&B.on)a.push(B);return a}
function hit(e,d,src){if(has('curse')&&P.hp<=1)d*=3;e.hp-=d;e.hf=.15;nums.push({x:e.x+R(-8,8),y:e.y-(e.tall||40),t:.8,s:'-'+d,c:d>=5?'#ffd54a':'#fff'});snd(180,.07,'square',90);
 if(d>=10)got('hit10');if(src!=='sword'){clean=false;S.impure=1}
 if(MP&&e===B){MP.d+=d;return}
 if(e.hp<=0&&!e.dead){e.dead=1;if(e===B)bossDie();else{if(MP&&e.id){MP.kills.push(e.id);MP.dead.add(MP.f+e.id)}puff(e.x,e.y-20,e.c||'#58e0a0',16);en=en.filter(q=>q!==e);found(e)}}}
/* a beaten monster: 0 or 1 coin (js/shared.js). Online everybody in the fight gets their own chance, also when a friend beats it: fallen(id) */
function found(e){if(PIXUI.drop(DK[S.diff],e.x,e.y-(e.tall||40)/2))pay(0)}
function fallen(id){const e=en.find(q=>q.id===id);if(e){en=en.filter(q=>q!==e);found(e)}}
/* the lives to show: in normal mode also the extra ones */
const allLives=()=>S.diff===1?PIXUI.total(S.lives):S.lives;
function near(r){let b=null,bd=r;for(const e of targets()){const d=hyp(e.x-P.x,e.y-P.y);if(d<bd){bd=d;b=e}}return b}
function aim(){const t=near(700);let dx=P.fx,dy=P.fy;if(t){dx=t.x-P.x;dy=t.y-(t.tall||0)*.3-P.y+8}const m=hyp(dx,dy)||1;return[dx/m,dy/m]}
const GUN=()=>has('cyborg')?['blaster',3,1]:has('spy')?['gun',2,1]:has('alien')?['ray',2,2]:null;
function shoot(){const w=GUN();if(!w||cdG>0||scene!=='play')return;cdG=w[2];const[a,b]=aim();P.fx=a||P.fx;swing(w[0],a,b);sh.push({k:w[0],d:w[1],x:P.x+a*14,y:P.y-8+b*14,vx:a*420,vy:b*420,pierce:w[0]!=='gun',hit:new Set()});snd(w[0]==='gun'?240:900,.15,'sawtooth',80)}
function nade(){if(S.nade<1||scene!=='play')return;S.nade--;const t=near(400),tx=t?t.x:P.x+P.fx*110,ty=t?t.y:P.y+P.fy*110;hz.push({k:'nade',x:P.x,y:P.y,sx:P.x,sy:P.y,tx,ty,t:0});pads()}
function skill(){if(scene!=='play'||cdS>0)return;
 const cs0=['assassin','berserker','driver'].some(has);if(W==='spear'||(S.spear&&!cs0)){cdS=12;ice=1.2;snd(1200,.5,'triangle',300);shake(4);for(const e of targets()){if(Math.abs(e.x-P.x)<1.5*T+(e.r||14)&&Math.abs(e.y-(e.tall||0)*.2-P.y)<1.5*T+(e.r||14)){hit(e,5,'ice');if(!(MP&&e===B))e.frz=1.5}}}
 else if(has('assassin')){cdS=8;const[a,b]=aim(),q=Math.atan2(b,a);for(const o of[-.22,0,.22])sh.push({k:'knife',d:2,p:1,x:P.x,y:P.y-8,vx:Math.cos(q+o)*330,vy:Math.sin(q+o)*330,hit:new Set()})}
 else if(has('berserker')){cdS=15;shake(5);snd(120,.5,'sawtooth',60);let n=0;for(const e of targets())if(hyp(e.x-P.x,e.y-P.y)<170+(e.r||0)){e.bl=8;n++;puff(e.x,e.y-30,'#e0303f',14)}say(n?'BLOOD RAGE!':'Nobody is close enough.',1.5)}
 else if(has('driver')){cdS=12;const a=P.fx<0?-1:1;shake(6);snd(140,.7,'sawtooth',60,.07);swing('truck',a,0);sh.push({k:'truck',d:5,x:P.x+a*30,y:P.y-8,vx:a*330,vy:0,pierce:1,wide:26,hit:new Set()})}
 else say('You need the Spear of Justice for a skill.',2)}
function pot(k){if(scene!=='play')return;if(k===1){if(S.ph<1||P.hp>=maxHp())return;S.ph--;P.hp=maxHp();say('Healed!',1.2)}else{if(S.ps<1||P.spd>0)return;S.ps--;P.spd=10;say('Speed for 10 seconds!',1.5)}snd(500,.3,'triangle',1000);keep();pads()}
function hurt(n){if(P.inv>0||scene!=='play'||tester())return;P.hp-=n;P.inv=1.2;shake(5);puff(P.x,P.y-8,'#ff5a6e',8);snd(140,.25,'sawtooth',60,.07);if(P.hp<=0)die()}
function startBoss(p){const cx=10*T;clean=p===0||clean;if(p===0&&S.done){S.done=0;S.impure=0}
 if(p===0){B={k:0,x:cx,y:4.4*T,hp:50,r:46,tall:120,ax:[R(10,24),R(30,55)],c:'#58e0a0'};got('found');say('CTHULHU wakes up!')}
 if(p>=1)corpse=corpse||{x:8.2*T,y:4.3*T,spike:1};
 if(p===1){B={k:1,x:12.4*T,y:4.5*T,hp:50,r:26,tall:90,c:'#8fdc4a'}}
 if(p===2){B={k:2,x:cx,y:4.6*T,hp:60,r:30,tall:110,c:'#ff6b5e',kt:2.4};corpse=null;
  if(has('smiley'))ally=[{k:'g',a:0,t:1},{k:'m',a:3,t:2}]}
 Object.assign(B,{mh:B.hp,on:1,t:0,w:1.2,q:[],n:0,hf:0,ox:B.x});LP.forEach(q=>{q.hp=maxHp();q.down=0});cdS=0;pads()}
const rx=()=>R(2.2,17.8)*T,ry=()=>R(3.6,11.2)*T,away=(d=70)=>{for(let i=0;i<20;i++){const x=rx(),y=ry();if(hyp(x-P.x,y-P.y)>d)return[x,y]}return[rx(),ry()]};
const add=(k,x,y,o)=>hz.push(Object.assign({k,x,y,t:0},o)),later=(t,f)=>B.q.push([B.t+t,f]);
function boss(dt){const b=B;b.t+=dt;b.hf-=dt;if(!b.follow)b.w-=dt;if(b.frz>0){b.frz-=dt;b.t-=dt;b.w+=dt;return}
 if(b.k===0)b.x=b.ox+Math.sin(b.t*.5)*70;if(b.k===2)b.x=b.ox+Math.sin(b.t*.7)*110;
 if(b.follow)return;
 const go=b.q.filter(q=>b.t>=q[0]);b.q=b.q.filter(q=>b.t<q[0]);go.forEach(q=>q[1]());
 if(b.k===0){if(b.ax.length&&b.t>b.ax[0]){b.ax.shift();const q=pickT();sp('axe',q.x,q.y,{},q);say('THE AXE!',1.2)}
  if(b.w<=0){b.w=5;b.n++;if(b.n%2){for(let i=0;i<2;i++){const[x,y]=away(110);sp('tor',x,y,{vx:R(-1,1),vy:R(-1,1)})}}
   else for(let i=0;i<3;i++)later(i*.35,()=>{const q=pickT();i?sp('las',rx(),ry()):sp('las',q.x,q.y)});
   if(b.n%2===0&&en.length<3){const[x,y]=away(120);spE(mkE('mini',x,y));puff(x,y-20,'#58e0a0',14)}}}
 if(b.k===1&&(b.lz=(b.lz===undefined?2:b.lz)-dt)<=0){b.lz+=2;b.le=b.le===6?-6:6;sp('lzr',b.x+b.le,b.y-79)}
 if(b.k===1&&b.w<=0){b.w=10;b.n++;
  for(let i=0;i<3;i++)later(R(0,8),()=>{const[x,y]=away(60);sp('worm',x,y)});
  for(let i=0;i<8;i++)later(R(0,8.5),()=>{const[x,y]=away(130);spE(mkE('bomb',x,y))});
  for(let i=0;i<2;i++)later(R(1,8.5),()=>{const q=pickT();sp('anc',q.x+R(-30,30),q.y+R(-20,20))});
  for(let i=0;i<3;i++)later(R(0,8),()=>{const[x,y]=away(50);sp('head',x,y,{sx:b.x,sy:b.y-60})})}
 if(b.k===2){if(b.w<=0){b.w=5;b.n++;
   for(let i=0;i<5;i++)sp('blob',rx(),ry(),{s:RI(0,3)});
   for(let i=0;i<3;i++)later(R(0,3.4),()=>{const[x,y]=away(40);sp('pil',x,y,{f:Math.random()<.5?-1:1})});
   for(let i=0;i<2;i++)later(R(0,4),()=>{const q=pickT();sp('cloud',q.x+R(-50,50),q.y+R(-40,40))});
   for(let i=0;i<2;i++)later(R(.3,3.5),()=>{const[x,y]=away(60);sp('eye',x,y)})}
  b.kt-=dt;if(b.kt<=0){b.kt=3.4;const q=pickT(),dx=q.x-b.x,dy=q.y-(b.y-40),m=hyp(dx,dy)||1;sp('kn',b.x,b.y-40,{vx:dx/m,vy:dy/m},q)}}}
const inR=(x,y,w,h)=>P.x+7>x&&P.x-7<x+w&&P.y+7>y&&P.y-5<y+h;
const seg=(ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,u=cl(((P.x-ax)*dx+(P.y-ay)*dy)/(dx*dx+dy*dy||1));return hyp(P.x-ax-dx*u,P.y-ay-dy*u)};
/* ===== drawing ===== */
const blob=(c,pts,x,y)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(x+p[0],y+p[1]):c.moveTo(x+p[0],y+p[1]));c.closePath();c.fill()};
const ell=(c,k,x,y,a,b)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()};
const line=(c,k,w,...p)=>{c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();for(let i=0;i<p.length;i+=2)i?c.lineTo(p[i],p[i+1]):c.moveTo(p[i],p[i+1]);c.stroke()};
const star=(c,x,y,r,n,k)=>{c.fillStyle=k;c.beginPath();for(let i=0;i<n*2;i++){const a=i/n*Math.PI+.3,q=i%2?r*.55:r*(1+.25*Math.sin(i*5));i?c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q):c.moveTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fill()};
const goo=(c,x,y,r,k)=>{ell(c,k,x,y,r,r*.6);ell(c,k,x-r*.6,y+r*.25,r*.45,r*.3);ell(c,k,x+r*.65,y+r*.2,r*.4,r*.28);ell(c,'rgba(255,255,255,.25)',x-r*.2,y-r*.2,r*.3,r*.12)};
const eye=(c,x,y,w,h,iris='#5b1a8b',lid='#fff')=>{c.fillStyle=lid;c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x,y-h*2,x+w,y);c.quadraticCurveTo(x,y+h*2,x-w,y);c.fill();ell(c,iris,x,y,h*.8,h*.9);ell(c,'#000',x,y,h*.4,h*.5);F(c,'#fff',x+h*.15,y-h*.5,Math.max(1,h*.25),Math.max(1,h*.25))};
const chain=(c,x0,y0,x1,y1,k='#c9b6d8',s=7)=>{const n=Math.max(1,Math.floor(hyp(x1-x0,y1-y0)/s)),a=Math.atan2(y1-y0,x1-x0);c.strokeStyle=k;c.lineWidth=2;for(let i=0;i<=n;i++){c.beginPath();c.ellipse(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,i%2?4:4,i%2?1.4:3,a,0,TAU);c.stroke()}};
const knife=(c,x,y,a,s=1)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.fillStyle='#e9e4f5';blob(c,[[-2,-5],[18,-4],[27,1],[18,5],[-2,5]],0,0);c.strokeStyle='#2c0f4a';c.lineWidth=1.5;c.stroke();for(const q of[4,11,18])eye(c,q,0,3,1.6);c.restore()};
const torch=(c,x,y)=>{F(c,'#b8862c',x-3,y,6,30);F(c,'#111',x-3,y,1,30);for(let i=0;i<3;i++){const f=Math.sin(now*9+i*2)*3;ell(c,['#2fae78','#58e0a0','#c8ffe2'][i],x+f*.4,y-6-i*4,11-i*3.4,16-i*4+f)}};
const tone=(k,m)=>'#'+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(k.substr(i,2),16)*m)).toString(16).padStart(2,'0')).join('');
function bricks(k,x,y,w,h){const d=tone(k,.5),l=tone(k,1.5),a=Math.max(x,cam.x-16),b=Math.min(x+w,cam.x+VW+16);for(let j=0;j*8<h;j++){const Y=y+j*8;if(Y<cam.y-8||Y>cam.y+VH)continue;F(g,l,a,Y,b-a,2);if(j*8+6<h)F(g,d,a,Y+6,b-a,2);for(let X=x+(j%2?8:0)+Math.max(0,Math.floor((a-x)/16)*16);X<b;X+=16)F(g,d,X,Y,2,Math.min(8,y+h-Y))}}
function floor(r){const a=r.c,x0=Math.max(0,Math.floor(cam.x/T)),y0=Math.max(0,Math.floor(cam.y/T)),x1=Math.min(Math.ceil(r.w),Math.ceil((cam.x+VW)/T)+1),y1=Math.min(Math.ceil(r.h),Math.ceil((cam.y+VH)/T)+1);
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const k=a[(x+y)%2];g.tile(PIXL.tile(r.maze?'road':'stone',(x*7+y*13)%23,[k,tone(k,.8),tone(k,1.16)]),x*T,y*T)}
 if(r.maze)return;const W2=r.w*T,H2=r.h*T;F(g,r.wall,0,0,W2,T*.8);F(g,r.wall,0,0,T*.7,H2);F(g,r.wall,W2-T*.7,0,T*.7,H2);F(g,r.wall,0,H2-T*.6,W2,T*.6);bricks(r.wall,0,0,W2,T*.8);bricks(r.wall,0,T*.8,T*.7,H2-T*1.4);bricks(r.wall,W2-T*.7,T*.8,T*.7,H2-T*1.4);bricks(r.wall,0,H2-T*.6,W2,T*.6);F(g,'rgba(255,255,255,.1)',0,T*.8-3,W2,3);F(g,'rgba(0,0,0,.28)',T*.7,T*.8,W2-T*1.4,7)}
function door(e,k='#05020a',lab){F(g,'#000',e.x-3,e.y-3,e.w+6,e.h+6);F(g,k,e.x,e.y,e.w,e.h);if(k!=='#05020a'){F(g,'#ffd54a',e.w>e.h?e.x+e.w-10:(e.x<60?e.x+e.w-6:e.x+1),e.w>e.h?e.y+e.h/2:e.y+e.h/2,5,9)}if(lab){const L=e.x<60;label(lab,L?e.x+e.w+6:e.x>room.w*T-60?e.x-6:e.x+e.w/2,e.w>e.h?(e.y<60?e.y+e.h+15:e.y-6):e.y+e.h/2+5,e.w>e.h?'center':L?'left':'right')}}
function label(s,x,y,al='center',k='#cfe',z=14){g.font=z+'px VT323,monospace';g.textAlign=al;g.fillStyle='#000';g.fillText(s,x+1,y+1);g.fillStyle=k;g.fillText(s,x,y);g.textAlign='left'}
function dMain(r){door(r.ex[0],'#05020a','« LEFT HALL');door(r.ex[1],'#05020a','RIGHT HALL »');
 star(g,5*T,4*T,24,7,'#0c0612');star(g,13.5*T,3*T,28,7,'#0c0612');star(g,12*T,8.4*T,26,6,'#0c0612');
 goo(g,4.2*T,2.4*T,26,'#4fd08f');for(let i=0;i<6;i++)ell(g,'#c79a1e',4.2*T+Math.cos(i*1.05)*12,2.2*T+Math.sin(i*1.05)*9,6,4);ell(g,'#3b2412',4.2*T,2.2*T,4,3);
 goo(g,11.6*T,5.8*T,20,'#4fd08f');g.fillStyle='#c79a1e';blob(g,[[-9,4],[0,-18],[9,4],[4,1],[0,7],[-4,1]],11.6*T,5.7*T);
 for(const[x,y]of[[10,2.2],[7,6.4],[9.6,5]]){g.fillStyle='#3f9bd8';blob(g,[[-6,-7],[6,-5],[1,9]],x*T,y*T)}
 F(g,'#7a5230',6.9*T,2.1*T,22,30);F(g,'#f4c24a',7.1*T,2.3*T,12,16);F(g,'#2f6fb0',8*T,1.6*T,24,9);
 line(g,'#111',3,3*T,7.6*T,3.4*T,8*T,3*T,8.5*T,3.7*T,8.1*T,4*T,8.6*T,3.6*T,7.7*T);
 torch(g,15*T,5.4*T);line(g,'#b8862c',5,2.2*T,6.6*T,3.4*T,7.1*T);
 g.fillStyle='#0b0010';blob(g,[[0,-24],[5,-6],[8,0],[2,6],[4,24],[-5,6],[-8,0],[-2,-6]],8.4*T,8.8*T);g.strokeStyle='#d04bff';g.lineWidth=2;g.stroke()}
function dLeft(r){door(r.ex[0],'#05020a','SCHOOL HALL');door(r.ex[1],'#6b3b30','LEFT ROOM');door(r.ex[2],'#6b3b30','RIGHT ROOM');
 for(let i=0;i<16;i++){const L=i<8,x=L?T:11*T,y=(4.5+(i%8)*1.125)*T,o=S.lo>>i&1;F(g,'#000',x-2,y-1,2*T+4,36);F(g,L?'#d6474f':'#2446c4',x,y+1,2*T,32);F(g,'rgba(255,255,255,.16)',x,y+1,2*T,4);if(o){F(g,'#100618',x+5,y+6,2*T-10,23);F(g,L?'#8f2a34':'#15308f',L?x+2*T-4:x-4,y+5,8,25)}else{for(let k=0;k<3;k++)F(g,'rgba(0,0,0,.35)',x+14,y+9+k*5,22,2);F(g,'#ffd54a',L?x+2*T-10:x+5,y+15,5,7)}}
 star(g,6*T,6.2*T,38,9,'#140b1c');goo(g,9*T,4.2*T,24,'#4fd08f');g.fillStyle='#c79a1e';blob(g,[[-10,3],[-2,-18],[9,-4],[4,6]],8.8*T,4*T);
 F(g,'#f2f2ff',7.3*T,3*T,46,9);F(g,'#f2c12e',6.6*T,10*T,20,14);F(g,'#222',7.2*T,10.1*T,16,5);F(g,'#e8c04a',8.2*T,8.7*T,40,5);F(g,'#111',8.2*T,8.5*T,40,3);F(g,'#222',8.4*T,11*T,24,14);F(g,'#e2555f',4.1*T,10*T,20,16);line(g,'#7a4d26',5,8.8*T,7*T,9.1*T,8*T,9.2*T,9*T);ell(g,'#c79a1e',8.8*T,6.8*T,13,16)}
function dClass(r){door(r.ex[0],'#6b3b30','LEFT HALL');const o=S.btn;F(g,'#000',4*T-3,T-3,8*T+6,T*.75+6);F(g,'#1a0f0a',4*T,T,8*T,T*.75);
 if(o){F(g,'#1f7a50',4*T,T,2.6*T,T*.75);F(g,'#1f7a50',9.4*T,T,2.6*T,T*.75);if(!S.note){F(g,'#f1e8cf',7.6*T,T+3,24,18);for(let i=0;i<3;i++)F(g,'#555',7.6*T+4,T+7+i*4,16,1)}}else{F(g,'#1f7a50',4*T,T,8*T,T*.75);label('2 + 2 = 8',8*T,T+17,'center','#d8ffe8')}
 for(let i=0;i<9;i++){const x=(2+(i%3)*4.6)*T,y=(4.2+Math.floor(i/3)*2.8)*T,q=S.do>>i&1;F(g,'#000',x-3,y-3,2.4*T+6,1.1*T+6);F(g,'#c98f1c',x,y,2.4*T,1.1*T);F(g,'#e0ab3a',x,y,2.4*T,5);F(g,'#8a5f10',x,y+1.1*T-7,2.4*T,7);if(q)F(g,'#2b1a05',x+24,y+1.1*T-6,28,6)}
 F(g,'#111',1.62*T,4.45*T,12,14);F(g,S.btn?'#5a2a2a':'#ff5a5a',1.42*T,4.62*T,8,7)}
function dToilet(r){door(r.ex[0],'#6b3b30','LEFT HALL');
 for(let i=0;i<5;i++){const x=(1+i*2.5)*T,y=6.6*T;F(g,'#000',x-2,y-2,2.5*T+2,2.4*T+2);F(g,'#b9d3d6',x+1,y,2.5*T-4,2.4*T);F(g,'#8fb0b5',x+1,y,2.5*T-4,6);ell(g,'#fff',x+1.25*T,y+1.1*T,16,19);ell(g,S.to>>i&1?'#3a5a60':'#6fc3d6',x+1.25*T,y+1.05*T,10,12);F(g,'#fff',x+1.25*T-15,y+1.6*T,30,12)}
 for(let i=0;i<4;i++){const x=(14+i*1.2)*T;F(g,'#222',x,7.9*T,30,12);F(g,'#e9f4f5',x+2,8.2*T,26,20);ell(g,'#7fb9c4',x+15,8.5*T,9,6)}
 const e=r.ex[1],x=e.x+e.w/2,y=e.y+e.h;for(let i=0;i<3;i++){g.fillStyle=['#0a0a12','#5b2a7a','#0a0a12'][i];g.beginPath();g.arc(x,y,42-i*10,Math.PI,0);g.fill()}
 if(!S.sec){F(g,'#ffd54a',x-8,y-24,16,13);g.strokeStyle='#ffd54a';g.lineWidth=3;g.beginPath();g.arc(x,y-24,6,Math.PI,0);g.stroke()}label(S.sec?'SECRET ROOM':'LOCKED',x,y-48,'center','#ffd54a');
 const G=r.ghost;if(G.a>0){g.globalAlpha=G.a;const s=Math.sin(now*2)*2;g.fillStyle='#050208';g.beginPath();g.moveTo(G.x-9,.7*T);g.quadraticCurveTo(G.x-8,G.y+4,G.x-32,G.y+32+s);g.lineTo(G.x+32,G.y+32-s);g.quadraticCurveTo(G.x+8,G.y+4,G.x+9,.7*T);g.fill();ell(g,'#fff',G.x-8,G.y+20,4,3);ell(g,'#fff',G.x+9,G.y+20,4,3);g.globalAlpha=1}}
function dSecret(r){door(r.ex[0],'#05020a','RIGHT ROOM');const x=6.5*T,y=4.2*T;g.fillStyle='rgba(92,192,242,.14)';g.beginPath();g.ellipse(x,y+30,120,60,0,0,TAU);g.fill();
 g.fillStyle='#7c8bb0';blob(g,[[-46,48],[-34,14],[34,14],[46,48]],x,y);F(g,'#566389',x-46,y+44,92,6);F(g,'#333c5a',x-38,y-6,6,20);F(g,'#333c5a',x+32,y-6,6,20);F(g,S.spear?'#1a2440':'rgba(150,220,255,.35)',x-30,y-22,60,36);g.strokeStyle='#cfe9ff';g.lineWidth=2;g.strokeRect(x-30,y-22,60,36);
 if(!S.spear){g.save();g.translate(x-18,y-12);g.rotate(1.1);g.translate(-14,-9);g.scale(1.1,1.1);heldItem(g,'spear');g.restore()}}
function dRight(r){F(g,'#e0525c',8.4*T,3.2*T,3.2*T,9.8*T);F(g,'#a8323e',8.4*T,3.2*T,5,9.8*T);F(g,'#a8323e',11.6*T-5,3.2*T,5,9.8*T);door(r.ex[0],'#05020a');
 for(const x of[1.5,15]){F(g,'#000',x*T-3,1.4*T-3,3.6*T+6,1.3*T+6);F(g,'#c98f1c',x*T,1.4*T,3.6*T,1.3*T);F(g,'#e0ab3a',x*T,1.4*T,3.6*T,6)}
 line(g,'#b8862c',5,5.2*T,5*T,4.8*T,6.6*T);for(let i=-2;i<3;i++)line(g,'#111',2,4.8*T,6.6*T,4.6*T+i*5,7.1*T);F(g,'#2fae8a',14*T,6.4*T,26,18);star(g,14.4*T,6.7*T,7,5,'#0c3b2c');
 if(B&&B.on&&B.k===2){g.save();g.globalAlpha=.8;label('"You think I die?"',10*T,9.6*T,'center','#1a0610');g.restore()}torch(g,2*T,8*T);torch(g,18*T,8*T)}
function dMaze(r){const z=r.z*T,x0=Math.max(0,Math.floor(cam.x/z)),y0=Math.max(0,Math.floor(cam.y/z));for(let j=y0;j<r.maze.length&&j*z<cam.y+VH;j++)for(let i=x0;i<r.maze.length&&i*z<cam.x+VW;i++)if(r.maze[j][i]){F(g,'#a8922c',i*z,j*z,z+1,z+1);F(g,'#bfa83a',i*z,j*z,z+1,z-12);for(let k=0;k<3;k++)F(g,'rgba(0,0,0,.07)',i*z+8+k*16,j*z,4,z-12)}else if((i*3+j*5)%7===0)F(g,'#fffbe0',i*z+16,j*z+20,20,9);const e=r.ex[0];F(g,'#17694a',e.x,e.y,e.w,e.h);label('EXIT',e.x+e.w/2,e.y+21,'center','#fff')}
/* bosses */
function dCthulhu(c,x,y,o={}){const s=o.s||1,d=o.dead,w=Math.sin(now*2)*(d?0:1);c.save();c.translate(x,y);c.scale(s,s);if(d)c.rotate(.12);const G1=o.hf>0?'#fff':d?'#3d8f6a':'#4fd08f',V=o.hf>0?'#fff':'#3f1b63';
 ell(c,'rgba(0,0,0,.35)',0,2,60,14);c.fillStyle=V;blob(c,[[-18,-84],[-70,-112+w*6],[-62,-80],[-86,-62+w*6],[-56,-52],[-20,-44]],0,0);blob(c,[[18,-84],[70,-112+w*6],[62,-80],[86,-62+w*6],[56,-52],[20,-44]],0,0);
 for(const q of[-1,1])line(c,G1,16,q*16,-30,q*22,-14,q*(30+w*2),-2);for(const q of[-1,1]){line(c,G1,13,q*24,-72,q*48,-58+w*4,q*52,-34+w*6,q*(62),-28+w*8)}
 c.fillStyle=G1;blob(c,[[-30,-84],[30,-84],[26,-20],[-26,-20]],0,0);ell(c,G1,0,-98,29,27);c.fillStyle='#6a1b9a';blob(c,[[-24,-116],[-34,-140],[-12,-122]],0,0);blob(c,[[24,-116],[34,-140],[12,-122]],0,0);
 for(let i=0;i<9;i++)line(c,V,3,-22+i*5.4,-74+(i%3)*8,-21+i*5.2,-60+(i%3)*8);for(let i=0;i<7;i++)line(c,V,3,-16+i*5.4,-46+(i%2)*9,-16+i*5.4,-34+(i%2)*9);
 if(d){line(c,'#111',3,-16,-104,-8,-98);line(c,'#111',3,-8,-104,-16,-98);line(c,'#111',3,8,-104,16,-98);line(c,'#111',3,16,-104,8,-98)}else{ell(c,'#ffd54a',-12,-101,7,5);ell(c,'#ffd54a',12,-101,7,5);F(c,'#000',-13,-105,3,8);F(c,'#000',11,-105,3,8)}
 for(let i=-2;i<3;i++)line(c,i%2?'#3aa873':G1,7,i*8,-88,i*9+w*2*i,-76,i*10-w*3,-64+Math.abs(i)*-3);c.restore()}
function dMini(c,x,y,o={}){const w=Math.sin(o.ph||now*4)*4,G1=o.hf>0?'#fff':o.k||'#4fd08f';c.save();c.translate(x,y);c.scale(o.s||1,o.s||1);ell(c,'rgba(0,0,0,.3)',0,0,20,6);line(c,G1,8,-6,-26,-8+w,-12,-12+w,-2);line(c,G1,8,6,-26,8-w,-12,4-w,-1);line(c,G1,7,-10,-52,-22,-44,-26,-30+w,-30,-28);line(c,G1,7,10,-52,22,-46,24,-34-w,30,-46);c.fillStyle=G1;blob(c,[[-13,-62],[13,-62],[11,-24],[-11,-24]],0,0);c.fillStyle='#6a1b9a';blob(c,[[-11,-60],[-13,-74],[-3,-62]],0,0);blob(c,[[11,-60],[13,-74],[3,-62]],0,0);for(let i=-2;i<3;i++)line(c,'#3f1b63',2,i*4,-50+(i%2)*5,i*4,-38);F(c,'#fff',-7,-57,4,4);F(c,'#fff',3,-57,4,4);c.restore()}
function dGhost(c,x,y){c.fillStyle='#050208';blob(c,[[-5,-40],[5,-40],[8,-16],[20,0],[-20,0],[-8,-16]],x,y);ell(c,'#fff',x-5,y-9,3,2);ell(c,'#fff',x+5,y-9,3,2)}
/* KuanTaDo: plain white eyes, no pupils */
function dKuan(c,x,y,o={}){const w=Math.sin(now*5)*(o.walk?5:1.5),L=o.hf>0?'#fff':'#8fdc4a',V=o.hf>0?'#fff':'#8a5fc0',Q=o.hf>0?'#fff':'#1f9a7a';c.save();c.translate(x,y);ell(c,'rgba(0,0,0,.35)',0,1,26,7);
 for(const q of[-1,1]){line(c,V,11,q*8,-36,q*(10+w*.4*q),-12);c.fillStyle=L;blob(c,[[-8,0],[-10,-8],[-3,-6],[0,-13],[4,-6],[10,-8],[9,1]],q*11+w*.4,0);line(c,V,10,q*16,-62,q*28,-44+w)}ell(c,L,-30,-40+w,6,6);ell(c,'#7fd0ff',30,-40-w*.2,6,6);
 c.fillStyle=Q;blob(c,[[-18,-68],[18,-68],[17,-34],[12,-38],[8,-30],[3,-37],[-3,-29],[-8,-37],[-13,-31],[-17,-36]],0,0);
 c.fillStyle=L;blob(c,[[-13,-80],[-22,-104],[-12,-96],[-8,-108],[-2,-96],[4,-110],[9,-97],[20,-106],[14,-80]],0,0);ell(c,L,0,-78,14,12);ell(c,'#fff',-6,-79,5,5);ell(c,'#fff',6,-79,5,5);c.restore()}
function dMerch(c,x,y,o={}){const w=Math.sin(now*3)*3,K=o.hf>0?'#fff':'#26222e',E=1;c.save();c.translate(x,y+(o.lift||0));ell(c,'rgba(0,0,0,.35)',0,0,28,8);
 F(c,K,-17,-40,14,38);F(c,K,3,-40,14,38);eye(c,-10,-20,6,3);eye(c,10,-20,6,3);F(c,o.hf>0?'#fff':'#e8605a',-20,-80,40,42);eye(c,0,-60,12,6);eye(c,-12,-73,5,2.5);eye(c,11,-46,5,2.5);
 c.save();c.translate(-22,-74);c.rotate(.35+w*.02);F(c,K,-12,0,13,36);eye(c,-6,18,5,3);c.restore();c.save();c.translate(22,-74);c.rotate(-.4-w*.02);F(c,K,0,0,13,36);eye(c,6,18,5,3);c.restore();
 F(c,'#f2c12e',-13,-104,26,23);eye(c,0,-92,10,6);F(c,'#e0a81a',-25,-110,50,7);F(c,'#f2c12e',-12,-123,24,14);eye(c,0,-116,7,3);
 chain(c,-20,-78,20,-44);chain(c,-20,-46,-34,-36);chain(c,20,-50,38,-30+w);if(!o.noknife)knife(c,-36,-38,2.4+w*.03,1);c.restore()}
function warn(k,x,y,a,b,p){g.fillStyle='rgba(255,70,95,'+(.14+.26*p)+')';g.strokeStyle='#ff5a6e';g.lineWidth=2;g.beginPath();if(k==='e')g.ellipse(x,y,a,b,0,0,TAU);else g.rect(x-a,y-b,a*2,b*2);g.fill();g.stroke()}
function dTruck(x,y,f){g.save();g.translate(x,y);if(f)g.scale(-1,1);F(g,'#b8323f',-44,-26,52,32);F(g,'#8f2430',-44,-2,52,8);F(g,'#e8e2f0',10,-18,24,24);F(g,'#7fd0ff',18,-14,12,10);F(g,'#ffd54a',32,0,4,5);for(const q of[-32,-6,22]){ell(g,'#111',q,8,8,8);ell(g,'#999',q,8,3,3)}g.restore()}
function aura(x,y){for(let i=0;i<10;i++){const a=now*3+i*.63,q=18+Math.sin(now*6+i)*6;F(g,i%2?'#e0303f':'#15060a',x+Math.cos(a)*q-2,y-6+Math.sin(a)*q*1.1-4,5,9)}}
function dPlayer(x,y,o={}){if(P.awT>0)aura(x,y);g.save();g.translate(Math.round(x/2)*2-16,Math.round(y/2)*2-24);g.scale(2,2);sprite(g,Object.assign({flip:P.fx<0,bob:P.mv?Math.round(Math.sin(P.ph)):0,held:chv?null:{sword:'sword',spear:'spear',saw:'saw',dagger:'dagger',fist:'fist',chain:'chain',great:'great',axe:'axe',claw:'claw'}[W]},o));g.restore()}
function view(){const w=innerWidth,h=innerHeight,d=devicePixelRatio||1;por=h>w;scl=Math.min(w/360,h/(por?560:330))*(A?A.set.zoom:1);
 /* one big pixel = 2 game units = a whole number of screen pixels, so all pixels are the same size */
 scl=Math.max(2,Math.round(scl*2*d))/(2*d);VW=Math.ceil(w/scl/4)*4;VH=Math.ceil(h/scl/4)*4;if(C.width!==VW||C.height!==VH){C.width=VW;C.height=VH}C.style.width=VW*scl+'px';C.style.height=VH*scl+'px';g.size();C.style.filter='brightness('+(A?A.set.light:1)+')'}
const B0y=()=>(B?B.y:4.6*T);
function CORPSE(){dCthulhu(g,corpse.x,corpse.y,{dead:1});if(corpse.spike)spike(1)}
function spike(k){const x1=room.w*T,x0=x1-(x1-corpse.x+60)*k,y=corpse.y-56;g.fillStyle='#0f4a30';g.beginPath();g.moveTo(x1,y-16);g.lineTo(x0+34,y-9);g.lineTo(x0,y);g.lineTo(x0+34,y+9);g.lineTo(x1,y+16);g.fill();F(g,'#1f7a50',x0+34,y-5,x1-x0-34,4)}
function startCut(id){scene='cut';cs={id,t:id==='c3'?2.2:0};joy=null;$('pads').classList.add('hid');$('boss').classList.add('hid');$('bu').classList.add('hid');$('skip').classList.remove('hid');if(id==='c3')$('hud').classList.add('hid');pcs=null}
function endCut(){const id=cs.id;cs=null;$('skip').classList.add('hid');fxp=[];if(id==='c3'){mpLeave();scene='menu';room=null;B=null;corpse=null;ui('end');return}
 scene='play';$('pads').classList.remove('hid');$('hud').classList.remove('hid');if(corpse)corpse.spike=1;if(MP&&!MP.host){B=null;MP.wait=now}else{if(MP)mpHost(id==='c1'?1:2);else startBoss(id==='c1'?1:2);say(BN[S.phase]+'!')}if(id==='c1'&&corpse)corpse.spike=1;arms()}
function flashEye(t,t0){const k=t-t0;if(k<0||k>1)return;F(g,'#000',0,0,VW,VH);const o=ease(cl(k*4))*ease(cl((1-k)*4));g.save();g.translate(VW/2,VH*.45);eye(g,0,0,VW*.36,2+44*o,'#3a1a8b');g.restore()}
function dMenu(){const w=VW,h=VH;const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#150720');q.addColorStop(.55,'#4a1d66');q.addColorStop(1,'#1a0b26');F(g,q,0,0,w,h);
 const cx=w/2,hz0=h*.5;ell(g,'rgba(88,224,160,.16)',cx,hz0,w*.4,h*.3);g.outline(()=>dCthulhu(g,cx,hz0+74,{s:Math.min(1.5,h/330)}));
 for(let i=6;i>=0;i--){const z=1/(1+i*.55),X=w*.5*z+10,H2=h*.5*z;for(const s of[-1,1]){g.fillStyle=s<0?'#b8323f':'#213ea8';const z2=1/(1+(i+1)*.55),X2=w*.5*z2+10,H3=h*.5*z2;g.globalAlpha=.35+.65*z;g.beginPath();g.moveTo(cx+s*(X+w*.02),hz0-H2*.9);g.lineTo(cx+s*X2,hz0-H3*.9);g.lineTo(cx+s*X2,hz0+H3);g.lineTo(cx+s*(X+w*.02),hz0+H2);g.fill();g.strokeStyle='#0c0413';g.lineWidth=3*z;g.stroke();g.globalAlpha=1}}
 if(w>560){const s=h/330;g.save();g.translate(w*.13,h*.74);g.rotate(.45);g.scale(4*s,4*s);g.translate(-14,-9);heldItem(g,'spear');g.restore();g.save();g.translate(w*.86,h*.3);g.rotate(Math.PI*.7);g.scale(3.4*s,3.4*s);knife(g,0,0,0);g.restore();chain(g,w*.9,h*.28,w*.97,0)}
 for(let i=0;i<30;i++)F(g,i%2?'rgba(88,224,160,.5)':'rgba(208,130,255,.5)',(i*97+now*8*(1+i%3))%w,(i*61+h*2-now*12*(1+i%2))%h,2,2)}
const clean4=s=>String(s).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2060-\u206f]/g,' ').slice(0,100).replace(BAD,'####').replace(/(https?:\/\/|www\.)\S+|\S+\.(com|vn|net|org|gg|io)\b\S*/gi,'####').replace(/(?:\d[\s.-]?){7,}/g,'####');
const lab2=s=>typeof s==='string'?s.slice(0,200):'';
const num=(v,a,b)=>cl(Number.isFinite(+v)?+v:0,a,b),lab=s=>typeof s==='string'?s.slice(0,40):'';
/* mpWant: the game to go into. code: its code, make: this player starts it. An online game is not in a slot (slotI is -1) */
async function mpJoin(){const{code,make}=mpWant;duo=0;panel('MULTIPLAYER','<p>Joining the game... This can take a moment.</p>');let r;try{r=await PIXNET.join(code,make)}catch(e){return ui('multi',PIXNET.why(e))}
 if(!A||scene!=='menu')return r.leave();pvpOn=r.pvp; // PVP is for the whole game: the host turns it on and off (off at first)
 r.onPvp(v=>{if(!MP||MP.r!==r)return;if(v!==pvpOn)mpLog('',v?'PVP is on: players can hurt each other.':'PVP is off.');pvpOn=v;if(U&&U.querySelector('[data-a=mppvp],#pvpis'))ui('list')});
 let h=parseInt(H(code),36)>>>0;const old=Math.random,m=PIXUI.mode();Math.random=()=>{h=(h*1664525+1013904223)>>>0;return h/4294967296};try{S=newSlot(m==='tester'?'easy':m)}finally{Math.random=old}S.left=0;slotI=-1;
 MP={r,sv:code,peers:new Map(),host:false,wait:now,d:0,f:'',tot:new Map(),adj:0,ev:[],eid:0,seen:-1,kills:[],dead:new Set(),chat:[],cid:0,log:[],unread:0,fq:new Set(),a:0,at:['m',1,0],hits:{},took:{},send:0,ign:'',flags:0,rs:{},vr:{},rn:{},rp:[],sp:[],x:''};
 MP.off=r.onPeers(mpPeers,e=>mpEnd(PIXNET.why(e)));MP.me='';begin();$('mpb').classList.remove('hid');mpLog('',(make?'Your game is open. Other players see it in MULTIPLAYER on the Home screen.':'You joined the game of '+(r.name||'your team')+'.')+' Be kind, and never share personal information.')}
function mpLeave(){if(!MP)return;const m=MP;MP=null;m.r.leave();$('mpb').classList.add('hid');$('chat').classList.add('hid');$('help').classList.add('hid')}
function mpEnd(t){if(!MP)return;mpLeave();ui('menu');ui('multi',t)}
function lookOf(k,lk){const j=lk&&typeof lk==='object'?JSON.stringify(lk):'',id=k+j;if(!looks.has(id)){if(looks.size>200)looks.clear();const L=rdShort(k);looks.set(id,L&&j&&j.length<600&&lk.s&&typeof lk.s==='object'?cleanPro({...L,s:lk.s,e:lk.e}):L)}return looks.get(id)}
function mpPeers(c){if(!MP)return;const ids=new Set();for(const p of c.peers){if(p.me){MP.me=p.peer;continue}const q=p.presence;if(!q||q.v!==4)continue;ids.add(p.peer);let o=MP.peers.get(p.peer);
  const L=lookOf(String(q.k).slice(0,400),q.lk);if(!L)continue;if(!o){o={id:p.peer,x:num(q.x,0,2e3),y:num(q.y,0,2e3),cs:-1,as:0,at:0,ph:0};MP.peers.set(p.peer,o);if(q.a)o.as=num(q.a,0,1e9);mpLog('',L.n+' joined.')}
  o.L=L;o.n=clean4(lab(q.n)||L.u);const r0=o.r;o.r=lab(q.r);o.tx=num(q.x,0,2e3);o.ty=num(q.y,0,2e3);if(r0!==o.r){o.x=o.tx;o.y=o.ty}o.fl=q.l?1:0;o.mv=q.m?1:0;o.w=lab(q.w);o.hp=num(q.h,0,20);o.mh=num(q.mh,1,20);o.pv=q.pv?1:0;o.aw=q.aw?1:0;o.de=clean4(lab2(q.de));o.vf=num(q.vf,0,1e9);o.fq=Array.isArray(q.fq)?q.fq.map(lab).slice(0,40):[];
  o.d=Array.isArray(q.d)?[lab(q.d[0]),num(q.d[1],0,1e6)]:['',0];o.kl=Array.isArray(q.kl)?q.kl.slice(0,20):[];o.b=q.b&&typeof q.b==='object'?q.b:null;
  if(num(q.a,0,1e9)>o.as){o.as=num(q.a,0,1e9);o.at=.22;o.ak=Array.isArray(q.ak)?[lab(q.ak[0]),num(q.ak[1],-1,1),num(q.ak[2],-1,1)]:['m',1,0];if(o.ak[0]!=='m'&&o.r===(room&&room.id))MP.sp.push({k:o.ak[0],x:o.x,y:o.y-8,vx:o.ak[1]*420,vy:o.ak[2]*420,t:1})}
  social(o,q);
  const f=num(q.g,0,15);if((f&~MP.flags)&&S){for(const[b,k,t]of[[1,'key','found the KEY!'],[2,'btn','opened the board!'],[4,'codeOn','found the code: '+S.code],[8,'sec','opened the secret room!']])if(f&b&&!S[k]){S[k]=1;say(o.n+' '+t,4);drawInv()}MP.flags|=f}
  const ch=Array.isArray(q.c)?q.c.slice(-3):[];for(const m of ch)if(Array.isArray(m)&&num(m[0],0,1e9)>o.cs){if(o.cs>=0||num(m[0],0,1e9)>0){const T0=now;o.ct=(o.ct||[]).filter(t=>T0-t<10);o.ct.push(T0);if(!(MP.mute&&MP.mute.has(p.peer))&&!A.blk.includes(L.p))mpLog(o.n,o.ct.length>5?'####':clean4(m[1]));}o.cs=num(m[0],0,1e9)}if(o.cs<0)o.cs=0;
  const hv=q.hv&&typeof q.hv==='object'?num(q.hv[MP.me],0,1e6):0,h0=MP.took[p.peer];if(h0===undefined)MP.took[p.peer]=hv;else if(hv>h0){MP.took[p.peer]=hv;if(pvpOn&&o.pv&&room&&room.id!=='right'&&o.r===room.id)hurt(Math.min(hv-h0,5))}
  if(A&&o.fq.includes(pid(A))){const me=L.p;if(MP.fq.has(me)){if(!A.fr.some(f=>f.p===me)){befriend(cleanPro(Object.assign({},L,{n:o.n})));mpLog('',o.n+' is your friend now!')}}else if(!o.asked&&!A.fr.some(f=>f.p===me)){o.asked=1;mpLog('',o.n+' wants to add you. Open LIST to accept.')}}}
 for(const[k,o]of MP.peers)if(!ids.has(k)){mpLog('',(o.n||'Somebody')+' left.');MP.peers.delete(k)}}
function mpLog(n,t){if(!MP)return;MP.log.push([n,t]);if(MP.log.length>60)MP.log.shift();if($('chat').classList.contains('hid')){if(n)MP.unread++;}drawChat();if(n)say(n+': '+t,3)}
function drawChat(){if(!MP)return;$('bch').textContent='CHAT'+(MP.unread?' ('+MP.unread+')':'');const l=$('clog');l.textContent='';for(const[n,t]of MP.log){const d=document.createElement('div');if(n){const b=document.createElement('b');b.textContent=n+': ';d.append(b)}else d.className='dim';d.append(t);l.append(d)}l.scrollTop=1e6}
function chatSend(){const i=$('ci'),t=clean4(i.value.trim());i.value='';if(!t||!MP)return;MP.ct=(MP.ct||[]).filter(q=>now-q<10);MP.ct.push(now);const m=MP.ct.length>5?'####':t;hashed(m);MP.chat=[...MP.chat,[++MP.cid,m]].slice(-3);mpLog(A.name,m);mpSend(1)}
/* who is in the same room */
const mates=()=>MP&&room?[...MP.peers.values()].filter(o=>o.r===room.id&&o.L&&!A.blk.includes(o.L.p)):[];
function pickT(){const a=duo?LP.filter(q=>!(q.down>0)).map(q=>({id:q===LP[0]?'p1':'p2',x:q.x,y:q.y})):[{id:MP?MP.me:'',x:P.x,y:P.y}];if(MP)for(const o of mates())if(o.hp>0)a.push({id:o.id,x:o.x,y:o.y});return a[RI(0,a.length-1)]||{id:'',x:P.x,y:P.y}}
function tgt(h){if(duo)return h.tp==='p2'&&LP[1]&&!(LP[1].down>0)?LP[1]:LP[0].down>0&&LP[1]?LP[1]:LP[0];if(MP&&h.tp&&h.tp!==MP.me){const o=MP.peers.get(h.tp);if(o&&o.r===room.id)return o}return P}
const rnd=v=>Math.round(v*100)/100;
/* attacks made by a boss: the host also writes them down for the others */
function sp(k,x,y,o,q){q=q||pickT();const h=Object.assign({k,x,y,t:0,tp:q.id},o);hz.push(h);note(0,h,['vx','vy','f','s','sx','sy'])}
function spE(e,q){q=q||pickT();e.tp=q.id;en.push(e);note(1,e,[]);
 /* more players: more monsters (PIXNET.more). Only the host makes them, the others get them with the other attacks */
 if(MP&&MP.host&&!e.copy){const f=PIXNET.more(crowd())-1,k=Math.min(5,Math.floor(f)+(Math.random()<f%1?1:0));for(let i=0;i<k&&en.length<40;i++){const c=mkE(e.k,cl(e.x+R(-30,30),2*T,18*T),cl(e.y+R(-20,20),3*T,11.6*T));c.copy=1;spE(c)}}}
const crowd=()=>MP?mates().length+1:1;
function note(isE,h,ks){if(!MP||!MP.host||!B)return;h.id=++MP.eid;const ex={};for(const k of ks)if(h[k]!==undefined)ex[k]=rnd(h[k]);MP.ev.push([h.id,h.k,Math.round(h.x),Math.round(h.y),h.tp,rnd(B.t),ex]);if(MP.ev.length>24)MP.ev.shift()}
const mkE=(k,x,y)=>{const h=Math.round(4*PIXNET.tough(crowd()));return k==='mini'?{k,x,y,hp:h,mh:h,r:20,tall:70,cd:1,ph:0,c:'#58e0a0'}:{k:'bomb',x,y,hp:1,mh:1,r:9,tall:20,f:3,ph:R(0,6),c:'#a64bd6'}};
function total(){for(const o of MP.peers.values())if(o.d&&o.d[0]===MP.f)MP.tot.set(o.id,Math.max(MP.tot.get(o.id)||0,o.d[1]));let s=MP.d;for(const v of MP.tot.values())s+=v;return s}
function mpHost(k){MP.host=true;MP.f=MP.me.slice(0,6)+Math.floor(R(0,1e6)).toString(36);MP.d=0;MP.tot.clear();MP.adj=0;MP.ev=[];MP.st='f';MP.done='';startBoss(k);B.bh=B.mh;MP.nmax=1}
function waitMsg(n){if(msgT<=0)say('Waiting for '+n+'...',1.2)}
function mpTick(dt){if(!MP)return;for(const o of MP.peers.values()){const k=Math.min(1,dt*12);o.x+=(o.tx-o.x)*k;o.y+=(o.ty-o.y)*k;o.at-=dt;if(o.mv)o.ph+=dt*10}
 for(const s of MP.sp){s.x+=s.vx*dt;s.y+=s.vy*dt;s.t-=dt}MP.sp=MP.sp.filter(s=>s.t>0&&room&&!shotWall(s.x,s.y));
 if(MP.host)for(const o of mates())for(const z of o.kl)fallen(z);
 mpBoss();if(!MP)return;const F0=(S.key?1:0)|(S.btn?2:0)|(S.codeOn?4:0)|(S.sec?8:0);MP.flags|=F0;
 /* "is fighting a boss" card */
 const f=[...MP.peers.values()].find(o=>o.r==='right'&&o.b&&o.b.st==='f'&&o.b.f!==MP.ign),show=f&&room&&room.id!=='right'&&scene==='play';$('help').classList.toggle('hid',!show);if(show&&MP.x!==f.b.f+f.n){MP.x=f.b.f+f.n;MP.hf=f.b.f;$('hname').textContent=f.n+' is fighting '+(BN[num(f.b.k,0,2)|0])+'!'}
 MP.send-=dt;if(MP.send<=0){MP.send=.1;mpSend()}}
const swing=(k,x,y)=>{if(MP){MP.a++;MP.at=[k,x,y]}};
function pvpHit(d,r){if(!MP||!pvpOn||!room||room.id==='right')return;for(const o of mates())if(o.pv&&hyp(o.x-P.x,o.y-P.y)<r+12){MP.hits[o.id]=(MP.hits[o.id]||0)+d;nums.push({x:o.x,y:o.y-30,t:.8,s:'-'+d,c:'#ff8a9a'});puff(o.x,o.y-8,'#ff5a6e',6)}}
function dMate(o,acc,cls,name,c){if(acc)PIXHERO.pet(g,acc,name,o.x,o.y+8,o.fl);if(o.aw)aura(o.x,o.y);g.save();if(o.hp<=0||o.down>0)g.globalAlpha=.4;g.translate(Math.round(o.x/2)*2-16,Math.round(o.y/2)*2-24);g.scale(2,2);sprite(g,{acc,cls,flip:o.fl,bob:o.mv?Math.round(Math.sin(o.ph)):0,held:HELD[o.w]||'sword'});g.restore();
 if(o.at>0&&(!o.ak||o.ak[0]==='m')){const a=o.fl?Math.PI:0;g.strokeStyle='#fff';g.globalAlpha=o.at/.22;g.lineWidth=3;g.beginPath();g.arc(o.x,o.y-4,34,a-1,a+1);g.stroke();g.globalAlpha=1}
 const y=o.y-(acc&&acc.eq&&acc.eq.head?54:40);label(name,o.x,y-4,'center',c||'#cfe',7);F(g,'#000',o.x-14,y,28,6);F(g,'#ff4d63',o.x-12,y+2,24*cl(o.hp/(o.mh||7)),2)}
/* ===== two players on one computer ===== */
function duoHit(){const q=LP[1];if(!q||q.down>0||scene!=='play'||q.cd>0)return;q.cd=.6;q.at=.22;const k=S.spear?'spear':'sword',w=WP[k];q.w=k;for(const e of targets()){if(hyp(e.x-q.x,(e.y-(e.tall||0)*.25)-q.y)-(e.r||14)<w.r){hit(e,w.d,k);if(scene!=='play')return}}}
function duoTick(dt){const q=LP[1];if(!q)return;q.cd-=dt;q.at-=dt;q.inv-=dt;q.slow-=dt;for(const z of LP)if(z.down>0&&(z.down-=dt)<=0){z.hp=2;z.inv=2;say('Back in the fight!',1.5)}if(q.down>0)return;
 let dx=(keys.arrowright?1:0)-(keys.arrowleft?1:0),dy=(keys.arrowdown?1:0)-(keys.arrowup?1:0);const m=hyp(dx,dy);q.mv=m>0;if(m){dx/=m;dy/=m;if(dx)q.fl=dx<0?1:0;q.ph+=dt*10;const v=108*(q.slow>0?.75:1)*dt;if(!wall(q.x+dx*v,q.y))q.x+=dx*v;if(!wall(q.x,q.y+dy*v))q.y+=dy*v}
 if(keys.enter)duoHit();if(Math.abs(q.x-LP[0].x)>VW*.8||Math.abs(q.y-LP[0].y)>VH*.7){q.x=LP[0].x;q.y=LP[0].y}}
const wpic=(o,s=5)=>pic(34,34,s,q=>{q.translate(9,13);q.outline(()=>sprite(q,o))});
function panel(title,html,bk,wide){U.classList.remove('hid');U.classList.toggle('full',scene==='menu');U.innerHTML='<div class="'+(wide||'')+'">'+(title?'<h2>'+title+'</h2>':'')+html+(bk?'<button data-a="back">BACK</button>':'')+'</div>';back=bk;U.scrollTop=0;if(!(A&&scene!=='menu'))$('hud').classList.add('hid')}
const btn=(a,t,x='',c='')=>'<button data-a="'+a+'" '+x+' class="'+c+'">'+t+'</button>';
const coin=n=>'<span class="coin">'+n+' ECOH Coins</span>';
const err=t=>{const e=$('er');if(e)e.textContent=t};
const fresh=f=>{const a=byPid(f.p);return a?cleanPro(myPro(a)):f};
const sig=()=>A?[asks().map(x=>x.p),A.fr.map(f=>f.p),A.out.map(f=>f.p)].join('|'):'';
const touch=a=>{a.at=Date.now();dirty.add(a.key)};
function befriend(f){const i=A.fr.findIndex(q=>q.p===f.p);if(i>=0)A.fr[i]=f;else A.fr.push(f);A.rq=A.rq.filter(p=>p!==f.p);save();return i>=0}
const newLook=()=>({skin:cSex?{shirt:'#e87fb0',pants:'#e87fb0',hair:'#4a3018',skin:'#f2c396',backpack:'#b04a80',skirt:1,long:1}:{shirt:'#2f6fb0',pants:'#5c3a22',hair:'#4a3018',skin:'#f2c396',backpack:'#255a92'},eq:{}});
const goods=k=>{const l=PIXHERO.SPECIAL.filter(i=>k?i[3]===k:i[3]!=='who'&&i[3]!=='pet');return k==='pet'?l.sort((a,b)=>a[2]-b[2]):l};
const limOpen=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5)%2===0;
function ui(k,m){curUI=k;UI[k](m)}
function hudOff(){for(const i of['hud','pads','boss','msg','skip'])$(i).classList.add('hid')}
function closeUI(){U.classList.add('hid');U.innerHTML='';curUI=''}
function resume(){closeUI();scene='play';keys={};$('hud').classList.remove('hid');$('pads').classList.remove('hid');drawInv();pads()}
const PW=()=>$('pw').value;
function keepUI(k){save();const y=U.scrollTop;ui(k);U.scrollTop=y}
function own(v){if(!A.own.includes(v))A.own.push(v);const k=ITEM[v].s;PIXUI.four.put(k,v);PIXUI.four.wear(A);save();const y=U.scrollTop;ui('shop',ITEM[v].n+(k==='who'?' is yours! You play as this character now.':k==='pet'?' is yours! It follows you now.':' is yours! It is on your character now.'));U.scrollTop=y;U.scrollTop=0}
function wearCls(v){A.cls=v;save();if(v){got('cls');if(['alien','spy','cyborg','admin'].includes(v))got('gun')}}
function keypad(){if(tester()&&!S.spear)S.codeOn=1;scene='pause';panel('THE BOX','<div class="lcd" id="lcd" style="min-height:52px"></div><div class="keys">'+[1,2,3,4,5,6,7,8,9].map(n=>btn('num',n,'data-v="'+n+'"')).join('')+btn('num','✔','data-v="ok"','go')+btn('num',0,'data-v="0"')+btn('num','✖','data-v="x"')+'</div><div class="err" id="er"></div><p class="dim">'+(S.codeOn?'The code you found: '+S.code:'4 numbers. The code is in one of the toilets.')+'</p>'+btn('resume','CLOSE'))}
function paper(k){scene='pause';if(k==='note')say('');$('msg').classList.add('hid');const t={note:'(3)(20)(8)(21)(12)(21)<br>(1)(14)(4)<br>(8)(5)(12)(1)<br>(9)(19)<br>(8)(5)(18)(5)',paper:[...'abcdefghijklmnopqrstuvwxyz'].map((c,i)=>'<span style="display:inline-block;width:52px">'+(i+1)+'='+c+'</span>').join(''),phone:'The owner\'s secret number:<br><b>'+PHONE+'</b>'}[k];panel({note:'THE NOTE BEHIND THE BOARD',paper:'A PIECE OF PAPER',phone:'???'}[k],'<div class="paper">'+t+'</div>'+btn('resume','CLOSE','','go'))}
function wIcon(k){if(wIcons[k])return wIcons[k];const n=40,c=pic(n,n,1,q=>{q.translate(4,12);q.outline(()=>heldItem(q,k))}),d=c.getContext('2d').getImageData(0,0,n,n).data;let a=n,b=n,x=0,y=0;for(let i=0;i<n*n;i++)if(d[i*4+3]){const X=i%n,Y=i/n|0;a=Math.min(a,X);b=Math.min(b,Y);x=Math.max(x,X);y=Math.max(y,Y)}
 const m=Math.max(x-a,y-b)+1,z=Math.max(17,m),o=document.createElement('canvas');o.width=o.height=z*2;const q=o.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(c,a,b,x-a+1,y-b+1,(z-(x-a+1)>>1)*2,(z-(y-b+1)>>1)*2,(x-a+1)*2,(y-b+1)*2);return wIcons[k]=o.toDataURL()}
function drawInv(){if(S&&A)invBar.draw()}
function pads(){if(!S)return;const w=GUN();$('bg').classList.toggle('hid',!w);$('bn').classList.toggle('hid',!S.nade);$('bn').textContent='NADE '+S.nade;$('bw').classList.toggle('hid',wep.length<2);$('b1').classList.toggle('hid',!S.ph);$('b1').textContent='♥ '+S.ph;$('b2').classList.toggle('hid',!S.ps);$('b2').textContent='» '+S.ps;$('bq').classList.toggle('hid',!S.spear&&!has('assassin')&&!has('berserker')&&!has('driver'))}
function swap(){if(scene!=='play'||chv)return;W=wep[(wep.indexOf(W)+1)%wep.length];chAim=0;say(WP[W].n+': '+WP[W].d+' damage',1.2)}
const use=()=>{if(scene==='play'&&ro.u){const u=ro.u;ro.u=null;$('bu').classList.add('hid');u.fn()}},pauseG=()=>{if(scene==='play'){scene='pause';ui('pause')}else if(scene==='pause'&&curUI!==''&&!['out','wipe'].includes(curUI))resume()};
const jm=e=>{const r=js.getBoundingClientRect(),q=r.width/2;let x=(e.clientX-r.left-q)/q,y=(e.clientY-r.top-q)/q;const m=hyp(x,y);if(m>1){x/=m;y/=m}joy=m>.15?{x,y}:null;jk.style.transform='translate('+x*q*.65+'px,'+y*q*.65+'px)'};
function loop(t){const d=Math.min(.05,(t-last)/1000||0);last=t;update(d);draw();g.end();hud();PIXMUSIC.set(A?A.set.music:.6,false);PIXMUSIC.play(...song());requestAnimationFrame(loop)}
const chT=o=>{$('chat').classList.toggle('hid',!o);if(MP){MP.unread=0;drawChat()}if(!o)$('ci').blur()};
function newDay(){if(A.day!==day()){A.day=day();A.buys=0;A.reps=0}}
function ban(n,why){if(!A)return;const u=Math.min(A.good,n);A.good-=u;n-=u;A.ban=Math.min(15,A.ban+n);save();say(why+(n?' +'+n+' ban point'+(n>1?'s':''):' Your good points saved you.'),5);if(A.ban>=15){A.banT=Date.now()+864e5;save();if(MP)mpEnd('You have 15 ban points. You can not play online for 24 hours.')}}
function good(){if(A.ban>0)A.ban--;else A.good++;save()}
const banned=()=>{if(A.ban>=15&&Date.now()>A.banT){A.ban=0;save()}return A.ban>=15};
function hashed(m){if(!m.includes('####'))return;MP.hashN=(MP.hashN||0)+1;A.hash++;save();if(A.hash%3===0)ban(2,'Too many #### messages (rule 5).')}
const bought=()=>{newDay();A.buys++;if(A.buys>15)ban(1,'More than 15 items in one day (rule 2).')};
const mySale=()=>A.items.find(i=>i.pr>0&&i.s16&&!i.from&&Date.now()-i.ts<YEAR);
/* what other players tell us about themselves */
function social(o,q){const me=pid(A),p=o.L.p;if(A.blk.includes(p))return;
 if(Array.isArray(q.fl)&&q.fl.includes(me)&&!A.flw.some(f=>f.p===p)){A.flw.push({p,n:o.n});save();mpLog('',o.n+' follows you now!')}
 if(q.it&&typeof q.it==='object'){const k=JSON.stringify(q.it);if(o.itk!==k){o.itk=k;const it=cleanItem(Object.assign({},q.it,{p,s:o.n}));if(it){it.n=clean4(it.n);A.mk=[it,...A.mk.filter(x=>x.p!==p)].slice(0,20);save()}}}
 const sp=q.by&&typeof q.by==='object'?num(q.by[me],0,1e6)|0:0,old=A.sold[p]||0;if(sp>old){A.sold[p]=sp;const e=Math.floor((sp-old)*.1);pay(e);mpLog('',o.n+' bought your item! You earn '+e+' ECOH Coins.')}
 if(Array.isArray(q.rp))for(const r of q.rp.slice(-5))if(Array.isArray(r)&&r[0]===me&&num(r[1],0,1e9)>(MP.rs[p]||0)){MP.rs[p]=num(r[1],0,1e9);const bad=(MP.hashN||0)>0;MP.vr[p]=[MP.rs[p],bad?'y':'n'];if(bad)ban(1,'Somebody reported you, and the bot found bad messages.');else{good();say('Somebody reported you, but you did nothing wrong. You get 1 good point.',4)}}
 const v=q.vr&&q.vr[me];if(Array.isArray(v)&&MP.rn[p]&&v[0]===MP.rn[p]){delete MP.rn[p];if(v[1]==='n')ban(1,'Your report about '+o.n+' was wrong (rule 6).');else say('Thank you! The bot agreed with your report about '+o.n+'.',4)}}
function socialOut(q){const s=mySale();q.fl=A.fol.map(f=>f.p).slice(-40);q.it=s?{id:s.ts,n:s.n,at:s.at,pr:s.pr,img:s.s16}:null;q.by=Object.fromEntries(Object.entries(A.by).slice(-20));q.rp=MP.rp.slice(-5);q.vr=Object.fromEntries(Object.entries(MP.vr).slice(-10));q.vf=A.flw.length}
const badge=n=>n>=1000?' <span style="color:#d04bff" title="verified">◆◆</span>':'';
/* ----- small drawings for the screens ----- */
function art(fn,w=320,h=90){const c=pic(w,h,2,q=>{g0=q;fn(q)});c.style.cssText='width:100%;height:auto;image-rendering:pixelated';return c}
const eyeJar=(c,x,y,k)=>{F(c,'#d9c8ea',x+6,y-8,20,6);ell(c,'#d9c8ea',x+16,y-10,4,4);F(c,'rgba(220,200,240,.25)',x,y-2,32,42);c.strokeStyle='#d9c8ea';c.lineWidth=2;c.strokeRect(x,y-2,32,42);for(let i=0;i<9;i++)k?eye(c,x+8+(i%3)*8,y+14+Math.floor(i/3)*9,5,2.4):ell(c,'#6a1b9a',x+8+(i%3)*8,y+14+Math.floor(i/3)*9,5,5)};
/* ----- screens ----- */
const row=(a,b)=>'<div class="row"><span>'+a+'</span>'+b+'</div>',before=(el,q)=>{const k=U.firstChild.querySelector(q);k?k.before(el):U.firstChild.append(el)};
const setFol=f=>{const i=A.fol.findIndex(q=>q.p===f.p);if(i>=0)A.fol.splice(i,1);else A.fol.push(cleanPro(f));save();return i<0};
const put=(t,m)=>{const x=document.createElement('textarea');x.value=t;x.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:0';const old=()=>{document.body.append(x);x.select();const k=document.execCommand('copy');x.remove();if(k)err(m);else{err('Copy this text:');const y=document.createElement('textarea');y.readOnly=true;y.rows=4;y.value=t;$('er').after(y)}};try{navigator.clipboard.writeText(t).then(()=>err(m),old)}catch(e){old()}};
/* after the log in. first: only once by itself */
function goLink(){if(mpWant&&mpWant.first&&scene==='menu'){mpWant.first=false;goJoin()}}
function goJoin(){if(!A||!mpWant)return;if(banned())return ui('multi','You have 15 ban points. You can play online again in '+Math.max(1,Math.ceil((A.banT-Date.now())/36e5))+' hours.');mpJoin()}
/* the swing of a weapon: the blade goes from one side to the other and leaves a trail of wind behind it.
   a: where the player looks, r: how far it reaches, p: 0 at the start of the swing, 1 at the end, c: the colour of the blade */
function slashFx(g,x,y,a,r,p,c){const e=k=>k*k*(3-2*k),s=a-1.15,end=s+2.3*e(Math.min(1,p*1.7)),tail=Math.max(s,end-1.7),fade=1-p;if(end<=s+.05)return;
 for(let i=0;i<4;i++){const f=i/4;g.globalAlpha=fade*(1-f)*.85;g.strokeStyle=i?'#cfe8ff':c;g.lineWidth=i?2:4;g.beginPath();g.arc(x,y,r*(1-f*.28),tail+(end-tail)*f*.6,end);g.stroke()}
 g.globalAlpha=fade*.9;g.fillStyle=c;for(let i=0;i<3;i++){const b=end-i*.12;g.fillRect(Math.round(x+Math.cos(b)*r)-2,Math.round(y+Math.sin(b)*r)-2,4-i,4-i)}
 g.globalAlpha=fade*.55;g.strokeStyle='#ffffff';g.lineWidth=2;for(let i=0;i<3;i++){const b=tail+(end-tail)*(.25+i*.28),q=r*(1.14+i*.08);g.beginPath();g.arc(x,y,q,b,b+.3);g.stroke()}
 g.globalAlpha=1}
/* a new room: the screen comes out of black in 4 steps, like an old game */
let fadeAt=0;
function fadeFx(g){const k=(performance.now()-fadeAt)/260;if(k>=1||k<0)return;g.globalAlpha=Math.ceil((1-k)*4)/4*.9;F(g,'#05020a',0,0,VW,VH);g.globalAlpha=1}
