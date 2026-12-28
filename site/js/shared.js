/* ===== SCREENS THAT ALL CHAPTERS SHARE =====
   The chapter list, SETTING, HOW TO PLAY, CREDITS, SKIN, the start of a chapter, CHOOSE MODE and PAUSED.
   They look the same everywhere: css/ui.css is the one place for the style.
   A new chapter: add it to CHAPTERS, HOW and CREDITS here, a picture in assets/pics, and its save slot in accounts.js and _worker.js. */
const PIXUI=(()=>{'use strict';
const CHAPTERS=[
 {n:1,page:'chapter-1',name:'Desert Island',pic:'chapter-1.png'},
 {n:2,page:'chapter-2-3',name:'Contain and sanity',pic:'chapter-2.png'},
 {n:3,page:'chapter-2-3',name:'The Under World',pic:'chapter-3.png'},
 {n:4,page:'chapter-4',name:'The haunted school',pic:'chapter-4.png',account:true},
 {n:5,page:'chapter-5',name:'Step into the Unknown',pic:'chapter-5.png',account:true}];
const WIN='Hoàng Anh <img src="assets/pics/verified.png" alt="verified" width="18" height="18">';
const CREDITS={
 1:[['Storyline','Đình Nguyên'],['Bosses','Đình Nguyên, Anh Kiệt'],['Characters','Đình Nguyên, Anh Kiệt'],['Fishing idea','Tuấn Ngọc, Hoàng Anh'],['Menu','Đình Nguyên'],['Tester','Đình Nguyên, Hoàng Anh'],['First-winner',WIN]],
 2:[['Storyline','Đình Nguyên'],['Purple Bosses','Hoàng Anh, Tuấn Ngọc'],['Fishlemon','Tuấn Ngọc'],['Entity','Đình Nguyên, Hoàng Anh'],['Ending','Hoàng Anh, Đình Nguyên']],
 3:[['Storyline','Đình Nguyên'],['Fishlemon','Tuấn Ngọc'],['Entity','Đình Nguyên, Hoàng Anh']],
 4:[['Storyline','Đình Nguyên'],['Map','Khánh Chi'],['Boss','Anh Tuấn, Đình Nguyên, Khánh Chi, Anh Dũng'],['Spear of Justice','Đình Nguyên, Ice'],['@$#','Khánh Minh, Tuấn Ngọc']],
 5:[['Storyline','Hoàng Anh'],['Map','Anh Tuấn, Khánh Minh'],['Boss','Đình Nguyên, Ice'],['Anh Bá Khí','Tuấn Ngọc']]};
const FIGHT='Hit: SPACE or the HIT button<br>Dash: Q or SKILL<br>',REST='Pause: ESC or the II button<br>Items: tap the inventory bar, or 1 to 6<br>Music on / off: M</p>',WALK='<p>Move: W A S D / arrows / the thumb stick<br>';
const HOW={
 1:"<p>Chop trees for wood, make a pickaxe, break stone, get rock, make armor, buy a boat from gems you get from the tower, or get the quest from the hermit and talk to the merchant, fight him and the hermit, and do what he says after it.</p><p>I'm not gonna say all =)<br>You can get 2 endings from this!</p>"+WALK+'Action: SPACE or E, or the big button<br>Craft: C or the hammer button<br>Skill: Q &nbsp; Potion: H<br>Items: tap the inventory bar, or 1 to 9<br>Pause: ESC or the II button<br>Music on / off: M</p>',
 2:'<p>Find a way out and fight.</p>'+WALK+FIGHT+REST,
 3:'<p>Kill the Demorgon and try to find a way to the Overworld.</p>'+WALK+FIGHT+'Fish: E (needs the rod) &nbsp; Shoot lemon: R<br>Talk: T or the 💬 button (near a guy)<br>'+REST,
 4:'<p>Search the lockers, the desks and the toilets. Find the key, the code and the spear. Then go to the right hall and beat everybody in there.</p><p>Move: stick, or the arrow keys<br>Hit: HIT, right click, or Space<br>Use / open: USE, or E<br>Skill: SKILL, or S<br>Gun: GUN, or F &nbsp; Grenade: NADE, or C<br>Change weapon: SWAP, or D<br>2 players on one computer: player 1 moves with W A S D, uses Q for skill, G for grenade and X to swap. Player 2 moves with the arrows and hits with Enter.<br>Chain knife: press HIT to aim, again to throw, again to pull back<br>Health potion: 1 &nbsp; Speed potion: 2<br>Inventory bar: tap a weapon to hold it, tap a potion or a paper to use it</p><p class="dim">Red marks on the floor show where the next attack lands.</p>',
 5:'<p>Beat the <b>Trinity Spawnity</b>: three entities, one after the other. Then your decisions change what happens.</p><p>Move: stick, or the arrow keys<br><b>HIT</b>: 1 damage. Button, right click, or Space<br><b>THROW</b>: press to aim, press again to throw the chain knife, press again to pull it back. 1 damage. Button, or T<br><b>DASH</b>: button, or Shift<br>Use / talk: USE, or E<br>Class skill: SKILL, or S &nbsp; Gun: GUN, or F &nbsp; Grenade: NADE, or C<br>Change weapon: SWAP, or D<br>2 players on one computer: player 1 moves with W A S D, player 2 moves with the arrows and hits with Enter.<br>Health potion: 1 &nbsp; Speed potion: 2</p><p class="dim">Red marks on the floor show where the next attack lands. <b>Time back</b>: when a clock closes around him, he heals the damage from the last 5 seconds.</p>'};
const chapter=n=>CHAPTERS.find(c=>c.n===+n);

/* ---------- skin and settings: one text in the browser for all chapters, and in the player's account ---------- */
const KEY='di_save',WASD={up:'w',left:'a',down:'s',right:'d'},ARROWS={up:'arrowup',left:'arrowleft',down:'arrowdown',right:'arrowright'};
const PALETTE=['#e63946','#f4a261','#f2d24a','#2ea043','#2f6fb0','#6a2fa8','#e87fb0','#ffffff','#9aa0a6','#222222','#5c3a22','#4a3018','#ffe0c2','#f2c396','#d9a066','#a8703f','#6b4226','#3b2412'];
const CODES={BIGUPDATE:['flame','Big Update shirt'],CLUBWORKSHADE:['bat','Club Workshade bat'],WINGS:['wings','Wings'],VENORI:['horns','Dominus Venori horns']};
function look(){let d=null;try{d=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}d=d||{};
 return{SKIN:Object.assign({shirt:'#2f6fb0',backpack:'#255a92',pants:'#5c3a22',hair:'#4a3018',skin:'#f2c396',wing:'#ffffff'},d.SKIN),OWN:Object.assign({flame:false,bat:false,wings:false,horns:false},d.OWN),
  SET:Object.assign({light:1,zoom:1,music:.6},d.SET,{bind:Object.assign({},WASD,d.SET&&d.SET.bind)})}}
/* 'picked' remembers what was chosen in the shared screens. Chapters 4 and 5 kept their own colours and settings before:
   those stay until the player picks something new here. */
function change(f,...names){const d=look();f(d);const p=d.SET.picked=Object.assign({},d.SET.picked);for(const n of names)p[n]=1;PIXSAVE.look(JSON.stringify(d))}
const four={ // chapters 4 and 5: A is their account
 wear(A){const d=look(),p=d.SET.picked||{};for(const k of['light','zoom','music','shake','sound'])if(p[k])A.set[k]=d.SET[k];if(d.SET.bind4)A.set.bind=Object.assign({},d.SET.bind4,{own:1});
  for(const k of['shirt','backpack','pants','hair','skin','wing'])if(p[k])A.skin[k]=d.SKIN[k];for(const k in d.OWN)if(d.OWN[k]&&!A.own.includes(k))A.own.push(k)},
 colour(k,c){change(d=>{d.SKIN[k]=c},k)},own(k){change(d=>{d.OWN[k]=true;d.SKIN[k]=true})}};

/* ---------- the layer that holds these screens ---------- */
let layer=null,back=null,rebind=null,keysOn=null;
const el=(t,p={},...k)=>{const e=document.createElement(t);Object.assign(e,p);e.append(...k);return e};
const button=(t,f,c='')=>el('button',{type:'button',textContent:t,className:'pb '+c,onclick:e=>{e.stopPropagation();f(e.currentTarget)}});
function close(){if(layer)layer.remove();layer=null;back=null;rebind=null;keysOn=null}
/* title, parts of the screen, what BACK does, the word on that button */
function screen(title,parts,onBack,word='BACK',cls=''){close();back=onBack||null;const box=el('div',{className:'pbox '+cls});if(title)box.append(el('h2',{textContent:title}));box.append(...parts);
 if(onBack)box.append(button(word,()=>back&&back(),'pback'));layer=el('div',{id:'pixui'},box);layer.setAttribute('role','dialog');
 for(const t of['pointerdown','pointerup','mousedown','touchstart','click'])layer.addEventListener(t,e=>e.stopPropagation());
 document.body.append(layer);const f=layer.querySelector('.go')||layer.querySelector('button');if(f&&matchMedia('(hover:hover)').matches)f.focus({preventScroll:true});return box}
addEventListener('keydown',e=>{if(!layer||document.getElementById('pixsave'))return;const k=e.key.toLowerCase();
 if(rebind){e.preventDefault();e.stopImmediatePropagation();const r=rebind;if(k==='escape'){rebind=null;r.b.textContent=show(r.map[r.k]);return}
  if(r.no.includes(k)||Object.keys(r.map).some(q=>q!==r.k&&r.map[q]===k)){r.b.textContent='IN USE';return}rebind=null;r.b.textContent=show(k);r.done(r.k,k);return}
 e.stopImmediatePropagation();if(e.target.tagName==='INPUT'&&e.target.type!=='range'){if(k==='enter'){const g=layer.querySelector('.pcode button');if(g)g.click()}return}
 if(k==='escape'){e.preventDefault();if(back&&!e.repeat)back();return}if(keysOn&&!e.repeat&&keysOn(k)){e.preventDefault();return}
 if(k.startsWith('arrow')&&e.target.type!=='range'){const l=[...layer.querySelectorAll('button')],i=l.indexOf(document.activeElement);e.preventDefault();l[(i+(k==='arrowup'||k==='arrowleft'?-1:1)+l.length)%l.length].focus()}},true);

/* ---------- SETTING ---------- */
const show=k=>({arrowup:'↑',arrowdown:'↓',arrowleft:'←',arrowright:'→'})[k]||k.toUpperCase();
const NO={3:[' ','e','q','h','c','m','r','t','enter','escape','tab','1','2','3','4','5','6','7','8','9'],5:[' ','e','q','f','g','x','t','shift','1','2','enter','escape','tab']};
/* get(name), set(name, value), keys: [{title, map, no, done(direction, key)}], more: also the ones only Chapters 4 and 5 have */
function settings(m,onBack){const row=(t,x)=>el('label',{className:'prow'},el('span',{textContent:t}),x),range=(k,a,b)=>{const i=el('input',{type:'range',min:a,max:b,step:.05});i.value=m.get(k);i.oninput=()=>m.set(k,+i.value);return i};
 const tick=k=>{const b=button('',()=>{m.set(k,!m.get(k));paint()},'ptick'),paint=()=>{const on=m.get(k);b.textContent=on?'ON':'OFF';b.setAttribute('aria-pressed',on)};paint();return b},parts=[row('LIGHT',range('light',.6,1.5)),row('ZOOM IN',range('zoom',.8,1.5)),row('MUSIC',range('music',0,1))];
 if(typeof PIXMUSIC!=='undefined')parts.push(el('p',{className:'dim mstat'}));
 if(m.more){if(m.home)parts.push(el('h3',{textContent:'Only in Chapters 4 and 5'}));parts.push(row('SCREEN SHAKE',tick('shake')),row('SOUND',tick('sound')))}
 for(const g of m.keys){parts.push(el('h3',{textContent:g.title}));const r=el('div',{className:'pkeys'});for(const[k,t]of[['up','Forward'],['left','Left'],['down','Back'],['right','Right']]){const b=button(show(g.map[k]),b=>{if(rebind)rebind.b.textContent=show(rebind.map[rebind.k]);b.textContent='...';rebind={k,b,map:g.map,no:g.no,done:g.done}});r.append(el('div',{},el('span',{textContent:t}),b))}parts.push(r)}
 parts.push(el('p',{className:'dim',textContent:'Tap a moving key, then press the new key.'}));screen('SETTING',parts,onBack)}
/* the settings of the Home screen: for every chapter */
function homeSettings(onBack){const d=look(),b4=Object.assign({},ARROWS,d.SET.bind4);settings({home:true,more:true,get:k=>({shake:true,sound:true,...look().SET})[k],set:(k,v)=>change(d=>{d.SET[k]=v;if(k==='music')d.SET.mute=0},k),
 keys:[{title:'MOVING KEYS, CHAPTERS 1 TO 3',map:d.SET.bind,no:NO[3],done(k,v){d.SET.bind[k]=v;change(x=>{x.SET.bind[k]=v})}},
  {title:'MOVING KEYS, CHAPTERS 4 AND 5',map:b4,no:NO[5],done(k,v){b4[k]=v;change(x=>{x.SET.bind4=Object.assign({},b4)})}}]},onBack)}
/* the settings inside a chapter: 1 to 3 work on their own SET, 4 and 5 on their account */
const gameSettings=(SET,changed,onBack)=>settings({get:k=>SET[k],set(k,v){SET[k]=v;(SET.picked=SET.picked||{})[k]=1;if(k==='music')SET.mute=0;changed(k)},keys:[{title:'MOVING KEYS',map:SET.bind,no:NO[3],done(k,v){SET.bind[k]=v;changed('bind')}}]},onBack);
const fourSettings=(set,changed,onBack)=>settings({more:true,get:k=>set[k],set(k,v){set[k]=v;change(d=>{d.SET[k]=v},k);changed()},keys:[{title:'MOVING KEYS',map:set.bind,no:NO[5],done(k,v){set.bind[k]=v;set.bind.own=1;const{up,left,down,right}=set.bind;change(d=>{d.SET.bind4={up,left,down,right}});changed()}}]},onBack);

/* ---------- HOW TO PLAY and CREDITS ---------- */
const head=c=>el('h3',{},el('span',{textContent:'Chapter '+c.n}),': ',el('span',{textContent:c.name}));
function how(n,onBack){const c=chapter(n),text=el('div',{className:'ptext',innerHTML:HOW[n]});screen('HOW TO PLAY',[head(c),text],onBack)}
function howAll(onBack,n=1){const tabs=el('div',{className:'ptabs'},...CHAPTERS.map(c=>{const b=button('Chapter '+c.n,()=>howAll(onBack,c.n),c.n===n?'on':'');b.setAttribute('aria-pressed',c.n===n);return b}));
 screen('HOW TO PLAY',[tabs,head(chapter(n)),el('div',{className:'ptext',innerHTML:HOW[n]})],onBack);layer.querySelector('.ptabs .on').focus({preventScroll:true})}
function credits(onBack){const list=el('div',{className:'pcred'},...CHAPTERS.map(c=>el('section',{},head(c),...CREDITS[c.n].map(r=>el('div',{className:'prow'},el('span',{textContent:r[0]+':'}),el('b',{innerHTML:r[1]})))))),
 p=el('canvas',{width:76,height:76}),q=p.getContext('2d'),s=el('section',{className:'pposter'},el('b',{textContent:'PIXEL SURVIVAL'}),p,el('b',{textContent:'NEEDS YOU'}));q.scale(3,3);sprite(q,look().SKIN,5,7);list.append(s);screen('CREDITS',[list],onBack,'BACK','wide')}

/* ---------- SKIN ---------- */
/* the player, the same drawing as in the chapters */
function sprite(c,K,x,y){const r=(f,a,b,w,h)=>{c.fillStyle=f;c.fillRect(x+a,y+b,w,h)};if(K.wings){r(K.wing,-4,2,4,6);r(K.wing,-6,0,3,4);r(K.wing,-3,7,3,3)}
 r(K.pants,4,11,3,5);r(K.pants,9,11,3,5);r(K.shirt,3,5,10,7);if(K.flame){r('#ff7a1a',4,10,2,2);r('#ff7a1a',7,8,2,4);r('#ff7a1a',10,9,2,3);r('#ffd23a',7,10,2,2)}r(K.skin,4,0,8,6);r(K.hair,3,-1,10,3);
 if(K.horns){r('#15151c',3,-2,10,3);r('#2a4bd0',4,-1,8,1);r('#fff',3,-6,2,4);r('#fff',11,-6,2,4)}r('#2a2018',9,3,2,2);r(K.backpack,0,6,3,5);if(K.bat)r('#c98a4b',1,1,2,6)}
function skin(onBack,msg=''){const d=look(),cats=[['shirt','Shirt'],['pants','Pants'],['hair','Hair'],['skin','Skin colour'],['backpack','Backpack']];if(d.OWN.wings)cats.push(['wing','Wings']);const again=m=>{const y=layer.scrollTop;skin(onBack,m);layer.scrollTop=y};
 const p=el('canvas',{width:26,height:28,className:'pview'});sprite(p.getContext('2d'),d.SKIN,6,8);
 const cols=el('div',{className:'pcols'},...cats.map(([k,t])=>el('div',{},el('span',{textContent:t}),el('div',{className:'psw'},...PALETTE.map(c=>{const b=button('',()=>{four.colour(k,c);again()},d.SKIN[k]===c?'on':'');b.style.setProperty('--sw',c);b.setAttribute('aria-label',t+' '+c);return b})))));
 const code=el('input',{maxLength:20,autocomplete:'off',placeholder:'.....'}),mine=Object.values(CODES).filter(c=>d.OWN[c[0]]),parts=[el('div',{className:'pskin'},p,cols)];
 if(mine.length)parts.push(el('h3',{textContent:'ACCESSORIES'}),el('div',{className:'pacc'},...mine.map(([k,t])=>{const b=button(t,()=>{change(x=>{x.SKIN[k]=!x.SKIN[k]});again()},d.SKIN[k]?'go':'');b.setAttribute('aria-pressed',!!d.SKIN[k]);return b})));
 code.setAttribute('aria-label','CODE');parts.push(el('div',{className:'pcode'},el('span',{textContent:'CODE'}),code,button('REDEEM',()=>{const c=CODES[code.value.toUpperCase().replace(/[^A-Z]/g,'')];if(!c)return again('Wrong code.');four.own(c[0]);again('Redeemed: '+c[1]+'!')})),
  el('p',{className:'pmsg',textContent:msg,role:'status'}),el('p',{className:'dim',textContent:'Your colours are for all chapters. Chapters 4 and 5 have more to wear in their own SKIN screen.'}));screen('SKIN',parts,onBack,'BACK','wide')}

/* ---------- into a chapter and out of it ---------- */
async function home(){try{await PIXSAVE.now()}catch(e){}if(parent!==self)parent.postMessage('pix-home','*');else location.href='./'}
const title=c=>el('div',{className:'ptitle'},el('small',{textContent:'PIXEL SURVIVAL'}),el('h1',{textContent:'CHAPTER '+c.n}),el('p',{textContent:c.name}));
const guest=()=>PIXSAVE.name?[]:[el('p',{className:'dim',textContent:'You are not logged in, so this game is not saved. Log in on the Home screen to save it.'})];
/* chapters 1 to 3. load(): play the save. modes: [{k,n,c,d}], pick(k): a new game */
function start(n,{load,modes,pick}){const c=chapter(n),s=PIXSAVE.saved(n),fresh=()=>choose(c,modes,k=>{close();pick(k)},s.here?()=>start(n,{load,modes,pick}):home,s.any);if(!s.here)return fresh();
 screen('',[title(c),el('img',{src:'assets/pics/'+c.pic,alt:'',className:'ppic',width:800,height:450}),el('p',{className:'plast',textContent:s.status}),button('CONTINUE',()=>{close();if(load()===false){start(n,{load,modes,pick});layer.querySelector('.plast').textContent='This save can not be opened.'}},'go'),button('NEW GAME',fresh)],home,'HOME')}
function choose(c,modes,pick,onBack,any){const grid=el('div',{className:'pmodes'},...modes.map((m,i)=>{const b=el('button',{type:'button',className:'pmode',onclick:()=>pick(m.k)},el('b',{textContent:(i+1)+'. '+m.n}),el('span',{textContent:m.d}));b.style.setProperty('--c',m.c);return b}));
 screen('',[title(c),el('h2',{textContent:'CHOOSE MODE'}),grid,...(any?[el('p',{className:'dim',textContent:any==='here'?'If you start a new game, it takes the place of your old one.':'Chapters 2 and 3 share one save. A new game here takes the place of your game in Chapter '+any+'.'})]:guest())],onBack,onBack===home?'HOME':'BACK');keysOn=k=>{const m=modes[+k-1];if(m)pick(m.k);return!!m}}
/* chapters 1 to 3 while playing */
function pause(n,{resume,SET,changed}){const again=()=>pause(n,{resume,SET,changed});
 screen('PAUSED',[button('RESUME',()=>{close();resume()},'go'),button('SETTING',()=>gameSettings(SET,changed,again)),button('HOW TO PLAY',()=>how(n,again)),button('HOME',home),...(PIXSAVE.name?[el('p',{className:'dim',textContent:'The game saves by itself.'})]:guest())],null);layer.className='over';back=()=>{close();resume()}}
return{CHAPTERS,look,four,settings:homeSettings,fourSettings,how,howAll,credits,skin,start,pause,home,close,get open(){return!!layer}}})();
