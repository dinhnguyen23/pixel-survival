/* ===== THE WAITING ROOM: A TAVERN =====
   js/players.js shows it while friends come in. Wooden walls and floor, paintings, lanterns, barrels, tables, a bar with a
   bartender who turns around, and a rack with the items of the game. A big door in the north.
   Tap the floor to walk there (or W A S D and the arrows). Tap an item on the rack: a short text about it. Walk to the bar: the bartender gives a mug of beer.
   When the game starts, the door opens and everybody walks in, one after the other, and shows a move on the way.
   PIXHALL.make({say}) gives {canvas, set(people), mine(), go(done), stop()}.
   people: [{n: name, lk: look, me: true for this player, x, y, b: has a beer}]. mine(): where this player is, to send to the others */
const PIXHALL=(()=>{'use strict';
const W=320,H=208,CX=W/2,DOOR=40,FLOOR=58; // size, the middle, the bottom of the door, where the floor begins
const R=(a,b)=>a+Math.random()*(b-a);
/* the items on the rack: what a tap says about them */
const ITEMS=[['axe','Axe: chop trees for wood in Chapter 1.'],['pick','Pickaxe: break rocks for stone and gems.'],['sword','Iron Sword: your hits do more damage.'],['spear','Spear of Justice: a strong weapon for skills in Chapters 4 and 5.'],['rod','Fishing Rod: face the water and catch fish.'],['boots','Swift Boots: you run faster.'],['potion','Health Potion: heals you fully.']];
const RACK={x:204,y:14,w:110,h:30},BAR={x:12,y:62,w:100,h:16},TENDER={x:58,y:58};
function make({say=()=>{}}={}){const cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.className='phall';cv.setAttribute('role','img');cv.setAttribute('aria-label','The waiting room: a tavern');
 const g=PIXL(cv,1);let men=[],open=0,going=null,t=0,last=0,live=true,sparks=[],served=0;const keys={};
 const spot=i=>{const side=i%2?1:-1,k=i>>1,row=k%4,col=Math.floor(k/4)%5;return{x:CX+side*(30+col*20)+(row%2?6*side:0),y:104+row*24+Math.floor(k/20)*5}};
 const me=()=>men.find(m=>m.me);
 function set(list){const old=new Map(men.map(m=>[m.n,m]));men=list.slice(0,99).map((p,i)=>{const s=spot(i),o=old.get(p.n),m=o||{x:s.x,y:s.y+14,ph:R(0,6),mv:R(0,9)};
   Object.assign(m,{n:p.n,lk:p.lk,me:!!p.me});
   if(m.me){if(!m.own){m.hx=s.x;m.hy=s.y}}else{const has=Number.isFinite(p.x)&&Number.isFinite(p.y);m.hx=has?Math.max(8,Math.min(W-8,p.x)):s.x;m.hy=has?Math.max(FLOOR+20,Math.min(H-4,p.y)):s.y;m.b=!!p.b}
   return m})}
 const mine=()=>{const m=me();return m?{x:Math.round(m.hx),y:Math.round(m.hy),b:m.b?1:0}:null};
 /* ---------- the tavern ---------- */
 const F=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 function planks(y0,y1,a,b,line){for(let y=y0;y<y1;y+=8){const r=Math.round(y/8);F(r%2?a:b,0,y,W,Math.min(8,y1-y));F(line,0,y+7,W,1);for(let x=(r%3)*37;x<W;x+=61)F(line,x,y,1,8)}}
 function painting(x,y,w,h,k){F('#000',x-1,y-1,w+2,h+2);F('#c9a23a',x,y,w,h);F('#1d2a3e',x+2,y+2,w-4,h-4);
  if(k===0){F('#2f6fb0',x+2,y+2,w-4,(h-4)/2);F('#f2d24a',x+w-8,y+4,3,3);F('#2ea043',x+2,y+h/2,w-4,h/2-2);F('#1f6b3a',x+5,y+h/2-3,4,3)} // a hill and the sun
  else{F('#5c3a22',x+2,y+2,w-4,h-4);F('#f2c396',x+w/2-3,y+5,6,6);F('#4a3018',x+w/2-3,y+4,6,2);F('#a8323e',x+w/2-4,y+11,8,h-13)}} // somebody important
 function lantern(x,y,k){F('#3b2414',x+1,y-3,3,3);F('#2a2d36',x,y,5,7);const f=Math.sin(t*9+k)*.5+.5;F(f>.4?'#f2d24a':'#ff8a1a',x+1,y+2,3,3);g.globalAlpha=.07;g.fillStyle='#ffb04a';g.beginPath();g.arc(x+2,y+4,16+f*3,0,7);g.fill();g.globalAlpha=1}
 function barrel(x,y){F('#000',x-1,y-1,14,18);F('#7a4d26',x,y,12,16);F('#a8703f',x+3,y,5,16);F('#3b2414',x,y+3,12,2);F('#3b2414',x,y+11,12,2)}
 function table(x,y){F('#000',x-1,y-1,26,12);F('#7a4d26',x,y,24,10);F('#a8703f',x,y,24,3);F('#5c3a22',x+10,y+10,4,6);F('#e8c04a',x+4,y-3,4,4);F('#f2f2ff',x+4,y-3,4,1); // a mug on it
  for(const s of[-9,27]){F('#5c3a22',x+s,y+6,6,4);F('#3b2414',x+s+1,y+10,1,4);F('#3b2414',x+s+4,y+10,1,4)}}
 function plant(x,y){F('#000',x-1,y+7,12,9);F('#a8703f',x,y+8,10,7);F('#7a4d26',x,y+8,10,2);F('#1f6b3a',x-2,y-2,14,10);F('#2ea043',x,y-6,10,10);F('#58c070',x+3,y-9,4,6)}
 const ICON={axe(x,y){F('#7a4d26',x+3,y,2,12);F('#9aa0a6',x,y+1,5,4);F('#e8e8f0',x,y+1,1,4)},pick(x,y){F('#7a4d26',x+3,y+2,2,10);F('#9aa0a6',x,y,8,2);F('#9aa0a6',x,y+2,1,1);F('#9aa0a6',x+7,y+2,1,1)},
  sword(x,y){F('#e8e8f0',x+3,y,2,8);F('#c9a23a',x+1,y+8,6,1);F('#5c3a22',x+3,y+9,2,3)},spear(x,y){F('#7a4d26',x+3,y+3,2,9);F('#58e0a0',x+2,y,4,3);F('#58e0a0',x+3,y-1,2,1)},
  rod(x,y){F('#a8703f',x+1,y+2,1,10);F('#a8703f',x+2,y,1,3);F('#fff',x+3,y,1,8);F('#e63946',x+3,y+8,2,2)},boots(x,y){F('#5c3a22',x+1,y+4,3,6);F('#5c3a22',x+1,y+9,5,3);F('#f2d24a',x+1,y+4,3,1)},
  potion(x,y){F('#cfe',x+2,y+2,4,1);F('#e63946',x+1,y+3,6,7);F('#ffb0b0',x+2,y+4,1,2);F('#7a4d26',x+3,y,2,2)}};
 const itemAt=i=>({x:RACK.x+6+i*15,y:RACK.y+8});
 function rack(){F('#000',RACK.x-1,RACK.y-1,RACK.w+2,RACK.h+2);F('#3b2414',RACK.x,RACK.y,RACK.w,RACK.h);F('#5c3a22',RACK.x+2,RACK.y+2,RACK.w-4,RACK.h-4);F('#3b2414',RACK.x+2,RACK.y+6,RACK.w-4,1);
  ITEMS.forEach(([k],i)=>{const p=itemAt(i);F('#2a180c',p.x+3,p.y-3,2,2);g.outline(()=>ICON[k](p.x,p.y))})}
 /* the bartender turns around and around: front, side, back, side. Serving a beer: looks at you */
 function tender(){const x=TENDER.x,y=TENDER.y,f=served>0?0:Math.floor(t*2.5)%4;g.outline(()=>{
  F('#f2f2ff',x-5,y-8,10,10); // the apron
  F(f===2?'#4a3018':'#f2c396',x-4,y-17,8,8);F('#4a3018',x-4,y-18,8,2); // the head; from the back only hair
  if(f===0){F('#000',x-3,y-14,1,1);F('#000',x+2,y-14,1,1);F('#4a3018',x-3,y-11,6,1)} // eyes and a big moustache
  else if(f!==2){const s=f===1?-1:1;F('#000',x+s*2,y-14,1,1);F('#4a3018',x+s*2-1,y-11,3,1)}
  F('#6a2fa8',x-6,y-9,2,8);F('#6a2fa8',x+4,y-9,2,8);if(served>0){F('#e8c04a',x+5,y-6,4,4);F('#fff',x+5,y-7,4,1)}})}
 function bar(){ // bottles on the shelf behind, the bartender, the counter in front
  F('#3b2414',BAR.x,14,BAR.w,30);F('#5c3a22',BAR.x+2,16,BAR.w-4,26);F('#2a180c',BAR.x+2,28,BAR.w-4,2);
  for(let i=0;i<12;i++){const k=['#2ea043','#a8323e','#2f6fb0','#e8c04a','#6a2fa8'][i%5],y=i%2?18:31;F(k,BAR.x+5+i*8,y,4,8);F('#cfe',BAR.x+6+i*8,y-2,2,2)}
  tender();
  F('#000',BAR.x-1,BAR.y-1,BAR.w+2,BAR.h+2);F('#7a4d26',BAR.x,BAR.y,BAR.w,BAR.h);F('#a8703f',BAR.x,BAR.y,BAR.w,3);for(let x=BAR.x+10;x<BAR.x+BAR.w;x+=20)F('#5c3a22',x,BAR.y+4,2,BAR.h-4);
  for(const bx of[BAR.x+18,BAR.x+70]){F('#e8c04a',bx,BAR.y-4,5,5);F('#fff',bx,BAR.y-5,5,2)}}
 function hall(){F('#06070b',0,0,W,H);planks(0,FLOOR,'#3e2616','#462b19','#25160c');F('#2a180c',0,0,W,4);F('#5c3a22',0,4,W,1);F('#2a180c',0,FLOOR-2,W,2);planks(FLOOR,H,'#7a4d26','#6e4523','#4a2c18');
  for(const x of[0,W-6])F('#3b2414',x,0,6,FLOOR); // beams
  // the door in the north
  const x=CX-22,y=6,w=44,h=DOOR-y;F('#2a180c',x-5,y-4,w+10,h+4);F('#c9a23a',x-3,y-2,w+6,2);F('#0b0f1c',x,y,w,h);const o=Math.min(1,open)*20;
  if(open>0){g.globalAlpha=Math.min(1,open);F('#f2e6a0',x+2,y+2,w-4,h-2);F('#fffbe0',CX-5,y+4,10,h-4);g.globalAlpha=1}
  for(const s of[-1,1]){const px=s<0?x+2-o:CX+o,ww=w/2-2;g.save();g.beginPath();g.rect(x+2,y+2,w-4,h-2);g.clip();F('#6b4226',px,y+2,ww,h-2);for(let i=1;i<4;i++)F('#4a2c18',px+i*ww/4,y+2,1,h-2);F('#2a2d36',px,y+8,ww,2);F('#2a2d36',px,y+h-8,ww,2);F('#e8c04a',s<0?px+ww-4:px+2,y+h/2,2,3);g.restore()}
  painting(115,10,14,20,0);painting(189,12,12,18,1);
  bar();rack();
  // the rug to the door
  F('#c9a23a',CX-13,DOOR,26,H-DOOR);F('#7a1c26',CX-11,DOOR,22,H-DOOR);F('#a8323e',CX-8,DOOR,16,H-DOOR);for(let y=DOOR+8;y<H;y+=16)F('#c9a23a',CX-2,y,4,4);
  table(24,150);table(W-50,150);table(36,184);table(W-62,186);barrel(W-18,64);barrel(W-18,84);barrel(W-32,72);plant(4,96);plant(4,124);
  for(const[lx,ly,k]of[[20,48,0],[100,48,1],[120,40,2],[193,40,3],[232,50,4],[292,50,5]])lantern(lx,ly,k)}
 /* ---------- the players ---------- */
 const MOVES=['hit','jump','turn','dash','spark'];
 function man(m){const bob=m.walk&&Math.floor(m.ph*2)%2?1:0;let x=Math.round(m.x),y=Math.round(m.y),flip=m.fl;const mv=m.move,lk=m.lk||PIXUI.look().SKIN;
  if(mv){const k=mv.t;if(mv.k==='jump')y-=Math.round(Math.sin(Math.min(1,k/.5)*Math.PI)*10);if(mv.k==='turn')flip=Math.floor(k*10)%2===1;if(mv.k==='dash'){g.globalAlpha=.3;for(let i=1;i<4;i++){g.save();g.translate(x-8,y-16+i*5);PIXHERO.draw(g,lk,0);g.restore()}g.globalAlpha=1}}
  g.outline(()=>{g.save();g.translate(x-8+(flip?16:0),y-16);if(flip)g.scale(-1,1);PIXHERO.draw(g,lk,bob);g.restore();if(m.b){const bx=flip?x-11:x+6;F('#e8c04a',bx,y-9,5,5);F('#fff',bx,y-10,5,2);F('#c9a23a',bx+5,y-8,1,3)}}); // the beer
  if(mv&&mv.k==='hit'&&mv.t<.3){g.strokeStyle='#fff';g.globalAlpha=1-mv.t/.3;g.lineWidth=2;g.beginPath();g.arc(x,y-8,13,-Math.PI/2-1.2,-Math.PI/2+1.2);g.stroke();g.globalAlpha=1}
  g.font='8px VT323';g.textAlign='center';const w=Math.min(64,g.measureText(m.n).width+4);F('rgba(0,0,0,.55)',x-w/2,y-27,w,9);g.fillStyle=m.me?'#f2d24a':'#e8f0ff';g.fillText(m.n,x,y-20);g.textAlign='left'}
 const clampX=x=>Math.max(10,Math.min(W-10,x)),clampY=y=>Math.max(BAR.y+BAR.h+14,Math.min(H-4,y));
 function step(dt){t+=dt;if(served>0)served-=dt;const my=me();
  if(my&&!going){const dx=(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0),dy=(keys.arrowdown||keys.s?1:0)-(keys.arrowup||keys.w?1:0);if(dx||dy){my.own=true;my.hx=clampX(my.x+dx*12);my.hy=clampY(my.y+dy*12);my.goal=null}}
  for(const m of men){m.ph+=dt*4;if(m.move){m.move.t+=dt;if(m.move.t>.6)m.move=null}
   if(!going){const dx=m.hx-m.x,dy=m.hy-m.y,d=Math.hypot(dx,dy);m.walk=d>1;if(d>1){const v=Math.min(d,(m.me?60:40)*dt);m.x+=dx/d*v;m.y+=dy/d*v;if(Math.abs(dx)>1)m.fl=dx<0}else{if(!m.own&&!m.me)m.fl=m.hx>CX;if(m.me&&m.goal){const f=m.goal;m.goal=null;f()}}
    m.mv-=dt;if(m.mv<0){m.mv=R(4,10);if(!m.walk&&Math.random()<.35)m.move={k:MOVES[Math.floor(R(0,MOVES.length))],t:0}}continue}
   // the door is open: to the rug, then north through the door, with a move on the way
   if(m.gone||going.t<m.at)continue;m.walk=true;const tx=m.y>DOOR+30?CX+(m.x<CX?-6:6):CX,ty=m.y>DOOR+30?m.y-30:DOOR-10,dx=tx-m.x,dy=ty-m.y,d=Math.hypot(dx,dy)||1,v=70*dt;
   m.x+=dx/d*Math.min(d,v);m.y+=Math.abs(dx)>4?dy/d*Math.min(d,v)*.4:-v;m.fl=dx<-1;m.mv-=dt;if(m.mv<0){m.mv=.7;m.move={k:MOVES[Math.floor(R(0,MOVES.length))],t:0};if(m.move.k==='spark')for(let i=0;i<10;i++)sparks.push({x:m.x,y:m.y-10,vx:R(-40,40),vy:R(-60,-10),t:.7})}
   if(m.y<DOOR-2)m.gone=1}
  sparks=sparks.filter(s=>{s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=80*dt;return(s.t-=dt)>0});
  if(going){open=Math.min(1,open+dt*1.4);going.t+=dt;if(!going.done&&(men.every(m=>m.gone)||going.t>going.max)){going.done=1;setTimeout(going.f,300)}}}
 /* a tap: an item on the rack, the bar, or the floor */
 cv.addEventListener('pointerdown',e=>{e.stopPropagation();const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height,my=me();if(!my||going)return;
  const i=ITEMS.findIndex((_,i)=>{const p=itemAt(i);return x>=p.x-3&&x<=p.x+10&&y>=p.y-5&&y<=p.y+14});
  if(i>=0){say(ITEMS[i][1]);my.own=true;my.hx=clampX(itemAt(i).x+4);my.hy=clampY(0);my.goal=null;return}
  if(x>=BAR.x-4&&x<=BAR.x+BAR.w+4&&y<=BAR.y+BAR.h+8){my.own=true;my.hx=TENDER.x+10;my.hy=clampY(0);my.goal=()=>{if(!my.b){my.b=true;served=2;say('The bartender gives you a mug of beer. Cheers!')}else say('You have a beer already. Cheers!')};return}
  my.own=true;my.hx=clampX(x);my.hy=clampY(y);my.goal=null});
 const down=e=>{if(!live||!cv.isConnected||e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(k)){keys[k]=1;e.preventDefault()}},up=e=>{keys[e.key.toLowerCase()]=0};
 addEventListener('keydown',down);addEventListener('keyup',up);
 function frame(n){if(!live)return;if(!cv.isConnected&&last){stop();return}const dt=Math.min(.05,(n-last)/1000||0);last=n;step(dt);
  g.setTransform(1,0,0,1,0,0);hall();for(const m of [...men].sort((a,b)=>a.y-b.y))if(!m.gone)man(m);for(const s of sparks)F(s.t>.35?'#f2d24a':'#fff',s.x,s.y,2,2);
  if(going&&going.t>going.max-.6){g.globalAlpha=Math.min(1,(going.t-going.max+.6)/.6);F('#000',0,0,W,H);g.globalAlpha=1}g.end();requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
 function stop(){live=false;removeEventListener('keydown',down);removeEventListener('keyup',up)}
 /* the game starts: everybody walks in. done() when they are through the door */
 function go(done){if(going)return;const n=men.length;men.forEach((m,i)=>{m.at=.7+Math.min(i,30)*.18;m.mv=R(.1,.5)});going={t:0,f:done,max:Math.min(7,2.6+Math.min(n,30)*.18)}}
 return{canvas:cv,set,mine,go,stop}}
return{make}})();
