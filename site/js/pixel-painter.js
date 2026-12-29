/* ===== PIXEL PAINTER =====
   Draws every shape (circles, lines, turned swords, fog...) with hard square pixels: no smooth edges anywhere.
   PIXL(canvas, p): p = how many canvas pixels one big game pixel takes. Use it like a normal 2D context. */
const PIXL=(()=>{'use strict';
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,h);return c},BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const STA=['fillStyle','strokeStyle','lineWidth','globalAlpha','font','textAlign','textBaseline','filter'];
let M=new Uint8Array(1<<16);const texts=new Map(),mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const rgba=s=>{if(s[0]==='#'){if(s.length===4)s='#'+s[1]+s[1]+s[2]+s[2]+s[3]+s[3];return[1,3,5].map(i=>parseInt(s.substr(i,2),16)).concat(1)}const m=s.match(/[\d.]+/g).map(Number);return[m[0],m[1],m[2],m[3]===undefined?1:m[3]]};
if(document.fonts){const cl=()=>texts.clear();document.fonts.addEventListener&&document.fonts.addEventListener('loadingdone',cl);for(const f of['8px "Press Start 2P"','16px VT323'])document.fonts.load(f,'Aấ').then(cl,()=>{})}
/* Press Start 2P has no Vietnamese letters: those are drawn with VT323 */
const isViet=s=>PIXLANG.lang==='vi'||/[\u0110\u0111\u0128\u0129\u0168\u0169\u1ea0-\u1ef9\u0102\u0103\u01a0\u01a1\u01af\u01b0]/.test(s);
/* letters on the pixel grid: 8, 16, 24... pixels high, no smoothing */
function letters(str,size,col,viet){const k=size+col+viet+'|'+str;let t=texts.get(k);if(t)return t;const f=viet?(size*2)+'px VT323,PixIcons,monospace':size+'px "Press Start 2P",PixIcons,VT323,monospace',c=mk(1,1);let q=c.getContext('2d',{willReadFrequently:true});q.font=f;const w=Math.ceil(q.measureText(str).width)+2,h=size*2+6;c.width=w;c.height=h;q=c.getContext('2d',{willReadFrequently:true});q.font=f;q.fillStyle=col;q.fillText(str,1,size+4);
 const d=q.getImageData(0,0,w,h),p=d.data;for(let i=3;i<p.length;i+=4)p[i]=p[i]>105?255:0;q.putImageData(d,0,0);t={c,w:w-2,b:size+4};if(texts.size>400)texts.clear();texts.set(k,t);return t}
class Painter{
 constructor(cv,p){this.canvas=cv;this.p=p;this.F=cv.getContext('2d');this.st=[];this.clips=0;this.sub=[];this.T=[];this.lay=null;Object.assign(this,{fillStyle:'#000',strokeStyle:'#000',lineWidth:1,globalAlpha:1,font:'8px "Press Start 2P"',textAlign:'left',textBaseline:'alphabetic',filter:'none',lineCap:'',lineJoin:'',imageSmoothingEnabled:false,dash:[]});this.size()}
 size(){const w=Math.ceil(this.canvas.width/this.p),h=Math.ceil(this.canvas.height/this.p);if(this.w===w&&this.h===h&&this.L)return;this.w=w;this.h=h;if(this.p===1)this.L=this.F;else{this.low=mk(w,h);this.L=this.low.getContext('2d')}this.A=null;this.dirty=false;this.reset()}
 reset(){const s=1/this.p;this.m=[s,0,0,s,0,0]}
 getContext(){return this}
 getImageData(...a){this.flush();return this.F.getImageData(...a)}
 save(){const o={m:this.m.slice(),d:this.dash,c:this.clips};for(const k of STA)o[k]=this[k];this.st.push(o);this.L.save()}
 restore(){const o=this.st.pop();if(!o)return;this.m=o.m;this.dash=o.d;for(const k of STA)this[k]=o[k];this.L.restore();const was=this.clips;this.clips=o.c;if(was&&!this.clips)this.late()}
 mul(a,b,c,d,e,f){const m=this.m;this.m=[m[0]*a+m[2]*b,m[1]*a+m[3]*b,m[0]*c+m[2]*d,m[1]*c+m[3]*d,m[0]*e+m[2]*f+m[4],m[1]*e+m[3]*f+m[5]]}
 translate(x,y){this.mul(1,0,0,1,x,y)}scale(x,y){this.mul(x,0,0,y===undefined?x:y,0,0)}rotate(a){const c=Math.cos(a),s=Math.sin(a);this.mul(c,s,-s,c,0,0)}
 setTransform(a,b,c,d,e,f){this.reset();this.mul(a,b,c,d,e,f)}
 X(x,y){const m=this.m;return m[0]*x+m[2]*y+m[4]}Y(x,y){const m=this.m;return m[1]*x+m[3]*y+m[5]}
 sc(){const m=this.m;return Math.sqrt(Math.abs(m[0]*m[3]-m[1]*m[2]))}
 /* --- paint one run of pixels --- */
 col(s){if(this.filter!=='none'){const k=parseFloat(this.filter.slice(11));if(k<1&&typeof s==='string'){const c=rgba(s);s='rgba('+[c[0]*k|0,c[1]*k|0,c[2]*k|0,c[3]].join()+')'}}this.L.globalAlpha=this.globalAlpha;this.L.fillStyle=s}
 run(x,y,w,h){if(w<=0||h<=0)return;this.L.fillRect(x,y,w,h);this.dirty=true;const b=this.lay;if(b){if(x<b[0])b[0]=x;if(y<b[1])b[1]=y;if(x+w>b[2])b[2]=x+w;if(y+h>b[3])b[3]=y+h}}
 box(x,y,w,h){const m=this.m;if(Math.abs(m[1])>1e-6||Math.abs(m[2])>1e-6)return null;let a=this.X(x,0+y),b=this.X(x+w,y),c=this.Y(x,y),d=this.Y(x,y+h);if(a>b)[a,b]=[b,a];if(c>d)[c,d]=[d,c];const e=1e-4;let x0=Math.round(a+e),x1=Math.round(b+e),y0=Math.round(c+e),y1=Math.round(d+e);if(w&&x1===x0){x0=Math.floor(a+e);x1=x0+1}if(h&&y1===y0){y0=Math.floor(c+e);y1=y0+1}return[x0,y0,x1-x0,y1-y0]}
 clearRect(x,y,w,h){const b=this.box(x,y,w,h);if(b)this.L.clearRect(...b);if(this.p>1)this.F.clearRect(0,0,this.canvas.width,this.canvas.height)}
 fillRect(x,y,w,h){if(this.fillStyle&&this.fillStyle.grad)return this.shade(x,y,w,h);if(w<0){x+=w;w=-w}if(h<0){y+=h;h=-h}const b=this.box(x,y,w,h);if(b){this.col(this.fillStyle);return this.run(...b)}
  this.poly([[[this.X(x,y),this.Y(x,y)],[this.X(x+w,y),this.Y(x+w,y)],[this.X(x+w,y+h),this.Y(x+w,y+h)],[this.X(x,y+h),this.Y(x,y+h)]]],this.fillStyle)}
 strokeRect(x,y,w,h){const b=this.box(x,y,w,h);if(!b){this.beginPath();this.rect(x,y,w,h);return this.stroke()}const t=Math.max(1,Math.round(this.lineWidth*this.sc())),o=t>>1,X=b[0]-o,Y=b[1]-o,W=b[2]+t-(t&1&&this.p===1?1:0),H=b[3]+t-(t&1&&this.p===1?1:0);this.col(this.strokeStyle);this.run(X,Y,W,t);this.run(X,Y+H-t,W,t);this.run(X,Y+t,t,H-2*t);this.run(X+W-t,Y+t,t,H-2*t)}
 /* --- paths --- */
 beginPath(){this.sub=[]}cur(){let s=this.sub[this.sub.length-1];if(!s||s.z){s=[];this.sub.push(s)}return s}
 pt(x,y){const s=this.cur();s.push([this.X(x,y),this.Y(x,y)]);this.lx=x;this.ly=y}
 moveTo(x,y){this.sub.push([]);this.pt(x,y)}lineTo(x,y){this.pt(x,y)}
 closePath(){const s=this.sub[this.sub.length-1];if(s)s.z=1}
 rect(x,y,w,h){this.moveTo(x,y);this.pt(x+w,y);this.pt(x+w,y+h);this.pt(x,y+h);this.closePath()}
 quadraticCurveTo(a,b,x,y){const X=this.lx,Y=this.ly;for(let i=1;i<=10;i++){const t=i/10,u=1-t;this.pt(u*u*X+2*u*t*a+t*t*x,u*u*Y+2*u*t*b+t*t*y)}}
 arc(x,y,r,a,b,cc){this.ellipse(x,y,r,r,0,a,b,cc)}
 ellipse(x,y,a,b,rot,s,e){const full=Math.abs(e-s)>=6.28;if(full)e=s+Math.PI*2;const n=Math.max(6,Math.min(48,Math.ceil(Math.max(a,b)*this.sc()*1.6*Math.abs(e-s)/6.283)+4)),c=Math.cos(rot),q=Math.sin(rot);
  let dx=0,dy=0;if(full&&!this.sub.length){const X=this.X(x,y),Y=this.Y(x,y);dx=Math.round(X*2)/2-X;dy=Math.round(Y*2)/2-Y;this.sub.push([])}const S=this.cur();
  for(let i=0;i<=(full?n-1:n);i++){const t=s+(e-s)*i/n,u=Math.cos(t)*a,v=Math.sin(t)*b,X=x+u*c-v*q,Y=y+u*q+v*c;S.push([this.X(X,Y)+dx,this.Y(X,Y)+dy])}if(full)S.z=1;this.lx=x+Math.cos(e)*a;this.ly=y+Math.sin(e)*b}
 fill(){this.poly(this.sub.map(s=>s),this.fillStyle)}
 /* fill rows between the edges, whole pixels only */
 spans(subs,f){let y0=1e9,y1=-1e9;const E=[];for(const s of subs)for(let i=0;i<s.length;i++){const a=s[i],b=s[(i+1)%s.length];if(a[1]<y0)y0=a[1];if(a[1]>y1)y1=a[1];if(a[1]!==b[1])E.push(a[1]<b[1]?[a[1],b[1],a[0],(b[0]-a[0])/(b[1]-a[1]),1]:[b[1],a[1],b[0],(a[0]-b[0])/(a[1]-b[1]),-1])}
  y0=Math.max(0,Math.ceil(y0-.5));y1=Math.min(this.h-1,Math.ceil(y1-.5)-1);for(let y=y0;y<=y1;y++){const c=y+.5,H=[];for(const e of E)if(c>=e[0]&&c<e[1])H.push([e[2]+(c-e[0])*e[3],e[4]]);H.sort((a,b)=>a[0]-b[0]);let w=0,st=0;for(const h of H){if(!w)st=h[0];w+=h[1];if(!w){const a=Math.max(0,Math.ceil(st-.5)),b=Math.min(this.w,Math.ceil(h[0]-.5));if(b>a)f(a,y,b-a)}}}}
 poly(subs,style){if(style&&style.grad)return;let any=0;this.col(style);this.spans(subs,(x,y,w)=>{any=1;this.run(x,y,w,1)});if(!any&&subs[0]&&subs[0].length>2){let x=0,y=0;for(const p of subs[0]){x+=p[0];y+=p[1]}this.run(Math.floor(x/subs[0].length),Math.floor(y/subs[0].length),1,1)}}
 stroke(){const W=this.w,H=this.h,lw=this.lineWidth*this.sc(),t=Math.max(1,Math.round(lw)),r=t/2;if(M.length<W*H)M=new Uint8Array(W*H);let ax=W,ay=H,bx=-1,by=-1;
  const row=(x,y,w)=>{if(y<0||y>=H)return;const a=Math.max(0,x),b=Math.min(W,x+w);if(b<=a)return;M.fill(1,y*W+a,y*W+b);if(a<ax)ax=a;if(b-1>bx)bx=b-1;if(y<ay)ay=y;if(y>by)by=y};
  const disc=(x,y)=>{if(t<3){const X=Math.round(x-r),Y=Math.round(y-r);for(let i=0;i<t;i++)row(X,Y+i,t);return}const Y0=Math.ceil(y-r-.5),Y1=Math.floor(y+r-.5);for(let j=Y0;j<=Y1;j++){const d=j+.5-y,q=Math.sqrt(Math.max(0,r*r-d*d)),a=Math.ceil(x-q-.5);row(a,j,Math.ceil(x+q-.5)-a)}};
  const D=this.dash.length?this.dash.map(v=>v*this.sc()):null;
  const seg=(a,b,q)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);if(!(l<4e3))return;if(D){let s=0,i=0;while(s<l){const e=Math.min(l,s+D[i%D.length]);if(!(i&1))line([a[0]+dx*s/l,a[1]+dy*s/l],[a[0]+dx*e/l,a[1]+dy*e/l],e-s);s=e;i++}}else line(a,b,l)};
  const line=(a,b,l)=>{if(t<3){let x=Math.floor(a[0]-(t-1)/2),y=Math.floor(a[1]-(t-1)/2);const X=Math.floor(b[0]-(t-1)/2),Y=Math.floor(b[1]-(t-1)/2),sx=x<X?1:-1,sy=y<Y?1:-1,dx=Math.abs(X-x),dy=-Math.abs(Y-y);let e=dx+dy;for(let n=0;n<6e3;n++){for(let i=0;i<t;i++)row(x,y+i,t);if(x===X&&y===Y)break;const z=2*e;if(z>=dy){e+=dy;x+=sx}if(z<=dx){e+=dx;y+=sy}}return}
   if(l>.01){const nx=-(b[1]-a[1])/l*r,ny=(b[0]-a[0])/l*r;this.spans([[[a[0]+nx,a[1]+ny],[b[0]+nx,b[1]+ny],[b[0]-nx,b[1]-ny],[a[0]-nx,a[1]-ny]]],(x,y,w)=>row(x,y,w))}disc(a[0],a[1]);disc(b[0],b[1])};
  for(const s of this.sub){for(let i=1;i<s.length;i++)seg(s[i-1],s[i]);if(s.z&&s.length>1)seg(s[s.length-1],s[0])}
  if(bx<0)return;this.col(this.strokeStyle);for(let y=ay;y<=by;y++){const o=y*W;let x=ax;while(x<=bx){if(!M[o+x]){x++;continue}let e=x;while(e<=bx&&M[o+e])e++;this.run(x,y,e-x,1);x=e}M.fill(0,o+ax,o+bx+1)}}
 clip(){const L=this.L;L.beginPath();for(const s of this.sub){s.forEach((p,i)=>i?L.lineTo(Math.round(p[0]),Math.round(p[1])):L.moveTo(Math.round(p[0]),Math.round(p[1])));L.closePath()}L.clip();this.clips++}
 setLineDash(d){this.dash=d}
 drawImage(im,...a){const L=this.L,src=im instanceof Painter?im.canvas:im;if(im instanceof Painter)im.flush();L.save();L.imageSmoothingEnabled=false;L.globalAlpha=this.globalAlpha;L.setTransform(...this.m);L.drawImage(src,...a);L.restore();this.dirty=true;if(this.lay){const n=a.length>4?4:0,x=a[n],y=a[n+1],w=a[n+2],h=a[n+3];for(const[u,v]of[[x,y],[x+w,y],[x,y+h],[x+w,y+h]]){const X=this.X(u,v),Y=this.Y(u,v),b=this.lay;b[0]=Math.min(b[0],Math.floor(X));b[1]=Math.min(b[1],Math.floor(Y));b[2]=Math.max(b[2],Math.ceil(X));b[3]=Math.max(b[3],Math.ceil(Y))}}}
 /* a ready pixel tile, one tile pixel = one big pixel */
 tile(c,x,y){this.L.globalAlpha=this.globalAlpha;this.L.drawImage(c,Math.round(this.X(x,y)+1e-4),Math.round(this.Y(x,y)+1e-4));this.dirty=true}
 /* --- light and fog: steps of colour with a dot pattern in place of a smooth fade --- */
 createRadialGradient(x,y,r,X,Y,q){return{grad:'r',x,y,r,q,s:[],addColorStop(k,c){this.s.push([k,rgba(c)])}}}
 createLinearGradient(x,y,X,Y){return{grad:'l',x,y,X,Y,s:[],addColorStop(k,c){this.s.push([k,rgba(c)])}}}
 shade(x,y,w,h){const G=this.fillStyle,b=this.box(x,y,w,h),k=this.sc(),rad=G.grad==='r',W=rad?this.w*2+8:this.w,H=rad?this.h*2+8:this.h,key=[G.grad,W,H,k,G.r,G.q,rad?0:[G.x,G.y,G.X,G.Y],JSON.stringify(G.s)].join();this.sh=this.sh||new Map();let c=this.sh.get(key);
  if(!c){c=mk(W,H);const q=c.getContext('2d'),d=q.createImageData(W,H),D=d.data,N=9,at=v=>{v=Math.max(0,Math.min(1,v));let i=1;while(i<G.s.length-1&&G.s[i][0]<v)i++;const A=G.s[i-1],B=G.s[i];return mix(A[1],B[1],Math.max(0,Math.min(1,(v-A[0])/(B[0]-A[0]||1))))},lut=Array.from({length:N+1},(_,i)=>at(i/N));
   const dx=G.X-G.x,dy=G.Y-G.y,ll=dx*dx+dy*dy;for(let j=0;j<H;j++)for(let i=0;i<W;i++){let v=rad?(Math.hypot(i+.5-W/2,j+.5-H/2)/k-G.r)/(G.q-G.r):(((i+.5)/k-G.x)*dx+((j+.5)/k-G.y)*dy)/ll;v=Math.max(0,Math.min(1,v))*N;let n=Math.floor(v);if(v-n>(BAY[(j&3)*4+(i&3)]+.5)/16)n++;const o=lut[Math.min(N,n)],z=(j*W+i)*4;D[z]=o[0];D[z+1]=o[1];D[z+2]=o[2];D[z+3]=o[3]*255}q.putImageData(d,0,0);if(this.sh.size>12)this.sh.clear();this.sh.set(key,c)}
  const cx=rad?Math.round(this.X(G.x,G.y))-W/2:0,cy=rad?Math.round(this.Y(G.x,G.y))-H/2:0,x0=Math.max(b[0],cx,0),y0=Math.max(b[1],cy,0),x1=Math.min(b[0]+b[2],cx+W,this.w),y1=Math.min(b[1]+b[3],cy+H,this.h);if(x1<=x0||y1<=y0)return;this.L.globalAlpha=this.globalAlpha;this.L.drawImage(c,x0-cx,y0-cy,x1-x0,y1-y0,x0,y0,x1-x0,y1-y0);this.dirty=true}
 /* --- text --- */
 tsize(){const f=/([\d.]+)px/.exec(this.font),k=this.sc()*this.p*(+f[1]);return Math.max(1,Math.round(k*(/Press/.test(this.font)?1:/VT323/.test(this.font)?.55:.6)/8))*8}
 measureText(s){s=PIXLANG.t(String(s));return{width:letters(s,this.tsize(),'#fff',isViet(s)).w/(this.sc()*this.p)}}
 fillText(s,x,y){s=PIXLANG.t(String(s));if(!s)return;const v=isViet(s),z=this.tsize(),t=letters(s,z,this.fillStyle,v),P=this.p;let X=this.X(x,y)*P,Y=this.Y(x,y)*P;if(this.textAlign==='center')X-=t.w/2;else if(this.textAlign==='right')X-=t.w;if(this.textBaseline==='middle')Y+=z/2;
  this.T.push([t,Math.round(X)-1,Math.round(Y)-t.b,this.globalAlpha]);if(!this.lay&&!this.clips||P===1)this.late()}
 late(){if(!this.T.length||this.lay)return;const l=this.T;this.T=[];if(this.p>1)this.flush();for(const[t,x,y,a]of l){this.F.globalAlpha=a;this.F.drawImage(t.c,x,y)}this.F.globalAlpha=1}
 /* --- a black pixel outline round everything that fn draws --- */
 outline(fn,c='#0b0610'){if(this.lay)return fn();if(!this.A){this.A=mk(this.w,this.h).getContext('2d');this.B=mk(this.w,this.h).getContext('2d')}const L=this.L,A=this.A,B=this.B,al=this.globalAlpha;this.L=A;this.lay=[1e9,1e9,-1e9,-1e9];this.globalAlpha=1;fn();const b=this.lay;this.lay=null;this.L=L;this.globalAlpha=al;
  const x=Math.max(0,b[0]-1),y=Math.max(0,b[1]-1),w=Math.min(this.w,b[2]+1)-x,h=Math.min(this.h,b[3]+1)-y;if(w>0&&h>0){B.globalCompositeOperation='source-over';B.clearRect(x,y,w,h);B.drawImage(A.canvas,x,y,w,h,x,y,w,h);B.globalCompositeOperation='source-in';B.fillStyle=c;B.fillRect(x,y,w,h);L.globalAlpha=al;for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]])L.drawImage(B.canvas,x,y,w,h,x+i,y+j,w,h);L.drawImage(A.canvas,x,y,w,h,x,y,w,h);A.clearRect(x,y,w,h);this.dirty=true}this.late()}
 flush(){if(this.p===1||!this.dirty||this.clips)return;const F=this.F;F.imageSmoothingEnabled=false;F.globalAlpha=1;F.drawImage(this.low,0,0,this.w*this.p,this.h*this.p);this.low.getContext('2d').clearRect(0,0,this.w,this.h);this.dirty=false}
 end(){this.late();this.flush()}
}
const make=(c,p)=>new Painter(c,p||1);
/* a layer: a picture painted once in the background and kept, like the layers of a phone's screen. w, h in world units, p = world units per pixel
   (2 for chapters 2 to 5). paint(P) draws on P in world units. Show it with g.drawImage(layer, 0, 0, w, h) */
make.layer=(w,h,p,paint)=>{const c=mk(Math.ceil(w/p),Math.ceil(h/p)),P=new Painter(c,1);P.setTransform(1/p,0,0,1/p,0,0);paint(P);P.end();return c};
/* --- 16x16 floor and wall tiles, the same every time --- */
const cache={};make.tile=(kind,v,cols)=>{const id=kind+v+cols;if(cache[id])return cache[id];const c=mk(16,16),q=c.getContext('2d');let s=v*977+kind.length*131+7;const r=()=>(s=(s*16807)%2147483647)/2147483647,R=n=>Math.floor(r()*n),F=(k,x,y,w,h)=>{q.fillStyle=k;q.fillRect(x,y,w,h)},[a,d,l]=cols;F(a,0,0,16,16);
 if(kind==='grass'){for(let i=0;i<5;i++)F(d,R(15),R(15),2,1);for(let i=0;i<4;i++){const x=1+R(13),y=2+R(12);F(l,x,y,1,2);F(l,x+2,y,1,2);F(l,x+1,y+1,1,2)}if(v%7===3){const x=4+R(8),y=4+R(8);F(cols[3]||l,x,y-1,1,3);F(cols[3]||l,x-1,y,3,1);F('#fff3b0',x,y,1,1)}}
 else if(kind==='road'){for(let i=0;i<9;i++)F(r()<.5?d:l,R(16),R(16),1,1);if(v%5===1){let x=R(8),y=R(10);for(let i=0;i<8;i++){F(d,x,y,1,1);x+=1;y+=R(3)-1}}if(v%6===2){F(d,4,9,5,3);F(l,4,12,5,1)}}
 else if(kind==='stone'){F(l,0,0,16,1);F(l,0,0,1,16);F(d,0,15,16,1);F(d,15,0,1,16);for(let i=0;i<4;i++)F(r()<.6?d:l,2+R(12),2+R(12),1+R(2),1);if(v%6===1){F(d,5,4,1,3);F(d,6,7,1,2);F(d,7,9,2,1);F(d,9,10,1,3)}}
 else if(kind==='brick'){for(let y=0;y<4;y++){const o=y%2?4:0;F(d,0,y*4+3,16,1);for(let x=0;x<3;x++)F(d,(x*8+o)%16,y*4,1,3);for(let x=0;x<2;x++)F(l,(x*8+o+1)%16,y*4,6,1)}if(v%4===2)F(d,3+R(8),5,3,2)}
 else if(kind==='wood'){for(let y=0;y<4;y++){F(l,0,y*4,16,1);F(d,0,y*4+3,16,1);const x=2+R(12);F(d,x,y*4,1,3);F(d,R(10),y*4+2,4,1)}}
 return cache[id]=c};
return make})();
/* ===== INVENTORY BAR =====
   PIXBAR(box, slots, items, busy, say): items() gives [{i:icon, t:name, n:count, on:selected, use:function}] for everything you own.
   Tap a slot (or press its number) to use it; things you can not use tell you what they are. */
const PIXBAR=(box,slots,items,busy,say)=>{let sig='',list=[];box.classList.add('ibar');
const tap=i=>{const q=list[i];if(!q||busy())return;if(q.use)q.use();else say(q.t)};
box.addEventListener('click',e=>{const b=e.target.closest('.slot');if(b){tap([...box.children].indexOf(b));b.blur()}});
return{tap,draw(show=true){box.classList.toggle('off',!show);if(!show)return;list=items();const s=list.map(q=>[q.i,q.n,q.on,q.t].join('~')).join('|');if(s===sig&&box.firstChild)return;sig=s;box.textContent='';
for(let i=0;i<Math.max(slots,list.length);i++){const q=list[i],b=document.createElement('button');b.type='button';b.tabIndex=-1;b.className='slot'+(q?'':' empty')+(q&&q.on?' on':'');if(i<9){const k=document.createElement('u');k.textContent=i+1;b.append(k)}
if(q){b.title=q.t;b.setAttribute('aria-label',q.t);if(q.i.startsWith('data:')){const m=document.createElement('img');m.src=q.i;m.alt='';m.draggable=false;b.append(m)}else{const c=document.createElement('span');c.textContent=q.i;b.append(c)}if(q.n!==undefined&&q.n!==''){const c=document.createElement('b');c.textContent=q.n;b.append(c)}}box.append(b)}}}};
