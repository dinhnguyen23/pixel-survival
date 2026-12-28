const GAME={on:2};                                                         // which chapter is running
/* ==================== CHAPTER 2 (and the menu) ==================== */
(()=>{'use strict';
const ROOT=document.getElementById('g2');                                   // this chapter only looks inside its own box
const addEventListener=(t,f,o)=>window.addEventListener(t,e=>{if(GAME.on===2||t==='resize')f(e)},o);
const requestAnimationFrame=f=>window.requestAnimationFrame(t=>GAME.on===2?f(t):requestAnimationFrame(f));
const $=i=>ROOT.querySelector('#'+i),C=$('c'),g=PIXL(C,2),T=32,VW=480,VH=320;
/* ---------- saved skin / settings (same save as chapter 1) ---------- */
const SK={shirt:'#2f6fb0',backpack:'#255a92',pants:'#5c3a22',hair:'#4a3018',skin:'#f2c396',wing:'#ffffff',flame:0,bat:0,wings:0,horns:0},
 OWN={flame:0,bat:0,wings:0,horns:0},SET={light:1,zoom:1,music:.6,mute:0,bind:{up:'w',left:'a',right:'d',down:'s'}};
try{const d=JSON.parse(localStorage.getItem('di_save')||'null');if(d){Object.assign(SK,d.SKIN);Object.assign(OWN,d.OWN);Object.assign(SET,d.SET)}}catch(e){}
GAME.share={SK,OWN,SET};
const save=()=>{try{localStorage.setItem('di_save',JSON.stringify({SKIN:SK,OWN,SET}))}catch(e){}};
function fit(){const q=2*(window.devicePixelRatio||1),s0=Math.min(innerWidth/VW,innerHeight/VH)*SET.zoom,s1=Math.floor(s0*q)/q,s=s1<s0*.93?s0:s1;$('w').style.transform='scale('+s+')';C.style.filter='brightness('+SET.light+')'}
addEventListener('resize',fit);fit();
/* ---------- game state ---------- */
const DIFF={easy:{n:'EASY',c:'#9aa0a6',l:Infinity,d:'Infinite lives, keep gear.'},normal:{n:'NORMAL',c:'#2ea043',l:5,d:'5 lives, lose gear when you die.'},
 hardcore:{n:'HARDCORE',c:'#d63a2f',l:1,d:'1 life. Die and the world is deleted.'},tester:{n:'TESTER',c:'#e8c04a',l:Infinity,d:"Can't die. Every gear."}};
let scene='menu',diff='easy',lives=1,hp=5,maxHp=5,dmg=1,spd=90,gems=0,inv=0,skillCd=0,att=0,face=[1,0],now=0,toastS='',toastT=0,
 keys={},P={x:0,y:0},L=null,fx=[],ents=[],bs=[],pr=[],hd=[],seek={done:0,gone:0},seekPrev=5,B=null,done1=false,done2=false,done3=false,city=null,rb=null,sk2=null;
const hub=(()=>{const t=new Uint8Array(150);return{id:0,w:15,h:10,t,hub:1,por:[{x:2,y:3,to:1},{x:6,y:3,to:2},{x:10,y:3,to:3}]}})();
const say=(s,t=3)=>{toastS=PIXLANG.t(s);toastT=t};
/* ---------- save code ---------- */
function encode(a){const b=a.map(n=>Math.max(0,Math.floor(n)).toString(36).toUpperCase()).join('.');let h=7;for(const c of b)h=(h*31+c.charCodeAt(0))%1679616;return 'PS2-'+b+'-'+h.toString(36).toUpperCase()}
function decode(code){const p=String(code||'').trim().toUpperCase().split('-');if(p.length!==3||p[0]!=='PS2')return null;let h=7;for(const c of p[1])h=(h*31+c.charCodeAt(0))%1679616;
 if(h.toString(36).toUpperCase()!==p[2])return null;const a=p[1].split('.').map(x=>parseInt(x,36));if(a.length===9)a.push(0);return a.length===10&&!a.some(isNaN)&&Object.keys(DIFF)[a[1]]?a:null}
const saveCode=()=>encode([1,Object.keys(DIFF).indexOf(diff),lives===Infinity?0:lives,dmg*2,B&&B.n===4?seekPrev:maxHp,spd>90?1:0,gems,done2?1:0,done3?1:0,(seek.done?1:0)|(seek.gone?2:0)|(done1?4:0)]);
function openCode(){if(scene!=='play')return;scene='paused';$('codep').classList.remove('hid');$('co').value=saveCode()}
$('bc').onpointerdown=e=>{e.stopPropagation();openCode()};
$('cx').onclick=()=>{$('codep').classList.add('hid');scene='play'};
$('cc').onclick=()=>{const i=$('co');i.select();const ok=()=>say('Code copied!',2),old=()=>{i.select();let k=false;try{k=document.execCommand('copy')}catch(e){}k?ok():say('Your browser blocked it. Hold the code and copy it yourself.',5)};try{navigator.clipboard.writeText(i.value).then(ok,old)}catch(e){old()}};
/* ---------- menus ---------- */
const show=id=>{for(const k of['menu','sub','dif','story','over','end'])$(k).classList.toggle('hid',k!==id)};
const PAL=['#e63946','#f4a261','#f2d24a','#2ea043','#2f6fb0','#6a2fa8','#e87fb0','#ffffff','#9aa0a6','#222222','#5c3a22','#4a3018','#ffe0c2','#f2c396','#d9a066','#a8703f','#6b4226','#3b2412'];
const CODES={BIGUPDATE:'flame',CLUBWORKSHADE:'bat',WINGS:'wings',VENORI:'horns'};
ROOT.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>b.dataset.m==='play'?(show('dif')):b.dataset.m==='three'?GAME.three():sub(b.dataset.m));
$('sbk').onclick=()=>{rb=null;show('menu')};
function sub(k){show('sub');const b=$('sb');$('st').textContent={set:'SETTING',how:'HOW TO PLAY',cred:'CREDITS',skin:'SKIN',code:'CONTINUE'}[k];
 if(k==='code'){b.innerHTML='<p>Paste your save code to continue your progress.</p><input id=li size=30 placeholder="PS2-... or PS3-..." style="font:inherit;padding:5px"><br><button id=lg style="margin-top:6px">LOAD</button><p id=lm></p>';
  $('lg').onclick=()=>{const c=$('li').value;if(GAME.load3(c))return;const a=decode(c);if(!a){$('lm').textContent='Wrong or damaged code.';return}begin(a)};return}
 if(k==='how')b.innerHTML='<p><b style="color:#f2d24a">Chapter 2:</b> Find a way out and fight.</p><p><b style="color:#f2d24a">Chapter 3:</b> Kill the Demorgon and try to find a way to the Overworld.</p><p>Move: W A S D / arrows / the thumb stick<br>Hit: SPACE or the HIT button<br>Dash: Q or SKILL<br>Fish: E (needs the rod) &nbsp; Shoot lemon: R<br>Talk: T or the 💬 button (near a guy)<br>Save code: C or the 💾 button<br>Items: tap the inventory bar, or 1 to 6<br>Music on / off: M</p>';
 else if(k==='cred'){b.innerHTML=[['Storyline','Đình Nguyên'],['Purple Bosses','Hoàng Anh, Tuấn Ngọc'],['Ending','Hoàng Anh, Đình Nguyên'],['Fishlemon','Tuấn Ngọc'],['Entity','Đình Nguyên, Hoàng Anh']].map(r=>'<div style="display:flex;justify-content:space-between"><span>'+r[0].toUpperCase()+':</span><span>'+r[1]+'</span></div>').join('')+
  '<canvas id=po width=76 height=76 style="width:152px;height:152px;margin:8px auto 0;display:block;image-rendering:pixelated"></canvas>';
  const q=PIXL($('po'));q.imageSmoothingEnabled=false;q.fillStyle='#160c0c';q.fillRect(0,0,76,76);q.strokeStyle='#e63946';q.lineWidth=2;q.strokeRect(1,1,74,74);
  q.fillStyle='#f2d24a';q.font='bold 8px monospace';q.textAlign='center';q.fillText('PIXEL',38,12);q.fillText('SURVIVAL',38,22);
  q.save();q.translate(24,26);q.scale(1.5,1.5);q.outline(()=>sprite(q,0,0,0,0),'#e63946');q.restore();q.fillStyle='#fff';q.fillText('NEEDS',38,62);q.fillText('YOU',38,71)}
 else if(k==='set'){b.innerHTML='LIGHT <input type=range id=sl min=.5 max=1.5 step=.05><br>ZOOM IN <input type=range id=sz min=.8 max=1.6 step=.05><br>MUSIC <input type=range id=sm min=0 max=1 step=.05><br><span class=mstat style=color:#9fd0ff></span><br>MOVING KEYS (tap, then press a key)<br>'+
  [['up','Forward'],['left','Left'],['right','Right'],['down','Back']].map(r=>r[1]+' <button data-k="'+r[0]+'" style="padding:2px 8px">'+SET.bind[r[0]].toUpperCase()+'</button>').join(' ');
  $('sm').value=SET.music;$('sm').oninput=e=>{SET.music=+e.target.value;SET.mute=0;tune();save()};$('sl').value=SET.light;$('sz').value=SET.zoom;$('sl').oninput=e=>{SET.light=+e.target.value;fit();save()};$('sz').oninput=e=>{SET.zoom=+e.target.value;fit();save()};
  b.querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>{x.textContent='...';rb=x})}
 else skin('')}
addEventListener('keydown',e=>{if(rb){e.preventDefault();e.stopImmediatePropagation();const nk=e.key.toLowerCase();if([' ','q','m','enter','escape','tab'].includes(nk)||/^[1-9]$/.test(nk)||Object.keys(SET.bind).some(d=>d!==rb.dataset.k&&SET.bind[d]===nk)){rb.textContent='IN USE';return}SET.bind[rb.dataset.k]=nk;rb.textContent=e.key.toUpperCase();rb=null;save()}},true);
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
function pick(k){diff=k;lives=DIFF[k].l;show('story')}
function begin(a){show('');scene='play';hp=maxHp=5;dmg=1;spd=90;gems=0;if(diff==='tester')gear({sword:1,armor:1,boots:1});
 if(a){diff=Object.keys(DIFF)[a[1]];lives=a[2]===0?Infinity:Math.max(1,a[2]);dmg=a[3]/2;maxHp=a[4];spd=a[5]?112:90;gems=a[6];done2=!!a[7];done3=!!a[8];seek.done=a[9]&1;seek.gone=(a[9]>>1)&1;done1=!!(a[9]&4)||done2||done3;hp=maxHp}
 goto(0);say(a?'Progress loaded. Welcome back!':'You got teleported into a green dimension. There are 3 holes in the ground.',5)}
$('go').onclick=()=>begin(null);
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
/* ---------- levels ---------- */
const R=(a,b)=>a+Math.random()*(b-a),RI=(a,b)=>Math.floor(R(a,b+1));
const tile=(l,x,y)=>x<0||y<0||x>=l.w||y>=l.h?1:l.t[y*l.w+x];
const blocked=(l,x,y)=>[[-7,-7],[7,-7],[-7,7],[7,7]].some(o=>tile(l,Math.floor((x+o[0])/T),Math.floor((y+o[1])/T))===1);
function arena(w,h){return{w,h,t:new Uint8Array(w*h),arena:1}}
function mkCity(){const l={w:50,h:50,t:new Uint8Array(2500),city:1,houses:[],por:[]};
 for(let i=0;i<50;i++)l.t[i]=l.t[2450+i]=l.t[i*50]=l.t[i*50+49]=1;
 for(let n=0;n<600&&l.houses.length<30;n++){const x=RI(2,43),y=RI(2,43),w=5,h=4;let ok=true;
  for(const o of l.houses)if(x<o.x+w+2&&x+w+2>o.x&&y<o.y+h+2&&y+h+2>o.y)ok=false;
  if(x+w>22&&x<29&&y+h>20&&y<30)ok=false;if(!ok)continue;
  for(let a=0;a<w;a++)for(let b=0;b<h;b++)l.t[(y+b)*50+x+a]=1;l.t[(y+h-1)*50+x+2]=4;l.houses.push({x,y,door:[x+2,y+h-1],chest:0,done:0})}
 l.houses.sort(()=>Math.random()-.5).slice(0,RI(12,20)).forEach(h=>h.chest=1);       // 1 or no chest per house, max 20
 l.por=[{x:24,y:22,to:0,big:1}];return l}
function spawnZ(l){for(let i=0;i<20;i++){let x,y;do{x=R(2,48)*T;y=R(2,48)*T}while(blocked(l,x,y)||Math.hypot(x-25*T,y-25*T)<200);ents.push({k:'z',x,y,hp:3,mh:3,cd:0})}}
function goto(n){fx=[];ents=[];bs=[];pr=[];hd=[];B=null;inv=1;
 if(n===0){L=hub;P.x=7.5*T;P.y=7*T;hub.por=hub.por.filter(p=>p.to!==4);
  if(done2&&!seek.done&&!seek.gone){hub.por.push({x:Math.floor(P.x/T)+2,y:6,w:1,h:2,to:4});say('The door has opened! A dark hole appears near you.',5)}}
 else if(n===1){L=city||(city=mkCity());P.x=25*T;P.y=27*T;if(!L.z){L.z=1;spawnZ(L)}else ents=L.zs||[];L.zs=ents;say('A destroyed town. Zombie apocalypse! Find the big hole.',4)}
 else if(n===2){L=arena(10,10);P.x=5*T;P.y=9*T;if(done2){L.por=[{x:4,y:3,to:0}];say('An empty dimension. Nothing is left. Go back through the hole.')}
  else{bs=[{k:'sk',x:5*T,y:4*T,hp:25,mh:25,v:1,r:60}];B={n:2,t:1.5,i:0}}}
 else if(n===4){L=arena(15,10);P.x=2*T;P.y=5*T;seekPrev=maxHp;maxHp=10;hp=10;bs=[{k:'seek',x:11*T,y:5*T,hp:100,mh:100,v:1,r:62}];B={n:4,t:2,q:[]};say('Seek stands still. Watch out for the black hands!',4)}
 else{L=arena(15,10);P.x=2*T;P.y=5*T;if(done3){L.por=[{x:7,y:3,to:0}];say('Nothing is left. Go back through the hole.')}
  else{bs=[{k:'fl',x:11*T,y:5*T,hp:seek.done?60:80,mh:seek.done?60:80,v:0,r:34}];B={n:3,t:2,i:0,ph:1,vt:0}}}
 L.id=n;scene='play'}
function gear(o){if(o.sword)dmg=Math.max(dmg,2);if(o.armor){maxHp=7;hp=maxHp}if(o.boots)spd=112}
/* ---------- attacks (telegraph, then damage) ---------- */
const add=(o)=>fx.push(Object.assign({a:now,b:now+.9,c:now+1.3,d:1,hit:0,col:'#e63946'},o));
const AT={
 bones(){for(let i=0;i<10;i++){const x=RI(0,L.w-3)*T,y=RI(0,L.h-3)*T;add({x,y,w:3*T,h:3*T,a:now+i*.45,b:now+i*.45+.7,c:now+i*.45+1,col:'#e8e8d0'})}},
 blue(){const x=RI(0,L.w-2)*T;add({x,y:0,w:2*T,h:L.h*T,b:now+1,c:now+1.6,col:'#3a8bff'})},
 purple(){for(let i=0;i<3;i++){const y=RI(0,L.h-1)*T;add({x:0,y,w:L.w*T,h:T,d:2,a:now+i*1.2,b:now+i*1.2+.8,c:now+i*1.2+2.8,col:'#a64bff'})}},   // 1 block wide, across the map, lasts 2s, x3
 ring(){const s=bs.find(b=>b.k==='sk');if(!s)return;for(let i=0;i<10;i++){const a=i/10*Math.PI*2;pr.push({x:s.x,y:s.y,vx:Math.cos(a)*120,vy:Math.sin(a)*120})}},   // normal hit: 10 bones in a circle
 charge(){const s=bs.find(b=>b.k==='sk');if(!s)return;const dx=P.x-s.x,dy=P.y-s.y;                                                   // normal hit 2: lunges at you, 2 hearts
  if(Math.abs(dx)>Math.abs(dy))add({x:dx>0?s.x:0,y:P.y-T/2,w:dx>0?L.w*T-s.x:s.x,h:T,d:2,b:now+.9,c:now+1.3,col:'#ff4d6d'});
  else add({x:P.x-T/2,y:dy>0?s.y:0,w:T,h:dy>0?L.h*T-s.y:s.y,d:2,b:now+.9,c:now+1.3,col:'#ff4d6d'})},
 bomb(n=5){for(let i=0;i<n;i++)add({x:RI(0,L.w-3)*T,y:RI(0,L.h-3)*T,w:3*T,h:3*T,d:2,b:now+1.2,c:now+1.6,col:'#ff8a1a'})},
 safe(){const W=L.w*T,H=L.h*T,sx=RI(0,L.w-2)*T,sy=RI(0,L.h-2)*T,o={d:2,b:now+1.4,c:now+2,col:'#ff8a1a'};   // only a 2x2 spot is safe
  add({...o,x:0,y:0,w:W,h:sy});add({...o,x:0,y:sy+2*T,w:W,h:H-sy-2*T});add({...o,x:0,y:sy,w:sx,h:2*T});add({...o,x:sx+2*T,y:sy,w:W-sx-2*T,h:2*T})},
 lasers(n=10){for(let i=0;i<n;i++){if(Math.random()<.5)add({x:0,y:RI(0,L.h-1)*T,w:L.w*T,h:T,b:now+.9,c:now+1.4,col:'#ff2a2a'});else add({x:RI(0,L.w-1)*T,y:0,w:T,h:L.h*T,b:now+.9,c:now+1.4,col:'#ff2a2a'})}},
 juice(){const cx=RI(3,L.w-3)*T,cy=RI(2,L.h-2)*T,ring=(w,h,d)=>[cx-w/2,cy-h/2,w,h,d];
  add({r:[ring(2.8*T,1.6*T,3),ring(4.4*T,2.8*T,2),ring(6*T,4*T,1)],b:now+1.2,c:now+1.9,col:'#f2e04a'})},
 lava(){const s=RI(0,2),w=L.w*T/3;for(let i=0;i<3;i++)if(i!==s)add({x:i*w,y:0,w,h:L.h*T,d:3,b:now+1.4,c:now+2.6,col:'#ff5a1a'})},
 fish(n=5){for(let i=0;i<n;i++)ents.push({k:'f',x:R(1,L.w-1)*T,y:i%2?(L.h-1)*T:T/2,hp:3,mh:3,cd:0})}};
function hurt(n){if(inv>0||diff==='tester')return;hp-=n;inv=1;if(hp<=0)die()}
function die(){const inSeek=B&&B.n===4;if(inSeek){dmg=1;maxHp=5;spd=90;gems=0}lives--;if(lives<=0){scene='dead';show('over');return}
 if(diff==='normal'){dmg=1;maxHp=5;spd=90;say('You died and lost your gear! Lives left: '+lives,4)}else say('You died.');
 hp=maxHp;goto(0)}
function overlap(f,x,y){const r=7;
 if(f.r){for(const q of f.r)if(x+r>q[0]&&x-r<q[0]+q[2]&&y+r>q[1]&&y-r<q[1]+q[3])return q[4];return 0}
 return x+r>f.x&&x-r<f.x+f.w&&y+r>f.y&&y-r<f.y+f.h?f.d:0}
/* ---------- ending: the Demogorgon covers the screen, then the screen collapses ---------- */
let walk=false,demoT=0,demoDone=0,shards=null;
function startDemo(){$('tb').style.display=$('js').style.display='none';scene='demo';demoT=0;demoDone=0;shards=null;fx=[];ents=[];hd=[];pr=[];bs=[];B=null}
function drawDemo(c,t){const k=Math.min(1,t/4),e=k*k*(3-2*k),H=40+264*e,sh=t>4?(t-4)*1.4:0;
 c.save();const gr=c.createRadialGradient(240,160,20,240,160,300);gr.addColorStop(0,'#1d3a40');gr.addColorStop(1,'#05090c');c.fillStyle=gr;c.fillRect(0,0,VW,VH);
 c.translate(240+(t>4?R(-sh,sh):0),160+(t>4?R(-sh,sh):0));c.scale(H/100,H/100);
 c.fillStyle='#3a2f2c';c.beginPath();c.moveTo(-6,5);c.lineTo(-16,50);c.lineTo(-8,50);c.lineTo(0,12);c.lineTo(8,50);c.lineTo(16,50);c.lineTo(6,5);c.fill();
 c.fillStyle='#5b4a45';c.fillRect(-9,-24,18,32);c.strokeStyle='#3a2a28';c.lineWidth=1;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-8,-18+i*6);c.lineTo(8,-18+i*6);c.stroke()}
 c.strokeStyle='#5b4a45';c.lineWidth=5;c.lineCap='round';const ax=t>4?66:30,ay=t>4?-6:22;
 c.beginPath();c.moveTo(-8,-20);c.lineTo(-ax,ay);c.moveTo(8,-20);c.lineTo(ax,ay);c.stroke();
 c.save();c.translate(0,-36);for(let i=0;i<5;i++){c.save();c.rotate(i/5*Math.PI*2+.3);c.fillStyle='#a85a5a';c.beginPath();c.moveTo(0,0);c.lineTo(-9,-20);c.lineTo(0,-26);c.lineTo(9,-20);c.fill();c.fillStyle='#6e2f33';c.beginPath();c.moveTo(0,-4);c.lineTo(-4,-18);c.lineTo(4,-18);c.fill();c.restore()}
 c.fillStyle='#0a0405';c.beginPath();c.arc(0,0,7,0,7);c.fill();c.fillStyle='#e8d0c0';for(let i=0;i<10;i++){const a=i/10*6.283;c.fillRect(Math.cos(a)*6-.7,Math.sin(a)*6-.7,1.6,1.6)}c.restore();
 c.restore();
 if(t>4)for(const x of[38,VW-38]){c.fillStyle='#14100f';c.beginPath();c.arc(x,142,32,0,7);c.fill();for(let i=-2;i<=2;i++)c.fillRect(x+(x<240?16:-28),142+i*13-5,12,10)}}
function drawDemoScene(){
 if(demoT<6.5){drawDemo(g,demoT);return}
 if(!shards){const sn=document.createElement('canvas');sn.width=VW;sn.height=VH;const sq=PIXL(sn,2);drawDemo(sq,6.5);sq.end();
  shards=[];for(let i=0;i<10;i++)for(let j=0;j<6;j++)shards.push({sn,sx:i*48,sy:j*VH/6,w:48,h:VH/6,vx:R(-60,60),vy:R(-90,20),vr:R(-3,3),d:R(0,.8)})}
 g.fillStyle='#000';g.fillRect(0,0,VW,VH);const tau=demoT-6.5;
 for(const q of shards){const u=Math.max(0,tau-q.d),x=q.sx+q.vx*u,y=q.sy+q.vy*u+260*u*u;g.save();g.translate(x+q.w/2,y+q.h/2);g.rotate(q.vr*u);g.drawImage(q.sn,q.sx,q.sy,q.w,q.h,-q.w/2,-q.h/2,q.w,q.h);g.restore()}}
/* ---------- Seek ---------- */
function askSeek(){scene='ask';$('seekq').classList.remove('hid');$('sqn').textContent=gems>=5?'':'You need 5 gems to fight Seek (you have '+gems+').';$('sy').disabled=gems<5}
$('sy').onclick=()=>{$('seekq').classList.add('hid');goto(4)};
$('sn').onclick=()=>{$('seekq').classList.add('hid');seek.gone=1;goto(0);say('You are back in the green dimension. The tunnel is gone.',4)};
function spawnHand(){const W=L.w*T,H=L.h*T,side=RI(0,3);let x,y;                       // a big black hand comes out of the map wall at random
 if(side===0){x=0;y=R(40,H-40)}else if(side===1){x=W;y=R(40,H-40)}else if(side===2){x=R(40,W-40);y=0}else{x=R(40,W-40);y=H}
 const dx=P.x-x,dy=P.y-y,m=Math.hypot(dx,dy)||1;hd.push({sx:x,sy:y,x,y,vx:dx/m*250,vy:dy/m*250,t:.8,ax:P.x,ay:P.y})}
/* ---------- boss controllers ---------- */
function boss(dt){B.t-=dt;
 if(B.n===4){while(B.q.length&&now>=B.q[0]){spawnHand();B.q.shift()}if(B.t<=0){for(let i=0;i<3;i++)B.q.push(now+i*.55);B.t=3.6}return}
 if(B.n===2){const s=bs[0];if(!s)return;B.age=(B.age||0)+dt;                      // the longer you take, the worse it gets
  if(B.age>90&&!B.y){B.y=1;say('Bombs! Only a 2x2 spot is safe.',3)}
  if(B.age>180&&!B.z){B.z=1;say('Skeleton: "Too much time!"',4)}
  if(B.t<=0){if(B.age>195){AT.lasers(100);B.t=2.4}else if(B.age>180){AT.lasers(10);AT.bomb(5);B.t=3}else if(B.age>90){AT.safe();B.t=3.6}
   else{AT[['ring','charge','purple','bones','blue'][RI(0,4)]]();B.t=3}}return}
 const fl=bs.find(b=>b.k==='fl'),sk=bs.find(b=>b.k==='sk');
 if(B.ph===1){                                              // solo: juice > fish x3 ... > lava > open window
  if(fl)fl.v=B.vt>0;B.vt-=dt;if(B.t>0)return;
  if(B.wf){if(ents.some(e=>e.k==='f')&&B.t>-14)return;B.wf=0;B.t=1;return}
  const seq=['juice','fish','juice','fish','juice','fish','lava','open'],s=seq[B.i%seq.length];
  if(s==='fish'){AT.fish(5);B.wf=1;B.t=0}
  else if(s==='open'){B.vt=7;B.t=7.5;say('The fishlemon surfaces - hit it!')}
  else{AT[s]();B.t=s==='lava'?3.4:2.6}
  B.i++;return}
 if(fl)fl.v=1;if(sk&&sk.x<9*T)sk.x+=40*dt;                       // combo: skeleton walked in, every attack at once
 if(B.t<=0){const k=['bones','blue','purple','juice','lava','fish','ring','charge'][RI(0,7)];AT[k](k==='fish'?3:undefined);B.t=2.2}}
function home(ms){fx=[];ents=[];pr=[];hd=[];B=null;inv=99;const go=()=>scene==='play'?goto(0):setTimeout(go,200);setTimeout(go,ms)}
function killBoss(b){if(b.k==='seek'){bs.splice(bs.indexOf(b),1);seek.done=1;maxHp=seekPrev;hp=maxHp;gems+=5;say('Seek is defeated! Buff: the fishlemon now has 60 health.',6);home(1300);return}
 bs.splice(bs.indexOf(b),1);gems+=5;
 if(B.n===2){done2=true;say('The purple skeleton falls. You are teleported back.',4);home(900)}
 else if(B.ph===1){B.ph=2;B.t=2;fx=[];ents=[];bs=[{k:'sk',x:-T,y:5*T,hp:40,mh:40,v:1,r:60},{k:'fl',x:11*T,y:5*T,hp:40,mh:40,v:1,r:34}];say('The purple skeleton walks in! All the attacks come at once. Both have 40 health.',5)}
 else if(!bs.length){done3=true;startDemo()}}
/* ---------- player actions ---------- */
const DASH=5;let nums=[];const pop=(x,y,d)=>nums.push({x:x+R(-10,10),y,d,t:.9});      // the dash does 5 to every enemy, once per dash
function hitAt(x,y,r,d,sw,seen){let n=0;
 for(const e of ents.slice()){const dx=e.x-x,dy=e.y-y,m=Math.hypot(dx,dy);
  if(m<r&&!(seen&&seen.has(e))){if(seen)seen.add(e);e.hp-=d;e.h=.2;n++;e.x+=dx/(m||1)*14;e.y+=dy/(m||1)*14;
   if(e.hp<=0){ents.splice(ents.indexOf(e),1);if(Math.random()<.3)gems++}}}
 for(const b of bs.slice())if((b.v||seen)&&!(seen&&seen.has(b))&&Math.hypot(b.x-x,b.y-y)<r+(b.r||16)){if(seen){seen.add(b);d=DASH;b.h=.4}pop(b.x,b.y-10,d);b.hp-=d;b.h=.2;n++;if(b.hp<=0)killBoss(b)}return n}
function attack(){if(att>0||scene!=='play')return;att=.3;hitAt(P.x,P.y-6,48,dmg,1)}
function skill(){if(skillCd>0||scene!=='play')return;skillCd=diff==='tester'?1:30;const seen=new Set(),b0=bs;inv=Math.max(inv,.8);hitAt(P.x,P.y,20,5,0,seen);
 for(let i=0;i<24;i++){const nx=P.x+face[0]*4,ny=P.y+face[1]*4;if(blocked(L,nx,ny))break;P.x=nx;P.y=ny;hitAt(P.x,P.y,20,5,0,seen);if(scene!=='play'||bs!==b0)return}say([...seen].some(q=>q.mh>=20)?'Dash hit the boss! '+DASH+' damage':'Dash!',1.5)}
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=1;if(k===' '){e.preventDefault();attack()}if(k==='q')skill()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);
$('bs').onpointerdown=e=>{e.stopPropagation();attack()};$('bq').onpointerdown=e=>{e.stopPropagation();skill()};
/* thumb stick: drag the knob to move */
const js=$('js'),jk=$('jk');let joy=null,jid=null;
function jmove(e){const r=js.getBoundingClientRect(),R=r.width/2;let x=(e.clientX-r.left-R)/R,y=(e.clientY-r.top-R)/R;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}
 joy=m>.18?{x,y}:null;jk.style.transform='translate('+x*R*.6+'px,'+y*R*.6+'px)'}
js.onpointerdown=e=>{e.preventDefault();jid=e.pointerId;js.setPointerCapture(jid);jmove(e)};
js.onpointermove=e=>{if(e.pointerId===jid)jmove(e)};
const jend=e=>{if(e.pointerId===jid){jid=null;joy=null;jk.style.transform=''}};js.onpointerup=jend;js.onpointercancel=jend;
/* ---------- update ---------- */
function update(dt){now+=dt;toastT-=dt;inv-=dt;att-=dt;skillCd-=dt;if(scene==='demo'){demoT+=dt;if(demoT>10.8&&!demoDone){demoDone=1;scene='end';show('end');$('on3').focus()}return}
 if(scene!=='play')return;
 const b=SET.bind;let dx=(keys.arrowright||keys[b.right]?1:0)-(keys.arrowleft||keys[b.left]?1:0),dy=(keys.arrowdown||keys[b.down]?1:0)-(keys.arrowup||keys[b.up]?1:0);
 if(joy){dx=joy.x;dy=joy.y}
 const m=Math.hypot(dx,dy);walk=m>0;if(m){dx/=m;dy/=m;face=[dx,dy];const nx=P.x+dx*spd*dt,ny=P.y+dy*spd*dt;if(!blocked(L,nx,P.y))P.x=nx;if(!blocked(L,P.x,ny))P.y=ny}
 const tx=Math.floor(P.x/T),ty=Math.floor(P.y/T);
 for(const p of L.por||[]){const sw=p.w||(p.big?3:2),sh=p.h||sw;if(P.x>p.x*T&&P.x<(p.x+sw)*T&&P.y>p.y*T&&P.y<(p.y+sh)*T){const to=p.to,from=L.id;
   if(to===4){askSeek();return}
   if((to===2&&!done1)||(to===3&&!done2)){say('Locked! Finish the hole before it first.',2.5);P.y=(p.y+sh)*T+14;return}
   if(from===1&&to===0)done1=true;
   goto(to);if(to===0){P.x=(hub.por[from-1].x+1)*T;P.y=(hub.por[from-1].y+3)*T}return}}
 if(L.city&&tile(L,tx,ty)===4){const h=L.houses.find(o=>o.door[0]===tx&&o.door[1]===ty);          // walk in the door: apartment with 1 or no chest
  if(h&&!h.done){h.done=1;if(!h.chest)say('An empty apartment.');else{const r=RI(0,5);
   if(r===0){gear({sword:1});say('Chest: Iron Sword!')}else if(r===1){gear({armor:1});say('Chest: Leather Armor!')}else if(r===2){gear({boots:1});say('Chest: Swift Boots!')}
   else if(r===3){const n=RI(1,5);gems+=n;say('Chest: '+n+' gems!')}else say('The chest is empty.')}}}
 for(const e of ents){const d=Math.hypot(P.x-e.x,P.y-e.y);e.cd-=dt;
  if(d<(e.k==='z'?170:999)&&d>1){const s=(e.k==='z'?42:58)*dt,nx=e.x+(P.x-e.x)/d*s,ny=e.y+(P.y-e.y)/d*s;if(e.k==='f'||!blocked(L,nx,e.y))e.x=nx;if(e.k==='f'||!blocked(L,e.x,ny))e.y=ny}
  if(d<22&&e.cd<=0){hurt(1);e.cd=1}}
 for(const bb of bs){bb.h-=dt;if(Math.hypot(P.x-bb.x,P.y-bb.y)<(bb.r||26)&&inv<=0)hurt(1)}
 if(B)boss(dt);
 for(const h of hd.slice()){h.t-=dt;if(h.t>0)continue;h.x+=h.vx*dt;h.y+=h.vy*dt;
  if(Math.hypot(P.x-h.x,P.y-h.y)<30){hurt(2);hd.splice(hd.indexOf(h),1)}else if(h.x<-80||h.y<-80||h.x>L.w*T+80||h.y>L.h*T+80)hd.splice(hd.indexOf(h),1)}
 for(const q of pr.slice()){q.x+=q.vx*dt;q.y+=q.vy*dt;if(Math.hypot(P.x-q.x,P.y-q.y)<16&&inv<=0){hurt(1);pr.splice(pr.indexOf(q),1)}else if(q.x<-20||q.y<-20||q.x>L.w*T+20||q.y>L.h*T+20)pr.splice(pr.indexOf(q),1)}
 fx=fx.filter(f=>{if(now>=f.b&&now<f.c&&!f.hit){const d=overlap(f,P.x,P.y);if(d){hurt(d);f.hit=1}}return now<f.c})}
/* ---------- HUD in pixels: hearts, boss bar, message box ---------- */
function heart(x,y,on){const F=(k,a,b,w,h)=>{g.fillStyle=k;g.fillRect(x+a*2,y+b*2,w*2,h*2)};g.outline(()=>{const k=on?'#e63946':'#4a1524';F(k,1,0,2,1);F(k,4,0,2,1);F(k,0,1,7,2);F(k,1,3,5,1);F(k,2,4,3,1);F(k,3,5,1,1);if(on){F('#ffb0b0',1,1,1,1);F('#a01f30',5,2,1,1);F('#a01f30',4,3,1,1);F('#a01f30',3,4,1,1)}})}
function bossBar(b,i,name,k){const y=6+i*16;g.fillStyle='#0b0610';g.fillRect(234,y,240,14);g.fillStyle='#3a2030';g.fillRect(236,y+2,236,10);g.fillStyle=k;g.fillRect(236,y+2,Math.ceil(118*Math.max(0,b.hp)/b.mh)*2,10);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(236,y+2,Math.ceil(118*Math.max(0,b.hp)/b.mh)*2,2);g.font='8px "Press Start 2P"';g.fillStyle='#000';g.fillText(name,242,y+12);g.fillStyle='#fff';g.fillText(name,241,y+11)}
function msgBox(s){const L=[''];for(const w of s.split(' ')){if((L[L.length-1]+' '+w).length>(PIXLANG.lang==='vi'?62:52))L.push(w);else L[L.length-1]+=(L[L.length-1]?' ':'')+w}const lh=PIXLANG.lang==='vi'?14:12,h=8+L.length*lh;g.fillStyle='#f2d24a';g.fillRect(20,46,440,h);g.fillStyle='#120b18';g.fillRect(22,48,436,h-4);g.fillStyle='#fff';g.font='8px "Press Start 2P"';L.forEach((l,i)=>g.fillText(l,30,60+i*lh))}
/* ---------- pixel art ---------- */
const TK={hub:['grass',['#1f6b3a','#185830','#2f8a4c','#e8d04a']],city:['road',['#555a60','#43474d','#6a7078']],2:['stone',['#2a1a44','#1c1030','#3a2660']],4:['road',['#0c0c14','#050508','#1a1420']],3:['stone',['#1b4a6b','#143a56','#256086']],house:['brick',['#8a5a3a','#5e3a24','#a87350']],edge:['brick',['#26262c','#141418','#383842']]},
 tl=(k,x,y)=>g.tile(PIXL.tile(k[0],(x*7+y*13)%23,k[1]),x*T,y*T);
const px2=(k,l)=>{g.fillStyle=k;for(const r of l)g.fillRect(r[0],r[1],r[2],r[3])};      // rectangles in big pixels (after g.scale(2,2))
function zombie(e){const w=Math.sin(now*6+e.x*.05)>0?1:0,H=e.h>0,k=c=>H?'#fff':c;g.save();g.translate(Math.round(e.x),Math.round(e.y));g.scale(2,2);
 px2(k('#2c3f7a'),[[-5,8-w,4,7+w],[1,8,4,7-w]]);px2(k('#1a1a22'),[[-6,14,5,2],[1,14-w,5,2]]);
 px2(k('#3d6a3d'),[[-7,-4,14,12]]);px2(k('#2f5230'),[[-7,5,14,3],[4,-4,3,12]]);px2(k('#7ad87a'),[[-3,1,3,3],[1,-2,2,2]]);
 px2(k('#7ad87a'),[[5,-3+w,8,4],[-11,-2-w,5,4]]);px2(k('#4fa850'),[[5,0+w,8,1],[-11,1-w,5,1]]);
 px2(k('#7ad87a'),[[-6,-16,13,12],[-5,-17,11,14]]);px2(k('#4fa850'),[[4,-15,3,11],[-6,-6,13,2]]);px2(k('#25402a'),[[-6,-18,11,3],[-7,-16,3,4]]);
 px2('#0b0610',[[-3,-12,3,3],[2,-12,3,3],[-2,-7,6,1]]);px2('#ff4d4d',[[-2,-11,1,1],[3,-11,1,1]]);px2(k('#f0f0dc'),[[-1,-7,1,1],[2,-7,1,1]]);g.restore()}
function skeleton(){const w=Math.round(Math.sin(now*2)*1),V='#b05cff',D='#7a35c4',L='#d6a5ff';g.scale(2,2);
 px2(D,[[-3,-8,6,42]]);px2(V,[[-3,-8,4,42]]);
 for(let i=0;i<4;i++){const y=-3+i*8,q=22-i*3;px2(V,[[-q,y,q*2,4]]);px2(L,[[-q+1,y,q*2-4,1]]);px2(D,[[-q,y+3,q*2,1],[q-2,y,2,4]]);px2('#1a0c2c',[[-1,y+1,1,2]])}
 px2(V,[[-12,30,24,6],[-10,36,6,3],[4,36,6,3]]);px2(D,[[-12,34,24,2]]);
 for(const s of[-1,1]){const x=s<0?-30:25;px2(V,[[x,-2+w*s,5,16],[x+(s<0?-3:3),13+w*s,5,14]]);px2(D,[[x+3,-2+w*s,2,16]]);px2(L,[[x+(s<0?-5:1),26+w*s,3,5],[x+(s<0?-1:5),26+w*s,3,6]])}
 px2(V,[[-22,-42,44,28],[-20,-45,40,34],[-14,-14,28,7]]);px2(D,[[16,-42,6,28],[-20,-16,40,3]]);px2(L,[[-18,-43,22,3],[-20,-40,3,10]]);
 px2('#12061c',[[-15,-34,11,11],[4,-34,11,11],[-2,-21,4,5]]);const b=Math.sin(now*4)>-.8;if(b)px2('#ff5ad0',[[-11,-30,4,4],[8,-30,4,4]]);if(b)px2('#fff',[[-11,-30,2,2],[8,-30,2,2]]);
 px2('#12061c',[[-12,-12,24,1]]);for(let i=0;i<6;i++)px2('#f0e6ff',[[-12+i*4,-14,3,5]]);px2('#12061c',[[6,-45,1,4],[7,-41,1,4],[5,-38,1,3]])}
function fishlemon(){const w=Math.round(Math.sin(now*7)*2);g.scale(2,2);
 px2('#2b6fa8',[[12,-8+w,4,5],[14,-11+w,6,6],[12,4+w,4,5],[14,6+w,6,6],[-4,-9,10,4]]);px2('#4aa3e8',[[-12,-6,24,13],[-8,-8,18,17],[10,-4,4,9]]);px2('#8fd0ff',[[-6,-7,14,2],[-2,-3,2,2],[4,-3,2,2],[1,1,2,2],[7,1,2,2]]);px2('#2b6fa8',[[-6,7,14,2],[2,9,5,3]]);
 px2('#ffe033',[[-22,-6,15,13],[-20,-8,11,17],[-24,-2,3,5]]);px2('#fff6a0',[[-19,-7,6,2],[-20,-4,2,4]]);px2('#d9a800',[[-19,7,9,2],[-10,-4,2,9]]);px2('#5fae3a',[[-14,-11,3,3],[-11,-12,4,2]]);
 px2('#0b0610',[[-19,-3,3,4],[-13,-3,3,4],[-18,4,7,1]]);px2('#fff',[[-19,-3,1,1],[-13,-3,1,1]])}
function minifish(e){const w=Math.sin(now*12+e.x)>0?1:0,f=P.x>e.x,k=e.h>0?'#fff':'#4aa3e8';g.save();g.translate(Math.round(e.x),Math.round(e.y));g.scale(f?-2:2,2);px2(k,[[-5,-3,9,6],[-4,-4,6,8],[-6,-1,1,3]]);px2(e.h>0?'#fff':'#2b6fa8',[[4,-2+w,2,4],[6,-4+w,2,3],[6,1+w,2,3],[-2,-5,3,1]]);px2('#9fe0ff',[[-3,-3,4,1]]);px2('#0b0610',[[-4,-1,1,2]]);g.restore()}
/* ---------- render ---------- */
const cam={x:0,y:0};
function draw(){g.fillStyle='#000';g.fillRect(0,0,VW,VH);if(scene==='demo'){drawDemoScene();return}if(!L||scene==='menu'){return}
 cam.x=L.w*T<=VW?(L.w*T-VW)/2:Math.max(0,Math.min(L.w*T-VW,P.x-VW/2));cam.y=L.h*T<=VH?(L.h*T-VH)/2:Math.max(0,Math.min(L.h*T-VH,P.y-VH/2));
 g.save();cam.x=Math.round(cam.x/2)*2;cam.y=Math.round(cam.y/2)*2;g.translate(-cam.x,-cam.y);
 const gx=Math.max(0,Math.floor(cam.x/T)),gy=Math.max(0,Math.floor(cam.y/T));
 const kd=L.hub?TK.hub:L.city?TK.city:TK[L.id]||TK[3];
 for(let y=gy;y<Math.min(L.h,gy+12);y++)for(let x=gx;x<Math.min(L.w,gx+17);x++){const t=tile(L,x,y);
  if(t===1)tl(L.city&&x>0&&x<49&&y>0&&y<49?TK.house:TK.edge,x,y);
  else tl(kd,x,y);
  if(t===4){g.fillStyle='#0b0610';g.fillRect(x*T+4,y*T,T-8,T);g.fillStyle='#6b4226';g.fillRect(x*T+6,y*T+2,T-12,T-2);g.fillStyle='#4a2c18';for(let i=0;i<3;i++)g.fillRect(x*T+6,y*T+8+i*8,T-12,2);g.fillStyle='#f2d24a';g.fillRect(x*T+20,y*T+16,4,4)}}
 for(const h of L.houses||[]){const X=h.x*T,Y=h.y*T;g.fillStyle='#7a2a22';g.fillRect(X-4,Y-8,5*T+8,36);for(let r=0;r<4;r++){g.fillStyle='#551a15';g.fillRect(X-4,Y-2+r*8,5*T+8,2);g.fillStyle='#a84436';for(let i=0;i<10;i++)g.fillRect(X+i*16+(r%2?8:0),Y-8+r*8,8,2)}
  for(const q of[14,118]){g.fillStyle='#0b0610';g.fillRect(X+q,Y+48,28,24);g.fillStyle=(h.x+q)%3?'#1c2a3a':'#4a3a20';g.fillRect(X+q+2,Y+50,24,20);g.fillStyle='#8fb4c8';g.fillRect(X+q+4,Y+52,4,8);g.fillStyle='#0b0610';g.fillRect(X+q+12,Y+50,2,20)}}
 for(const h of L.houses||[]){if(h.chest&&!h.done){g.outline(()=>{const X=h.door[0]*T+8,Y=h.door[1]*T-10+Math.round(Math.sin(now*3))*2;g.fillStyle='#8a5a24';g.fillRect(X,Y,16,12);g.fillStyle='#e8c04a';g.fillRect(X,Y+4,16,2);g.fillRect(X+6,Y+4,4,4)})}}
 for(const p of L.por||[]){const sw=(p.w||(p.big?3:2))*T,sh=(p.h||(p.big?3:2))*T;const lk=(p.to===2&&!done1)||(p.to===3&&!done2);g.fillStyle=lk?'#2b2b2b':'#000';g.fillRect(p.x*T,p.y*T,sw,sh);g.strokeStyle=lk?'#888':p.to===4?'#e63946':'#7f7';g.lineWidth=2;g.strokeRect(p.x*T+2,p.y*T+2,sw-4,sh-4);
  if(!lk)for(let i=0;i<14;i++){const a=now*1.4+i*.9,q=((i*.37+now*.25)%1);g.fillStyle=i%2?(p.to===4?'#e63946':'#7f7'):'#2c5a44';g.fillRect(p.x*T+sw/2+Math.cos(a)*(1-q)*sw*.42-1,p.y*T+sh/2+Math.sin(a)*(1-q)*sh*.42-1,q<.5?4:2,q<.5?4:2)}
  if(lk){g.font='22px monospace';g.fillStyle='#ddd';g.fillText('🔒',p.x*T+sw/2-8,p.y*T+sh/2+8)}}
 for(const f of fx){const warn=now<f.b,al=warn?.3:.75;g.fillStyle=f.col;g.globalAlpha=al;
  if(f.r){for(let i=f.r.length-1;i>=0;i--){const q=f.r[i];g.globalAlpha=al*(.5+.2*(2-i));g.fillRect(q[0],q[1],q[2],q[3])}}else g.fillRect(f.x,f.y,f.w,f.h);g.globalAlpha=1}
 for(const e of ents){e.h-=.016;g.outline(()=>e.k==='z'?zombie(e):minifish(e));const by=e.k==='z'?48:22;g.fillStyle='#0b0610';g.fillRect(e.x-12,e.y-by,24,6);g.fillStyle='#e63946';g.fillRect(e.x-10,e.y-by+2,20*Math.max(0,e.hp)/e.mh,2)}
 if(att>0){g.strokeStyle='rgba(255,255,255,'+(att/.3)+')';g.lineWidth=3;g.beginPath();g.arc(P.x,P.y-6,34,Math.atan2(face[1],face[0])-.9,Math.atan2(face[1],face[0])+.9);g.stroke()}
 for(const h of hd)g.outline(()=>{if(h.t>0){g.strokeStyle='rgba(230,57,70,.5)';g.lineWidth=3;g.setLineDash([8,8]);g.beginPath();g.moveTo(h.sx,h.sy);g.lineTo(h.ax,h.ay);g.stroke();g.setLineDash([])}
  else{g.strokeStyle='#050505';g.lineWidth=16;g.beginPath();g.moveTo(h.sx,h.sy);g.lineTo(h.x,h.y);g.stroke();g.fillStyle='#050505';g.beginPath();g.arc(h.x,h.y,24,0,7);g.fill();
   const a=Math.atan2(h.vy,h.vx);for(let i=-2;i<=2;i++){g.fillRect(h.x+Math.cos(a+i*.45)*22-5,h.y+Math.sin(a+i*.45)*22-5,12,12)}}},'#8f1424');
 for(const q of pr)g.outline(()=>{const v=Math.floor(now*10+q.x*.05)%2;g.fillStyle='#f0f0dc';for(const s of[-1,1])v?(g.fillRect(q.x-3,q.y+s*8-3,6,6),g.fillRect(q.x-7+(s>0?0:4),q.y+s*9-3,10,4)):(g.fillRect(q.x+s*8-3,q.y-3,6,6),g.fillRect(q.x+s*9-3,q.y-6+(s>0?0:2),4,10));v?g.fillRect(q.x-2,q.y-8,4,16):g.fillRect(q.x-8,q.y-2,16,4)});
 for(const b of bs)g.outline(()=>{g.save();g.globalAlpha=b.k==='fl'&&!b.v?.35:1;if(b.h>0)g.globalAlpha=.5;g.translate(b.x,b.y);
  if(b.k==='seek'){g.scale(3.4,3.4);g.shadowColor='#700';g.shadowBlur=10;g.fillStyle='#070707';g.beginPath();g.arc(-3,-19,8,0,7);g.fill();g.fillRect(-9,-13,16,18);g.fillRect(-13,5,8,3);g.fillRect(-14,-10,4,20);g.fillRect(8,-8,4,20);g.fillRect(-8,5,5,16);g.fillRect(2,5,5,16);
   g.shadowBlur=0;g.fillStyle='#fff';g.beginPath();g.arc(-4,-19,4.5,0,7);g.fill();g.fillStyle='#7a0000';g.beginPath();g.arc(-4,-19,2.5,0,7);g.fill();g.fillStyle='#000';g.fillRect(-5,-20,2,2)}
  else if(b.k==='sk')skeleton();
  else fishlemon();
  g.restore()},b.k==='seek'?'#b01626':'#0b0610');
 nums=nums.filter(n=>(n.t-=1/60)>0);g.textAlign='center';g.font=16+'px "Press Start 2P"';for(const n of nums){n.y-=.6;g.fillStyle='#0b0610';for(const[a,b]of[[2,0],[-2,0],[0,2],[0,-2]])g.fillText('-'+n.d,n.x+a,n.y+b);g.fillStyle=n.d>=DASH?'#ffd54a':'#fff';g.fillText('-'+n.d,n.x,n.y)}g.textAlign='left';
 if(inv<=0||inv>9||Math.floor(inv*10)%2){g.save();g.translate(Math.round(P.x/2)*2,Math.round(P.y/2)*2);g.scale(2,2);g.outline(()=>sprite(g,-8,-12,walk&&Math.floor(now*7)%2?1:0,face[0]<0));g.restore()}
 g.restore();
 for(let i=0;i<maxHp;i++)heart(8+i*18,8,i<hp);
 g.fillStyle='#fff';g.font='10px monospace';g.fillText((lives===Infinity?'LIVES ∞':'LIVES '+lives)+'  GEMS '+gems+'  SKILL '+(skillCd>0?Math.ceil(skillCd)+'s':'Q'),8,34);
 bs.forEach((b,i)=>bossBar(b,i,b.k==='fl'?'FISHLEMON':b.k==='seek'?'SEEK':'PURPLE SKELETON',b.k==='fl'?'#c9a200':b.k==='seek'?'#c0202e':'#8a3fd6'));
 if(toastT>0)msgBox(toastS)}
/* ---------- music ---------- */
function muteIt(){SET.mute=SET.mute?0:1;tune();save()}function tune(){PIXMUSIC.set(SET.music,SET.mute);for(const b of document.querySelectorAll('.mu'))b.textContent=SET.mute?'🔇':'🔊'}
$('mu').onclick=()=>{muteIt();$('mu').blur()};addEventListener('keydown',e=>{if(!e.repeat&&e.key.toLowerCase()==='m'&&e.target.tagName!=='INPUT')muteIt()});tune();
/* ---------- inventory bar ---------- */
const invBar=PIXBAR($('bar'),5,()=>{const L=[],put=(ok,i,t,n)=>{if(ok)L.push({i,t,n})};put(gems>0,'💎','Gems. You need 5 to fight Seek.',gems);put(dmg>=2,'🗡️','Iron Sword: 2 damage.');put(maxHp===7||(maxHp===10&&seekPrev===7),'🛡️','Leather Armor: 7 hearts.');put(spd>90,'👢','Swift Boots: you run faster.');return L},()=>scene!=='play',t=>say(t,2.5));
addEventListener('keydown',e=>{if(!e.repeat&&e.key>='1'&&e.key<='6')invBar.tap(+e.key-1)},true);
addEventListener('blur',()=>{for(const k in keys)keys[k]=0});

$('on3').onclick=()=>GAME.three(diff,lives);
const song=()=>{if(scene==='menu')return['last_light',.8];if(scene==='dead')return[''];if(scene==='demo'||scene==='end')return demoT>6.5&&scene==='demo'?['']:['void_emperor'];if(!L)return['last_light',.8];if(scene==='paused')return['snowfall_save_point',.7];
 if(L.id===1)return['haunted_waltz',.9];if(B&&B.n===2)return['clockwork_fiend'];if(B&&B.n===4)return['neon_chase'];if(B&&B.n===3)return[B.ph===1?'storm_rider':'final_stand'];return['crumb_town',.8]};
let last=0;function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;update(dt);draw();g.end();PIXMUSIC.play(...song());$('mu').classList.toggle('hid',!['play','paused','ask'].includes(scene));invBar.draw(['play','paused','ask'].includes(scene));requestAnimationFrame(loop)}requestAnimationFrame(loop);

GAME.get2=()=>scene==='dead'&&lives<=0?{data:'',status:'Chapter 2: game over',look:JSON.stringify({SKIN:SK,OWN,SET})}:['play','paused','ask'].includes(scene)&&hp>0?{data:saveCode(),status:'Chapter 2: '+gems+(gems===1?' gem':' gems')+(lives===Infinity?'':', '+lives+' lives')+', '+DIFF[diff].n.toLowerCase(),look:JSON.stringify({SKIN:SK,OWN,SET})}:null;
GAME.load2=c=>{const a=decode(c);if(!a)return false;begin(a);return true};GAME.menu2=()=>scene==='menu'&&!$('menu').classList.contains('hid');GAME.look=d=>{Object.assign(SK,d.SKIN);Object.assign(OWN,d.OWN);Object.assign(SET,d.SET);fit();tune();save()};
/*HOOK2*/})();
