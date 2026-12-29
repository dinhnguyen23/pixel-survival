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
  (n?'<div class="chips">'+got.map(a=>'<span class="chip" style="--c:'+['#9aa0a6','#58e0a0','#ffb02e','#ff5d8f','#b48cff'][TC.indexOf(a[0])]+'">'+esc(a[1])+'</span>').join('')+'</div>':'<p class="dim">Nothing yet. Finish an achievement below.</p>')+
  '<div class="row share">'+btn('share','SHARE','','go f0')+'</div><div class="row sharewith hid">'+[['facebook','Facebook'],['teams','Teams'],['zalo','Zalo'],['copy','COPY']].map(([k,l])=>btn('shareto',l,'data-v="'+k+'"')).join('')+'</div><p class="dim" id="shmsg" role="status"></p></div>'}
const shareText=()=>{let n=0;for(const[L,h]of[[PIXUI.GEN,A.ach],[ACH,A.ach],[ACH5,AC5()]])for(const k in L)if(isDone(h[k]))n++;const t=PIXUI.titleOf(n)[1],T=PIXLANG.t;return T('I have {} achievements and the title {} in Pixel Survival! Play with me:').replace('{}',n).replace('{}',T(t))};
const card=(n,k,a,s)=>{const l=TC.indexOf(a[0]),id=n+':'+k;return'<div class="card" style="--c:'+(s?'#58e0a0':'#a58552')+'"><div class="row"><svg class="tri" viewBox="0 0 34 30">'+[0,1,2,3,4].map(i=>'<path d="M'+(17-i*3.2)+' '+i*6+'H'+(17+i*3.2)+'L'+(20+i*3.2)+' '+(i*6+5)+'H'+(14-i*3.2)+'Z" fill="'+(4-i<=l?(s?'#58e0a0':'#f2d24a'):'#3a2c1e')+'"/>').join('')+'</svg><b>'+esc(a[0])+'</b></div><span>'+esc(a[1])+(k==='die500'&&!s?' ('+A.deaths+'/500)':'')+'</span>'+
 (s===1?btn('claim','CLAIM '+PIXUI.worth(A,n+k,PAY[a[0]]),'data-v="'+id+'"','go'):s===2?'<button disabled>CLAIMED</button>':a[2]?'<div class="row"><input aria-label="Code" id="a_'+k+'" placeholder="'+(a[2]===2?'number...':'code...')+'" autocomplete="off">'+btn('acode','OK','data-v="'+k+'"','f0 s')+'</div>':'<span class="dim">'+PAY[a[0]]+' coins</span>')+'</div>'};
UI.ach=m=>{if(PIXUI.genCheck(A,chOnes()))save();panel('ACHIEVEMENTS',earned()+'<p>Finish one, then claim its coins here. You have '+coin(A.coins)+'.</p><p>A harder mode pays more: EASY x1, NORMAL x2, HARDCORE x3. Do it again in a harder mode to get the difference.</p><div class="err" id="er">'+(m||'')+'</div>'+['g',4,5].map(n=>{const[L,have]=LISTS[n](),c=PIXUI.CHAPTERS.find(c=>c.n===n);
 return'<h2>'+(n==='g'?'<span>All chapters</span>':'<span>Chapter '+n+'</span>: <span>'+c.name+'</span>')+'</h2><div class="grid">'+Object.entries(L).filter(([k])=>n!==4||k!=='cont'||have.cont).map(([k,a])=>card(n,k,a,have[k])).join('')+'</div>'}).join(''),'menu','wide')};
Object.assign(ACT,{share(v,b){const w=U.querySelector('.sharewith');w.classList.toggle('hid');b.setAttribute('aria-expanded',!w.classList.contains('hid'))},
 shareto(v){const m=$('shmsg');m.textContent='';PIXUI.share(v,shareText()).then(t=>{m.textContent=t||''})},
 claim(v){const[n,k]=v.split(':'),[L,have]=LISTS[n]();if(have[k]!==1)return;have[k]=2;pay(PIXUI.worth(A,n+k,PAY[L[k][0]]));delete A.ap[n+k];save();snd(900,.2,'square',1500);keepUI('ach')},
 acode(v){const x=norm($('a_'+v).value);if(v==='phone'?x!==PHONE:H(x)!==SECRET)return err('Wrong code.');got(v);keepUI('ach')}});
/* what happens here (a new class, 500 coins, a code) counts for the achievements of Chapter 4 */
const got5=got;got=id=>{if(Object.hasOwn(ACH5,id))return got5(id);if(!A||A.ach[id]||!Object.hasOwn(ACH,id))return;A.ach[id]=1;save();aq.push(id);popAch()};
return{show,idle:()=>!/^(INPUT|TEXTAREA)$/.test((document.activeElement||{}).tagName)}})(); // idle: no save from another device comes in while the player types
