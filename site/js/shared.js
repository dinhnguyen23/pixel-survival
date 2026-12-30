/* ===== SCREENS THAT ALL CHAPTERS SHARE =====
   The chapter list, SETTING, HOW TO PLAY, CREDITS, SKIN, the start of a chapter, CHOOSE MODE and PAUSED.
   They look the same everywhere: css/ui.css is the one place for the style.
   A new chapter: add it to CHAPTERS, HOW and CREDITS here, a picture in assets/pics, and its save slot in accounts.js and _worker.js. */
const PIXUI=(()=>{'use strict';
const CHAPTERS=[
 {n:1,page:'chapter-1',name:'Desert Island',pic:'chapter-1.webp'},
 {n:2,page:'chapter-2-3',name:'Contain and sanity',pic:'chapter-2.webp'},
 {n:3,page:'chapter-2-3',name:'The Under World',pic:'chapter-3.webp'},
 {n:4,page:'chapter-4',name:'The haunted school',pic:'chapter-4.webp',account:true},
 {n:5,page:'chapter-5',name:'Step into the Unknown',pic:'chapter-5.webp',account:true}];
const WIN='Hoàng Anh <img src="assets/pics/verified.png" alt="verified" width="18" height="18">';
const CREDITS={
 1:[['Storyline','Đình Nguyên'],['Bosses','Đình Nguyên, Anh Kiệt'],['Characters','Đình Nguyên, Anh Kiệt'],['Fishing idea','Tuấn Ngọc, Hoàng Anh'],['Menu','Đình Nguyên'],['Tester','Đình Nguyên, Hoàng Anh'],['First-winner',WIN]],
 2:[['Storyline','Đình Nguyên'],['Purple Bosses','Hoàng Anh, Tuấn Ngọc'],['Fishlemon','Tuấn Ngọc'],['Entity','Đình Nguyên, Hoàng Anh'],['Ending','Hoàng Anh, Đình Nguyên']],
 3:[['Storyline','Đình Nguyên'],['Fishlemon','Tuấn Ngọc'],['Entity','Đình Nguyên, Hoàng Anh']],
 4:[['Storyline','Đình Nguyên'],['Map','Khánh Chi'],['Boss','Anh Tuấn, Đình Nguyên, Khánh Chi, Anh Dũng'],['Spear of Justice','Đình Nguyên, Ice'],['@$#','Khánh Minh, Tuấn Ngọc']],
 5:[['Storyline','Hoàng Anh'],['Map','Anh Tuấn, Khánh Minh'],['Boss','Đình Nguyên, Ice'],['Anh Bá Khí','Tuấn Ngọc']]};
const FIGHT='Hit: SPACE or the HIT button<br>Dash: Q or SKILL<br>',REST='Pause: ESC or the II button<br>Items: tap the inventory bar, or 1 to 6<br>Music on / off: M</p>',WALK='<p>Move: the joystick. On a computer also W A S D or the arrow keys<br>';
const HOW={
 1:"<p>Chop trees for wood, make a pickaxe, break stone, get rock, make armor, buy a boat from gems you get from the tower, or get the quest from the hermit and talk to the merchant, fight him and the hermit, and do what he says after it.</p><p>I'm not gonna say all =)<br>You can get 2 endings from this!</p>"+WALK+'Action: SPACE or E, or the big button<br>Craft: C or the hammer button<br>Skill: Q &nbsp; Potion: H<br>Items: tap the inventory bar, or 1 to 9<br>Pause: ESC or the II button<br>Music on / off: M</p>',
 2:'<p>Find a way out and fight.</p>'+WALK+FIGHT+REST,
 3:'<p>Kill the Demorgon and try to find a way to the Overworld.</p>'+WALK+FIGHT+'Fish: E (needs the rod) &nbsp; Shoot lemon: R<br>Talk: T or the 💬 button (near a guy)<br>'+REST,
 4:'<p>Search the lockers, the desks and the toilets. Find the key, the code and the spear. Then go to the right hall and beat everybody in there.</p><p>Move: the joystick. On a computer also W A S D or the arrow keys<br>Hit: HIT, right click, or Space<br>Use / open: USE, or E<br>Skill: SKILL, or Q<br>Gun: GUN, or F &nbsp; Grenade: NADE, or C<br>Change weapon: SWAP, or X<br>2 players on one computer: player 1 moves with W A S D, player 2 moves with the arrows and hits with Enter.<br>Chain knife: press HIT to aim, again to throw, again to pull back<br>Health potion: 1 &nbsp; Speed potion: 2<br>Inventory bar: tap a weapon to hold it, tap a potion or a paper to use it</p><p class="dim">Red marks on the floor show where the next attack lands.</p>',
 5:'<p>Beat the <b>Trinity Spawnity</b>: three entities, one after the other. Then your decisions change what happens.</p><p>Move: the joystick. On a computer also W A S D or the arrow keys<br><b>HIT</b>: 1 damage. Button, right click, or Space<br><b>THROW</b>: press to aim, press again to throw the chain knife, press again to pull it back. 1 damage. Button, or T<br><b>DASH</b>: button, or Shift<br>Use / talk: USE, or E<br>Class skill: SKILL, or Q &nbsp; Gun: GUN, or F &nbsp; Grenade: NADE, or C<br>Change weapon: SWAP, or X<br>2 players on one computer: player 1 moves with W A S D, player 2 moves with the arrows and hits with Enter.<br>Health potion: 1 &nbsp; Speed potion: 2</p><p class="dim">Red marks on the floor show where the next attack lands. <b>Time back</b>: when a clock closes around him, he heals the damage from the last 5 seconds.</p>'};
const chapter=n=>CHAPTERS.find(c=>c.n===+n);

/* ---------- skin and settings: one text in the browser for all chapters, and in the player's account ---------- */
const KEY='di_save';
const CODES={BIGUPDATE:'flame',CLUBWORKSHADE:'bat',WINGS:'wings',VENORI:'horns'},SLOTS=['shirt','back','head','eye','hand','hood','pet'];
/* SKIN: who = the picked character ('' = nothing picked yet, 'old0' to 'old3' = a look of the player's own, in SKIN.old),
   its colours, and eq = what is worn. OWN: what the player has. */
function look(){let d=null;try{d=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}d=d||{};
 const S=Object.assign({who:'',wing:'#ffffff',long:0,skirt:0,old:[]},PIXHERO.colours('explorer'),d.SKIN),W=PIXHERO.worn(S);S.eq=Object.fromEntries(SLOTS.map(k=>[k,W[k]||'']));for(const k of['flame','bat','wings','horns'])S[k]=false;
 if(!S.who&&!S.old.length&&!PIXHERO.plain(S))S.old=[mine(S)];
 return{SKIN:S,OWN:Object.assign({flame:false,bat:false,wings:false,horns:false},d.OWN),
  SET:Object.assign({light:1,zoom:1,music:.6},d.SET)}}
const mine=k=>({...Object.fromEntries(PIXHERO.KEYS.map(n=>[n,k[n]])),long:k.long?1:0,skirt:k.skirt?1:0}),same=(a,b)=>JSON.stringify(mine(a))===JSON.stringify(mine(b));
/* 'picked' remembers which settings were chosen in the shared screens. Chapters 4 and 5 kept their own settings before:
   those stay until the player picks something new here. 'at': when the player picked, the newest pick wins between two devices (js/accounts.js) */
function change(f,...names){const d=look();f(d);if(names.length){const p=d.SET.picked=Object.assign({},d.SET.picked);for(const n of names)p[n]=1;d.SET.at=Date.now()}PIXSAVE.look(JSON.stringify(d))}
const four={ // chapters 4 and 5: A is their account. The look is the same as in the other chapters
 wear(A){live=A;settle();let d=look();const p=d.SET.picked||{},K=A.skin,even=(A.rs||0)===(d.SET.reset||0),own=even&&A.own.some(i=>!d.OWN[i]),first=!d.SKIN.in4,custom=first&&!K.who&&!PIXHERO.plain(K)&&!same(K,d.SKIN)&&!d.SKIN.old.some(o=>same(o,K));
  if(first||own){change(x=>{const S=x.SKIN;S.in4=1;if(even)for(const i of A.own)x.OWN[i]=true;
    if(custom){S.old=[...S.old,mine(K)].slice(-OWN_LOOKS);if(!S.who&&PIXHERO.plain(S))Object.assign(S,mine(K))}   // a look made in Chapter 4 is kept, and used when there is no other
    if(first)for(const k of SLOTS)if(!S.eq[k]&&A.eq[k])S.eq[k]=A.eq[k]});d=look()}
  for(const k of['light','zoom','music','shake','sound'])if(p[k])A.set[k]=d.SET[k];
  if(even)for(const k in d.OWN)if(d.OWN[k]&&!A.own.includes(k))A.own.push(k);const S=d.SKIN;A.skin={...mine(S),wing:S.wing,who:PIXHERO.get(S.who)?S.who:''};A.eq={...S.eq}},
 /* start over as a new player: the look stays, the items are gone. at: when. It is in the account too (A.rs), so that items from before do not come back from another device */
 reset(at){change(d=>{for(const i of[...Object.keys(PIXHERO.ITEMS),...Object.keys(d.OWN)])d.OWN[i]=false;for(const k of SLOTS)d.SKIN.eq[k]='';if(PIXHERO.ITEMS[d.SKIN.who])Object.assign(d.SKIN,PIXHERO.colours('explorer'),{who:'explorer',long:0,skirt:0});d.SKIN.in4=1;d.SET.reset=at;d.SET.done={};d.SET.open=0;d.SET.wal={}})},
 put(k,i){change(d=>{d.OWN[i]=true;if(k!=='who')return d.SKIN.eq[k]=i;const h=PIXHERO.get(i);Object.assign(d.SKIN,PIXHERO.colours(i),{who:i,long:h.long?1:0,skirt:h.skirt?1:0})},'who')}};

/* ---------- the modes. A new game asks for one (choose), and a saved game keeps its own. mode() is the one for online games, picked in SETTING on the Home screen ---------- */
const MODES={easy:['EASY','#9aa0a6','Infinite lives, keep gear.',1,1/4],normal:['NORMAL','#2ea043','3 lives, lose gear when you die. More lives cost coins.',2,1/3],hardcore:['HARDCORE','#d63a2f','1 life. Die and that game is deleted.',3,1/2],tester:['TESTER','#e8c04a',"Can't die. Only for trying things out, so no achievements and no coins.",0,0]}; // the last two: how many times the coins of an achievement, and the chance that a monster drops a coin
const LIFE={free:3,packs:[[1,10],[5,45],[10,80]]}; // normal mode in every chapter: the free lives of a new game, and the packs in the shop: [lives, coins]. The 3 is also in the text of MODES here
const DAY=100; // monsters give at most this many coins a day, because some of them come back for ever
const mode=()=>{const m=look().SET.mode;return Object.hasOwn(MODES,m)?m:'normal'};
/* what a mode pays */
const rateText=(k=mode())=>{const r=MODES[k][3];return r?'Achievement coins: x'+r:'Achievement coins: none'},dropText=(k=mode())=>{const r=MODES[k][4];return r?'Coins from monsters: 1 in '+1/r:'Coins from monsters: none'};

/* ---------- achievements of Chapters 4 and 5: a harder mode pays more. The mode is the one of the game that is played, not the one in SETTING.
   A is the account, list its achievements (1 = done, 2 = coins claimed), key = chapter + id. A.am = the best mode so far, A.ap = what is paid already.
   Done again in a harder mode, the difference can be claimed. earn gives true when there is something new. */
const earn=(A,list,key,id,m)=>{const r=m?MODES[m][3]:1,was=A.am[key]||1;if(!list[id]){list[id]=1;if(r>1)A.am[key]=r;return true}if(r<=was)return false;if(list[id]===2)A.ap[key]=was;list[id]=1;A.am[key]=r;return true};
const worth=(A,key,coins)=>coins*((A.am[key]||1)-(A.ap[key]||0));

/* ---------- PURSE: the coins and the extra lives of a player, the same in every chapter ----------
   Most coins are in the account of Chapters 4 and 5 (A.coins). What happens in any chapter is written in SET.wal, which is part of the look:
   one line for each device, [coins found, coins paid, lives bought, lives used, day, coins found on that day]. Only the device itself writes its line and
   the numbers only grow, so two devices can be put together without losing a coin or counting it twice (js/accounts.js, gain).
   A.wl remembers how much of every line is in A.coins already. r: the "start over" that the lines belong to (SET.reset). */
let live=null,mem=null,kept=null,told=0,devId='';
const device=()=>{if(devId)return devId;try{devId=localStorage.getItem('pixdev')||''}catch(e){}if(!/^[a-z0-9]{8}$/.test(devId)){devId=Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>'abcdefghijklmnopqrstuvwxyz0123456789'[v%36]).join('');try{localStorage.setItem('pixdev',devId)}catch(e){}}return devId};
const today=()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()},whole=v=>Number.isFinite(+v)?Math.max(0,Math.floor(+v)):0;
/* fresh: read it again. Otherwise it can be a second old, because the games ask for it all the time */
function purse(fresh){const t=Date.now();if(kept&&!fresh&&t-kept.t<1000)return kept;let S=null;try{S=JSON.parse(PIXSAVE.data('look')).SET}catch(e){}S=S||look().SET;const wal={};for(const k in S.wal||{})if(Array.isArray(S.wal[k]))wal[k]=[0,1,2,3,4,5].map(i=>whole(S.wal[k][i]));
 return kept={t,wal,reset:S.reset||0,A:live||PIXSAVE.four()}}
/* the lines that are not in A.coins yet */
function open4(p,A){const l=A&&A.wl||{},r=l.r||0,had=p.reset===r&&l.d||{},d={};let n=0;if(p.reset<r)return{n,l};for(const k in p.wal){const w=p.wal[k],h=had[k]||[0,0];d[k]=[Math.max(w[0],h[0]),Math.max(w[1],h[1])];n+=d[k][0]-h[0]-d[k][1]+h[1]}return{n,l:{r:p.reset,d:{...had,...d}}}}
function settle(){if(!live)return;const o=open4(purse(true),live);live.coins=Math.max(0,live.coins+o.n);live.wl=o.l}
const coins=()=>{const p=purse();return Math.max(0,(p.A?whole(p.A.coins):0)+open4(p,p.A).n)};
/* extra lives. A.more and A.more5 are the ones that were bought before all chapters shared them */
const stock=()=>{const p=purse();let n=p.A?whole(p.A.more)+whole(p.A.more5):0;for(const k in p.wal)n+=p.wal[k][2]-p.wal[k][3];return Math.max(0,n)};
function put(add,quiet){const p=purse(true),k=device(),w=(p.wal[k]||[0,0,0,0,0,0]).map((v,i)=>v+(add[i]||0));if(add[0]){const d=today();w[5]=(w[4]===d?w[5]:0)+add[0];w[4]=d}
 const wal={...p.wal,[k]:w},d=look();d.SET.wal=wal;if(mem)mem.wal=wal;PIXSAVE.look(JSON.stringify(d),quiet);kept=null;settle()}
/* a monster is beaten at x, y in the picture of the game: 0 or 1 coin. m: the mode of that game */
function drop(m,x,y){if(Math.random()>=MODES[m][4])return false;const p=purse(true),d=today();let n=0;for(const k in p.wal)if(p.wal[k][4]===d)n+=p.wal[k][5];
 if(n>=DAY){if(told!==d){told=d;news(['You found '+DAY+' coins from monsters today. Tomorrow you can find more.'],6)}return false}
 put([1],true);pops.push({x,y,at:performance.now()});return true}
/* the coins that fly up. s: how big a pixel is in that picture */
let pops=[];
function drawDrops(c,s=2){const t=performance.now();pops=pops.filter(p=>t-p.at<1100);if(!pops.length)return;c.save();c.textAlign='left';c.textBaseline='alphabetic';c.font=8*Math.max(1,s*.75)+'px "Press Start 2P",monospace';
 for(const p of pops){const k=(t-p.at)/1100,x=Math.round(p.x)-9*s,y=Math.round(p.y-(8+16*(1-(1-k)*(1-k)))*s),R=(f,a,b,w,h)=>{c.fillStyle=f;c.fillRect(x+a*s,y+b*s,w*s,h*s)};c.globalAlpha=Math.min(1,(1-k)*3);
  R('#0b0610',1,-1,5,9);R('#0b0610',-1,1,9,5);R('#0b0610',0,0,7,7);R('#f2d24a',1,0,5,7);R('#f2d24a',0,1,7,5);R('#fff2a8',1,1,2,3);R('#a8761a',3,2,1,3);R('#c79a3a',5,2,1,3);
  c.fillStyle='#0b0610';for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])c.fillText('+1',x+(10+a)*s,y+(7+b)*s);c.fillStyle='#f2d24a';c.fillText('+1',x+10*s,y+7*s)}c.restore()}
/* every life that was ever bought, in all chapters */
const bought=()=>{const p=purse();let n=p.A?whole(p.A.more)+whole(p.A.more5):0;for(const k in p.wal)n+=p.wal[k][2];return n};
/* ---------- ACHIEVEMENTS FOR EVERY CHAPTER: easy ones, and the titles. They are kept with the ones of Chapter 4 (A.ach), with keys that start with g_.
   The Home screen marks them (js/hub.js) when it shows a screen. A title comes with the number of achievements a player has ---------- */
const GEN={g_ch:['Easy','Finish a chapter'],g_ch1:['Easy','Finish Chapter 1'],g_ch2:['Easy','Finish Chapter 2'],g_ch3:['Easy','Finish Chapter 3'],g_pet:['Easy','Get a pet'],g_life:['Easy','Buy an extra life'],g_c100:['Easy','Have 100 ECOH Coins'],
 g_t1:['Easy','Get the title Explorer'],g_t2:['Normal','Get the title Survivor'],g_all5:['Hard','Finish all 5 chapters'],g_t3:['Hard','Get the title Legend']};
const TITLES=[[0,'Newcomer'],[3,'Explorer'],[10,'Survivor'],[25,'Legend'],[45,'Pixel Master']],TITLE_ACH={g_t1:3,g_t2:10,g_t3:25};
const titleOf=n=>{let t=TITLES[0];for(const x of TITLES)if(n>=x[0])t=x;return t},nextTitle=n=>TITLES.find(x=>x[0]>n)||null;
/* A: the account of Chapters 4 and 5, others: how many achievements of the chapters it has. true when one is new */
function genCheck(A,others){if(!A||!A.ach)return false;const d=progress(true).done,own=A.own||[],have=k=>A.ach[k]===1||A.ach[k]===2;let fresh=false;const mark=k=>{if(!have(k)){A.ach[k]=1;fresh=true}};
 if(d.length)mark('g_ch');for(const n of[1,2,3])if(d.includes(n))mark('g_ch'+n);if(d.length>=CHAPTERS.length)mark('g_all5');
 if(own.some(i=>PIXHERO.ITEMS[i]&&PIXHERO.ITEMS[i][1]==='pet'))mark('g_pet');if(bought()>0)mark('g_life');if(Math.max(coins(),+A.coins||0)>=100)mark('g_c100');
 const n=others+Object.keys(GEN).filter(k=>!TITLE_ACH[k]&&have(k)).length;for(const k in TITLE_ACH)if(n>=TITLE_ACH[k])mark(k);return fresh}
/* the coins and the title of the player who is logged in, for the line under the name on the Home screen. The achievements for every chapter
   that are done but not marked yet count too, on a copy, so the title is the same as in ACHIEVEMENTS */
function standing(){const A={...purse(true).A};A.ach={...A.ach};let five={};try{five=JSON.parse(PIXSAVE.data('ch5')).a||{}}catch(e){}
 const done=(L,own)=>Object.keys(L).filter(k=>(L[k]===1||L[k]===2)&&(!own||!k.startsWith('g_'))).length,n5=done(five);genCheck(A,done(A.ach,true)+n5);
 return{coins:many(coins(),'coin','coins'),title:titleOf(done(A.ach)+n5)[1]}}
/* SHARE. The game page never leaves: Facebook, Teams and Zalo open in a new window. That window is opened at the tap (later a browser blocks it),
   then it gets its address. window.open with 'noopener' gives back nothing, so that is not used: the new window only loses its opener here.
   card: {url: the page of the picture or the game, blob: the picture}. Gives back the text to show under the buttons */
function popup(){let w=null;try{w=window.open('about:blank','_blank','width=640,height=640')}catch(e){}if(w)try{w.opener=null}catch(e){}return w}
function go(w,u){if(!w||w.closed)return false;try{w.location.replace(u);return true}catch(e){return false}}
async function copyPic(blob){try{if(blob&&window.ClipboardItem&&navigator.clipboard&&navigator.clipboard.write){await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);return true}}catch(e){}return false}
const copyText=t=>navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t).then(()=>true,()=>false):Promise.resolve(false);
const phone=()=>matchMedia('(pointer:coarse)').matches&&!!navigator.share;
async function sysShare(text,card){const file=card.blob&&new File([card.blob],'pixel-survival.png',{type:'image/png'}),o={title:'Pixel Survival',text,url:card.url};
 if(file&&navigator.canShare&&navigator.canShare({files:[file]}))o.files=[file];try{await navigator.share(o);return''}catch(e){return e&&e.name==='AbortError'?'':null}}
function share(kind,text,card){card=card||{url:location.origin+'/'};const e=encodeURIComponent,all=text+' '+card.url,blocked='Your browser stopped the new window. Allow pop-ups for this game, or use COPY.',mobile=phone();
 // the picture goes to the clipboard before the new window takes the focus
 const pic=kind==='zalo'&&!mobile?copyPic(card.blob):null,w=kind==='facebook'||kind==='teams'||kind==='zalo'&&!mobile?popup():null;
 return(async()=>{
  if(kind==='facebook')return go(w,'https://www.facebook.com/sharer/sharer.php?u='+e(card.url))?'':blocked;
  if(kind==='teams')return go(w,'https://teams.microsoft.com/share?href='+e(card.url)+'&msgText='+e(text)+'&preview=true')?'':blocked;
  if(kind==='save'){if(!card.blob)return'';const a=el('a',{href:URL.createObjectURL(card.blob),download:'pixel-survival.png'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);return''}
  if(mobile&&kind!=='copy'){const r=await sysShare(text,card);if(r!==null)return r}
  if(kind==='zalo'){const ok=pic&&await pic;if(!go(w,'https://chat.zalo.me/'))return blocked;return ok?'The picture is copied. Paste it in a chat in Zalo, then add the link: {}'.replace('{}',card.url):'Copy this and paste it in Zalo: {}'.replace('{}',all)}
  return(await copyText(all))?'The text is copied.':all})()}
/* ---------- TIPS: one short tip when a player starts a game alone, a new one each time. "Don't show tips again" stops them, SETTING turns them on again ---------- */
const TIPS=['Get a cute pet in the SHOP. It goes on every adventure with you.','Players of your clan join your game without asking.','The kitten and the puppy cost only 50 coins in the SHOP.',
 'In NORMAL mode, extra lives work in every chapter.','A harder mode pays more coins for every achievement.','Monsters drop ECOH Coins: up to 100 a day.',
 'More achievements give you a title: Explorer, Survivor, Legend...','Press M to turn the music on or off.','Play with friends: MULTIPLAYER is on the Home screen.',
 'Got an idea for the game? Write it under CREDITS.','Your account keeps your games, so you can go on from another device.','Share your achievements on Facebook, Teams or Zalo.'];
const tipsOn=()=>!look().SET.notip;
function tip(){try{if(!tipsOn()||window.PIXINTEAM||typeof PIXNET!=='undefined'&&PIXNET.live)return}catch(e){return}let i;
 try{i=localStorage.getItem('pixtip');i=i===null?Math.floor(Math.random()*TIPS.length):(+i+1)%TIPS.length;localStorage.setItem('pixtip',i)}catch(e){i=Math.floor(Math.random()*TIPS.length)}
 const old=document.getElementById('pixtip');if(old)old.remove();const cb=el('input',{type:'checkbox'}),shut=()=>{box.classList.add('out');setTimeout(()=>box.remove(),300)};
 cb.onchange=()=>change(d=>{d.SET.notip=cb.checked?1:0},'notip');
 const box=el('div',{id:'pixtip'},el('div',{className:'ptiphead'},el('b',{textContent:'TIP'}),el('button',{type:'button',className:'ptipx',textContent:'×',title:'Close',onclick:e=>{e.stopPropagation();shut()}})),el('p',{textContent:TIPS[i]}),el('label',{},cb,el('span',{textContent:"Don't show tips again"})));
 box.setAttribute('role','status');for(const t of['pointerdown','pointerup','mousedown','touchstart','click','keydown'])box.addEventListener(t,e=>e.stopPropagation());
 let left=5;const t=setInterval(()=>{if(!box.isConnected)return clearInterval(t);if(!box.matches(':hover')&&!box.contains(document.activeElement)&&--left<=0){clearInterval(t);shut()}},1000);document.body.append(box)}
/* a game alone: the tip waits until the game really runs (the on() of PIXUI.bar: no story, cutscene or menu over it), then one more second.
   Also after a team game had the time to say so */
let tipWait=0;function tipSoon(){clearInterval(tipWait);let n=0;tipWait=setInterval(()=>{n++;const run=games&&games.some(g=>{try{return g.on()}catch(e){return false}});
 if(run&&n>=4||!games&&n>=4||n>300){clearInterval(tipWait);if(run||!games)setTimeout(()=>{if(!games||games.some(g=>{try{return g.on()}catch(e){return false}}))tip()},1000)}},400)}
/* ---------- EFFECTS that every chapter draws the same way ----------
   slash: the swing of a weapon. The blade goes from one side to the other and leaves a trail of wind. g: the canvas (or the pixel painter), x y: the middle,
   a: where it points, r: how far it reaches, p: 0 at the start of the swing and 1 at the end, c: the colour of the blade */
function slash(g,x,y,a,r,p,c='#fff'){const e=k=>k*k*(3-2*k),s=a-1.15,end=s+2.3*e(Math.min(1,p*1.7)),tail=Math.max(s,end-1.7),fade=1-p;if(end<=s+.05||fade<=0)return;const A=g.globalAlpha;
 for(let i=0;i<4;i++){const f=i/4;g.globalAlpha=fade*(1-f)*.85;g.strokeStyle=i?'#cfe8ff':c;g.lineWidth=i?2:4;g.beginPath();g.arc(x,y,r*(1-f*.28),tail+(end-tail)*f*.6,end);g.stroke()}
 g.globalAlpha=fade*.9;g.fillStyle=c;for(let i=0;i<3;i++){const b=end-i*.12;g.fillRect(Math.round(x+Math.cos(b)*r)-2,Math.round(y+Math.sin(b)*r)-2,4-i,4-i)}
 g.globalAlpha=fade*.55;g.strokeStyle='#ffffff';g.lineWidth=2;for(let i=0;i<3;i++){const b=tail+(end-tail)*(.25+i*.28),q=r*(1.14+i*.08);g.beginPath();g.arc(x,y,q,b,b+.3);g.stroke()}
 g.globalAlpha=A}
/* fade: a new room or place comes out of black in 4 steps, like an old game. at: the time of the change (performance.now()) */
function fade(g,w,h,at){const k=(performance.now()-at)/260;if(!(k>=0&&k<1))return;const A=g.globalAlpha;g.globalAlpha=Math.ceil((1-k)*4)/4*.9;g.fillStyle='#05020a';g.fillRect(0,0,w,h);g.globalAlpha=A}
/* ---------- BUTTONS: when a word is too long for its button, the text gets smaller instead of going over the edge ---------- */
function fitButtons(){for(const b of document.querySelectorAll('button,.pb')){if(b.offsetWidth===0||b.querySelector('canvas,svg,img'))continue;const t=b.textContent;
 if(b.dataset.ft!==undefined&&b.dataset.ft!==t){b.style.fontSize='';delete b.dataset.ft}if(b.scrollWidth<=b.clientWidth+1)continue;
 for(let n=0;n<8&&b.scrollWidth>b.clientWidth+1;n++){const z=parseFloat(getComputedStyle(b).fontSize);if(!(z>11))break;b.style.fontSize=(z*.9).toFixed(1)+'px'}b.dataset.ft=t}}
setInterval(fitButtons,600);addEventListener('resize',()=>{for(const b of document.querySelectorAll('[data-ft]')){b.style.fontSize='';delete b.dataset.ft}fitButtons()});
/* buy a pack of lives */
function buy(n){const k=LIFE.packs.find(p=>p[0]===+n);if(!k||coins()<k[1])return false;put([0,k[1],k[0]]);return true}
const poor=()=>coins()<LIFE.packs[0][1]&&!stock();
/* a game has no lives of its own left: take one extra life. false: there is none */
function life(){purse(true);if(!stock())return false;put([0,0,0,1]);return true}
/* the number to show: the lives of the game and the extra ones */
const total=own=>own+stock();
/* the count at the top right, the same in every chapter. k: the mode of the game, own: its own lives (Infinity or -1 = endless) */
const lifeCount=(k,own)=>own<0||own===Infinity?'∞':String(k==='normal'?total(own):own);
function counter(icon,name){const n=el('span',{className:'pcount'}),num=el('b');n.innerHTML=ICON[icon];n.append(num);n.setAttribute('role','img');let was;return{n,set(t){if(t!==was){num.textContent=was=t;n.setAttribute('aria-label',name(t))}}}}
const lifeBox=()=>counter('heart',t=>'Lives '+t);
/* the same count for a start screen, below the language buttons */
const corner=(k,own)=>{const c=lifeBox();c.set(lifeCount(k,own));c.n.classList.add('pcorner');return c.n};
const many=(n,one,more)=>n+' '+(n===1?one:more);
const packText=([n,c])=>many(n,'LIFE','LIVES')+': '+many(c,'COIN','COINS');
const newLives=n=>'You have '+many(+n,'new life','new lives')+'!';
/* the packs as buttons. done: what happens after one is bought */
const packs=done=>el('div',{className:'ppacks'},...LIFE.packs.map(k=>{const b=button(packText(k),()=>{if(buy(k[0]))done(k[0])});b.disabled=coins()<k[1];return b}));
const purseText=()=>el('span',{className:'pcoins',textContent:many(coins(),'coin','coins')});
const bank=()=>el('div',{className:'pbank'},el('span',{className:'plive',textContent:'Extra lives: '+stock()}),purseText());
const LIVES_NOTE='Extra lives work in every chapter in NORMAL mode. They are used when the lives of your game are gone.';
function lives(onBack,msg=''){screen('BUY LIVES',[bank(),el('p',{className:'dim',textContent:LIVES_NOTE}),packs(n=>lives(onBack,newLives(n))),el('p',{className:'pmsg',textContent:msg,role:'status'}),...(coins()<LIFE.packs[0][1]?[el('p',{className:'dim',textContent:EARN})]:[])],onBack)}
const EARN='Beat monsters in any chapter to find coins.';
/* chapters 1 to 3 in normal mode: no lives left. The game waits here, also when the player comes back later. go: play on, fresh: delete this game */
function out(n,{go,fresh}){const again=()=>out(n,{go,fresh});if(life()){close();return go()}
 screen('NO LIVES LEFT',[bank(),el('p',{className:'plast',textContent:'Buy lives to play on:'}),packs(again),el('p',{className:'dim',textContent:EARN+' A new game has '+LIFE.free+' lives again, and you keep your coins.'}),
  button('NEW GAME',()=>{screen('START A NEW GAME?',[el('p',{className:'plast',textContent:'Your old game is deleted. You keep your coins.'}),button('NEW GAME',fresh,'go')],again);layer.className='over'}),button('HOME',home),...(PIXSAVE.name?[el('p',{className:'dim',textContent:'Your game is saved.'})]:guest())],null);layer.className='over'}
/* a short text at the bottom of the screen */
function news(lines,sec){const o=document.getElementById('pixnews');if(o)o.remove();const p=el('p',{id:'pixnews'},...lines.map(t=>el('span',{textContent:t})));p.setAttribute('role','status');document.body.append(p);setTimeout(()=>p.remove(),sec*1000)}

/* ---------- screens that belong together have tabs. nav(tab, back) opens one: js/menu.js and js/hub.js set it ---------- */
const TABS={shop:[['shop','ITEMS AND LIVES'],['classes','CLASSES']]};let nav=null;
const row=(list,now,f)=>{const r=el('div',{className:'ptabs'},...list.map(([k,t])=>{const b=button(t,()=>f(k),k===now?'on':'');b.setAttribute('aria-pressed',k===now);return b}));r.style.setProperty('--n',list.length);return r};
const tabs=(group,now)=>row(TABS[group],now,k=>k!==now&&nav(k,back));

/* ---------- the layer that holds these screens ---------- */
let layer=null,back=null;
const el=(t,p={},...k)=>{const e=document.createElement(t);Object.assign(e,p);e.append(...k);return e};
const button=(t,f,c='')=>el('button',{type:'button',textContent:t,className:'pb '+c,onclick:e=>{e.stopPropagation();f(e.currentTarget)}});
/* the language buttons go into the screen while it is open: they scroll with it and never cover the page or its scrollbar */
let langHome=null;const lang=()=>document.getElementById('pixlang');
function close(){const b=lang();if(layer&&b&&b.parentElement===layer&&langHome)langHome.append(b);if(layer)layer.remove();layer=null;back=null}
/* title, parts of the screen, what BACK does, the word on that button */
function screen(title,parts,onBack,word='BACK',cls=''){close();back=onBack||null;const box=el('div',{className:'pbox '+cls});if(title)box.append(el('h2',{textContent:title}));box.append(...parts);
 if(onBack)box.append(button(word,()=>back&&back(),'pback'));layer=el('div',{id:'pixui'},box);layer.setAttribute('role','dialog');
 for(const t of['pointerdown','pointerup','mousedown','touchstart','click'])layer.addEventListener(t,e=>e.stopPropagation());
 document.body.append(layer);{const b=lang();if(b){if(b.parentElement!==layer)langHome=b.parentElement;layer.append(b)}}const f=layer.querySelector('.go')||layer.querySelector('button');if(f&&matchMedia('(hover:hover)').matches)f.focus({preventScroll:true});return box}
addEventListener('keydown',e=>{if(!layer||document.getElementById('pixsave'))return;const k=e.key.toLowerCase();
 e.stopImmediatePropagation();if(e.target.tagName==='INPUT'&&e.target.type!=='range'){if(k==='enter'){const g=layer.querySelector('.pcode button');if(g)g.click()}return}
 if(k==='escape'){e.preventDefault();if(back&&!e.repeat)back();return}
 if(k.startsWith('arrow')&&e.target.type!=='range'){const l=[...layer.querySelectorAll('button')],i=l.indexOf(document.activeElement);e.preventDefault();l[(i+(k==='arrowup'||k==='arrowleft'?-1:1)+l.length)%l.length].focus()}},true);

/* ---------- SETTING ---------- */
/* get(name), set(name, value), more: also the ones only Chapters 4 and 5 have */
function settings(m,onBack){const line=(t,x)=>el('label',{className:'prow'},el('span',{textContent:t}),x),range=(k,a,b)=>{const i=el('input',{type:'range',min:a,max:b,step:.05});i.value=m.get(k);i.oninput=()=>m.set(k,+i.value);return i};
 const tick=k=>{const b=button('',()=>{m.set(k,!m.get(k));paint()},'ptick'),paint=()=>{const on=m.get(k);b.textContent=on?'ON':'OFF';b.setAttribute('aria-pressed',on)};paint();return b},parts=m.home&&PIXNET.on?[modeBox()]:[];parts.push(line('LIGHT',range('light',.6,1.5)),line('ZOOM IN',range('zoom',.8,1.5)),line('MUSIC',range('music',0,1)));
 if(typeof PIXMUSIC!=='undefined')parts.push(el('p',{className:'dim mstat'}));
 {const b=button('',()=>{change(d=>{d.SET.notip=tipsOn()?1:0},'notip');p()},'ptick'),p=()=>{const on=tipsOn();b.textContent=on?'ON':'OFF';b.setAttribute('aria-pressed',on)};p();parts.push(line('TIPS',b))}
 if(m.more){if(m.home)parts.push(el('h3',{textContent:'Only in Chapters 4 and 5'}));parts.push(line('SCREEN SHAKE',tick('shake')),line('SOUND',tick('sound')))}
 parts.push(el('h3',{textContent:'PET'}),...petBox(()=>{const y=layer&&layer.scrollTop;settings(m,onBack);if(layer&&y)layer.scrollTop=y}));
 parts.push(el('h3',{textContent:'MOVING'}),el('p',{textContent:'Use the joystick on the screen. On a computer, W A S D and the arrow keys work too, in every chapter.'}));screen('SETTING',parts,onBack)}
function modeBox(){const box=el('div',{className:'pmodebox'}),paint=()=>{const now=mode();box.replaceChildren(el('h3',{textContent:'MODE FOR MULTIPLAYER'}),el('div',{className:'pmodes'},...Object.entries(MODES).map(([k,[n,c]])=>{const b=el('button',{type:'button',className:'pmode'+(k===now?' on':''),onclick:()=>{change(d=>{d.SET.mode=k},'mode');paint();box.querySelector('.on').focus({preventScroll:true})}},el('b',{textContent:n}));b.style.setProperty('--c',c);b.setAttribute('aria-pressed',k===now);return b})),el('p',{textContent:MODES[now][2]}),el('p',{className:'pcoins',textContent:rateText()}),el('p',{className:'pcoins',textContent:dropText()}),el('p',{className:'dim',textContent:'For all other games, you choose the mode when you start a new game.'}))};paint();return box}
/* ---------- THE PET: does it follow me, and which one. In SETTING, and on its own screen from PAUSED ----------
   It is the same as on the SKIN screen: the pet that is worn in the look. again(): draw the screen again */
function petBox(again){const d=look(),own=Object.keys(PIXHERO.ITEMS).filter(i=>PIXHERO.ITEMS[i][1]==='pet'&&d.OWN[i]),now=own.includes(d.SKIN.eq.pet)?d.SKIN.eq.pet:'',row=(t,x)=>el('label',{className:'prow'},el('span',{textContent:t}),x);
 if(!own.length)return[row('PET',el('span',{className:'dim',textContent:'No pet yet. Visit the SHOP.'}))];
 const wear=id=>{change(x=>{x.SKIN.eq.pet=id;if(id)x.SET.lastpet=id},'who');if(live)four.wear(live);if(PIXSAVE.relook)PIXSAVE.relook();again()};
 const t=button(now?'ON':'OFF',()=>wear(now?'':own.includes(d.SET.lastpet)?d.SET.lastpet:own[0]),'ptick');t.setAttribute('aria-pressed',!!now);
 const parts=[row('PET FOLLOWS ME',t)];
 if(own.length>1||!now)parts.push(el('div',{className:'pacc ppets'},...own.map(i=>{const b=button(PIXHERO.ITEMS[i][0],()=>wear(i),i===now?'go':'');b.prepend(PIXHERO.petPic(i,2));b.setAttribute('aria-pressed',i===now);return b})));
 return parts}
const petScreen=onBack=>{const again=()=>petScreen(onBack);screen('PET',petBox(again),onBack)};
/* the settings of the Home screen: for every chapter */
function homeSettings(onBack){settings({home:true,more:true,get:k=>({shake:true,sound:true,...look().SET})[k],set:(k,v)=>change(d=>{d.SET[k]=v;if(k==='music')d.SET.mute=0},k)},onBack)}
/* the settings inside a chapter: 1 to 3 work on their own SET, 4 and 5 on their account */
const gameSettings=(SET,changed,onBack)=>settings({get:k=>SET[k],set(k,v){SET[k]=v;(SET.picked=SET.picked||{})[k]=1;SET.at=Date.now();if(k==='music')SET.mute=0;changed(k)}},onBack);
const fourSettings=(set,changed,onBack)=>settings({more:true,get:k=>set[k],set(k,v){set[k]=v;change(d=>{d.SET[k]=v},k);changed()}},onBack);

/* ---------- HOW TO PLAY and CREDITS ---------- */
const head=c=>el('h3',{},el('span',{textContent:'Chapter '+c.n}),': ',el('span',{textContent:c.name}));
function how(n,onBack){const c=chapter(n),text=el('div',{className:'ptext',innerHTML:HOW[n]});screen('HOW TO PLAY',[head(c),text],onBack)}
const RULES=['Items are 2D, so check again before you publish. Use one plain colour behind the picture (that colour is cut off).', 'Items go off sale after 1 year. Buying more than 15 items a day can give +1 ban point.', 'Inappropriate items are deleted (+1 ban point). Publishing the same item more than 2 times deletes the copies (+1 ban point).', 'When you change your username, use the new one to log in. Profanity in your name: +5 ban points and it becomes ####.', 'Bad words in chat and spamming more than 5 times become ####. Bullying, or getting #### too much: +2 ban points.', 'Reports get checked—true: +1 ban point; false: the reported user gets 1 good point and the reporter gets 1 ban point. Reporting more than 5 people a day: +2 ban points.', 'No dating, personal questions, bullying, scamming, hating, vote begging, or pretending to be famous (+2 ban points). Do not bother people because of their age.', 'No scamming for real goods, no sending users off the platform, and no links in your description.', 'No supporting terrorism, no racism, no hurting people in real life, and no leaking personal information.'];
/* how to play together: short steps, for every chapter */
const TEAM=['Log in on the Home screen.','Press MULTIPLAYER.','Join a game from the list, or press PLAY WITH FRIENDS to invite friends or your clan.','In the waiting room, the player who made it presses START GAME.','When somebody asks to come in, press LET IN or NO. With no answer they come in by themselves. Players of your clan come in without asking.','When one player finishes a chapter, the whole team goes on to the next one.'];
function howAll(onBack,n='multi'){const top=row([['multi','MULTIPLAYER'],...CHAPTERS.map(c=>[c.n,'Chapter '+c.n]),['rules','RULES']],n,k=>howAll(onBack,k));top.classList.add('phowtabs'); // MULTIPLAYER first and shown first; every tab on one line
 screen('HOW TO PLAY',n==='multi'?[top,el('h3',{textContent:'PLAY TOGETHER'}),el('ol',{className:'prules'},...TEAM.map(r=>el('li',{textContent:r}))),el('p',{className:'dim',textContent:'More players: more monsters and more to collect, and monsters have more health. It changes by itself when somebody comes in or leaves.'})]:n==='rules'?[top,el('h3',{textContent:'RULES FOR PIXEL SURVIVAL'}),el('ol',{className:'prules'},...RULES.map(r=>el('li',{textContent:r})))]:[top,head(chapter(n)),el('div',{className:'ptext',innerHTML:HOW[n]})],onBack,'BACK','mid');layer.querySelector('.ptabs .on').focus({preventScroll:true})}
const MAIL='pixelsurvivalbusiness@gmail.com'; // the developers' contact address, shown in CREDITS
function credits(onBack){const list=el('div',{className:'pcred'},...CHAPTERS.map(c=>el('section',{},head(c),...CREDITS[c.n].map(r=>el('div',{className:'prow'},el('span',{textContent:r[0]+':'}),el('b',{innerHTML:r[1]})))))),
 p=PIXHERO.picture(look().SKIN,5),wall=ideas(),s=el('button',{type:'button',className:'pposter',onclick:()=>{wall.scrollIntoView({behavior:'smooth',block:'start'});const t=wall.querySelector('textarea');if(t)t.focus({preventScroll:true})}},el('b',{textContent:'PIXEL SURVIVAL'}),p,el('b',{textContent:'NEEDS YOU'}));
 s.title='Write your idea for the game';list.append(s);screen('CREDITS',[list],onBack,'BACK','wide').append(contact(),wall)}
const contact=()=>{const a=el('a',{href:'mailto:'+MAIL,textContent:MAIL});a.dataset.raw=1;return el('section',{className:'pideas pcontact'},el('h3',{textContent:'CONTACT THE DEVELOPERS'}),el('p',{},a),el('p',{className:'dim',textContent:'Write ideas for a new game'}))};
/* ---------- IDEAS: what players write under CREDITS (the ideas in _worker.js). Everybody reads them, players who are logged in write one ---------- */
const IDEA_ERR={short:'Write a little more.',rude:'There are bad words, a link, an email or a phone number in it.',same:'You wrote that already.',slow:'You wrote a lot. Try again later.',out:'Log in to write an idea.',no:'Only admins can do that.',net:'No connection. Try again.'};
async function ideaCall(path,body={}){if(typeof PIXSAVE==='undefined'||!PIXSAVE.online)throw Object.assign(new Error('off'),{code:'off'});if(PIXSAVE.token)return PIXSAVE.api(path,body);
 let r,o;try{r=await fetch(window.PIXSERVER+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});o=await r.json()}catch(e){throw Object.assign(new Error('net'),{code:'net'})}if(!r.ok)throw Object.assign(new Error(o.error),{code:o.error});return o}
const day=t=>{const d=new Date(t),z=n=>String(n).padStart(2,'0');return z(d.getDate())+'/'+z(d.getMonth()+1)+'/'+d.getFullYear()+' '+z(d.getHours())+':'+z(d.getMinutes())};
function ideas(){const box=el('section',{className:'pideas'}),list=el('div',{className:'plist'}),msg=el('p',{className:'pmsg',role:'status'}),more=button('MORE',()=>load(more.dataset.n),'');more.hidden=true;let admin=false;
 const say=e=>{msg.textContent=IDEA_ERR[e&&e.code]||IDEA_ERR.net};
 const row=r=>{const t=el('p',{className:'ptext',textContent:r.text}),b=el('div',{className:'pidea'},el('div',{className:'phead2'},el('b',{textContent:r.name}),el('span',{className:'dim',textContent:day(r.at)+(r.ed?' (edited)':'')})),t);
  b.querySelectorAll('b,.ptext').forEach(x=>x.dataset.raw=1);const acts=[];
  if(admin)acts.push(button('EDIT',()=>{const i=el('textarea',{maxLength:500,value:r.text});i.dataset.raw=1;const ok=button('SAVE',async()=>{try{await ideaCall('ideaEdit',{id:r.id,text:i.value});load(0)}catch(e){say(e)}},'go');t.replaceWith(i);ok.classList.add('s');i.after(ok)},'s'));
  if(admin||r.mine)acts.push(button('DELETE',async x=>{if(!x.dataset.sure){x.dataset.sure=1;x.textContent='SURE?';return}try{await ideaCall('ideaDel',{id:r.id});load(0)}catch(e){say(e)}},'s'));
  if(acts.length)b.append(el('div',{className:'pwb'},...acts));return b};
 async function load(skip){skip=+skip||0;try{const o=await ideaCall('ideas',{skip});admin=o.admin;if(!skip)list.replaceChildren();if(!o.list.length&&!skip)list.append(el('p',{className:'dim',textContent:'No ideas yet. Be the first!'}));list.append(...o.list.map(row));more.hidden=!o.next;more.dataset.n=o.next;
  form.hidden=!o.me;note.hidden=o.me}catch(e){if(e.code==='off'){box.hidden=true;return}say(e)}}
 const text=el('textarea',{maxLength:500,rows:3,placeholder:'Write your idea, a suggestion or what you want to add to the game...'}),send=button('SEND',async()=>{const v=text.value.trim();if(v.length<3)return say({code:'short'});send.disabled=true;
  try{await ideaCall('ideaAdd',{text:v});text.value='';msg.textContent='Thank you! Your idea is in the list.';load(0)}catch(e){say(e)}finally{send.disabled=false}},'go'),form=el('div',{className:'pform'},text,send),note=el('p',{className:'dim',textContent:'Log in to write an idea.'});
 text.dataset.raw=1;form.hidden=true;note.hidden=true;box.append(el('h3',{textContent:'IDEAS FROM PLAYERS'}),el('p',{className:'dim',textContent:'Your ideas help us make the game. Everybody can read them.'}),form,note,msg,list,more);load(0);return box}

/* ---------- locked chapters. NOW ALL CHAPTERS ARE OPEN: no line in CHAPTERS has lock:true.
   A chapter with lock:true opens when any chapter without it is finished, in any mode ----------
   SET.done = the finished chapters, SET.open = this player already played Chapter 4 or 5 when the locks came. Both are in the look, so they sync with the account */
const FREE=CHAPTERS.filter(c=>!c.lock);
// plain: only what is written down, without a look at the saves
function progress(plain){let S=null;try{S=JSON.parse(PIXSAVE.data('look')).SET}catch(e){}S=S||look().SET;const had=S.done||{},done=CHAPTERS.map(c=>c.n).filter(n=>had[n]);let all=!!S.open;
 const open=n=>all||!chapter(n).lock||FREE.some(c=>done.includes(c.n)),shut=()=>CHAPTERS.map(c=>c.n).filter(n=>!open(n));
 // still shut, but there is a save of Chapter 4 or 5: it is from before the locks, so both stay open
 if(!plain&&shut().length){const p=PIXSAVE.past(),more=p.done.filter(n=>!had[n]),old=p.five||p.four;if(old||more.length){change(d=>{d.SET.done={...d.SET.done};for(const n of more)d.SET.done[n]=1;if(old)d.SET.open=1});done.push(...more);all=old}}
 return{done,all,open,shut:shut(),text:'Finish 1 of Chapters 1 to 3'}}
/* chapter n is finished. SET: the settings in the memory of that chapter. wait: seconds until the ending is over and the news can show */
function finish(n,SET,wait=0){const net=typeof PIXNET!=='undefined'&&PIXNET.live;if(net&&n<5)net.next(n+1,Math.max(8,wait+4)); // playing together: the whole team goes on
 const was=progress(true);progress();SET.done={...SET.done,[n]:1};if(was.done.includes(n))return;change(d=>{d.SET.done={...d.SET.done,[n]:1}});
 const now=progress(),fresh=now.all?[]:was.shut.filter(k=>now.open(k));if(!fresh.length)return;
 setTimeout(()=>news(['Chapters 4 and 5 are open now!'],9),wait*1000)}
/* the buttons that start a game for many players, for MULTIPLAYER and TEAM UP. A locked chapter shows its lock */
const starts=(go,again)=>{const p=progress();return CHAPTERS.map(c=>{const b=button('Chapter '+c.n,p.open(c.n)?x=>go(c.n,x):()=>locked(c.n,again,{why:'online'}),p.open(c.n)?'go':'pshut');if(!p.open(c.n))b.insertAdjacentHTML('afterbegin',LOCK);return b})};
/* the screen of a locked chapter. why: 'invite' = a friend calls, 'online' = PLAY ONLINE and TEAM UP. login: what LOG IN does for a player who is not logged in */
function locked(n,onBack,{why='',word='BACK',login}={}){const p=progress(),c=chapter(n);
 screen(why==='online'?'MULTIPLAYER':'',[...(why==='online'?[]:[title(c)]),el('div',{className:'plock',innerHTML:LOCK}),
  el('p',{className:'plast',textContent:why==='invite'?'Your friend invites you to play Chapter '+n+', but it is still locked for you.':why==='online'?'Chapter '+n+' is still locked for you, online too.':'This chapter is still locked.'}),
  el('p',{className:'pmsg',textContent:p.text}),el('div',{},...FREE.map(f=>{const ok=p.done.includes(f.n);return el('div',{className:'prow'},el('span',{},el('span',{textContent:'Chapter '+f.n}),': ',el('span',{textContent:f.name})),el('b',{className:ok?'pdone':'dim',textContent:ok?'FINISHED':'NOT FINISHED'}))})),
  ...(why==='invite'?[el('p',{className:'dim',textContent:'Ask your friend for a new invite when it is open.'})]:[]),
  ...(login&&!PIXSAVE.name?[el('p',{className:'dim',textContent:'Did you open it before? Then log in.'}),button('LOG IN / REGISTER',login,'go')]:[])],onBack,word)}
/* in Chapters 4 and 5: their menu shows only when the lock is open. blank: empties the screen, go: into the online game of an invite link */
function gate(n,{UI,blank,go}){const menu=UI.menu;let shut=false;const call=/^#play$/.test(location.hash)?'invite':/^#new$/.test(location.hash)?'online':'';
 UI.menu=m=>{if(!PIXSAVE.name||progress().open(n)){if(shut){shut=false;close()}return menu(m)}shut=true;blank();locked(n,home,{word:'HOME',why:call})};
 return{go(){if(progress().open(n))go()},again(){if(shut&&progress().open(n)){UI.menu();go()}}}}

/* ---------- MULTIPLAYER: the games that go on now, and new ones. go(code, make) opens the chapter (js/menu.js) ----------
   There is no code to type: a player picks a game in the list and asks to come in. The players of that game decide (js/online.js) */
function online(onBack,go){const msg=el('p',{className:'pmsg',role:'status'}),list=el('div',{className:'pmen pgames'},el('p',{className:'dim',textContent:'One moment...'}));let clock=0,turn=0;
 const raw=(t,p)=>{const e=el(t,p);e.dataset.raw=1;return e},stop=()=>{clearInterval(clock);clock=0};
 const fill=async()=>{const t=++turn;if(!list.isConnected&&t>1)return stop();try{const l=await PIXNET.games();if(t!==turn||!list.isConnected)return;
  l.sort((a,b)=>(b.c|0)-(a.c|0)); // games with somebody of my clan first: I come in without a question
  list.replaceChildren(...(l.length?l.map(g=>el('div',{className:'pman'},el('div',{className:'pwho'},el('span',{},raw('b',{textContent:g.name}),...(g.c?[el('span',{className:'pclan',textContent:'your clan'})]:[]),el('span',{className:'dim'},el('span',{textContent:'Chapter '+g.ch}),' · ',el('span',{textContent:g.p+' / '+PIXNET.CAP+' players'}),...(g.w?[' · ',el('span',{textContent:'waiting room'})]:[])))),
   g.p>=PIXNET.CAP?el('span',{className:'dim',textContent:'FULL'}):button('JOIN GAME',()=>{stop();if(g.w&&typeof PIXPLAYERS!=='undefined')PIXPLAYERS.wait(g.code,{back:again});else go(g.code,false)},'go'))):[el('p',{className:'dim',textContent:'Nobody plays together right now. Start a game below!'})]));msg.textContent=''}
  catch(e){if(t===turn&&list.isConnected){list.replaceChildren();msg.textContent=PIXNET.why(e)}}};
 const pvp=button('',()=>{change(x=>{x.SET.pvp=x.SET.pvp!==true});paint()},'ptick ppvp'),paint=()=>{const on=look().SET.pvp===true;pvp.textContent=on?'ON':'OFF';pvp.setAttribute('aria-pressed',on)};paint();
 const again=()=>online(onBack,go);
 screen('MULTIPLAYER',[el('p',{textContent:'Play together, up to '+PIXNET.CAP+' players, each on their own phone or computer. Pick a game in the list and ask to come in, or start your own game.'}),
  button('PLAY WITH FRIENDS',()=>{stop();nav('team',again)},'go'),el('p',{className:'dim',textContent:'Invite friends who are online or your whole clan. You wait for them in a waiting room and start when you want.'}),
  el('h3',{textContent:'GAMES RIGHT NOW'}),list,msg,button('REFRESH',fill),
  el('h3',{textContent:'START A NEW GAME'}),el('div',{className:'ponline'},...starts(n=>{stop();const c=PIXNET.code(n);if(typeof PIXPLAYERS!=='undefined')PIXPLAYERS.wait(c,{host:true,back:again});else go(c,true)},again)), // a new game opens the waiting room first: the host presses START GAME
  el('label',{className:'prow'},el('span',{textContent:'PVP in games you start: players can hurt each other. Only the host can turn it on or off.'}),pvp),
  el('p',{className:'dim',textContent:'Everybody who is logged in sees your game in this list. When somebody asks to come in, the player who is in the game the longest can say no. The game goes on when you leave, and when one player finishes a chapter, the whole team goes on to the next one. More players: more monsters and more to collect, and monsters have more health. Games are not saved, but you keep your coins and achievements. The mode is the one from SETTING.'})],()=>{stop();onBack()});
 fill();clock=setInterval(()=>{if(document.hidden)return;if(!list.isConnected)return stop();fill()},5000)}

/* ---------- SKIN: pick a character, or make an own look from colours. It is the same one in every chapter ----------
   SKIN.old has the own looks, at most OWN_LOOKS. A colour picked while a ready-made character is on starts a new own look, so no saved look is changed by accident */
const OWN_LOOKS=4,PAL=['#e63946','#f4a261','#f2d24a','#2ea043','#2f6fb0','#6a2fa8','#e87fb0','#ffffff','#9aa0a6','#222222','#5c3a22','#4a3018','#ffe0c2','#f2c396','#d9a066','#a8703f','#6b4226','#3b2412'];
function skin(onBack,msg='',more){const d=look(),S=d.SKIN,twin=S.old.findIndex(o=>same(o,S)),now=PIXHERO.get(S.who)||/^old/.test(S.who)&&S.old[S.who[3]]?S.who:twin>=0?'old'+twin:'explorer',mineAt=/^old/.test(now)?+now[3]:-1;
 const again=(m,focus)=>{const y=layer.scrollTop;skin(onBack,m,more);layer.scrollTop=y;const f=focus&&layer.querySelector(focus);if(f)f.focus({preventScroll:true})};
 const h=PIXHERO.get(now),K=h?{...PIXHERO.colours(now),long:h.long,skirt:h.skirt}:mine(S.old[mineAt]);
 const edit=(f,focus)=>{if(mineAt<0&&S.old.length>=OWN_LOOKS)return again('You have '+OWN_LOOKS+' looks of your own. Pick one of them below to change it.',focus);
  change(x=>{const o=mine(K),n=mineAt<0?x.SKIN.old.length:mineAt;f(o);x.SKIN.old=[...x.SKIN.old];x.SKIN.old[n]=mine(o);Object.assign(x.SKIN,mine(o),{who:'old'+n})},'who');again(mineAt<0?'This is a new look of your own now.':'',focus)};
 const line=([k,t])=>{const wing=k==='wing',now=(wing?S.wing:K[k])||'',r=el('div',{className:'pcolours'},...PAL.map((c,i)=>{const id='c-'+k+i,b=el('button',{type:'button',id,className:'psw'+(now.toLowerCase()===c?' on':''),onclick:()=>wing?(change(x=>{x.SKIN.wing=c},'who'),again('','#'+id)):edit(o=>{o[k]=c},'#'+id)});b.style.background=c;b.setAttribute('aria-label','Colour '+(i+1));b.setAttribute('aria-pressed',now.toLowerCase()===c);return b}));
  r.setAttribute('role','group');r.setAttribute('aria-label',t);return el('div',{},el('span',{className:'dim',textContent:t}),r)};
 const flip=(k,on,off)=>{const b=button(K[k]?on:off,()=>edit(o=>{o[k]=o[k]?0:1},'#f-'+k));b.id='f-'+k;return b};
 const card=(id,name,K)=>{const b=el('button',{type:'button',className:'phero'+(id===now?' on':''),onclick:()=>{change(x=>{Object.assign(x.SKIN,mine(K),{who:id})},'who');again('','.phero.on')}},PIXHERO.picture({...K,who:id,eq:{...S.eq,pet:''},wing:S.wing},4),el('b',{textContent:name}));b.setAttribute('aria-pressed',id===now);return b};
 const parts=[el('div',{className:'pmaker'},el('div',{className:'pview'},PIXHERO.picture({...K,who:h?now:'',eq:S.eq,wing:S.wing},6,true)),
   el('div',{className:'prows'},...[['shirt','Shirt'],['pants',K.skirt?'Skirt':'Pants'],['hair','Hair'],['skin','Skin'],['backpack','Backpack'],...(d.OWN.wings?[['wing','Wings']]:[])].map(line))),
  el('p',{className:'pmsg',textContent:msg,role:'status'}),
  el('div',{className:'ptwo'},flip('skirt','WEAR PANTS','WEAR A SKIRT'),flip('long','SHORT HAIR','LONG HAIR')),
  el('h3',{textContent:'Characters'}),
  el('div',{className:'pheroes'},...S.old.map((o,i)=>card('old'+i,S.old.length>1?'My own look '+(i+1):'My own look',o)),...Object.entries(PIXHERO.HEROES).filter(([id])=>!PIXHERO.ITEMS[id]||d.OWN[id]).map(([id,h])=>card(id,h.n,{...PIXHERO.colours(id),long:h.long,skirt:h.skirt})))];
 const have=Object.keys(PIXHERO.ITEMS).filter(i=>d.OWN[i]),extra=more?more(again):[],lists=[['Pets',have.filter(i=>PIXHERO.ITEMS[i][1]==='pet')],['Accessories',have.filter(i=>!/who|pet/.test(PIXHERO.ITEMS[i][1]))]];
 for(const[t,l]of lists)if(l.length||t==='Accessories'&&!extra.length)parts.push(el('h3',{textContent:t}),l.length?el('div',{className:'pacc'},...l.map(i=>{const[n,k]=PIXHERO.ITEMS[i],on=S.eq[k]===i,b=button(n,()=>{change(x=>{x.SKIN.eq[k]=on?'':i},'who');again('','#i-'+i)},on?'go':'');b.id='i-'+i;if(k==='pet')b.prepend(PIXHERO.petPic(i,2));b.setAttribute('aria-pressed',on);return b})):el('p',{className:'dim',textContent:'Nothing yet. Visit the shop.'}));
 parts.push(...extra);
 const code=el('input',{maxLength:20,autocomplete:'off',placeholder:'.....'});code.setAttribute('aria-label','CODE');parts.push(el('div',{className:'pcode'},el('span',{textContent:'CODE'}),code,button('REDEEM',()=>{const c=CODES[code.value.toUpperCase().replace(/[^A-Z]/g,'')];if(!c)return again('Wrong code.');four.put(PIXHERO.ITEMS[c][1],c);again('Redeemed: '+PIXHERO.ITEMS[c][0]+'!')})),
  button('SHOP',()=>nav('shop',()=>skin(onBack,'',more)),'go'));
 screen('SKINS',parts,onBack,'BACK','pick');layer.className='over scene shop'}

/* ---------- keys: W A S D and the arrow keys both move, in every chapter ---------- */
/* which key it is. Letters go by their place on the keyboard, because Vietnamese typing turns W into Ư and DD into Đ */
const key=e=>/^Key[A-Z]$/.test(e.code||'')?e.code[3].toLowerCase():String(e.key||'').toLowerCase();
/* where the held keys point to. wasd: only these, when the arrows belong to player 2 */
const dir=(keys,wasd)=>{const on=(a,b)=>keys[a]||(!wasd&&keys[b])?1:0;return[on('d','arrowright')-on('a','arrowleft'),on('s','arrowdown')-on('w','arrowup')]};

/* ---------- into a chapter and out of it ---------- */
async function home(){try{await PIXSAVE.now()}catch(e){}if(parent!==self)parent.postMessage('pix-home','*');else location.href='./'}
const title=c=>el('div',{className:'ptitle'},el('small',{textContent:'PIXEL SURVIVAL'}),el('h1',{textContent:'CHAPTER '+c.n}),el('p',{textContent:c.name}));
const guest=()=>PIXSAVE.name?[]:[el('p',{className:'dim',textContent:'You are not logged in, so this game is not saved. Log in on the Home screen to save it.'})];
/* Chapters 1 to 3 need an account too (2026-12-30). A player who is not logged in may start a game and play for a few seconds,
   then the game stops and a window asks to log in or register. There is no way round it: the other button goes HOME.
   After a log in they play on from there, and the game is saved. If the account has a save of this chapter already, the page loads again
   and shows that save, so the few seconds never take its place. LOG IN / REGISTER on the chapter screen opens the window before playing */
const TRY=5; // seconds of play before the window
const askLogin=again=>{if(PIXSAVE.name||typeof PIXTEAM!=='undefined'&&PIXTEAM.code)return;
 PIXSAVE.open('',{soft:true,then:()=>{if(layer&&layer.isConnected&&layer.querySelector('.ptitle'))again()}})};
const mustLogin=n=>{if(PIXSAVE.name||typeof PIXTEAM!=='undefined'&&PIXTEAM.code)return;let t=0;
 const clock=setInterval(()=>{if(PIXSAVE.name)return clearInterval(clock);const g=games&&games.find(g=>g.on());if(!g||document.hidden||++t<TRY)return;clearInterval(clock);g.stop();
  PIXSAVE.open('',{soft:true,word:'HOME',no:home,then:()=>{const s=PIXSAVE.saved(n);if(s.here||s.any){PIXSAVE.hold();location.reload()}else g.go()}});
  PIXSAVE.say('Log in or register to play on. Your game goes on from here, and it is saved.');const f=document.querySelector('#pixsave .pn');if(f)f.focus({preventScroll:true})},1000)};
const guestLogin=again=>PIXSAVE.name?[]:[button('LOG IN / REGISTER',()=>askLogin(again))];
/* chapters 1 to 3. load(): play the save. saved(): [mode, lives] of the save. modes: {mode: lives of a new game}, pick(k): a new game */
function start(n,{load,saved,modes,pick}){const c=chapter(n),s=PIXSAVE.saved(n),again=()=>start(n,{load,saved,modes,pick}),pic=el('img',{src:'assets/pics/'+c.pic,alt:'',className:'ppic',width:800,height:450});
 const fresh=()=>choose(n,{pick:k=>{close();pick(k);tipSoon();mustLogin(n)},onBack:again,note:s.any&&(s.any==='here'?OLD:'Chapters 2 and 3 share one save. A new game here takes the place of your game in Chapter '+s.any+'.')});
 const shop=[el('div',{className:'pbank'},purseText(),button('BUY LIVES',()=>lives(again)))];
 if(!s.here){screen('',[title(c),pic,...(PIXSAVE.name?[]:[el('p',{className:'dim',textContent:'You need an account to play. Try it for a few seconds, then log in or register.'})]),button('START',fresh,'go'),...guestLogin(again),...shop],home,'HOME');return}
 screen('',[title(c),pic,el('p',{className:'plast',textContent:s.status.replace(/, (\d+|Infinity) lives/,'')}),button('CONTINUE',()=>{close();if(load()===false){again();layer.querySelector('.plast').textContent='This save can not be opened.'}else tipSoon()},'go'),button('NEW GAME',fresh),...shop],home,'HOME');const own=saved();if(own)layer.append(corner(...own))}
/* CHOOSE MODE: every new game in every chapter starts here. note: a warning about the old game, pick(mode), onBack: what BACK does.
   RULE: where a chapter has other rules than MODES says */
const OLD='If you start a new game, it takes the place of your old one.',THREE='3 lives. More lives cost coins.',GEAR="Can't die. Starts with gear. No coins.";
const RULE={1:{tester:GEAR},2:{tester:GEAR},3:{normal:THREE,tester:GEAR},
 4:{normal:'3 lives. Dying puts the spear back in its box. More lives cost coins.',tester:"Can't die. Starts with the key, the code and potions. No achievements and no coins."},
 5:{normal:THREE,tester:"Can't die. Starts with potions. No achievements and no coins."}};
function choose(n,{pick,onBack,note}){const cards=Object.entries(MODES).map(([k,[name,c,text]],i)=>{const d=el('div',{className:'pchoice'},el('b',{textContent:i+1+'. '+name}),el('span',{textContent:(RULE[n]||{})[k]||text}),
  ...(MODES[k][4]?[el('span',{className:'pay'},...(chapter(n).account?[el('span',{textContent:rateText(k)})]:[]),el('span',{textContent:dropText(k)}))]:[]),button('PLAY',()=>pick(k)));d.style.setProperty('--c',c);d.lastChild.setAttribute('aria-label',name+': PLAY');return d});
 screen('CHOOSE MODE',[...(note?[el('p',{className:'plast',textContent:note})]:[]),el('div',{className:'pchoices'},...cards)],onBack,'BACK','pick');layer.className='over scene';
 // Chapters 4 and 5 draw their own scene behind this, the others show their picture
 if(!chapter(n).account)layer.style.background='linear-gradient(rgba(6,2,12,.6),rgba(6,2,12,.6)),url("'+new URL('assets/pics/'+chapter(n).pic,location.href)+'") center/cover'}
/* chapters 1 to 3 while playing */
function pause(n,{resume,SET,changed}){const again=()=>pause(n,{resume,SET,changed});
 screen('PAUSED',[button('RESUME',()=>{close();resume()},'go'),button('SETTING',()=>gameSettings(SET,changed,again)),button('PET',()=>petScreen(again)),button('HOW TO PLAY',()=>how(n,again)),button('HOME',home),...(PIXSAVE.name?[el('p',{className:'dim',textContent:'The game saves by itself.'})]:guest())],null);layer.className='over';back=()=>{close();resume()}}
/* the HOME and SETTING buttons while playing. o: on() = the game is running, stop(), go() = play on, set(back) = the settings of that chapter, lives() = [mode, lives] of the game */
let games=null;
function bar(o){if(games)return void games.push(o);games=[o];const b=el('div',{id:'pixbar',hidden:true}),game=()=>games.find(g=>g.on());
 const add=(icon,label,f)=>{const x=el('button',{type:'button',className:'pb',innerHTML:ICON[icon],title:label,onclick:e=>{e.stopPropagation();x.blur();const g=game();if(!g)return;g.stop();f(g,()=>{close();g.go()})}});x.setAttribute('aria-label',label);b.append(x)};
 add('home','HOME',(g,back)=>{screen('GO HOME?',[el('p',{className:'plast',textContent:g.note&&g.note()||(PIXSAVE.name?'Your game is saved. A boss fight starts again when you come back.':'You are not logged in, so this game is not saved. Log in on the Home screen to save it.')}),button('HOME',home,'go')],back);layer.className='over'});
 add('set','SETTING',(g,back)=>g.set(back));for(const t of['pointerdown','mousedown','touchstart'])b.addEventListener(t,e=>e.stopPropagation());
 // the lives and the coins. Chapters 4 and 5 show the coins below the hearts
 const l=lifeBox(),c=counter('coin',t=>many(+t,'coin','coins'));b.prepend(l.n,c.n);
 document.body.append(b);setInterval(()=>{const g=game();b.hidden=!g;c.n.hidden=!!live;if(!g)return;l.set(lifeCount(...g.lives()));if(!live)c.set(String(coins()))},150)}
const px=(l,c='#f2d24a')=>'<svg viewBox="0 0 11 11" width="26" height="26" shape-rendering="crispEdges" aria-hidden="true"><path fill="'+c+'" d="'+l+'"/></svg>';
const ICON={heart:px('M1 1h3v1h1v1h1v-1h1v-1h3v1h1v4h-1v1h-1v1h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1v-1h-1v-1h-1v-4h1z','#ff5a6e'),coin:px('M3 0h5v1h2v2h1v5h-1v2h-2v1h-5v-1h-2v-2h-1v-5h1v-2h2zM5 3v5h1v-5z'),home:px('M5 0h1v1h1v1h1v1h1v1h1v1h1v1h-2v5h-3v-3h-1v3h-3v-5h-2v-1h1v-1h1v-1h1v-1h1v-1h1z'),set:px('M4 0h3v2h1v-1h2v2h-1v1h2v3h-2v1h1v2h-2v-1h-1v2h-3v-2h-1v1h-2v-2h1v-1h-2v-3h2v-1h-1v-2h2v1h1zM4 4v3h3v-3z')};
const LOCK='<svg viewBox="0 0 11 12" width="66" height="72" shape-rendering="crispEdges" aria-hidden="true"><path fill="#c9d2e0" d="M3 0h5v1h-5zM2 1h2v4h-2zM7 1h2v4h-2z"/><path fill="#f2d24a" d="M1 5h9v7h-9z"/><path fill="#805a1c" d="M1 11h9v1h-9zM5 7h1v3h-1zM4 7h3v1h-3z"/></svg>';
/* friends and clan of the account, the same as in PLAYERS on the Home screen (js/players.js, the list of the server).
   people(tab) opens PLAYERS on that tab, peopleLabels(box) writes the number of friends and the clan on the two buttons in box */
function people(tab){if(parent!==self){parent.postMessage('pix-players-'+tab,'*');return}if(typeof PIXPLAYERS!=='undefined')return PIXPLAYERS.open(()=>close(),tab);location.href='index'+(window.PIXSERVER?'':'.html')}
async function peopleLabels(box){const f=box.querySelector('[data-v=pfriends]'),c=box.querySelector('[data-v=pclans]');if(!f||!c)return; // js/lang.js translates the words, not the name of the clan
 try{if(typeof PIXSAVE==='undefined'||!PIXSAVE.token)return;const r=await PIXSAVE.api('mine');if(!box.isConnected)return;const n=(r.near||[]).filter(p=>p.rel==='friend').length;
  f.textContent='FRIENDS ('+n+')';const nm=el('span',{textContent:r.clan?r.clan.name:''});nm.dataset.raw=1;c.replaceChildren(el('span',{textContent:'CLAN'}),': ',r.clan?nm:el('span',{textContent:'NONE'}))}catch(e){}}
return{petScreen,slash,fade,tip,tipSoon,GEN,TITLES,titleOf,nextTitle,genCheck,standing,share,bought,people,peopleLabels,key,dir,LOCK,set purse(S){mem=S},get coins(){return coins()},get stock(){return stock()},drop,drawDrops,buy,life,total,poor,many,packText,newLives,lives,out,LIVES_NOTE,EARN,progress,finish,starts,locked,gate,el,button,screen,row,CHAPTERS,RULES,LIFE,look,four,mode,choose,OLD,corner,earn,worth,tabs,set nav(f){nav=f},settings:homeSettings,fourSettings,how,howAll,credits,skin,online,start,pause,gameSettings,bar,home,close,get open(){return!!layer}}})();
/* holding the joystick or a button on a phone must never select the text of the page (on an iPhone it selected everything
   and the game stopped listening), open the long-press menu or the magnifier. Fields where you type still work */
(()=>{const typing=t=>!!(t&&t.closest&&t.closest('input,textarea,select,[contenteditable]'));
 const clear=()=>{try{const s=getSelection();if(s&&s.rangeCount&&!typing(document.activeElement))s.removeAllRanges()}catch(e){}};
 document.addEventListener('selectstart',e=>{if(!typing(e.target))e.preventDefault()});
 document.addEventListener('contextmenu',e=>{if(!typing(e.target))e.preventDefault()});
 // the joysticks use pointer events, so their touches can be kept away from the browser
 const stick=t=>!!(t&&t.closest&&t.closest('#stick,#js'));
 document.addEventListener('touchstart',e=>{if(typing(e.target))return;clear();if(stick(e.target))e.preventDefault()},{passive:false});
 document.addEventListener('touchmove',e=>{if(stick(e.target))e.preventDefault()},{passive:false});
 document.addEventListener('selectionchange',()=>{const s=getSelection();if(s&&s.rangeCount&&!s.isCollapsed&&!typing(document.activeElement)&&!typing(s.anchorNode&&s.anchorNode.parentElement))s.removeAllRanges()})})();
/* on a phone: slide a finger in from the left edge to go BACK, and in from the right edge to go forward again
   (to the screen you just left with BACK), so nobody has to look for the BACK button at the bottom (2026-12-30) */
(()=>{const shown=b=>!!(b&&b.isConnected&&!b.disabled&&(b.getClientRects().length>0||window.__swipeTest));
 const backBtn=()=>{const l=[...document.querySelectorAll('#pixui .pback,[data-a=back]')].filter(shown);return l[l.length-1]||null};
 const isBack=b=>b.classList.contains('pback')||b.dataset.a==='back';
 let open=[],fwd=[],going=false;                                  // open: the buttons that opened the screens now open, fwd: the screens left with BACK
 const find=o=>{if(shown(o.b))return o.b;return[...document.querySelectorAll('button,a.pcard')].find(b=>shown(b)&&!isBack(b)&&b.textContent.trim()===o.t)||null};
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button,a.pcard');if(!b)return;
  if(isBack(b)){const o=open.pop();if(o)fwd.push(o);return}
  const before=backBtn(),again=going;going=false;
  setTimeout(()=>{const now=backBtn();if(now&&now!==before){open.push({b,t:b.textContent.trim()});if(!again)fwd=[]}},90)},true);
 const goBack=()=>{const b=backBtn();if(b){b.click();return true}return false};
 const goOn=()=>{while(fwd.length){const o=fwd.pop();if(o.h){going=true;location.hash=o.h;return true}const b=find(o);if(b){going=true;b.click();return true}}return false};
 if(parent===self){let was=location.hash;addEventListener('hashchange',()=>{const now=location.hash,hub=/^#hub-\w+$/;
  if(hub.test(was)&&!now.replace('#',''))fwd.push({h:was});else if(hub.test(now)){if(!going)fwd=[];going=false}was=now})}
 let sx=0,sy=0,st=0,side=0;const EDGE=28;
 document.addEventListener('touchstart',e=>{if(e.touches.length!==1){side=0;return}const t=e.touches[0];sx=t.clientX;sy=t.clientY;st=Date.now();side=sx<EDGE?1:sx>innerWidth-EDGE?-1:0;if(side&&e.target.closest&&e.target.closest('#stick,#js,input,textarea,select,[contenteditable]'))side=0},{passive:true});
 document.addEventListener('touchend',e=>{if(!side)return;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy,s=side;side=0;
  if(Date.now()-st>900||Math.abs(dy)>60||Math.abs(dx)<70||Math.sign(dx)!==s)return;
  if(s>0)goBack();else goOn()},{passive:true});
 window.PIXSWIPE={back:goBack,forward:goOn}})();
