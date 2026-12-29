'use strict';
/* ===== helpers ===== */
const $=i=>document.getElementById(i),C=$('c'),T=32,TAU=Math.PI*2;let g=PIXL(C,2);   // let: the floor of a room is painted once on its own layer (js/school.js floor)
const R=(a,b)=>a+Math.random()*(b-a),RI=(a,b)=>Math.floor(R(a,b+1)),cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot,ease=k=>k*k*(3-2*k);
const SECRET='1nqbzui',GGH='7qt',PHONE='0-PIXEL-8888';
/* ===== data ===== */
const DIFF={easy:{n:'EASY',c:'#9aa0a6',l:-1},normal:{n:'NORMAL',c:'#2ec05a',l:PIXUI.LIFE.free},hardcore:{n:'HARDCORE',c:'#ff4d4d',l:1},tester:{n:'TESTER',c:'#ffd54a',l:-1}},DK=Object.keys(DIFF),LIFE=PIXUI.LIFE;
const CLS={
 athlete:['Athlete',50,'Run 1.5x faster than normal.'],
 gambler:['Gambler',100,'Find the key, the code and the papers 2x easier.'],
 scientist:['Scientist',150,'Start with 2 health potions and 2 speed potions (10s).'],
 lumberjack:['Lumberjack',150,'Start with a chainsaw: 2 damage, 1s cooldown.'],
 strong:['Strong guy',200,'+1 damage for every melee, +2 hearts, 2x faster.'],
 curse:['Curse',300,'One big eye. On your last heart you hit 3x harder.'],
 smiley:['Smiley',300,'@$# and a mini Cthulhu fight for you in the last battle.'],
 alien:['Alien',400,'Ray gun: 2 damage, 2s cooldown, the ray goes forever.'],
 spy:['Spy',400,'Gun: 2 damage, 1s cooldown. 2 grenades, 2 damage each.'],
 grief:['Grief',400,'Punches grow 1, 2, 3, 4, 5, then stay at 4. 2s cooldown.'],
 assassin:['Assassin',500,'10 hearts, 1.5x speed, 1 health potion. Poison dagger: 2 damage, half range. Skill: 3 poison knives.'],
 cyborg:['Cyborg',750,'Blaster: 3 damage, 1s cooldown. Once per game you come back with half your hearts.'],
 admin:['Admin only',0,'Every boost from all classes.'],
 guardian:['The Guardian',600,'10 hearts. Big sword: 5 damage, 2s cooldown. Every hit fills the bar by 10%. Full bar: 20s awakened with 7 damage, 15 hearts and fireballs that aim by themselves (5 damage every 7s). Die awakened and you lose 50 coins and the bar.'],
 berserker:['Berserker',500,'Two axes. Every hit makes him stronger: 1, 2, 3 and so on, up to 10. Skill: blood rage, enemies lose 1 health every second for 8s.'],
 monster:['Monster',600,'Claws: 1 damage, 2s cooldown. When you die you come back with one more heart, 5 times. A heart stone from a locker or desk gives you all 5 back.'],
 driver:['Truck driver',500,'8 hearts. Skill: your truck drives through everybody in front of you, 5 damage.']};
const SHOP=[['crown','Crystal crown',100,'head'],['suit','Diamond shirt',100,'shirt'],['pack8','Diamond backpack',50,'back'],['cap','Black hat',50,'head'],['eye','One big eye',100,'eye'],['stick','Black stick',50,'hand'],['blade','Long blade',1000,'hand'],['trident','Dotted trident',1000,'hand',1,1],['hammer','Crystal hammer',1000,'hand',0,1],['staff','Wood staff',200,'hand'],['hoodie','Split hoodie',200,'hood'],['binary','Binary shirt',200,'shirt']];
const OLD={BIGUPDATE:['flame','Big Update shirt','shirt'],CLUBWORKSHADE:['bat','Club bat','back'],WINGS:['wings','Wings','back'],VENORI:['horns','Horned cap','head']};
const ITEM={};SHOP.forEach(i=>ITEM[i[0]]={n:i[1],p:i[2],s:i[3],lim:i[4],code:i[5]});Object.values(OLD).forEach(i=>ITEM[i[0]]={n:i[1],p:0,s:i[2]});for(const[i,n,p,s]of PIXHERO.SPECIAL)ITEM[i]={n,p,s}; // at the end: friend codes count the places
const PAY={Easy:25,Normal:50,Hard:100,'Re@lly?':500,"NAH you're too good":1000},TC=['Easy','Normal','Hard','Re@lly?',"NAH you're too good"];
const ACH={left:['Easy','Go to the left hall'],button:['Easy','Click the button'],met:['Easy','Met @$#'],found:['Easy','Found Cthulhu'],die:['Easy','Die'],
 code:['Normal','Found the code'],spear:['Normal','Get the Spear of Justice'],cls:['Normal','Get a class'],cont:['Normal','Get the continue code'],load:['Normal','Continue a game'],
 c500:['Hard','Get 500 ECOH Coins'],secret:['Hard','Kill Cthulhu and found a secret way'],end:['Hard','End the game'],maze:['Hard','Went to the yellow maze?'],gun:['Hard','Get a gun from classes'],
 hit10:['Re@lly?','Make a hit of at least 10 damage'],tester:['Re@lly?','Be a tester of the game',1],idea:['Re@lly?','Be an idea guy for the game',1],sword:['Re@lly?','Kill Cthulhu with the normal sword'],die500:['Re@lly?','Die 500 times'],
 pure:["NAH you're too good",'Beat everybody with the normal sword in hardcore mode (no class)'],phone:["NAH you're too good","Find the owner's secret number hidden in the game",2]};
const PAL=['#e63946','#f4a261','#f2d24a','#2ea043','#2f6fb0','#6a2fa8','#e87fb0','#ffffff','#9aa0a6','#222222','#5c3a22','#4a3018','#ffe0c2','#f2c396','#d9a066','#a8703f','#6b4226','#3b2412'];
const RULES=PIXUI.RULES;
/* ===== storage ===== */
let DB={accs:{},n:0,last:''},A=null,S=null,slotI=0,storeOK=true;
try{const d=JSON.parse(localStorage.getItem('ps4_db')||'null');if(d&&d.accs)DB=d;localStorage.setItem('ps4_t','1')}catch(e){storeOK=false}
/* Accounts are kept in this browser and, on the claude.ai page, also in the player's own private cloud space. */
let cloud=null,cloudT=0,cloudBusy=false,cloudAgain=false;const dirty=new Set();
/* second copy of the accounts, for browsers that lose the first one */
const idb=(()=>{let d=null;try{d=new Promise((ok,no)=>{const q=indexedDB.open('ps4',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onsuccess=()=>ok(q.result);q.onerror=no;setTimeout(no,4000)});d.catch(()=>{})}catch(e){}return{ok:0,put:v=>{if(d&&idb.ok)d.then(b=>{b.transaction('s','readwrite').objectStore('s').put(v,'db')}).catch(()=>{})},get:()=>d?d.then(b=>new Promise((ok,no)=>{const q=b.transaction('s').objectStore('s').get('db');q.onsuccess=()=>ok(q.result);q.onerror=no})).catch(()=>null):Promise.resolve(null)}})();
/* Chapter 5 has its own save for every account, in a list of 3: players from before have up to 3 games.
   One game is used now, the last played one (saved). The others stay in the list */
let D5={};try{D5=JSON.parse(localStorage.getItem('ps5_db')||'{}')||{}}catch(e){}
const okS=l=>[0,1,2].map(i=>Array.isArray(l)&&l[i]&&typeof l[i]==='object'?cleanSlot(l[i]):null);const D5ok=new Set();
const SL=()=>{const k=A.key;if(!D5ok.has(k)){D5ok.add(k);D5[k]=okS(D5[k])}return D5[k]};
const save=()=>{if(A)SL();try{localStorage.setItem('ps5_db',JSON.stringify(D5))}catch(e){}if(A){A.at=Date.now();dirty.add(A.key)}storeLocal();if(cloud&&dirty.size){clearTimeout(cloudT);cloudT=setTimeout(push,1200)}if(A&&A.on){clearTimeout(netT);netT=setTimeout(netPub,1500)}};
const cloudReady=(async()=>{try{if(!window.claude||!window.claude.use)return;const[db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;cloud={db,id,path:'data/users/'+id,ok:false,write:await user.can('data.write').catch(()=>null)};await pull();await netSync()}catch(e){}})();
/* rebuild an account from stored or pasted data, keeping only values the game knows */
const PNG=/^data:image\/png;base64,[A-Za-z0-9+/=]+$/;
const PX=[...PAL,'#255a92','#b04a80'],b36=n=>Math.max(0,n).toString(36),SLK=['head','shirt','back','eye','hand','hood'],CK=['shirt','pants','hair','skin','backpack','wing'],IK=()=>Object.keys(ITEM),chk=s=>H(s).slice(-2).padStart(2,'0');
/* online friends (claude.ai page only). Everybody writes just their own document: their profile and whom they added.
   Two players who added each other are friends. */
let NET=new Map(),netT=0,netLast='',netErr='';
const SLOT0={diff:0,lives:-1,left:0,btn:0,note:0,paper:0,key:0,open:0,codeOn:0,spear:0,chain:0,phase:0,done:0,ph:0,ps:0,nade:0,given:0,impure:0,sec:0,phone:0,v:0,l:[],d:[],t:[],lo:0,do:0,to:0,code:'0000',st:0,met:0,dr:0,gun:0,dd:0,no:0,hitA:0};
let lastI=0; // slotI is -1 in an online game
function saved(){if(slotI<0)slotI=lastI;if(!SL()[slotI]){const i=SL().findIndex(Boolean);slotI=i<0?0:i}lastI=slotI;return SL()[slotI]}
function cleanSlot(o){const s=JSON.parse(JSON.stringify(SLOT0));for(const k in s){const v=o&&o[k];if(Array.isArray(s[k]))s[k]=Array.isArray(v)?v.slice(0,16).map(x=>cl(Math.floor(+x)||0,0,20)):[];else if(k==='code')s[k]=/^\d{4}$/.test(v)?v:'0000';else s[k]=Math.floor(+v)||0}
 s.diff=cl(s.diff,0,3);s.phase=cl(s.phase,0,2);s.st=cl(s.st,0,3);if(s.l.length!==16||s.d.length!==9||s.t.length!==5)loot(s);return s}
/* ===== sound ===== */
let ac=null;for(const t of['touchend','pointerup','click','keydown'])addEventListener(t,()=>{try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running'){const p=ac.resume();if(p&&p.catch)p.catch(()=>{})}}catch(e){}},{capture:true,passive:true});
/* ===== achievements and messages ===== */
let aq=[],aOn=false,msgT=0;
function got(id){if(!A||A.ach[id]||(tester()&&scene!=='menu'))return;A.ach[id]=1;save();aq.push(id);popAch()}
function popAch(){if(aOn||!aq.length)return;aOn=true;const k=aq.shift(),a=ACH5[k]||ACH[k],e=$('ach');e.innerHTML='<span class="coin">'+esc(a[0])+'</span><br>'+esc(a[1]);e.classList.add('on');snd(660,.3,'triangle',1320);setTimeout(()=>{e.classList.remove('on');setTimeout(()=>{aOn=false;popAch()},400)},2600)}
const imgs={};const deco=PIXHERO.deco;
/* ===== world state ===== */
let scene='menu',now=0,VW=360,VH=640,scl=1,por=true,cam={x:0,y:0},shk=0;
let P={x:0,y:0,hp:7,inv:0,fx:1,fy:0,ph:0,slow:0,spd:0,rev:0};
const LP=[P];
let room=null,ro={},en=[],hz=[],sh=[],fxp=[],nums=[],B=null,corpse=null,ally=[],keys={},joy=null,atk=0,cdM=0,cdG=0,cdS=0,W='sword',gr=1,grMax=0,chainT=0,chv=null,ice=0,wep=[],clean=true,cs=null,doorT=0;
/* a player blinks after a hit, but only while you play: in talks and scenes that clock stands still, so a player could stay invisible */
const shows=q=>scene!=='play'||q.inv<=0||q.down>0||Math.floor(q.inv*10)%2;
const ROOMS={
 main(){return{n:'The school hall',w:20,h:11,c:['#3a2a4e','#402f56'],wall:'#1c0f29',sol:[],it:[],ex:[exit(0,4.5,.9,3,'left',7,13.4),exit(19.1,4.5,.9,3,'right',10,11.6,()=>S.left?'':'Something stops you. Go to the left hall first.')],draw:dMain}},
 left(){const r={n:'The left hall',w:14,h:15,c:['#43365a','#4a3c63'],wall:'#1c0f29',sol:[],it:[],ex:[exit(5.5,14.1,3,.9,'main',1.8,6),exit(0,1.2,.9,2.4,'class',14,3),exit(13.1,1.2,.9,2.4,'toilet',2.4,2.2)],draw:dLeft};
  r.sol.push([T,4.5*T,2*T,9*T],[11*T,4.5*T,2*T,9*T]);
  for(let i=0;i<16;i++){const L=i<8,y=(4.5+(i%8)*1.125+.56)*T;r.it.push({x:L?3.3*T:10.7*T,y,n:'Open locker',off:()=>S.lo>>i&1,fn:()=>search('l',i)})}return r},
 class(){const r={n:'The left room',w:16,h:13,c:['#5a4a3c','#614f40'],wall:'#2a1c14',sol:[[4*T,T,8*T,.7*T]],it:[],ex:[exit(15.1,1.8,.9,2.4,'left',2,2.4)],draw:dClass};
  for(let i=0;i<9;i++){const x=(2+(i%3)*4.6)*T,y=(4.2+Math.floor(i/3)*2.8)*T;r.sol.push([x,y,2.4*T,1.1*T]);r.it.push({x:x+1.2*T,y:y+1.5*T,n:'Search desk',off:()=>S.do>>i&1,fn:()=>search('d',i)})}
  r.it.push({x:1.5*T,y:4.8*T,n:'Press button',off:()=>S.btn,fn:()=>{S.btn=1;got('button');snd(200,.5,'sawtooth',90);shake(5);say('The board slides open! Something is behind it.');keep()}});
  r.it.push({x:8*T,y:2.3*T,n:'Take the note',off:()=>!S.btn||S.note,fn:()=>{S.note=1;keep();paper('note')}});return r},
 toilet(){const r={n:'The right room',w:22,h:10,c:['#4b6a70','#527379'],wall:'#12232a',sol:[[T,6.6*T,12.5*T,2.4*T],[14*T,7.9*T,4.6*T,1.1*T]],it:[],ex:[exit(1.2,0,2.4,.95,'left',12,2.4),exit(19.2,9.05,1.9,.95,'secret',6.5,2.2,()=>{if(S.sec)return'';if(!S.key)return'Locked. The key is in one of the lockers in the hall.';S.sec=1;say('The key fits! The secret room is open.');snd(500,.3,'triangle',900);keep();return''})],draw:dToilet,ghost:{x:17.5*T,y:1.4*T,a:1}};
  for(let i=0;i<5;i++)r.it.push({x:(1+i*2.5+1.25)*T,y:6.3*T,n:'Look inside',off:()=>S.to>>i&1,fn:()=>search('t',i)});return r},
 secret(){return{n:'The secret room',w:13,h:10,c:['#1e2f52','#22355c'],wall:'#0b1226',sol:[[5.2*T,4.2*T,2.6*T,1.5*T]],it:[{x:6.5*T,y:6.2*T,n:'Open the box',off:()=>S.spear,fn:keypad}],ex:[exit(5.5,0,2,.95,'toilet',20,8.2)],draw:dSecret}},
 right(){return{n:'The right hall',w:20,h:13,c:['#3b2340','#422848'],wall:'#190a1e',sol:[[1.5*T,1.4*T,3.6*T,1.3*T],[15*T,1.4*T,3.6*T,1.3*T]],it:[],ex:[exit(8.5,12.1,3,.9,'main',18,6,()=>B||scene==='cut'?'The door is stuck. You have to fight!':'')],draw:dRight}},
 maze(){const n=21,t=Array.from({length:n},()=>Array(n).fill(1)),st=[[1,1]];t[1][1]=0;let far=[1,1],fd=0;while(st.length){const[x,y]=st[st.length-1],o=[[2,0],[-2,0],[0,2],[0,-2]].filter(d=>t[y+d[1]]&&t[y+d[1]][x+d[0]]===1&&x+d[0]>0&&y+d[1]>0&&x+d[0]<n-1&&y+d[1]<n-1);if(!o.length){st.pop();continue}const d=o[RI(0,o.length-1)];t[y+d[1]/2][x+d[0]/2]=0;t[y+d[1]][x+d[0]]=0;st.push([x+d[0],y+d[1]]);if(st.length>fd){fd=st.length;far=[x+d[0],y+d[1]]}}
  const z=1.6;return{n:'???',w:n*z,h:n*z,c:['#c9b04a','#c2a944'],wall:'#8d7722',maze:t,z,sol:[],it:[],ex:[exit(far[0]*z+.3,far[1]*z+.3,1,1,'main',10,6)],draw:dMaze}}};
function enter(id,px,py){if(room)fadeAt=performance.now();if(id!=='maze'&&room&&room.id!=='maze'&&doorT<=0&&Math.random()<.001){id='maze'}
 if(id==='maze'){px=1.8*T*.89*1;py=px}
 const was=MP&&MP.host;if(MP){MP.host=false;MP.wait=now;MP.f='';MP.done=''}en=[];hz=[];sh=[];fxp=[];nums=[];B=null;corpse=null;ally=[];chv=null;ice=0;room=ROOMS[id]();room.id=id;if(id==='maze'){px=py=1.5*room.z*T}
 for(const q of LP){q.x=px;q.y=py}doorT=.35;say(room.n,1.6);
 if(id==='left'){S.left=1;got('left')}if(id==='maze'){got('maze');say('Where... is this? Find the exit.',4)}
 S.left=1;
 if(id==='right'&&!MP)startBoss(S.phase);if(was)mpSend(1);save()}
/* ===== weapons ===== */
const WP={sword:{n:'SWORD',d:1,cd:.6,r:46},spear:{n:'SPEAR',d:2,cd:.6,r:58},saw:{n:'CHAINSAW',d:2,cd:1,r:50},dagger:{n:'DAGGER',d:2,cd:1,r:27,p:1},fist:{n:'GRIEF',d:1,cd:2,r:44},chain:{n:'KNIFE',d:1,cd:.5,r:52},great:{n:'BLADE',d:5,cd:2,r:56},axe:{n:'AXES',d:1,cd:1,r:48},claw:{n:'CLAWS',d:1,cd:2,r:42}};
function arms(pick){wep=['chain'];if(has('lumberjack'))wep.push('saw');if(has('assassin'))wep.push('dagger');if(has('grief'))wep.push('fist');if(has('berserker'))wep.push('axe');if(has('monster'))wep.push('claw');if(has('guardian'))wep.push('great');if(pick)W=pick;if(!wep.includes(W))W=wep[wep.length-1]}
let chAim=0;
let cdT=0;function throwK(){if(scene!=='play'||P.down>0||P.stun>0)return;if(chv){if(chv.st){chv.st=0;chv.b=1;chv.hit=new Set();snd(300,.1,'triangle',500,.03)}else if(!chv.b){chv.b=1;chv.hit=new Set()}return}if(!chAim){chAim=1;return}chAim=0;atk=.22;swing('m',P.fx,P.fy);pvpHit(1,150);chv={x:P.x,y:P.y-8,vx:P.fx,vy:P.fy,l:0,b:0,st:0,hit:new Set()};snd(420,.08,'triangle',200,.03)}
function melee(rep){if(P.stun>0)return;
 if(scene!=='play'||cdM>0||chv||P.down>0)return;const w=WP[W];cdM=w.cd;atk=.22;swing('m',P.fx,P.fy);pvpHit(w.d+(has('strong')?1:0),Math.min(w.r,60));let d=w.d;snd(420,.08,'triangle',200,.03);if(W==='great'&&P.awT>0)d=7;if(W==='axe')d=P.bs||1;
 if(W==='fist')d=grMax?4:gr;if(has('strong'))d++;let n=0;
 for(const e of targets()){const dx=e.x-P.x,dy=(e.y-(e.tall||0)*.25)-P.y,m=hyp(dx,dy)-(e.r||14);if(m<w.r){hit(e,d,W);n++;if(w.p)e.psn=1;if(W!=='fist'&&has('assassin')&&W==='dagger')e.psn=1}}
 if(W==='axe'&&n)P.bs=Math.min(10,(P.bs||1)+1);
 if(W==='great'&&n&&!(P.awT>0)){P.aw=(P.aw||0)+10;if(P.aw>=100){P.aw=100;P.awT=20;P.fb=1;P.hp=maxHp();shake(8);snd(90,.8,'sawtooth',300,.08);say('AWAKENED! 7 damage, 15 hearts, fireballs.',3)}}
 if(W==='fist'&&n&&!grMax){if(gr>=5)grMax=1;else gr++}}
function die(){if(LP[1]){if(LP.some(q=>q!==P&&!(q.down>0))){P.hp=0;P.down=8;say((P===LP[0]?'Player 1':'Player 2')+' is down! Back in 8 seconds.',3);return}P=LP[0];LP.forEach(q=>{q.down=0;q.hp=7})}if(has('cyborg')&&!P.rev){P.rev=1;P.hp=Math.ceil(maxHp()/2);P.inv=2.5;say('REBOOT: half of your hearts are back.');return}
 if(has('monster')&&(P.rv||0)<5){P.rv=(P.rv||0)+1;P.xh=(P.xh||0)+1;P.hp=maxHp();P.inv=2;puff(P.x,P.y-10,'#2446c4',20);say('The monster comes back with one more heart! ('+(5-P.rv)+' left)',3);return}
 let aw1=0;if(P.awT>0){pay(-50);aw1=1}P.awT=0;P.aw=0;P.bs=1;P.rv=0;P.xh=0;
 A.deaths++;got('die');if(A.deaths>=500)got('die500');if(S.lives>0)S.lives--;if(S.lives===0&&S.diff===1&&PIXUI.life())S.lives=1; // an extra life from the shop
 if(S.lives===0&&S.diff===2){if(slotI>=0)SL()[slotI]=null;mpLeave();S=null;save();scene='menu';ui('over');return}
 if(S.diff===1&&S.spear){S.spear=0;arms()}
 const l=allLives();LP.forEach(q=>q.hp=maxHp());if(aw1)P.hp--;P.slow=0;P.inv=1.5;enter('main',10*T,6*T);say(l>0?'You died. Lives left: '+l:'You died. Go through the door to continue the fight.',4);keep();pads();if(!l)ui('out')}
/* ===== bosses ===== */
const BN=['CTHULHU','KUANTADO','CURSE MERCHANT'];
/* each hazard: u(h,dt) returns true when finished */
const HU={
 tor(h,dt){if(h.t>.9){const Q=tgt(h),m=hyp(Q.x-h.x,Q.y-h.y)||1;h.vx+=(Q.x-h.x)/m*1.4*dt;h.vy+=(Q.y-h.y)/m*1.4*dt;const v=hyp(h.vx,h.vy)||1;h.x=cl(h.x+h.vx/v*72*dt,2*T,18*T);h.y=cl(h.y+h.vy/v*72*dt,3*T,11.6*T);each(()=>{if(inR(h.x-26,h.y-30,52,36))hurt(1)})}return h.t>6},
 las(h){if(h.t>1&&!h.z){h.z=1;shake(5);snd(700,.3,'sawtooth',100)}if(h.t>1&&h.t<1.5)each(()=>{if(inR(h.x-1.5*T,h.y-T*.8,3*T,1.7*T))hurt(1)});return h.t>1.8},
 axe(h,dt){if(h.t<.9){const Q=tgt(h);h.x+=(Q.x-h.x)*dt*3;h.y+=(Q.y-h.y)*dt*3;h.x=cl(h.x,5*T,15*T)}if(h.t>1.7&&!h.z){h.z=1;shake(14);snd(90,.6,'sawtooth',40,.1);puff(h.x,h.y,'#a64bd6',30,160);each(()=>{if(inR(h.x-3.5*T,h.y-1.5*T,7*T,3*T))hurt(3)})}return h.t>2.7},
 lzr(h){if(h.t<.5||h.a===undefined){const Q=tgt(h);h.a=Math.atan2(Q.y-4-h.y,Q.x-h.x)}if(h.t>.85&&!h.z){h.z=1;shake(5);snd(1500,.3,'sawtooth',250,.06)}if(h.t>.85&&h.t<1.15)each(()=>{if(seg(h.x,h.y,h.x+Math.cos(h.a)*900,h.y+Math.sin(h.a)*900)<13)hurt(2)});return h.t>1.35},
 worm(h){if(h.t<.8||h.a===undefined){const Q=tgt(h);h.a=Math.atan2(Q.y-h.y,Q.x-h.x)}h.l=5*T*(h.t<.8?0:h.t<1.4?ease((h.t-.8)/.6):h.t<1.8?1:Math.max(0,1-(h.t-1.8)/.6));if(h.l>8)each(()=>{if(seg(h.x,h.y,h.x+Math.cos(h.a)*h.l,h.y+Math.sin(h.a)*h.l)<11)hurt(1)});return h.t>2.4},
 anc(h){if(h.t>1.1&&!h.z){h.z=1;shake(8);snd(120,.4,'square',50);puff(h.x,h.y,'#ccc',14);each(()=>{if(inR(h.x-1.5*T,h.y-.7*T,3*T,1.4*T))hurt(2)})}return h.t>2},
 head(h){if(h.t>1&&!h.z){h.z=1;snd(260,.3,'sawtooth',70);for(let i=0;i<5;i++){const a=i/5*TAU+R(0,1);add('lake',h.x+Math.cos(a)*R(18,42),h.y+Math.sin(a)*R(14,36),{r:R(15,22)})}}return h.t>1},
 lake(h){if(h.t>.5&&h.t<4.6)each(()=>{if(hyp(P.x-h.x,(P.y-h.y)*1.4)<h.r+4)hurt(1)});return h.t>5},
 blob(h){if(h.t>.4)each(()=>{if(hyp(P.x-h.x,(P.y-h.y)*1.6)<24)P.slow=.3});return h.t>5},
 pil(h){if(h.t>1.1&&h.t<2.4)each(()=>{if(inR(h.x-(h.f>0?4:2*T),h.y-14,2*T+4,24))hurt(1)});return h.t>3},
 cloud(h){if(h.t>1.2&&!h.z){h.z=1;shake(4);snd(300,.2,'square',100);puff(h.x,h.y,'#8f7bff',8)}if(h.t>1.2&&h.t<2.2)each(()=>{if(inR(h.x-T,h.y-.5*T,2*T,T))hurt(1)});return h.t>2.5},
 eye(h){if(h.t>1.1&&h.t<3)each(()=>{if(Math.abs(P.x-h.x)<1.5*T+8&&Math.abs(P.y-h.y)<.75*T+10)hurt(2)});return h.t>3.3},
 kn(h,dt){const b=B||h;h.l=h.l||0;if(h.t<.7){if(h.t<.45){const Q=tgt(h),dx=Q.x-h.x,dy=Q.y-h.y,m=hyp(dx,dy)||1;h.vx=dx/m;h.vy=dy/m;h.x=b.x;h.y=b.y-(B?40:0)}return false}h.l+=(h.back?-520:460)*dt;if(h.l>9.5*T)h.back=1;const x=h.x+h.vx*h.l,y=h.y+h.vy*h.l;each(()=>{if(hyp(P.x-x,P.y-y)<16)hurt(1)});return h.back&&h.l<=0},
 nade(h){const k=cl(h.t/.6);h.x=h.sx+(h.tx-h.sx)*k;h.y=h.sy+(h.ty-h.sy)*k;if(h.t>1){shake(6);snd(100,.4,'sawtooth',40,.08);puff(h.x,h.y,'#ffb347',26,140);for(const e of targets())if(hyp(e.x-h.x,e.y-h.y)<60+(e.r||0))hit(e,2,'nade');return true}}};
function bossDie(){const b=B;if(MP)MP.xk=b.k;hz=[];en=[];sh=[];b.on=0;b.q=[];shake(10);
 if(b.k===0){S.phase=1;if(clean)got('sword');if(S.sec)got('secret');corpse={x:b.x,y:4.3*T};startCut('c1')}
 else if(b.k===1){S.phase=2;startCut('c2')}
 else{S.phase=0;S.done=1;S.chain=1;got('end');if(S.diff===2&&!S.impure&&!A.cls)got('pure');if(!MP)loot(S);startCut('c3')}save()}
/* ===== update ===== */
function update(dt){now+=dt;if(msgT>0&&(msgT-=dt)<=0)$('msg').classList.add('hid');shk=Math.max(0,shk-dt*22);
 if(MP&&S){mpTick(dt);if(!S)return}
 if(scene==='cut'){cs.t+=dt;fxp=fxp.filter(p=>(p.t-=dt)>0&&(p.x+=p.vx*dt,p.y+=p.vy*dt,1));CUT[cs.id].u(dt);return}
 if(scene!=='play')return;
 doorT-=dt;P.inv-=dt;P.slow-=dt;P.spd-=dt;if(duo)duoTick(dt);if(P.awT>0){P.awT-=dt;P.fb-=dt;if(P.fb<=0&&near(700)){P.fb=7;const[a,q]=aim();swing('fire',a,q);sh.push({k:'fire',d:5,x:P.x,y:P.y-10,vx:a*260,vy:q*260,hit:new Set()});snd(200,.4,'sawtooth',80)}if(P.awT<=0){P.aw=0;P.hp=Math.min(P.hp,maxHp());say('The power is gone. Fill the bar again.',2)}}cdM-=dt;cdG-=dt;cdS-=dt;atk-=dt;ice-=dt;
 let[dx,dy]=PIXUI.dir(keys,duo);if(P.down>0)dx=dy=0;if(joy){dx=joy.x;dy=joy.y}if(P.stun>0)dx=dy=0;
 const m=hyp(dx,dy);P.mv=m>.1;if(P.mv){const k=Math.min(1,m)/m;dx*=k;dy*=k;P.fx=dx/hyp(dx,dy);P.fy=dy/hyp(dx,dy);const v=108*(has('strong')?2:has('athlete')||has('assassin')?1.5:1)*(P.spd>0?1.5:1)*(P.slow>0?.75:1)*dt;let nx=P.x+dx*v,ny=P.y+dy*v;if(!wall(nx,P.y))P.x=nx;if(!wall(P.x,ny))P.y=ny;P.ph+=dt*10}
 if(keys[' '])melee(1);if(scene!=='play')return;
 for(const e of room.ex)if(P.x>e.x&&P.x<e.x+e.w&&P.y>e.y-4&&P.y<e.y+e.h&&doorT<=0){const l=e.lock?e.lock():'';if(l){say(l,2.5);doorT=1;const cx=room.w*T/2-P.x,cy=room.h*T/2-P.y,q=hyp(cx,cy)||1,sx=Math.sign(cx)*26,sy=Math.sign(cy)*26,up=e.w>e.h;const to=[up?[0,sy]:[sx,0],[cx/q*26,cy/q*26],up?[sx,0]:[0,sy]].find(v=>!wall(P.x+v[0],P.y+v[1]));if(to){P.x+=to[0];P.y+=to[1]}break}enter(e.to,e.px,e.py);return}
 const G=room.ghost;if(G&&G.a>0){if(hyp(P.x-G.x,P.y-G.y)<105)G.go=1;if(G.go){if(G.a===1){got('met');snd(900,.6,'sine',90);say('@$#',1.5)}G.a-=dt*1.6}}
 let u=null,ud=46;for(const i of room.it)if(!(i.off&&i.off())){const d=hyp(i.x-P.x,i.y-P.y);if(d<ud){ud=d;u=i}}if(u!==ro.u){ro.u=u;$('bu').classList.toggle('hid',!u)}
 if(B&&B.on)boss(dt);if(scene!=='play')return;
 for(const h of hz.slice()){h.t+=dt;if(HU[h.k](h,dt))h.z=2;if(scene!=='play'||!hz.length)break}hz=hz.filter(h=>h.z!==2);
 if(scene!=='play')return;
 for(const e of en.slice()){e.hf=(e.hf||0)-dt;if(e.frz>0){e.frz-=dt;continue}const Q=tgt(e),ex=Q.x-e.x,ey=Q.y-e.y,d=hyp(ex,ey)||1;e.ph+=dt*7;
  if(e.k==='mini'){if(d>26){e.x+=ex/d*46*dt;e.y+=ey/d*46*dt}e.cd-=dt;if(e.cd<=0)each(()=>{if(hyp(P.x-e.x,P.y-e.y)<34){e.cd=1.2;hurt(1)}})}
  else{e.f-=dt;e.x+=ex/d*62*dt;e.y+=ey/d*62*dt;if(e.f<=0){en=en.filter(q=>q!==e);puff(e.x,e.y,'#8fdc4a',18,130);puff(e.x,e.y,'#a64bd6',12,110);add('boom',e.x,e.y);snd(110,.25,'sawtooth',50);shake(3);each(()=>{if(inR(e.x-1.5*T,e.y-T,3*T,2*T))hurt(1)})}}if(scene!=='play')return}
 for(const e of targets()){if(e.psn){e.pt=(e.pt||0)+dt;if(e.pt>=5){e.pt=0;hit(e,2,'poison');if(scene!=='play')return}}if(e.bl>0){e.bl-=dt;e.bt=(e.bt||0)+dt;if(e.bt>=1){e.bt=0;puff(e.x,e.y-30,'#e0303f',3);hit(e,1,'bleed');if(scene!=='play')return}}}
 for(const s of sh){s.x+=s.vx*dt;s.y+=s.vy*dt;if(shotWall(s.x,s.y))s.dead=1;for(const e of targets())if(!s.hit.has(e)&&Math.abs(e.x-s.x)<(e.r||12)+6+(s.wide||0)&&s.y<e.y+8+(s.wide||0)&&s.y>e.y-(e.tall||24)-(s.wide||0)){s.hit.add(e);const had=e.psn;hit(e,s.d,s.k);if(s.p&&!had)e.psn=1;if(!s.pierce)s.dead=1;if(scene!=='play')return}}sh=sh.filter(s=>!s.dead);
 if(chv){if(!chv.st)chv.l+=(chv.b?-560:500)*dt;if(chv.l>5*T&&!chv.b){chv.l=5*T;chv.st=1}chv.x=P.x+chv.vx*chv.l;chv.y=P.y-8+chv.vy*chv.l;for(const e of targets())if(!chv.hit.has(e)&&Math.abs(e.x-chv.x)<(e.r||12)+8&&chv.y<e.y+10&&chv.y>e.y-(e.tall||24)){chv.hit.add(e);hit(e,1+(has('strong')?1:0),'chain');if(scene!=='play'||!chv)return}if(chv.l<0)chv=null}
 for(const a of ally){a.a+=dt*1.1;a.t-=dt;if(B&&B.on){a.x=B.x+Math.cos(a.a)*80;a.y=B.y+14+Math.sin(a.a)*34;if(a.t<=0){a.t=2;hit(B,1,'ally');if(scene!=='play')return}}}
 fxp=fxp.filter(p=>(p.t-=dt)>0&&(p.x+=p.vx*dt,p.y+=p.vy*dt,p.vy+=160*dt,1));nums=nums.filter(n=>(n.t-=dt)>0&&(n.y-=26*dt,1))}
HU.boom=h=>h.t>.35;
const HG={/* ground marks */
 tor(h){if(h.t<.9)warn('e',h.x,h.y,30,14,h.t/.9)},las(h){if(h.t<1)warn('r',h.x,h.y,1.5*T,.8*T,h.t)},
 axe(h){if(h.t<1.7)warn('r',h.x,h.y,3.5*T,1.5*T,h.t/1.7)},anc(h){if(h.t<1.1)warn('r',h.x,h.y,1.5*T,.7*T,h.t/1.1)},head(h){warn('e',h.x,h.y,34,20,h.t)},
 worm(h){if(h.t<.8){ell(g,'#12061c',h.x,h.y,12,7);g.globalAlpha=.35;line(g,'#ff5a6e',4,h.x,h.y,h.x+Math.cos(h.a)*5*T,h.y+Math.sin(h.a)*5*T);g.globalAlpha=1}},
 lake(h){const k=cl(h.t*2)*cl((5-h.t)*2);goo(g,h.x,h.y,h.r*k,'#7fd23e');ell(g,'#7a4fb0',h.x+4,h.y-2,4*k,3*k);ell(g,'#1f9a7a',h.x-6,h.y+2,4*k,2*k)},
 blob(h){const k=cl(h.t*2.5)*cl((5-h.t)*2);ell(g,'#2a1150',h.x,h.y,16*k,9*k);ell(g,'#2a1150',h.x+(h.s-1.5)*6,h.y+4,10*k,6*k);if(k>.5)eye(g,h.x,h.y,9,3.4)},
 pil(h){if(h.t<1.1)warn('r',h.x+h.f*T,h.y,T,12,h.t/1.1)},cloud(h){if(h.t<1.2)warn('r',h.x,h.y,T,.5*T,h.t/1.2)},eye(h){if(h.t<1.1)warn('e',h.x,h.y,1.6*T,.9*T,h.t/1.1)},
 boom(h){g.globalAlpha=1-h.t/.35;ell(g,'#8fdc4a',h.x,h.y,1.5*T,T);ell(g,'#fff',h.x,h.y,T,.6*T);g.globalAlpha=1}};
const HD={/* tall parts */
 tor(h){const k=cl(h.t/.9)*cl((6-h.t)*2);for(let i=0;i<13;i++){const y=h.y-i*12.5*k,w=(5+i*2.2)*k;g.strokeStyle=i%3?'#4fd08f':'#4a2370';g.lineWidth=5;g.globalAlpha=.85;g.beginPath();g.ellipse(h.x+Math.sin(now*9+i*.7)*5,y,w,w*.3,0,now*10+i,now*10+i+4.6);g.stroke()}g.globalAlpha=1},
 las(h){if(h.t<1)return;const k=cl((1.8-h.t)*3);F(g,'#2fae78',h.x-20*k,h.y-5*T,40*k,5*T);F(g,'#b9ffdc',h.x-9*k,h.y-5*T,18*k,5*T);for(let i=-3;i<4;i++)line(g,i%2?'#4a2370':'#4fd08f',6,h.x+i*9,h.y+8,h.x+i*15,h.y-(26-Math.abs(i)*4)*k);g.strokeStyle='#6a1b9a';g.lineWidth=8;g.beginPath();g.ellipse(h.x,h.y-3.8*T,38*k,12*k,0,0,TAU);g.stroke()},
 axe(h){const k=cl((h.t-1.35)/.35),a=-1.5*(1-k*k);g.save();g.globalAlpha=h.t<.3?h.t/.3:cl((2.7-h.t)*2);g.translate(h.x-3.5*T,h.y);g.rotate(a);F(g,'#4fd08f',0,-10,6.2*T,20);F(g,'#4a2370',14,-6,5.6*T,12);g.fillStyle='#4fd08f';blob(g,[[5*T,-10],[5.2*T,-1.5*T],[7*T,-1.3*T],[6.6*T,0],[7*T,1.5*T],[5.1*T,1.2*T],[5*T,10]],0,0);g.fillStyle='#6a1b9a';blob(g,[[5.3*T,-12],[5.5*T,-1.1*T],[6.5*T,-T],[6.2*T,0],[6.5*T,T],[5.4*T,.9*T],[5.3*T,12]],0,0);g.restore()},
 lzr(h){const X=Math.cos(h.a||0),Y=Math.sin(h.a||0),x=h.x+X*900,y=h.y+Y*900;if(h.t<.85){const k=h.t/.85;g.globalAlpha=.25+.45*k;line(g,h.t>.5?'#ff5a6e':'#fff',2,h.x,h.y,x,y);g.globalAlpha=.5*k;ell(g,'#fff',h.x,h.y,5+5*k,5+5*k);g.globalAlpha=1;return}const k=cl((1.35-h.t)*4);g.lineCap='round';g.globalAlpha=.35*k;line(g,'#cfe4ff',24,h.x,h.y,x,y);g.globalAlpha=.6*k;line(g,'#eaf4ff',15,h.x,h.y,x,y);g.globalAlpha=k;line(g,'#fff',8,h.x,h.y,x,y);ell(g,'#fff',h.x,h.y,9,9);g.globalAlpha=1},
 worm(h){if(!(h.l>4))return;for(let i=0;i<=h.l;i+=6){for(const q of[0,1]){const o=Math.sin(i*.07+now*8+q*Math.PI)*6;F(g,q?'#3f9bd8':'#8fdc4a',h.x+Math.cos(h.a)*i-Math.sin(h.a)*o-3,h.y+Math.sin(h.a)*i+Math.cos(h.a)*o-3,6,6)}}},
 anc(h){const y=h.y-(1-cl((h.t-.7)/.4))*320;if(h.t<.7)return;g.globalAlpha=cl((2-h.t)*3);F(g,'#5a6270',h.x-6,y-78,12,74);g.strokeStyle='#5a6270';g.lineWidth=5;g.beginPath();g.arc(h.x,y-86,9,0,TAU);g.stroke();g.fillStyle='#8a93a3';blob(g,[[-48,-26],[-34,-2],[0,10],[34,-2],[48,-26],[26,-14],[0,-10],[-26,-14]],h.x,y);g.globalAlpha=1},
 head(h){const k=cl(h.t),x=h.sx+(h.x-h.sx)*k,y=h.sy+(h.y-h.sy)*k-Math.sin(k*Math.PI)*70;ell(g,'#8fdc4a',x,y-10,18,17);ell(g,'#fff',x-6,y-12,5,5);ell(g,'#fff',x+6,y-12,5,5);g.fillStyle='#8fdc4a';blob(g,[[-14,-22],[-16,-36],[-5,-26],[0,-38],[5,-26],[16,-36],[14,-22]],x,y)},
 pil(h){const k=cl(h.t/.7)*cl((3-h.t)*3),e=cl((h.t-1.1)*6)*cl((2.4-h.t)*6);F(g,'#1d0c3a',h.x-11,h.y-4.4*T*k,22,4.4*T*k);F(g,'#35186a',h.x-5,h.y-4.4*T*k,5,4.4*T*k);ell(g,'#1d0c3a',h.x,h.y-4.2*T*k,21*k,19*k);if(k>.6)eye(g,h.x,h.y-4.2*T*k,13,6);if(e>0){for(const q of[14,40]){g.fillStyle='#e9e4f5';blob(g,[[0,-5],[1.7*T*e*h.f,-5],[2*T*e*h.f,0],[1.7*T*e*h.f,5],[0,5]],h.x,h.y-q);F(g,'#5b1a8b',h.x+h.f*8-3,h.y-q-10,6,20)}}},
 cloud(h){const a=cl(h.t*2)*cl((2.5-h.t)*3);g.globalAlpha=a*.9;for(let i=0;i<5;i++)ell(g,i%2?'#cfc2ea':'#efe8ff',h.x-30+i*15,h.y-128-(i%2)*9,17,13);g.globalAlpha=a;const y=h.y-(1-cl((h.t-.95)/.25))*110;if(h.t>.9){g.save();g.translate(h.x,y);g.rotate(.35);F(g,'#e9e4f5',-5,-62,10,60);F(g,'#fff',-5,-62,3,60);F(g,'#5b1a8b',-15,-68,30,7);F(g,'#2c0f4a',-4,-86,8,18);g.restore()}g.globalAlpha=1},
 eye(h){if(h.t<1.1)return;const k=cl((h.t-1.1)*5)*cl((3.3-h.t)*4);ell(g,'#8a4bc0',h.x,h.y,1.5*T,.75*T*k+2);if(k>.2){eye(g,h.x,h.y,1.25*T,12*k,'#3a1a8b')}},
 kn(h){const b=B;if(h.t<.7){g.globalAlpha=.5;for(let i=1;i<10;i++)ell(g,'#ff5a6e',h.x+h.vx*i*T,h.y+h.vy*i*T,3,3);g.globalAlpha=1;return}const x=h.x+h.vx*h.l,y=h.y+h.vy*h.l;chain(g,h.x,h.y,x,y);knife(g,x,y,Math.atan2(h.vy,h.vx),1.2)},
 nade(h){ell(g,'#2c4a2c',h.x,h.y-8-Math.sin(cl(h.t/.6)*Math.PI)*40,7,8);F(g,h.t*10%2<1?'#ff5a5a':'#ccc',h.x-2,h.y-19-Math.sin(cl(h.t/.6)*Math.PI)*40,4,4)}};
addEventListener('resize',view);
function draw(){g.reset();F(g,'#0b0412',0,0,VW,VH);if(scene==='menu'||!room){dMenu();return}
 if(scene==='cut'&&CUT[cs.id].full){CUT[cs.id].d(cs.t);return}
 const cy=por?.42:.5,fx=duo&&LP[1]?(P.x+LP[1].x)/2:P.x,fy=Math.round((scene==='cut'||(B&&B.on)?(P.y*.55+B0y()*.45):P.y)/2)*2,W2=room.w*T,H2=room.h*T;cam.x=W2<=VW?(W2-VW)/2:cl(fx-VW/2,0,W2-VW);cam.y=H2<=VH*(por?.8:1)?(H2-VH)*cy:cl(fy-VH*cy,por?-60:(B||scene==='cut')?-46:0,H2-VH*(por?.72:1));cam.x=Math.round(cam.x/2)*2;cam.y=Math.round(cam.y/2)*2;
 if(scene==='talk')cam.y+=VH*.2;
 g.save();g.translate(Math.round(-cam.x+R(-shk,shk)),Math.round(-cam.y+R(-shk,shk)));floor(room);room.draw(room);
 for(const h of hz)HG[h.k]&&HG[h.k](h);if(ice>0){g.globalAlpha=cl(ice);F(g,'rgba(120,210,255,.4)',P.x-1.5*T,P.y-1.5*T,3*T,3*T);g.strokeStyle='#d5f4ff';g.lineWidth=3;g.strokeRect(P.x-1.5*T,P.y-1.5*T,3*T,3*T);for(let i=0;i<8;i++){g.fillStyle='#b9eaff';const a=i/8*TAU;blob(g,[[-6,0],[0,-26],[6,0]],P.x+Math.cos(a)*40,P.y+Math.sin(a)*36+8)}g.globalAlpha=1}
 const L=[];if(corpse)L.push([corpse.y,()=>CORPSE()]);if(B&&B.on)L.push([B.y,()=>{DB5[B.k](g,B.x,B.y,{hf:B.hf,noknife:hz.some(h=>h.k==='kn'&&h.t>.7)});if(B.frz>0){g.globalAlpha=.4;F(g,'#9fe0ff',B.x-50,B.y-120,100,122);g.globalAlpha=1}}]);
 for(const e of en)L.push([e.y,()=>{if(e.k==='mini'){dMini(g,e.x,e.y,{ph:e.ph,hf:e.hf});F(g,'#000',e.x-16,e.y-84,32,5);F(g,'#58e0a0',e.x-15,e.y-83,30*e.hp/e.mh,3)}else{const s=1+(e.f<1?Math.sin(now*30)*.12:0);line(g,'#8fdc4a',4,e.x-3,e.y-8,e.x-4+Math.sin(e.ph)*4,e.y);line(g,'#a64bd6',4,e.x+3,e.y-8,e.x+4-Math.sin(e.ph)*4,e.y);ell(g,e.f<.8&&now*12%2<1?'#fff':'#a64bd6',e.x,e.y-17,10*s,10*s);ell(g,'#8fdc4a',e.x-4,e.y-20,4,3);ell(g,'#8fdc4a',e.x+4,e.y-13,4,3)}}]);
 for(const h of hz)if(HD[h.k])L.push([h.k==='lzr'&&B?B.y+1:h.y+(h.k==='kn'?99:0),()=>HD[h.k](h),['lzr','las','tor','cloud'].includes(h.k)]);for(const a of ally)if(a.x)L.push([a.y,()=>a.k==='g'?dGhost(g,a.x,a.y):dMini(g,a.x,a.y,{s:.7,k:'#7fe0ff'})]);
 for(const o of mates())L.push([o.y,()=>dMate(o,{skin:o.L.s,eq:o.L.e},o.L.c,o.n,A.fr.some(f=>f.p===o.L.p)?'#8fffc0':'#cfe')]);if(duo&&LP[1])L.push([LP[1].y,()=>{const q=LP[1];if(shows(q))dMate(q,q.acc,'','P2','#ffd54a')}]);
 if(!(cs&&scene==='cut'&&cs.hide))L.push([P.y,()=>{if(P.slow>0)ell(g,'#2a1150',P.x,P.y+8,16,6);if(P.down>0)g.globalAlpha=.4;if(shows(P)){PIXHERO.pet(g,A,'me',P.x,P.y+8,P.fx<0);dPlayer(P.x,P.y)}g.globalAlpha=1;if(atk>0)slashFx(g,P.x,P.y-4,Math.atan2(P.fy,P.fx),WP[W].r>100?30:WP[W].r*.8,1-atk/.22,W==='spear'?'#8fe0ff':'#fff')}]);
 X5(L);L.sort((a,b)=>a[0]-b[0]).forEach(l=>l[2]?l[1]():g.outline(l[1]));
 for(const s of sh){if(s.k==='truck')g.outline(()=>dTruck(s.x,s.y,s.vx<0));else if(s.k==='fire'){ell(g,'#2a0a0a',s.x,s.y,12,11);ell(g,'#ff5a2a',s.x,s.y,8,8);ell(g,'#ffd54a',s.x,s.y,4,4)}else if(s.k==='knife')knife(g,s.x,s.y,Math.atan2(s.vy,s.vx),.6);else if(s.k==='gun')F(g,'#ffd54a',s.x-4,s.y-2,8,4);else line(g,s.k==='ray'?'#ff9aa8':'#3fb0ff',s.k==='ray'?4:8,s.x-s.vx*.07,s.y-s.vy*.07,s.x,s.y)}
 if(MP)for(const s of MP.sp)if(s.k==='truck')dTruck(s.x,s.y,s.vx<0);else if(s.k==='fire'){ell(g,'#ff5a2a',s.x,s.y,9,9);ell(g,'#ffd54a',s.x,s.y,4,4)}else line(g,s.k==='ray'?'#ff9aa8':s.k==='gun'?'#ffd54a':'#3fb0ff',s.k==='gun'?3:6,s.x-s.vx*.06,s.y-s.vy*.06,s.x,s.y);
 if(chAim&&!chv&&scene==='play')for(let i=1;i<=8;i++)ell(g,'#ffd54a',P.x+P.fx*i*20,P.y-8+P.fy*i*20,3,3);
 if(chv)g.outline(()=>{chain(g,P.x,P.y-8,chv.x,chv.y);knife(g,chv.x,chv.y,Math.atan2(chv.vy,chv.vx))});
 for(const p of fxp)F(g,p.c,p.x,p.y,p.s,p.s);g.font='20px VT323,monospace';g.textAlign='center';for(const n of nums){g.fillStyle='#000';g.fillText(n.s,n.x+1,n.y+1);g.fillStyle=n.c;g.fillText(n.s,n.x,n.y)}g.textAlign='left';PIXUI.drawDrops(g);
 if(scene==='play'&&ro.u){const i=ro.u;F(g,'#fff',i.x-2,i.y-20+Math.sin(now*6)*2,4,8);F(g,'#fff',i.x-2,i.y-10+Math.sin(now*6)*2,4,3)}
 if(scene==='cut')CUT[cs.id].d(cs.t);g.restore();
 const X=P.x-cam.x,Y=P.y-cam.y,v=g.createRadialGradient(X,Y,90,X,Y,room.maze?230:B||scene==='cut'?520:340);v.addColorStop(0,'rgba(8,2,14,0)');v.addColorStop(1,'rgba(8,2,14,'+(room.maze?.95:.78)+')');F(g,v,0,0,VW,VH);
 if(scene==='cut'&&CUT[cs.id].o)CUT[cs.id].o(cs.t);fadeFx(g)}
/* ===== cutscenes ===== */
let pcs=null;
const CUT={
 c1:{u(dt){const t=cs.t;if(t>2)corpse.x+=(8.2*T-corpse.x)*Math.min(1,dt*3);if(t<2.8){shk=A.set.shake?3:0;if(Math.random()<.5)puff(corpse.x+R(-40,40),corpse.y-R(10,100),'#8fffc8',1,60)}if(t>2.8&&!cs.z){cs.z=1;shake(14);snd(80,.7,'sawtooth',40,.1)}if(t>7)endCut()},
  d(t){const x=corpse.x,y=corpse.y-60;if(t<3.4){g.save();g.translate(x,y);g.globalAlpha=cl(t/2)*.7*cl((3.4-t)*2);for(let i=0;i<10;i++){g.rotate(TAU/10+t*.004);g.fillStyle=i%2?'#58ffa8':'#d8ffe9';g.beginPath();g.moveTo(0,0);g.lineTo(210,-14);g.lineTo(210,14);g.fill()}g.globalAlpha=1;g.restore()}
   if(t>2.8)spike(ease(cl((t-2.8)/.3)));if(t>3.8){const k=ease(cl((t-3.8)/2.2));dKuan(g,room.w*T+40+(12.4*T-room.w*T-40)*k,4.5*T,{walk:k<1});if(t>6.1)label('KUANTADO',12.4*T,4.5*T-124,'center','#8fdc4a')}}},
 c2:{u(){const t=cs.t;if(!pcs){const c=pic(90,125,1,q=>dKuan(q,45,118));const d=c.getContext('2d').getImageData(0,0,90,125).data;pcs=[];for(let y=0;y<125;y+=2)for(let x=0;x<90;x+=2){const i=(y*90+x)*4;if(d[i+3]>90)pcs.push({x:x-45,y:y-118,c:'rgb('+d[i]+','+d[i+1]+','+d[i+2]+')',vx:R(-60,60),vy:R(-120,10),d:R(0,.5)})}}if(t>1.3&&!cs.z){cs.z=1;shake(8);snd(1400,.4,'sawtooth',200)}if(t>3.2&&!cs.y){cs.y=1;corpse=null}if(t>6&&!cs.x){cs.x=1;snd(70,1,'sawtooth',140,.08)}if(t>10.6)endCut()},
  d(t){const x=12.4*T,y=4.5*T;if(t<3.2){if(t<1.3){dKuan(g,x,y);for(let i=0;i<6;i++)if(t>.4+i*.13)line(g,'#fff',2,x-45,y-100+i*18,x+45,y-(i%2?112:76)+i*18)}else for(const p of pcs){const u=Math.max(0,t-1.3-p.d),fy=p.y+p.vy*u+260*u*u;F(g,p.c,x+p.x+p.vx*u,y+Math.min(fy,8+p.vx*.1),2,2)}}
   else if(t>4.2){const k=t-4.2,hx=10*T,hy=6.2*T,o=ease(cl(k/.8))*ease(cl((4-k)/.7));ell(g,'#05020a',hx,hy,52*o,20*o);g.strokeStyle='#a64bd6';g.lineWidth=3;g.beginPath();g.ellipse(hx,hy,52*o,20*o,0,0,TAU);g.stroke();
    if(k>.9){const r=ease(cl((k-.9)/1.8)),yy=hy+130-r*(130+1.6*T);g.save();g.beginPath();g.rect(0,0,room.w*T,k>2.4?9999:hy+8);g.clip();dMerch(g,hx,yy);g.restore()}
    if(k>4){const m='"You think I die?"';label(m.slice(0,Math.floor((k-4)*14)),10*T,9.6*T,'center','#1a0610');g.font='14px VT323'}}},
  o(t){flashEye(t,3.2)}},
 c3:{full:1,u(dt){const t=cs.t;const at=(q,f)=>{if(t>q&&!(cs.f||={})[q]){cs.f[q]=1;f()}};at(23.1,()=>snd(500,.5,'triangle',1500));at(6.2,()=>{snd(1200,.3,'sawtooth',200);shake(10)});at(9.6,()=>{snd(90,.6,'square',50);shake(10)});at(16.2,()=>snd(1500,.6,'sine',400));for(const q of[19.4,20.3])at(q,()=>{snd(1800,.35,'sawtooth',300,.07);shake(6)});at(21.2,()=>{snd(400,.25,'square',900);snd(700,.3,'triangle',1400)});if(t>29.4)endCut()},
  d(t){const s=Math.min(VW/360,VH/260),ox=VW/2,oy=VH*.45;if(t>=2.2&&t<3.2){flashEye(t,2.2);return}
   if(t>=23&&t<25.8){F(g,'#0b0412',0,0,VW,VH);g.save();g.translate(ox,oy);g.scale(s,s);g.globalAlpha=cl((t-23)*4)*cl((25.8-t)*3);chain(g,-70,-10,30,-10);knife(g,34,-10,0,2.2);g.font="11px 'Press Start 2P',monospace";g.fillStyle='#ffd54a';g.textAlign='center';g.fillText('YOU GOT THE CHAIN KNIFE',0,60);g.restore();g.textAlign='left';return}
   if(t>11.6&&t<16.2){F(g,'#000',0,0,VW,VH);g.font='26px VT323,monospace';g.textAlign='center';g.fillStyle='#4aa8ff';const a=PIXLANG.t('This is not the end,'),b=PIXLANG.t("you're too special."),n=Math.floor((t-12)*16);g.fillText(a.slice(0,Math.max(0,n)),ox,oy);g.fillText(b.slice(0,Math.max(0,n-a.length)),ox,oy+32);g.textAlign='left';return}
   const late=t>=16.2;F(g,late?'#2a1838':'#180a24',0,0,VW,VH);g.save();g.translate(ox+R(-shk,shk),oy+R(-shk,shk));g.scale(s,s);F(g,late?'#3c2550':'#291439',-400,40,800,500);for(let i=-12;i<13;i++)F(g,'rgba(0,0,0,.2)',i*34,40,2,500);
   const pot=(x,lid)=>{ell(g,'#000',x,64,56,13);for(const q of[-36,36])F(g,'#0d0a12',x+q-5,48,10,22);ell(g,'#0d0a12',x,26,58,42);ell(g,'#1d1726',x-18,16,14,20);ell(g,'#2a2433',x,-8,56,12);ell(g,'#050308',x,-8,48,8);for(let i=0;i<5;i++){const a=(now*1.5+i*1.3)%3;g.globalAlpha=Math.max(0,1-a/3)*.7;ell(g,i%2?'#4a2370':'#2a1150',x-30+i*15+Math.sin(now*2+i)*6,-14-a*22,8+a*4,6+a*3)}g.globalAlpha=1;for(const q of[-26,0,26])eye(g,x+q,30,6,2.4,'#6a1b9a');if(lid){g.save();g.translate(x+70,-30);g.rotate(.6);ell(g,'#2a2433',0,0,50,10);F(g,'#2a2433',-6,-16,12,10);g.restore()}};
   const potFront=x=>{g.save();g.beginPath();g.rect(x-70,-8,140,90);g.clip();ell(g,'#0d0a12',x,26,58,42);ell(g,'#1d1726',x-18,16,14,20);for(const q of[-26,0,26])eye(g,x+q,30,6,2.4,'#6a1b9a');g.restore();ell(g,'#2a2433',x,-8,56,12);g.save();g.beginPath();g.rect(x-60,-30,120,22);g.clip();ell(g,'#050308',x,-8,48,8);g.restore()};
   const jail=(x,open)=>{ell(g,'#12061c',x,64,50,14);F(g,'rgba(88,224,160,.45)',x-44,4,88,58);for(let i=0;i<6;i++)ell(g,i%2?'#a64bd6':'#58e0a0',x-34+i*13,30+Math.sin(now*3+i)*10,4,4);ell(g,'#7be8b4',x,4,44,8);if(open)return;for(let i=0;i<8;i++)F(g,'#17131f',x-46+i*12.6,-52,4,116);F(g,'#17131f',x-50,-56,100,9);for(const q of[-30,0,30])eye(g,x+q,-51,6,2.4);chain(g,x-46,-20,x+46,10);chain(g,x-46,24,x+46,-30)};
   const me=(x,y,r=0,o={})=>{g.save();g.translate(x,y);g.rotate(r);g.scale(2.2,2.2);g.translate(-8,-16);g.outline(()=>sprite(g,o));g.restore()};
   if(!late){pot(128,t<9.6);let px=-110,py=72,r=0;if(t>6.9){const k=ease(cl((t-6.9)/.8));px=-110+96*k;r=-.5*k}if(t>8.2){const k=cl((t-8.2)/1.2);px=-14+142*k;py=72-Math.sin(k*Math.PI)*90-k*18;r=k*6.28}
     const bx=30;if(t<9.4){me(px,py,r,{});if(t>9)potFront(128)}else{me(128,-4+Math.min(40,(t-9.4)*30),.15,{});potFront(128);for(let i=0;i<3;i++){const a=(now*2+i)%1;ell(g,'#4a2370',112+i*16,-10-a*14,3,3)}}
     g.outline(()=>dMerch(g,bx,74,{noknife:t>5.5&&t<8.2}));if(t>5.5&&t<8.2){const k=ease(cl((t-5.5)/.7));let kx=bx-30-(bx-30+108)*k;if(t>6.9)kx=px+6;chain(g,bx-30,36,kx,52);chain(g,bx-30,44,kx,60);knife(g,kx+10,52,Math.PI,.9);knife(g,kx+10,60,Math.PI,.9)}
     if(t>6.2&&t<6.45){F(g,'rgba(255,255,255,.8)',-500,-500,1000,1000)}if(t>11){F(g,'rgba(0,0,0,'+cl((t-11)/.6)+')',-500,-500,1000,1000)}}
   else{pot(-130,1);const up=ease(cl((t-21.2)/.5)),zap=t>19.4&&t<21.1,jx=zap?R(-2,2):0;g.save();if(t<21.2)g.globalAlpha=.6;me(-34+jx,84-Math.sin(up*Math.PI)*30-up*6,1.57*(1-up),{});g.restore();
    const k=ease(cl((t-17.5)/1.6)),gx=170-130*k;me(gx,78,0,{plain:1,cls:'',flip:1,shirt:'#f4892a',pants:'#2ea043',held:'taser'});
    if(zap&&(t*12|0)%3!==0){const bolt=(x0,y0,x1,y1)=>{const pts=[[x0,y0]];for(let i=1;i<7;i++)pts.push([x0+(x1-x0)*i/7+R(-5,5),y0+(y1-y0)*i/7+R(-9,9)]);pts.push([x1,y1]);for(const[c,w]of[['#ffd54a',5],['#fff',2]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...pts[0]);for(const p of pts)g.lineTo(...p);g.stroke()}};bolt(gx-30,62,-20,74);bolt(gx-30,62,-46,70);for(let i=0;i<4;i++)F(g,'#ffd54a',-40+R(-18,18),70+R(-14,10),3,3)}
    if(t>21.3&&t<23){g.font="14px 'Press Start 2P',monospace";g.textAlign='center';g.fillStyle='#ffd54a';g.fillText('!',-34,10-Math.sin(cl((t-21.3)*3)*Math.PI)*8);g.font='20px VT323,monospace';g.fillStyle='#f4892a';g.fillText('You are back!',gx,10);g.textAlign='left'}
    if(t>=25.8){g.font="16px 'Press Start 2P',monospace";g.textAlign='center';g.fillStyle='#000';g.fillText('TO BE CONTINUED',3,-69);g.fillStyle='#ffd54a';g.fillText('TO BE CONTINUED',0,-72);g.textAlign='left'}}
   g.restore();if(t>16.2&&t<17.2)F(g,'rgba(255,255,255,'+(17.2-t)+')',0,0,VW,VH);if((t>19.4&&t<19.55)||(t>20.3&&t<20.45))F(g,'rgba(255,240,150,.55)',0,0,VW,VH)}}};
/* ===== multiplayer =====
   js/online.js connects the players. Everything travels in each player's own presence: where they are, what they hit, what they say.
   In a boss fight one player is the host: that page decides which attacks come. Everybody adds up the same damage.
   When the host leaves the hall, the next player takes over and the fight goes on. */
let MP=null,duo=0,mpWant=null,pvpOn=false;
const CAP=PIXNET.CAP,BAD=/\b(fuck\w*|shit\w*|bitch\w*|asshole|cunt|dick|nigg\w*|fag\w*|retard\w*|slut|whore|porn\w*|sex\w*|rape\w*|kys|dm|đm|vcl|vl|đụ\w*|địt\w*|cặc|lồn|đĩ|ngu)\b/giu;
/* back from another app: somebody else may lead the boss fight now */
document.addEventListener('visibilitychange',()=>{if(MP&&!document.hidden&&MP.host){MP.host=false;MP.wait=now}});
/* who a player is comes from the friend code k. That code is too short for the character and the pet, so the look comes beside it: lk = {s, e} */
const looks=new Map(); // the players in this room, me too
 // more players: more health, but less than the number of players (PIXNET.tough)
const HK=new Set(['tor','las','axe','worm','anc','head','blob','pil','cloud','eye','kn','lzr']);
function mpBoss(){if(!room||room.id!=='right'||scene!=='play'){if(scene!=='cut'&&scene!=='talk')MP.host=false;return}
 if(S.st>0){if(!MP.xt)MP.xt=now;if(now-MP.xt>4)MP.host=false;return}MP.xt=0;
 const ms=mates(),hosts=ms.filter(o=>o.b&&typeof o.b.f==='string'&&o.b.f).sort((a,b)=>a.id<b.id?-1:1),h=hosts[0];
 if(MP.host&&h&&h.id<MP.me){MP.host=false;B=null;hz=[];en=[]}
 if(MP.host){if(!B||!B.on)return;{const m1=Math.round(B.bh*PIXNET.tough(ms.length+1));if(m1!==B.mh&&B.mh>0){const h0=B.mh-total()-MP.adj,h1=Math.max(1,Math.round(h0*m1/B.mh));MP.adj=m1-total()-h1;B.mh=m1}} // the health follows the players here now, and keeps its share: a player who leaves does not take the boss down with them
 B.hp=B.mh-total()-MP.adj;if(B.hp<=0){MP.st='x';MP.ev=[];B.dead=1;bossDie()}return}
 if(h){MP.wait=now;const b=h.b,k=num(b.k,0,2)|0,f=b.f.slice(0,20);
  if(MP.done===f){if(!B)waitMsg(h.n);return}
  if(b.st==='x'){if(B&&B.on&&MP.f===f){MP.done=f;MP.heal=1;B.hp=0;B.dead=1;bossDie()}else{MP.done=f;S.phase=Math.min(2,k+1)}return}
  if(MP.f!==f||!B){MP.f=f;MP.d=0;MP.tot.clear();MP.adj=0;hz=[];en=[];MP.seen=-1;S.phase=k;const h0=P.hp,fresh0=MP.heal;startBoss(k);if(!fresh0)P.hp=h0;MP.heal=0;B.follow=1;B.t=num(b.t,0,1e5);B.bh=B.mh;say('You joined the fight of '+h.n+'!')}
  const t=num(b.t,0,1e5);if(Math.abs(B.t-t)>.35)B.t=t;B.mh=num(b.mh,1,1e5);B.hp=Math.min(num(b.hp,0,1e5),B.mh);total();
  if(Array.isArray(b.e))for(const e of b.e){if(!Array.isArray(e)||!(e[0]>MP.seen))continue;MP.seen=num(e[0],0,1e9);const age=Math.max(0,t-num(e[5],0,1e5));if(age>1.2||hz.length>60||en.length>40)continue;const x=num(e[2],0,700),y=num(e[3],0,500),tp=lab(e[4]);
   if(e[1]==='mini'||e[1]==='bomb'){if(MP.dead.has(f+e[0]))continue;const q=mkE(e[1],x,y);q.id=e[0];q.tp=tp;en.push(q)}else if(HK.has(e[1])){const o={k:e[1],x,y,t:age,tp,id:e[0]};for(const z of['vx','vy','f','s','sx','sy'])if(e[6]&&e[6][z]!==undefined)o[z]=num(e[6][z],-1e3,1e3);hz.push(o)}}
  for(const o of ms)for(const z of o.kl)fallen(z);return}
 /* nobody leads: the first player in the hall starts or goes on */
 const first=ms.every(o=>MP.me<o.id),w=now-MP.wait;if(w<.7||(!first&&w<2.5))return;
 if(B&&B.on){const hp=B.hp,mh=B.mh;MP.host=true;MP.st='f';MP.ev=[];MP.eid=Math.max(MP.eid,MP.seen)+1;MP.f=MP.f.slice(0,14)+'.'+Math.floor(R(0,1e4)).toString(36);MP.d=0;MP.tot.clear();B.follow=0;B.w=1.5;MP.nmax=Math.max(1,Math.round((mh/B.bh-1)/.75+1));MP.adj=mh-hp;say('You lead the fight now!')}
 else mpHost(S.phase)}
let lastP='';function mpSend(force){if(!MP||!S||!room)return;const on=scene==='play'||scene==='cut'||scene==='talk',q={v:4,k:frCode(A),lk:{s:A.skin,e:A.eq},n:A.name,r:on?room.id:'',x:Math.round(P.x),y:Math.round(P.y),l:P.fx<0?1:0,m:P.mv?1:0,w:W,h:Math.max(0,P.hp),mh:maxHp(),a:MP.a,ak:MP.at.map(v=>typeof v==='number'?rnd(v):v),g:MP.flags,c:MP.chat,pv:pvpOn?1:0,aw:P.awT>0?1:0,de:A.desc.slice(0,100),hv:MP.hits,fq:[...MP.fq].slice(0,40),d:[MP.f,MP.d],kl:MP.kills.slice(-16),
 b:MP.host&&room.id==='right'&&on?{f:MP.f,k:MP.st==='x'?MP.xk:B?B.k:0,t:B?rnd(B.t):0,hp:B?Math.max(0,B.hp):0,mh:B?B.mh:1,st:MP.st,e:MP.ev}:null};
 if(q.b)q.it=null;else socialOut(q);
 const s=JSON.stringify(q);if(s===lastP&&!force)return;lastP=s;MP.r.presence(q)}
/* drawing other people */
const HELD={sword:'sword',spear:'spear',saw:'saw',dagger:'dagger',fist:'fist',chain:'chain',great:'great',axe:'axe',claw:'claw'};
/* ===== screens ===== */
const U=$('ui');let back=null,curUI='';
let busyAcc=false; // a new username or password is on its way
let newMode='normal'; // picked in CHOOSE MODE
const logo='<div class="ptitle"><small>PIXEL SURVIVAL</small><h1>CHAPTER 5</h1><p>Step into the Unknown</p></div>';
const UI={
 title(){panel('',logo+btn('pix','LOG IN / REGISTER','','go')+btn('home','HOME'),null,'bare')},
 bye(){panel('LOG OUT','<p>'+(cloud&&cloud.ok||PIXSAVE.online?'Your account is saved. Log in again with your name and password, even after you close the game.':'Your account stays in this browser on this device.')+'</p><div class="err" id="er"></div>'+btn('out','LOG OUT'),'account')},
 /* a chapter opens with its one game, the lives and the coins. Everything else (skin, shop, classes, achievements, friends, account, setting) is on the Home screen: js/hub.js */
 menu(){scene='menu';S=null;room=null;hudOff();const s=saved(),k=s?DK[s.diff]:'normal';panel('',logo+'<img src="assets/pics/chapter-5.webp" alt="" class="ppic" width="800" height="450">'+'<div class="bank">'+coin(A.coins)+'</div>'+(s?'<p class="plast"><span>'+DIFF[DK[s.diff]].n+'</span> · <span>'+(s.st>2?'At the edge':s.st>1?'On the long road':s.st?'The decision':s.phase?'Next: '+BN[s.phase]:s.done?'Finished! Play again':'At the pot')+'</span></p>'+btn('cont','CONTINUE','','go')+btn('go','NEW GAME','data-v="sure"'):btn('go','START','data-v="sure"','go'))+(k==='normal'?btn('go','BUY LIVES','data-v="lives"'):'')+btn('home','HOME'),null,'play');if(s)U.append(PIXUI.corner(k,s.lives))},
 /* a new game: which mode. The scene of the menu shows around it */
 sure(){panel('','','menu');PIXUI.choose(5,{note:saved()&&PIXUI.OLD,pick:k=>{PIXUI.close();newMode=k;ACT.fresh()},onBack:()=>{PIXUI.close();ui('menu')}})},
 /* no lives left: the game waits here, also after the player goes Home to claim coins */
 out(){scene='pause';const ok=A.coins>=LIFE.packs[0][1];panel('NO LIVES LEFT','<p>You have '+coin(A.coins)+'.</p><p>Buy lives to play on:</p>'+LIFE.packs.map(k=>btn('pack',PIXUI.packText(k),'data-v="'+k[0]+'" '+(A.coins<k[1]?'disabled':''),'go')).join('')+(MP?'':'<p class="dim">'+PIXUI.EARN+' A new game has '+LIFE.free+' lives again, and you keep your coins.</p>')+(ok||MP?'':PIXSAVE.claims()?'<p>Claim an achievement on the Home screen to get coins, then press CONTINUE here.</p>':'')+(MP?'':btn('newgame','NEW GAME'))+(ok||MP?'':btn('go','START OVER AS A NEW PLAYER','data-v="wipe"'))+btn('home','HOME')+(MP?'':'<p class="dim">Your game is saved.</p>'))},
 wipe(){panel('START OVER?','<p>You become a new player. This deletes, on all your devices:</p><p>Your games in <b>all chapters</b>, your coins, achievements, classes and items.</p><p>You keep your username, password, friends and character. This can not be undone.</p><div class="err" id="er"></div>'+btn('wipe','DELETE AND START OVER'),'out')},
 rules(){panel('RULES FOR PIXEL SURVIVAL','<p class="dim">Everybody has to follow these. The multiplayer chat already hides bad words, links and phone numbers. The bot gives ban points by itself. With 15 ban points you can not play online for 24 hours.</p><ol class="rules">'+RULES.map(r=>'<li>'+r+'</li>').join('')+'</ol>','menu')},
 friends(m){const on=cloud&&cloud.write!==false,rq=A.rq.map(byPid).filter(Boolean),as=asks();netSig=sig();
  panel('FRIENDS','<div class="err" id="er">'+(m||'')+'</div>'+(rq.length||as.length?'<h2>Wants to add you</h2>'+rq.map(a=>'<div class="row"><span>'+esc(a.name)+' <span class="dim">@'+esc(a.u)+'</span></span>'+btn('acc','ACCEPT','data-v="'+pid(a)+'"','go s f0')+btn('dec','DECLINE','data-v="'+pid(a)+'"','s f0')+'</div>').join('')+as.map(a=>'<div class="row"><span>'+esc(a.n)+' <span class="dim">@'+esc(a.u)+'</span></span>'+btn('nacc','ACCEPT','data-v="'+esc(a.o+'/'+a.p)+'"','go s f0')+btn('ndec','DECLINE','data-v="'+a.p+'"','s f0')+'</div>').join(''):'')+
  (on&&!A.on?'<div class="card" style="--c:#58e0a0"><b>Online friends</b><span>Let players on other devices find you by username. Everybody who can open this game page will see your name, description, look and achievements.</span>'+btn('non','TURN ON','','go')+'</div>':'')+
  '<h2>Add a friend</h2><label for="fs2">Username'+(on&&A.on?' (any device)':' or ID on this device')+', or a friend code</label><div class="row"><input id="fs2" autocomplete="off" autocapitalize="none" placeholder="minh, or ps-...">'+btn('find','ADD','','go f0')+'</div><div id="fr"></div>'+
  '<h2>My friend code</h2><p>'+(on&&A.on?'For friends who do not use this page. ':'')+'Send it to your friend on any phone or computer. They paste it in the box above, and you paste theirs.</p><textarea id="mf" rows="2" readonly aria-label="My friend code">'+esc(frCode(A))+'</textarea>'+btn('fcopy','COPY MY FRIEND CODE')+
  (A.out.length?'<h2>Waiting for them</h2>'+A.out.map(q=>'<div class="row"><span>'+esc(q.n)+'</span>'+btn('nout','CANCEL','data-v="'+q.p+'"','s f0')+'</div>').join(''):'')+
  '<h2>Your friends ('+A.fr.length+')</h2>'+(A.fr.length?'<div class="grid">'+A.fr.map(f=>'<div class="card"><span data-p="'+f.p+'" style="align-self:center"></span><b>'+esc(fresh(f).n)+'</b><span class="dim">@'+esc(fresh(f).u)+(f.o?' · online friend':'')+'</span>'+btn('prof','PROFILE','data-v="'+f.p+'"','s')+'</div>').join('')+'</div>':'<p class="dim">Nobody yet. Send your code to a friend!</p>')+(on&&A.on?btn('noff','TURN OFF ONLINE FRIENDS','','s'):''),'menu');U.querySelectorAll('[data-p]').forEach(e=>{const f=fresh(A.fr.find(q=>q.p===e.dataset.p));e.append(wpic({acc:{skin:f.s,eq:f.e},cls:f.c},3))})},
 prof(p){const g0=A.fr.find(q=>q.p===p);if(!g0)return ui('friends');const f=fresh(g0);panel('FRIEND','<div id="pp" style="align-self:center"></div><div style="text-align:center"><b>'+esc(f.n)+'</b> <span class="dim">@'+esc(f.u)+'</span><p>'+esc(f.d||'No description.')+'</p><p class="dim">Joined '+esc(f.j||'?')+'<br>Class: '+(f.c?CLS[f.c][0]:'none')+'<br>Achievements: '+f.a+'/22'+(f.w?'<br>Finished Chapter 4':'')+'<br>Friends: '+f.f+'</p></div>'+(byPid(p)||f.o?'':'<p class="dim">To update this profile, paste a new friend code from '+esc(f.n)+'.</p>')+btn('unfr',delAsk===p?'SURE? UNFRIEND':'UNFRIEND','data-v="'+p+'"'),'friends');$('pp').append(wpic({acc:{skin:f.s,eq:f.e},cls:f.c,held:'sword'},6))},
 how2(){panel('HOW DO YOU PLAY?','<div class="grid"><div class="card"><b>Single player</b><span>Play, fight, buy and run all alone.</span>'+btn('solo','CHOOSE','','go')+'</div><div class="card" style="--c:#ffd54a"><b>2 players, 1 computer</b><span>Player 1: W A S D, Space, E, Q<br>Player 2: arrow keys, Enter to hit<br>Needs a keyboard.</span>'+btn('duo','CHOOSE')+'</div></div>','menu','wide')},
 multi(m){panel('MULTIPLAYER','<p>'+(m||'')+'</p>'+(mpWant?btn('mpgo','TRY AGAIN','','go'):'')+btn('home','HOME'))},
 story(){panel('THE SCHOOL','<p>The crack throws you out of the Under World and into a school. The lights are out. Nobody is here.</p><p>Search the <b>left hall</b> before you open the <b>right hall</b>.</p>'+btn('start','START','','go'),'menu')},
 shop(m){panel('SHOP','<div class="row"><div class="f0" id="sk0"></div><p>"Just take it and leave the money here. Don\'t interrupt me, ok?"<br>You have '+coin(A.coins)+'</p></div><div class="err" id="er">'+(m||'')+'</div>'+[['SPECIAL CHARACTERS',goods('who')],['PETS',goods('pet')],['SPECIAL ITEMS',goods()],['ITEMS',SHOP]].map(([h,l])=>'<h2>'+h+'</h2><div class="grid goods">'+l.map(i=>{const o=A.own.includes(i[0]),off=i[4]&&!limOpen();return'<div class="card"><span data-p="'+i[0]+'" style="align-self:center"></span><b>'+i[1]+'</b><span class="dim">'+({head:'Head',shirt:'Shirt',back:'Backpack',eye:'Eye',hand:'Hand (hold)',hood:'Hoodie',who:'Character',pet:'Pet'})[i[3]]+(i[4]?'. Limited: on sale every second day':'')+'</span>'+(o?'<button disabled>OWNED</button>':btn('buy',off?'COMES BACK TOMORROW':i[2]+' COINS','data-v="'+i[0]+'" '+(off||A.coins<i[2]?'disabled':''),'go')+(i[5]?'<div class="row"><input aria-label="Secret code" id="k_'+i[0]+'" placeholder="or code..." autocomplete="off">'+btn('bcode','OK','data-v="'+i[0]+'"','f0 s')+'</div>':''))+'</div>'}).join('')+'</div>').join(''),'menu','wide');
  $('sk0').append(wpic({plain:1,cls:'',shirt:'#f3eafa',pants:'#a64bd6'},3));U.querySelectorAll('[data-p]').forEach(e=>{const i=e.dataset.p;const k=ITEM[i].s;e.append(k==='pet'?PIXHERO.petPic(i,3):wpic({acc:k==='who'?{skin:{...A.skin,who:i},eq:{}}:{skin:A.skin,eq:{[k]:i}},cls:''},3))})},
 classes(m){panel('CLASSES','<p>You have '+coin(A.coins)+'. Buy a class, then equip it. It is saved in your account.</p>'+(PIXHERO.get(A.skin.who)?'<p class="dim">Your character looks the same in every chapter. A class changes what you can do.</p>':'')+'<div class="err" id="er">'+(m||'')+'</div><div class="grid">'+Object.entries(CLS).sort((x,y)=>(x[0]==='admin')-(y[0]==='admin')).map(([k,c])=>{const o=A.classes.includes(k),e=A.cls===k;return'<div class="card"><span data-p="'+k+'" style="align-self:center"></span><b>'+c[0]+'</b><span>'+c[2]+'</span>'+(o?btn('cls',e?'TAKE OFF':'EQUIP','data-v="'+k+'"',e?'':'go'):k==='admin'?'<label for="ka">Secret code</label><div class="row"><input id="ka" placeholder="....." autocomplete="off">'+btn('admin','OK','','f0 s')+'</div>':btn('bcls',c[1]+' COINS','data-v="'+k+'" '+(A.coins<c[1]?'disabled':''),'go'))+'</div>'}).join('')+'</div>','menu','wide');
  const HL={lumberjack:'saw',alien:'ray',spy:'gun',cyborg:'blaster',assassin:'dagger',grief:'fist',guardian:'great',berserker:'axe',monster:'claw',admin:'spear',curse:'sword',smiley:'sword',strong:'sword'};U.querySelectorAll('[data-p]').forEach(e=>e.append(wpic({cls:e.dataset.p,held:HL[e.dataset.p]},3)))},
 account(m){panel('ACCOUNT','<div class="row"><div class="f0" id="pp"></div><div><b data-raw>'+esc(A.name)+'</b><br><span class="dim">@'+esc(A.u)+' · ID '+A.id+'<br>Joined '+esc(A.joined)+'</span><br>'+esc(A.desc||'No description.')+'</div></div><label>Ban points 0/15</label><div class="err" id="er">'+(m||'')+'</div>'+
  '<details><summary>Redeem ECOH Coins</summary><label for="rc">Code</label><input id="rc" autocomplete="off">'+btn('redeem','REDEEM')+'</details><details><summary>Change name</summary><label for="nn">Change to (20 letters max)</label><input id="nn" maxlength="20" autocomplete="off">'+btn('cname','CONFIRM?')+'</details><details><summary>Change username</summary><label for="nu">Change to @ (20 letters max). You log in with it.</label><input id="nu" maxlength="20" autocomplete="off" autocapitalize="none">'+btn('cuser','1000 ECOH COINS')+'</details><details><summary>Change password</summary><label for="p1">Password now</label><input id="p1" type="password" autocomplete="off"><label for="p2">New password</label><input id="p2" type="password" autocomplete="off">'+btn('cpass','CONFIRM?')+'</details><details><summary>Change description</summary><label for="ds">Up to 200 letters, no links</label><textarea id="ds" rows="4" maxlength="200">'+esc(A.desc)+'</textarea>'+btn('cdesc','CONFIRM')+'</details>'+
  '<details><summary>Upload an accessory</summary><p class="dim">The colour in the corner of the picture is cut off. It goes into your own skins on this device.</p><label for="an">Name of item</label><input id="an" maxlength="20" autocomplete="off"><label>Where to put it on the body</label><div class="row">'+['head','shirt','backpack','hand'].map(k=>btn('at',k,'data-v="'+k+'"',upAt===k?'go s':'s')).join('')+'</div><label for="af">Picture</label><input id="af" type="file" accept="image/*">'+btn('upl','100 ECOH COINS')+'</details>'+
  ''+btn('go','LOG OUT','data-v="bye"'),'menu');$('pp').append(wpic({held:'sword'},3))},
 pause(){panel('PAUSED',btn('resume','RESUME','','go')+btn('go','SETTING','data-v="set"')+btn('go','PET','data-v="pet"')+btn('go','HOW TO PLAY','data-v="how"')+btn('home','HOME')+(MP?'<p class="dim">The game goes on without you while you are here.</p>':'<p class="dim">Your slot saves by itself'+(storeOK?'.':', but not on this screen.')+'</p>'))},
 over(){hudOff();room=null;panel('<span style="color:#ff5a6e">GAME OVER</span>','<p>You have no lives left. '+(slotI<0?'This online game is over for you.':'This game was deleted.')+'</p>'+btn('go','PLAY AGAIN','data-v="menu"','go')+btn('home','HOME'))},
 end(){hudOff();panel('TO BE CONTINUED','<p>Who is the guy in the orange shirt?</p><p>The <b>Cursed Chain Knife</b> is yours. Open this slot again to fight with it.</p>'+btn('home','HOME','','go')+btn('go','PLAY AGAIN','data-v="menu"'))}};
let wait=false,cSex=0,delAsk=-1,upAt='head';
let netSig='';setInterval(async()=>{if(!cloud||!A||!A.on||curUI!=='friends'||document.hidden)return;const k=curUI;await netSync();if(curUI===k&&sig()!==netSig&&!/INPUT|TEXTAREA/.test((document.activeElement||{}).tagName)){keepUI('friends')}},15000);
function play(i){mpLeave();slotI=i;S=SL()[i];begin()}
function begin(){setTimeout(()=>{if(!MP&&scene==='play')PIXUI.tipSoon()},300);if(LP[1])LP.pop();P=LP[0];P.down=0;if(duo){const g0=!A.skin.long;LP.push({x:0,y:0,hp:7,mh:7,inv:1,slow:0,spd:0,fx:1,fy:0,ph:0,fl:0,w:'sword',cd:0,at:0,down:0,acc:{skin:g0?{shirt:'#e87fb0',pants:'#e87fb0',hair:'#4a3018',skin:'#f2c396',backpack:'#b04a80',skirt:1,long:1}:{shirt:'#2ea043',pants:'#5c3a22',hair:'#222222',skin:'#d9a066',backpack:'#255a92'},eq:{}}})}if(!S.v){S.v=1;if(tester()&&!S.done)S.spear=S.chain=0}if(S.given!==1&&A.cls){S.given=1;if(has('scientist')){S.ph+=2;S.ps+=2}if(has('assassin'))S.ph+=1;if(has('spy'))S.nade+=2}P.bs=1;P.aw=P.awT=P.rv=P.xh=0;chAim=0;P.hp=maxHp();P.rev=0;P.inv=1;P.slow=P.spd=0;W='chain';S.chain=1;S.spear=0;gr=1;grMax=0;cdM=cdG=cdS=0;arms();if(has('lumberjack')&&!S.spear)W='saw';if(has('assassin'))W='dagger';if(has('grief'))W='fist';if(has('guardian'))W='great';if(has('berserker'))W='axe';if(has('monster'))W='claw';if(S.chain&&S.done)W='chain';room=null;resume();enter('main',8.4*T,7*T);drawInv();pads();save();if(S.lives===0){if(PIXUI.life()){S.lives=1;keep()}else ui('out')}}
/* HOW TO PLAY and SETTING are the same screens as in the other chapters (js/shared.js) */
const SHARED={lives:()=>PIXUI.lives(()=>{PIXUI.close();keepUI('menu')}),how:()=>PIXUI.how(5,PIXUI.close),set:()=>PIXUI.fourSettings(A.set,()=>{view();save()},PIXUI.close),pet:()=>PIXUI.petScreen(PIXUI.close)};
PIXUI.bar({on:()=>scene==='play'&&!!A&&!!S,note:()=>MP?'Your friends play on without you. Your coins and achievements are saved.':'',stop:()=>pauseG(),go:()=>resume(),set:back=>PIXUI.fourSettings(A.set,()=>{view();save()},back),lives:()=>[DK[S.diff],S.lives]});
const ACT={back:()=>back&&ui(back),go:v=>SHARED[v]?SHARED[v]():ui(v),home:()=>PIXUI.home(),
 pix(){PIXSAVE.open()},
 prof:v=>UI.prof(v),
 fcopy(){const t=$('mf');t.select();const ok=()=>err('Copied! Send it to your friend.');try{navigator.clipboard.writeText(t.value).then(ok,()=>{document.execCommand('copy');ok()})}catch(e){document.execCommand('copy');ok()}U.scrollTop=0},
 async find(){const raw=plain($('fs2').value).trim(),e=$('fr');if(!raw)return;
  if(/ps-|psf-/i.test(raw)){const f=rdFr(raw);if(!f){e.innerHTML='<p class="err">Wrong or damaged friend code. Copy the whole code.</p>';return}if(f.p===pid(A)){e.innerHTML='<p class="err">That is your own code. Send it to your friend!</p>';return}if(A.fr.length>=60&&!A.fr.some(q=>q.p===f.p))return err('Your friend list is full (60).');const o=A.fr.find(q=>q.p===f.p);if(o&&o.o)return ui('friends','You are friends already.');const old=befriend(f);return ui('friends',esc(f.n)+(old?' is updated.':' is your friend now! Send your code back so you are on their list too.'))}
  const x=raw.toLowerCase().replace(/^@/,''),a=Object.values(DB.accs).find(q=>q.u===x||String(q.id)===x),rows=[];
  if(a&&a!==A){const p=pid(a),is=A.fr.some(f=>f.p===p);rows.push([a.name,a.u,is?'Already friends':a.rq.includes(pid(A))?'Waiting for them':'',btn('req','ADD','data-v="'+p+'"','go s f0')])}
  if(cloud&&A.on){e.innerHTML='<p class="dim">Searching...</p>';await limit(netSync(),9000);if(curUI!=='friends')return;for(const n of NET.values())if(n.u===x&&n.o!==cloud.id){rows.push([n.n,n.u,A.fr.some(f=>f.p===n.p)?'Already friends':A.out.some(f=>f.p===n.p)?'Waiting for them':'',btn('nreq','ADD','data-v="'+esc(n.o+'/'+n.p)+'"','go s f0')])}}
  $('fr').innerHTML=rows.length?rows.map(r=>'<div class="row"><span>'+esc(r[0])+' <span class="dim">@'+esc(r[1])+'</span></span>'+(r[2]?'<span class="dim f0">'+r[2]+'</span>':r[3])+'</div>').join(''):'<p class="err">'+(a===A?'That is you.':'Nobody found with that username. Ask your friend for their friend code.')+'</p>'},
 async non(){A.on=1;save();err('Turning on...');await limit(netPub(),9000);if(netErr){A.on=0;save();return ui('friends','You can not go online on this page. Use the friend code, it works everywhere.')}await limit(netSync(),9000);ui('friends','Online friends are on. Friends can search @'+esc(A.u)+'.')},
 noff(){A.on=0;A.out=[];A.fr.forEach(f=>delete f.o);save();netPub();ui('friends','Online friends are off. Your profile is gone from the page.')},
 nreq:v=>{const x=NET.get(v);if(!x)return;if(x.out.includes(pid(A)))return ACT.nacc(v);A.no=A.no.filter(p=>p!==x.p);A.out.push({p:x.p,o:x.o,n:x.n});save();netPub();ui('friends','Request sent to '+esc(x.n)+'. They need to accept it.')},
 nacc:v=>{const x=NET.get(v);if(!x)return;befriend(cleanPro(x));netPub();ui('friends',esc(x.n)+' is your friend now!')},ndec:v=>{A.no.push(v);save();ui('friends','Declined.')},nout:v=>{A.out=A.out.filter(q=>q.p!==v);save();netPub();ui('friends','Cancelled.')},
 req:v=>{const a=byPid(v);if(!a)return;if(A.rq.includes(v))return ACT.acc(v);if(!a.rq.includes(pid(A)))a.rq.push(pid(A));touch(a);save();ACT.find()},
 acc:v=>{const a=byPid(v);if(!a)return;a.fr=a.fr.filter(f=>f.p!==pid(A));a.fr.push(cleanPro(myPro(A)));a.rq=a.rq.filter(p=>p!==pid(A));touch(a);befriend(cleanPro(myPro(a)));ui('friends',esc(a.name)+' is your friend now!')},dec:v=>{A.rq=A.rq.filter(p=>p!==v);save();ui('friends','Declined.')},
 unfr:v=>{if(delAsk!==v){delAsk=v;return UI.prof(v)}delAsk=-1;A.fr=A.fr.filter(f=>f.p!==v);const a=byPid(v);if(a){a.fr=a.fr.filter(f=>f.p!==pid(A));touch(a)}save();netPub();ui('friends','Removed from your friends.')},
 out(){PIXSAVE.out()},fresh(){saved();if(matchMedia('(any-hover:hover)').matches)ui('how2');else ACT.solo()},solo(){duo=0;ui('story')},duo(){duo=1;ui('story')},mpgo(){goJoin()},
 mppvp:()=>{if(MP&&MP.r.host)MP.r.setPvp(!pvpOn)},
 mpadd:v=>{const o=MP&&MP.peers.get(v);if(!o)return ui('list');MP.fq.add(o.L.p);PIXSAVE.api('ask',{name:o.L.u}).catch(()=>{});if(o.fq.includes(pid(A)))befriend(cleanPro(Object.assign({},o.L,{n:o.n})));mpSend(1);ui('list',o.fq.includes(pid(A))?esc(o.n)+' is your friend now!':'Asked '+esc(o.n)+'.')},mute:v=>{MP.mute=MP.mute||new Set();MP.mute.has(v)?MP.mute.delete(v):MP.mute.add(v);ui('list')},
 pack(v){if(!S||S.lives||!PIXUI.buy(v))return;PIXUI.life();S.lives=1;keep();resume();say(PIXUI.newLives(v),3)},newgame(){ACT.leave();ui('sure')},
 async wipe(){if(!PIXUI.poor()||!S||S.lives)return;mpLeave();S=null;scene='menu';slotI=0;const n=DB.n,f=newAcc(A.u,A.key,false);DB.n=n;for(const k of['name','key','id','joined','salt','h','px','desc','set','skin','fr','rq','out','no','on','fol','flw','blk','by','sold','mk','ban','banT','good','day','reps','buys'])f[k]=A[k];f.own=[];f.rs=Date.now();f.wl={r:f.rs,d:{}};DB.accs[A.u]=A=f;D5[A.key]=okS();D5[A.key+'~a']={};PIXUI.four.reset(f.rs);PIXUI.four.wear(A);save();await PIXSAVE.reset();PIXUI.home()},
 start(){const s=SL()[slotI]=newSlot(newMode);save();play(slotI)},
 cont(){if(!saved())return;duo=0;play(slotI);got('load')},
 buy:v=>{const i=ITEM[v];if(A.own.includes(v)||A.coins<i.p||(i.lim&&!limOpen()))return;pay(-i.p);own(v)},bcode:v=>{if(H(norm($('k_'+v).value))!==SECRET)return err('Wrong code.');own(v)},
 bcls:v=>{const c=CLS[v];if(A.classes.includes(v)||A.coins<c[1])return;pay(-c[1]);A.classes.push(v);wearCls(v);ui('classes',c[0]+' is yours and equipped!')},cls:v=>{wearCls(A.cls===v?'':v);keepUI('classes')},admin(){if(H(norm($('ka').value))!==SECRET)return err('Wrong code.');A.classes.push('admin');wearCls('admin');ui('classes','Admin class unlocked!')},
 redeem(){const x=norm($('rc').value),h=H(x),n=h===GGH?100:h===SECRET?1000:0;if(!n)return err('Wrong code.');if(A.used[h])return err('You already used this code.');A.used[h]=1;pay(n);ui('account','+'+n+' ECOH Coins!')},
 cname(){const n=$('nn').value.trim();if(!n)return err('Write a name first.');A.name=n.slice(0,20);save();ui('account','Name changed.')},
 async cuser(){if(busyAcc)return;const u=$('nu').value.trim().toLowerCase();if(!/^[\p{L}\p{N}_. -]{2,20}$/u.test(u))return err('Use 2 to 20 letters or numbers.');if(DB.accs[u])return err('That username is taken.');if(A.coins<1000)return err('You need 1000 ECOH Coins.');busyAcc=true;const e=await PIXSAVE.rename(u).finally(()=>{busyAcc=false});if(e)return err(e);pay(-1000);delete DB.accs[A.u];A.u=u;DB.accs[u]=A;DB.last=u;save();ui('account','Username changed. Use it to log in.')},
 async cpass(){if(busyAcc)return;if(!PIXSAVE.check($('p1').value))return err('The password now is wrong.');if($('p2').value.length<4)return err('The new password needs 4 letters or more.');const next=$('p2').value;busyAcc=true;const e=await PIXSAVE.repass($('p1').value,next).finally(()=>{busyAcc=false});if(e)return err(e);A.h=H(A.salt+next);A.px=PIXSAVE.pass;save();ui('account','Password changed.')},
 cdesc(){const d=$('ds').value.slice(0,200);if(/https?:|www\.|\.com|\.vn/i.test(d))return err('No links in the description (rule 8).');A.desc=d;save();ui('account','Description changed.')},
 at:(v,b)=>{upAt=v;b.parentNode.querySelectorAll('button').forEach(q=>q.classList.toggle('go',q===b))},
 upl(){const f=$('af').files[0],n=$('an').value.trim();if(!n||!f)return err('Add a name and a picture.');if(A.coins<100)return err('You need 100 ECOH Coins.');if(A.items.length>=12)return err('You already have 12 items.');const u=URL.createObjectURL(f),im=new Image();im.onerror=()=>err('That picture could not be opened.');im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=32;const q=c.getContext('2d');const s=32/Math.max(im.width,im.height);q.drawImage(im,(32-im.width*s)/2,(32-im.height*s)/2,im.width*s,im.height*s);URL.revokeObjectURL(u);const d=q.getImageData(0,0,32,32),p=d.data,x0=Math.ceil((32-im.width*s)/2)+1,y0=Math.ceil((32-im.height*s)/2)+1,o=(y0*32+x0)*4,K=[p[o],p[o+1],p[o+2]];if(p[o+3]>200)for(let i=0;i<p.length;i+=4)if(Math.abs(p[i]-K[0])+Math.abs(p[i+1]-K[1])+Math.abs(p[i+2]-K[2])<90)p[i+3]=0;q.putImageData(d,0,0);pay(-100);A.items.push({n:n.slice(0,20),at:upAt,img:c.toDataURL()});A.wear=A.items.length-1;save();ui('account','Published to your skins!')};im.src=u},
 resume,leave(){save();if(scene!=='menu'&&slotI>=0&&SL()[slotI])SL()[slotI]=S;mpLeave();ui('menu')},
 num:v=>{const l=$('lcd');if(v==='x')l.textContent='';else if(v==='ok'){if(l.textContent===S.code){S.spear=1;arms('spear');got('spear');snd(500,.6,'triangle',1500);keep();resume();say('You hold the SPEAR OF JUSTICE! Skill: ice, 5 damage.',5)}else{err('Wrong code.');l.textContent='';snd(120,.3,'square',80)}}else if(l.textContent.length<4){l.textContent+=v;snd(600,.05)}}};
U.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled){snd(440,.05);const a=b.dataset.a;if(a!=='unfr')delAsk=-1;ACT[a](b.dataset.v,b)}});
U.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){if(curUI==='friends')ACT.find();}});
/* ===== HUD ===== */
/* inventory bar: weapons, papers, keys and potions. Tap a weapon to hold it. */
const wIcons={};const invBar=PIXBAR($('inv'),9,()=>{const L=[],put=(ok,i,t,n,use,on)=>{if(ok)L.push({i,t,n,use,on})},G=GUN();
 for(const w of wep)put(1,wIcon(w),WP[w].n,'',()=>{if(chv||W===w)return;W=w;chAim=0;say(WP[w].n+': '+WP[w].d+' damage',1.2)},W===w);
 if(G)put(1,wIcon(G[0]),'Gun','',shoot);put(S.nade>0,'💣','Grenade',S.nade,nade);put(S.ph>0,'🧪','Health potion',S.ph,()=>P.hp>=maxHp()?say('Your health is full already.',1.5):pot(1));put(S.ps>0,'👟','Speed potion',S.ps,()=>pot(2));
 put(S.key,'🔑','A key for the secret room in the right room.');put(S.codeOn,'🔢','The code for the box: '+S.code);put(S.note,'📜','The note','',()=>paper('note'));put(S.paper,'📄','The paper','',()=>paper('paper'));put(S.phone,'📱','???','',()=>paper('phone'));return L},()=>scene!=='play'||P.down>0,t=>say(t,3));
let hk='';function hud(){if(!S||!room)return;drawInv();if(duo&&LP[1])$('inf').dataset.p2=LP[1].hp;const hp=Math.max(0,P.hp),m=maxHp(),s=[hp,m,allLives(),A.coins,W,gr,grMax,Math.ceil(Math.max(0,cdS)),P.aw|0,Math.ceil(P.awT||0),P.bs,chAim,!!chv,LP[1]?LP[1].hp:-1,B&&B.on?B.hp:-1,scene,P.spd>0].join();if(s===hk)return;hk=s;$('hp').innerHTML='♥'.repeat(hp)+'<i>'+'♥'.repeat(Math.max(0,m-hp))+'</i>';$('inf').innerHTML='<span class="coin">'+A.coins+' coins</span>'+(has('guardian')?'<br><span style="color:#ff5a6e">'+(P.awT>0?'AWAKENED '+Math.ceil(P.awT)+'s':'BAR '+(P.aw||0)+'%')+'</span>':'')+(LP[1]?'<br>P2 <span style="color:#ff4d63">'+'♥'.repeat(Math.max(0,LP[1].hp))+'</span>':'');$('bw').textContent='SWAP';$('bh').textContent=WP[W].n.length>7?'SAW':W==='fist'?'PUNCH '+(grMax?4:gr):W==='axe'?'AXES '+(P.bs||1):'HIT';$('bthr').textContent=chv?'PULL':chAim?'GO!':'THROW';$('bq').textContent=cdS>0?Math.ceil(cdS):'SKILL';
 const on=B&&B.on&&scene==='play';$('boss').classList.toggle('hid',!on);if(on){$('boss').firstElementChild.textContent=BN[B.k]+(B.k===3?' - CAN NOT DIE':' '+Math.max(0,Math.ceil(B.hp))+'/'+B.mh);$('boss').querySelector('i').style.width=100*Math.max(0,B.hp)/B.mh+'%';$('boss').querySelector('i').style.background=B.c}}
const KEY={' ':melee,e:use,q:skill,f:shoot,g:nade,c:nade,x:swap,1:()=>pot(1),2:()=>pot(2)};
addEventListener('keydown',e=>{const k=PIXUI.key(e);if(/INPUT|TEXTAREA/.test(e.target.tagName))return;if(k==='escape'){if(scene==='play'||curUI==='pause')pauseG();return}if(scene!=='play')return;if(k===' '||k.startsWith('arrow'))e.preventDefault();keys[k]=1;if(!e.repeat&&KEY[k])KEY[k]()});
$('c').addEventListener('contextmenu',e=>e.preventDefault());$('c').addEventListener('mousedown',e=>{if(e.button!==2||scene!=='play')return;e.preventDefault();melee();keys[' ']=1});addEventListener('mouseup',e=>{if(e.button===2)keys[' ']=0});
addEventListener('keyup',e=>{keys[PIXUI.key(e)]=0});addEventListener('blur',()=>{keys={}});
let hold=0;for(const[i,f]of[['bh',melee],['bu',use],['bq',skill],['bg',shoot],['bn',nade],['bw',swap],['b1',()=>pot(1)],['b2',()=>pot(2)]])$(i).addEventListener('pointerdown',e=>{e.preventDefault();f();if(i==='bh'){keys[' ']=1;hold=e.pointerId}});
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(e.pointerId===hold)keys[' ']=0});
$('pz').onclick=pauseG;$('skip').onclick=()=>{if(cs){fxp=[];endCut()}};
const js=$('js'),jk=$('jk');let jid=null;js.addEventListener('pointerdown',e=>{e.preventDefault();jid=e.pointerId;try{js.setPointerCapture(jid)}catch(x){}jm(e)});js.addEventListener('pointermove',e=>{if(e.pointerId===jid)jm(e)});for(const t of['pointerup','pointercancel'])js.addEventListener(t,e=>{if(e.pointerId===jid){jid=null;joy=null;jk.style.transform=''}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(scene==='play')pauseG();push();mpSend(1)}});
/* =====================================================================
   CHAPTER 5: STEP INTO THE UNKNOWN
   Everything above is the same as Chapter 4 (accounts, coins, classes, shop, online play).
   This part has the new rooms, the Trinity Spawnity, the friends, Anh Bá Khí and the story.
   ===================================================================== */
BN.splice(0,9,'BIG SPAWNITY','SPIKE SPAWNITY','THE LAST SPAWNITY','ANH BÁ KHÍ');
let pals=[],clk=0,dlg=null,kneel=null,cdD=0;
const HP5=[30,25,25];let help5=[0,0,0];   /* Easy: a boss that beat you starts with 3 less health, down to 12 */
const block=T,near2=(q,x,y,r)=>hyp(q.x-x,q.y-y)<r;
/* one attack can hit you, player 2 and your friends */
function area(test,n){each(()=>{if(test(P))hurt(n)});if(scene!=='play')return;for(const f of pals)if(!(f.down>0)&&!(f.inv>0)&&test(f)){f.hp-=n;f.inv=1.2;puff(f.x,f.y-10,'#ff5a6e',6);if(f.hp<=0){f.hp=0;f.down=6;say(f.n+' is down! Back in 6 seconds.',2)}}}
const box=(x,y,w,h)=>q=>q.x+7>x-w/2&&q.x-7<x+w/2&&q.y+7>y-h/2&&q.y-5<y+h/2;
const inBeam=(h,l,w)=>q=>{const dx=q.x-h.x,dy=q.y-h.y,c=Math.cos(h.a),s=Math.sin(h.a),u=dx*c+dy*s,v=-dx*s+dy*c;return u>-8&&u<l+6&&Math.abs(v)<w/2+6};
/* ===== achievements of Chapter 5. The ones from Chapter 4 stay safe in the account ===== */
const ACH5={unk:['Easy','Step into the unknown'],tharf:['Easy','Talk to Tharf at the pot'],throw:['Easy','Hit somebody with a thrown knife'],dash:['Easy','Use DASH in a boss fight'],die:['Easy','Die for the first time'],
 big:['Normal','Beat Big Spawnity'],spike:['Normal','Beat Spike Spawnity'],last:['Normal','Beat the last Spawnity'],forgive:['Normal','Accept his sorry'],sure:['Normal','Decline. "You sure?"'],touch:['Normal','Hit Anh Bá Khí. Bad idea!'],
 dream:['Hard','Get eaten by the red dragon'],alive:['Hard','Stay alive for 25 seconds against Anh Bá Khí'],walk:['Hard','Walk past Anh Bá Khí and never hit him'],eye:['Hard','Break the unknown world'],mind:['Hard','Decline first, then accept in the same game'],
 fast:['Re@lly?','Beat a boss in 25 seconds'],nohit:['Re@lly?','Beat a boss and never get hit'],dragon3:['Re@lly?','Get eaten by the dragon 3 times in one game. Why?'],team:['Re@lly?','Beat a boss together with another player online'],nodie:['Re@lly?','Finish Chapter 5 and never die'],
 hard:["NAH you're too good",'Finish Chapter 5 in hardcore mode'],all:["NAH you're too good",'Get all the other achievements']};
const AC5=()=>{const k=A.key+'~a',o=D5[k];return o&&typeof o==='object'&&!Array.isArray(o)?o:(D5[k]={})};
got=function(id){if(!A||!Object.hasOwn(ACH5,id)||(tester()&&scene!=='menu')||id==='all'&&AC5().all||!PIXUI.earn(A,AC5(),'5'+id,id,S&&DK[S.diff]))return;save();aq.push(id);popAch();if(id!=='all'&&Object.keys(ACH5).every(k=>k==='all'||AC5()[k]))got('all')};
const hurt0=hurt;hurt=function(n){const h=P.hp,b=B;hurt0(n);if(b&&P.hp<h)b.hurt=1};
/* ===== rooms ===== */
const VOID=['#241338','#2a1742'];
ROOMS.main=()=>({n:'The pot',w:15,h:11,c:['#33204a','#392552'],wall:'#12081e',sol:[[2.2*T,2.6*T,3.6*T,2*T]],it:[{x:10.2*T,y:4.9*T,n:'Talk',off:()=>S.st>=2,fn:()=>{got('tharf');talk(S.phase||S.st?[['THARF','Go on! I still watch the door.']]:[['THARF','That door was not here before...'],['THARF','I will stay here and watch our way back. You go. And shout if you need me!']])}}],ex:[exit(14.1,4.3,.9,3,'right',10,11.6)],draw:dPotRoom});
ROOMS.right=()=>({n:'The hall of the Trinity',w:20,h:13,c:VOID,wall:'#0c0416',sol:[],it:[],ex:[exit(8.5,12.1,3,.9,'main',12.6,6,()=>B||scene==='cut'?'The door is gone. You have to fight!':''),exit(8.5,0,3,.95,'path',10,15.4,()=>S.st>=2?'':'It does not open.')],draw:dTrin});
ROOMS.path=()=>({n:'The long road',w:20,h:18,c:['#1d2a3e','#223149'],wall:'#0a1220',sol:[],it:[{x:10*T,y:10.6*T,n:'Talk',off:()=>B||S.st<2,fn:()=>talk([['ANH BÁ KHÍ','...'],['','He does not say anything.']])}],
 ex:[exit(8.5,17.1,3,.9,'right',10,2.4,()=>B?'You can not run away now!':''),exit(8.5,0,3,.95,'end',10,11,()=>B?'You can not run away now!':'')],draw:dPath});
ROOMS.end=()=>({n:'The edge of the unknown',w:20,h:13,c:['#2a1030','#30143a'],wall:'#0a0210',sol:[],it:[],ex:[],draw:dEdge});
const sky=(w,h,n)=>{for(let i=0;i<n;i++){const x=(i*97.3)%w,y=(i*61.7)%h;F(g,i%4?'rgba(200,160,255,.35)':'rgba(143,255,200,.5)',x,y,(now*2+i|0)%7?2:3,2)}};
function dPotRoom(r){sky(r.w*T,r.h*T,40);door(r.ex[0],'#05020a','THE UNKNOWN »');const x=4*T,y=3.6*T;ell(g,'#000',x,y+34,56,13);ell(g,'#0d0a12',x,y,58,40);ell(g,'#1d1726',x-18,y-10,14,20);ell(g,'#2a2433',x,y-34,56,12);ell(g,'#050308',x,y-34,48,8);for(const q of[-26,0,26])eye(g,x+q,y+4,6,2.4,'#6a1b9a');
 for(let i=0;i<5;i++){const a=(now*1.5+i*1.3)%3;g.globalAlpha=(1-a/3)*.7;ell(g,'#4a2370',x-30+i*15,y-42-a*20,8,6);g.globalAlpha=1}
 if(S.st<2){guy(10.2*T,4*T,{flip:0});label('THARF',10.2*T,4*T-36,'center','#f4a24a')}}
function dTrin(r){sky(r.w*T,r.h*T,70);door(r.ex[0],'#05020a','THE POT');door(r.ex[1],S.st>=2?'#2a6b52':'#241030',S.st>=2?'OPEN':'');
 for(const[x,y]of[[3,3],[17,3],[3,10],[17,10]]){F(g,'#12061e',x*T-14,y*T-60,28,66);F(g,'#3a1a5a',x*T-10,y*T-58,7,62);eye(g,x*T,y*T-30,10,5,'#7a2ab0')}
 g.strokeStyle='rgba(166,75,214,.4)';g.lineWidth=3;g.beginPath();g.ellipse(10*T,6.8*T,5*T,3*T,0,0,TAU);g.stroke();for(let i=0;i<3;i++){const a=i/3*TAU-Math.PI/2;eye(g,10*T+Math.cos(a)*5*T,6.8*T+Math.sin(a)*3*T,14,6,'#3a1a8b')}}
function dPath(r){sky(r.w*T,r.h*T,60);door(r.ex[0],'#05020a','BACK');door(r.ex[1],'#1a3a5a','THE EDGE');F(g,'#2c4060',8.4*T,T,3.2*T,16*T);for(let y=1;y<17;y++)F(g,'#364d72',8.6*T+(y%2)*T*.9,y*T+6,T*1.6,18);
 for(let i=0;i<8;i++){const x=(i%2?16.6:3.4)*T,y=(2.6+Math.floor(i/2)*4)*T;F(g,'#10192a',x-3,y-52,6,54);ell(g,'rgba(159,224,255,.18)',x,y-52,22,18);ell(g,'#bfe9ff',x,y-54,6,7)}}
function dEdge(r){const w=r.w*T;F(g,'#0a0210',0,0,w,5.2*T);sky(w,5*T,90);bigEye(w/2,2.6*T,5.4*T,1);for(let i=0;i<20;i++){F(g,'#1a0a24',i*T,5.1*T+Math.sin(i*2)*6,T,14)}
 if(S.gun)gunFloor(8.4*T,8.6*T)}
function bigEye(x,y,w,open,crack=0){eye(g,x,y,w,26*open,'#8b1a3a','#f4e6ff');if(crack){g.strokeStyle='#000';g.lineWidth=3;for(let i=0;i<9;i++){const a=i/9*TAU+.3,l=w*crack*(.5+(i%3)*.25);line(g,i%2?'#ffd54a':'#120014',i%2?2:4,x,y,x+Math.cos(a)*l*.45,y+Math.sin(a)*l*.16+6,x+Math.cos(a+.2)*l,y+Math.sin(a+.2)*l*.4)}}}
function gunFloor(x,y){g.save();g.translate(x,y);g.scale(2,2);F(g,'#ffd54a',-1,-2,8,4);F(g,'#222',-1,1,3,4);F(g,'#8fe9ff',7,-2,2,1);g.restore()}
/* ===== people ===== */
function guy(x,y,o={}){g.save();g.translate(Math.round(x)-14,Math.round(y)-20);g.scale(1.75,1.75);sprite(g,Object.assign({acc:{skin:{},eq:{}},plain:1,cls:'',shirt:'#f4892a',pants:'#2ea043',held:'taser'},o));g.restore()}
const hatOn=(c,K,x,y,s=1)=>{F(c,K('#1d0c30'),x-22*s,y,44*s,6*s);F(c,K('#1d0c30'),x-13*s,y-17*s,26*s,18*s);F(c,K('#a64bd6'),x-13*s,y-5*s,26*s,4*s)};
function dBig(c,x,y,o={}){const K=k=>o.hf>0?'#ffffff':k,b=Math.sin(now*2)*2;ell(c,'rgba(0,0,0,.4)',x,y+4,38,9);
 F(c,K('#1d0c30'),x-19,y-36,16,38);F(c,K('#1d0c30'),x+3,y-36,16,38);F(c,K('#3a1a5a'),x-29,y-88+b,58,54);F(c,K('#54268a'),x-29,y-88+b,58,5);F(c,K('#3a1a5a'),x-46,y-84+b,15,44);F(c,K('#3a1a5a'),x+31,y-84+b,15,44);F(c,K('#d9c9f2'),x-45,y-42+b,13,9);F(c,K('#d9c9f2'),x+32,y-42+b,13,9);
 for(const q of[-39,39])eye(c,x+q,y-66+b,6,3,'#5b1a8b');eye(c,x,y-61+b,23,11,'#7a1fb0');F(c,K('#d9c9f2'),x-14,y-114+b,28,27);eye(c,x-1,y-101+b,10,5,'#3a1a8b');hatOn(c,K,x,y-119+b);eye(c,x,y-127+b,7,3,'#8b1a3a')}
function dSpk(c,x,y,o={}){const K=k=>o.hf>0?'#ffffff':k,b=Math.sin(now*3)*2;ell(c,'rgba(0,0,0,.4)',x,y+3,26,7);
 for(let i=0;i<4;i++){const s=i<2?-1:1,q=i%2?1:.6,w=Math.sin(now*4+i)*4;line(c,K('#2a2f45'),6,x+s*10,y-50+b,x+s*(24+8*q),y-74-14*q+w,x+s*(36+10*q),y-62-30*q+w);c.fillStyle=K('#dfe4f5');blob(c,[[-4,0],[0,-14],[4,0]],x+s*(36+10*q),y-60-30*q+w)}
 F(c,K('#1b2036'),x-12,y-26,10,28);F(c,K('#1b2036'),x+2,y-26,10,28);F(c,K('#3d4767'),x-17,y-60+b,34,36);F(c,K('#5a6791'),x-17,y-60+b,34,4);eye(c,x,y-43+b,12,5,'#c0265a');F(c,K('#d9c9f2'),x-10,y-80+b,20,20);eye(c,x,y-71+b,7,3,'#c0265a');F(c,K('#1b2036'),x-13,y-85+b,26,7);
 line(c,K('#8a93b0'),6,x-17,y-54+b,x-32,y-42+b,x-28,y-26+b);for(const q of[-6,0,6])line(c,K('#dfe4f5'),3,x-28,y-26+b,x-30+q,y-14+b);line(c,K('#8a93b0'),6,x+17,y-54+b,x+34,y-46+b);ell(c,K('#2a2f45'),x+38,y-44+b,8,8)}
function dLast(c,x,y,o={}){const K=k=>o.hf>0?'#ffffff':k,s=o.s||1,b=o.kn?0:Math.sin(now*3)*1.5;c.save();c.translate(x,y);c.scale(o.fl?-s:s,s);if(o.kn)c.translate(0,10);ell(c,'rgba(0,0,0,.35)',0,3,22,6);
 if(o.kn)F(c,K('#2b1440'),-14,-14,28,14);else{F(c,K('#2b1440'),-12,-24,10,26);F(c,K('#2b1440'),2,-24,10,26)}F(c,K('#7a2f6a'),-17,-56+b,34,34);F(c,K('#9c4488'),-17,-56+b,34,4);eye(c,0,-39+b,13,6,'#7a1fb0');F(c,K('#ffe9f4'),-11,-76+b,22,20);F(c,'#1a0a24',-6,-69+b,4,5);F(c,'#1a0a24',4,-69+b,4,5);if(o.sad)F(c,'#1a0a24',-3,-60+b,7,2);hatOn(c,K,0,-81+b,.8);
 line(c,K('#c9b6d8'),4,-17,-52+b,-26,-38+b,-24,-26+b);line(c,K('#c9b6d8'),4,17,-52+b,27,-40+b);for(let i=0;i<5;i++){c.strokeStyle='#c9b6d8';c.lineWidth=2;c.beginPath();c.ellipse(-15+i*7,-50+i*4+b,4,2.6,.5,0,TAU);c.stroke()}if(!o.noknife&&!o.kn)knife(c,27,-40+b,-.6,.7);c.restore()}
function dAbk(c,x,y,o={}){const s=o.s||1.15;c.save();c.translate(x,y);c.scale(s,s);if(o.fly){const f=Math.sin(now*18)*3;c.fillStyle='#ff8a1f';blob(c,[[-13,-24],[13,-24],[17,6+f],[9,-2],[5,20-f],[0,4],[-6,22+f],[-9,0],[-17,8-f]],0,0);c.fillStyle='#ffd54a';blob(c,[[-7,-22],[7,-22],[5,2],[0,8+f],[-5,2]],0,0)}else ell(c,'rgba(0,0,0,.4)',0,2,24,6);
 F(c,'#6d7ba0',-12,-28,11,26);F(c,'#6d7ba0',1,-28,11,26);F(c,'#8494bd',-12,-28,3,26);F(c,'#8494bd',1,-28,3,26);F(c,'#f2f2f2',-14,-5,13,6);F(c,'#f2f2f2',1,-5,13,6);F(c,'#111',-14,0,28,2);
 ell(c,'#14161f',-19,-43,10,16);ell(c,'#14161f',19,-43,10,16);ell(c,'#2a2f42',-19,-49,6,6);ell(c,'#2a2f42',19,-49,6,6);F(c,'#e9ecf5',-15,-58,30,32);F(c,'#c4cadb',-15,-38,30,2);F(c,'#c4cadb',-10,-37,20,10);
 F(c,'#14161f',-8,-54,2,8);F(c,'#14161f',-8,-54,5,2);F(c,'#14161f',-8,-48,5,2);F(c,'#14161f',-4,-50,2,4);F(c,'#14161f',2,-54,6,2);F(c,'#14161f',5,-52,2,6);
 ell(c,'#e9ecf5',0,-70,14,15);ell(c,'#07080d',0,-68,9,11);F(c,'#c4cadb',-6,-60,12,3);if(o.fly){F(c,'#fff',-5,-71,3,2);F(c,'#fff',2,-71,3,2)}c.restore()}
function dragon(x,y,s,open){const N=16;for(let i=N;i>0;i--){const q=i*17*s,yy=y-q,xx=x+Math.sin(i*.55+now*5)*26*s,r=(19-i*.75)*s;g.fillStyle='#7a0f1a';for(const d of[-1,1])blob(g,[[d*r*.6,-5*s],[d*(r+13*s),-1*s],[d*r*.6,6*s]],xx,yy);ell(g,i%2?'#d3202f':'#b01525',xx,yy,r,r*.8)}
 const j=open*20*s;g.fillStyle='#7a0f1a';for(const d of[-1,1]){blob(g,[[d*14*s,-16*s],[d*38*s,-38*s],[d*24*s,-8*s]],x,y);blob(g,[[d*20*s,0],[d*42*s,-6*s],[d*22*s,12*s]],x,y)}ell(g,'#d3202f',x,y,28*s,22*s);ell(g,'#d3202f',x,y+18*s+j*.4,22*s,12*s);if(open){ell(g,'#2a0008',x,y+16*s,19*s,7*s+j);g.fillStyle='#fff';for(let i=-2;i<3;i++){blob(g,[[-4*s,0],[4*s,0],[0,10*s]],x+i*8*s,y+9*s);blob(g,[[-4*s,0],[4*s,0],[0,-9*s]],x+i*8*s,y+22*s+j)}}for(const d of[-1,1]){ell(g,'#ffd54a',x+d*11*s,y-7*s,6*s,5*s);F(g,'#000',x+d*11*s-1.5*s,y-11*s,3*s,8*s)}}
const DB5=[dBig,dSpk,dLast,(c,x,y,o)=>dAbk(c,x,y-B.fly,{fly:1})];
/* ===== the bosses ===== */
startBoss=function(p){if(p<3&&(S.st>0)){B=null;return}const x=10*T,y=5.6*T;kneel=null;
 B=p===3?{k:3,x,y:8*T,hp:999,r:22,tall:120,c:'#9fe0ff',fly:0}:{k:p,x,y,hp:S.diff===0&&!MP?Math.max(12,HP5[p]-3*help5[p]):HP5[p],r:[34,24,22][p],tall:[118,86,74][p],c:['#a64bd6','#c0265a','#e87fb0'][p]};
 Object.assign(B,{mh:B.hp,on:1,t:0,w:1.4,q:[],n:0,hf:0,ox:B.x,oy:B.y,log:[],tb:12});if(p===0)S.done=0;
 LP.forEach(q=>{q.hp=maxHp();q.down=0;q.stun=0});cdS=0;if(p<3)say(BN[p]+'!');pads()};
const hit0=hit;hit=function(e,d,src){if(e.npc)return wakeAbk();if(src==='chain'&&chv&&!chv.x9){chv.x9=1;got('throw')}if(e===B&&B.log&&!(MP&&B.follow))B.log.push([B.t,(has('curse')&&P.hp<=1)?d*3:d]);if(e===B&&B.k===3)B.hp=1e6;const r=hit0(e,d,src);if(B&&B.k===3)B.hp=B.mh=999;return r};
const targets0=targets;targets=function(){const a=targets0();if(abkHere())a.push({x:10*T,y:9*T,r:16,tall:70,npc:1,hp:1e9});return a};
const abkHere=()=>room&&room.id==='path'&&!(B&&B.on);
boss=function(dt){const b=B;b.t+=dt;b.hf-=dt;if(!b.follow)b.w-=dt;if(b.frz>0){b.frz-=dt;b.t-=dt;b.w+=dt;return}
 if(b.step){b.x+=b.step[0]*dt;b.y+=b.step[1]*dt;if((b.step[2]-=dt)<=0)b.step=null}
 else if(b.k===0)b.x+=(b.ox+Math.sin(b.t*.5)*70-b.x)*Math.min(1,dt*2);
 else if(b.k<3){b.x+=(b.ox+Math.sin(b.t*.8)*120-b.x)*Math.min(1,dt*1.6);b.y+=(b.oy+Math.sin(b.t*.55)*34-b.y)*Math.min(1,dt*1.6)}
 else{b.fly+=(62-b.fly)*Math.min(1,dt*3);b.x=b.ox+Math.sin(b.t*.7)*150;b.y=b.oy+Math.sin(b.t*1.1)*40;if(b.t>25){got('alive');return wrong()}}
 b.x=cl(b.x,2*T,18*T);b.y=cl(b.y,3.6*T,11*T);
 if(b.follow)return;
 const go=b.q.filter(q=>b.t>=q[0]);b.q=b.q.filter(q=>b.t<q[0]);go.forEach(q=>q[1]());
 const carpet=()=>{const[x,y]=away(90);sp('cpt',x,y)};
 if(b.k<3&&b.t>b.tb){b.tb=b.t+15;sp('tbk',b.x,b.y)}
 if(b.w>0)return;b.n++;
 if(b.k===0){b.w=10;for(let i=0;i<3;i++)later(.2+i*2.6,()=>sp('esl',b.x,b.y-50));for(let i=0;i<5;i++)later(1+i*1.5,carpet)}
 if(b.k===1){b.w=7;for(let i=0;i<2;i++)later(.2+i*3,()=>sp('grb',b.x+(i?30:-30),b.y-10));for(let i=0;i<2;i++)later(1.4+i*3.2,()=>sp('lsl',b.x,b.y-12));for(let i=0;i<2;i++)later(2.6+i*2.6,()=>sp('rum',b.x,b.y));later(4.5,carpet)}
 if(b.k===2){b.w=3;later(0,()=>sp('ckn',b.x,b.y-26));later(1.5,()=>sp('spr',b.x,b.y-10));if(b.n%3===0)later(.8,carpet)}
 if(b.k===3){b.w=3;for(let i=0;i<2;i++)later(.1+i*1.2,()=>{const q=pickT();sp('arm',q.x+R(-26,26),q.y+R(-20,20))});if(b.n%2===0)later(.5,()=>sp('cln',10*T,T,{s:RI(0,40)}));later(.9,()=>sp('bal',b.x,b.y-b.fly));later(1.9,()=>sp('pul',b.x,b.y-10))}};
for(const k of['esl','cpt','grb','lsl','rum','ckn','spr','tbk','arm','cln','bal','pul'])HK.add(k);
const lockA=(h,t)=>{if(h.t<t||h.a===undefined){const Q=tgt(h);h.a=Math.atan2(Q.y-h.y,Q.x-h.x)}};
Object.assign(HU,{
 esl(h,dt){if(h.t<1.1){const Q=tgt(h),k=Math.min(1,dt*4);h.x+=(Q.x-h.x)*k;h.y+=(Q.y-h.y)*k}if(h.t>1.8&&!h.z){h.z=1;shake(9);snd(110,.4,'sawtooth',40,.08);puff(h.x,h.y,'#a64bd6',20,130);area(box(h.x,h.y,3*T,3*T),2)}return h.t>2.4},
 cpt(h){lockA(h,1.5);if(h.t>2&&!h.z){h.z=1;shake(4);snd(620,.35,'sawtooth',90,.06)}if(h.t>2&&h.t<2.35)area(inBeam(h,3*T,2*T),2);return h.t>2.8},
 grb(h,dt){if(h.z===1)return h.t>h.e;if(h.t<.4)return false;if(h.t<5){const Q=tgt(h),dx=Q.x-h.x,dy=Q.y-h.y,m=hyp(dx,dy)||1;h.x+=dx/m*76*dt;h.y+=dy/m*76*dt;each(()=>{if(!h.z&&near2(P,h.x,h.y,17)&&P.inv<=0){h.z=1;h.e=h.t+.8;P.stun=.7;snd(260,.4,'square',60);hurt(2)}});if(scene==='play'&&!h.z)for(const f of pals)if(!(f.down>0)&&!(f.inv>0)&&near2(f,h.x,h.y,17)){h.z=1;h.e=h.t+.8;area(q=>q===f,2);break}return false}
  if(h.t>5.7){shake(6);snd(90,.4,'sawtooth',35,.09);puff(h.x,h.y,'#ff8a1f',26,150);area(box(h.x,h.y,3*T,3*T),1);return true}return false},
 lsl(h){lockA(h,.6);if(h.t>.6&&!h.s2){h.s2=1;if(B&&B.k===1)B.step=[Math.cos(h.a)*128,Math.sin(h.a)*128,.5]}if(h.t>.95&&!h.z){h.z=1;shake(5);snd(900,.25,'sawtooth',120,.06)}if(h.t>.95&&h.t<1.2)area(inBeam(h,9*T,18),2);return h.t>1.5},
 rum(h){lockA(h,.5);for(let i=0;i<2;i++){const t=.9+i*.45;if(h.t>t&&!(h.z>i)){h.z=i+1;const d=(1.9+i*3)*T,x=h.x+Math.cos(h.a)*d,y=h.y+Math.sin(h.a)*d;shake(6);snd(80,.3,'square',40,.08);puff(x,y,'#8a93b0',16,110);area(box(x,y,3*T,3*T),1);if(scene!=='play')return}}return h.t>1.9},
 ckn(h,dt){h.l=h.l||0;const b=B||h;if(h.t<.6){lockA(h,.45);if(B&&B.k===2){h.x=b.x;h.y=b.y-26}return false}h.l+=(h.back?-560:480)*dt;if(h.l>9*T)h.back=1;const x=h.x+Math.cos(h.a)*h.l,y=h.y+Math.sin(h.a)*h.l;area(q=>near2(q,x,y,17),2);return h.back&&h.l<=0},
 spr(h){if(B&&B.k===2){h.x=B.x;h.y=B.y-10}const k=cl((h.t-.7)/.9);if(h.t>.7&&!h.z){h.z=1;snd(500,.8,'triangle',1500,.05)}if(h.t>.7&&h.t<1.7)area(q=>Math.abs(hyp(q.x-h.x,(q.y-h.y)*1.25)-k*3.4*T)<13,2);return h.t>1.9},
 tbk(h){if(B&&B.k<3){h.x=B.x;h.y=B.y}if(h.t<.1)say('TIME BACK! He takes back the last 5 seconds.',1.6);if(h.t>1.3&&!h.z){h.z=1;snd(1200,.7,'sine',200,.07);if(B&&B.on&&B.k<3&&!B.follow){let n=0;for(const[t,d]of B.log)if(t>B.t-5)n+=d;n=Math.min(n,B.mh-B.hp);B.log=[];if(n>0){if(MP)MP.adj-=n;B.hp+=n;nums.push({x:B.x,y:B.y-B.tall,t:1.2,s:'+'+n,c:'#58e0a0'})}}}return h.t>1.8},
 arm(h){if(h.t>1&&!h.z){h.z=1;h.g=0;snd(150,.3,'square',60);area(q=>{const ok=near2(q,h.x,h.y,24);if(ok){h.g=1;q.stun=.6}return ok},Math.random()<.2?2:1);shake(h.g?8:3)}return h.t>1.8},
 cln(h){if(h.t>1.1&&!h.z){h.z=1;shake(7);snd(1700,.5,'sawtooth',300,.06)}if(h.t>1.1&&h.t<1.6)area(q=>clX(h).some(x=>Math.abs(q.x-x)<15),1);return h.t>2},
 bal(h){if(h.sx===undefined||h.ex===undefined){const Q=tgt(h);h.sx=h.x;h.sy=h.y;h.ex=Q.x;h.ey=Q.y}const k=cl((h.t-.5)/.8);h.x=h.sx+(h.ex-h.sx)*k;h.y=h.sy+(h.ey-h.sy)*k;if(h.t>1.3&&!h.z){h.z=1;shake(6);snd(2000,.4,'square',200,.05);puff(h.ex,h.ey,'#dff4ff',26,150);const hitB=box(h.ex,h.ey,2*T,2*T);each(()=>{if(hitB(P)&&P.inv<=0&&!tester()){P.stun=1;P.ele=1;say('Frozen!',1)}})}return h.t>1.6},
 pul(h,dt){if(B)if(h.t<.6){h.x=B.x;h.y=B.y-10}lockA(h,.5);h.l=h.t<.6?0:h.z?h.l:Math.min(9*T,(h.t-.6)*620);if(h.t>.6&&!h.z&&h.l<9*T){const x=h.x+Math.cos(h.a)*h.l,y=h.y+Math.sin(h.a)*h.l;each(()=>{if(!h.z&&near2(P,x,y,18)&&P.inv<=0){h.z=1;h.who=P;h.e=h.t+.9;P.stun=.9;snd(400,.3,'triangle',900)}})}
  if(h.z===1&&h.who){const q=h.who,k=Math.min(1,dt*7),nx=q.x+(h.x-q.x)*k,ny=q.y+(h.y+30-q.y)*k;if(!wall(nx,ny)){q.x=nx;q.y=ny}h.l=hyp(q.x-h.x,q.y-h.y);if(h.t>h.e){h.z=3;const p=P;P=q;shake(9);snd(90,.3,'square',40,.1);puff(P.x,P.y-8,'#ff8a1f',18,140);hurt(1);P=scene==='play'&&LP[0]?LP[0]:p;return true}return false}return h.t>1.4}});
const clX=h=>Array.from({length:10},(_,i)=>(1.6+i*1.86)*T+((h.s*7+i*13)%24)-12);
const HG5={esl(h){if(h.t>.5&&h.t<1.8)warn('r',h.x,h.y,1.5*T,1.5*T,h.t/1.8)},cpt(h){beamMark(h,3*T,2*T,2)},grb(h){if(h.t>5&&h.z!==1)warn('r',h.x,h.y,1.5*T,1.5*T,(h.t-5)/.7);else ell(g,'rgba(0,0,0,.4)',h.x,h.y+4,12,5)},lsl(h){beamMark(h,9*T,18,.95)},rum(h){for(let i=0;i<2;i++){const t=.9+i*.45,d=(1.9+i*3)*T;if(h.t<t&&h.a!==undefined)warn('r',h.x+Math.cos(h.a)*d,h.y+Math.sin(h.a)*d,1.5*T,1.5*T,h.t/t)}},
 spr(h){if(h.t<.7)warn('e',h.x,h.y,3.4*T,2.7*T,h.t/.7)},arm(h){if(h.t<1)warn('e',h.x,h.y,24,18,h.t)},cln(h){if(h.t<1.1)for(const x of clX(h)){g.globalAlpha=.16+.2*h.t;F(g,'#ff5a6e',x-11,T,22,(room.h-1.6)*T);g.globalAlpha=1}},bal(h){if(h.t<1.3&&h.ex!==undefined)warn('r',h.ex,h.ey,T,T,h.t/1.3)},ckn(h){beamMark(h,9*T,14,.6)},pul(h){beamMark(h,9*T,14,.6)}};
Object.assign(HG,HG5);
function beamMark(h,l,w,t){if(h.t>=t||h.a===undefined)return;const k=h.t/t;g.save();g.translate(h.x,h.y);g.rotate(h.a);g.globalAlpha=.15+.3*k;F(g,'#ff5a6e',0,-w/2,l,w);g.globalAlpha=.8;g.strokeStyle='#ff5a6e';g.lineWidth=2;g.strokeRect(0,-w/2,l,w);g.restore();g.globalAlpha=1}
const rot=(x,y,a,f)=>{g.save();g.translate(x,y);g.rotate(a);f();g.restore()};
Object.assign(HD,{
 esl(h){const up=h.t<1.5?70:70*(1-cl((h.t-1.5)/.3)),a=h.t<1.5?-1.1+Math.sin(h.t*9)*.12:-1.1+1.9*cl((h.t-1.5)/.3);g.globalAlpha=cl(h.t*4)*cl((2.4-h.t)*4);rot(h.x-26,h.y-up+6,a,()=>{F(g,'#2a1130',-34,-5,30,10);F(g,'#a64bd6',-6,-11,6,22);g.fillStyle='#e9e4f5';blob(g,[[0,-9],[56,-13],[86,-2],[56,11],[0,9]],0,0);for(let i=0;i<3;i++)eye(g,14+i*20,-1,8,4,'#7a1fb0')});g.globalAlpha=1},
 cpt(h){const k=cl(h.t*3)*cl((2.8-h.t)*4);rot(h.x,h.y,(h.a||0),()=>{F(g,'#5b1030',-26*k,-T*.8,52*k,T*1.6);F(g,'#a3253f',-21*k,-T*.65,42*k,T*1.3);for(let i=-2;i<3;i++){F(g,'#ffd54a',-26*k-5,i*10-2,5,4)}});eye(g,h.x,h.y,17*k,8*k*(h.t>1.5?1.3:1),'#7a1fb0');
  if(h.t>2&&h.t<2.5)rot(h.x,h.y,h.a,()=>{const q=cl((2.5-h.t)*4);g.globalAlpha=q;for(let i=0;i<7;i++){const y=(i-3)*9;g.fillStyle=i%2?'#ff3b6a':'#ffb3e0';blob(g,[[0,y*.4-4],[3*T*(.8+.2*Math.sin(i*3)),y],[0,y*.4+4]],0,0)}g.globalAlpha=1})},
 grb(h){const b=B||h,k=h.z===1?1:0;line(g,'#2a2f45',7,b.x,b.y-46,(b.x+h.x)/2,Math.min(b.y,h.y)-74,h.x,h.y-24-k*20);line(g,'#8a93b0',3,b.x,b.y-46,(b.x+h.x)/2,Math.min(b.y,h.y)-74,h.x,h.y-24-k*20);const c=h.t>5&&now*14%2<1?'#ff5a5a':'#dfe4f5';for(const q of[-1,1])line(g,c,5,h.x,h.y-24-k*20,h.x+q*(k?8:14),h.y-12-k*20,h.x+q*(k?3:7),h.y-k*20);if(k){g.fillStyle='#fff';blob(g,[[-4,16],[0,-34],[4,16]],h.x,h.y-4)}},
 lsl(h){if(h.t<.95)return;const k=cl((1.5-h.t)*3);g.globalAlpha=k;rot(h.x,h.y,h.a,()=>{for(let i=-1;i<2;i++){g.fillStyle=i?'#c0265a':'#fff';blob(g,[[0,i*7-2],[6*T,i*10-5],[9*T,i*4],[6*T,i*10+4],[0,i*7+2]],0,0)}});g.globalAlpha=1},
 rum(h){for(let i=0;i<2;i++){const t=.9+i*.45,k=cl((h.t-t)*8)*cl((t+.6-h.t)*4),d=(1.9+i*3)*T;if(k>0)for(let j=0;j<5;j++){const x=h.x+Math.cos(h.a)*d+(j-2)*18,y=h.y+Math.sin(h.a)*d+((j*17)%31)-12;g.fillStyle=j%2?'#5a6791':'#3d4767';blob(g,[[-9,8],[-3,-30*k],[4,-22*k],[10,8]],x,y)}}},
 ckn(h){if(h.t<.6)return;const x=h.x+Math.cos(h.a)*h.l,y=h.y+Math.sin(h.a)*h.l;chain(g,h.x,h.y,x,y);knife(g,x,y,h.a,1.2)},
 spr(h){if(h.t<.7)return;const k=cl((h.t-.7)/.9),r=k*3.4*T,a=h.t*16;g.globalAlpha=cl((1.9-h.t)*5);g.strokeStyle='#c9b6d8';g.lineWidth=5;g.beginPath();g.ellipse(h.x,h.y,r,r*.8,0,0,TAU);g.stroke();const x=h.x+Math.cos(a)*r,y=h.y+Math.sin(a)*r*.8;chain(g,h.x,h.y,x,y);knife(g,x,y,a+1.4,1.1);g.globalAlpha=1},
 tbk(h){const k=cl(h.t*3)*cl((1.8-h.t)*4),b=B||{tall:80},r=(b.tall*.62+16)*k,y=h.y-b.tall*.48;g.globalAlpha=.3*k;ell(g,'#9fe0ff',h.x,y,r,r);g.globalAlpha=k;g.strokeStyle='#dff4ff';g.lineWidth=4;g.beginPath();g.arc(h.x,y,r,0,TAU);g.stroke();for(let i=0;i<12;i++)F(g,'#dff4ff',h.x+Math.cos(i/12*TAU)*r*.86-2,y+Math.sin(i/12*TAU)*r*.86-2,4,4);const a=-h.t*14;line(g,'#fff',4,h.x,y,h.x+Math.cos(a)*r*.7,y+Math.sin(a)*r*.7);line(g,'#fff',4,h.x,y,h.x+Math.cos(a*.3)*r*.45,y+Math.sin(a*.3)*r*.45);g.globalAlpha=1},
 arm(h){if(h.t<.7)return;const k=cl((h.t-.7)/.3)*cl((1.8-h.t)*4),y=h.y-(h.t<1.3?cl((1-h.t)/.3)*20:-6);g.globalAlpha=Math.min(1,k*2);line(g,'#0a0a12',17,h.x-64*k,h.y+44*k,h.x-18,h.y-10-20*k,h.x-70*k,h.y-60*k,h.x,y-14);line(g,'#2a2f45',4,h.x-70*k,h.y-60*k,h.x,y-18);for(const q of[-10,-3,4,11])line(g,'#0a0a12',6,h.x,y-14,h.x+q,y+3);g.globalAlpha=1},
 cln(h){for(const x of clX(h)){g.globalAlpha=cl(h.t*3)*cl((2-h.t)*4);if(h.t>1.1){const k=cl((1.7-h.t)*5);F(g,'rgba(255,255,255,'+.4*k+')',x-15*k,1.6*T,30*k,(room.h-2.2)*T);F(g,'#fff',x-9*k,1.6*T,18*k,(room.h-2.2)*T)}star(g,x,1.5*T,26,8,'rgba(255,255,255,.75)');dAbk(g,x,2.6*T,{s:.55,fly:1});g.globalAlpha=1}},
 bal(h){const r=h.z?34*(1+(h.t-1.3)*2):10+14*cl(h.t*2);g.globalAlpha=h.z?cl((1.6-h.t)*3):1;ell(g,'rgba(190,230,255,.5)',h.x,h.y-10,r+6,r+6);ell(g,'#fff',h.x,h.y-10,r,r);for(let i=0;i<5;i++){const a=now*9+i*1.3;line(g,'#6fc4ff',2,h.x+Math.cos(a)*r*.3,h.y-10+Math.sin(a)*r*.3,h.x+Math.cos(a+.5)*r*.8,h.y-10+Math.sin(a+.5)*r*.8,h.x+Math.cos(a+.2)*r*1.3,h.y-10+Math.sin(a+.2)*r*1.3)}g.globalAlpha=1},
 pul(h){if(h.t<.6)return;const x=h.x+Math.cos(h.a)*h.l,y=h.y+Math.sin(h.a)*h.l,q=h.z&&h.who;const X=q?q.x:x,Y=q?q.y-8:y;chain(g,h.x,h.y-40,X,Y);ell(g,'#14161f',X,Y,8,8);if(q&&h.t>h.e-.25)star(g,X,Y-6,30,9,'#ff8a1f')}});
bossDie=function(){const b=B;if(b.k===3){b.hp=b.mh;b.dead=0;return}found(b);got(['big','spike','last'][b.k]);if(!b.hurt&&!LP[1])got('nohit');if(b.t<25)got('fast');if(MP&&mates().length)got('team');if(MP)MP.xk=b.k;hz=[];en=[];sh=[];chv=null;b.on=0;b.q=[];shake(10);
 if(b.k<2){help5=[0,0,0];S.phase=b.k+1;startCut(b.k?'c2':'c1');cs.x=b.x;cs.y=b.y}else{S.phase=2;S.st=1;kneel={x:b.x,y:b.y};B=null;say('');$('msg').classList.add('hid');setTimeout(()=>{if(S&&S.st===1&&scene==='play')decide()},700)}save()};
/* ===== after the last one ===== */
function decide(){if(!room||room.id!=='right')return;kneel=kneel||{x:10*T,y:5*T};talk([['THE LAST SPAWNITY','I\'m sorry... Can you forget it for me?']],null,[['ACCEPT',()=>talk([['THE LAST SPAWNITY','Thank you.'],['THARF','HEY! Wait for me!'],['THARF','...Is he with us now? Really?'],['THE LAST SPAWNITY','I know the way out. Follow the long road.']],()=>{S.st=2;got('forgive');if(S.no)got('mind');kneel=null;mkPals();save();say('Your friends follow you. The door at the top is open!',4)})],['DECLINE',()=>{S.no=1;got('sure');startCut('dec')}]])}
function mkPals(){pals=S&&S.st>=2&&S.st<4?[{k:'t',n:'Tharf',hp:5,mh:5,x:P.x-34,y:P.y+12,cd:1,ph:0,ox:-38,oy:14},{k:'s',n:'Spawnity',hp:10,mh:10,x:P.x+34,y:P.y+12,cd:2,ph:0,ox:38,oy:10}]:[];for(const f of pals)if(wall(f.x,f.y)){f.x=P.x;f.y=P.y}}
function palTick(dt){const e=B&&B.on?B:null;for(const f of pals){f.inv-=dt;f.cd-=dt;f.sh=(f.sh||0)-dt;if(f.down>0){if((f.down-=dt)<=0){f.hp=f.mh;f.inv=1.5}continue}
  let tx=P.x+f.ox,ty=P.y+f.oy;if(e){const a=now*.6+(f.k==='t'?0:2.6),r=f.k==='t'?120:86;tx=e.x+Math.cos(a)*r;ty=e.y+30+Math.sin(a)*r*.6}
  const dx=tx-f.x,dy=ty-f.y,m=hyp(dx,dy);f.mv=m>8;if(f.mv){const v=Math.min(m,(m>120?170:100)*dt),nx=f.x+dx/m*v,ny=f.y+dy/m*v;if(!wall(nx,f.y))f.x=nx;if(!wall(f.x,ny))f.y=ny;if(Math.abs(dx)>3)f.fl=dx<0?1:0;f.ph+=dt*10}if(!e&&m>260){f.x=P.x;f.y=P.y}
  if(!e||f.cd>0)continue;f.fl=e.x<f.x?1:0;
  if(f.k==='t'){f.cd=1;const nr=hyp(e.x-f.x,e.y-f.y)<62;if(nr&&e.k!==3){const n=Math.random()<.01?3:1;f.sh=.2;f.nr=n===1;for(let i=0;i<n&&B===e&&e.on;i++)hit(e,1,'pal')}else{const ok=Math.random()<.7;f.sh=.2;f.nr=false;f.tx=e.x+(ok?0:R(40,90)*(Math.random()<.5?-1:1));f.ty=e.y-(e.fly||30)-(ok?10:R(-20,50));snd(700,.08,'sawtooth',200,.02);if(ok)hit(e,1,'pal');else nums.push({x:e.x+24,y:e.y-(e.tall||50),t:.7,s:'miss',c:'#9aa0a6'})}}
  else{f.cd=3;f.sh=.45;f.sp=!f.sp;f.tx=e.x;f.ty=e.y-(e.fly||20);hit(e,2,'pal')}if(scene!=='play')return}}
function dPal(f){g.globalAlpha=f.down>0?.4:scene==='play'&&f.inv>0&&(f.inv*10|0)%2?.4:1;if(f.k==='t')guy(f.x,f.y,{flip:f.fl,bob:f.mv?Math.round(Math.sin(f.ph)):0});else dLast(g,f.x,f.y+8,{s:.62,fl:f.fl,noknife:f.sh>0});g.globalAlpha=1;
 if(f.sh>0){if(f.k==='t'){if(f.nr){g.strokeStyle='#ffd54a';g.lineWidth=3;g.beginPath();g.arc(f.x,f.y-6,26,f.fl?2.2:-1,f.fl?4.2:1);g.stroke()}else line(g,'#ffd54a',3,f.x+(f.fl?-16:16),f.y-6,f.tx,f.ty)}else if(f.sp){const r=70*(1-f.sh/.45);g.strokeStyle='#c9b6d8';g.lineWidth=4;g.beginPath();g.ellipse(f.x,f.y-14,r,r*.7,0,0,TAU);g.stroke();chain(g,f.x,f.y-14,f.tx,f.ty)}else{chain(g,f.x,f.y-18,f.tx,f.ty);knife(g,f.tx,f.ty,Math.atan2(f.ty-f.y,f.tx-f.x),.9)}}
 label(f.n.toUpperCase(),f.x,f.y-(f.k==='t'?38:56),'center',f.k==='t'?'#f4a24a':'#ff9ad6');if(B&&B.on){const y=f.y-(f.k==='t'?34:52);F(g,'#000',f.x-13,y,26,4);F(g,'#ff4d63',f.x-12,y+1,24*f.hp/f.mh,2)}}
/* drawn together with the players, sorted by height */
function X5(L){if(!room)return;const c=cs&&cs.id;if(kneel&&room.id==='right')L.push([kneel.y,()=>dLast(g,kneel.x,kneel.y,{kn:1,sad:1})]);
 if(abkHere()&&c!=='drag')L.push([9*T,()=>{dAbk(g,10*T,9*T);label('?',10*T,9*T-94,'center','#9fe0ff')}]);
 if(!(cs&&cs.hide))for(const f of pals)L.push([f.y,()=>dPal(f)]);if(P.stun>0&&P.ele)L.push([P.y+1,()=>{for(let i=0;i<4;i++){const a=now*14+i*1.6;line(g,'#bfe9ff',2,P.x+Math.cos(a)*8,P.y-8+Math.sin(a)*12,P.x+Math.cos(a+.6)*20,P.y-8+Math.sin(a+.6)*22)}}]);
 if(room.id==='end'&&S.st===3)L.push([7.6*T,()=>dLast(g,11.8*T,7.6*T,{fl:1,noknife:1,sad:1})])}
/* ===== Anh Bá Khí ===== */
function wakeAbk(){if(!abkHere()||scene!=='play')return;S.met=1;S.hitA=1;got('touch');hz=[];sh=[];chv=null;startBoss(3);B.x=B.ox=10*T;B.y=B.oy=9*T;snd(70,1,'sawtooth',160,.09);shake(10);puff(10*T,9*T,'#ff8a1f',40,170);say('ANH BÁ KHÍ flies up! He can not die!',3)}
function wrong(){if(!B)return;B.on=0;hz=[];sh=[];chv=null;startCut('drag');cs.x=B.x;cs.y=B.y;cs.f=B.fly;B=null}
const die0=die;die=function(){got('die');if(S)S.dd++;if(B&&B.k===3)return wrong();if(B&&B.k<3)help5[B.k]++;const l=LP[1]&&LP.some(q=>q!==P&&!(q.down>0));die0();if(!l&&S&&scene==='play')mkPals()};
const enter0=enter;enter=function(id,x,y){kneel=null;enter0(id,x,y);P.stun=0;mkPals();chAim=0;if(!S)return;
 if(id==='right'&&S.st===1)setTimeout(()=>{if(S&&S.st===1&&scene==='play')decide()},500);
 if(id==='path'&&!S.met){S.met=1;save();setTimeout(()=>{if(room&&room.id==='path'&&scene==='play')talk([['THARF','Who is that?'],['SPAWNITY','That is Anh Bá Khí. Do not touch him.'],['THARF','He stands in our way! Hit him!'],['SPAWNITY','No. Just walk past him. Please.']])},700)}
 if(id==='right')got('unk');if(id==='end'&&!S.hitA)got('walk');if(id==='end')setTimeout(()=>{if(room&&room.id==='end'&&scene==='play')edge()},900)};
/* ===== the end ===== */
function edge(){if(S.st===3)return truth();talk([['THARF','The dragon, the dream, this place... it is all HIM!'],['SPAWNITY','No! I only wanted to come with you!'],['THARF','STEP BACK! I END THIS NOW!',1]],()=>{startCut('dark')})}
function truth(){pals=[];S.gun=0;talk([['','You pick up Tharf\'s gun.'],
 ['YOU','You killed Tharf!'],['SPAWNITY','He was trying to kill me.'],['YOU','But he\'s my friend!'],
 ['SPAWNITY','And I\'m not your friend?'],['SPAWNITY','I\'m an entity people skip. I TRY TALKING WITH THEM, BUT THEY IGNORE ME!',1],
 ['SPAWNITY','After years, I found you. Friendly. Calm.'],['SPAWNITY','BUT NOW, EVEN YOU BETRAY ME!',1],
 ['SPAWNITY','Just fight me.'],['SPAWNITY','FIGHT ME WITH ALL YOU HAVE!',1],['SPAWNITY','Do it.'],['SPAWNITY','DO IT, OR I WILL BE ALONE FOREVER!',1],
 ['SPAWNITY','YOU\'RE JUST A SERIAL KILLER!',1],['SPAWNITY','Merchant. Hermit. Secret. Zombies. Purple Skeleton. Probably Seek. Fishlemon. Demogorgons. Cthulhu. KuanTaDo. Curse Merchant. Trinity Spawnity... except me.'],
 ['SPAWNITY','MANY ENTITIES DIED FROM YOUR HANDS! FIGHT ME, NOW!',1],
 ['YOU','So... that\'s it. I\'m just... stuck with you.'],['SPAWNITY','You\'re not stuck. Let\'s do this together. I will make a world for us!'],['SPAWNITY','Put the gun down and...',0,1]],()=>startCut('fin'))}
const cap=(s,y,k='#fff',z=22)=>{g.font=z+'px VT323,monospace';g.textAlign='center';g.fillStyle='#000';g.fillText(s,VW/2+2,y+2);g.fillStyle=k;g.fillText(s,VW/2,y);g.textAlign='left'};
const at5=(t,f)=>{if(cs&&cs.t>=t&&!(cs.w=cs.w||{})[t]){cs.w[t]=1;f()}};
const fall=(id,next)=>({u(){const t=cs.t;if(t<1.1){shk=A.set.shake?4:0;if(Math.random()<.6)puff(cs.x+R(-30,30),cs.y-R(10,90),id?'#c0265a':'#a64bd6',2,90)}at5(1.1,()=>{shake(12);snd(80,.6,'sawtooth',35,.1);puff(cs.x,cs.y-40,'#fff',40,200)});at5(2.3,()=>{shake(14);snd(60,.5,'square',30,.1);puff(10*T,5.6*T,'#8a93b0',30,170)});if(t>3.6)endCut()},
 d(t){if(t<1.1)[dBig,dSpk][id](g,cs.x+R(-2,2),cs.y,{hf:(t*12|0)%2});else if(t>1.7)next(g,10*T,5.6*T-Math.max(0,(2.3-t)/.6)*420,{})}});
CUT.c1=fall(0,dSpk);CUT.c2=fall(1,dLast);
CUT.dec={u(dt){const t=cs.t;if(!cs.c){cs.c=1;hz=[];for(let i=0;i<14;i++){const a=i/14*TAU;hz.push({k:'cpt',x:cl(P.x+Math.cos(a)*105,1.5*T,18.5*T),y:cl(P.y+Math.sin(a)*88,2*T,11.6*T),t:-1.6-(i%4)*.12,tp:''})}}for(const h of hz){h.t+=dt;h.a=Math.atan2(P.y-h.y,P.x-h.x)}hz=hz.filter(h=>h.t<2.8);at5(3.7,()=>{shake(14);snd(500,.6,'sawtooth',50,.09);puff(P.x,P.y-8,'#ff5a6e',30,160);cs.hide=1});if(t>5.4)endCut();at5(.2,()=>speak('SPAWNITY','You sure?'))},d(){},
 o(t){cap(t<3.4?'You sure?':'',VH*.2,'#ff9ad6',30);if(t>4.2)F(g,'rgba(0,0,0,'+cl((t-4.2)*1.5)+')',0,0,VW,VH);if(t>4.6)cap('You can decide again...',VH*.5,'#cfe',22)}};
CUT.drag={u(){const t=cs.t;at5(2,()=>{snd(60,1.6,'sawtooth',220,.09);shake(8)});at5(4,()=>{shake(16);snd(120,.5,'square',30,.12);cs.hide=1});if(t>7.4)endCut()},
 d(t){dAbk(g,cs.x+(10*T-cs.x)*cl(t/1.6),cs.y+(9*T-cs.y)*cl(t/1.6)-cs.f*(1-cl(t/1.6)),{fly:t<1.6});if(t>2){const k=ease(cl((t-2)/1.9));dragon(P.x,P.y-430*(1-k)-14,1.5+k*.7,cl((t-2.6)*1.4)*(t>4?.1:1))}},
 o(t){if(t<2.6)cap('You made the wrong decision.',VH*.2,'#9fe0ff',28);if(t>4.1)F(g,'rgba(0,0,0,'+cl((t-4.1)*5)+')',0,0,VW,VH)}};
CUT.dark={full:1,u(){at5(.6,()=>snd(900,.3,'sawtooth',200,.07));at5(1.1,()=>{snd(1300,.3,'square',150,.06);shake(8)});at5(1.7,()=>snd(70,.8,'sine',35,.12));if(cs.t>4)endCut()},d(t){F(g,'#000',0,0,VW,VH);if((t>.6&&t<.68)||(t>1.1&&t<1.18))F(g,'rgba(255,220,120,.5)',0,0,VW,VH);if(t>2.4)cap('...',VH*.5,'#cfe',30)}};
/* you shoot the giant eye that made the unknown world, and the world breaks */
CUT.fin={full:1,u(){at5(1.2,()=>{snd(1500,.5,'sawtooth',120,.1);shake(12)});at5(1.7,()=>{shake(16);snd(90,.9,'sawtooth',30,.12)});for(const q of[2.3,2.9,3.4,3.8])at5(q,()=>{shake(9);snd(R(300,900),.25,'square',60,.05)});at5(4.6,()=>snd(700,2,'sine',1400,.06));at5(9.6,()=>speak('THARF','...Did I miss something?'));if(cs.t>13)endCut()},
 d(t){const s=Math.min(VW/420,VH/300),w=VW/s,h=VH/s,ey=54;g.save();g.translate(VW/2+R(-shk,shk),VH/2+R(-shk,shk));g.scale(s,s);
  if(t<5){F(g,'#0a0210',-w,-h,w*2,h*2);for(let i=0;i<60;i++)F(g,'rgba(200,160,255,.5)',(i*97)%w-w/2,(i*61)%180-150,2,2);bigEye(0,-78,150,t<1.2?1.15:1,cl((t-1.2)/2.6));F(g,'#30143a',-w,ey,w*2,200);for(let i=-14;i<15;i++)F(g,'rgba(0,0,0,.25)',i*34,ey,2,200);
   dLast(g,74,ey+34,{fl:1,noknife:1,sad:t<1.2});g.save();g.translate(-74,ey+14);g.scale(2.2,2.2);g.translate(-8,-16);sprite(g,{flip:0});g.restore();
   /* the arm goes straight up, away from everybody */
   F(g,'#f2c396',-68,ey-34,6,20);g.save();g.translate(-64,ey-36);g.rotate(-Math.PI/2+.62);g.scale(1.8,1.8);F(g,'#ffd54a',-1,-2,9,4);F(g,'#222',-1,1,3,4);g.restore();
   if(t>1.2&&t<1.75){line(g,'#fff',9,-52,ey-50,-6,-72);line(g,'#ffd54a',4,-52,ey-50,-6,-72);star(g,-6,-74,30,9,'#fff')}
   if(t>2.2)for(let i=0;i<34;i++){const q=cl((t-2.2-i*.05)*1.2);if(q>0){g.fillStyle=i%3?'#7a4bc0':'#e8d6ff';const x=((i*83)%w)-w/2,y=((i*47)%260)-150+q*q*240;blob(g,[[-9,-7],[8,-9],[5,10],[-6,6]],x,y)}}
   if(t>3.8)F(g,'rgba(255,255,255,'+cl((t-3.8)*1)+')',-w,-h,w*2,h*2)}
  else{const k=cl((t-5)/2);F(g,'#ffd9a0',-w,-h,w*2,h*2);F(g,'#ffb87a',-w,-h,w*2,h-70);F(g,'#f08a6a',-w,-h,w*2,h-130);ell(g,'#fff3c4',0,14-k*46,34,34);F(g,'#2f7fb0',-w,20,w*2,26);for(let i=0;i<14;i++)F(g,'#8fd0ee',((i*57+now*8)%w)-w/2,24+(i%3)*7,16,2);F(g,'#e3c583',-w,44,w*2,200);for(let i=0;i<30;i++)F(g,'#c9a562',(i*71)%w-w/2,56+(i*29)%90,4,2);
   g.save();g.translate(-38,92);g.scale(2.2,2.2);g.translate(-8,-16);sprite(g,{});g.restore();dLast(g,34,102,{fl:1,noknife:1,s:.9});if(t>8.6){const x=-150+cl((t-8.6)/2)*52;g.save();g.translate(x,92);g.scale(2.2,2.2);g.translate(-8,-16);sprite(g,{acc:{skin:{},eq:{}},plain:1,cls:'',shirt:'#f4892a',pants:'#2ea043',bob:t<10.6?Math.round(Math.sin(t*10)):0});g.restore()}
   if(t<6)F(g,'rgba(255,255,255,'+(6-t)+')',-w,-h,w*2,h*2)}
  g.restore();if(t>5.8&&t<8.4)cap('The unknown world is gone.',VH*.16,'#fff',28);if(t>9.4&&t<12.6)cap('THARF: "...Did I miss something?"',VH*.16,'#fff',26);if(t>12)F(g,'rgba(0,0,0,'+cl(t-12)+')',0,0,VW,VH)}};
const startCut0=startCut,endCut0=endCut;
startCut=function(id){startCut0(id);hushDlg();if(CUT[id].full)$('hud').classList.add('hid')};
endCut=function(){const id=cs.id;if(id==='c1'||id==='c2')return endCut0();cs=null;$('skip').classList.add('hid');fxp=[];hz=[];
 const back=()=>{scene='play';$('pads').classList.remove('hid');$('hud').classList.remove('hid');LP.forEach(q=>{q.hp=maxHp();q.inv=1;q.stun=0;q.down=0});arms()};
 if(id==='dec'){back();P.x=10*T;P.y=9*T;kneel=kneel||{x:10*T,y:5*T};decide()}
 else if(id==='drag'){back();const f=!S.dr;S.dr++;A.deaths++;got('dream');if(S.dr>=3)got('dragon3');B=null;enter('path',10*T,12*T);if(f)talk([['YOU','...It was a dream?'],['THARF','I saw it too. A red dragon.'],['SPAWNITY','I told you. Do not touch him.'],['ANH BÁ KHÍ','...']]);else say('He still stands there.',2.5)}
 else if(id==='dark'){back();S.st=3;S.gun=1;pals=[];P.x=8.4*T;P.y=9.6*T;P.fx=1;save();truth()}
 else if(id==='fin'){got('eye');if(!S.dd)got('nodie');if(S.diff===2)got('hard');S.dd=0;S.no=0;S.hitA=0;S.phase=0;S.st=0;S.done=1;S.met=0;S.dr=0;S.gun=0;mpLeave();scene='menu';room=null;B=null;pals=[];save();ui('end')}};
/* ===== talking ===== */
const DC={THARF:'#f4a24a',YOU:'#8fd0ff',SPAWNITY:'#ff9ad6','THE LAST SPAWNITY':'#ff9ad6','ANH BÁ KHÍ':'#9fe0ff'};
{const d=document.createElement('div');d.id='dlg';d.className='hid';d.innerHTML='<b></b><p data-raw="1"></p><div class="row"></div><i>TAP TO GO ON »</i>';document.body.append(d);const s=document.createElement('style');s.textContent='#dlg{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 14px);width:min(620px,94vw);z-index:9;background:rgba(14,5,24,.95);border:4px solid var(--v);padding:12px 16px;cursor:pointer;min-height:112px;touch-action:manipulation}#dlg b{font:400 14px/1.4 "Press Start 2P",monospace}#dlg p{margin:6px 0;font-size:24px;line-height:1.2;min-height:58px}#dlg i{display:block;text-align:right;font-style:normal;color:var(--dim);font-size:17px}#dlg.shout{border-color:var(--r);animation:shk5 .12s steps(2) 6}#dlg.shout p{color:#ff8a9a;font-size:28px}#dlg .row button{min-height:48px}@keyframes shk5{0%{margin-left:-5px}100%{margin-left:5px}}@media (prefers-reduced-motion:reduce){#dlg.shout{animation:none}}@media (max-height:420px){#dlg{min-height:84px;padding:8px 14px}#dlg p{font-size:21px;min-height:44px}#dlg.shout p{font-size:23px}}';document.head.append(s);
 d.addEventListener('pointerdown',e=>{e.preventDefault();if(e.target.tagName!=='BUTTON')nextDlg()});
 addEventListener('keydown',e=>{if(!dlg||scene!=='talk')return;if([' ','Enter','e'].includes(e.key)){if(e.target.tagName==='BUTTON')return;e.preventDefault();if(!e.repeat)nextDlg()}})}
/* voices */
const VD={"tedpyw8":2.09,"ts86clw":1.44,"t1wbfmd3":4.03,"suxxm08":2.02,"s1qh6c42":0.83,"t1x2sovy":1.44,"t1j5yfq7":1.84,"s1ezi635":2.81,"tzv1jhl":0.76,"s1apo7kj":2.88,"t1s2158p":1.87,"soq4c":3.2,"tgdlx4o":2.38,"sxi6gtp":2.45,"t19snz4v":1.69,"yl1zbp6":1.08,"gl1zbp6":0.9,"s1qlfr35":1.37,"y1tt4srt":1.08,"g1tt4srt":1.04,"s1h72nni":1.4,"slt2k3b":4.03,"s1ktz2qs":3.6,"syr5yuy":1.84,"s1jpb1z0":1.08,"sghu2bl":1.22,"s1hnnw8f":0.65,"sj3l4wl":1.84,"s14mfs6l":1.51,"sy93g7y":14.29,"s1bta8tu":2.99,"yo161bf":2.27,"go161bf":2.38,"sp5tslr":4.5,"s1gej6dl":1.51,"y138bawi":0.94,"g138bawi":0.97,"tdvs9g5":2.02,"sasumdu":2.27,"tluds1z":0.97,"s139nt64":0.9};
const vkey=(w,t)=>({YOU:A&&A.skin&&A.skin.long?'g':'y',THARF:'t'}[w]||'s')+H(t);
function speak(w,t){if(!A||!A.set.sound||A.set.talk===0)return 0;const k=vkey(w,t);if(!VD[k]||!PIXMUSIC.voice(k))return 0;return VD[k]}
function hushDlg(){PIXMUSIC.hush();dlg=null;$('dlg').classList.add('hid')}
/* lines: [who, words, shouting?, cut off?] */
function talk(lines,done,ch){keys={};joy=null;scene='talk';$('pads').classList.add('hid');$('bu').classList.add('hid');$('msg').classList.add('hid');dlg={lines,i:-1,n:0,done,ch};$('dlg').classList.remove('hid');nextDlg()}
function nextDlg(){const d=dlg;if(!d)return;const l=d.lines[d.i];if(l&&d.n<d.txt.length){d.n=d.txt.length;paintDlg();return}if(d.i>=d.lines.length-1&&d.ch)return;d.i++;d.n=0;if(d.i>=d.lines.length){const f=d.done;hushDlg();scene='play';$('pads').classList.remove('hid');$('hud').classList.remove('hid');P.inv=Math.max(P.inv,.6);if(f)f();return}
 const q=d.lines[d.i],e=$('dlg');d.txt=PIXLANG.t(q[1]);e.classList.remove('shout');if(q[2]){void e.offsetWidth;e.classList.add('shout');shake(6);snd(150,.25,'sawtooth',90,.05)}e.children[0].textContent=q[0]==='YOU'?(A.name||'YOU').toUpperCase():q[0];e.children[0].style.color=DC[q[0]]||'#cfe';e.children[2].textContent='';const len=speak(q[0],q[1]);d.v=len?Math.max(14,d.txt.length/Math.max(.5,len*.92)):0;d.hold=len;d.t=0;if(!len)PIXMUSIC.hush();paintDlg()}
function paintDlg(){const d=dlg,q=d.lines[d.i],e=$('dlg'),end=d.n>=d.txt.length;e.children[1].textContent=d.txt.slice(0,Math.floor(d.n));const last=d.i===d.lines.length-1&&d.ch;e.children[3].style.visibility=end&&!last?'visible':'hidden';if(end&&last&&!e.children[2].firstChild)for(const[t,f]of d.ch){const b=document.createElement('button');b.textContent=t;b.className=t==='ACCEPT'?'go':'';b.onclick=()=>{hushDlg();scene='play';$('pads').classList.remove('hid');f()};e.children[2].append(b)}}
/* ===== every frame ===== */
const update0=update;update=function(dt){cdD-=dt;for(const q of LP){if(q.stun>0&&(q.stun-=dt)<=0)q.ele=0}
 if(scene==='talk'&&dlg){now+=dt;shk=Math.max(0,shk-dt*22);if(MP&&S)mpTick(dt);if(!dlg)return;const q=dlg.lines[dlg.i];if(q&&dlg.n<dlg.txt.length){dlg.n+=dt*(dlg.v||(q[2]?60:38));dlg.t+=dt;paintDlg()}else if(q&&(dlg.t+=dt)&&q[3]&&(dlg.w=(dlg.w||0)+dt)>.5&&dlg.t>dlg.hold-.35){dlg.w=0;nextDlg()}return}
 update0(dt);if(scene==='play'&&room&&pals.length)palTick(dt)};
function dash(){if(scene!=='play'||cdD>0||P.down>0||P.stun>0)return;cdD=1.4;if(B&&B.on)got('dash');const m=hyp(P.fx,P.fy)||1,a=P.fx/m,b=P.fy/m;P.inv=Math.max(P.inv,.35);snd(300,.18,'triangle',900,.05);for(let i=0;i<16;i++){const x=P.x+a*6,y=P.y+b*6;if(wall(x,y))break;P.x=x;P.y=y;if(i%4===0)puff(P.x,P.y-6,'#c9b6d8',3,30)}}
KEY.t=throwK;KEY.shift=dash;
$('bthr').addEventListener('pointerdown',e=>{e.preventDefault();throwK()});$('bdsh').addEventListener('pointerdown',e=>{e.preventDefault();dash()});
/* the sound button on the menu and in the pause screen */
{const b=document.createElement('button');b.id='pixsnd';b.type='button';b.style.cssText='position:fixed;right:8px;top:58px;z-index:40;font:18px/1 VT323,monospace;padding:7px 10px;min-height:0;background:#17694a;color:#fff;border:3px solid #000;border-image:none;box-shadow:none;cursor:pointer;display:none';document.body.append(b);let n=0,note=0;
 b.addEventListener('click',e=>{e.stopPropagation();b.blur();const st=PIXMUSIC.info.status;if(st==='music is off'&&A){A.set.music=.6;save();return}if(++n>1||st.startsWith('playing')){PIXMUSIC.swap();note=Date.now()+2500}});
 setInterval(()=>{const on=(scene==='menu'&&['title','login','menu'].includes(curUI))||curUI==='pause';b.style.display=on?'block':'none';if(!on)return;const st=PIXMUSIC.info.status;b.textContent=Date.now()<note?'TRYING PLAYER '+(PIXMUSIC.info.mode==='tag'?2:1)+'...':st.startsWith('playing')?'♪ NO SOUND? TAP':st==='tap to start'?'♪ TAP FOR SOUND':st==='music is off'?'♪ MUSIC IS OFF':'♪ '+st.toUpperCase()},300);
 try{if(localStorage.getItem('pixplayer')==='tag')PIXMUSIC.swap()}catch(e){}}
/* ===== first screen ===== */
dMenu=function(){const w=VW,h=VH,q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#07020f');q.addColorStop(.6,'#2a1046');q.addColorStop(1,'#0d0418');F(g,q,0,0,w,h);sky(w,h,90);const k=Math.min(1.5,h/330),y=h*.52;bigEye(w/2,h*.3,w*.42,.9+Math.sin(now)*.12);
 for(let i=0;i<7;i++){const r=(i+((now*.35)%1))/7;g.globalAlpha=.5*(1-r);g.strokeStyle=i%2?'#a64bd6':'#58e0a0';g.lineWidth=3;g.beginPath();g.ellipse(w/2,h*.84,w*.55*r,h*.2*r,0,0,TAU);g.stroke()}g.globalAlpha=1;
 if(w>420){for(const[f,x]of[[dSpk,.14],[dLast,.86]]){g.save();g.translate(w*x,h*.86);g.scale(k*1.25,k*1.25);f(g,0,0,{});g.restore()}}g.save();g.translate(w/2,h*.9);g.scale(k*1.2,k*1.2);dBig(g,0,0,{});g.restore()};
UI.story=()=>panel('STEP INTO THE UNKNOWN','<p>The Curse Merchant threw you into his pot. Tharf, the guy in the orange shirt, shocked you awake. The chain knife is yours now.</p><p>But the way home is gone. There is only a new door, and something behind it is <b>watching</b>.</p>'+btn('start','START','','go'),'menu');
UI.end=()=>{hudOff();hushDlg();panel('THE END','<p>You did not put the gun down. You shot the eye that made the unknown world, and the world broke.</p><p>You are not stuck. And nobody has to be alone.</p><p class="dim">Thank you for playing Chapter 5: Step into the Unknown.</p>'+btn('home','HOME','','go')+btn('go','PLAY AGAIN','data-v="menu"'))};
const song=()=>{if(scene==='menu')return curUI==='over'?['']:curUI==='end'?['the_world_says_goodnight',.9]:['shop','classes','skin'].includes(curUI)?['heart_of_the_cheap_machine',.8]:['the_door_behind_the_button',.8];if(!room)return[''];const q=scene==='pause'&&!MP?.4:1;
 if(cs)return cs.id==='fin'?[cs.t<1.2?'you_again':cs.t<5?'':'the_world_says_goodnight']:cs.id==='c1'?[cs.t<2.3?'':'blue_flame_protocol']:cs.id==='c2'?[cs.t<2.3?'':'judge_of_nothing']:[''];
 if(B&&B.on)return[['grin_and_swing','blue_flame_protocol','judge_of_nothing','no_refunds'][B.k],q];if(room.id==='end')return['you_again',.9*q];if(S&&S.st===1)return['one_more_try',.8*q];if(room.id==='path')return[S&&S.dr?'one_more_try':'every_star_is_watching',.8*q];return['every_star_is_watching',.8*q]};
let last=0;for(const u in DB.accs){const a=cleanAcc(DB.accs[u]);delete DB.accs[u];if(a)DB.accs[a.u]=a}
storeLocal();try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}catch(e){}
$('bli').onclick=()=>{if(scene==='play'){scene='pause';ui('list')}};$('bch').onclick=()=>chT($('chat').classList.contains('hid'));$('chx').onclick=()=>chT(false);$('cse').onclick=chatSend;$('ci').addEventListener('keydown',e=>{if(e.key==='Enter')chatSend();if(e.key==='Escape')chT(false)});$('hno').onclick=()=>{if(MP)MP.ign=MP.hf};$('hgo').onclick=()=>{if(MP&&scene==='play'){S.left=1;enter('right',10*T,11*T)}};
/* ===== the rest of the notebook: ban points, followers, players' items, invites, saved game file ===== */
const day=()=>new Date().toLocaleDateString('en-CA'),YEAR=365*864e5;
let g0;
const ART={shop(c){F(c,'#2b1040',0,0,320,90);F(c,'#8a4bc0',0,72,320,18);F(c,'#b673e6',0,72,320,3);F(c,'#8a4bc0',60,20,90,4);c.save();c.translate(66,12);c.rotate(1.57);c.scale(1.2,1.2);c.translate(-1,-9);deco(c,'trident');c.restore();F(c,'#8a4bc0',200,22,60,4);F(c,'#120818',206,8,40,10);F(c,'#120818',206,12,10,10);eyeJar(c,16,32,1);eyeJar(c,236,32,0);c.save();c.translate(58,66);c.scale(2,2);F(c,'#6a1b9a',0,-2,18,5);for(const x of[0,7,14]){F(c,'#6a1b9a',x,-9,4,8);F(c,'#9ff0cf',x+1,-11,2,2)}c.restore();c.save();c.translate(112,24);c.scale(3,3);sprite(c,{plain:1,cls:'',shirt:'#f3eafa',pants:'#a64bd6'});c.restore();F(c,'#120818',176,70,34,3);c.save();c.translate(206,70);c.rotate(-1.2);F(c,'#120818',0,-3,32,4);c.restore();F(c,'#58e0a0',282,62,26,10);F(c,'#2b1040',288,65,3,3);F(c,'#2b1040',298,65,3,3)},
 create(c){F(c,'#2b1040',0,0,320,90);c.save();c.translate(24,60);c.scale(3,3);F(c,'#5a1a7a',0,-4,18,8);for(const x of[0,7,14]){c.fillStyle='#58e0a0';c.beginPath();c.moveTo(x,-4);c.lineTo(x+2,-15);c.lineTo(x+4,-4);c.fill();F(c,'#d04bff',x+1,-18,2,2)}F(c,'#9ff0cf',5,-1,2,2);F(c,'#9ff0cf',11,-1,2,2);c.restore();for(const[x,k]of[[130,'trident'],[268,'hammer']]){c.save();c.translate(x,56);c.scale(3,3);deco(c,k);c.restore()}c.save();c.translate(196,80);c.rotate(.6);c.fillStyle='#f0b8e8';c.beginPath();c.moveTo(-6,0);c.lineTo(0,-78);c.lineTo(7,0);c.fill();F(c,'#f4a24a',-6,-4,13,18);F(c,'#d04bff',-12,-20,26,4);c.restore()},
 login(c){F(c,'#2b1040',0,0,320,90);for(const[x,w]of[[20,110],[150,80]]){F(c,'#3f6fd0',x,14,w,62);F(c,'#e8e0f0',x+5,19,w-10,52);F(c,'#402f56',x+9,23,w-18,44);F(c,'#b8323f',x+9,30,10,37);F(c,'#213ea8',x+w-19,30,10,37);c.save();c.translate(x+w/2-12,34);c.scale(1.6,1.6);sprite(c,{plain:1,cls:'',acc:{skin:{},eq:{}},held:'spear'});c.restore()}line(c,'#2f4fd0',7,262,12,288,44);line(c,'#2f4fd0',7,288,44,262,78);line(c,'#8fb0ff',2,264,16,286,42)}};
{const s0=UI.shop,a0=UI.account,p0=UI.prof;
UI.shop=m=>{s0(m);$('sk0').remove();U.firstChild.children[0].after(art(ART.shop));const mk=A.mk.filter(i=>!A.blk.includes(i.p)),d=document.createElement('div');d.innerHTML='<h2>Players\' items</h2>'+(mk.length?'<div class="grid">'+mk.map((i,n)=>'<div class="card"><canvas data-m="'+n+'" width="34" height="34" style="width:102px;height:102px"></canvas><b>'+esc(i.n)+'</b><span class="dim">'+i.at+' · by '+esc(i.s)+'</span>'+(A.items.some(x=>x.img===i.img)?'<button disabled>OWNED</button>':btn('mbuy',i.pr+' COINS','data-v="'+n+'" '+(A.coins<i.pr?'disabled':''),'go'))+btn('mrep','REPORT ITEM','data-v="'+n+'"','s')+'</div>').join('')+'</div>':'<p class="dim">Play online to see what other players sell. Publish your own item in ACCOUNT.</p>');before(d,'[data-a=back]');d.querySelectorAll('canvas').forEach(c=>{const i=mk[c.dataset.m],im=imgOf(i.img),q=PIXL(c,1);const go=()=>{q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,34,34);q.translate(9,13);sprite(q,{acc:{skin:A.skin,eq:{},items:[i],wear:0},cls:''})};im.complete&&im.width?go():im.onload=go});shopMk=mk};
UI.pfriends=()=>PIXUI.people('friends');UI.pclans=()=>PIXUI.people('clans');
UI.account=m=>{a0(m);const d=document.createElement('div');d.innerHTML='<div style="display:flex;height:16px;border:2px solid #000;background:#05070b;gap:2px">'+Array.from({length:15},(_,i)=>'<i style="flex:1;background:'+(i<A.ban?'#ff5a6e':'#3a2c1e')+'"></i>').join('')+'</div><p class="dim">1 good point takes away 1 ban point. Good points: '+A.good+'. At 15 ban points you can not play online for 24 hours.</p>'+'<div class="row">'+btn('go','FRIENDS','data-v="pfriends"','f0')+btn('go','CLAN','data-v="pclans"','f0')+'</div>';d.style.cssText='display:flex;flex-direction:column;gap:10px';$('er').before(d);PIXUI.peopleLabels(d); // friends and clan: the same as PLAYERS on the Home screen
for(const l of U.querySelectorAll('label'))if(/^(Ban points|Điểm phạt)/.test(l.textContent))l.textContent='Ban points '+A.ban+'/15';
 const f=$('af');if(f){const p=document.createElement('div');p.innerHTML='<label for="ap">Price (you earn 10% of every sale)</label><input id="ap" type="number" min="1" max="9999" value="50">';f.previousElementSibling.before(p);const h=f.closest('details').querySelector('p');h.textContent='The plain colour behind your item is cut off. It goes into your skins, and players you meet online can buy it. Items go off sale after 1 year.'}};
UI.list=m=>{const a=[...MP.peers.values()].filter(o=>o.L);panel('PLAYERS ('+(a.length+1)+'/'+CAP+')','<div class="err" id="er">'+(m||'')+'</div>'+row(esc(A.name)+' (you)','')+a.map(o=>row('<span data-f="'+esc(o.id)+'" style="vertical-align:middle;display:inline-block"></span> '+esc(o.n)+badge(o.vf)+' <span class="dim">@'+esc(o.L.u)+'</span>',(A.fr.some(f=>f.p===o.L.p)?'<span class="dim f0">friend</span>':MP.fq.has(o.L.p)?'<span class="dim f0">asked</span>':btn('mpadd',o.fq.includes(pid(A))?'ACCEPT':'+ FRIEND','data-v="'+esc(o.id)+'"','go s f0'))+btn('mpp','PROFILE','data-v="'+esc(o.id)+'"','s f0'))).join('')+(MP.r.host?btn('mppvp','PVP: '+(pvpOn?'ON':'OFF'),'aria-pressed="'+pvpOn+'"',pvpOn?'go pvpon':'s pvpoff'):'<p class="dim" id="pvpis">PVP: '+(pvpOn?'ON':'OFF')+'. Only the host can change it.</p>')+btn('resume','CLOSE','','go'),null);U.querySelectorAll('[data-f]').forEach(e=>{const o=MP.peers.get(e.dataset.f);if(o)e.append(wpic({acc:{skin:o.L.s,eq:o.L.e},cls:o.L.c},1))})};
UI.mpp=id=>{const o=MP&&MP.peers.get(id);if(!o)return ui('list','That player left.');const p=o.L.p,fo=A.fol.some(f=>f.p===p),fr=A.fr.some(f=>f.p===p);panel('PLAYER','<div id="pp" style="align-self:center"></div><div style="text-align:center"><b>'+esc(o.n)+'</b>'+badge(o.vf)+' <span class="dim">@'+esc(o.L.u)+'</span><p>'+esc(o.de||'No description.')+'</p><p class="dim">Class: '+(o.L.c?CLS[o.L.c][0]:'none')+' · Achievements: '+o.L.a+'/22</p></div><div class="err" id="er"></div>'+(fr?'<p class="dim" style="text-align:center">Your friend</p>':MP.fq.has(p)?'<p class="dim" style="text-align:center">Friend request sent</p>':btn('mpadd',o.fq.includes(pid(A))?'ACCEPT FRIEND':'+ FRIEND','data-v="'+esc(id)+'"','go'))+'<div class="row">'+btn('mute',MP.mute&&MP.mute.has(id)?'UNMUTE':'MUTE','data-v="'+esc(id)+'"','s')+btn('block',A.blk.includes(p)?'UNBLOCK':'BLOCK','data-v="'+esc(id)+'"','s')+btn('report','REPORT','data-v="'+esc(id)+'"','s')+(fr?btn('mpunf','UNFRIEND','data-v="'+esc(id)+'"','s'):'')+'</div>','list');$('pp').append(wpic({acc:{skin:o.L.s,eq:o.L.e},cls:o.L.c,held:HELD[o.w]||'sword'},5))};
UI.prof=p=>{p0(p);const f=A.fr.find(q=>q.p===p);if(!f)return;const d=document.createElement('div');d.className='row';d.innerHTML=btn('blkp',A.blk.includes(p)?'UNBLOCK':'BLOCK','data-v="'+p+'"');before(d,'[data-a=unfr]')};
UI.follow=m=>{panel('FOLLOW','<div class="err" id="er">'+(m||'')+'</div><label for="fx">Follow someone (username'+(cloud&&A.on?'':' on this device')+' or friend code)</label><div class="row"><input id="fx" autocomplete="off" autocapitalize="none">'+btn('ffind','FOLLOW','','go f0')+'</div><h2>You follow ('+A.fol.length+')</h2>'+(A.fol.length?'<div class="grid">'+A.fol.map(f=>'<div class="card"><span data-p="'+f.p+'" style="align-self:center"></span><b>'+esc(f.n)+'</b>'+btn('unf','UNFOLLOW','data-v="'+f.p+'"','s')+'</div>').join('')+'</div>':'<p class="dim">Nobody yet.</p>')+'<h2>Your followers ('+A.flw.length+')'+badge(A.flw.length)+'</h2>'+(A.flw.length?A.flw.slice(-50).map(f=>row(esc(f.n),'<span class="dim f0">following you</span>')).join(''):'<p class="dim">Followers show up here when you meet them online. With 1000 followers you get the ◆◆ sign.</p>'),'account');U.querySelectorAll('[data-p]').forEach(e=>{const f=A.fol.find(q=>q.p===e.dataset.p);e.append(wpic({acc:{skin:f.s,eq:f.e},cls:f.c},3))})};}
let shopMk=[];Object.assign(ACT,{
 mpp:v=>{curUI='mpp';UI.mpp(v)},fol:v=>{const o=MP&&MP.peers.get(v);if(!o)return;const y=setFol(Object.assign({},o.L,{n:o.n}));mpSend(1);UI.mpp(v);err(y?'You follow '+o.n+'.':'Unfollowed.')},
 folp:v=>{setFol(A.fr.find(f=>f.p===v));UI.prof(v)},blkp:v=>{A.blk=A.blk.includes(v)?A.blk.filter(p=>p!==v):[...A.blk,v];save();UI.prof(v)},unf:v=>{setFol({p:v});ui('follow')},
 ffind(){const x=$('fx').value.trim(),c=rdFr(x),u=x.toLowerCase().replace(/^@/,''),a=Object.values(DB.accs).find(q=>q.u===u&&q!==A),n=[...NET.values()].find(q=>q.u===u),f=c||(a&&cleanPro(myPro(a)))||n;if(!f||f.p===pid(A))return err('Nobody found. Use their friend code.');if(A.fol.some(q=>q.p===f.p))return err('You follow them already.');setFol(f);if(a&&!a.flw.some(q=>q.p===pid(A))){a.flw.push({p:pid(A),n:A.name});touch(a);save()}ui('follow','You follow '+esc(f.n)+'.')},
 mute:v=>{MP.mute=MP.mute||new Set();MP.mute.has(v)?MP.mute.delete(v):MP.mute.add(v);UI.mpp(v)},
 block:v=>{const o=MP&&MP.peers.get(v);if(!o)return;const p=o.L.p;A.blk=A.blk.includes(p)?A.blk.filter(q=>q!==p):[...A.blk,p];save();UI.mpp(v);err(A.blk.includes(p)?'Blocked. You do not see or hear them any more.':'Unblocked.')},
 mpunf:v=>{const o=MP&&MP.peers.get(v);if(!o)return;A.fr=A.fr.filter(f=>f.p!==o.L.p);MP.fq.delete(o.L.p);save();UI.mpp(v);err('Removed from your friends.')},
 report:v=>{const o=MP&&MP.peers.get(v);if(!o)return;if(MP.rn[o.L.p])return err('You reported them already. The bot is checking.');newDay();A.reps++;const n=Date.now()%1e9;MP.rn[o.L.p]=n;MP.rp.push([o.L.p,n]);save();mpSend(1);if(A.reps===6)ban(2,'More than 5 reports in one day (rule 6).');err('Reported. The bot checks their messages. You can block them too.')},
 mbuy:v=>{const i=shopMk[v];if(!i||A.coins<i.pr)return;if(A.items.length>=12)return err('You already have 12 items.');pay(-i.pr);A.by[i.p]=(A.by[i.p]||0)+i.pr;A.items.push({n:i.n,at:i.at,img:i.img,pr:0,ts:Date.now(),s16:'',from:i.s});A.wear=A.items.length-1;bought();if(MP)mpSend(1);save();ui('shop',esc(i.n)+' is yours! It is on your character now.')},
 mrep:v=>{const i=shopMk[v];if(!i)return;A.mk=A.mk.filter(x=>x!==i);A.blk.push(i.p);save();ui('shop','Item removed. You will not see items from this player again.')},
 upl(){const f=$('af').files[0],n=$('an').value.trim().slice(0,20),pr=Math.floor(+$('ap').value);if(!n||!f)return err('Add a name and a picture.');if(clean4(n)!==n)return err('That name has bad words in it.');if(!(pr>=1&&pr<=9999))return err('The price must be 1 to 9999.');if(A.coins<100)return err('You need 100 ECOH Coins.');if(A.items.length>=12)return err('You already have 12 items.');
  const u=URL.createObjectURL(f),im=new Image();im.onerror=()=>err('That picture could not be opened.');im.onload=()=>{const mk=z=>{const c=document.createElement('canvas');c.width=c.height=z;const q=c.getContext('2d',{willReadFrequently:true}),s=z/Math.max(im.width,im.height),w=im.width*s,h=im.height*s,x=(z-w)/2,y=(z-h)/2;q.drawImage(im,x,y,w,h);const d=q.getImageData(0,0,z,z),p=d.data,o=((Math.ceil(y)+1)*z+Math.ceil(x)+1)*4,K=[p[o],p[o+1],p[o+2]];if(p[o+3]>200)for(let i=0;i<p.length;i+=4)if(Math.abs(p[i]-K[0])+Math.abs(p[i+1]-K[1])+Math.abs(p[i+2]-K[2])<90)p[i+3]=0;for(let i=0;i<p.length;i+=4){if(p[i+3]<100)p[i]=p[i+1]=p[i+2]=p[i+3]=0;else{p[i+3]=255;if(z===16)for(let j=0;j<3;j++)p[i+j]&=0xF0}}q.putImageData(d,0,0);return c.toDataURL()};const big=mk(32),small=mk(16);URL.revokeObjectURL(u);
   const same=A.items.filter(i=>i.img===big);if(same.length>=2){A.items=A.items.filter(i=>i.img!==big);A.wear=null;ban(1,'You published the same item more than 2 times (rule 3).');return ui('account','All copies of that item were deleted.')}
   pay(-100);A.items.unshift({n,at:upAt,img:big,pr,ts:Date.now(),s16:small.length<1800?small:'',from:''});A.wear=0;save();ui('account','Published! Players you meet online can buy it for '+pr+' coins.')};im.src=u}});
const cn0=ACT.cname;ACT.cname=()=>{const n=$('nn').value.trim();if(n&&clean4(n)!==n){A.name='####';ban(5,'Bad words in your name (rule 4).');return ui('account','Your name is #### now. Choose a better one.')}cn0()};
const by0=ACT.buy;ACT.buy=v=>{const c=A.own.length;by0(v);if(A.own.length>c)bought()};

/* ----- invite links, and the start of an online game. The Home screen opens this page as chapter-5.html?CODE#play, or #new for the player who starts the game ----- */
const invText=()=>PIXLANG.t('Play Pixel Survival Chapter 5 with me! Press the link: '+PIXNET.link(MP.sv));
Object.assign(ACT,{tcopy(){put(invText(),'Invite copied! Paste it in a chat with your friend.')},tsend(){navigator.share({text:invText()}).catch(e=>{if(e.name!=='AbortError')ACT.tcopy()})}});
{const c=PIXNET.read(location.search);if(c&&/^#(play|new)$/.test(location.hash))mpWant={code:c,make:location.hash==='#new',first:true}}
/* ----- start: look for accounts in every place, newest one wins ----- */
const CH4READY=(async()=>{try{for(const c of JSON.parse($('saved').textContent||'[]')){const a=rdAcc(c);if(a)adopt(a)}}catch(e){}
 const s=await idb.get();if(s)try{const d=JSON.parse(s);for(const u in d.accs)adopt(cleanAcc(d.accs[u]));if(DB.on===undefined)DB.on=d.on;if(!DB.last)DB.last=d.last||''}catch(e){}
 for(const u in DB.accs)if(PIXSAVE.isGone(DB.accs[u].key))delete DB.accs[u];idb.ok=1;if(!DB.last)DB.last=(Object.values(DB.accs)[0]||{}).u||'';storeLocal();})();
view();ui('title');requestAnimationFrame(loop);
