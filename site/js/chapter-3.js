/* ==================== CHAPTER 3 ==================== */
(()=>{'use strict';
const ROOT=document.getElementById('g3');                                   // this chapter only looks inside its own box
const addEventListener=(t,f,o)=>window.addEventListener(t,e=>{if(GAME.on===3||t==='resize')f(e)},o);
const requestAnimationFrame=f=>window.requestAnimationFrame(t=>GAME.on===3?f(t):requestAnimationFrame(f));
const $=i=>ROOT.querySelector('#'+i),C=$('c'),g=PIXL(C,2),T=32,VW=480,VH=320;
/* ---------- saved skin / settings (same save as chapter 1) ---------- */
const {SK,OWN,SET}=GAME.share;                                              // same skin and settings as chapter 2
const save=()=>{try{localStorage.setItem('di_save',JSON.stringify({SKIN:SK,OWN,SET}))}catch(e){}};
function fit(){const q=2*(window.devicePixelRatio||1),s0=Math.min(innerWidth/VW,innerHeight/VH)*SET.zoom,s1=Math.floor(s0*q)/q,s=s1<s0*.93?s0:s1;$('w').style.transform='scale('+s+')';C.style.filter='brightness('+SET.light+')'}
addEventListener('resize',fit);fit();
/* ---------- game state ---------- */
const DIFF={easy:{n:'EASY',c:'#9aa0a6',l:Infinity,d:'Infinite lives, keep gear.'},normal:{n:'NORMAL',c:'#2ea043',l:5,d:'5 lives, lose gear when you die.'},
 hardcore:{n:'HARDCORE',c:'#d63a2f',l:1,d:'1 life. Die and the world is deleted.'},tester:{n:'TESTER',c:'#e8c04a',l:Infinity,d:"Can't die. Every gear."}};
let scene='menu',diff='easy',lives=1,hp=5,maxHp=5,dmg=1,spd=90,inv=0,skillCd=0,att=0,face=[1,0],now=0,toastS='',toastT=0,keys={},P={x:0,y:0},fx=[],ents=[],bs=[],pr=[],B=null,rb=null,
 rod=0,lemon=0,jar=0,q1=0,q2=0,vk=0,lh=0,arena=0,bossDead=0,lcd=0,castT=0,castP=null,cr=null,ct=0,npcs=[],map=null;
const say=(s,t=3)=>{toastS=PIXLANG.t(s);toastT=t};
/* ---------- save code ---------- */
function encode(a){const b=a.map(n=>Math.max(0,Math.floor(n)).toString(36).toUpperCase()).join('.');let h=7;for(const c of b)h=(h*31+c.charCodeAt(0))%1679616;return 'PS3-'+b+'-'+h.toString(36).toUpperCase()}
function decode(code){const p=String(code||'').trim().toUpperCase().split('-');if(p.length!==3||p[0]!=='PS3')return null;let h=7;for(const c of p[1])h=(h*31+c.charCodeAt(0))%1679616;
 if(h.toString(36).toUpperCase()!==p[2])return null;const a=p[1].split('.').map(x=>parseInt(x,36));return a.length===12&&!a.some(isNaN)&&Object.keys(DIFF)[a[1]]?a:null}
const saveCode=()=>encode([1,Object.keys(DIFF).indexOf(diff),lives===Infinity?0:lives,rod,lemon,jar,q1,q2,vk,lh,arena,bossDead]);
function openCode(){if(scene!=='play')return;scene='paused';$('codep').classList.remove('hid');$('co').value=saveCode()}
$('bc').onpointerdown=e=>{e.stopPropagation();openCode()};
$('cx').onclick=()=>{$('codep').classList.add('hid');scene='play'};
$('cc').onclick=()=>{const i=$('co');i.select();const ok=()=>say('Code copied!',2),old=()=>{i.select();let k=false;try{k=document.execCommand('copy')}catch(e){}k?ok():say('Your browser blocked it. Hold the code and copy it yourself.',5)};try{navigator.clipboard.writeText(i.value).then(ok,old)}catch(e){old()}};
/* ---------- menus ---------- */
const show=id=>{for(const k of['menu','sub','dif','story','over','end'])$(k).classList.toggle('hid',k!==id)};
const PAL=['#e63946','#f4a261','#f2d24a','#2ea043','#2f6fb0','#6a2fa8','#e87fb0','#ffffff','#9aa0a6','#222222','#5c3a22','#4a3018','#ffe0c2','#f2c396','#d9a066','#a8703f','#6b4226','#3b2412'];
const CODES={BIGUPDATE:'flame',CLUBWORKSHADE:'bat',WINGS:'wings',VENORI:'horns'};
ROOT.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>b.dataset.m==='play'?(show('story')):sub(b.dataset.m));
$('sbk').onclick=()=>{rb=null;show('menu')};
function sub(k){show('sub');const b=$('sb');$('st').textContent={set:'SETTING',how:'HOW TO PLAY',cred:'CREDITS',skin:'SKIN',code:'CONTINUE'}[k];
 if(k==='code'){b.innerHTML='<p>Paste your save code to continue your progress.</p><input id=li size=30 placeholder="PS3-...." style="font:inherit;padding:5px"><br><button id=lg style="margin-top:6px">LOAD</button><p id=lm></p>';
  $('lg').onclick=()=>{const a=decode($('li').value);if(!a){$('lm').textContent='Wrong or damaged code.';return}begin(a)};return}
 if(k==='how')b.innerHTML='<p>Kill the Demorgon and try to find a way to the Overworld.</p><p>Move: W A S D / arrows / the thumb stick<br>Hit: SPACE or the HIT button<br>Dash: Q or SKILL<br>Fish: E (needs the rod) &nbsp; Shoot lemon: R<br>Talk: T or the 💬 button (near a guy)<br>Save code: C or the 💾 button<br>Items: tap the inventory bar, or 1 to 6</p>';
 else if(k==='cred')b.innerHTML=[['Story line','Đình Nguyên'],['Fishlemon','Tuấn Ngọc'],['Entity','Đình Nguyên, Hoàng Anh']].map(r=>'<div style="display:flex;justify-content:space-between"><span>'+r[0].toUpperCase()+':</span><span>'+r[1]+'</span></div>').join('');
 else if(k==='set'){b.innerHTML='LIGHT <input type=range id=sl min=.5 max=1.5 step=.05><br>ZOOM IN <input type=range id=sz min=.8 max=1.6 step=.05><br>MOVING KEYS (tap, then press a key)<br>'+
  [['up','Forward'],['left','Left'],['right','Right'],['down','Back']].map(r=>r[1]+' <button data-k="'+r[0]+'" style="padding:2px 8px">'+SET.bind[r[0]].toUpperCase()+'</button>').join(' ');
  $('sl').value=SET.light;$('sz').value=SET.zoom;$('sl').oninput=e=>{SET.light=+e.target.value;fit();save()};$('sz').oninput=e=>{SET.zoom=+e.target.value;fit();save()};
  b.querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>{x.textContent='...';rb=x})}
 else skin('')}
addEventListener('keydown',e=>{if(rb){e.preventDefault();e.stopImmediatePropagation();const nk=e.key.toLowerCase();if([' ','q','e','r','c','t','m','enter','escape','tab'].includes(nk)||/^[1-9]$/.test(nk)||Object.keys(SET.bind).some(d=>d!==rb.dataset.k&&SET.bind[d]===nk)){rb.textContent='IN USE';return}SET.bind[rb.dataset.k]=nk;rb.textContent=e.key.toUpperCase();rb=null;save()}},true);
function skin(msg){const b=$('sb'),cats=[['shirt','SHIRT'],['backpack','BACKPACK'],['pants','PANTS'],['hair','HAIR'],['skin',PIXLANG.lang==='vi'?'DA':'SKIN']];if(OWN.wings)cats.push(['wing','WINGS COLOUR']);
 b.innerHTML='<div style="display:flex;gap:8px"><div style="flex:1;text-align:left">'+cats.map(c=>'<div>'+c[1]+'<br>'+PAL.map(p=>'<span class="sw'+(SK[c[0]]===p?' on':'')+'" data-k="'+c[0]+'" data-c="'+p+'" style="background:'+p+'"></span>').join('')+'</div>').join('')+
 '</div><div><canvas id=pv width=26 height=28 style="width:104px;height:112px;background:#223;border:2px solid #000"></canvas><br>CODE<br><input id=ci size=10><br><button id=cg style="padding:2px 8px">REDEEM</button><div>'+msg+'</div></div></div>'+
 ['flame','bat','wings','horns'].filter(k=>OWN[k]).map(k=>'<label><input type=checkbox data-a="'+k+'"'+(SK[k]?' checked':'')+'> '+k+'</label> ').join('');
 const pg=$('pv').getContext('2d');pg.imageSmoothingEnabled=false;sprite(pg,6,8,0,0);
 b.querySelectorAll('.sw').forEach(x=>x.onclick=()=>{SK[x.dataset.k]=x.dataset.c;save();skin('')});
 b.querySelectorAll('[data-a]').forEach(x=>x.onchange=()=>{SK[x.dataset.a]=x.checked?1:0;save();skin('')});
 $('cg').onclick=()=>{const c=CODES[$('ci').value.toUpperCase().replace(/[^A-Z]/g,'')];if(c){OWN[c]=1;SK[c]=1;save();skin('Redeemed!')}else skin('Wrong code.')}}
$('dl').innerHTML=Object.keys(DIFF).map((k,i)=>'<div class="card" data-d="'+k+'" style="--c:'+DIFF[k].c+'"><b>'+(i+1)+'. '+DIFF[k].n+'</b><br>'+DIFF[k].d+'</div>').join('');
ROOT.querySelectorAll('[data-d]').forEach(c=>c.onclick=()=>pick(c.dataset.d));
function pick(k){diff=k;lives=DIFF[k].l;begin(null)}
let from2=null;                                                           // mode and lives you bring from chapter 2
$('go').onclick=()=>{if(from2){diff=from2[0];lives=from2[1];begin(null)}else show('dif')};
const wakeUp=()=>{GAME.on=3;document.getElementById('g2').classList.add('hid');ROOT.classList.remove('hid');fit()};
GAME.three=(d,l)=>{from2=d?[d,l]:null;wakeUp();show('story')};
GAME.load3=c=>{const a=decode(c);if(!a)return false;wakeUp();begin(a);return true};
addEventListener('keydown',e=>{if(scene==='menu'&&!$('dif').classList.contains('hid')&&e.key>='1'&&e.key<='4')pick(Object.keys(DIFF)[+e.key-1])});
/* ---------- player sprite (same look + accessories as chapter 1) ---------- */
function sprite(c,px,py,bob,flip){c.save();c.translate(px+(flip?16:0),py);if(flip)c.scale(-1,1);
 if(SK.wings){c.fillStyle=SK.wing;c.fillRect(-4,2-bob,4,6);c.fillRect(-6,0-bob,3,4);c.fillRect(-3,7,3,3)}
 c.fillStyle=SK.pants;c.fillRect(4,11-bob,3,5+bob);c.fillRect(9,11+bob,3,5-bob);
 c.fillStyle=SK.shirt;c.fillRect(3,5,10,7);if(SK.flame){c.fillStyle='#ff7a1a';c.fillRect(4,10,2,2);c.fillRect(7,8,2,4);c.fillRect(10,9,2,3)}
 c.fillStyle=SK.skin;c.fillRect(4,0,8,6);c.fillStyle=SK.hair;c.fillRect(3,-1,10,3);
 if(SK.horns){c.fillStyle='#15151c';c.fillRect(3,-2,10,3);c.fillStyle='#2a4bd0';c.fillRect(4,-1,8,1);c.fillStyle='#fff';c.fillRect(3,-6,2,4);c.fillRect(11,-6,2,4)}
 c.fillStyle='#2a2018';c.fillRect(9,3,2,2);c.fillStyle=SK.backpack;c.fillRect(0,6,3,5);
 if(SK.bat){c.fillStyle='#c98a4b';c.fillRect(1,1,2,6)}c.restore()}
/* ---------- the Under World ---------- */
const R=(a,b)=>a+Math.random()*(b-a),RI=(a,b)=>Math.floor(R(a,b+1)),W=53,H=11,cam={x:0,y:0};
const tile=(x,y)=>x<0||y<0||x>=W||y>=H?1:map[y*W+x];
const blocked=(x,y)=>[[-7,-7],[7,-7],[-7,7],[7,7]].some(o=>tile(Math.floor((x+o[0])/T),Math.floor((y+o[1])/T))===1);
function mk(){map=new Uint8Array(W*H).fill(1);const o=(x0,x1,y0,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)map[y*W+x]=0};
 o(1,37,4,6);o(38,50,1,9);ents=[];const v=(x,y)=>ents.push({k:'v',x:(x+.5)*T,y:(y+.5)*T,hp:3,mh:3,cd:0,h:0,ph:Math.random()*6});
 for(let x=1;x<=37;x++){v(x,3);v(x,7)}for(let x=38;x<=50;x++){v(x,0);v(x,10)}for(let y=1;y<=9;y++)v(51,y);   // a straight path with vines on both sides; the boss room is ringed by vines
 npcs=[{x:12.5*T,y:5.5*T,id:1,cool:0},{x:22.5*T,y:5.5*T,id:2,cool:0}]}
function begin(a){show('');if(a){diff=Object.keys(DIFF)[a[1]];lives=a[2]===0?Infinity:Math.max(1,a[2])}
 scene='play';hp=maxHp=5;dmg=1;spd=90;inv=1;rod=lemon=jar=q1=q2=vk=lh=arena=bossDead=0;bs=[];pr=[];fx=[];cr=null;castT=0;mk();
 if(diff==='tester'){rod=lemon=jar=1;q1=q2=2}
 if(a){rod=a[3];lemon=a[4];jar=a[5];q1=a[6];q2=a[7];vk=a[8];lh=a[9];arena=a[10];bossDead=a[11];if(bossDead)cr={x:44.5*T,y:5.5*T}}
 P.x=(arena?35.5:2.5)*T;P.y=5.5*T;$('tb').style.display=$('js').style.display='';say(a?'Progress loaded. Welcome back!':'You wake up in the Under World. Everything is foggy.',5)}
/* ---------- talking ---------- */
function ask(text,btns){scene='ask';$('dt').innerHTML=text;const d=$('db');d.innerHTML='';
 btns.forEach(b=>{const x=document.createElement('button');x.textContent=b[0];x.onclick=()=>{$('dlgp').classList.add('hid');scene='play';if(b[1])b[1]()};d.appendChild(x)});$('dlgp').classList.remove('hid')}
function nearNpc(){let b=null,bd=90;for(const n of npcs){const d=Math.hypot(P.x-n.x,P.y-n.y);if(d<bd){bd=d;b=n}}return b}
function talk(){if(scene!=='play')return;const n=nearNpc();if(n){n.seen=1;npcTalk(n)}else say('Nobody to talk to here.',2)}
function npcTalk(n){
 if(n.id===1){if(q1===2){ask('"You can fish in all of the vines, but do not get too close. There is a 0.5% chance of catching the fishlemon."',[['OK']]);return}
  if(q1===0)ask('"Can you do for me one thing? I will give you a fishing rod."',[['Accept',()=>{q1=1;say('Kill 10 vines.',4)}],['Decline',()=>ask('"It\'s a secret weapon. That\'s all I can say!"',[['OK']])]]);
  else if(vk>=10){q1=2;rod=1;ask('"Here is the fishing rod. You can fish in all of the vines, but do not get too close."<br>(Press E near the vines)',[['OK']])}
  else ask('"Kill 10 vines first." ('+Math.min(vk,10)+'/10)',[['OK']])}
 else{if(q2===2){ask('"That\'s all I can do. Walk 15 more blocks to kill the Demorgon, please."',[['OK']]);return}
  if(q2===0)ask('"My parents got killed by that monster - the Demorgon. If you do me a favor, I will give you a thing that can kill it."<br><br>Quest: give him the fishing rod and shoot 15 vines (with the fishlemon).',
   [['Accept',()=>{if(rod&&lemon){rod=0;q2=1;say('Shoot 15 vines with the fishlemon (R).',5)}else ask('"Come back with the fishing rod and the fishlemon."',[['OK']])}],['Decline']]);
  else if(lh>=15){q2=2;jar=1;ask('"Here, a little jar with blue fire in it. That\'s all I can do. Also, walk 15 more blocks to kill the Demorgon, please."',[['OK']])}
  else ask('"Shoot 15 vines." ('+Math.min(lh,15)+'/15)',[['OK']])}}
/* ---------- combat ---------- */
const add=o=>fx.push(Object.assign({a:now,b:now+.9,c:now+1.4,d:1,hit:0,col:'#8a6a3a'},o));
function hurt(n){if(inv>0||diff==='tester')return;hp-=n;inv=1;if(hp<=0)die()}
function die(){lives--;if(lives<=0){scene='dead';show('over');return}
 say('You died. You respawn before the dimension.',4);hp=maxHp;bs=[];fx=[];pr=[];castT=0;castP=null;P.x=(arena?35.5:2.5)*T;P.y=5.5*T;inv=1}
function bossHit(b,d){if(b.st==='fell'||b.st==='burn')return;b.hp-=d;b.h=.2;
 if(b.hp<=0){b.hp=0;if(jar){scene='cut';ct=0;b.st='burn'}else{b.st='fell';b.t=3;b.v=0;b.head=0;say('Its head fell off...',3)}}}
function hitAt(x,y,r,d,dash,seen){let n=0;
 for(const e of ents)if(!(seen&&seen.has(e))&&Math.hypot(e.x-x,e.y-y)<r){if(seen)seen.add(e);e.hp-=d;e.h=.2;n++;if(e.hp<=0){e.hp=e.mh;vk++}}      // a killed vine respawns instantly
 if(!dash)for(const b of bs)if(b.v&&Math.hypot(b.x-x,b.y-y)<r+b.r){bossHit(b,d);n++}return n}
function attack(){if(att>0||scene!=='play')return;att=.3;hitAt(P.x,P.y-6,48,dmg)}
function skill(){if(skillCd>0||scene!=='play')return;skillCd=diff==='tester'?1:30;const seen=new Set();
 for(let i=0;i<24;i++){const nx=P.x+face[0]*4,ny=P.y+face[1]*4;if(blocked(nx,ny))break;P.x=nx;P.y=ny;hitAt(P.x,P.y,28,5,1,seen)}say('Dash!',1)}
function fish(){if(!rod||castT>0||scene!=='play')return;let best=null,bd=1e9;
 for(const e of ents){const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;best=e}}
 if(bd<48){say('Too close to the vines!',2);return}if(!best||bd>150){say('Stand a little way from the vines to fish.',2);return}castT=2;castP={x:best.x,y:best.y}}      // wait 2 seconds after throwing
function shoot(){if(!lemon||lcd>0||scene!=='play')return;lcd=4;pr.push({x:P.x,y:P.y-6,vx:face[0]*280,vy:face[1]*280})}
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=1;if(k===' '){e.preventDefault();attack()}if(k==='q')skill();if(k==='e')fish();if(k==='r')shoot();if(k==='c')openCode();if(k==='t')talk()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);
$('bs').onpointerdown=e=>{e.stopPropagation();attack()};$('bq').onpointerdown=e=>{e.stopPropagation();skill()};
$('bf').onpointerdown=e=>{e.stopPropagation();fish()};$('bt').onpointerdown=e=>{e.stopPropagation();talk()};$('bl').onpointerdown=e=>{e.stopPropagation();shoot()};
const js=$('js'),jk=$('jk');let joy=null,jid=null;
function jmove(e){const r=js.getBoundingClientRect(),Rr=r.width/2;let x=(e.clientX-r.left-Rr)/Rr,y=(e.clientY-r.top-Rr)/Rr;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}
 joy=m>.18?{x,y}:null;jk.style.transform='translate('+x*Rr*.6+'px,'+y*Rr*.6+'px)'}
js.onpointerdown=e=>{e.preventDefault();jid=e.pointerId;js.setPointerCapture(jid);jmove(e)};js.onpointermove=e=>{if(e.pointerId===jid)jmove(e)};
const jend=e=>{if(e.pointerId===jid){jid=null;joy=null;jk.style.transform=''}};js.onpointerup=jend;js.onpointercancel=jend;
/* ---------- fishing minigame: hold anywhere to rise, release to fall; keep the fish in the green zone ---------- */
let fg=null,fh=false,fz=0,sp=[];
function startMini(){scene='fish';fg={bp:.5,bv:0,fp:.5,tp:.5,rt:0,pr:.3,done:0};fz=0;fh=false;$('fishp').classList.remove('hid');$('fm').textContent='Hold anywhere to rise, release to fall.'}
function miniTick(dt){if(!fg)return;if(fg.done){fz-=dt;if(fz<=0){$('fishp').classList.add('hid');scene='play';fg=null}return}
 const hold=fh||keys[' ']||keys.e,BS=1/3;fg.bv+=(hold?-2.6:2.2)*dt;fg.bv=Math.max(-1.2,Math.min(1.2,fg.bv));fg.bp+=fg.bv*dt;const mx=1-BS;if(fg.bp<0){fg.bp=0;fg.bv=0}if(fg.bp>mx){fg.bp=mx;fg.bv=0}
 fg.rt-=dt;if(fg.rt<=0){fg.tp=Math.random();fg.rt=.5+Math.random()*1.1}fg.fp+=Math.sign(fg.tp-fg.fp)*Math.min(Math.abs(fg.tp-fg.fp),.8*dt);
 const inz=fg.fp>=fg.bp&&fg.fp<=fg.bp+BS;fg.pr=Math.min(1,fg.pr+(inz?.22:-.14)*dt);
 $('fb').style.height=(BS*100)+'%';$('fb').style.top=(fg.bp*100)+'%';$('fi').style.top=(fg.fp*(190-20))+'px';$('fg').style.width=(Math.max(0,fg.pr)*100)+'%';
 if(fg.pr>=1||fg.pr<=0){fg.done=1;fz=1.6;if(fg.pr>=1&&!lemon&&Math.random()<.005){lemon=1;$('fm').textContent='You caught the FISHLEMON! (R to shoot)'}else $('fm').textContent='You caught nothing.'}}
$('fishp').onpointerdown=()=>{fh=true};addEventListener('pointerup',()=>{fh=false});
function knock(x0,y0){const dx=P.x-x0,dy=P.y-y0,m=Math.hypot(dx,dy)||1;for(let i=0;i<8;i++){const nx=P.x+dx/m*4,ny=P.y+dy/m*4;if(blocked(nx,ny))break;P.x=nx;P.y=ny}}   // knocked back 1 block
function splash(x,y){sp.push({x,y,t:.6});for(const e of ents)if(Math.hypot(e.x-x,e.y-y)<45){e.hp-=15;e.h=.2;lh++;if(e.hp<=0){e.hp=e.mh;vk++}}
 for(const b of bs)if(b.v&&Math.hypot(b.x-x,b.y-y)<b.r+45)bossHit(b,15)}   // yellow juice, about 2x2 blocks
/* ---------- update ---------- */
function update(dt){now+=dt;toastT-=dt;inv-=dt;att-=dt;skillCd-=dt;lcd-=dt;
 if(scene==='cut'){ct+=dt;if(ct>6){bs=[];bossDead=1;cr={x:44.5*T,y:5.5*T};scene='play';say('A purple crack opens in the middle of the room...',5)}return}
 if(scene==='fish'){miniTick(dt);return}
 if(scene!=='play')return;
 const b=SET.bind;let dx=(keys.arrowright||keys[b.right]?1:0)-(keys.arrowleft||keys[b.left]?1:0),dy=(keys.arrowdown||keys[b.down]?1:0)-(keys.arrowup||keys[b.up]?1:0);
 if(joy){dx=joy.x;dy=joy.y}const m=Math.hypot(dx,dy);walk=m>0;
 if(m){dx/=m;dy/=m;face=[dx,dy];const nx=P.x+dx*spd*dt,ny=P.y+dy*spd*dt;if(!blocked(nx,P.y))P.x=nx;if(!blocked(P.x,ny))P.y=ny}
 for(const n of npcs)if(!n.seen&&Math.hypot(P.x-n.x,P.y-n.y)<50){n.seen=1;npcTalk(n);return}      // first meeting: they speak; after that press T / 💬
 for(const e of ents){e.h-=dt;e.cd-=dt;if(e.cd<=0&&Math.abs(e.x-P.x)<46&&Math.hypot(e.x-P.x,e.y-P.y)<44){hurt(1);e.cd=1.2}}   // vines hit you when you come close
 if(P.x>37.5*T)arena=1;
 if(!bossDead&&!bs.length&&P.x>38.5*T){bs.push({k:'dm',x:47*T,y:5.5*T,hp:50,mh:50,v:1,r:44,cd:1,sk:10,st:'chase',head:1,t:0,h:0,ph:0,f:-1,w:0,k:0,sl:0});say('The Demorgon!',3)}
 for(const bb of bs){bb.h-=dt;const ex=P.x-bb.x,ey=P.y-bb.y,d=Math.hypot(ex,ey)||1;if(Math.abs(ex)>6)bb.f=ex>0?1:-1;if(bb.sl>0)bb.sl-=dt;
  if(bb.st==='chase'){if(d>46){bb.x+=ex/d*62*dt;bb.y+=ey/d*62*dt;bb.ph+=dt*9}bb.cd-=dt;
   if(d<60&&bb.cd<=0){bb.st='windup';bb.t=.45;bb.w=0}                                           // punch: wind up first
   bb.sk-=dt;if(bb.sk<=0){bb.sk=10;bb.sl=.9;if(Math.abs(ex)>Math.abs(ey))add({x:ex>0?bb.x:bb.x-6*T,y:bb.y-T,w:6*T,h:2*T,d:2,kb:1,ox:bb.x,oy:bb.y});else add({x:bb.x-T,y:ey>0?bb.y:bb.y-6*T,w:2*T,h:6*T,d:2,kb:1,ox:bb.x,oy:bb.y})}}
  else if(bb.st==='windup'){bb.t-=dt;bb.w=1-Math.max(0,bb.t)/.45;if(bb.t<=0){bb.st='strike';bb.t=.18;bb.k=0;if(d<74&&inv<=0){hurt(1);knock(bb.x,bb.y)}}}
  else if(bb.st==='strike'){bb.t-=dt;bb.k=1-Math.max(0,bb.t)/.18;if(bb.t<=0){bb.st='recover';bb.t=.35}}
  else if(bb.st==='recover'){bb.t-=dt;bb.k=Math.max(0,bb.t)/.35;if(bb.t<=0){bb.st='chase';bb.cd=1.1;bb.w=bb.k=0}}
  else if(bb.st==='fell'){bb.t-=dt;if(bb.t<=0){bb.st='chase';bb.head=1;bb.hp=bb.mh;bb.v=1;say('Its head grows again!',3)}}}
 for(const q of pr.slice()){q.x+=q.vx*dt;q.y+=q.vy*dt;let gone=false;
  for(const e of ents)if(Math.hypot(e.x-q.x,e.y-q.y)<22){gone=true;break}
  if(!gone)for(const bb of bs)if(bb.v&&Math.hypot(bb.x-q.x,bb.y-q.y)<bb.r+8){gone=true;break}
  if(gone||blocked(q.x,q.y))splash(q.x,q.y);            // splashes on the vines, or on the wall they grow on
  if(gone||blocked(q.x,q.y))pr.splice(pr.indexOf(q),1)}
 sp=sp.filter(o=>(o.t-=dt)>0);
 fx=fx.filter(f=>{if(now>=f.b&&now<f.c&&!f.hit&&P.x+7>f.x&&P.x-7<f.x+f.w&&P.y+7>f.y&&P.y-7<f.y+f.h){const ok=inv<=0;hurt(f.d);if(f.kb&&ok)knock(f.ox,f.oy);f.hit=1}return now<f.c});
 if(castT>0){castT-=dt;if(castT<=0){castP=null;startMini()}}
 if(cr&&Math.hypot(P.x-cr.x,P.y-cr.y)<26){scene='end';$('tb').style.display=$('js').style.display='none';show('end')}}
/* ---------- HUD in pixels: hearts, boss bar, message box ---------- */
function heart(x,y,on){const F=(k,a,b,w,h)=>{g.fillStyle=k;g.fillRect(x+a*2,y+b*2,w*2,h*2)};g.outline(()=>{const k=on?'#e63946':'#4a1524';F(k,1,0,2,1);F(k,4,0,2,1);F(k,0,1,7,2);F(k,1,3,5,1);F(k,2,4,3,1);F(k,3,5,1,1);if(on){F('#ffb0b0',1,1,1,1);F('#a01f30',5,2,1,1);F('#a01f30',4,3,1,1);F('#a01f30',3,4,1,1)}})}
function bossBar(b,i,name,k){const y=6+i*16;g.fillStyle='#0b0610';g.fillRect(234,y,240,14);g.fillStyle='#3a2030';g.fillRect(236,y+2,236,10);g.fillStyle=k;g.fillRect(236,y+2,Math.ceil(118*Math.max(0,b.hp)/b.mh)*2,10);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(236,y+2,Math.ceil(118*Math.max(0,b.hp)/b.mh)*2,2);g.font='8px "Press Start 2P"';g.fillStyle='#000';g.fillText(name,242,y+12);g.fillStyle='#fff';g.fillText(name,241,y+11)}
function msgBox(s){const L=[''];for(const w of s.split(' ')){if((L[L.length-1]+' '+w).length>(PIXLANG.lang==='vi'?62:52))L.push(w);else L[L.length-1]+=(L[L.length-1]?' ':'')+w}const lh=PIXLANG.lang==='vi'?14:12,h=8+L.length*lh;g.fillStyle='#f2d24a';g.fillRect(20,46,440,h);g.fillStyle='#120b18';g.fillRect(22,48,436,h-4);g.fillStyle='#fff';g.font='8px "Press Start 2P"';L.forEach((l,i)=>g.fillText(l,30,60+i*lh))}
/* ---------- drawing ---------- */
const TK=[['stone',['#22302b','#18221e','#2d3f38']],['stone',['#1f2a26','#151e1a','#29382f']],['stone',['#30272a','#211a1d','#40343a']],['stone',['#2b2326','#1d1719','#392e33']],['brick',['#0d1412','#050807','#15201c']]];
let walk=false;
function sprite(c,px,py,bob,flip){c.save();c.translate(px+(flip?16:0),py);if(flip)c.scale(-1,1);
 if(SK.wings){c.fillStyle=SK.wing;c.fillRect(-4,2-bob,4,6);c.fillRect(-6,0-bob,3,4);c.fillRect(-3,7,3,3)}
 c.fillStyle=SK.pants;c.fillRect(4,11-bob,3,5+bob);c.fillRect(9,11+bob,3,5-bob);
 c.fillStyle=SK.shirt;c.fillRect(3,5,10,7);if(SK.flame){c.fillStyle='#ff7a1a';c.fillRect(4,10,2,2);c.fillRect(7,8,2,4);c.fillRect(10,9,2,3)}
 c.fillStyle=SK.skin;c.fillRect(4,0,8,6);c.fillStyle=SK.hair;c.fillRect(3,-1,10,3);
 if(SK.horns){c.fillStyle='#15151c';c.fillRect(3,-2,10,3);c.fillStyle='#2a4bd0';c.fillRect(4,-1,8,1);c.fillStyle='#fff';c.fillRect(3,-6,2,4);c.fillRect(11,-6,2,4)}
 c.fillStyle='#2a2018';c.fillRect(9,3,2,2);c.fillStyle=SK.backpack;c.fillRect(0,6,3,5);
 if(SK.bat){c.fillStyle='#c98a4b';c.fillRect(1,1,2,6)}
 if(lemon){c.fillStyle='#4aa3e8';c.fillRect(10,7,6,4);c.fillStyle='#ffe033';c.fillRect(12,5,3,3);c.fillStyle='#2b6fa8';c.fillRect(15,8,2,2)}
 c.restore()}
function drawDm(c,x,y,s,head,bk,b){const f=b?b.f||1:1,ph=b?b.ph||0:0,w=b?b.w||0:0,k=b?b.k||0:0,st=b?b.st:'',run=Math.sin(ph),bob=Math.abs(run)*2;
 c.save();c.translate(x,y-bob);c.scale(s*f,s);if(bk)c.filter='brightness('+Math.max(0,1-bk)+')';
 c.fillStyle='#3a2f2c';c.beginPath();c.moveTo(-6,5);c.lineTo(-16+run*7,50);c.lineTo(-8+run*7,50);c.lineTo(0,12);c.lineTo(8-run*7,50);c.lineTo(16-run*7,50);c.lineTo(6,5);c.fill();   // legs swing while running
 c.fillStyle='#5b4a45';c.fillRect(-9,-24,18,32);c.strokeStyle='#5b4a45';c.lineWidth=5;c.lineCap='round';
 let bx=-30-run*5,by=22-Math.abs(run)*4,hx=30+run*5,hy=22;const rx=-12,ry=-50,ex=54,ey=-8;
 if(st==='windup'){hx=30+(rx-30)*w;hy=22+(ry-22)*w}else if(st==='strike'){hx=rx+(ex-rx)*k;hy=ry+(ey-ry)*k}else if(st==='recover'){hx=30+(ex-30)*k;hy=22+(ey-22)*k}
 if(b&&b.sl>0){hx=52;hy=-4;bx=52;by=6}
 c.beginPath();c.moveTo(-8,-20);c.lineTo(bx,by);c.moveTo(8,-20);c.lineTo(hx,hy);c.stroke();
 if(head){c.translate(0,-36);for(let i=0;i<5;i++){c.save();c.rotate(i/5*Math.PI*2+.3);c.fillStyle='#a85a5a';c.beginPath();c.moveTo(0,0);c.lineTo(-9,-20);c.lineTo(0,-26);c.lineTo(9,-20);c.fill();c.fillStyle='#6e2f33';c.beginPath();c.moveTo(0,-4);c.lineTo(-4,-18);c.lineTo(4,-18);c.fill();c.restore()}
  c.fillStyle='#0a0405';c.beginPath();c.arc(0,0,7,0,7);c.fill()}
 c.filter='none';c.restore()}
function npcDraw(n){const x=Math.round(n.x/2)*2,y=Math.round(n.y/2)*2,b=Math.sin(now*2+n.id)>0?1:0;g.outline(()=>{g.save();g.translate(x,y);g.scale(2,2);const F=(k,...l)=>{g.fillStyle=k;for(const r of l)g.fillRect(...r)};
  const A=n.id===1?['#e8c82a','#b0921a','#1a1a22','#3a3a48']:['#6b3a30','#4a2620','#2ea043','#55cc68'];
  F(A[0],[-5,3,4,5],[1,3,4,5]);F(A[1],[-5,7,4,1],[1,7,4,1]);F(A[2],[-6,-5+b,12,9-b]);F(A[3],[-6,-5+b,12,1],[-6,-4+b,1,6]);F(A[0],[-9,-4+b,3,7],[6,-4+b,3,7]);F(A[1],[-9,2+b,3,1],[6,2+b,3,1]);
  F('#d6407a',[-4,-14+b,8,9],[-5,-13+b,10,7]);F('#ff7fae',[-4,-14+b,5,1],[-5,-12+b,1,3]);F('#8f2450',[3,-12+b,2,6]);F('#fff',[-3,-11+b,2,2],[1,-11+b,2,2]);F('#0b0610',[-2,-10+b,1,1],[2,-10+b,1,1],[-2,-7+b,4,1]);
  if(n.id===2){F('#cfd8e6',[9,-9,1,8],[15,-9,1,8],[9,-1,7,1],[10,-11,5,2]);const f=Math.round(Math.sin(now*8));F('#2a5bff',[10,-5+f,5,4-f],[11,-7+f,3,2]);F('#9fd0ff',[12,-4+f,2,2])}
  g.restore();
  if(n.id===1){g.strokeStyle='#8a5a34';g.lineWidth=4;g.beginPath();g.moveTo(x+14,y);g.lineTo(x+30,y-30);g.stroke()}});
 if(n.id===1){g.strokeStyle='#e8e8f0';g.lineWidth=2;g.beginPath();g.moveTo(x+30,y-30);for(let i=1;i<=6;i++)g.lineTo(x+30+Math.sin(now*4+i)*3,y-30+i*7);g.stroke()}
 g.fillStyle='#fff';g.font='8px "Press Start 2P"';g.textAlign='center';g.fillText(Math.hypot(P.x-x,P.y-y)<90?'T: TALK':'...',x,y-36);g.textAlign='left'}
function draw(){g.fillStyle='#000';g.fillRect(0,0,VW,VH);if(!map||scene==='menu')return;
 cam.x=Math.max(0,Math.min(W*T-VW,P.x-VW/2));cam.y=Math.max(0,Math.min(H*T-VH,P.y-VH/2));
 g.save();cam.x=Math.round(cam.x/2)*2;cam.y=Math.round(cam.y/2)*2;g.translate(-cam.x,-cam.y);
 for(let y=0;y<H;y++)for(let x=Math.max(0,Math.floor(cam.x/T));x<Math.min(W,Math.floor(cam.x/T)+17);x++){const t=tile(x,y);const k=t?TK[4]:TK[(x>37?2:0)+(x+y)%2];g.tile(PIXL.tile(k[0],(x*7+y*13)%23,k[1]),x*T,y*T)}
 for(const f of fx){g.globalAlpha=now<f.b?.3:.75;g.fillStyle=f.col;g.fillRect(f.x,f.y,f.w,f.h);g.globalAlpha=1}
 if(cr)g.outline(()=>{g.fillStyle='#b05cff';g.beginPath();g.moveTo(cr.x,cr.y-30);g.lineTo(cr.x+10,cr.y-8);g.lineTo(cr.x+22,cr.y-2);g.lineTo(cr.x+6,cr.y+8);g.lineTo(cr.x+12,cr.y+30);g.lineTo(cr.x-8,cr.y+10);g.lineTo(cr.x-20,cr.y+2);g.lineTo(cr.x-6,cr.y-10);g.fill();g.fillStyle='#e9c8ff';g.fillRect(cr.x-2,cr.y-22,4,12);g.fillStyle='#0a0010';g.beginPath();g.arc(cr.x,cr.y,8,0,7);g.fill()},'#3a0f66');
 g.outline(()=>{for(const e of ents){if(e.x<cam.x-40||e.x>cam.x+VW+40)continue;for(let i=0;i<9;i++){const Y=e.y-18+i*4,X=Math.round((e.x+Math.sin(now*3+e.ph+i*.8)*5)/2)*2,H=e.h>0;g.fillStyle=H?'#fff':'#1d7a4a';g.fillRect(X-3,Y,6,4);g.fillStyle=H?'#fff':'#46d088';g.fillRect(X-3,Y,2,4);
  if(i%3===1){const s=i%2?1:-1;g.fillStyle=H?'#fff':'#2fa86a';g.fillRect(X+(s>0?4:-10),Y-2,6,4);g.fillStyle=H?'#fff':'#7af0b0';g.fillRect(X+(s>0?4:-8),Y-2,2,2)}
  if(i===0){g.fillStyle='#d6407a';g.fillRect(X-5,Y-4,10,4);g.fillStyle='#ff9ac0';g.fillRect(X-3,Y-4,4,2)}}}},'#04110b');
 for(const n of npcs)npcDraw(n);
 for(const b of bs){g.save();if(b.h>0)g.globalAlpha=.55;if(b.st==='fell')g.globalAlpha=.8;g.outline(()=>drawDm(g,b.x,b.y,1.1,b.head,b.st==='burn'?ct/5:0,b));g.restore();
  if(b.st==='burn'){for(let i=0;i<22;i++){g.fillStyle=Math.random()<.5?'#3a8bff':'#cfeaff';g.fillRect(b.x+R(-34,34),b.y+R(-60,50),R(4,9),R(8,16))}}}
 if(scene==='cut'&&ct<1){const k=ct,bx=P.x+((bs[0]?bs[0].x:P.x)-P.x)*k,by=P.y+((bs[0]?bs[0].y:P.y)-P.y)*k-Math.sin(k*Math.PI)*30;g.fillStyle='#fff';g.fillRect(bx-6,by-6,12,12);g.fillStyle='#2a5bff';g.beginPath();g.arc(bx,by,4,0,7);g.fill()}
 if(castT>0&&castP){g.strokeStyle='#fff';g.lineWidth=1;g.beginPath();g.moveTo(P.x,P.y-8);g.lineTo(castP.x,castP.y);g.stroke();g.beginPath();g.ellipse(castP.x,castP.y,6+Math.sin(now*8)*2,3,0,0,7);g.stroke()}
 for(const o of sp){const u=1-o.t/.6;g.fillStyle='rgba(255,224,51,'+(o.t/.6)+')';g.beginPath();g.arc(o.x,o.y,10+22*u,0,7);g.fill();for(let i=0;i<10;i++){const a=i/10*6.283+o.x;g.fillRect(o.x+Math.cos(a)*(14+22*u)-2,o.y+Math.sin(a)*(14+22*u)-2,4,4)}}
 for(const q of pr)g.outline(()=>{g.fillStyle='#ffe033';g.fillRect(q.x-8,q.y-4,16,10);g.fillRect(q.x-6,q.y-6,12,14);g.fillStyle='#fff6a0';g.fillRect(q.x-4,q.y-4,4,2);g.fillStyle='#d9a800';g.fillRect(q.x-4,q.y+6,8,2);g.fillStyle='#5fae3a';g.fillRect(q.x,q.y-10,4,4)});
 if(att>0){g.strokeStyle='rgba(255,255,255,'+(att/.3)+')';g.lineWidth=3;g.beginPath();g.arc(P.x,P.y-6,34,Math.atan2(face[1],face[0])-.9,Math.atan2(face[1],face[0])+.9);g.stroke()}
 if(inv<=0||Math.floor(inv*10)%2){g.save();g.translate(Math.round(P.x/2)*2,Math.round(P.y/2)*2);g.scale(2,2);g.outline(()=>sprite(g,-8,-12,walk&&Math.floor(now*7)%2?1:0,face[0]<0));g.restore()}
 g.restore();
 const sx=P.x-cam.x,sy=P.y-cam.y,gr=g.createRadialGradient(sx,sy,40,sx,sy,arena?300:190);gr.addColorStop(0,'rgba(12,18,18,0)');gr.addColorStop(1,'rgba(12,18,18,.96)');g.fillStyle=gr;g.fillRect(0,0,VW,VH);   // fog
 for(let i=0;i<maxHp;i++)heart(8+i*18,8,i<hp);
 let hx=8;const T8=(s,z=8)=>{s=PIXLANG.t(s);g.font=z+'px "Press Start 2P"';g.fillStyle='#000';if(z===8)g.fillText(s,hx+1,37);g.fillStyle='#fff';g.fillText(s,hx,z===8?36:38);hx+=z===8?s.length*8+10:20};
 T8((lives===Infinity?'LIVES ∞':'LIVES '+lives));T8('VINES '+vk);T8('SKILL '+(skillCd>0?Math.ceil(skillCd)+'s':'Q'));
 bs.forEach((b,i)=>bossBar(b,i,'DEMORGON','#a83a4a'));
 $('bt').style.display=nearNpc()&&scene==='play'?'':'none';$('bf').style.display=rod?'':'none';$('bl').style.display=lemon?'':'none';
 if(toastT>0)msgBox(toastS)}
/* ---------- music ---------- */
function muteIt(){SET.mute=SET.mute?0:1;tune();save()}function tune(){PIXMUSIC.set(SET.music,SET.mute);for(const b of document.querySelectorAll('.mu'))b.textContent=SET.mute?'🔇':'🔊'}
$('mu').onclick=()=>{muteIt();$('mu').blur()};addEventListener('keydown',e=>{if(!e.repeat&&e.key.toLowerCase()==='m'&&e.target.tagName!=='INPUT')muteIt()});tune();
/* ---------- inventory bar ---------- */
const invBar=PIXBAR($('bar'),6,()=>{const L=[];if(rod)L.push({i:'🎣',t:'Fishing rod (E)',use:fish});if(lemon)L.push({i:'🍋',t:'Fishlemon (R)',n:lcd>0?Math.ceil(lcd)+'s':'',use:shoot});if(jar)L.push({i:'🔥',t:'Jar of blue fire: it burns the Demorgon when its head falls off.'});return L},()=>scene!=='play',t=>say(t,3));
addEventListener('keydown',e=>{if(!e.repeat&&e.key>='1'&&e.key<='6')invBar.tap(+e.key-1)},true);
addEventListener('blur',()=>{for(const k in keys)keys[k]=0});

const song=()=>{if(scene==='menu')return['void_emperor',.6];if(scene==='dead')return[''];if(scene==='end')return['everyone_goes_home',.9];if(scene==='paused')return['snowfall_save_point',.7];if(scene==='fish')return['the_lake_that_hums',.9];if(bossDead)return['last_light',.8];if(scene==='cut')return['boss_battle',.4];return bs.length?['boss_battle']:['void_emperor',.6]};
let last=0;function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;update(dt);draw();g.end();PIXMUSIC.play(...song());$('mu').classList.toggle('hid',!['play','paused','ask'].includes(scene));invBar.draw(['play','paused','ask','fish'].includes(scene));requestAnimationFrame(loop)}requestAnimationFrame(loop);

GAME.get3=()=>scene==='dead'&&lives<=0?{data:'',status:'Chapter 3: game over',look:JSON.stringify({SKIN:SK,OWN,SET})}:['play','paused','ask'].includes(scene)&&hp>0?{data:saveCode(),status:'Chapter 3: '+(bossDead?'boss beaten':arena?'boss fight':'Under World')+(lives===Infinity?'':', '+lives+' lives')+', '+DIFF[diff].n.toLowerCase(),look:JSON.stringify({SKIN:SK,OWN,SET})}:null;
PIXSAVE.start({id:'ch23',menu:()=>GAME.on===2&&GAME.menu2(),get:()=>GAME.on===3?GAME.get3():GAME.get2(),load:c=>GAME.load3(c)||GAME.load2(c),look:GAME.look});
/*HOOK3*/})();
