/* ===== PLAYER ACCOUNT: Chapter 5 has its own save (its game and achievements), and shares coins, classes, looks and friends with Chapter 4 ===== */
{let mine='',lastCh4='',lastB='',lastT=0;const known=new Set(),gate=HUB?null:PIXUI.gate(5,{UI,go:()=>goLink(),blank:()=>{U.classList.remove('hid');U.classList.add('full');U.innerHTML=''}});
PIXSAVE.start({id:'ch5',also:['ch4'],menu:()=>HUB?HUB.idle():scene==='menu'&&['title','menu'].includes(curUI),lang:()=>HUB||scene==='menu'&&['title','menu'].includes(curUI),begin:()=>{if(HUB&&!A)PIXUI.home()},
 ready:CH4READY,
 login(d){lastCh4=d.ch4||'';const c=d.ch4?rdAcc(JSON.parse(d.ch4).acc):null;let a;if(c){
  if(localStorage.getItem('pixch4new '+c.key)){for(const u in DB.accs)if(DB.accs[u].key===c.key)delete DB.accs[u]} // from the account server: it counts. The mark stays for Chapter 4
  adopt(c);a=Object.values(DB.accs).find(q=>q.key===c.key)}
  if(!a){let u=d.name.toLowerCase(),n=2;while(Object.hasOwn(DB.accs,u))u=d.name.toLowerCase().slice(0,17)+(n++);const rude=clean4(d.name)!==d.name;if(rude)u='player'+(DB.n+1);a=newAcc(u,key(),false);a.name=rude?'####':d.name;DB.accs[u]=a}
  A=a;A.px=d.pass;mine=a.key;
  if(d.ch5)try{const x=JSON.parse(d.ch5);if(Array.isArray(x.s))D5[a.key]=okS(x.s);D5ok.add(a.key);if(x.a&&typeof x.a==='object'){const o=D5[a.key+'~a']={};for(const k in ACH5)if(x.a[k]===1||x.a[k]===2)o[k]=x.a[k]}if(!known.has(a.key))slotI=cl(x.slot|0,0,2)}catch(e){}known.add(a.key);
  DB.last=a.u;PIXUI.four.wear(A);save();view();if(HUB)HUB.show();else{ui('menu');gate.go()}},
 look(d){localStorage.setItem('di_save',JSON.stringify(d));if(A){PIXUI.four.wear(A);view();if(gate)gate.again()}},
 out(){if(A){save();push()}A=null;ui('title');PIXUI.home()},
 // the account was deleted
 gone(){mpLeave();S=null;scene='menu';if(A){delete DB.accs[A.u];DB.last='';delete D5[A.key];delete D5[A.key+'~a'];A=null}save();ui('title')},
 get(){if(!A||A.key!==mine)return null;const s=scene!=='menu'&&S?S:saved(),body=JSON.stringify([SL(),AC5()])+lastI;if(body!==lastB){lastB=body;lastT=Date.now()}
  let o={};try{o=JSON.parse(lastCh4||'{}')}catch(e){}
  return{data:JSON.stringify({slot:lastI,at:lastT,s:SL(),a:AC5()}),more:{ch4:JSON.stringify({slot:o.slot||0,acc:accCode(A)})},status:'Chapter 5: '+(s?(scene!=='menu'&&room?room.n.toLowerCase():'the pot')+', '+DIFF[DK[s.diff]].n.toLowerCase():'menu')+', '+A.coins+' coins',quiet:!!HUB}}})}
