/* ===== PLAYER ACCOUNT: the whole Chapter 4 account goes into the player's one account (js/accounts.js) ===== */
{let mine='';const gate=PIXUI.gate(4,{UI,go:()=>goLink(),blank:()=>{U.classList.remove('hid');U.classList.add('full');U.innerHTML=''}});
PIXSAVE.start({id:'ch4',menu:()=>scene==='menu'&&['title','menu'].includes(curUI),
 ready:CH4READY,
 login(d){const c=d.ch4?rdAcc(JSON.parse(d.ch4).acc):null;let a;if(c){
  if(localStorage.getItem('pixch4new '+c.key)){localStorage.removeItem('pixch4new '+c.key);for(const u in DB.accs)if(DB.accs[u].key===c.key)delete DB.accs[u]} // this save came from the account server, so it counts and not the one that was here
  adopt(c);a=Object.values(DB.accs).find(q=>q.key===c.key)}
  if(!a){let u=d.name.toLowerCase(),n=2;while(Object.hasOwn(DB.accs,u))u=d.name.toLowerCase().slice(0,17)+(n++);const rude=clean4(d.name)!==d.name;if(rude)u='player'+(DB.n+1);a=newAcc(u,key(),false);a.name=rude?'####':d.name;DB.accs[u]=a}
  try{slotI=cl(JSON.parse(d.ch4).slot|0,0,2)}catch(e){}A=a;A.px=d.pass;mine=a.key;DB.last=a.u;PIXUI.four.wear(A);save();view();ui('menu');netSync().then(()=>{if(curUI==='menu')ui('menu')});gate.go()},
 look(d){localStorage.setItem('di_save',JSON.stringify(d));if(A){PIXUI.four.wear(A);view();gate.again()}},
 out(){if(A){save();push()}A=null;ui('title');PIXUI.home()},
 // the account was deleted
 gone(){mpLeave();S=null;scene='menu';if(A){delete DB.accs[A.u];DB.last='';A=null}save();ui('title')},
 get(){if(!A||A.key!==mine)return null;const s=scene!=='menu'&&S?S:saved();return{data:JSON.stringify({slot:lastI,acc:accCode(A)}),status:'Chapter 4: '+(s?(scene!=='menu'&&room?room.n.toLowerCase():'the school')+', '+DIFF[DK[s.diff]].n.toLowerCase()+(s.phase?', boss '+(s.phase+1):''):'menu')+', '+A.coins+' coins'}}})}
