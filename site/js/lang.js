/* ===== LANGUAGES =====
   The game is written in English. Vietnamese texts are in js/lang-vi.js.
   This file swaps every text on the page (and in the drawn game) when Tiếng Việt is chosen.
   The choice is kept in the browser, so the menu and all chapters use the same language.
   js/lang-vi.js is only downloaded for players who use Vietnamese: each page asks for it when it was picked before, words() when it is picked now. */
window.PIXLANG=(()=>{'use strict';
const KEY='pixlang',norm=s=>s.replace(/\s+/g,' ').trim(),low=new Map(),pats=[],memo=new Map(),root=document.documentElement;let VI={};
function learn(){VI=window.PIXVI||{};for(const k of Object.keys(VI)){low.set(k.toUpperCase(),VI[k]);
 if(k.includes('{}'))pats.push([new RegExp('^'+k.split('{}').map(x=>x.replace(/[.*+?^$()[\]\\|/{}]/g,'\\$&')).join('(.*?)')+'$'),VI[k],k.replace(/\{\}/g,'').length])}
pats.sort((a,b)=>b[2]-a[2])}
if(window.PIXVI)learn();
let coming=null;const words=()=>coming=coming||new Promise((ok,no)=>{const s=document.createElement('script');s.src='js/lang-vi.js';s.onload=()=>{learn();ok()};s.onerror=()=>{s.remove();coming=null;no()};document.head.append(s)});
const read=()=>{try{const v=localStorage.getItem(KEY);if(v==='vi'||v==='en')return v}catch(e){}return'en'}; // English until the player picks a language
let lang=read(),pick=lang;const missed=new Set();
/* one text: a whole match first, then the ones with {} in them */
function find(s,deep){if(!/\p{L}/u.test(s))return s;if(Object.hasOwn(VI,s))return VI[s];if(s===s.toUpperCase()&&low.has(s))return low.get(s).toUpperCase();
 const n=/^(\d+\. |[^\p{L}\p{N}\s"'(+@.,·{]+ )(.+)$/u.exec(s);if(n)return n[1]+find(n[2],deep);if(s.endsWith(':')&&!pats.some(p=>p[0].test(s)))return find(s.slice(0,-1),deep)+':';
 if(deep<4)for(const[r,v]of pats){const m=r.exec(s);if(m){let i=1;return v.replace(/\{=?\}/g,q=>{const x=m[i++]||'',y=q==='{=}'?'':x.trim();return y?x.replace(y,()=>find(y,deep+1)):x})}}
 missed.add(s);return s}
function vi(s){let r=memo.get(s);if(r===undefined){const k=norm(s);r=k?/^\s*/.exec(s)[0]+find(k,0)+/\s*$/.exec(s)[0]:s;if(memo.size>4000)memo.clear();memo.set(s,r)}return r}
const t=s=>lang==='vi'&&typeof s==='string'?vi(s):s;
/* --- texts of the page. The English text is remembered, so the language can change at any time --- */
const texts=new WeakMap(),attrs=new WeakMap(),NAMES=['placeholder','title','aria-label'];
const skip=e=>!e||/^(SCRIPT|STYLE|TEXTAREA)$/.test(e.tagName)||(e.closest&&e.closest('[data-raw]'))||(e.parentElement&&e.parentElement.id==='clog'&&e.querySelector('b')); // never change what players write in the chat
function text(n){const o=texts.get(n),d=n.data;if(o&&d===o.now){const w=t(o.en);if(w!==d){o.now=w;n.data=w}return}
 if(!d.trim()||skip(n.parentElement))return;const w=t(d);texts.set(n,{en:d,now:w});if(w!==d)n.data=w}
function attr(e,a){const d=e.getAttribute(a);if(!d||skip(e)&&e.tagName!=='TEXTAREA')return;let o=attrs.get(e);if(!o)attrs.set(e,o={});if(!o[a]||o[a].now!==d)o[a]={en:d,now:d};const w=t(o[a].en);if(w!==d){o[a].now=w;e.setAttribute(a,w)}}
function walk(n){if(n.nodeType===3)return text(n);if(n.nodeType!==1)return;const w=document.createTreeWalker(n,5);let c=n;do{if(c.nodeType===3)text(c);else for(const a of NAMES)if(c.hasAttribute(a))attr(c,a)}while(c=w.nextNode())}
/* --- the two buttons --- */
let bar=null;
function make(){bar=document.createElement('div');bar.id='pixlang';bar.dataset.raw='1';bar.setAttribute('role','group');bar.setAttribute('aria-label','Ngôn ngữ / Language');
 for(const[k,n]of[['vi','Tiếng Việt'],['en','English']]){const b=document.createElement('button');b.type='button';b.lang=k;b.dataset.k=k;b.textContent=n;b.onclick=e=>{e.stopPropagation();b.blur();set(k)};bar.append(b)}
 for(const e of['pointerdown','mousedown','touchstart'])bar.addEventListener(e,x=>x.stopPropagation());
 const menu=document.querySelector('main nav');if(menu)menu.parentElement.append(bar);else{bar.hidden=true;document.body.append(bar)}}
function paint(){root.lang=lang;for(const b of bar.children)b.setAttribute('aria-pressed',b.dataset.k===pick)}
function apply(){paint();walk(root)}
function set(k,quiet){if(k!=='vi'&&k!=='en')return;pick=k;if(k==='vi'&&!window.PIXVI){paint();words().then(()=>{if(pick===k)set(k,quiet)},()=>{if(pick===k){pick=lang;paint()}});return}if(!quiet)try{localStorage.setItem(KEY,k)}catch(e){}if(k===lang)return paint();lang=k;apply();if(!quiet&&parent!==self)parent.postMessage('pix-lang-'+k,'*')}
/* no flash of English while the page is still loading */
let veil=null;if(lang==='vi')try{veil=new CSSStyleSheet();veil.replaceSync('body{visibility:hidden}');document.adoptedStyleSheets=[...document.adoptedStyleSheets,veil]}catch(e){veil=null}
const go=()=>{make();apply();new MutationObserver(l=>{for(const m of l){if(m.type==='characterData')text(m.target);else if(m.type==='attributes')attr(m.target,m.attributeName);else for(const n of m.addedNodes)walk(n)}}).observe(root,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:NAMES});
 if(veil)document.adoptedStyleSheets=document.adoptedStyleSheets.filter(s=>s!==veil)};
/* a panel over the whole screen that scrolls has its scrollbar at the right edge. The buttons move left of it, so they never sit on it */
function fit(){if(!bar||bar.hidden)return;let sb=0;if(getComputedStyle(bar).position==='fixed'){const r=bar.getBoundingClientRect(),y=Math.min(innerHeight-1,Math.max(0,r.top+r.height/2));
 for(const e of document.elementsFromPoint(innerWidth-2,y)){if(e===bar||bar.contains(e)||e===root||e===document.body)continue;const w=e.offsetWidth-e.clientWidth;if(w>0&&e.scrollHeight>e.clientHeight){const c=getComputedStyle(e);sb=Math.max(sb,w-parseFloat(c.borderLeftWidth)-parseFloat(c.borderRightWidth))}}}
 const m=sb>0?Math.round(sb)+'px':'';if(bar.style.marginRight!==m)bar.style.marginRight=m}
setInterval(fit,400);addEventListener('resize',fit);
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',go):go();
addEventListener('storage',e=>{if(e.key===KEY)set(e.newValue,true)});
addEventListener('message',e=>{const m=/^pix-lang-(vi|en)$/.exec(e.data);const f=document.getElementById('game');if(m&&f&&e.source===f.contentWindow)set(m[1],true)});
return{t,set,get lang(){return lang},show(on){if(bar)bar.hidden=!on},missed}})();
