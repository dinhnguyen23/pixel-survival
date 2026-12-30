/* ===== PLAYERS, FRIENDS, CLANS AND TEAMS =====
   The PLAYERS button beside LOG OUT on the Home screen. Everything is kept by the account server (_worker.js), so it needs a log in.
   Friends, clans and teams always need a yes from the other side, and players can only chat inside an online game.
   PLAY WITH FRIENDS (TEAM UP) makes a new game with a waiting room (js/online.js) and calls friends or clan members into it. It shows only when there is a game server. */
const PIXPLAYERS=(()=>{'use strict';
const{el,button,screen,row}=PIXUI,ASK=20000; // how often the Home screen looks for new requests and invites
let me=null,play=null,atHome=()=>false,busy=()=>false,back=null,tab='all',body=null,note=null,turn=0,opener=null,call=null,said='',user='';const no=new Set();
const SEEN={now:'online now',today:'today',yesterday:'yesterday',week:'this week',month:'this month',long:'long ago'};
const WRONG={nobody:'That is not here any more.',slow:'That was a lot at once. Try again later.',many:'The friend list is full.',clanfull:'The clan is full, or the player is in a clan already.',noclan:'You are not in a clan.',inclan:'Leave your clan first.',hasclan:'That player is in a clan already.',taken:'That clan name is taken.',rude:'Choose another name for your clan.',short:'Use 2 to 20 letters or numbers.',lead:'Only the leader of the clan can do that.',friend:'Only friends can be invited.',out:'Log out and log in again, then it works.'};
const wrong=e=>WRONG[e&&e.code]||'No connection to the server. Try again in a moment.';
const tell=t=>{if(note)note.textContent=t};
const raw=(t,p={})=>{const e=el(t,p);e.dataset.raw=1;return e},dim=t=>el('p',{className:'dim',textContent:t}),h=t=>el('h3',{textContent:t});
/* ask the server. Buttons that do something use act: it shows what went wrong and draws the list again */
const load=async()=>{const n=PIXSAVE.name,r=await PIXSAVE.api('mine');if(n!==PIXSAVE.name)throw Object.assign(new Error('out'),{code:'out'});user=n;me=r;badge();return r};
const act=(path,o,done='',then)=>async b=>{b.disabled=true;try{const r=await PIXSAVE.api(path,o);await load();if(then)then(r);else await fill();tell(typeof done==='function'?done(r):done)}catch(e){if(e.code==='nobody')no.add(o.name);b.disabled=false;tell(wrong(e))}};
/* things that can't be undone need a second tap */
const sure=(t,f)=>button(t,b=>{if(b.dataset.sure)return f(b);b.dataset.sure=1;b.textContent='SURE?';setTimeout(()=>{if(b.isConnected&&!b.disabled){delete b.dataset.sure;b.textContent=t}},4000)});
const face=(who,k)=>PIXHERO.picture({...PIXHERO.colours(PIXHERO.get(who)?who:'explorer'),who:PIXHERO.get(who)?who:'explorer',eq:{}},k);
/* the part of the day, the usual way, in the viewer's own time: morning 5-11, noon 11-13, afternoon 13-18, evening 18-22, night 22-5 */
const PART=[['this morning','noon today','this aft.','this evening','tonight','last night'],['yest. morning','yest. noon','yest. aft.','yest. evening','last night','2 nights ago']];
const when=p=>{if(!(p.at>0))return SEEN[p.seen];const t=new Date(p.at),d0=new Date();d0.setHours(0,0,0,0);
 const day=Math.round((new Date(t.getFullYear(),t.getMonth(),t.getDate())-d0)/864e5),h=t.getHours();
 if(day>0||day<-2)return SEEN[p.seen];if(day===-2)return h>=22?'2 nights ago':'2 days ago';
 const i=h<5?5:h<11?0:h<13?1:h<18?2:h<22?3:4;return PART[-day][i]};
const seen=p=>el('span',{className:'dim'+(p.seen==='now'?' now':''),textContent:p.seen==='now'?SEEN.now:'Last login: '+when(p)});
/* one player in a list. The left part opens the profile */
const line=(p,...right)=>{const b=el('button',{type:'button',className:'pwho',onclick:()=>person(p)},face(p.who,2),el('span',{},raw('b',{textContent:p.name}),p.clan?raw('span',{className:'pclan',textContent:'['+p.clan+']'}):'',seen(p)));return el('div',{className:'pman'},b,...right)};
/* the player who looks at the list: first in it, no buttons */
const self=p=>el('div',{className:'pman on'},el('div',{className:'pwho'},face(p.who,2),el('span',{},raw('b',{textContent:p.name}),p.clan?raw('span',{className:'pclan',textContent:'['+p.clan+']'}):'',seen(p),...(p.hidden?[el('span',{className:'dim',textContent:'Hidden: only your friends and your clan see you here.'})]:[]))),el('b',{className:'pyou',textContent:'YOU'}));
const list=(l,f)=>el('div',{className:'pmen'},...l.map(f));
const add=p=>p.rel==='friend'?el('span',{className:'dim',textContent:'friend'}):p.rel==='asked'?el('span',{className:'dim',textContent:'asked'}):p.rel==='asks'?button('ACCEPT',act('answer',{name:p.name,yes:true},'You are friends now!'),'go'):button('+ FRIEND',act('ask',{name:p.name},asked),'');
const asked=r=>r.friend?'You are friends now!':'Asked. You are friends when they accept.';
const friends=()=>me.near.filter(p=>p.rel==='friend'),asks=()=>me.near.filter(p=>p.rel==='asks'),mates=()=>me.near.filter(p=>p.mate);
const news=()=>me&&user===PIXSAVE.name?{friends:asks().length+teams().length,clans:me.invites.length+(me.clan?me.clan.joins.length:0)}:{friends:0,clans:0};
const teams=()=>PIXNET.on?me.teams:[];

/* ---------- the screen with three tabs ---------- */
const count=(t,n)=>n?t+' ('+n+')':t;
function open(onBack,k=tab){back=onBack||back;tab=k;body=el('div',{className:'pbody'},dim('One moment...'));note=el('p',{className:'pmsg',role:'status'});const n=news();
 screen('PLAYERS',[row([['all','PLAYERS'],['friends',count('FRIENDS',n.friends)],['clans',count('CLANS',n.clans)]],k,k=>k!==tab&&open(back,k)),body,note],()=>{body=note=null;back()},'BACK','mid ptop');fill()}
const again=()=>open(back,tab);
async function fill(){const b=body,t=++turn;if(!b)return;try{if(!me||user!==PIXSAVE.name||tab!=='all')await load();if(body!==b||t!==turn)return;await TABS[tab](b,()=>body===b&&t===turn)}catch(e){if(body===b&&t===turn){b.replaceChildren(button('TRY AGAIN',fill));tell(wrong(e))}}}
/* a list from the server with a search box and MORE */
let words={all:'',clans:''};
function finder(k,path,label,make,empty){const box=el('input',{maxLength:20,autocomplete:'off',autocapitalize:'none',spellcheck:false,value:words[k],placeholder:label}),out=el('div',{className:'pbody'}),men=el('div',{className:'pmen'});box.setAttribute('aria-label',label);let n=0,wait=0;
 const get=async skip=>{const t=++n;clearTimeout(wait);try{const r=await PIXSAVE.api(path,{q:box.value,skip});if(t!==n)return;if(!skip)men.replaceChildren();men.append(...r.list.map(make));out.replaceChildren(men,...(men.children.length?[]:[dim(box.value.trim()?'Nobody found with this name.':empty)]),...(r.next?[button('MORE',()=>get(r.next))]:[]));if(!skip)tell('')}catch(e){if(t===n)tell(wrong(e))}};
 box.oninput=()=>{words[k]=box.value;clearTimeout(wait);wait=setTimeout(()=>get(0),500)};return{parts:[el('div',{className:'pcode'},box,button('SEARCH',()=>get(0))),out],get}}
const TABS={
 async all(b,now){const f=finder('all','players','Search a player',p=>p.me?self(p):line(p,add(p)),'Nobody here yet.');await f.get(0);if(!now())return;
  const show=button('',act('hide',{on:!me.hidden}),'ptick');show.textContent=me.hidden?'OFF':'ON';show.setAttribute('aria-pressed',!me.hidden);
  b.replaceChildren(...f.parts,el('label',{className:'prow'},el('span',{textContent:'Show me in this list'}),show),dim('You are first, then the last login is on top. Others see your name, your character, your clan and the day of your last login. Only friends and your clan see when you are online.'))},
 friends(b){const f=friends(),q=asks(),w=me.near.filter(p=>p.rel==='asked'),old=PIXSAVE.oldFriends().filter(n=>!no.has(n)&&n.toLowerCase()!==me.name.toLowerCase()&&![...me.near.map(p=>p.name),...me.blocked].some(m=>m.toLowerCase()===n.toLowerCase()));
  b.replaceChildren(...teams().map(invite),...(PIXNET.on&&f.length+mates().length?[button('TEAM UP',()=>team(again),'go')]:[]),
   ...(q.length?[h('They want to be friends'),list(q,p=>line(p,add(p),button('NO',act('answer',{name:p.name,yes:false}))))]:[]),
   h('YOUR FRIENDS'),f.length?list(f,p=>line(p,...(PIXNET.on?[button('TEAM UP',()=>team(again,p.name))]:[]))):dim('No friends yet. Look for them in PLAYERS and press + FRIEND.'),
   ...(w.length?[h('Waiting for their answer'),list(w,p=>line(p,button('CANCEL',act('unfriend',{name:p.name}))))]:[]),
   ...(old.length?[h('Friends from before'),dim('Ask them once, then you are friends in the new list.'),list(old,n=>el('div',{className:'pman'},raw('b',{textContent:n}),button('+ FRIEND',act('ask',{name:n},asked))))]:[]),
   ...(me.blocked.length?[h('Blocked'),list(me.blocked,n=>el('div',{className:'pman'},raw('b',{textContent:n}),button('UNBLOCK',act('block',{name:n,on:false}))))]:[]))},
 async clans(b,now){const c=me.clan,m=mates(),f=finder('clans','clans','Search a clan',clan,'No clans yet. Make the first one!');await f.get(0);if(!now())return;
  b.replaceChildren(...me.invites.map(n=>el('div',{className:'pcall'},el('p',{textContent:'You are invited to the clan '+n+'.'}),el('div',{className:'ptwo'},button('JOIN CLAN',act('clanAsk',{clan:n},'Welcome to your clan!'),'go'),button('NO',act('clanNo',{clan:n}))))),
   ...(c?[el('h3',{},'YOUR CLAN',': ',raw('span',{textContent:c.name})),...(PIXNET.on&&m.length?[button('TEAM UP',()=>team(again),'go')]:[]),
     ...(c.joins.length?[h('They want to join'),list(c.joins,p=>line(p,button('ACCEPT',act('clanTake',{name:p.name,yes:true}),'go'),button('NO',act('clanTake',{name:p.name,yes:false}))))]:[]),
     m.length?list(m,p=>line(p,...(p.lead?[el('span',{className:'dim',textContent:'leader'})]:[]))):dim(c.lead?'You are alone here. Open a friend and press INVITE TO MY CLAN.':'You are alone here.'),sure('LEAVE THE CLAN',act('clanLeave',{}))]
    :[button('MAKE A CLAN',make)]),
   h('ALL CLANS'),...f.parts)}};
const clan=c=>el('div',{className:'pman'},el('div',{className:'pwho'},el('span',{},raw('b',{textContent:c.name}),el('span',{},el('span',{textContent:'Players: '+c.n}),' · ',el('span',{textContent:'Leader:'}),' ',raw('span',{textContent:c.lead})),seen(c))),
 ...(c.mine?[el('span',{className:'dim',textContent:'your clan'})]:me.clan?[]:c.asked?[button('CANCEL',act('clanNo',{clan:c.name}))]:[button('JOIN CLAN',act('clanAsk',{clan:c.name},r=>r.in?'Welcome to your clan!':'Asked. The leader has to accept you.'),c.invited?'go':'')]));
function make(){const box=el('input',{maxLength:20,autocomplete:'off',spellcheck:false,placeholder:'Name of the clan'});box.setAttribute('aria-label','Name of the clan');body=null;note=el('p',{className:'pmsg',role:'status'});
 screen('MAKE A CLAN',[el('p',{textContent:'You are the leader: you invite friends and decide who can join. A clan has up to 30 players.'}),el('div',{className:'pcode'},box,button('MAKE',b=>act('clanNew',{name:box.value},'Your clan is ready!',()=>open(back,'clans'))(b),'go')),note],again)}

/* ---------- one player ---------- */
function person(p){const now=me.near.find(q=>q.name===p.name)||p,stay=()=>person(now.rel==='friend'||now.mate?{...p,rel:'',mate:false}:p),o={name:p.name},parts=[];body=null;note=el('p',{className:'pmsg',role:'status'});
 const go=(t,path,x,done,f,c='')=>button(t,act(path,{...o,...x},done,f||again),c);
 if(now.rel==='friend'||now.mate){if(PIXNET.on)parts.push(button('TEAM UP',()=>team(()=>person(p),p.name),'go'))}
 if(now.rel==='asks')parts.push(go('ACCEPT','answer',{yes:true},'You are friends now!',null,'go'),go('NO','answer',{yes:false}));
 else if(now.rel==='asked')parts.push(go('CANCEL THE REQUEST','unfriend',{}));
 else if(now.rel!=='friend')parts.push(go('+ FRIEND','ask',{},asked,stay,'go'));
 if(me.clan&&me.clan.lead&&now.rel==='friend'&&!now.clan)parts.push(now.invited?dim('Invited to your clan.'):go('INVITE TO MY CLAN','clanInvite',{},r=>r.in?'They are in your clan now!':'Invited to your clan.',()=>person(p)));
 if(me.clan&&me.clan.lead&&now.mate)parts.push(sure('TAKE OUT OF MY CLAN',act('clanKick',o,'',again)));
 if(now.rel==='friend')parts.push(sure('REMOVE FRIEND',act('unfriend',o,'Removed from your friends.',again)));
 parts.push(sure('BLOCK',act('block',{...o,on:true},'Blocked. You do not see each other in the list any more.',again)));
 screen('PLAYER',[el('div',{className:'pface'},face(p.who,7),raw('b',{textContent:p.name}),...(now.clan?[el('span',{},el('span',{textContent:'Clan:'}),' ',raw('span',{textContent:now.clan}))]:[]),seen(now)),...parts,note],again)}

/* ---------- PLAY WITH FRIENDS: pick who comes (friends who are online, the clan), then the waiting room ---------- */
async function team(onBack,first=''){body=null;note=el('p',{className:'pmsg',role:'status'});const men=el('div',{className:'pmen'},dim('One moment...')),quick=el('div',{className:'ptwo'}),pick=new Set(first?[first]:[]),max=PIXNET.CAP-1;
 const go=n=>async b=>{if(!pick.size)return wait(PIXNET.code(n),{host:true,back:onBack});b.disabled=true;const code=PIXNET.code(n),asked=[];let bad=null;for(const name of pick)try{await PIXSAVE.api('team',{name,code});asked.push(name)}catch(e){bad=e}if(!asked.length){b.disabled=false;return tell(wrong(bad))}wait(code,{host:true,asked,back:onBack})};
 screen('PLAY WITH FRIENDS',[el('p',{textContent:'Invite your friends who are online, or your whole clan. They see your invite on their Home screen for 10 minutes. Then you all wait in the waiting room, and you start the game when you want, also alone.'}),quick,men,h('START A GAME'),el('div',{className:'ponline'},...PIXUI.starts((n,b)=>go(n)(b),()=>team(onBack,first))),note],onBack);
 try{await load()}catch(e){men.replaceChildren();return tell(wrong(e))}
 // friends who are online first, then the clan, then the other friends
 const on=p=>p.rel==='friend'&&p.seen==='now',l=[...me.near.filter(on),...me.near.filter(p=>p.mate&&!on(p)),...me.near.filter(p=>p.rel==='friend'&&!on(p)&&!p.mate)].filter((p,i,a)=>a.indexOf(p)===i),rows=[];
 const all=(t,f)=>{const g=l.filter(f);return g.length?button(t+' ('+g.length+')',()=>{for(const p of g)if(pick.size<max)pick.add(p.name);for(const r of rows)r()}):null};
 quick.replaceChildren(...[all('ALL ONLINE FRIENDS',on),me.clan?all('MY WHOLE CLAN',p=>p.mate):null].filter(Boolean));
 men.replaceChildren(...(l.length?l.map(p=>{const b=el('button',{type:'button',className:'pwho',onclick:()=>{if(pick.has(p.name))pick.delete(p.name);else if(pick.size<max)pick.add(p.name);paint()}},face(p.who,2),el('span',{},raw('b',{textContent:p.name}),...(p.mate?[el('span',{className:'pclan',textContent:'clan'})]:[]),seen(p)),el('i')),w=el('div',{className:'pman'},b),paint=()=>{const on=pick.has(p.name);w.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.lastChild.textContent=on?'✔':''};paint();rows.push(paint);return w}):[dim('No friends yet. Look for them in PLAYERS and press + FRIEND.')]))}
/* ---------- the waiting room: a tavern (js/hall.js) with everybody who is here. The player who made it presses START GAME:
   the door in the north opens, everybody walks in, and the game opens (the chapter, in the same room).
   host: made it (the room is made now), asked: the names that were invited, they come in without a question */
async function wait(code,{host=false,asked=[],back:onBack=()=>PIXUI.close()}={}){body=null;note=el('p',{className:'pmsg',role:'status'});const n=+code[0],c=PIXUI.CHAPTERS.find(x=>x.n===n),hall=PIXHALL.make({say:t=>{tip.textContent=t}}),tip=el('p',{className:'phtip',role:'status'}),who=el('p',{className:'dim'}),start=button('START GAME',()=>{if(!r||going)return;r.start();done()},'go'),info=el('p',{className:'plast'});
 let r=null,clock=0,gone=false,going=false,others=[];const names=new Set(asked.map(a=>a.toLowerCase())),mine=PIXUI.look().SKIN;start.hidden=true;who.dataset.raw=1;
 const leave=()=>{gone=true;clearInterval(clock);hall.stop();if(r)r.leave();r=null};
 function done(){if(gone||going)return;going=true;clearInterval(clock);start.hidden=true;info.textContent='The door opens!';hall.go(()=>{if(gone)return;gone=true;const q=r;r=null;if(q)q.leave();play(code,false)})}
 const box=screen('WAITING ROOM',[el('h3',{},el('span',{textContent:'Chapter '+n}),': ',el('span',{textContent:c?c.name:''})),hall.canvas,tip,info,who,note],()=>{leave();onBack()},'LEAVE','wide room');
 {const b=box.querySelector('.pback');hall.canvas.after(el('div',{className:'pwb proomb'},start,...(b?[b]:[])))} // the two buttons right under the room, the texts below themtip.textContent='Tap the floor to walk, the bar for a beer, an item on the rack to read about it.';
 hall.set([{n:PIXSAVE.name,lk:mine,me:true}]);
 try{r=await PIXNET.join(code,host,{wait:host,lobby:true,auto:name=>names.has(name.toLowerCase()),started:done})}catch(e){if(!gone)tell(PIXNET.why(e));return}
 if(gone){r.leave();return}if(!host&&r.started){hall.set([{n:PIXSAVE.name,lk:mine,me:true}]);return done()} // the game started already: straight in
 const where=()=>Object.assign({v:0,n:PIXSAVE.name,lk:mine},hall.mine()||{});r.presence(where());
 r.onPeers(c=>{others=c.peers.filter(p=>!p.me&&p.presence&&p.presence.v===0).map(p=>({n:String(p.presence.n||'?').slice(0,20),lk:p.presence.lk&&typeof p.presence.lk==='object'&&JSON.stringify(p.presence.lk).length<2000?p.presence.lk:null,x:+p.presence.x,y:+p.presence.y,b:!!p.presence.b}))},e=>{if(!gone){leave();tell(PIXNET.why(e))}});
 const paint=()=>{if(!r||going)return;if(!hall.canvas.isConnected){leave();return}const l=[{n:PIXSAVE.name,lk:mine,me:true},...others];hall.set(l);who.textContent=l.map(p=>p.n).join(', ');
  info.textContent=host?'Waiting for your friends. Press START GAME when you are ready, also alone.':'Waiting for '+r.name+' to start the game.';start.hidden=!host;start.textContent='START GAME ('+l.length+')'};
 let k=0;paint();clock=setInterval(()=>{if(!r||going)return;r.presence(where());if(++k%4===0)paint();else hall.set([{n:PIXSAVE.name,lk:mine,me:true},...others])},250)}
/* somebody calls: JOIN goes into the game */
const invite=(t,big)=>el('div',{className:'pcall'},...(big?[el('b',{className:'pcallh',textContent:'👥 YOU ARE INVITED!'})]:[]),el('p',{textContent:t.by+' invites you to play Chapter '+t.code[0]+'!'}),el('div',{className:'ptwo'},button('JOIN GAME',()=>{if(!PIXUI.progress().open(+t.code[0])){const l=!!body;body=null;answer(t);return PIXUI.locked(+t.code[0],()=>l?again():PIXUI.close(),{why:'invite'})}answer(t);if(atHome())return wait(t.code);location.hash='';setTimeout(()=>wait(t.code),250)},'go'),button('NO',()=>answer(t))));
function answer(t){me.teams=me.teams.filter(q=>q!==t);PIXSAVE.api('teamDone',{name:t.by}).catch(()=>{});badge();if(body)fill()}

/* ---------- on the Home screen: the button and the invites ---------- */
function badge(){const n=news(),t=count('PLAYERS',n.friends+n.clans);if(opener&&opener.textContent!==t&&said!==t)opener.textContent=said=t;
 const now=me&&user===PIXSAVE.name&&!busy()?teams()[0]:null,key=now?now.by+now.code:'';if((call?call.dataset.key:'')===key)return;if(call)call.remove();call=null;if(!now)return;call=invite(now,true);call.id='pixcall';call.dataset.key=key;call.setAttribute('role','alert');document.body.append(call)}
const buttons=()=>{if(!PIXSAVE.online)return[];said='';opener=button('PLAYERS',b=>open(()=>{PIXUI.close();if(opener)opener.focus({preventScroll:true})}));badge();return[opener]};
const look=()=>{badge();if(PIXSAVE.token&&!busy()&&!document.hidden)load().catch(()=>{})}; // also while a chapter is open alone: invites pop up there too
function start(o){play=o.play;atHome=o.home;if(o.busy)busy=o.busy;setInterval(look,ASK);setTimeout(look,1500);setInterval(badge,1000);document.addEventListener('visibilitychange',look)}
return{start,buttons,open,team,wait}})();
