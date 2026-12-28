/* ===== PLAYER ACCOUNT: the whole Chapter 4 account goes into the player's one account (js/accounts.js) ===== */
{let mine='';
PIXSAVE.start({id:'ch4',menu:()=>scene==='menu'&&['title','menu'].includes(curUI),
 ready:CH4READY.then(()=>{if(openS)setTimeout(()=>{if(!A)PIXSAVE.open(openS);openS=''},50)}),
 login(d){const c=d.ch4?rdAcc(JSON.parse(d.ch4).acc):null;let a;if(c){
  if(localStorage.getItem('pixch4new '+c.key)){localStorage.removeItem('pixch4new '+c.key);for(const u in DB.accs)if(DB.accs[u].key===c.key)delete DB.accs[u]} // this save came from the account server, so it counts and not the one that was here
  adopt(c);a=Object.values(DB.accs).find(q=>q.key===c.key)}
  if(!a){let u=d.name.toLowerCase(),n=2;while(Object.hasOwn(DB.accs,u))u=d.name.toLowerCase().slice(0,17)+(n++);const rude=clean4(d.name)!==d.name;if(rude)u='player'+(DB.n+1);a=newAcc(u,key(),false);a.name=rude?'####':d.name;DB.accs[u]=a}
  A=a;A.px=d.pass;mine=a.key;DB.last=a.u;save();view();lobbySet();ui('menu');netSync().then(()=>{if(curUI==='menu')ui('menu')});goJoin()},
 out(){if(A){save();push()}A=null;ui('title')},
 get(){if(!A||A.key!==mine)return null;const s=scene!=='menu'&&S?S:A.slots[slotI];return{data:JSON.stringify({slot:slotI,acc:accCode(A)}),status:'Chapter 4: '+(s?(scene!=='menu'&&room?room.n.toLowerCase():'slot '+(slotI+1))+', '+DIFF[DK[s.diff]].n.toLowerCase()+(s.phase?', boss '+(s.phase+1):''):'menu')+', '+A.coins+' coins'}},
 load(t){let i=0;try{i=JSON.parse(t).slot|0}catch(e){}if(!A)return false;if(!A.slots[i])i=A.slots.findIndex(Boolean);if(i<0){ui('slots');return true}play(i);return true}})}
