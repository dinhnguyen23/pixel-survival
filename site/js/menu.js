/* ===== THE HOME SCREEN ===== the chapters come from PIXUI.CHAPTERS in js/shared.js */
{
const frame=document.getElementById('game'),main=document.querySelector('main'),nav=main.querySelector('nav'),menu=main.querySelector('.pmenu'),cards=[];let now=0,look=null,want=0;
const make=(t,p,...k)=>{const e=document.createElement(t);Object.assign(e,p);e.append(...k);return e};
nav.style.setProperty('--n',PIXUI.CHAPTERS.length);
for(const c of PIXUI.CHAPTERS){const word=make('i',{textContent:'PLAY'}),a=make('a',{href:'#chapter-'+c.n,className:'pcard'},make('img',{src:'assets/pics/'+c.pic,alt:'',width:800,height:450}),make('b',{textContent:'Chapter '+c.n}),make('span',{textContent:c.name}),word);
 // Chapters 4 and 5 are played with an account: log in first, then the chapter opens by itself
 a.onclick=e=>{if(c.account&&!PIXSAVE.name){e.preventDefault();want=c.n;PIXSAVE.say('Chapter '+c.n+' needs an account. Log in or register here.');const f=document.querySelector('#account .pn');if(f){f.scrollIntoView({block:'center',behavior:'smooth'});f.focus({preventScroll:true})}}};
 cards.push([c,word]);nav.append(a)}
for(const[t,f]of[['SETTING',PIXUI.settings],['HOW TO PLAY',PIXUI.howAll],['CREDITS',PIXUI.credits],['SKIN',PIXUI.skin]])menu.append(make('button',{type:'button',className:'pb',textContent:t,onclick:e=>{const b=e.currentTarget;f(()=>{PIXUI.close();b.focus({preventScroll:true})})}}));
// which chapters have a game to continue; a new player sees that Chapter 1 is the start
const words=()=>{const s=cards.map(([c])=>PIXSAVE.saved(c.n).here),any=s.includes(true);cards.forEach(([c,w],i)=>{const t=s[i]?'CONTINUE':!any&&c.n===1?'START HERE':'PLAY',old=w.dataset.t;if(old!==t){w.dataset.t=t;w.textContent=t}w.className=s[i]||t==='START HERE'?'go':''})};
// each chapter is its own page: #chapter-1 ... The number after # tells the page of Chapters 2 and 3 which one to start
const show=()=>{const m=/^#chapter-(\d+)/.exec(location.hash),c=m&&PIXUI.CHAPTERS.find(c=>c.n===+m[1]),n=c?c.n:0;if(n===now)return;now=n;main.hidden=!!n;frame.hidden=!n;PIXUI.close();frame.src=c?c.page+'.html#'+n:'about:blank';if(!n){window.scrollTo(0,0);if(look)look();words()}};
frame.addEventListener('load',()=>{if(now)frame.contentWindow.focus()});
addEventListener('message',e=>{if(e.source===frame.contentWindow&&e.data==='pix-home')location.hash=''});
addEventListener('hashchange',show);show();
look=PIXSAVE.mount(document.getElementById('account'),()=>{words();if(want){const n=want;want=0;location.hash='chapter-'+n}}); // log in here, for all chapters
words();setInterval(()=>{if(!now)words()},1000);
}
