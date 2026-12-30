/* ===== THE HOME SCREEN ===== the chapters come from PIXUI.CHAPTERS in js/shared.js */
{
const frame=document.getElementById('game'),main=document.querySelector('main'),nav=main.querySelector('nav'),menu=main.querySelector('.pmenu'),cards=[];let now=0,look=null,want='',early=null;
const HTML=window.PIXSERVER?'':'.html'; // Cloudflare sends chapter-1.html on to chapter-1, which costs time
const make=(t,p,...k)=>{const e=document.createElement(t);Object.assign(e,p);e.append(...k);return e};
// chapters that share a page (2 and 3) share a card, and it asks which one to play
const card=(c,name,text,...k)=>make('a',{href:'#chapter-'+c.n,className:'pcard'},make('img',{src:'assets/pics/'+c.pic,alt:'',width:800,height:450}),make('b',{textContent:name}),make('span',{textContent:text}),...k);
const which=(l,back)=>PIXUI.screen('CHAPTER '+l.map(c=>c.n).join(' + '),[make('div',{className:'ptwo'},...l.map(c=>card(c,'Chapter '+c.n,c.name,make('i',{textContent:PIXSAVE.saved(c.n).here?'CONTINUE':'PLAY'}))))],back,'BACK','mid');
const groups=[...new Set(PIXUI.CHAPTERS.map(c=>c.page))].map(p=>PIXUI.CHAPTERS.filter(c=>c.page===p));
nav.style.setProperty('--n',groups.length);
for(const l of groups){const c=l[0],word=make('i',{hidden:true}),a=card(c,'Chapter '+l.map(c=>c.n).join(' + '),l.map(c=>c.name).join(', '),word);
 // Chapters 4 and 5 are played with an account: log in first, then the chapter opens by itself
 a.onclick=e=>{if(l.length>1){e.preventDefault();return void which(l,()=>{PIXUI.close();a.focus({preventScroll:true})})}const enter=()=>login('Chapter '+c.n+' needs an account. Log in or register here.','chapter-'+c.n);if(!PIXUI.progress().open(c.n)){e.preventDefault();PIXUI.locked(c.n,()=>{PIXUI.close();a.focus({preventScroll:true})},{login:enter})}else if(c.account&&!PIXSAVE.name){e.preventDefault();enter()}};
 if(c.lock)a.append(make('div',{className:'plock',innerHTML:PIXUI.LOCK}));cards.push([c,word,a]);nav.append(a)}
/* shop, classes, achievements and the account open in the frame (js/hub.js) and need the account. The other screens are in js/shared.js.
   The skin screen opens there too for a player who made own items, to pick one of them */
const LOCAL={set:PIXUI.settings,skin:b=>PIXSAVE.items()?void(location.hash='hub-skin'):PIXUI.skin(b),team:b=>PIXPLAYERS.team(b)},NEED={shop:'The shop needs an account. Log in or register here.',classes:'Classes need an account. Log in or register here.',ach:'Achievements need an account. Log in or register here.',account:'Log in or register here.',online:'Multiplayer needs an account. Log in or register here.'};
const login=(text,then)=>{PIXUI.close();want=then;PIXSAVE.say(text);const f=document.querySelector('#account .pn');if(f){f.scrollIntoView({block:'center',behavior:'smooth'});f.focus({preventScroll:true})}};
// a game for many players: #new-CODE starts it, #play-CODE joins it (from the list in MULTIPLAYER, or from TEAM UP)
const play=(code,make)=>{location.hash=(make?'new-':'play-')+code};
const online=back=>PIXSAVE.name?PIXUI.online(back,play):login(NEED.online,()=>online(back));
const open=(k,back)=>LOCAL[k]?LOCAL[k](back):PIXSAVE.name?void(location.hash='hub-'+k):login(NEED[k],'hub-'+k);
PIXUI.nav=open;let multi=null;PIXPLAYERS.start({play,home:()=>!now,busy:()=>{if(typeof PIXNET!=='undefined'&&PIXNET.live)return true;try{return!!(now&&frame.contentWindow&&frame.contentWindow.PIXINTEAM)}catch(e){return false}}});let ach=null;
for(const[t,f]of[...(PIXNET.on?[['MULTIPLAYER',online]]:[]),['SETTING',b=>open('set',b)],['HOW TO PLAY',b=>PIXUI.howAll(b)],['SKIN',b=>open('skin',b)],['SHOP',b=>open('shop',b)],['ACHIEVEMENTS',b=>open('ach',b)],['CREDITS',PIXUI.credits]]){const b=make('button',{type:'button',className:'pb',textContent:t,onclick:()=>f(()=>{PIXUI.close();b.focus({preventScroll:true})})});if(t==='MULTIPLAYER'){b.classList.add('go');multi=b}if(t==='ACHIEVEMENTS')ach=b;if(t==='CREDITS'){b.classList.add('pmail');b.title='Write your idea for the game'}menu.append(b)}
/* MULTIPLAYER (n): the games that players of my clan play now. They come in without a question */
let clanN=0;const clanGames=async()=>{if(!multi||!PIXSAVE.name||!PIXSAVE.token||now||document.hidden){if(!PIXSAVE.name)clanN=0}else try{clanN=(await PIXNET.games()).filter(g=>g.c).length}catch(e){}const t='MULTIPLAYER'+(clanN?' ('+clanN+')':'');if(multi&&multi.dataset.t!==t){multi.dataset.t=multi.textContent=t}};
if(PIXNET.on){setTimeout(clanGames,2000);setInterval(clanGames,20000);document.addEventListener('visibilitychange',clanGames)}
// a locked chapter says how to open it
const words=()=>{const p=PIXUI.progress();cards.forEach(([c,w,a])=>{const shut=!p.open(c.n),t=shut?p.text:'';if(w.dataset.t!==t){w.dataset.t=t;w.textContent=t}w.hidden=!shut;a.classList.toggle('locked',shut)});const n=PIXSAVE.claims(),t='ACHIEVEMENTS'+(n?' ('+n+')':'');if(ach.dataset.t!==t)ach.dataset.t=ach.textContent=t};
// each chapter is its own page: #chapter-1 ... The number after # tells the page of Chapters 2 and 3 which one to start
const show=()=>{const g=/^#(new|play)-(\w+)$/.exec(location.hash),code=g&&PIXNET.read(g[2]);
 if(code&&!PIXSAVE.name){history.replaceState(null,'',location.pathname);login('Your friend invites you to play! Log in or register here.',g[1]+'-'+code)}
 const m=/^#chapter-(\d+)/.exec(location.hash),c=m&&PIXUI.CHAPTERS.find(c=>c.n===+m[1]),hub=/^#hub-\w+$/.test(location.hash),n=c?c.n:hub||code&&PIXSAVE.name?location.hash:0;if(n===now)return;now=n;if(n&&early&&early.page!==(c||{}).page)early.stop.abort();main.hidden=!!n;frame.hidden=!n;PIXUI.close();frame.src=c?c.page+HTML+'#'+n:hub?'chapter-5'+HTML+n:n?PIXUI.CHAPTERS.find(c=>c.n===+code[0]).page+HTML+'?'+code+'#'+g[1]:'about:blank';if(!n){window.scrollTo(0,0);if(look)look();words()}};
frame.addEventListener('load',()=>{if(now)frame.contentWindow.focus()});
addEventListener('message',e=>{if(e.source!==frame.contentWindow)return;if(e.data==='pix-home')location.hash='';const pl=typeof e.data==='string'&&/^pix-players-(friends|clans)$/.exec(e.data);if(pl&&PIXSAVE.name){location.hash='';setTimeout(()=>PIXPLAYERS.open(()=>PIXUI.close(),pl[1]),250)} // ACCOUNT: friends and clan open PLAYERS
const c=typeof e.data==='string'&&/^pix-room-(\w+)$/.exec(e.data);if(c&&PIXNET.read(c[1]))location.hash='play-'+c[1]}); // pix-room: the team goes on to the next chapter
addEventListener('hashchange',show);
// ACCOUNT, PLAYERS and LOG OUT show beside the name when the player is logged in
const acc=()=>{const b=make('button',{type:'button',textContent:'ACCOUNT',onclick:()=>open('account')});return b};
look=PIXSAVE.mount(document.getElementById('account'),()=>{words();const w=want;want='';if(typeof w==='function')w();else if(w)location.hash=w},()=>[acc(),...PIXPLAYERS.buttons()]); // log in here, for all chapters
show();
words();setInterval(()=>{if(!now)words()},1000);
/* ---------- the code of a chapter comes in before it is opened: for the chapter the player will most likely open, when this page is ready,
   and for another one when the mouse is on it. Songs and voices wait until they are needed. When a chapter opens, the others stop ---------- */
const got=new Set();
async function ready(page){if(got.has(page)||now||early&&early.page===page)return;if(early)early.stop.abort();const e=early={page,stop:new AbortController()},get=u=>fetch(u,{priority:'low',signal:e.stop.signal});
 try{const files=[...(await(await get(page+HTML)).text()).matchAll(/<(?:script|link)[^>]* (?:src|href)="((?:js|css|assets)\/[^"]+)"/g)].map(m=>m[1]).filter(u=>!u.includes('lang-vi'));
  await Promise.all(files.map(async u=>(await get(u)).blob()));got.add(page)}catch(x){}if(early===e)early=null}
const less=(navigator.connection||{}).saveData;
for(const[c,,a]of cards)a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&PIXUI.progress().open(c.n))ready(c.page)});
const soon=()=>setTimeout(()=>{if(now||less)return;const p=PIXUI.progress(),last=/^Chapter (\d)/.exec(PIXSAVE.data('playing')),c=PIXUI.CHAPTERS.find(c=>c.n===+(last||[0,1])[1]);if(p.open(c.n))ready(c.page).then(()=>{if(!now&&PIXLANG.lang!=='vi'&&(navigator.languages||[]).some(l=>/^vi/i.test(l)))fetch('js/lang-vi.js',{priority:'low'}).catch(()=>{})})},800); // the Vietnamese texts for a player who may pick them
document.readyState==='complete'?soon():addEventListener('load',soon);
}
