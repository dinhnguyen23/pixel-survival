/* ===== THE HOME SCREENS THAT NEED THE ACCOUNT =====
   Shop, classes, achievements and the account of Chapters 4 and 5 belong to the Home screen. They use the code of Chapter 5,
   so the Home screen opens this page as chapter-5.html#hub-shop (js/menu.js). Then no game starts, only these screens show. */
const HUB=(()=>{const m=/^#hub-(\w+)$/.exec(location.hash);if(!m)return null;
const GROUP={shop:'shop',classes:'shop',account:'account',bye:'account',follow:'account',erase:'account',ach:'ach'},TITLE={shop:'SHOP',account:'ACCOUNT',ach:'ACHIEVEMENTS'},TABBED=['shop'], // ACCOUNT has its own button on the Home screen, beside the name
 NOTE={shop:'Characters, pets and items look the same in every chapter and do not make you stronger. You get ECOH Coins from monsters in every chapter, and from achievements in Chapters 4 and 5.',classes:'Classes work in Chapters 4 and 5.',account:'Your name, description and own items are for Chapters 4 and 5.',ach:'Only Chapters 4 and 5 have achievements.'};
const LOCKED=['shop','classes','ach']; // these tell which chapters are locked
const make=(t,p,...k)=>{const e=document.createElement(t);Object.assign(e,p);e.append(...k);return e};let at=Object.hasOwn(GROUP,m[1])?m[1]:'shop';
/* every screen gets the title and the tabs of its group */
const panel0=panel;panel=(title,html,back,wide)=>{panel0(title,html,back,wide);const tab=GROUP[curUI],group=GROUP[tab]||tab;U.classList.toggle('shop',group==='shop');if(!group)return;const box=U.firstChild,own=TABBED.includes(group)?tab in GROUP&&tab!==group&&!TITLE[tab]:curUI!==group,head=make('div',{className:'phead'},make('h2',{textContent:TITLE[group]}));
 if(TABBED.includes(group))head.append(PIXUI.tabs(group,own?tab:curUI));if(NOTE[curUI])head.append(make('p',{className:'dim',textContent:NOTE[curUI]}));const lock=PIXUI.progress();if(LOCKED.includes(curUI)&&lock.shut.length)head.append(make('p',{className:'pcoins shut'},make('span',{textContent:'Chapters 4 and 5 are still locked.'}),make('span',{textContent:lock.text})));if(own||title==='FRIEND')head.append(make('h3',{textContent:title}));box.firstChild.replaceWith(head)};
const blank=()=>{U.classList.remove('hid');U.classList.add('full');U.innerHTML=''};
UI.title=blank;UI.menu=()=>PIXUI.home();
/* the setting and the character are the same screens as on the Home screen */
UI.set=()=>{blank();PIXUI.settings(PIXUI.home)};
UI.skin=()=>{blank();PIXUI.skin(PIXUI.home,'',again=>{save();if(!A.items.length)return[];
 return[make('h3',{textContent:'YOUR OWN ITEMS'}),make('div',{className:'pacc'},...A.items.map((it,i)=>{const b=make('button',{type:'button',className:'pb'+(A.wear===i?' go':''),textContent:it.n,onclick:()=>{A.wear=A.wear===i?null:i;save();again('')}});b.dataset.raw=1;return b})),make('p',{className:'dim',textContent:'Items with your own pictures show only in Chapters 4 and 5.'})]})};
const show=k=>{if(k)at=k;PIXUI.close();ui(at)};PIXUI.nav=show;
/* packs of extra lives, for every chapter. The prices are LIFE in js/shared.js */
const shop0=UI.shop;UI.shop=m=>{shop0(m);const box=make('div',{className:'grid'});box.innerHTML=PIXUI.LIFE.packs.map(([n,c])=>'<div class="card lives"><b>'+PIXUI.many(n,'LIFE','LIVES')+'</b>'+btn('lives',PIXUI.many(c,'COIN','COINS'),'data-v="'+n+'" '+(A.coins<c?'disabled':''),'go')+'</div>').join('');
 U.querySelector('h2:not(.phead h2)').before(make('h2',{textContent:'LIVES'}),make('p',{textContent:'You have '+PIXUI.many(PIXUI.stock,'extra life','extra lives')+'.'}),make('p',{className:'dim',textContent:PIXUI.LIVES_NOTE}),box)};
ACT.lives=n=>{if(PIXUI.buy(n))keepUI('shop')};
/* delete the account: the password, then a second tap */
const account0=UI.account;UI.account=m=>{account0(m);const b=make('div',{});b.innerHTML=btn('go','DELETE ACCOUNT','data-v="erase"');U.firstChild.querySelector('[data-a=back]').before(b.firstChild)};
UI.erase=()=>panel('DELETE ACCOUNT','<p>This deletes your account on all your devices:</p><p>Your games in <b>all chapters</b>, your coins, achievements, classes, items, friends and clan.</p><p>If you lead a clan, the player who is in it the longest becomes the leader.</p><p>This can not be undone. After that, anybody can use your username.</p><label for="pe">Password</label><input id="pe" type="password" maxlength="40" autocomplete="off"><div class="err" id="er" role="status"></div>'+btn('erase','DELETE MY ACCOUNT'),'account');
ACT.erase=async(v,b)=>{if(busyAcc)return;const p=$('pe').value;if(!p)return err('Type your password.');if(!PIXSAVE.check(p))return err('Wrong password.');if(!b.dataset.sure){b.dataset.sure=1;b.textContent='SURE? DELETE';return err('Press again to delete your account for ever.')}
 busyAcc=true;b.disabled=true;err('One moment...');const e=await PIXSAVE.erase(p).finally(()=>{busyAcc=false});if(e){b.disabled=false;err(e)}};
/* achievements of both chapters. n: the chapter, L: its achievements, have: 1 = done, 2 = coins claimed */
const LISTS={g:()=>[PIXUI.GEN,A.ach],4:()=>[ACH,A.ach],5:()=>[ACH5,AC5()]};
const isDone=x=>x===1||x===2,chOnes=()=>Object.keys(ACH).filter(k=>isDone(A.ach[k])).length+Object.keys(ACH5).filter(k=>isDone(AC5()[k])).length;
/* the achievements for every chapter get marked on every screen here, so the count on the ACHIEVEMENTS button is right */
const panel1=panel;panel=(...x)=>{if(A&&PIXUI.genCheck(A,chOnes()))save();panel1(...x)};
/* what the player has: the title, the count and every achievement that is done, with SHARE */
function earned(){const all=[['g',PIXUI.GEN,A.ach],[4,ACH,A.ach],[5,ACH5,AC5()]],got=[],total=all.reduce((n,[c,L,h])=>n+Object.keys(L).filter(k=>c!==4||k!=='cont'||h.cont).length,0);
 for(const[c,L,h]of all)for(const k in L)if(isDone(h[k]))got.push(L[k]);const n=got.length,t=PIXUI.titleOf(n),nx=PIXUI.nextTitle(n);
 return'<div class="card earned" style="--c:#f2d24a"><h2>YOUR ACHIEVEMENTS</h2><p><span>Title</span>: <b class="ptitle2">'+esc(t[1])+'</b></p><p><span>Achievements done</span>: '+n+' / '+total+(nx?' · <span class="dim">'+(nx[0]-n)+' more for '+esc(nx[1])+'</span>':'')+'</p>'+
  (n?'<div class="chips">'+got.map(a=>'<span class="chip" style="--c:'+TIER[TC.indexOf(a[0])]+'">'+esc(a[1])+'</span>').join('')+'</div>':'<p class="dim">Nothing yet. Finish an achievement below.</p>')+
  '<div class="row share">'+btn('share','SHARE','','go f0')+'</div><div class="sharewith hid"><img class="shpic" alt="" width="600" height="315"><div class="row">'+[['facebook','Facebook'],['teams','Teams'],['zalo','Zalo'],['save','SAVE PICTURE'],['copy','COPY']].map(([k,l])=>btn('shareto',l,'data-v="'+k+'" disabled')).join('')+'</div></div><p class="dim" id="shmsg" role="status"></p></div>'}
/* ---------- the picture to share: 1200 x 630, like the previews of Facebook, Zalo and Teams. It is kept on the server (/s/<id>), so the link shows it ---------- */
const TIER=['#58e0a0','#4fb3ff','#ffb02e','#ff5d8f','#b48cff'];
const doneList=()=>{const l=[];for(const[L,h]of[[PIXUI.GEN,A.ach],[ACH,A.ach],[ACH5,AC5()]])for(const k in L)if(isDone(h[k]))l.push(L[k]);return l.sort((a,b)=>TC.indexOf(b[0])-TC.indexOf(a[0]))};
function pyramid(x,cx,top,w,lvl,col){for(let i=0;i<5;i++){x.fillStyle=4-i<=lvl?col:'#3a2c1e';const hw=w*(.14+i*.09),y=top+i*w*.17;x.fillRect(Math.round(cx-hw),Math.round(y),Math.round(hw*2),Math.round(w*.13))}}
function wrap(x,t,max){const out=[];let line='';for(const word of t.split(' ')){const tr=line?line+' '+word:word;if(x.measureText(tr).width>max&&line){out.push(line);line=word}else line=tr}out.push(line);return out.slice(0,2).map((l,i,a)=>i===1&&out.length>2?l.replace(/.{0,2}$/,'…'):l)}
async function makeCard(){const T=PIXLANG.t,c=document.createElement('canvas');c.width=1200;c.height=630;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
 try{await Promise.all(['44px "Press Start 2P"','40px VT323'].map(f=>document.fonts.load(f)))}catch(e){}
 const list=doneList(),n=list.length,tot=[[PIXUI.GEN,A.ach],[ACH,A.ach],[ACH5,AC5()]].reduce((s,[L,h])=>s+Object.keys(L).filter(k=>L!==ACH||k!=='cont'||h.cont).length,0),title=PIXUI.titleOf(n)[1];
 x.fillStyle='#120820';x.fillRect(0,0,1200,630);let r=7;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;for(let i=0;i<70;i++){x.fillStyle=rnd()<.5?'#3a2457':'#5a3d86';const z=rnd()<.8?4:8;x.fillRect(Math.floor(rnd()*300)*4,Math.floor(rnd()*157)*4,z,z)}
 x.fillStyle='#f2d24a';x.fillRect(0,0,1200,12);x.fillRect(0,618,1200,12);x.fillRect(0,0,12,630);x.fillRect(1188,0,12,630);x.fillStyle='#6b4f1f';x.fillRect(12,12,1176,6);x.fillRect(12,612,1176,6);x.fillRect(12,12,6,606);x.fillRect(1182,12,6,606);
 x.textBaseline='alphabetic';x.font='44px "Press Start 2P",monospace';x.fillStyle='#000';x.fillText('PIXEL SURVIVAL',64,100);x.fillStyle='#f2d24a';x.fillText('PIXEL SURVIVAL',60,96);
 try{const K=PIXUI.look().SKIN,p=PIXHERO.picture(K,9);const s=Math.min(320/p.width,400/p.height);x.drawImage(p,60+(320-p.width*s)/2,150+(400-p.height*s)/2,p.width*s,p.height*s)}catch(e){}
 x.font='58px VT323,monospace';x.fillStyle='#fff';x.fillText((PIXSAVE.name||'').slice(0,20),420,180);
 x.font='44px VT323,monospace';x.fillStyle='#f2d24a';x.fillText(T('Title')+': '+T(title),420,232);x.fillStyle='#c9c2d6';x.fillText(n+' / '+tot+' '+T('achievements'),420,280);
 const show=list.slice(0,n>10?9:10);show.forEach((a,i)=>{const bx=420+(i%5)*146,by=310+Math.floor(i/5)*150,col=TIER[TC.indexOf(a[0])]||'#fff';
  x.fillStyle='#000';x.fillRect(bx+4,by+4,136,136);x.fillStyle='#1f1030';x.fillRect(bx,by,136,136);x.fillStyle=col;x.fillRect(bx,by,136,5);x.fillRect(bx,by+131,136,5);x.fillRect(bx,by,5,136);x.fillRect(bx+131,by,5,136);x.fillStyle='rgba(255,255,255,.06)';x.fillRect(bx+5,by+5,126,40);
  pyramid(x,bx+68,by+14,64,TC.indexOf(a[0]),col);x.font='22px VT323,monospace';x.fillStyle='#fff';x.textAlign='center';wrap(x,T(a[1]),124).forEach((l,j)=>x.fillText(l,bx+68,by+96+j*20));x.textAlign='left'});
 if(n>10){const bx=420+4*146,by=460;x.fillStyle='#000';x.fillRect(bx+4,by+4,136,136);x.fillStyle='#f2d24a';x.fillRect(bx,by,136,136);x.fillStyle='#1f1030';x.fillRect(bx+5,by+5,126,126);x.font='48px VT323,monospace';x.fillStyle='#f2d24a';x.textAlign='center';x.fillText('+'+(n-9),bx+68,by+84);x.textAlign='left'}
 if(!n){x.font='34px VT323,monospace';x.fillStyle='#c9c2d6';x.fillText(T('Play with me:'),420,360)}
 x.font='26px VT323,monospace';x.fillStyle='#8f86a3';x.textAlign='center';x.fillText(location.host,220,590);x.textAlign='left';
 const blob=await new Promise(f=>c.toBlob(f,'image/png')),data=c.toDataURL('image/png');let url=location.origin+'/';
 try{if(PIXSAVE.token&&data.length<400000){const o=await PIXSAVE.api('cardAdd',{png:data});if(o&&o.id)url=location.origin+'/s/'+o.id}}catch(e){}
 return{blob,url,data}}
let pic=null,picFor='';
const shareText=()=>{let n=0;for(const[L,h]of[[PIXUI.GEN,A.ach],[ACH,A.ach],[ACH5,AC5()]])for(const k in L)if(isDone(h[k]))n++;const t=PIXUI.titleOf(n)[1],T=PIXLANG.t;return T('I have {} achievements and the title {} in Pixel Survival! Play with me:').replace('{}',n).replace('{}',T(t))};
const card=(n,k,a,s)=>{const l=TC.indexOf(a[0]),id=n+':'+k;return'<div class="card" style="--c:'+(s?'#58e0a0':'#a58552')+'"><div class="row"><svg class="tri" viewBox="0 0 34 30">'+[0,1,2,3,4].map(i=>'<path d="M'+(17-i*3.2)+' '+i*6+'H'+(17+i*3.2)+'L'+(20+i*3.2)+' '+(i*6+5)+'H'+(14-i*3.2)+'Z" fill="'+(4-i<=l?(s?'#58e0a0':'#f2d24a'):'#3a2c1e')+'"/>').join('')+'</svg><b>'+esc(a[0])+'</b></div><span>'+esc(a[1])+(k==='die500'&&!s?' ('+A.deaths+'/500)':'')+'</span>'+
 (s===1?btn('claim','CLAIM '+PIXUI.worth(A,n+k,PAY[a[0]]),'data-v="'+id+'"','go'):s===2?'<button disabled>CLAIMED</button>':a[2]?'<div class="row"><input aria-label="Code" id="a_'+k+'" placeholder="'+(a[2]===2?'number...':'code...')+'" autocomplete="off">'+btn('acode','OK','data-v="'+k+'"','f0 s')+'</div>':'<span class="dim">'+PAY[a[0]]+' coins</span>')+'</div>'};
UI.ach=m=>{if(PIXUI.genCheck(A,chOnes()))save();panel('ACHIEVEMENTS',earned()+'<p>Finish one, then claim its coins here. You have '+coin(A.coins)+'.</p><p>A harder mode pays more: EASY x1, NORMAL x2, HARDCORE x3. Do it again in a harder mode to get the difference.</p><div class="err" id="er">'+(m||'')+'</div>'+['g',4,5].map(n=>{const[L,have]=LISTS[n](),c=PIXUI.CHAPTERS.find(c=>c.n===n);
 return'<h2>'+(n==='g'?'<span>All chapters</span>':'<span>Chapter '+n+'</span>: <span>'+c.name+'</span>')+'</h2><div class="grid">'+Object.entries(L).filter(([k])=>n!==4||k!=='cont'||have.cont).map(([k,a])=>card(n,k,a,have[k])).join('')+'</div>'}).join(''),'menu','wide')};
Object.assign(ACT,{share(v,b){const w=U.querySelector('.sharewith'),m=$('shmsg');w.classList.toggle('hid');b.setAttribute('aria-expanded',!w.classList.contains('hid'));if(w.classList.contains('hid'))return;
  const key=doneList().length+' '+PIXLANG.lang,ready=c=>{const i=w.querySelector('.shpic');i.src=c.data;for(const x of w.querySelectorAll('button'))x.disabled=false;m.textContent=''};
  if(pic&&picFor===key)return ready(pic);m.textContent=PIXLANG.t('Making the picture...');makeCard().then(c=>{pic=c;picFor=key;if(U.contains(w))ready(c)},()=>{m.textContent='';for(const x of w.querySelectorAll('button'))x.disabled=false})},
 shareto(v){const m=$('shmsg');m.textContent='';PIXUI.share(v,shareText(),pic).then(t=>{m.textContent=t?PIXLANG.t(t):''})},
 claim(v){const[n,k]=v.split(':'),[L,have]=LISTS[n]();if(have[k]!==1)return;have[k]=2;pay(PIXUI.worth(A,n+k,PAY[L[k][0]]));delete A.ap[n+k];save();snd(900,.2,'square',1500);keepUI('ach')},
 acode(v){const x=norm($('a_'+v).value);if(v==='phone'?x!==PHONE:H(x)!==SECRET)return err('Wrong code.');got(v);keepUI('ach')}});
/* what happens here (a new class, 500 coins, a code) counts for the achievements of Chapter 4 */
const got5=got;got=id=>{if(Object.hasOwn(ACH5,id))return got5(id);if(!A||A.ach[id]||!Object.hasOwn(ACH,id))return;A.ach[id]=1;save();aq.push(id);popAch()};
return{show,idle:()=>!/^(INPUT|TEXTAREA)$/.test((document.activeElement||{}).tagName)}})(); // idle: no save from another device comes in while the player types
