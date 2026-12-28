/* ===== PIXEL SURVIVAL ACCOUNT SERVER (Cloudflare Pages) =====
   Keeps the accounts and the save of every chapter in a D1 database, which must be connected with the name DB.
   The tables are made by themselves on the first visit. Everything outside /api/ is a normal file of the website.

   Passwords: the browser turns the password into a key with PBKDF2 (300,000 rounds, a random salt for each player)
   and only that key is sent. The server keeps a salted SHA-256 of the key, never the password or the key.
   Log ins are random tokens, and only their SHA-256 is kept.

   Playing online: /api/play is a WebSocket. This server checks the log in and hands the player over to the game server
   (rooms/worker.js), which is connected with the name ROOMS. */
const SLOTS=['look','ch1','ch23','ch4','ch5'],MAX=700000,DAY=864e5,STAY=180*DAY,QUARTER=15*60e3;
const TABLES=['CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT,low TEXT NOT NULL UNIQUE,name TEXT NOT NULL,salt TEXT NOT NULL,ssalt TEXT NOT NULL,hash TEXT NOT NULL,made INTEGER NOT NULL)',
'CREATE TABLE IF NOT EXISTS saves(uid INTEGER NOT NULL,slot TEXT NOT NULL,data TEXT NOT NULL,status TEXT NOT NULL,rev INTEGER NOT NULL,at INTEGER NOT NULL,PRIMARY KEY(uid,slot)) WITHOUT ROWID',
'CREATE TABLE IF NOT EXISTS logins(hash TEXT PRIMARY KEY,uid INTEGER NOT NULL,at INTEGER NOT NULL) WITHOUT ROWID',
'CREATE TABLE IF NOT EXISTS tries(k TEXT PRIMARY KEY,n INTEGER NOT NULL,until INTEGER NOT NULL) WITHOUT ROWID'];
let ready=null;
class Stop extends Error{constructor(code,status){super(code);this.status=status}}
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const random=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const sha=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
const same=(a,b)=>{let d=a.length^b.length;for(let i=0;i<a.length&&i<b.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0};
const json=(o,status=200)=>new Response(JSON.stringify(o),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
const isKey=k=>typeof k==='string'&&/^[0-9a-f]{64}$/.test(k),isSalt=s=>typeof s==='string'&&/^[0-9a-f]{32}$/.test(s);
// the same rule as clean() in js/accounts.js
const cleanName=n=>typeof n==='string'?n.normalize('NFC').replace(/[\\/:*?"<>|\x00-\x1f]/g,'').replace(/\s+/g,' ').trim().slice(0,20):'';

/* too many tries: count them, and stop at the limit until the time is over */
const blocked=async(db,list)=>{const now=Date.now();for(const[k,max]of list){const r=await db.prepare('SELECT n FROM tries WHERE k=? AND until>?').bind(k,now).first();if(r&&r.n>=max)throw new Stop('slow',429)}};
const count=(db,list)=>db.batch(list.map(([k,,time])=>db.prepare('INSERT INTO tries(k,n,until) VALUES(?1,1,?2) ON CONFLICT(k) DO UPDATE SET n=CASE WHEN until>?3 THEN n+1 ELSE 1 END,until=CASE WHEN until>?3 THEN until ELSE ?2 END').bind(k,Date.now()+time,Date.now())));

async function logIn(db,uid){const token=random(32),now=Date.now();await db.batch([db.prepare('INSERT INTO logins(hash,uid,at) VALUES(?,?,?)').bind(await sha(token),uid,now),db.prepare('DELETE FROM logins WHERE at<?').bind(now-STAY),db.prepare('DELETE FROM tries WHERE until<?').bind(now)]);return token}
const who=(db,req)=>whose(db,(/^Bearer (.*)$/.exec(req.headers.get('authorization')||'')||[])[1]);
async function whose(db,token){if(!isKey(token))throw new Stop('out',401);const hash=await sha(token),now=Date.now();
 const r=await db.prepare('SELECT l.at,u.* FROM logins l JOIN users u ON u.id=l.uid WHERE l.hash=? AND l.at>?').bind(hash,now-STAY).first();if(!r)throw new Stop('out',401);
 if(r.at<now-7*DAY)await db.prepare('UPDATE logins SET at=? WHERE hash=?').bind(now,hash).run();r.login=hash;return r}
const checkPass=async(u,key)=>isKey(key)&&same(await sha(u.ssalt+key),u.hash);

/* join a game. A browser can't read why a WebSocket was refused, so it is opened and told the reason.
   The token comes as a WebSocket protocol, because an address would show up in logs. */
const CODE=/^[45][a-z2-9]{6}$/;
async function play(req,env,url,setUp){const token=(req.headers.get('sec-websocket-protocol')||'').split(',').map(s=>s.trim())[1];
 try{const code=url.searchParams.get('code')||'';if(!CODE.test(code))throw new Stop('none',404);if(!env.DB||!env.ROOMS)throw new Stop('setup',503);await setUp();
  const u=await whose(env.DB,token),limit=[['play '+u.id,200,QUARTER]];await blocked(env.DB,limit);await count(env.DB,limit);
  const headers={upgrade:'websocket','sec-websocket-protocol':'pix','x-pix-id':(await sha('room '+code+' '+u.id)).slice(0,8)};if(url.searchParams.has('new'))headers['x-pix-new']='1';
  return await env.ROOMS.fetch('https://rooms/'+code,{headers})}
 catch(e){if(!(e instanceof Stop))console.error(e);const[mine,ws]=Object.values(new WebSocketPair());ws.accept();ws.send(JSON.stringify({e:e instanceof Stop?e.message:'server'}));ws.close(4004,'');return new Response(null,{status:101,webSocket:mine,headers:{'sec-websocket-protocol':'pix'}})}}

const API={
 // does the game server answer? For scripts/check-site.sh
 async online({env}){return{on:!!env.ROOMS&&await(await env.ROOMS.fetch('https://rooms/check')).text()==='ok'}},
 // is this name an account? The browser needs the salt to make the key
 async name({db,body}){const u=await db.prepare('SELECT salt FROM users WHERE low=?').bind(cleanName(body.name).toLowerCase()).first();return u?{known:true,salt:u.salt}:{known:false}},
 async register({db,body,ip}){const name=cleanName(body.name);if(!name||!isSalt(body.salt)||!isKey(body.key))throw new Stop('bad',400);
  const limit=[['new '+ip,30,DAY]];await blocked(db,limit);const ssalt=random(16);
  const r=await db.prepare('INSERT INTO users(low,name,salt,ssalt,hash,made) VALUES(?,?,?,?,?,?) ON CONFLICT(low) DO NOTHING').bind(name.toLowerCase(),name,body.salt,ssalt,await sha(ssalt+body.key),Date.now()).run();
  if(!r.meta.changes)throw new Stop('taken',409);await count(db,limit);const uid=r.meta.last_row_id;return{token:await logIn(db,uid),uid,name}},
 async login({db,body,ip}){const low=cleanName(body.name).toLowerCase(),limit=[['in '+ip+' '+low,10,QUARTER],['ip '+ip,60,QUARTER],['to '+low,200,QUARTER]];await blocked(db,limit);
  const u=await db.prepare('SELECT * FROM users WHERE low=?').bind(low).first();if(!u||!await checkPass(u,body.key)){await count(db,limit);throw new Stop('wrong',403)}
  return{token:await logIn(db,u.id),uid:u.id,name:u.name}},
 async logout({db,req}){const u=await who(db,req);await db.prepare('DELETE FROM logins WHERE hash=?').bind(u.login).run();return{}},
 async rename({db,req,body}){const u=await who(db,req),name=cleanName(body.name);if(!name)throw new Stop('bad',400);
  try{await db.prepare('UPDATE users SET low=?,name=? WHERE id=?').bind(name.toLowerCase(),name,u.id).run()}catch(e){if(/UNIQUE/i.test(String(e&&e.message)))throw new Stop('taken',409);throw e}return{name}},
 // a new password logs out every other device
 async password({db,req,body,ip}){const u=await who(db,req),limit=[['pw '+ip+' '+u.id,10,QUARTER]];await blocked(db,limit);if(!isSalt(body.salt)||!isKey(body.next))throw new Stop('bad',400);
  if(!await checkPass(u,body.key)){await count(db,limit);throw new Stop('wrong',403)}const ssalt=random(16);
  await db.batch([db.prepare('UPDATE users SET salt=?,ssalt=?,hash=? WHERE id=?').bind(body.salt,ssalt,await sha(ssalt+body.next),u.id),db.prepare('DELETE FROM logins WHERE uid=? AND hash<>?').bind(u.id,u.login)]);return{}},
 /* push: {slot:{data,status,base}} saves a chapter, but only if base is still the newest number on the server.
    have: {slot:number} is what the device has. The answer lists every chapter, with the save itself where the numbers differ. */
 async sync({db,req,body}){const u=await who(db,req),push=body.push&&typeof body.push==='object'?body.push:{},have=body.have&&typeof body.have==='object'?body.have:{},jobs=[],now=Date.now(),names=[];
  for(const slot of SLOTS){const p=Object.hasOwn(push,slot)?push[slot]:null;if(!p)continue;if(typeof p.data!=='string'||typeof p.status!=='string'||!Number.isSafeInteger(p.base)||p.base<0)throw new Stop('bad',400);if(p.data.length>MAX)throw new Stop('big',413);
   const status=p.status.slice(0,120);names.push(slot);
   jobs.push(p.base?db.prepare('UPDATE saves SET data=?,status=?,rev=rev+1,at=? WHERE uid=? AND slot=? AND rev=?').bind(p.data,status,now,u.id,slot,p.base):db.prepare('INSERT INTO saves(data,status,at,uid,slot,rev) VALUES(?,?,?,?,?,1) ON CONFLICT(uid,slot) DO NOTHING').bind(p.data,status,now,u.id,slot))}
  jobs.push(db.prepare('SELECT slot,rev,at,status FROM saves WHERE uid=?').bind(u.id));const done=await db.batch(jobs),slots={},ok=names.filter((s,i)=>done[i].meta.changes>0),want=[];
  for(const r of done.at(-1).results){slots[r.slot]={rev:r.rev,at:r.at,status:r.status};if(!ok.includes(r.slot)&&have[r.slot]!==r.rev)want.push(r.slot)}
  if(want.length)for(const r of(await db.prepare('SELECT slot,rev,at,status,data FROM saves WHERE uid=? AND slot IN ('+want.map(()=>'?').join()+')').bind(u.id,...want).all()).results)slots[r.slot]={rev:r.rev,at:r.at,status:r.status,data:r.data};
  return{name:u.name,uid:u.id,ok,slots}}
};
export default{async fetch(req,env){const url=new URL(req.url);if(!url.pathname.startsWith('/api/'))return env.ASSETS.fetch(req);
 const setUp=()=>ready||(ready=env.DB.batch(TABLES.map(t=>env.DB.prepare(t))).catch(e=>{ready=null;throw e}));
 if(url.pathname==='/api/play'&&req.headers.get('upgrade')==='websocket'&&req.headers.get('origin')===url.origin)return play(req,env,url,setUp);
 try{const name=url.pathname.slice(5);if(!Object.hasOwn(API,name))throw new Stop('none',404);if(req.method!=='POST')throw new Stop('post',405);
  const from=req.headers.get('origin');if(from&&from!==url.origin)throw new Stop('origin',403);
  if(!env.DB)throw new Stop('setup',503);
  if(+(req.headers.get('content-length')||0)>4*MAX)throw new Stop('big',413);
  let body;try{body=JSON.parse(await req.text())}catch(e){throw new Stop('bad',400)}if(!body||typeof body!=='object')throw new Stop('bad',400);
  await setUp();
  const ip=(await sha('pixel '+(req.headers.get('cf-connecting-ip')||'local'))).slice(0,24);
  return json(await API[name]({db:env.DB,env,req,body,ip}))}
 catch(e){if(e instanceof Stop)return json({error:e.message},e.status);console.error(e);return json({error:'server'},500)}}};
