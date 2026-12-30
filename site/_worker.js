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
'CREATE TABLE IF NOT EXISTS tries(k TEXT PRIMARY KEY,n INTEGER NOT NULL,until INTEGER NOT NULL) WITHOUT ROWID',
/* people: one row for each user. seen: last time here, hidden: not in the list, clan: 0 = none, since: in the clan since
   links: f = friends (both ways), q = a asks b to be friends, x = a blocks b, c = user a asks to join clan b, i = clan a invites user b
   teams: by invites uid into the online game with this code */
'CREATE TABLE IF NOT EXISTS people(uid INTEGER PRIMARY KEY,seen INTEGER NOT NULL,hidden INTEGER NOT NULL DEFAULT 0,clan INTEGER NOT NULL DEFAULT 0,since INTEGER NOT NULL DEFAULT 0)',
'CREATE INDEX IF NOT EXISTS people_seen ON people(seen)','CREATE INDEX IF NOT EXISTS people_clan ON people(clan)',
'CREATE TABLE IF NOT EXISTS clans(id INTEGER PRIMARY KEY AUTOINCREMENT,low TEXT NOT NULL UNIQUE,name TEXT NOT NULL,owner INTEGER NOT NULL,made INTEGER NOT NULL)',
'CREATE TABLE IF NOT EXISTS links(a INTEGER NOT NULL,b INTEGER NOT NULL,kind TEXT NOT NULL,at INTEGER NOT NULL,PRIMARY KEY(a,b,kind)) WITHOUT ROWID','CREATE INDEX IF NOT EXISTS links_b ON links(b,kind)',
// gone: the numbers of deleted accounts, so that their other devices know it. A number is never used again
'CREATE TABLE IF NOT EXISTS gone(uid INTEGER PRIMARY KEY)',
// cards: the picture of the achievements that a player shares. /s/<id> is the page that Facebook, Zalo and Teams read, /s/<id>.png the picture
'CREATE TABLE IF NOT EXISTS cards(id TEXT PRIMARY KEY,uid INTEGER NOT NULL,at INTEGER NOT NULL,png TEXT NOT NULL) WITHOUT ROWID',
// ideas: what players write under CREDITS. ed: the time an admin changed it
'CREATE TABLE IF NOT EXISTS ideas(id INTEGER PRIMARY KEY AUTOINCREMENT,uid INTEGER NOT NULL,at INTEGER NOT NULL,text TEXT NOT NULL,ed INTEGER NOT NULL DEFAULT 0)','CREATE INDEX IF NOT EXISTS ideas_at ON ideas(at)',
'CREATE TABLE IF NOT EXISTS teams(uid INTEGER NOT NULL,by INTEGER NOT NULL,code TEXT NOT NULL,at INTEGER NOT NULL,PRIMARY KEY(uid,by)) WITHOUT ROWID',
// players from before this list
'INSERT OR IGNORE INTO people(uid,seen) SELECT u.id,MAX(u.made,COALESCE((SELECT MAX(at) FROM logins WHERE uid=u.id),0),COALESCE((SELECT MAX(at) FROM saves WHERE uid=u.id),0)) FROM users u WHERE u.id NOT IN(SELECT uid FROM people)'];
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
 const r=await db.prepare('SELECT l.at,u.*,p.seen,p.hidden,p.clan FROM logins l JOIN users u ON u.id=l.uid LEFT JOIN people p ON p.uid=u.id WHERE l.hash=? AND l.at>?').bind(hash,now-STAY).first();if(!r)throw new Stop('out',401);
 if(r.at<now-7*DAY)await db.prepare('UPDATE logins SET at=? WHERE hash=?').bind(now,hash).run();if(!r.seen||r.seen<now-5*6e4)await db.prepare('INSERT INTO people(uid,seen) SELECT ?1,?2 WHERE EXISTS(SELECT 1 FROM users WHERE id=?1) ON CONFLICT(uid) DO UPDATE SET seen=?2').bind(r.id,now).run();r.clan=r.clan||0;r.login=hash;return r}
const isGone=async(db,uid)=>Number.isSafeInteger(uid)&&!!await db.prepare('SELECT 1 FROM gone WHERE uid=?').bind(uid).first();
const checkPass=async(u,key)=>isKey(key)&&same(await sha(u.ssalt+key),u.hash);

/* join a game. A browser can't read why a WebSocket was refused, so it is opened and told the reason.
   The token comes as a WebSocket protocol, because an address would show up in logs. */
const CODE=/^[1-5][a-z2-9]{6}$/; // the chapter, then the 6 letters of the room. The room stays the same when the team goes on to the next chapter
async function play(req,env,url,setUp){const token=(req.headers.get('sec-websocket-protocol')||'').split(',').map(s=>s.trim())[1];
 try{const code=url.searchParams.get('code')||'';if(!CODE.test(code))throw new Stop('none',404);if(!env.DB||!env.ROOMS)throw new Stop('setup',503);await setUp();
  const u=await whose(env.DB,token),limit=[['play '+u.id,200,QUARTER]];await blocked(env.DB,limit);await count(env.DB,limit);
  const room=code.slice(1),headers={upgrade:'websocket','sec-websocket-protocol':'pix','x-pix-id':(await sha('room '+room+' '+u.id)).slice(0,8),'x-pix-name':encodeURIComponent(u.name),'x-pix-ch':code[0],'x-pix-room':room};if(url.searchParams.has('new'))headers['x-pix-new']='1';if(url.searchParams.has('wait'))headers['x-pix-wait']='1';if(u.clan)headers['x-pix-clan']=(await sha('clan '+u.clan)).slice(0,10); // the same clan comes in without a question
  return await env.ROOMS.fetch('https://rooms/'+room,{headers})}
 catch(e){if(!(e instanceof Stop))console.error(e);const[mine,ws]=Object.values(new WebSocketPair());ws.accept();ws.send(JSON.stringify({e:e instanceof Stop?e.message:'server'}));ws.close(4004,'');return new Response(null,{status:101,webSocket:mine,headers:{'sec-websocket-protocol':'pix'}})}}

const API={
 // the games that are going on now, for MULTIPLAYER on the Home screen. Only for players who are logged in
 async games({db,env,req}){const u=await who(db,req);if(!env.ROOMS)throw new Stop('setup',503);const r=await env.ROOMS.fetch('https://rooms/_list');if(!r.ok)throw new Stop('server',502);const k=u.clan?(await sha('clan '+u.clan)).slice(0,10):'';
  return{list:(await r.json()).map(({k:ks,...g})=>({...g,c:k&&Array.isArray(ks)&&ks.includes(k)?1:0}))}}, // c: somebody of my clan plays in it
 // does the game server answer? For scripts/check-site.sh
 async online({env}){return{on:!!env.ROOMS&&await(await env.ROOMS.fetch('https://rooms/check')).text()==='ok'}},
 // is this name an account? The browser needs the salt to make the key. uid: the account this device knows by that name, gone: it was deleted
 async name({db,body}){const gone=await isGone(db,body.uid),u=await db.prepare('SELECT salt FROM users WHERE low=?').bind(cleanName(body.name).toLowerCase()).first();return u?{known:true,salt:u.salt,gone}:{known:false,gone}},
 async register({db,body,ip}){const name=cleanName(body.name);if(!name||!isSalt(body.salt)||!isKey(body.key))throw new Stop('bad',400);
  const limit=[['new '+ip,30,DAY]];await blocked(db,limit);const ssalt=random(16);
  const r=await db.prepare('INSERT INTO users(low,name,salt,ssalt,hash,made) VALUES(?,?,?,?,?,?) ON CONFLICT(low) DO NOTHING').bind(name.toLowerCase(),name,body.salt,ssalt,await sha(ssalt+body.key),Date.now()).run();
  if(!r.meta.changes)throw new Stop('taken',409);await count(db,limit);const uid=r.meta.last_row_id;await db.prepare('INSERT OR IGNORE INTO people(uid,seen) VALUES(?,?)').bind(uid,Date.now()).run();return{token:await logIn(db,uid),uid,name}},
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
 /* delete the account and everything about this player. A clan goes to the player who is longest in it, an empty clan is deleted (the same rule as leave).
    Every device is logged out, and the username is free again */
 async remove({db,req,body,ip}){const u=await who(db,req),limit=[['pw '+ip+' '+u.id,10,QUARTER]];await blocked(db,limit);if(!await checkPass(u,body.key)){await count(db,limit);throw new Stop('wrong',403)}
  await db.batch(['INSERT OR IGNORE INTO gone(uid) VALUES(?1)','DELETE FROM people WHERE uid=?1',
   'UPDATE clans SET owner=COALESCE((SELECT p.uid FROM people p WHERE p.clan=clans.id ORDER BY p.since,p.uid LIMIT 1),0) WHERE owner=?1',
   "DELETE FROM links WHERE (a=?1 AND kind<>'i') OR (b=?1 AND kind<>'c') OR (kind='c' AND b IN(SELECT id FROM clans WHERE owner=0)) OR (kind='i' AND a IN(SELECT id FROM clans WHERE owner=0))",
   'DELETE FROM teams WHERE uid=?1 OR by=?1','DELETE FROM saves WHERE uid=?1','DELETE FROM logins WHERE uid=?1','DELETE FROM users WHERE id=?1'].map(q=>db.prepare(q).bind(u.id)).concat(db.prepare('DELETE FROM clans WHERE owner=0')));return{}},
 /* push: {slot:{data,status,base}} saves a chapter, but only if base is still the newest number on the server.
    have: {slot:number} is what the device has. The answer lists every chapter, with the save itself where the numbers differ. */
 async sync({db,req,body}){const u=await who(db,req).catch(async e=>{throw e instanceof Stop&&await isGone(db,body.uid)?new Stop('gone',410):e}),push=body.push&&typeof body.push==='object'?body.push:{},have=body.have&&typeof body.have==='object'?body.have:{},jobs=[],now=Date.now(),names=[];
  for(const slot of SLOTS){const p=Object.hasOwn(push,slot)?push[slot]:null;if(!p)continue;if(typeof p.data!=='string'||typeof p.status!=='string'||!Number.isSafeInteger(p.base)||p.base<0)throw new Stop('bad',400);if(p.data.length>MAX)throw new Stop('big',413);
   const status=p.status.slice(0,120);names.push(slot);
   jobs.push(p.base?db.prepare('UPDATE saves SET data=?,status=?,rev=rev+1,at=? WHERE uid=? AND slot=? AND rev=?').bind(p.data,status,now,u.id,slot,p.base):db.prepare('INSERT INTO saves(data,status,at,uid,slot,rev) SELECT ?1,?2,?3,?4,?5,1 WHERE EXISTS(SELECT 1 FROM users WHERE id=?4) ON CONFLICT(uid,slot) DO NOTHING').bind(p.data,status,now,u.id,slot))}
  jobs.push(db.prepare('SELECT slot,rev,at,status FROM saves WHERE uid=?').bind(u.id));const done=await db.batch(jobs),slots={},ok=names.filter((s,i)=>done[i].meta.changes>0),want=[];
  for(const r of done.at(-1).results){slots[r.slot]={rev:r.rev,at:r.at,status:r.status};if(!ok.includes(r.slot)&&have[r.slot]!==r.rev)want.push(r.slot)}
  if(want.length)for(const r of(await db.prepare('SELECT slot,rev,at,status,data FROM saves WHERE uid=? AND slot IN ('+want.map(()=>'?').join()+')').bind(u.id,...want).all()).results)slots[r.slot]={rev:r.rev,at:r.at,status:r.status,data:r.data};
  return{name:u.name,uid:u.id,ok,slots}}
};
/* ===== PLAYERS, FRIENDS, CLANS AND TEAMS =====
   Only for players who are logged in. Others see a name, a character, a clan and roughly the last visit, nothing else.
   Friends, clans and teams always need a yes from the other side. There is no chat here: players only chat inside an online game. */
const PAGE=30,FRIENDS=100,CLAN=30,CALL=10*6e4; // how long an invite into a game counts
const BAD=/(fuck|shit|bitch|asshole|cunt|nigg|faggot|retard|slut|whore|porn|\bsex|\brape|\bkys\b|\bdick|địt|cặc|lồn)|(?<!\p{L})(đụ|đĩ|đm|đmm|vcl)(?!\p{L})|@|https?:|www\.|\.(com|vn|net|org|gg|io)\b|(\d[\s.-]?){7}/iu;
const like=q=>'%'+cleanName(q).toLowerCase().replace(/[\\%_]/g,'\\$&')+'%',skipOf=n=>Number.isSafeInteger(n)&&n>0?Math.min(n,1e5):0;
/* near: friends and clan members also see who is here right now */
const ago=(at,near)=>{const d=Date.now()-at;return near&&d<6*6e4?'now':d<DAY?'today':d<2*DAY?'yesterday':d<7*DAY?'week':d<30*DAY?'month':'long'};
/* for a visit in the last 3 days also the hour (rounded down), so the list can say this morning, yesterday afternoon and so on in the viewer's own time */
const hour=at=>{const d=Date.now()-at;return d>=0&&d<3*DAY?Math.floor(at/36e5)*36e5:0};
const link=(a,b,k)=>`EXISTS(SELECT 1 FROM links WHERE a=${a} AND b=${b} AND kind='${k}')`;
/* a list of players the way player ?1 (in clan ?2) sees them */
const SEE=`SELECT p.uid,u.name,p.seen,p.clan,c.name clanName,c.owner,(SELECT CASE WHEN json_valid(data) THEN json_extract(data,'$.SKIN.who') END FROM saves WHERE uid=p.uid AND slot='look') who,
 ${link('?1','p.uid','f')} f,${link('?1','p.uid','q')} qo,${link('p.uid','?1','q')} qi,${link('?2','p.uid','i')} ci FROM people p JOIN users u ON u.id=p.uid LEFT JOIN clans c ON c.id=p.clan`;
const person=(r,me)=>({name:r.name,who:typeof r.who==='string'&&/^[a-z]{1,12}$/.test(r.who)?r.who:'',seen:ago(r.seen,r.f||r.clan&&r.clan===me.clan),at:hour(r.seen),clan:r.clanName||'',rel:r.f?'friend':r.qi?'asks':r.qo?'asked':'',mate:!!r.clan&&r.clan===me.clan,lead:!!r.clan&&r.owner===r.uid,invited:!!(me.clan&&r.ci)});
const other=async(db,me,name)=>{const o=await db.prepare(SEE+` WHERE u.low=?3 AND p.uid<>?1 AND NOT ${link('p.uid','?1','x')}`).bind(me.id,me.clan,cleanName(name).toLowerCase()).first();if(!o)throw new Stop('nobody',404);return o};
const often=async(db,...limit)=>{await blocked(db,[limit]);await count(db,[limit])};
const many=async(db,sql,...v)=>(await db.prepare(sql).bind(...v).first()).n;
const cut=(db,a,b,kinds)=>db.prepare("DELETE FROM links WHERE ((a=?1 AND b=?2) OR (a=?2 AND b=?1)) AND kind IN("+kinds+")").bind(a,b);
const put=(db,a,b,kind)=>db.prepare('INSERT OR IGNORE INTO links(a,b,kind,at) VALUES(?,?,?,?)').bind(a,b,kind,Date.now());
const befriend=async(db,a,b)=>{for(const id of[a,b])if(await many(db,"SELECT COUNT(*) n FROM links WHERE a=? AND kind='f'",id)>=FRIENDS)throw new Stop('many',409);await db.batch([cut(db,a,b,"'q'"),put(db,a,b,'f'),put(db,b,a,'f')])};
const myClan=async(db,u,lead)=>{const c=u.clan&&await db.prepare('SELECT * FROM clans WHERE id=?').bind(u.clan).first();if(!c)throw new Stop('noclan',409);if(lead&&c.owner!==u.id)throw new Stop('lead',403);return c};
/* the count is inside the UPDATE, so two at the same time can't make a clan too big */
const enter=async(db,uid,clan)=>{const r=await db.prepare('UPDATE people SET clan=?1,since=?2 WHERE uid=?3 AND clan=0 AND EXISTS(SELECT 1 FROM clans WHERE id=?1) AND (SELECT COUNT(*) FROM people WHERE clan=?1)<?4').bind(clan,Date.now(),uid,CLAN).run();
 if(!r.meta.changes)throw new Stop('clanfull',409);await db.batch([db.prepare("DELETE FROM links WHERE a=? AND kind='c'").bind(uid),db.prepare("DELETE FROM links WHERE b=? AND kind='i'").bind(uid)])};
/* the player who is longest in a clan leads it when the leader goes. An empty clan is deleted */
const leave=(db,uid,clan)=>db.batch([db.prepare('UPDATE people SET clan=0 WHERE uid=? AND clan=?').bind(uid,clan),
 db.prepare('UPDATE clans SET owner=COALESCE((SELECT uid FROM people WHERE clan=?1 ORDER BY since,uid LIMIT 1),0) WHERE id=?1 AND owner=?2').bind(clan,uid),
 db.prepare("DELETE FROM links WHERE ((b=?1 AND kind='c') OR (a=?1 AND kind='i')) AND NOT EXISTS(SELECT 1 FROM people WHERE clan=?1)").bind(clan),db.prepare('DELETE FROM clans WHERE id=?1 AND NOT EXISTS(SELECT 1 FROM people WHERE clan=?1)').bind(clan)]);

Object.assign(API,{
 // the player who asks (me), then everybody who does not hide, newest visit first
 async players({db,req,body}){const u=await who(db,req),skip=skipOf(body.skip);
  const l=(await db.prepare(SEE+` WHERE (p.uid=?1 OR ((p.hidden=0 OR ${link('?1','p.uid','f')} OR (p.clan<>0 AND p.clan=?2)) AND NOT ${link('p.uid','?1','x')} AND NOT ${link('?1','p.uid','x')})) AND u.low LIKE ?3 ESCAPE '\\' ORDER BY p.uid=?1 DESC,p.seen DESC,p.uid DESC LIMIT ?4 OFFSET ?5`).bind(u.id,u.clan,like(body.q),PAGE+1,skip).all()).results;
  return{list:l.slice(0,PAGE).filter(r=>r.uid===u.id||r.f||!BAD.test(r.name)).map(r=>r.uid===u.id?{...person(r,u),seen:'now',me:true,hidden:!!u.hidden}:person(r,u)),next:l.length>PAGE?skip+PAGE:0}},
 async clans({db,req,body}){const u=await who(db,req),skip=skipOf(body.skip);
  const l=(await db.prepare(`SELECT c.id,c.name,o.name lead,COUNT(p.uid) n,MAX(p.seen) seen,${link('?1','c.id','c')} asked,${link('c.id','?1','i')} invited FROM clans c JOIN people p ON p.clan=c.id JOIN users o ON o.id=c.owner WHERE c.low LIKE ?2 ESCAPE '\\' GROUP BY c.id ORDER BY seen DESC LIMIT ?3 OFFSET ?4`).bind(u.id,like(body.q),PAGE+1,skip).all()).results;
  return{list:l.slice(0,PAGE).map(c=>({name:c.name,lead:BAD.test(c.lead)?'####':c.lead,n:c.n,seen:ago(c.seen),mine:c.id===u.clan,asked:!!c.asked,invited:!!c.invited})),next:l.length>PAGE?skip+PAGE:0}},
 // friends, requests, my clan and invites: also asked now and then by the Home screen
 async mine({db,req}){const u=await who(db,req),q=(sql,...v)=>db.prepare(sql).bind(...v),fresh=Date.now()-CALL;
  const[near,no,clan,joins,inv,teams]=(await db.batch([
   q(SEE+` WHERE p.uid<>?1 AND p.uid IN(SELECT b FROM links WHERE a=?1 AND kind IN('f','q') UNION SELECT a FROM links WHERE b=?1 AND kind='q' UNION SELECT uid FROM people WHERE clan=?2 AND ?2<>0) ORDER BY p.seen DESC LIMIT 300`,u.id,u.clan),
   q("SELECT u.name FROM links l JOIN users u ON u.id=l.b WHERE l.a=? AND l.kind='x' ORDER BY u.low",u.id),
   q('SELECT id,name,owner FROM clans WHERE id=?',u.clan),
   q(SEE+` WHERE p.uid IN(SELECT a FROM links WHERE b=?2 AND kind='c') AND EXISTS(SELECT 1 FROM clans WHERE id=?2 AND owner=?1) ORDER BY p.seen DESC LIMIT 50`,u.id,u.clan),
   q("SELECT c.name FROM links l JOIN clans c ON c.id=l.a WHERE l.b=? AND l.kind='i' LIMIT 20",u.id),
   q('SELECT u.name,t.code FROM teams t JOIN users u ON u.id=t.by WHERE t.uid=? AND t.at>? ORDER BY t.at DESC LIMIT 5',u.id,fresh)])).map(r=>r.results);
  return{name:u.name,hidden:!!u.hidden,near:near.map(r=>person(r,u)),blocked:no.map(r=>r.name),clan:clan[0]?{name:clan[0].name,lead:clan[0].owner===u.id,joins:joins.map(r=>person(r,u))}:null,invites:inv.map(r=>r.name),teams:teams.map(r=>({by:r.name,code:r.code}))}},
 async hide({db,req,body}){const u=await who(db,req);await db.prepare('UPDATE people SET hidden=? WHERE uid=?').bind(body.on?1:0,u.id).run();return{}},
 async ask({db,req,body}){const u=await who(db,req),o=await other(db,u,body.name);if(o.f)return{friend:true};if(o.qi){await befriend(db,u.id,o.uid);return{friend:true}}
  // a player who hides can only be asked by somebody of the same clan
  const h=await db.prepare('SELECT hidden FROM people WHERE uid=?').bind(o.uid).first();if(h.hidden&&!(u.clan&&o.clan===u.clan))throw new Stop('nobody',404);
  await often(db,'ask '+u.id,40,DAY);await db.batch([db.prepare("DELETE FROM links WHERE a=? AND b=? AND kind='x'").bind(u.id,o.uid),put(db,u.id,o.uid,'q')]);return{}},
 async answer({db,req,body}){const u=await who(db,req),o=await other(db,u,body.name);if(!o.qi)throw new Stop('nobody',404);if(body.yes)await befriend(db,u.id,o.uid);else await cut(db,u.id,o.uid,"'q'").run();return{}},
 // also takes back a request
 async unfriend({db,req,body}){const u=await who(db,req),o=await other(db,u,body.name);await db.batch([cut(db,u.id,o.uid,"'f','q'"),db.prepare('DELETE FROM teams WHERE (uid=?1 AND by=?2) OR (uid=?2 AND by=?1)').bind(u.id,o.uid)]);return{}},
 async block({db,req,body}){const u=await who(db,req),o=await db.prepare('SELECT id FROM users WHERE low=? AND id<>?').bind(cleanName(body.name).toLowerCase(),u.id).first();if(!o)throw new Stop('nobody',404);
  if(!body.on){await db.prepare("DELETE FROM links WHERE a=? AND b=? AND kind='x'").bind(u.id,o.id).run();return{}}
  if(await many(db,"SELECT COUNT(*) n FROM links WHERE a=? AND kind='x'",u.id)>=300)throw new Stop('many',409);
  await db.batch([cut(db,u.id,o.id,"'f','q'"),put(db,u.id,o.id,'x'),db.prepare('DELETE FROM teams WHERE (uid=?1 AND by=?2) OR (uid=?2 AND by=?1)').bind(u.id,o.id)]);return{}},
 async clanNew({db,req,body}){const u=await who(db,req),name=cleanName(body.name);if(u.clan)throw new Stop('inclan',409);if(name.length<2)throw new Stop('short',400);if(BAD.test(name))throw new Stop('rude',400);
  await often(db,'clan '+u.id,5,DAY);const r=await db.prepare('INSERT INTO clans(low,name,owner,made) VALUES(?,?,?,?) ON CONFLICT(low) DO NOTHING').bind(name.toLowerCase(),name,u.id,Date.now()).run();if(!r.meta.changes)throw new Stop('taken',409);
  const id=r.meta.last_row_id;try{await enter(db,u.id,id)}catch(e){await db.prepare('DELETE FROM clans WHERE id=?').bind(id).run();throw e}return{}},
 // ask to join. With an invite of the clan the player is in at once
 async clanAsk({db,req,body}){const u=await who(db,req);if(u.clan)throw new Stop('inclan',409);const c=await db.prepare(`SELECT id,owner,${link('id','?2','i')} invited,${link('owner','?2','x')} no FROM clans WHERE low=?1`).bind(cleanName(body.clan).toLowerCase(),u.id).first();if(!c)throw new Stop('nobody',404);
  if(c.invited){await enter(db,u.id,c.id);return{in:true}}await often(db,'join '+u.id,20,DAY);if(!c.no)await put(db,u.id,c.id,'c').run();return{}},
 // take back a request, or say no to an invite
 async clanNo({db,req,body}){const u=await who(db,req),c=await db.prepare('SELECT id FROM clans WHERE low=?').bind(cleanName(body.clan).toLowerCase()).first();if(c)await db.batch([db.prepare("DELETE FROM links WHERE a=? AND b=? AND kind='c'").bind(u.id,c.id),db.prepare("DELETE FROM links WHERE a=? AND b=? AND kind='i'").bind(c.id,u.id)]);return{}},
 async clanTake({db,req,body}){const u=await who(db,req),c=await myClan(db,u,true),o=await other(db,u,body.name);const r=await db.prepare("DELETE FROM links WHERE a=? AND b=? AND kind='c'").bind(o.uid,c.id).run();if(!r.meta.changes)throw new Stop('nobody',404);if(body.yes)await enter(db,o.uid,c.id);return{}},
 async clanInvite({db,req,body}){const u=await who(db,req),c=await myClan(db,u,true),o=await other(db,u,body.name);if(!o.f)throw new Stop('friend',403);if(o.clan)throw new Stop('hasclan',409);
  if(await db.prepare("SELECT 1 FROM links WHERE a=? AND b=? AND kind='c'").bind(o.uid,c.id).first()){await enter(db,o.uid,c.id);return{in:true}}await often(db,'invite '+u.id,40,DAY);await put(db,c.id,o.uid,'i').run();return{}},
 async clanKick({db,req,body}){const u=await who(db,req),c=await myClan(db,u,true),o=await other(db,u,body.name);if(o.clan!==c.id)throw new Stop('nobody',404);await leave(db,o.uid,c.id);return{}},
 async clanLeave({db,req}){const u=await who(db,req);if(u.clan)await leave(db,u.id,u.clan);return{}},
 // call friends or clan members into an online game
 async team({db,req,body}){const u=await who(db,req);if(!CODE.test(body.code))throw new Stop('bad',400);const o=await other(db,u,body.name);if(!o.f&&!(u.clan&&o.clan===u.clan))throw new Stop('friend',403);
  if(await db.prepare("SELECT 1 FROM links WHERE a=? AND b=? AND kind='x'").bind(u.id,o.uid).first())throw new Stop('nobody',404);await often(db,'team '+u.id,60,QUARTER);const now=Date.now();
  await db.batch([db.prepare('INSERT INTO teams(uid,by,code,at) VALUES(?1,?2,?3,?4) ON CONFLICT(uid,by) DO UPDATE SET code=?3,at=?4').bind(o.uid,u.id,body.code,now),db.prepare('DELETE FROM teams WHERE at<?').bind(now-CALL)]);return{}},
 // the invite was answered: with yes the browser joins the game by its code
 async teamDone({db,req,body}){const u=await who(db,req);await db.prepare('DELETE FROM teams WHERE uid=? AND by=(SELECT id FROM users WHERE low=?)').bind(u.id,cleanName(body.name).toLowerCase()).run();return{}},
 // keep the picture of the achievements for SHARE. png: base64 of a PNG
 async cardAdd({db,req,body}){const u=await who(db,req),png=typeof body.png==='string'?body.png.replace(/^data:image\/png;base64,/,''):'';if(!png||png.length>CARD||!/^[A-Za-z0-9+/]+=*$/.test(png)||!png.startsWith('iVBORw0KGgo'))throw new Stop('bad',400);
  const limit=[['card '+u.id,20,DAY]];await blocked(db,limit);await count(db,limit);const id=random(6),now=Date.now();
  await db.batch([db.prepare('INSERT INTO cards(id,uid,at,png) VALUES(?,?,?,?)').bind(id,u.id,now,png),db.prepare('DELETE FROM cards WHERE at<?').bind(now-60*DAY),db.prepare('DELETE FROM cards WHERE uid=? AND id NOT IN(SELECT id FROM cards WHERE uid=? ORDER BY at DESC LIMIT 5)').bind(u.id,u.id)]);return{id}},
 /* ===== IDEAS UNDER CREDITS =====
    Players who are logged in write an idea (500 letters). Everybody sees the newest ones with the name and the day.
    ADMINS (lower case usernames, below or in the setting ADMINS of the Cloudflare project, with commas) can change or delete any idea. A player can delete their own. */
 async ideas({db,env,req,body}){let u=null;try{u=await who(db,req)}catch(e){}const admin=isAdmin(env,u),skip=skipOf(body.skip);
  const l=(await db.prepare('SELECT i.id,i.uid,i.at,i.text,i.ed,u.name FROM ideas i JOIN users u ON u.id=i.uid ORDER BY i.at DESC LIMIT ? OFFSET ?').bind(PAGE+1,skip).all()).results;
  return{admin,me:!!u,list:l.slice(0,PAGE).map(r=>({id:r.id,name:BAD.test(r.name)?'####':r.name,at:r.at,text:r.text,ed:r.ed?1:0,mine:!!u&&r.uid===u.id})),next:l.length>PAGE?skip+PAGE:0}},
 async ideaAdd({db,req,body,ip}){const u=await who(db,req),text=cleanIdea(body.text);if(text.length<3)throw new Stop('short',400);if(RUDE.test(text))throw new Stop('rude',400);
  const limit=[['idea '+u.id,3,10*6e4],['ideaday '+u.id,10,DAY],['ideaip '+ip,20,DAY]];await blocked(db,limit);
  if(await db.prepare('SELECT 1 FROM ideas WHERE uid=? AND text=?').bind(u.id,text).first())throw new Stop('same',409);
  await count(db,limit);await db.prepare('INSERT INTO ideas(uid,at,text) VALUES(?,?,?)').bind(u.id,Date.now(),text).run();return{}},
 async ideaEdit({db,env,req,body}){const u=await who(db,req);if(!isAdmin(env,u))throw new Stop('no',403);const text=cleanIdea(body.text);if(text.length<3)throw new Stop('short',400);
  await db.prepare('UPDATE ideas SET text=?,ed=? WHERE id=?').bind(text,Date.now(),+body.id||0).run();return{}},
 async ideaDel({db,env,req,body}){const u=await who(db,req),id=+body.id||0;
  if(isAdmin(env,u))await db.prepare('DELETE FROM ideas WHERE id=?').bind(id).run();else await db.prepare('DELETE FROM ideas WHERE id=? AND uid=?').bind(id,u.id).run();return{}}
});
const RUDE=new RegExp(BAD.source.replace('|@|','|\\S@\\w|'),'iu'); // as BAD, but @$# (a boss of Chapter 4) is fine in an idea
const CARD=400000; // the most letters of one picture (base64), about 300 KB
const cardOf=async(db,id)=>/^[a-z0-9]{12}$/.test(id)?await db.prepare('SELECT c.png,c.at,u.name FROM cards c JOIN users u ON u.id=c.uid WHERE c.id=?').bind(id).first():null;
/* the page of a shared picture: what the apps show (title, text, picture), then the game */
async function card(req,env,url,setUp){const m=/^\/s\/([a-z0-9]{12})(\.png)?$/.exec(url.pathname);if(!m||!env.DB)return new Response('Not here',{status:404});await setUp();const c=await cardOf(env.DB,m[1]);if(!c)return Response.redirect(url.origin+'/',302);
 if(m[2]){const b=Uint8Array.from(atob(c.png),x=>x.charCodeAt(0));return new Response(b,{headers:{'content-type':'image/png','cache-control':'public, max-age=2592000, immutable','x-content-type-options':'nosniff'}})}
 const e=s=>String(s).replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';'),name=BAD.test(c.name)?'####':c.name,img=url.origin+'/s/'+m[1]+'.png',t=name+' - Pixel Survival';
 return new Response(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${e(t)}</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta property="og:type" content="website"><meta property="og:title" content="${e(t)}"><meta property="og:description" content="Play Pixel Survival with me!"><meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:url" content="${url.origin}/s/${m[1]}"><meta name="twitter:card" content="summary_large_image"><meta http-equiv="refresh" content="3;url=/"><style>body{margin:0;background:#0b0412;color:#fff;font:20px monospace;text-align:center}img{max-width:100%;image-rendering:pixelated}a{color:#f2d24a}</style></head><body><img src="${img}" alt="${e(t)}" width="1200" height="630"><p><a href="/">PLAY PIXEL SURVIVAL</a></p></body></html>`,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'public, max-age=600','x-content-type-options':'nosniff'}})}
const ADMINS=['ecoh']; // these players (any case) can change and delete every idea under CREDITS
const isAdmin=(env,u)=>!!u&&[...ADMINS,...String(env.ADMINS||'').split(',')].map(s=>s.trim().toLowerCase()).filter(Boolean).includes(u.name.toLowerCase());
const cleanIdea=t=>typeof t==='string'?t.normalize('NFC').replace(/\r/g,'').replace(/[\x00-\x09\x0b-\x1f\x7f]/g,'').replace(/\n{3,}/g,'\n\n').trim().slice(0,500):'';

export default{async fetch(req,env){const url=new URL(req.url);const setUp=()=>ready||(ready=env.DB.batch(TABLES.map(t=>env.DB.prepare(t))).catch(e=>{ready=null;throw e}));
 if(url.pathname.startsWith('/s/'))try{return await card(req,env,url,setUp)}catch(e){console.error(e);return Response.redirect(url.origin+'/',302)}
 if(!url.pathname.startsWith('/api/'))return env.ASSETS.fetch(req);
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
