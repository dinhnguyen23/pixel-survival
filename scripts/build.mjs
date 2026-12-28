// Makes the folder dist/ from site/: the same website, but quicker to load. The workflow sends dist/ to Cloudflare.
//   node scripts/build.mjs
// 1. js and css get smaller (esbuild).
// 2. Every js and css file, and every folder in assets, gets a mark in its name that comes from what is in it: js/shared.1a2b3c4d.js.
//    So a browser can keep these files for 30 days (_headers) and still gets a new version at once: the pages are always asked for again, and they have the new names.
// In the code, write the normal names between quotes: 'js/lang-vi.js' or 'assets/music/'.
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {cpSync,existsSync,readdirSync,readFileSync,renameSync,rmSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';

const OUT='dist',read=f=>readFileSync(join(OUT,f),'utf8'),write=(f,t)=>writeFileSync(join(OUT,f),t),list=d=>readdirSync(join(OUT,d)).sort();
const mark=(...parts)=>{const h=createHash('sha256');for(const p of parts)h.update(p);return h.digest('hex').slice(0,8)};
const names=new Map(); // old name -> new name
const rename=t=>{for(const[a,b]of names)t=t.replaceAll(a,b);return t};

rmSync(OUT,{recursive:true,force:true});
cpSync('site',OUT,{recursive:true});

const code=['js','css'].flatMap(d=>list(d).map(f=>d+'/'+f));
execFileSync('npx',['--yes','esbuild@0.28.2',...code.map(f=>join(OUT,f)),'--minify','--charset=utf8','--log-level=warning','--allow-overwrite','--outbase='+OUT,'--outdir='+OUT],{stdio:'inherit'});

for(const d of list('assets')){
  const dir='assets/'+d,name=dir+'-'+mark(...list(dir).flatMap(f=>[f,readFileSync(join(OUT,dir,f))]));
  renameSync(join(OUT,dir),join(OUT,name));names.set(dir+'/',name+'/');
}
// first the files that name no other file, then the ones that name those
for(let left=code;left.length;){
  const now=left.filter(f=>!left.some(g=>g!==f&&read(f).includes(g)));
  if(!now.length)throw Error('These files name each other: '+left);
  for(const f of now){const t=rename(read(f)),name=f.replace(/\.(\w+)$/,'.'+mark(t)+'.$1');write(f,t);renameSync(join(OUT,f),join(OUT,name));names.set(f,name)}
  left=left.filter(f=>!now.includes(f));
}

// In the seconds of an update, a page can be new while a file is still missing. Then the browser gets it once more and opens the page again.
// Browsers would keep a wrong answer for 30 days, so this also looks at pictures and fonts.
const again=`<script>{const l=new Set();addEventListener('error',e=>{const t=e.target,u=t&&(/^(SCRIPT|IMG)$/.test(t.tagName)?t.src:t.tagName==='LINK'&&t.href);if(u&&u.startsWith(location.origin))l.add(u)},true);
if(document.fonts)document.fonts.addEventListener('loadingerror',()=>{for(const r of performance.getEntriesByType('resource'))if(/woff2$/.test(r.name))l.add(r.name)});
addEventListener('load',()=>setTimeout(()=>{try{if(!l.size||!navigator.onLine||sessionStorage.pixagain>Date.now()-6e4)return;sessionStorage.pixagain=Date.now()}catch(e){return}Promise.allSettled([...l].map(u=>fetch(u,{cache:'reload'}).then(r=>r.blob()))).then(()=>location.reload())},1500),{once:true})}</script>`;
for(const f of list('.').filter(f=>f.endsWith('.html'))){
  const t=rename(read(f)).replace('<title>',()=>again+'\n<title>');
  for(const[,u]of t.matchAll(/(?:src|href)="((?:js|css|assets)\/[^"]+)"/g))if(!existsSync(join(OUT,u)))throw Error(f+' needs '+u+', which is not there');
  write(f,t);
}
for(const f of[...list('js').map(f=>'js/'+f),...list('css').map(f=>'css/'+f)])if(/["'`(/](js\/[\w-]+\.js|css\/[\w-]+\.css|assets\/(?:music|pics|voices|fonts)\/)/.test(read(f)))throw Error(f+' still has a name without a mark');
const keep=['js','css','assets'].map(d=>'/'+d+'/*\n  Cache-Control: public, max-age=2592000, immutable\n').join('');
write('_headers',read('_headers').trimEnd()+'\n\n'+keep);
// A page that was opened before an update from the time without marks still asks for the plain names.
write('_redirects',[...names].filter(([a])=>a.startsWith('assets/')).map(([a,b])=>`/${a}* /${b}:splat 302\n`).join(''));
console.log('dist/ is ready, '+names.size+' names');
