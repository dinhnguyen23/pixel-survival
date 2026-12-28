{
const names={"chapter-1": "Chapter 1", "chapter-2-3": "Chapter 2 + 3", "chapter-4": "Chapter 4"},frame=document.getElementById('game'),main=document.querySelector('main');let now='',look=null;
// each chapter is its own page: #chapter-1, #chapter-2-3, #chapter-4
const show=()=>{const k=location.hash.slice(1),id=Object.hasOwn(names,k)?k:'';if(id===now)return;now=id;main.hidden=!!id;frame.hidden=!id;frame.src=id?id+'.html':'about:blank';if(!id){window.scrollTo(0,0);if(look)look()}};
frame.addEventListener('load',()=>{if(now)frame.contentWindow.focus()});
addEventListener('message',e=>{if(e.source===frame.contentWindow&&e.data==='pix-home')location.hash=''});
addEventListener('hashchange',show);show();
look=PIXSAVE.mount(document.getElementById('account')); // log in here, for all chapters
}
