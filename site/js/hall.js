/* ===== THE WAITING ROOM: A HALL OF A CASTLE =====
   js/players.js shows it while friends come in. Stone walls, a red carpet to a big door in the north, bookshelves, tables, chairs and torches.
   Everybody stands beside the carpet. When the game starts, the door opens and everybody walks in, one after the other,
   and shows a move on the way: a hit, a jump, a turn, a dash or sparks. Then the game opens.
   PIXHALL.make() gives {canvas, set(people), go(done)}. people: [{n: name, lk: look, me: true for this player}] */
const PIXHALL=(()=>{'use strict';
const W=320,H=208,T=16,CX=W/2,DOOR=40; // size, tile, the middle, the bottom of the door
const R=(a,b)=>a+Math.random()*(b-a);
function make(){const cv=document.createElement('canvas');cv.width=W*2;cv.height=H*2;cv.className='phall';cv.setAttribute('role','img');cv.setAttribute('aria-label','The waiting room');
 const g=PIXL(cv,2);let men=[],open=0,going=null,t=0,last=0,live=true,sparks=[];
 /* the place of player i beside the carpet: rows on both sides, from the front to the back */
 const spot=i=>{const side=i%2?1:-1,k=i>>1,per=4,row=k%per,col=Math.floor(k/per)%5;return{x:CX+side*(34+col*20)+(row%2?6*side:0),y:84+row*28+Math.floor(k/20)*6}};
 function set(list){const old=new Map(men.map(m=>[m.n,m]));men=list.slice(0,99).map((p,i)=>{const s=spot(i),m=old.get(p.n)||{x:s.x,y:s.y+14,ph:R(0,6),mv:R(0,9)};return Object.assign(m,{n:p.n,lk:p.lk,me:!!p.me,hx:s.x,hy:s.y})})}
 /* ---------- the hall ---------- */
 const F=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 function bricks(x,y,w,h){F('#4a4f5c',x,y,w,h);for(let r=0;r*8<h;r++){F('#3a3e49',x,y+r*8+7,w,1);for(let c=(r%2?-8:0);c<w;c+=16)F('#3a3e49',x+c,y+r*8,1,8);F('#5d6372',x,y+r*8,w,1)}}
 function floor(){for(let y=DOOR+16;y<H;y+=T)for(let x=0;x<W;x+=T){F((x/T+y/T)%2?'#2e313b':'#353946',x,y,T,T);F('#262830',x,y+T-1,T,1)}}
 function shelf(x,y){F('#3b2414',x,y,26,34);F('#5c3a22',x+2,y+2,22,30);for(let r=0;r<3;r++){F('#2a180c',x+2,y+11+r*10,22,2);for(let b=0;b<6;b++)F(['#a8323e','#2f6fb0','#2ea043','#e8c04a','#6a2fa8','#c96f2a'][(b+r*2+x)%6],x+3+b*3.5,y+4+r*10,3,7)}}
 function table(x,y){F('#000',x-1,y-1,34,14);F('#7a4d26',x,y,32,10);F('#a8703f',x,y,32,3);F('#5c3a22',x+2,y+10,3,8);F('#5c3a22',x+27,y+10,3,8);F('#e8c04a',x+12,y-4,4,4);F('#f2f2ff',x+20,y-3,6,3)} // a candle and a paper
 function chair(x,y){F('#5c3a22',x,y,10,4);F('#7a4d26',x,y-10,10,10);F('#a8323e',x+2,y-8,6,6);F('#3b2414',x+1,y+4,2,6);F('#3b2414',x+7,y+4,2,6)}
 function torch(x,y,k){F('#5c3a22',x,y,4,10);const f=Math.sin(t*14+k)*1.5;F('#ff8a1a',x-1,y-6+f,6,7);F('#f2d24a',x,y-4+f,4,4);g.globalAlpha=.12;g.fillStyle='#ffb04a';g.beginPath();g.arc(x+2,y,18+f,0,7);g.fill();g.globalAlpha=1}
 function banner(x,y){F('#7a1c26',x,y,14,26);F('#a8323e',x+2,y,10,22);F('#e8c04a',x+5,y+6,4,4);g.fillStyle='#7a1c26';g.beginPath();g.moveTo(x,y+26);g.lineTo(x+7,y+20);g.lineTo(x+14,y+26);g.fill()}
 function door(){const x=CX-24,y=6,w=48,h=DOOR-y;F('#2a2d36',x-6,y-4,w+12,h+4);F('#c9a23a',x-4,y-2,w+8,2);
  // the window over the door
  F('#14101e',CX-14,y-2,28,0);F('#0b0f1c',x,y,w,h);const o=Math.min(1,open)*22;
  // light behind the open door
  if(open>0){g.globalAlpha=Math.min(1,open);F('#f2e6a0',x+2,y+2,w-4,h-2);F('#fffbe0',CX-6,y+4,12,h-4);g.globalAlpha=1}
  for(const s of[-1,1]){const px=s<0?x+2-o:CX+o,ww=w/2-2;if(ww<=0)continue;g.save();g.beginPath();g.rect(x+2,y+2,w-4,h-2);g.clip();F('#6b4226',px,y+2,ww,h-2);for(let i=1;i<4;i++)F('#4a2c18',px+i*ww/4,y+2,1,h-2);F('#c9a23a',px,y+10,ww,2);F('#c9a23a',px,y+h-10,ww,2);F('#e8c04a',s<0?px+ww-4:px+2,y+h/2,2,4);g.restore()}}
 function hall(){F('#06070b',0,0,W,H);bricks(0,0,W,DOOR+16);F('#c9a23a',0,DOOR+15,W,1);floor();
  // the stained glass over the door
  g.fillStyle='#2a2d36';g.beginPath();g.arc(CX,10,16,Math.PI,0);g.fill();for(let i=0;i<4;i++){g.fillStyle=['#2ea043','#2f6fb0','#e8c04a','#a8323e'][i];g.beginPath();g.moveTo(CX,10);g.arc(CX,10,13,Math.PI+i*Math.PI/4,Math.PI+(i+1)*Math.PI/4);g.fill()}
  door();for(const[x,k]of[[CX-44,0],[CX+40,2],[22,4],[W-26,6]])torch(x,DOOR-22,k);banner(64,8);banner(W-78,8);
  shelf(4,DOOR+18);shelf(W-30,DOOR+18);shelf(4,DOOR+60);shelf(W-30,DOOR+60);
  // the carpet to the door
  F('#c9a23a',CX-17,DOOR,34,H-DOOR);F('#7a1c26',CX-15,DOOR,30,H-DOOR);F('#a8323e',CX-12,DOOR,24,H-DOOR);for(let y=DOOR+8;y<H;y+=16)F('#c9a23a',CX-2,y,4,4);
  table(40,H-34);chair(30,H-22);chair(76,H-22);table(W-72,H-34);chair(W-82,H-22);chair(W-38,H-22)}
 /* ---------- the players ---------- */
 const MOVES=['hit','jump','turn','dash','spark'];
 function man(m){const bob=m.walk&&Math.floor(m.ph*2)%2?1:0;let x=Math.round(m.x),y=Math.round(m.y),flip=m.fl,rot=0;const mv=m.move;
  if(mv){const k=mv.t;if(mv.k==='jump')y-=Math.round(Math.sin(Math.min(1,k/.5)*Math.PI)*10);if(mv.k==='turn')flip=Math.floor(k*10)%2===1;if(mv.k==='dash'){g.globalAlpha=.3;for(let i=1;i<4;i++){g.save();g.translate(x-8,y-20+i*5);PIXHERO.draw(g,m.lk||PIXUI.look().SKIN,0);g.restore()}g.globalAlpha=1}}
  g.save();g.outline(()=>{g.save();g.translate(x-8+(flip?16:0),y-20);if(flip)g.scale(-1,1);PIXHERO.draw(g,m.lk||PIXUI.look().SKIN,bob);g.restore()});g.restore();
  if(mv&&mv.k==='hit'&&mv.t<.3){g.strokeStyle='#fff';g.globalAlpha=1-mv.t/.3;g.lineWidth=2;g.beginPath();g.arc(x,y-10,14,-Math.PI/2-1.2,-Math.PI/2+1.2);g.stroke();g.globalAlpha=1}
  if(!going||!m.gone){g.font='8px VT323';g.textAlign='center';const w=Math.min(60,g.measureText(m.n).width+4);F('rgba(0,0,0,.55)',x-w/2,y-31,w,9);g.fillStyle=m.me?'#f2d24a':'#e8f0ff';g.fillText(m.n,x,y-24);g.textAlign='left'}}
 function step(dt){t+=dt;for(const m of men){m.ph+=dt*4;if(m.move){m.move.t+=dt;if(m.move.t>.6)m.move=null}
   if(!going){ // walk to the own place, and look around now and then
    const dx=m.hx-m.x,dy=m.hy-m.y,d=Math.hypot(dx,dy);m.walk=d>1;if(d>1){m.x+=dx/d*Math.min(d,40*dt);m.y+=dy/d*Math.min(d,40*dt);if(Math.abs(dx)>1)m.fl=dx<0}else m.fl=m.hx>CX;
    m.mv-=dt;if(m.mv<0){m.mv=R(4,10);if(Math.random()<.35)m.move={k:MOVES[Math.floor(R(0,MOVES.length))],t:0}}continue}
   // the door is open: to the carpet, then north through the door, with a move on the way
   if(m.gone||going.t<m.at)continue;m.walk=true;const tx=m.y>DOOR+30?CX+(m.hx<CX?-6:6):CX,ty=m.y>DOOR+30?m.y-30:DOOR-10,dx=tx-m.x,dy=ty-m.y,d=Math.hypot(dx,dy)||1,v=70*dt;
   m.x+=dx/d*Math.min(d,v);m.y+=Math.abs(dx)>4?dy/d*Math.min(d,v)*.4:-v;m.fl=dx<-1;m.mv-=dt;if(m.mv<0){m.mv=.7;m.move={k:MOVES[Math.floor(R(0,MOVES.length))],t:0};if(m.move.k==='spark')for(let i=0;i<10;i++)sparks.push({x:m.x,y:m.y-10,vx:R(-40,40),vy:R(-60,-10),t:.7})}
   if(m.y<DOOR-2)m.gone=1}
  sparks=sparks.filter(s=>{s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=80*dt;return(s.t-=dt)>0});
  if(going){open=Math.min(1,open+dt*1.4);going.t+=dt;if(!going.done&&(men.every(m=>m.gone)||going.t>going.max)){going.done=1;setTimeout(going.f,300)}}}
 function frame(n){if(!live)return;if(!cv.isConnected&&last){live=false;return}const dt=Math.min(.05,(n-last)/1000||0);last=n;step(dt);
  g.setTransform(1,0,0,1,0,0);hall();for(const m of [...men].sort((a,b)=>a.y-b.y))if(!m.gone)man(m);for(const s of sparks)F(s.t>.35?'#f2d24a':'#fff',s.x,s.y,2,2);
  if(going&&going.t>going.max-.6){g.globalAlpha=Math.min(1,(going.t-going.max+.6)/.6);F('#000',0,0,W,H);g.globalAlpha=1}g.end();requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
 /* the game starts: everybody walks in. done() when they are through the door */
 function go(done){if(going)return;const n=men.length;men.forEach((m,i)=>{m.at=.7+Math.min(i,30)*.18;m.mv=R(.1,.5)});going={t:0,f:done,max:Math.min(7,2.6+Math.min(n,30)*.18)}}
 return{canvas:cv,set,go,stop(){live=false}}}
return{make}})();
