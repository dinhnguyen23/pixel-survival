/* ===== MUSIC =====
   Songs are in assets/music. play(name, loudness) every frame: it changes song softly only when the name changes.
   Each song has a start part and then repeats between two matching places, so there is no gap.
   Two ways to make sound: 'web' (Web Audio, smooth) and, if an app like Microsoft Teams blocks it, 'tag' (a normal <audio> player). */
const PIXMUSIC=(()=>{const INFO={
 "desert_king": {"a": 17.99546, "b": 96.85261, "g": 0.692},
 "storm_rider": {"a": 9.52018, "b": 68.27018, "g": 0.684},
 "iron_colossus": {"a": 4.57433, "b": 116.0029, "g": 0.759},
 "trickster": {"a": 16.41651, "b": 96.41651, "g": 0.871},
 "frozen_duel": {"a": 51.10712, "b": 108.70712, "g": 0.624},
 "void_emperor": {"a": 6.64091, "b": 84.20188, "g": 0.646},
 "final_stand": {"a": 50.8517, "b": 108.24302, "g": 0.653},
 "angry_envelope": {"a": 26.95837, "b": 88.49683, "g": 0.933},
 "knight_of_loose_change": {"a": 35.45687, "b": 81.17116, "g": 0.881},
 "the_lake_that_hums": {"a": 13.42113, "b": 78.86293, "g": 0.813},
 "shopkeeper_is_asleep": {"a": 9.00934, "b": 93.0651, "g": 0.902},
 "snowfall_save_point": {"a": 12.60844, "b": 90.87261, "g": 0.923},
 "everyone_goes_home": {"a": 13.14249, "b": 117.04753, "g": 0.912},
 "last_light": {"a": 22.12862, "b": 95.46195, "g": 0.716},
 "haunted_waltz": {"a": 9.21832, "b": 49.66776, "g": 0.638},
 "clockwork_fiend": {"a": 11.91184, "b": 75.46447, "g": 0.75},
 "neon_chase": {"a": 12.63166, "b": 74.70063, "g": 0.684},
 "boss_battle": {"a": 50.64272, "b": 107.78558, "g": 0.716},
 "crumb_town": {"a": 26.95837, "b": 74.2312, "g": 0.989},
 "suspicious_vending_machine": {"a": 30.04662, "b": 98.61805, "g": 0.881},
 "professor_toasters_big_show": {"a": 27.98005, "b": 94.64671, "g": 0.923},
 "last_button": {"a": 35.92127, "b": 88.09517, "g": 0.851},
 "blue_flame_protocol": {"a": 22.59302, "b": 86.59302, "g": 0.861},
 "no_refunds": {"a": 52.31456, "b": 123.22365, "g": 0.841},
 "the_door_behind_the_button": {"a": 41.02966, "b": 93.6963, "g": 0.832},
 "judge_of_nothing": {"a": 42.79438, "b": 103.74655, "g": 0.841},
 "heart_of_the_cheap_machine": {"a": 35.22467, "b": 100.33104, "g": 0.861},
 "one_more_try": {"a": 32.3454, "b": 94.39086, "g": 0.822},
 "the_world_says_goodnight": {"a": 34.24943, "b": 107.51261, "g": 0.902},
 "every_star_is_watching": {"a": 27.93361, "b": 92.11966, "g": 0.851},
 "grin_and_swing": {"a": 23.75401, "b": 92.32544, "g": 0.861},
 "you_again": {"a": 16.69515, "b": 91.69515, "g": 0.851}};let ac=null,out=null,vol=.6,mute=false,cur=null,want='',loud=1,tok=0,mode='web',tag=null,tagN='',tagUrl='',asks=0,since=0,why='',missing=false;const bufs=new Map(),left={};
const fileOfSong=n=>(window.PIXSONGS&&PIXSONGS[n])||'assets/music/'+n+'.mp3'; // the one-file game keeps its songs in PIXSONGS
const gain=()=>mute?0:vol*vol*1.1*(duck?.35:1),run=()=>ac&&ac.state==='running';
const SIL='data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICA'+'gICA'.repeat(265)+'gA==';
function wake(e){const real=!e||e.type!=='pointerdown'||e.pointerType==='mouse';           // a finger counts as a real tap only when it is lifted
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(x){}               // iPhone: play even with the silent switch on
 if(real&&!tag)try{tag=new Audio();tag.loop=true;tag.setAttribute('playsinline','');tag.src=SIL;const me=tag,p=tag.play();if(p)p.catch(()=>{if(tag===me&&mode==='web')tag=null})}catch(x){tag=null}
 if(real&&mode==='tag'){if(want&&!tagN&&INFO[want]||tagN&&!song())startTag(want);else if(tag&&tagN&&tag.paused){const p=tag.play();if(p)p.catch(x=>{why=x.name})}return}
 if(real&&!vt&&window.PIXVOICES)try{vt=new Audio();vt.setAttribute('playsinline','');vt.src=SIL;const p=vt.play();if(p)p.catch(()=>{vt=null})}catch(x){vt=null}
 try{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A){useTag('no web audio');return}ac=new A();out=ac.createGain();out.gain.value=gain();out.connect(ac.destination);const w=want;want='';start(w)}
  if(!run()){const p=ac.resume();if(p&&p.catch)p.catch(()=>{});if(real){asks++;if(!since)since=Date.now();setTimeout(check,1500)}}}catch(x){useTag(x.name)}}
function check(){if(mode!=='web')return;if(run()){since=0;asks=0;return}if(asks&&since&&Date.now()-since>1400&&!document.hidden)useTag('web audio '+(ac?ac.state:'off'))}
function useTag(r){if(mode==='tag')return;why=r;mode='tag';const w=want;want='';cur=null;tok++;start(w)}
for(const t of['pointerdown','pointerup','touchend','mousedown','click','keydown'])window.addEventListener(t,wake,{passive:true,capture:true});
document.addEventListener('visibilitychange',()=>{const h=document.hidden;if(ac&&mode==='web'){const p=h?ac.suspend():ac.resume();if(p&&p.catch)p.catch(()=>{})}if(tag){if(h)tag.pause();else{const p=tag.play();if(p)p.catch(()=>{})}}});
/* spoken lines (Chapter 5), in assets/voices; the music gets quieter while somebody talks */
let vs=null,vt=null,duck=0;const voc=new Map(),fileOfVoice=k=>'assets/voices/'+k+'.mp3';
function voice(k){hush();if(!k)return false;if(mode!=='web'||!run()){vTag(k);return true}
 const id=vs={k},go=b=>{if(vs!==id)return;const s=ac.createBufferSource(),q=ac.createGain();s.buffer=b;q.gain.value=.95;s.connect(q);q.connect(ac.destination);s.onended=()=>{if(vs===id){vs=null;duckTo(0)}};s.start();id.s=s;duckTo(1)};
 if(voc.has(k))go(voc.get(k));else loadVoice(k).then(go,()=>{if(vs===id)vTag(k)});return true}
async function loadVoice(k){const r=await fetch(fileOfVoice(k));if(!r.ok)throw Error('voice');const u=await r.arrayBuffer(),b=await new Promise((ok,no)=>{const p=ac.decodeAudioData(u,ok,no);if(p&&p.catch)p.catch(no)});voc.set(k,b);return b}
function vTag(k){try{if(!vt){vt=new Audio();vt.setAttribute('playsinline','')}vt.onended=()=>duckTo(0);vt.src=fileOfVoice(k);duckTo(1);const p=vt.play();if(p)p.catch(()=>duckTo(0))}catch(x){}}
function duckTo(d){duck=d;tagVol();if(out)out.gain.setTargetAtTime(gain(),ac.currentTime,.12)}
function hush(){const v=vs;vs=null;if(v&&v.s)try{v.s.stop()}catch(x){}if(vt&&!vt.paused&&!vt.src.startsWith('data:'))vt.pause();if(duck)duckTo(0)}
/* the sound button of Chapter 5: tries the other way of playing */
function swap(){hush();if(mode==='web')useTag('you chose player 2');else{mode='web';if(tag&&tagN){keep(tagN,tag.currentTime);tag.pause()}tagN='';const w=want;want='';tok++;if(ac&&!run())ac.resume();start(w)}try{localStorage.setItem('pixplayer',mode)}catch(x){}}
function bytes(n){const el=document.querySelector('script[data-song="'+n+'"]');if(!el||!el.textContent){missing=true;return null}const s=atob(el.textContent.trim()),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
async function load(n){if(bufs.has(n)){const b=bufs.get(n);bufs.delete(n);bufs.set(n,b);return b}const r=await fetch(fileOfSong(n));if(!r.ok)throw Error('song');const u=new Uint8Array(await r.arrayBuffer());const b=await new Promise((ok,no)=>{const p=ac.decodeAudioData(u.buffer,ok,no);if(p&&p.catch)p.catch(no)});bufs.set(n,b);while(bufs.size>2)bufs.delete(bufs.keys().next().value);return b}
const keep=(n,p)=>{const I=INFO[n];if(p>I.b)p=I.a+(p-I.a)%(I.b-I.a);left[n]=[p,Date.now()]},from=n=>{const l=left[n];return l&&Date.now()-l[1]<45e3?l[0]:0};
function stop(){if(!cur)return;const c=cur,t=ac.currentTime;cur=null;keep(c.n,c.o+(t-c.t));c.g.gain.cancelScheduledValues(t);c.g.gain.setTargetAtTime(0,t,.22);c.s.stop(t+1.4)}
async function start(n){want=n;const k=++tok;if(mode==='tag')return startTag(n);if(!ac)return;stop();if(!n||!INFO[n])return;let b=null;try{b=await load(n)}catch(e){if(k===tok)useTag('decode');return}if(!b||k!==tok)return;const I=INFO[n],s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime+.05,o=from(n);s.buffer=b;s.loop=true;s.loopStart=I.a;s.loopEnd=Math.min(I.b,b.duration);g.gain.value=0;g.gain.setTargetAtTime(I.g*loud,t,o?.3:.04);s.connect(g);g.connect(out);s.start(t,Math.max(0,o));cur={n,s,g,t,o}}
/* backup player */
const song=()=>tag&&tag.src&&!tag.src.startsWith('data:audio/wav');
const tagVol=()=>{if(tag&&tagN){const v=Math.min(1,gain()*INFO[tagN].g*loud*1.4);try{tag.volume=v}catch(e){}tag.muted=v===0}};
function startTag(n){if(tag&&tagN)keep(tagN,tag.currentTime);if(!n||!INFO[n]){if(tag&&tagN)tag.pause();tagN='';return}if(!tag){tag=new Audio();tag.setAttribute('playsinline','')}tagN=n;const o=from(n),a=tag;if(tagUrl)URL.revokeObjectURL(tagUrl);
 a.loop=false;a.onerror=()=>{why='song did not load'};a.onloadedmetadata=()=>{if(o)try{a.currentTime=o}catch(e){}};a.src=fileOfSong(n);tagVol();const p=a.play();if(p)p.catch(e=>{if(e.name==='NotAllowedError')why='tap again'})}
setInterval(()=>{if(mode==='tag'&&song()&&tagN){const I=INFO[tagN];if(tag.currentTime>=I.b||tag.ended){tag.currentTime=I.a+Math.max(0,tag.currentTime-I.b)%5;if(tag.paused&&!document.hidden){const p=tag.play();if(p)p.catch(()=>{})}}}},40);
const status=()=>missing?'the songs are missing in this copy':mute||!vol?'music is off':mode==='tag'?(song()&&!tag.paused&&tagN&&tag.currentTime>0?'playing (backup player)':'blocked by this app ('+why+')'):!ac?'tap to start':run()?(cur?'playing':'quiet here'):'waiting ('+ac.state+')';
setInterval(()=>{for(const e of document.querySelectorAll('.mstat'))e.textContent='Music: '+status()},400);
return{play(n,v=1){n=n||'';if(n!==want){loud=v;start(n)}else if(v!==loud){loud=v;tagVol();if(cur)cur.g.gain.setTargetAtTime(INFO[n].g*v,ac.currentTime,.25)}},
voice,hush,swap,set(v,m){if(!Number.isFinite(v))v=.6;if(v===vol&&!!m===mute)return;vol=Math.max(0,Math.min(1,v));mute=!!m;tagVol();if(out)out.gain.setTargetAtTime(gain(),ac.currentTime,.05)},
get info(){return{want,playing:mode==='tag'?(song()&&!tag.paused&&tag.duration>20?tagN:null):cur&&cur.n,state:ac&&ac.state,mode,why,mute,vol,gain:out&&out.gain.value,at:tag&&tag.currentTime,status:status()}}}})();
