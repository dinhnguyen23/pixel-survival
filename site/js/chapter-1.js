(function(){
  'use strict';

  /* ================= CONFIG ================= */
  const TILE = 16;
  const VW = 20, VH = 12;
  const CVW = TILE*VW, CVH = TILE*VH;
  const WORLD_W = 88, WORLD_H = 44;
  const IW = 20, IH = 12;

  const T = {
    WATER:0, SAND:1, GRASS:2, TREE:3, ROCK:4, WALL:5, ROOF:6, DOOR:7,
    FLOOR:8, IWALL:9, CHEST:10, CHEST_OPEN:11,
    STAIRS_UP:12, STAIRS_DOWN:13,
    CAVE_ENTRANCE:14, CAVE_FLOOR:15, CAVE_WALL:16, CAVE_ORE:17,
    MERCHANT:18, QUESTGIVER:19, VOID:20, SMITH:21, FISHER:22, STONE_O:23, HOLE:24
  };
  const SOLID = new Set([T.WATER, T.TREE, T.ROCK, T.WALL, T.ROOF, T.IWALL,
                          T.CHEST, T.CHEST_OPEN, T.CAVE_WALL, T.CAVE_ORE, T.MERCHANT, T.QUESTGIVER, T.SMITH, T.FISHER, T.STONE_O, T.HOLE]);

  let maxHp = 5;
  const TREE_HITS = 3, ROCK_HITS = 4, ORE_HITS = 3;
  const TREE_RESPAWN = 35, ROCK_RESPAWN = 45, ORE_RESPAWN = 40, MONSTER_RESPAWN = 25, BOSS_RESPAWN = 70, CHEST_RESPAWN = 60;
  const HEART_CAP = 10;
  let playerDamage = 1;

  /* ================= DIFFICULTY ================= */
  const DIFFICULTIES = {
    easy:     { name:'EASY',     color:'#9aa0a6', lives:Infinity, keepGear:true,
                desc:'Infinite lives, keep your gear. Good for someone who just started playing.' },
    normal:   { name:'NORMAL',   color:'#2ea043', lives:5,        keepGear:false,
                desc:'5 lives. You lose your gear when you die. Good for average players.' },
    hardcore: { name:'HARDCORE', color:'#d63a2f', lives:1,        keepGear:false,
                desc:'1 life. If you die, the world is deleted and you start over. Good for pros.' },
    tester:   { name:'TESTER',   color:'#e8c04a', lives:Infinity, keepGear:true, invincible:true, infinite:true,
                desc:"Can't die. Infinite wood, rocks and gems, and every piece of gear. Use it to test things." }
  };
  const DIFF_ORDER = ['easy','normal','hardcore','tester'];
  let difficulty = 'easy';
  let livesLeft = Infinity;
  let diffOpen = false, diffSel = 0;
  let gameoverAt = 0, lastMerchantTalk = -1e9;

  /* ================= MENU / SETTINGS / SKIN ================= */
  const SKIN = { shirt:'#2f6fb0', backpack:'#255a92', pants:'#5c3a22', hair:'#4a3018', skin:'#f2c396', wing:'#ffffff', flame:false, bat:false, wings:false, horns:false };
  const OWN = { flame:false, bat:false, wings:false, horns:false };
  const SET = { light:1, zoom:1, music:0.6, bind:{ up:'w', left:'a', right:'d', down:'s' } };
  const PALETTE = ['#e63946','#f4a261','#f2d24a','#2ea043','#2f6fb0','#6a2fa8','#e87fb0','#ffffff','#9aa0a6','#222222','#5c3a22','#4a3018','#ffe0c2','#f2c396','#d9a066','#a8703f','#6b4226','#3b2412'];
  const CODES = { BIGUPDATE:['flame','Big Update shirt'], CLUBWORKSHADE:['bat','Club Workshade bat'], WINGS:['wings','Wings'], VENORI:['horns','Dominus Venori horns'] };
  let menuSubOpen = false, rebinding = null;
  function persist(){ try{ localStorage.setItem('di_save', JSON.stringify({SKIN, OWN, SET})); }catch(e){} }
  function restore(){
    try{
      const d = JSON.parse(localStorage.getItem('di_save') || 'null');
      if(d){ Object.assign(SKIN, d.SKIN); Object.assign(OWN, d.OWN); Object.assign(SET, d.SET); }
    }catch(e){}
    applySettings();
  }
  function applySettings(){
    canvas.style.filter = 'brightness('+SET.light+')';
    PIXMUSIC.set(SET.music, audio.muted);
    canvas.style.transform = 'scale('+SET.zoom+')';
  }
  window.addEventListener('keydown', (e)=>{
    if(!rebinding) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const nk = e.key.toLowerCase();
    if([' ','e','q','h','c','m','enter','escape','tab'].includes(nk) || /^[1-9]$/.test(nk) || Object.keys(SET.bind).some(d=>d!==rebinding.dir && SET.bind[d]===nk)){ rebinding.btn.textContent = 'IN USE'; return; }
    SET.bind[rebinding.dir] = nk;
    rebinding.btn.textContent = e.key.toUpperCase(); rebinding = null; persist();
  }, true);

  const subBody = () => document.getElementById('subBody');
  function openSub(kind){
    menuSubOpen = true;
    document.getElementById('titleOverlay').classList.add('hidden');
    document.getElementById('subOverlay').classList.remove('hidden');
    const titles = { setting:'SETTING', how:'HOW TO PLAY', credits:'CREDITS', skin:'SKIN' };
    document.getElementById('subTitle').textContent = titles[kind];
    if(kind==='setting') buildSettings();
    else if(kind==='how') subBody().innerHTML = "<p>Chop trees for wood, make a pickaxe, break stone, get rock, make armor, buy a boat from gems you get from the tower, or get the quest from the hermit and talk to the merchant, fight him and the hermit, and do what he says after it.</p><p>I'm not gonna say all =)<br>You can get 2 endings from this!</p>";
    else if(kind==='credits') subBody().innerHTML = [['Storyline','Đình Nguyên'],['Bosses','Đình Nguyên, Anh Kiệt'],['Fishing idea','Tuấn Ngọc, Hoàng Anh'],['Menu','Đình Nguyên'],['Tester','Đình Nguyên, Hoàng Anh'],['First-winner','Hoàng Anh <img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAH6ElEQVR42sWZW2xdRxWGv5m9fRw7duLGqd2EOHHsxHYUHKWqaQvk3rRqhTBS1QeQKsRLJV5AAlEUBEkrWRShIKEKKnhB3IQQChJIVS9AXey0KdCU9GY1vtaJckiCSeK0ie3a5+wZHtZs73189jm+HTdbsmzJ+7L+Wd9a88+MstZaClzWglJw6TrsPw53boKH2mFfCzTV5d5rLBgj92slvz+OSxUTEBjwNDz7FnT+CEgBFqpXQ/snYO82ONgGdzXC+ur8Zy2RGHUrBGQN+Bq+8Xt4+jlIrYVMACYAMu7Hh3U10LEF9rfAoTbY1QCV5fnvUkQZ+lgEWIfRXV3w1ijockElHogBTBaYAQKgHDbXwqeb4L422LMd2jbmImUtBO49y8WtoABj5eUjY7DjGGQc30k3x7kPDNgwOxb8Smith73b4VAr3NsMDbUJ9WNBA0ovDreCAkJ8fn0KvvJz8KokuIVc8VENTAw3BVXVsGuT4HagFToaYV1V4fqZD7eCAsIC/vIv4Lc94FeJqEWnOJYhCwSBwy0r9VN3G3yqUbKzrwXaN0F5Krl+knBLFGDdh2ey0HoUzo2BLpM0L7voAK0lEGNc/WRc/ayCpvXw2W2Sob3boeUOcpjKq58kASH/b56Hji6wXjL7JekisfrJhrjNyP9SlbBjAxxogf2tcE8TbLxtARkI+f/xX+GbvwG/emn4LOXScdyME5MBNKxZC3c2wMEW2Ncq7bpoBjp/As+eBm/1wgu4pNmZWz8hblnAg09uAT/JPmgFH0zBP0Zl9jWWW3KF81D4feWB9oWOzCQ01yUIMBY8BWfOwZXxaPJaKVyUijyXMcVrLSxg6+L8wu6kDLjfL/dLunSFsw6lDl6DCfn2HBYVzDuLKTfzV1ZJp/KTRgWgZ1D6tF2B0fc8CCZhSx0c+zw03w7d/fDDFyDjergt0rVsBtq3wtbb5wgIi/fidThzASgrPT6+B9lJaK6Hv31LggDY3wZ1a+BrvyreNLQCk4E921yBz2UM4LVhmPwQvBJnwIsH/7gEnwkgG0ibfvQeWFsj3aaQwTMIcofa3IAk8d87IHeqFcCmuR5eehwa18sol3lSvCiYmoFskeBD/qtr4O6tLiM5H9Hy0p6h0rbPQsF72nUUh8ZTz8PETdBecua1lont7s2ygAod7Cz/Chgeg/5LxflXSj6+kIXJfMEHbtY/9mf46V9AVxbmXynxTAccPsbMEQDwyqBw6unC7c9mJSgz40ZlEcFnCwTf9UfwKotnPTBCxqHWmI+K8zXb/wu0Y6XATEF9Ddy/G3Y2gJl0mVALG3m/QPB+dfHglZKB21ALuzZHg+mHxetpKaJXR5L511qCP9wOv3tMWl4QwFPPwbET0vqMm1UXg00YfDDPLOwpyM7AZ5qgqjx6nw5ZAuhLQ/oKqDn8K8AaKCuDp78kwc8EIupoJ/zgixDclJf5Lvgm1ypLEXy8h97Xltsx/Rz7MAB2GvwUZG1u/7JZqK6GhhrX/nRkvY98Tv7+zh/k3uY74KVvQ2NtZM0LBm/nD16573iVYh/ijkHn2IcBmSRskkP1Yfw6nHpfRjNrom4UinjyEdheB90u+PmYD8zCJkqlxDNtq3crtLiA0D6PT8Dr5+bp/xoe+6W02TIvWqv6Wp55ohP+3QVbap2rLQU2YbAZWWL6Xm6b1WGwp0fh2nUZ6aRRMRZUCtLX4PBxOHtJggpXauGio3pV5KlKEfws4ipqn/FndRhsd79YWl2shgx4FfCfcbj/uGTC19GIqNiCqFTBK7eTUVElBi6OD4AOJ6zeBdrnIABvlYg47ER4sUyopOBPLC34uH3YvUk2xMIBivBSgsXb6YX7n2BOJubilDfya+R/S7FWSgkZ+1z3CWxeWYp9/uiGTEAL/UgQiIj0ODwQw2kmSMZmqZexQkZonxUJAv4+KJWxWPsc4pQOa+IipDw4+qelM59nXTJQUwMdW/P5B/CzAZwaXvrqK8QpfRU6n4EHdsIzL8pe6nL3krSCIAP3NsK61VF3yxFw9iL0X17e8jEIQFXC0H9h6IKzxKXYhnT2+WBr7pI3R2R3P2SmhP9l7eEYmUO81aVbCAUGVLlsLRZyyP7zfRK8p6VFWbt0Zo2lZJuo4eK9YT20N8Ra6lwBfWnhLJgRjEiJGBU7eLgV1+zuQzNUpCJHmyfgX9+FN0ah9yz0DkPfJcjedPkqE2sdZsfYldknKmgfjBwiUiSxuZu7FgYuw6tD0NMPp0Zg9Aow7XbPyoRzHQoyK7ftjgPi3SehdUNyAQOowIgE61xl/JqagXfTcHJQBL1+Hv43Hp2ukJL6CXFbTv3k4TMNOzfD20+4A5GFZCC+G6zIZ+7aTXjjHJwckK3HN9MwecM9WCY/of+3y6gfX0P2Bnz1QfjZo9GiaPHHrG5UTYEDt/NX4J8jIujkMLx3WdbNy60fT0MwASe+Do90FC7geQUkCTI22gRQc6z2exdd/QzAayNw4ao7YfEEN+2Ld4m/J8k+WwuVZTD0fdhYE22/L1tAUt8vVD8TH8E7FwS13gE4fV4WTAQRbkn142kIpmBPG7xypHjwyxZQ6DQlqX7GPpR23ePq5500TE+4B1Ouw2nZLJj+AL73MHQ9XJz/kgoohltS/bw/5upnUPaiBsfE0uBJll4+Agd3FOd/RQUUFGQjdGZPRbPSrrvPwot9MHwVzhwVBzofQv8HUuwXR79mNccAAAAASUVORK5CYII=" alt="verified" style="height:14px;vertical-align:middle;margin-left:3px;">'],['Characters','Đình Nguyên, Anh Kiệt']].map(r=>'<div class="srow2"><span>'+r[0].toUpperCase()+':</span><span style="font:18px/1 VT323,monospace">'+r[1]+'</span></div>').join('');
    else buildSkin();
  }
  function closeSub(){
    rebinding = null; menuSubOpen = false;
    document.getElementById('subOverlay').classList.add('hidden');
    document.getElementById('titleOverlay').classList.remove('hidden');
  }
  function buildSettings(){
    const b = subBody();
    b.innerHTML = '<div class="srow2"><span>LIGHT</span><input type="range" id="setLight" min="0.5" max="1.5" step="0.05"></div>' +
      '<div class="srow2"><span>ZOOM IN</span><input type="range" id="setZoom" min="0.8" max="1.6" step="0.05"></div>' +
      '<div class="srow2"><span>MUSIC</span><input type="range" id="setMusic" min="0" max="1" step="0.05"></div>' +
      '<div class="mstat" style="font:16px/1.2 VT323,monospace;color:#9fd0ff"></div>' +
      '<div>MOVING KEYS (tap one, then press a key)</div>' +
      [['up','Forward'],['left','Left'],['right','Right'],['down','Back']].map(r=>'<div class="srow2"><span>- '+r[1]+'</span><button class="btnPixel" data-bind="'+r[0]+'" style="font-size:9px;min-width:70px;">'+SET.bind[r[0]].toUpperCase()+'</button></div>').join('');
    const L = b.querySelector('#setLight'), Z = b.querySelector('#setZoom');
    L.value = SET.light; Z.value = SET.zoom;
    const M = b.querySelector('#setMusic'); M.value = SET.music; M.oninput = ()=>{ SET.music = +M.value; applySettings(); persist(); };
    L.oninput = ()=>{ SET.light = +L.value; applySettings(); persist(); };
    Z.oninput = ()=>{ SET.zoom = +Z.value; applySettings(); persist(); };
    b.querySelectorAll('[data-bind]').forEach(btn=> btn.onclick = ()=>{ btn.textContent = '...'; rebinding = { dir:btn.dataset.bind, btn }; });
  }
  function buildSkin(msg){
    const b = subBody();
    const cats = [['shirt','SHIRT'],['backpack','BACKPACK'],['pants','PANTS'],['hair','HAIR'],['skin',PIXLANG.lang==='vi'?'DA':'SKIN']];
    if(OWN.wings) cats.push(['wing','WINGS COLOUR']);
    let h = '<div style="display:flex;gap:10px;align-items:flex-start;"><div style="flex:1;">';
    cats.forEach(c=>{ h += '<div class="skinCat"><b>'+c[1]+'</b>' + PALETTE.map(col=>'<span class="sw'+(SKIN[c[0]]===col?' on':'')+'" data-k="'+c[0]+'" data-c="'+col+'" style="background:'+col+'"></span>').join('') + '</div>'; });
    h += '</div><div><canvas id="skinPrev" width="26" height="28" style="width:130px;height:140px;image-rendering:pixelated;background:rgba(255,255,255,0.08);border:3px solid #000;"></canvas>' +
      '<div style="margin-top:8px;">CODE</div><input id="codeIn" placeholder="....." style="width:130px;font:inherit;font-size:9px;padding:4px;"><button class="btnPixel" id="codeGo" style="font-size:8px;margin-top:4px;">REDEEM</button>' +
      '<div id="codeMsg" style="min-height:24px;">'+(msg||'')+'</div></div></div>';
    const acc = [['flame','Big Update shirt'],['bat','Club Workshade bat'],['wings','Wings'],['horns','Dominus Venori horns']].filter(a=>OWN[a[0]]);
    if(acc.length) h += '<div><b>ACCESSORIES</b>' + acc.map(a=>'<label style="margin-right:10px;"><input type="checkbox" data-acc="'+a[0]+'"'+(SKIN[a[0]]?' checked':'')+'> '+a[1]+'</label>').join('') + '</div>';
    b.innerHTML = h;
    const g = b.querySelector('#skinPrev').getContext('2d'); g.imageSmoothingEnabled = false;
    drawPlayerOn(g, 6, 8, 0, false, false, false);
    b.querySelectorAll('.sw').forEach(el=> el.onclick = ()=>{ SKIN[el.dataset.k] = el.dataset.c; persist(); buildSkin(); });
    b.querySelectorAll('[data-acc]').forEach(el=> el.onchange = ()=>{ SKIN[el.dataset.acc] = el.checked; persist(); buildSkin(); });
    b.querySelector('#codeGo').onclick = ()=>{
      const code = b.querySelector('#codeIn').value.toUpperCase().replace(/[^A-Z]/g,'');
      if(CODES[code]){ OWN[CODES[code][0]] = true; SKIN[CODES[code][0]] = true; persist(); buildSkin('Redeemed: '+CODES[code][1]+'!'); }
      else buildSkin('Wrong code.');
    };
  }
  (function(){
    document.querySelectorAll('#menuBtns [data-menu]').forEach(btn=> btn.addEventListener('pointerdown', (e)=>{
      e.stopPropagation();
      if(scene!=='title') return;
      if(btn.dataset.menu==='play') openDifficulty(); else openSub(btn.dataset.menu);
    }));
    document.getElementById('subBack').addEventListener('pointerdown', (e)=>{ e.stopPropagation(); closeSub(); });
  })();

  /* ================= FISHING / BLACKSMITH / SKILL ================= */
  const FISH = {
    tiny:    { name:'Tiny fish',  icon:'🐟', px:12, value:1,  board:1/2, speed:0.9 },
    small:   { name:'Small fish', icon:'🐟', px:16, value:1,  board:1/3, speed:0.8 },
    normal:  { name:'Normal fish',icon:'🐠', px:20, value:2,  board:1/4, speed:0.7 },
    big:     { name:'Big fish',   icon:'🐡', px:24, value:3,  board:2/5, speed:0.6 },
    sword:   { name:'Swordfish',  icon:'🗡️', px:24, value:5,  board:1/5, speed:1.1 },
    shark:   { name:'Shark',      icon:'🦈', px:28, value:10, board:1/6, speed:1.3 }
  };
  const FISH_KEYS = Object.keys(FISH);
  const inv = { fish:{tiny:0,small:0,normal:0,big:0,sword:0,shark:0}, fangs:0 };
  const weapon = { swordShark:false, upgraded:false };
  /* ---- secret rod quest: key + 3 stones -> vault -> rock -> secret rod ---- */
  const stones = { blue:false, orange:false, green:false };
  const placed = { blue:false, orange:false, green:false };
  const vault = { stage:'locked', hits:0 };
  let hasKey = false, keyFound = false, blueFound = false, vaultOpen = false;
  const GLITCH = '@#ri$/";';
  function glitchName(){ return GLITCH.split('').map(c=>Math.random()<0.3 ? '#$%&@/?!'[Math.floor(Math.random()*8)] : c).join(''); }
  function finishCatch(type){                              // shared by the minigame and the secret rod
    const F = FISH[type]; inv.fish[type]++;
    let msg = 'You caught a '+F.name.toLowerCase()+'! (worth '+F.value+' gems)';
    if(type==='shark'){ inv.fangs += 10; msg += ' +10 fangs!'; }
    if(!keyFound && Math.random()<0.01){ keyFound = hasKey = true; msg += ' You found a KEY!'; }
    if(!blueFound && Math.random()<0.01){ blueFound = stones.blue = true; msg += ' You found the BLUE stone!'; }
    return msg;
  }
  function placeSpecials(){                                // the orange stone sits at the edge of the tower's second floor
    const g = floors[1].grid;
    for(let y=1;y<IH-1;y++) for(let x=IW-2;x>0;x--) if(g[y][x]===T.FLOOR){ g[y][x] = T.STONE_O; return; }
  }
  function useHole(){
    if(vault.stage==='locked'){
      if(!hasKey){ toast('A little hole in the ground... it needs a key.'); return; }
      hasKey = false; vault.stage = 'slots';
    }
    vaultOpen = true; document.getElementById('vaultPanel').classList.remove('hidden'); renderVault();
  }
  function closeVault(){ vaultOpen = false; document.getElementById('vaultPanel').classList.add('hidden'); }
  function renderVault(){
    const txt = document.getElementById('vaultText'), body = document.getElementById('vaultBody'); body.innerHTML = '';
    const btn = (label, off, fn)=>{ const b = document.createElement('button'); b.className = 'btnPixel'; b.style.margin = '3px'; b.textContent = label; b.disabled = !!off;
      b.addEventListener('pointerdown', (e)=>{ e.stopPropagation(); if(!b.disabled) fn(); }); body.appendChild(b); return b; };
    if(vault.stage==='slots'){
      txt.textContent = 'The key fits! 3 tunnels open. In the middle is a lock with 3 slots for stones.';
      [['blue','🔷 Blue'],['orange','🔶 Orange'],['green','🟢 Green']].forEach(([k,n])=>
        btn(placed[k] ? n+' ✔' : 'Place '+n+(stones[k]?'':' (missing)'), placed[k] || !stones[k], ()=>{
          placed[k] = true;
          if(placed.blue && placed.orange && placed.green){ vault.stage = 'rock'; toast('The lock opens for you!'); }
          renderVault();
        }));
    } else if(vault.stage==='rock'){
      txt.textContent = 'Inside is a room with a shining rock in the middle. Hit it '+(20-vault.hits)+' more times!';
      const b = btn('💎 HIT THE ROCK ('+vault.hits+'/20)', false, ()=>{
        vault.hits++;
        if(vault.hits>=20){ vault.stage = 'done'; tools.secretRod = true; toast('The rock breaks - you grabbed the secret rod!'); }
        renderVault();
      });
      b.style.fontSize = '12px'; b.style.padding = '14px';
    } else {
      txt.innerHTML = 'You grabbed the secret rod:<br><b id="rodName">'+glitchName()+'</b><br>Face any water: it catches a fish instantly, with no cooldown!';
    }
  }
  setInterval(()=>{ const r = document.getElementById('rodName'); if(r && vaultOpen) r.textContent = glitchName(); }, 120);
  let potions = 0; const POTION_MAX = 2;
  function drinkPotion(){
    if(potions<1 || player.hp>=maxHp || scene==='title' || scene==='gameover') return;
    potions--; player.hp = maxHp; toast('Health Potion used! Fully healed');
  }
  let fishOpen=false, smithOpen=false, fishHold=false, fishTimer=null, fishG=null, skillCd=0;
  const SKILL_CD = 30;

  function applyWeaponDamage(){
    playerDamage = weapon.swordShark ? 5 : weapon.upgraded ? 2.5 : tools.ironSword ? 2 : 1;
  }
  function rollFish(){
    const r = Math.random();
    return r<0.01 ? 'shark' : r<0.02 ? 'sword' : r<0.05 ? 'big' : r<0.15 ? 'normal' : r<0.45 ? 'small' : 'tiny';
  }

  /* ---- fishing: keep the fish inside the board ---- */
  let fishCast = null, fishWait = null, fishTile = null;
  const wake = [];                                            // white trail behind the boat
  function startFishing(tx, ty){ fishOpen = true; fishTile = {tx, ty}; throwLine(); }
  function throwLine(){                                       // line lands on the water with a white circle, then a fish bites
    document.getElementById('fishPanel').classList.add('hidden');
    fishCast = { x:fishTile.tx*TILE+8, y:fishTile.ty*TILE+8, t0:performance.now() };
    clearTimeout(fishWait);
    fishWait = setTimeout(()=>{
      fishCast = null;
      if(!fishOpen) return;
      document.getElementById('fishPanel').classList.remove('hidden');
      castLine();
    }, 1500 + Math.random()*2000);
  }
  function castLine(){
    const type = rollFish(), F = FISH[type];
    fishG = { type, F, bp:0.5, bv:0, fp:0.5, tp:0.5, retarget:0, prog:0.3, done:false };
    const board = document.getElementById('fishBoard');
    board.style.height = (F.board*100)+'%';
    const icon = document.getElementById('fishIcon');
    icon.textContent = F.icon; icon.style.fontSize = F.px+'px';
    document.getElementById('fishMsg').textContent = 'Something bit! Hold anywhere on the screen to rise, release to fall.';
    document.getElementById('fishCastBtn').style.display = 'none';
    document.getElementById('fishHoldBtn').style.display = 'none';
    clearInterval(fishTimer); fishTimer = setInterval(fishTick, 30);
  }
  function fishTick(){
    const g = fishG; if(!g || g.done) return;
    const dt = 0.03, F = g.F;
    const hold = fishHold || keys[' '] || keys['e'];
    g.bv += (hold ? -2.6 : 2.2) * dt;                       // hold = rise, release = fall
    g.bv = Math.max(-1.2, Math.min(1.2, g.bv));
    g.bp += g.bv * dt;
    const maxB = 1 - F.board;
    if(g.bp < 0){ g.bp = 0; g.bv = 0; } if(g.bp > maxB){ g.bp = maxB; g.bv = 0; }
    g.retarget -= dt;                                       // the fish swims up and down at random
    if(g.retarget <= 0){ g.tp = Math.random(); g.retarget = 0.5 + Math.random()*1.1; }
    const dir = Math.sign(g.tp - g.fp);
    g.fp += dir * Math.min(Math.abs(g.tp - g.fp), F.speed*dt);
    const inside = g.fp >= g.bp && g.fp <= g.bp + F.board;
    g.prog += (inside ? 0.22 : -0.14) * dt;
    g.prog = Math.min(1, g.prog);
    const th = 190;
    document.getElementById('fishBoard').style.top = (g.bp*100)+'%';
    document.getElementById('fishIcon').style.top = (g.fp*(th-F.px))+'px';
    document.getElementById('fishProgFill').style.width = (Math.max(0,g.prog)*100)+'%';
    if(g.prog >= 1) endCast(true);
    else if(g.prog <= 0) endCast(false);
  }
  function endCast(won){
    const g = fishG; g.done = true; clearInterval(fishTimer);
    const msg = document.getElementById('fishMsg');
    if(won){
      msg.textContent = finishCatch(g.type);
    } else msg.textContent = 'It got away...';
    document.getElementById('fishHoldBtn').style.display = 'none';
    document.getElementById('fishCastBtn').style.display = 'inline-block';
  }
  function closeFishing(){
    fishOpen = false; clearInterval(fishTimer); clearTimeout(fishWait); fishCast = null; fishG = null; fishHold = false;
    document.getElementById('fishPanel').classList.add('hidden');
  }
  (function(){
    const fp = document.getElementById('fishPanel');
    fp.addEventListener('pointerdown', ()=>{ fishHold = true; });          // hold anywhere = rise
    ['pointerup','pointercancel'].forEach(ev=> window.addEventListener(ev, ()=>{ fishHold = false; }));   // release = fall
    fp.style.touchAction = 'none'; fp.style.userSelect = 'none';
    const hb = document.getElementById('fishHoldBtn');
    hb.addEventListener('pointerdown', (e)=>{ e.stopPropagation(); fishHold = true; });
    ['pointerup','pointerleave','pointercancel'].forEach(ev=> hb.addEventListener(ev, ()=>{ fishHold = false; }));
    document.getElementById('fishCastBtn').addEventListener('pointerdown', (e)=>{ e.stopPropagation(); throwLine(); });
    document.getElementById('fishCloseBtn').addEventListener('pointerdown', (e)=>{ e.stopPropagation(); closeFishing(); });
    document.getElementById('vaultClose').addEventListener('pointerdown', (e)=>{ e.stopPropagation(); closeVault(); });
    document.getElementById('closeSmithBtn').addEventListener('pointerdown', (e)=>{ e.stopPropagation(); closeSmith(); });
    document.getElementById('potionBtn').addEventListener('pointerdown', (e)=>{ e.stopPropagation(); e.preventDefault(); drinkPotion(); });
    document.getElementById('skillBtn').addEventListener('pointerdown', (e)=>{ e.stopPropagation(); e.preventDefault(); useSkill(); });
  })();

  /* ---- blacksmith: buy / sell fish, forge weapons ---- */
  let smithMode = 'forge';
  function openSmith(mode){ smithMode = mode || 'forge'; smithOpen = true; document.getElementById('smithPanel').classList.remove('hidden'); refreshSmith(); }
  function closeSmith(){ smithOpen = false; document.getElementById('smithPanel').classList.add('hidden'); }
  function smithRow(label, btns){
    const row = document.createElement('div'); row.className = 'srow';
    const l = document.createElement('span'); l.innerHTML = label; row.appendChild(l);
    const w = document.createElement('span');
    btns.forEach(b=>{
      const el = document.createElement('button'); el.className = 'btnPixel'; el.textContent = b.text; el.disabled = !!b.off;
      el.addEventListener('pointerdown', (e)=>{ e.stopPropagation(); if(!el.disabled){ b.fn(); refreshSmith(); refreshHUD(); } });
      w.appendChild(el);
    });
    row.appendChild(w);
    return row;
  }
  function refreshSmith(){
    document.getElementById('smithInfo').textContent = 'Gems: '+resources.gems+'   Fangs: '+inv.fangs;
    const list = document.getElementById('smithList'); list.innerHTML = '';
    document.querySelector('#smithPanel h1').textContent = smithMode==='fish' ? 'FISH BUYER' : 'WEAPON MAKER';
    if(smithMode==='fish'){
    let total = 0;
    FISH_KEYS.forEach(k=>{
      const F = FISH[k], n = inv.fish[k]; total += n*F.value;
      list.appendChild(smithRow(F.icon+' '+F.name+' x'+n, [
        { text:'SELL +'+F.value, off:n<1, fn:()=>{ inv.fish[k]--; resources.gems += F.value; } },
        { text:'BUY -'+(F.value*2), off:resources.gems<F.value*2, fn:()=>{ resources.gems -= F.value*2; inv.fish[k]++; } }
      ]));
    });
    list.appendChild(smithRow('Sell everything', [{ text:'SELL ALL +'+total, off:total<1, fn:()=>{
      FISH_KEYS.forEach(k=>{ resources.gems += inv.fish[k]*FISH[k].value; inv.fish[k] = 0; });
    } }]));
    return; }
    const swordOk = inv.fish.sword>=1 && inv.fangs>=10 && resources.gems>=3 && !weapon.swordShark;
    list.appendChild(smithRow('⚔️ Sword Shark (5 dmg)<br>1 swordfish + 10 fangs + 3 gems'+(weapon.swordShark?' - OWNED':''), [{ text:'FORGE', off:!swordOk, fn:()=>{
      inv.fish.sword--; inv.fangs -= 10; resources.gems -= 3; weapon.swordShark = true; applyWeaponDamage(); toast('Forged the Sword Shark! 5 damage');
    } }]));
    const upOk = tools.ironSword && !weapon.upgraded && !weapon.swordShark && inv.fangs>=6 && resources.gems>=2;
    list.appendChild(smithRow('🗡️ Upgrade Iron Sword (2.5 dmg)<br>1 iron sword + 6 fangs + 2 gems'+(weapon.upgraded?' - DONE':''), [{ text:'FORGE', off:!upOk, fn:()=>{
      inv.fangs -= 6; resources.gems -= 2; weapon.upgraded = true; applyWeaponDamage(); toast('Iron Sword upgraded! 2.5 damage');
    } }]));
  }

  /* ---- skill: dash forward 3 blocks, 5 damage to enemies in the way (30s cooldown) ---- */
  function useSkill(){
    if(skillCd>0 || anyOverlayOpen() || cutscene || stormActive) return;
    if(scene==='title' || scene==='gameover') return;
    let grid, gw, gh, f = null;
    if(scene==='outside'){ if(player.onBoat) return; grid = world; gw = WORLD_W; gh = WORLD_H; }
    else if(scene==='merchantFight'){ f = merchantBossFloor; }
    else if(scene==='hermitFight'){ f = hermitFloor; }
    else if(scene==='voidFight'){ f = voidFloor; }
    else if(scene==='inside'){ f = floors[currentFloor]; }
    else return;
    if(f){ grid = f.grid; gw = IW; gh = IH; }
    const [fx,fy] = facingVector(player.facing), hit = new Set();
    let moved = 0;
    while(moved < 48){
      const ox = player.x, oy = player.y;
      moveEntity(grid, gw, gh, player, fx*2, fy*2, false);
      if(player.x===ox && player.y===oy) break;
      moved += 2;
      if(f) f.monsters.forEach(m=>{
        if(!m.alive || m.isBoss || m.oneHit || m.airborne || m.vanished || hit.has(m)) return;   // boss fights keep their own hit rules
        const mcx = m.x+m.w/2, mcy = m.y+m.h/2;
        if(Math.hypot(player.x+8-mcx, player.y+8-mcy) < 10 + Math.max(m.w,m.h)/2){
          hit.add(m); m.hp -= 5; m.hurtTimer = 0.3;
          const killed = m.hp<=0;
          spawnSlash(mcx, mcy, killed, 'inside');
          if(killed){ m.alive = false; if(!m.isSummon) m.respawnTimer = MONSTER_RESPAWN; }
        }
      });
    }
    skillCd = difficulty==='tester' ? 1 : SKILL_CD;
    toast(hit.size ? 'Dash! '+hit.size+' enemy hit' : 'Dash!');
    if(f && hit.size) checkCleared(f);
  }

  /* ================= DIALOGUE ================= */
  const SPEAKERS = {
    thin:     { name:'The thin figure',   icon:'🙂', color:'#1f3fa8' },
    merchant: { name:'The merchant',      icon:'🎩', color:'#c0392b' },
    unknown:  { name:'???',               icon:'❓', color:'#6a2fa8' },
    player:   { name:'The player',        icon:'🧍', color:'#6b3f2a' },
    boss:     { name:'The three bosses',  icon:'👁️', color:'#2a1a18' }
  };
  let dialogueOpen = false, dlg = null, dlgTimer = null;
  // say('thin', ["line", ['player','line'], ...], onDone) - text types out; click/Space/Enter = next
  function say(who, lines, onDone){
    dlg = { who, lines: Array.isArray(lines) ? lines : [lines], i:0, onDone, full:false, text:'' };
    dialogueOpen = true;
    document.getElementById('dialogue').classList.remove('hidden');
    showDlgLine();
  }
  function showDlgLine(){
    const ln = dlg.lines[dlg.i];
    const who = Array.isArray(ln) ? ln[0] : dlg.who;
    dlg.text = PIXLANG.t(Array.isArray(ln) ? ln[1] : ln);
    const sp = SPEAKERS[who] || SPEAKERS.thin;
    document.getElementById('dlgName').textContent = sp.name;
    document.getElementById('dlgIcon').textContent = sp.icon;
    document.getElementById('dlgBox').style.setProperty('--dc', sp.color);
    const out = document.getElementById('dlgText'), nx = document.getElementById('dlgNext');
    out.textContent = ''; nx.textContent = ''; dlg.full = false;
    let n = 0; clearInterval(dlgTimer);
    dlgTimer = setInterval(()=>{
      n++; out.textContent = dlg.text.slice(0, n);
      if(n >= dlg.text.length){ clearInterval(dlgTimer); dlg.full = true; nx.textContent = 'Next ▶'; }
    }, 35);
  }
  function advanceDialogue(){
    if(!dlg) return;
    if(!dlg.full){                                   // first click finishes the typing
      clearInterval(dlgTimer); dlg.full = true;
      document.getElementById('dlgText').textContent = dlg.text;
      document.getElementById('dlgNext').textContent = 'Next ▶';
      return;
    }
    dlg.i++;
    if(dlg.i >= dlg.lines.length){
      const cb = dlg.onDone;
      dlg = null; dialogueOpen = false;
      document.getElementById('dialogue').classList.add('hidden');
      if(cb) cb();
    } else showDlgLine();
  }

  const resources = { wood:0, stone:0, gems:0 };
  const QUEST_ROCKS_NEEDED = 10, QUEST_GEMS_NEEDED = 5;
  let rocksMined = 0, questState = 'not_started', hasSpiderCola = false;
  let merchantBossState = 'pending'; // pending | fighting | defeated
  let merchantBossFloor = null;
  let merchantGone = false;              // the merchant vanishes for good once defeated
  let hermitFightState = 'pending';      // pending | asked | fighting | defeated
  let hermitFloor = null;
  let voidFightState = 'locked';         // locked | pending | fighting | ended
  let voidPhase2Reached = false;         // once the monster has fused, a retry starts straight at the fused boss
  let cutscene = null;                   // {id, t, data} - while set, gameplay is paused and the canvas shows a cinematic
  let voidFloor = null;
  const VOID_RIFT_POS = {x:3, y:3};      // on the top floor of the tower
  const tools = { pickaxe:false, ironSword:false, swiftBoots:false, boat:false, rod:false, secretRod:false };
  const armor = { equipped:false };
  let playerSpeedMultiplier = 1;

  const RECIPES = {
    pickaxe: { name:'Stone Pickaxe', icon:'⛏️', cost:{wood:5,stone:0}, desc:'Mine stone & ore' },
    armor:   { name:'Leather Armor', icon:'🛡️', cost:{wood:4,stone:6}, desc:'+2 HP, reduces damage' }
  };
  const SHOP_ITEMS = {
    potion: { name:'Health Potion', icon:'🧪', cost:2 },
    heart:  { name:'Extra Heart', icon:'❤️', cost:4 },
    sword:  { name:'Iron Sword', icon:'⚔️', cost:6 },
    boots:  { name:'Swift Boots', icon:'👢', cost:5 },
    bundle: { name:'Supply Bundle', icon:'🎁', cost:3 },
    boat:   { name:'Rowboat', icon:'🛶', cost:10 },
    rod:    { name:'Fishing Rod', icon:'🎣', cost:3 }
  };
  const MERCHANT_CYCLE = 120, MERCHANT_VISIT = 45, MERCHANT_FIRST_WAIT = 30;
  let merchantPresent = false, merchantTimer = MERCHANT_FIRST_WAIT, merchantStock = [];
  let merchantPhase = 'away', merchantBoat = null, merchantAnimT = 0;
  const MERCHANT_ROW_TIME = 2.0;
  function lerp(a,b,p){ return a+(b-a)*p; }

  /* ================= CANVAS ================= */
  const canvas = document.getElementById('game');
  canvas.width = CVW; canvas.height = CVH;
  const ctx = PIXL(canvas, 1);                                   // hard pixels only
  ctx.imageSmoothingEnabled = false;

  function fitCanvas(){
    const wrap = document.getElementById('canvasWrap');
    const availW = wrap.clientWidth - 8, availH = wrap.clientHeight - 8;
    const dpr = window.devicePixelRatio || 1;                  // every game pixel is a whole number of screen pixels
    const scale = Math.max(1, Math.floor(Math.min(availW/CVW, availH/CVH)*dpr))/dpr;
    canvas.style.width = (CVW*scale)+'px';
    canvas.style.height = (CVH*scale)+'px';
  }
  window.addEventListener('resize', fitCanvas);

  /* ================= WORLD GEN ================= */
  function makeGrid(w,h,fill){
    const g = [];
    for(let y=0;y<h;y++) g.push(new Array(w).fill(fill));
    return g;
  }

  let world, cx, cy, doorOutside, playerStartOutside, caveEntrancePos, merchantPos, reefChestPos;
  let boatDock = null;   // tile coords of the shore water tile where the boat is delivered
  let boat = null;       // {x,y} pixel position (top-left of its tile) once bought

  /* every new island is checked: you must be able to walk to the cave, the tower and everybody without any tool */
  function islandOk(){
    const seen = new Set([playerStartOutside.x+','+playerStartOutside.y]), q = [playerStartOutside], N = [[1,0],[-1,0],[0,1],[0,-1]];
    while(q.length){ const c = q.pop(); for(const [a,b] of N){ const x=c.x+a, y=c.y+b, k=x+','+y; if(!world[y] || world[y][x]===undefined || seen.has(k) || SOLID.has(world[y][x])) continue; seen.add(k); q.push({x,y}); } }
    const near = (x,y)=>N.some(([a,b])=>seen.has((x+a)+','+(y+b)));
    let sellers = 0;
    for(let y=0;y<WORLD_H;y++) for(let x=0;x<WORLD_W;x++) if(world[y][x]===T.SMITH || world[y][x]===T.FISHER){ if(!near(x,y)) return false; sellers++; }
    return sellers===2 && near(caveEntrancePos.x,caveEntrancePos.y) && near(doorOutside.x,doorOutside.y) && seen.has(merchantPos.x+','+(merchantPos.y+1));
  }
  function genIsland(){ for(let i=0;i<300;i++){ makeIsland(); if(islandOk()) return; } }
  function makeIsland(){
    world = makeGrid(WORLD_W, WORLD_H, T.WATER);
    cx = Math.floor(WORLD_W/2); cy = Math.floor(WORLD_H/2);
    const ph1 = Math.random()*Math.PI*2, ph2 = Math.random()*Math.PI*2;
    for(let y=0;y<WORLD_H;y++){
      for(let x=0;x<WORLD_W;x++){
        const dx = x-cx, dy = (y-cy)*1.6;
        const dist = Math.sqrt(dx*dx+dy*dy);
        const ang = Math.atan2(dy,dx);
        const r = 10 + 2*Math.sin(3*ang+ph1) + 1.2*Math.cos(5*ang+ph2);
        if(dist < r-2.2) world[y][x] = T.GRASS;
        else if(dist < r) world[y][x] = T.SAND;
      }
    }
    for(let y=0;y<WORLD_H;y++){
      for(let x=0;x<WORLD_W;x++){
        if(world[y][x]===T.GRASS){
          const roll = Math.random();
          if(roll < 0.11) world[y][x] = T.TREE;
          else if(roll < 0.15) world[y][x] = T.ROCK;
        }
      }
    }

    // --- Building (tower) footprint ---
    const bLeft = cx-2, bTop = cy-4, bW=5, bH=3;
    for(let y=bTop-1;y<=bTop+bH;y++){
      for(let x=bLeft-1;x<=bLeft+bW;x++){
        if(y>=0&&y<WORLD_H&&x>=0&&x<WORLD_W) world[y][x] = T.GRASS;
      }
    }
    for(let y=bTop;y<bTop+bH;y++){
      for(let x=bLeft;x<bLeft+bW;x++){
        world[y][x] = (y===bTop) ? T.ROOF : T.WALL;
      }
    }
    const doorX = cx, doorY = bTop+bH-1;
    world[doorY][doorX] = T.DOOR;
    doorOutside = {x:doorX,y:doorY};
    playerStartOutside = {x:doorX, y:doorY+3};
    for(let y=doorY; y<=playerStartOutside.y; y++){
      for(let x=doorX-1; x<=doorX+1; x++){
        if(y>=0&&y<WORLD_H&&x>=0&&x<WORLD_W&&world[y][x]!==T.DOOR) world[y][x] = T.GRASS;
      }
    }

    // --- Cave entrance ---
    const caveX = cx-9, caveY = cy+3;
    for(let y=caveY-4;y<=caveY+5;y++){
      for(let x=caveX-5;x<=caveX+5;x++){
        if(y<1||y>=WORLD_H-1||x<1||x>=WORLD_W-1) continue;
        const d = Math.hypot(x-caveX, (y-caveY-1)*1.25);
        if(d<=3.7) world[y][x] = T.GRASS;
        else if(d<=4.8 && world[y][x]===T.WATER) world[y][x] = T.SAND;
      }
    }
    world[caveY-1][caveX-1]=T.ROCK; world[caveY-1][caveX]=T.ROCK; world[caveY-1][caveX+1]=T.ROCK;
    world[caveY][caveX-1]=T.ROCK; world[caveY][caveX+1]=T.ROCK;
    world[caveY][caveX]=T.CAVE_ENTRANCE;
    world[caveY+1][caveX]=T.GRASS;
    caveEntrancePos = {x:caveX, y:caveY};
    for(let x=caveX; x<=cx; x++) for(const y of [caveY+1, caveY+2]){ if(world[y][x]===T.WATER) world[y][x] = T.SAND; else if(world[y][x]===T.TREE || world[y][x]===T.ROCK) world[y][x] = T.GRASS; }   // always a dry way to the cave
    for(let y=cy; y<=caveY+1; y++) if(world[y][cx]===T.WATER) world[y][cx] = T.SAND;

    // --- Merchant stall (on the east shore, like a little dock) ---
    let shoreX = cx+6;
    for(let x=WORLD_W-1; x>=0; x--){
      const tt = world[cy+1][x];
      if(tt===T.GRASS || tt===T.SAND || tt===T.TREE || tt===T.ROCK){ shoreX = x; break; }
    }
    const merchX = Math.max(cx+4, shoreX-2), merchY = cy+1;
    for(let y=merchY-1;y<=merchY+1;y++){
      for(let x=merchX-1;x<=merchX+1;x++){
        if(y>=0&&y<WORLD_H&&x>=0&&x<WORLD_W) world[y][x]=T.GRASS;
      }
    }
    world[merchY][merchX] = T.MERCHANT;
    merchantPos = {x:merchX, y:merchY};
    { // two different guys near the cave: the weapon maker (west) and the fish buyer (east)
      const near = (tx, ty)=>{
        for(let r=0;r<=4;r++) for(let dy=-r;dy<=r;dy++) for(let dx=-r;dx<=r;dx++){
          const x=tx+dx, y=ty+dy;
          if(x<2||y<2||x>=WORLD_W-2||y>=WORLD_H-2||world[y][x]!==T.GRASS) continue;
          if(Math.abs(x-caveX)<2 || y===caveY+1) continue;            // keep the cave door and the path free
          return [x,y];
        }
        return null;
      };
      const wm = near(caveX-3, caveY+2); if(wm) world[wm[1]][wm[0]] = T.SMITH;
      const fb = near(caveX+3, caveY+2); if(fb) world[fb[1]][fb[0]] = T.FISHER;
      var best = wm;
      // a little freshwater pond with a grass shore, close to the middle of the island
      let pb=null, pd=1e9;
      for(let y=3;y<WORLD_H-3;y++) for(let x=3;x<WORLD_W-3;x++){
        let ok=true;
        for(let dy=-2;dy<=2&&ok;dy++) for(let dx=-2;dx<=2;dx++) if(world[y+dy][x+dx]!==T.GRASS){ ok=false; break; }
        if(!ok || Math.hypot(x-merchX,y-merchY)<6) continue;
        if(best && Math.hypot(x-best[0],y-best[1])<4) continue;
        const d = Math.hypot(x-WORLD_W/2, y-WORLD_H/2);
        if(d>5 && d<pd){ pd=d; pb=[x,y]; }
      }
      if(pb) [[0,0],[1,0],[-1,0],[0,1],[1,1],[0,-1]].forEach(o=>{ world[pb[1]+o[1]][pb[0]+o[0]] = T.WATER; });
    }

    // --- Boat dock: nearest water tile (touching land) to the merchant ---
    let bestDock = null, bestDist = 1e9;
    for(let y=0;y<WORLD_H;y++){
      for(let x=0;x<WORLD_W;x++){
        if(world[y][x] !== T.WATER) continue;
        const touchesLand = [[1,0],[-1,0],[0,1],[0,-1]].some(function(d){
          const xx = x+d[0], yy = y+d[1];
          if(xx<0||yy<0||xx>=WORLD_W||yy>=WORLD_H) return false;
          const tt = world[yy][xx];
          return tt===T.SAND || tt===T.GRASS;
        });
        if(!touchesLand) continue;
        const dd = Math.hypot(x-merchX, y-merchY);
        if(dd < bestDist){ bestDist = dd; bestDock = {x:x, y:y}; }
      }
    }
    boatDock = bestDock;

    // --- Far-away treasure island (only reachable by boat) ---
    const reefX = cx+36, reefY = cy;
    for(let dy=-2; dy<=2; dy++){
      for(let dx=-2; dx<=2; dx++){
        if(Math.abs(dx)+Math.abs(dy) > 3) continue;
        const x = reefX+dx, y = reefY+dy;
        if(y>=0&&y<WORLD_H&&x>=0&&x<WORLD_W) world[y][x] = T.SAND;
      }
    }
    world[reefY][reefX] = T.CHEST;
    world[reefY+1][reefX] = T.HOLE;                     // the little hole on the treasure island
    reefChestPos = {x:reefX, y:reefY};
  }

  /* ================= CAVE ================= */
  let caveGrid;
  function genCave(){
    caveGrid = makeGrid(IW, IH, T.CAVE_FLOOR);
    for(let x=0;x<IW;x++){ caveGrid[0][x]=T.CAVE_WALL; caveGrid[IH-1][x]=T.CAVE_WALL; }
    for(let y=0;y<IH;y++){ caveGrid[y][0]=T.CAVE_WALL; caveGrid[y][IW-1]=T.CAVE_WALL; }
    const midX = Math.floor(IW/2);
    caveGrid[IH-1][midX] = T.DOOR;
    const spots = [[4,3],[6,7],[9,4],[12,7],[15,3],[16,8],[8,9],[3,6],[12,3]];
    spots.forEach(s=>{ caveGrid[s[1]][s[0]] = T.CAVE_ORE; });
    caveGrid[4][16] = T.QUESTGIVER;
  }

  /* ================= BUILDING FLOORS ================= */
  let floors, currentFloor;

  function makeMonster(gx,gy,hp,isBoss,dmg){
    return {
      x: gx*TILE, y: gy*TILE, spawnX: gx*TILE, spawnY: gy*TILE,
      w: isBoss?22:12, h: isBoss?20:11,
      hp, maxHp:hp, alive:true, isBoss:!!isBoss, dmg,
      hurtTimer:0, atkCooldown: Math.random()*0.6, phase: Math.random()*Math.PI*2,
      respawnTimer:0
    };
  }

  function genFloor(idx){
    const grid = makeGrid(IW, IH, T.FLOOR);
    for(let x=0;x<IW;x++){ grid[0][x]=T.IWALL; grid[IH-1][x]=T.IWALL; }
    for(let y=0;y<IH;y++){ grid[y][0]=T.IWALL; grid[y][IW-1]=T.IWALL; }
    const midX = Math.floor(IW/2);
    grid[IH-1][midX] = (idx===0) ? T.DOOR : T.STAIRS_DOWN;
    if(idx<2) grid[0][midX] = T.STAIRS_UP;

    let monsters = [];
    let chestPos = {x:10, y:6};
    let isBoss = false;
    if(idx===0){
      monsters = [makeMonster(4,4,3,false,1), makeMonster(15,4,3,false,1)];
    } else if(idx===1){
      monsters = [makeMonster(4,4,4,false,1), makeMonster(15,4,4,false,1), makeMonster(10,6,4,false,1)];
      chestPos = {x:5, y:8};
    } else {
      monsters = [makeMonster(midX-1, 3, 12, true, 2)];
      chestPos = {x:15, y:8};
      isBoss = true;
    }
    return { grid, monsters, chestPos, chestSpawned:false, isBoss, respawnTag: 'floor'+idx };
  }

  function genMerchantBossFloor(){
    const grid = makeGrid(IW, IH, T.FLOOR);
    for(let x=0;x<IW;x++){ grid[0][x]=T.IWALL; grid[IH-1][x]=T.IWALL; }
    for(let y=0;y<IH;y++){ grid[y][0]=T.IWALL; grid[y][IW-1]=T.IWALL; }
    const midX = Math.floor(IW/2);
    const boss = makeMonster(midX-1, 3, 11, true, 2);
    boss.isMerchant = true;
    boss.airborne = false;
    boss.w = 26; boss.h = 20;
    return {
      grid, monsters: [boss], chestPos: {x:midX+3, y:7}, chestSpawned:false,
      isBoss:true, isMerchantArena:true, respawnTag: 'merchantArena',
      meteors: [], meteorWavesRemaining: 10, meteorTimer: 1.2,
      gasCloud: null, gasWavesRemaining: 5, gasTimer: 4.0,
      summonWavesRemaining: 3, summonTimer: 2.5
    };
  }

  const METEOR_PER_WAVE = 5, METEOR_WARN_TIME = 0.8, METEOR_IMPACT_TIME = 0.25,
        METEOR_INTERVAL = 2.4, METEOR_RADIUS = 13, METEOR_DMG = 2;
  function updateMeteors(f, dt){
    if(merchantBossState!=='fighting' && !f.isVoidArena) return;
    if(f.meteorWavesRemaining<=0 && f.meteors.length===0) return;
    f.meteorTimer -= dt;
    if(f.meteorTimer<=0 && f.meteorWavesRemaining>0){
      for(let i=0;i<METEOR_PER_WAVE;i++){
        const tx = 2 + Math.floor(Math.random()*(IW-4));
        const ty = 2 + Math.floor(Math.random()*(IH-4));
        f.meteors.push({ x:(tx+0.5)*TILE, y:(ty+0.5)*TILE, phase:'warning', timer:METEOR_WARN_TIME });
      }
      f.meteorWavesRemaining -= 1;
      f.meteorTimer = METEOR_INTERVAL;
      toast(f.meteorWavesRemaining>0 ? 'Meteors incoming!' : 'Last wave — finish him!');
    }
    for(let i=f.meteors.length-1; i>=0; i--){
      const m = f.meteors[i];
      m.timer -= dt;
      if(m.phase==='warning' && m.timer<=0){
        m.phase = 'impact';
        m.timer = METEOR_IMPACT_TIME;
        const dist = Math.hypot((player.x+8)-m.x, (player.y+8)-m.y);
        if(dist < METEOR_RADIUS && player.invTimer<=0){
          player.hp -= METEOR_DMG;
          player.invTimer = 1.0;
          toast('Meteor strike!');
          if(player.hp<=0){ gameOver(); }
        }
        spawnChopParticles(m.x, m.y, '#ff6a3c');
        spawnChopParticles(m.x, m.y, '#ffb347');
      } else if(m.phase==='impact' && m.timer<=0){
        f.meteors.splice(i,1);
      }
    }
  }
  function drawMeteors(f){
    f.meteors.forEach(m=>{
      if(m.phase==='warning'){
        const flicker = 0.4+0.35*Math.sin(m.timer*30);
        ctx.fillStyle = 'rgba(255,80,40,0.18)';
        ctx.beginPath(); ctx.arc(m.x, m.y, METEOR_RADIUS, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,90,40,'+flicker+')';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(m.x, m.y, METEOR_RADIUS, 0, Math.PI*2); ctx.stroke();
      } else {
        const a = Math.max(0, m.timer/METEOR_IMPACT_TIME);
        ctx.fillStyle = 'rgba(255,170,70,'+a+')';
        ctx.beginPath(); ctx.arc(m.x, m.y, METEOR_RADIUS+4, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,'+(a*0.6)+')';
        ctx.beginPath(); ctx.arc(m.x, m.y, 5, 0, Math.PI*2); ctx.fill();
      }
    });
  }

  const GAS_WARN_TIME = 1.0, GAS_ACTIVE_TIME = 2.5, GAS_TICK = 0.5, GAS_DMG = 1, GAS_INTERVAL = 1.5;
  function updateGas(f, dt){
    if(merchantBossState!=='fighting') return;
    const boss = f.monsters.find(m=>m.isMerchant);
    if(!boss) return;
    if(f.gasCloud){
      const c = f.gasCloud;
      c.timer -= dt;
      if(c.stage==='warning' && c.timer<=0){
        c.stage = 'active';
        c.timer = GAS_ACTIVE_TIME;
        c.tickTimer = 0;
      } else if(c.stage==='active'){
        c.tickTimer -= dt;
        const ptx = Math.floor((player.x+8)/TILE), pty = Math.floor((player.y+8)/TILE);
        const inside = ptx>=c.x0 && ptx<=c.x1 && pty>=c.y0 && pty<=c.y1;
        if(inside && c.tickTimer<=0){
          player.hp -= GAS_DMG;
          c.tickTimer = GAS_TICK;
          toast('Choking gas!');
          if(player.hp<=0){ gameOver(); }
        }
        if(c.timer<=0){
          f.gasCloud = null;
          boss.airborne = false;
          f.gasWavesRemaining -= 1;
          f.gasTimer = GAS_INTERVAL;
        }
      }
    } else {
      if(f.gasWavesRemaining<=0) return;
      f.gasTimer -= dt;
      if(f.gasTimer<=0 && f.gasWavesRemaining>0){
        boss.airborne = true;
        const dirs = ['left','right','top','bottom'];
        const dir = dirs[Math.floor(Math.random()*dirs.length)];
        const coveredW = Math.round((IW-2)*2/3), coveredH = Math.round((IH-2)*2/3);
        let x0,x1,y0,y1;
        if(dir==='left'){ x0=1; x1=coveredW; y0=1; y1=IH-2; }
        else if(dir==='right'){ x1=IW-2; x0=IW-1-coveredW; y0=1; y1=IH-2; }
        else if(dir==='top'){ y0=1; y1=coveredH; x0=1; x1=IW-2; }
        else { y1=IH-2; y0=IH-1-coveredH; x0=1; x1=IW-2; }
        f.gasCloud = { x0,x1,y0,y1, stage:'warning', timer:GAS_WARN_TIME, tickTimer:0 };
        toast('The merchant takes flight... poison gas fills the room!');
      }
    }
  }
  const SUMMON_PER_WAVE = 5, SUMMON_INTERVAL = 8.0;
  function spawnSlimeWave(f){
    for(let i=0;i<SUMMON_PER_WAVE;i++){
      const x = 2 + Math.floor(Math.random()*(IW-4));
      const y = 2 + Math.floor(Math.random()*(IH-4));
      const slime = makeMonster(x, y, 2, false, 1);
      slime.isSummon = true;
      slime.isGreen = true;
      f.monsters.push(slime);
    }
    toast('The merchant summons slimes!');
  }
  function updateSummons(f, dt){
    if(merchantBossState!=='fighting' && !f.isVoidArena) return;
    if(f.summonWavesRemaining<=0) return;
    if(f.monsters.some(m=>m.isSummon && m.alive)) return;
    f.summonTimer -= dt;
    if(f.summonTimer<=0){
      spawnSlimeWave(f);
      f.summonWavesRemaining -= 1;
      f.summonTimer = SUMMON_INTERVAL;
    }
  }
  function drawGasCloud(f){
    if(!f.gasCloud) return;
    const c = f.gasCloud;
    const gx = c.x0*TILE, gy = c.y0*TILE, gw = (c.x1-c.x0+1)*TILE, gh = (c.y1-c.y0+1)*TILE;
    if(c.stage==='warning'){
      const flicker = 0.14+0.08*Math.sin(performance.now()/1000*10);
      ctx.fillStyle = 'rgba(120,200,80,'+flicker+')';
      ctx.fillRect(gx, gy, gw, gh);
      ctx.strokeStyle = 'rgba(150,230,100,0.65)';
      ctx.lineWidth = 2;
      ctx.strokeRect(gx+1, gy+1, gw-2, gh-2);
    } else {
      const pulse = 0.32+0.1*Math.sin(performance.now()/1000*6);
      ctx.fillStyle = 'rgba(90,170,60,'+pulse+')';
      ctx.fillRect(gx, gy, gw, gh);
    }
  }

  /* ================= FINAL BOSS: THE HERMIT ================= */
  const HERMIT_HP = 16;
  const FIRE_JET_COUNT = 2, FIRE_WARN = 1.0, FIRE_ACTIVE = 1.6, FIRE_TICK = 0.5, FIRE_DMG = 1, FIRE_INTERVAL = 4.0;
  const SWORD_COUNT = 5, SWORD_WARN = 0.8, SWORD_SPEED = 130, SWORD_LEN = 48, SWORD_DMG = 2, SWORD_INTERVAL = 6.0;
  const SPIDER_PER_WAVE = 3, SPIDER_MAX = 6, SPIDER_INTERVAL = 9.0, SPIDER_HP = 3;

  function genHermitArena(){
    const grid = makeGrid(IW, IH, T.CAVE_FLOOR);
    for(let x=0;x<IW;x++){ grid[0][x]=T.CAVE_WALL; grid[IH-1][x]=T.CAVE_WALL; }
    for(let y=0;y<IH;y++){ grid[y][0]=T.CAVE_WALL; grid[y][IW-1]=T.CAVE_WALL; }
    const midX = Math.floor(IW/2);
    const boss = makeMonster(midX-1, 2, HERMIT_HP, true, 2);
    boss.isHermit = true;
    boss.handsGlow = false;
    boss.w = 24; boss.h = 22;
    return {
      grid, monsters:[boss], chestPos:{x:midX, y:7}, chestSpawned:false,
      isBoss:true, isHermitArena:true, respawnTag:'hermitArena',
      fireJets:[], fireTimer:1.5, fireTickTimer:0,
      swords:[], swordTimer:2.0,
      spiderTimer:1.0,
      nuke:null, nukeWavesRemaining:2, nukeTimer:8 + Math.random()*5
    };
  }

  // each fire jet covers 1/5 of the playable floor (18 x 10 = 180 tiles -> 36 tiles)
  function randomFireRect(){
    const horizontal = Math.random() < 0.5;
    const w = horizontal ? 12 : 4, h = horizontal ? 3 : 9;
    const x0 = 1 + Math.floor(Math.random()*(IW-2-w+1));
    const y0 = 1 + Math.floor(Math.random()*(IH-2-h+1));
    return { x0, y0, x1:x0+w-1, y1:y0+h-1 };
  }
  function hermitHandPos(m, side){
    const lift = 8 + Math.sin(m.phase*0.8)*3;
    return { x: m.x+m.w/2 + (side==='L' ? -16 : 16), y: m.y - lift + 9 };
  }

  function updateFire(f, boss, dt){
    if(f.fireJets.length===0){
      f.fireTimer -= dt;
      if(f.fireTimer<=0){
        for(let i=0;i<FIRE_JET_COUNT;i++){
          const r = randomFireRect();
          f.fireJets.push({ x0:r.x0, y0:r.y0, x1:r.x1, y1:r.y1, stage:'warn', timer:FIRE_WARN, hand: i===0 ? 'L' : 'R' });
        }
        f.fireTickTimer = 0;
        toast('The hermit hurls fire from both hands!');
      }
    } else {
      const ptx = Math.floor((player.x+8)/TILE), pty = Math.floor((player.y+8)/TILE);
      let anyActive = false, inside = false;
      f.fireJets.forEach(j=>{
        j.timer -= dt;
        if(j.stage==='warn' && j.timer<=0){ j.stage = 'active'; j.timer = FIRE_ACTIVE; }
        if(j.stage==='active'){
          anyActive = true;
          if(ptx>=j.x0 && ptx<=j.x1 && pty>=j.y0 && pty<=j.y1) inside = true;
        }
      });
      if(anyActive){
        f.fireTickTimer -= dt;
        if(inside && f.fireTickTimer<=0){
          player.hp -= FIRE_DMG;
          f.fireTickTimer = FIRE_TICK;
          toast('Burning!');
          if(player.hp<=0){ gameOver(); return; }
        }
      }
      if(f.fireJets.every(j=>j.stage==='active' && j.timer<=0)){
        f.fireJets = [];
        f.fireTimer = FIRE_INTERVAL;
      }
    }
    boss.handsGlow = f.fireJets.length>0 || (f.nuke && f.nuke.state==='warn');
  }

  function spawnSwordVolley(f){
    const horizontal = Math.random() < 0.5;
    const laneCount = horizontal ? IH-2 : IW-2;
    const lanes = shuffleArray(Array.from({length:laneCount}, (_,i)=>i+1)).slice(0, SWORD_COUNT);
    const dir = Math.random() < 0.5 ? 1 : -1;
    const span = horizontal ? CVW : CVH;
    lanes.forEach(l=>{
      f.swords.push({
        orient: horizontal ? 'h' : 'v', lane:l, dir, state:'warn', timer:SWORD_WARN,
        pos: dir>0 ? -SWORD_LEN : span+SWORD_LEN
      });
    });
    toast('Giant swords incoming!');
  }
  function updateSwords(f, dt){
    if(f.swords.length===0){
      f.swordTimer -= dt;
      if(f.swordTimer<=0){ spawnSwordVolley(f); f.swordTimer = SWORD_INTERVAL; }
      return;
    }
    const prx = player.x+3, pry = player.y+6, prw = 10, prh = 9;
    for(let i=f.swords.length-1; i>=0; i--){
      const s = f.swords[i];
      if(s.state==='warn'){
        s.timer -= dt;
        if(s.timer<=0) s.state = 'fly';
        continue;
      }
      s.pos += s.dir*SWORD_SPEED*dt;
      let rx, ry, rw, rh;
      if(s.orient==='h'){ rx = s.pos-SWORD_LEN/2; ry = s.lane*TILE; rw = SWORD_LEN; rh = TILE; }
      else { rx = s.lane*TILE; ry = s.pos-SWORD_LEN/2; rw = TILE; rh = SWORD_LEN; }
      if(rx<prx+prw && rx+rw>prx && ry<pry+prh && ry+rh>pry && player.invTimer<=0){
        player.hp -= SWORD_DMG;
        player.invTimer = 1.0;
        toast('Sliced!');
        if(player.hp<=0){ gameOver(); return; }
      }
      const limit = s.orient==='h' ? CVW : CVH;
      if((s.dir>0 && s.pos>limit+SWORD_LEN) || (s.dir<0 && s.pos<-SWORD_LEN)) f.swords.splice(i,1);
    }
  }

  function spawnSpiders(f, boss){
    const live = f.monsters.filter(m=>m.isSpider && m.alive).length;
    const n = Math.min(SPIDER_PER_WAVE, SPIDER_MAX-live);
    f.monsters = f.monsters.filter(m=>!(m.isSummon && !m.alive));   // drop old corpses
    if(n<=0) return;
    const bx = Math.round(boss.x/TILE), by = Math.round(boss.y/TILE);
    for(let i=0;i<n;i++){
      const gx = Math.max(2, Math.min(IW-3, bx + i*2));
      const gy = Math.max(2, Math.min(IH-3, by + 3));
      const sp = makeMonster(gx, gy, SPIDER_HP, false, 1);
      sp.isSummon = true; sp.isSpider = true;
      sp.w = 14; sp.h = 12; sp.speedMul = 1.35;
      f.monsters.push(sp);
    }
    toast('Spider Colas crawl out of the hermit!');
  }
  function updateSpiders(f, boss, dt){
    f.spiderTimer -= dt;
    if(f.spiderTimer<=0){ spawnSpiders(f, boss); f.spiderTimer = SPIDER_INTERVAL; }
  }

  // all three attacks run at the same time, each on its own timer
  function updateHermitAttacks(f, dt){
    if(hermitFightState!=='fighting') return;
    const boss = f.monsters.find(m=>m.isHermit);
    if(!boss || !boss.alive) return;
    updateFire(f, boss, dt);
    if(scene!=='hermitFight') return;          // player may have just died
    updateSwords(f, dt);
    if(scene!=='hermitFight') return;
    updateSpiders(f, boss, dt);
    if(scene!=='hermitFight') return;
    updateNuke(f, dt);
  }

  // atomic bomb: covers 90% of the floor (162 of 180 tiles); only a random 6x3 / 3x6 bunker (10%) is safe. Happens twice per fight.
  const NUKE_WARN = 5.0, NUKE_BLAST = 1.2, NUKE_DMG = 6;
  function spawnNuke(f){
    const portrait = Math.random() < 0.5;
    const w = portrait ? 3 : 6, h = portrait ? 6 : 3;                       // 18 tiles = 10% of the 18x10 floor
    const x0 = 1 + Math.floor(Math.random()*(IW-2-w+1));
    const y0 = 1 + Math.floor(Math.random()*(IH-2-h+1));
    f.nuke = { x0, y0, x1:x0+w-1, y1:y0+h-1, state:'warn', timer:NUKE_WARN, t:0 };
    toast('A NUCLEAR BOMB is falling! Run to the green zone!');
  }
  function updateNuke(f, dt){
    if(!f.nuke){
      if(f.nukeWavesRemaining<=0) return;
      f.nukeTimer -= dt;
      if(f.nukeTimer<=0) spawnNuke(f);
      return;
    }
    const n = f.nuke;
    n.t += dt; n.timer -= dt;
    if(n.state==='warn' && n.timer<=0){
      n.state = 'blast'; n.timer = NUKE_BLAST; n.t = 0;
      const ptx = Math.floor((player.x+8)/TILE), pty = Math.floor((player.y+9)/TILE);
      const safe = ptx>=n.x0 && ptx<=n.x1 && pty>=n.y0 && pty<=n.y1;
      if(!safe){
        player.hp -= NUKE_DMG;          // ignores the brief invulnerability: nothing dodges this except the safe zone
        player.invTimer = 1.0;
        toast('Nuclear blast!');
        if(player.hp<=0){ gameOver(); return; }
      } else {
        toast('You made it!');
      }
    } else if(n.state==='blast' && n.timer<=0){
      f.nuke = null;
      f.nukeWavesRemaining -= 1;
      f.nukeTimer = 9 + Math.random()*5;
    }
  }
  function drawNukeGround(f){
    const n = f.nuke;
    if(!n) return;
    const t = performance.now()/1000;
    const sx = n.x0*TILE, sy = n.y0*TILE, sw = (n.x1-n.x0+1)*TILE, sh = (n.y1-n.y0+1)*TILE;
    const ax = TILE, ay = TILE, bx = (IW-1)*TILE, by = (IH-1)*TILE;          // the playable floor
    if(n.state==='warn'){
      const hurry = 1 - n.timer/NUKE_WARN;
      ctx.fillStyle = 'rgba(255,40,40,'+(0.16+0.12*Math.sin(t*(6+hurry*14)))+')';
    } else {
      ctx.fillStyle = 'rgba(255,150,40,'+(0.6*Math.max(0, n.timer/NUKE_BLAST))+')';
    }
    ctx.fillRect(ax, ay, bx-ax, sy-ay);
    ctx.fillRect(ax, sy+sh, bx-ax, by-(sy+sh));
    ctx.fillRect(ax, sy, sx-ax, sh);
    ctx.fillRect(sx+sw, sy, bx-(sx+sw), sh);
    ctx.fillStyle = 'rgba(80,255,130,'+(0.16+0.1*Math.sin(t*8))+')';
    ctx.fillRect(sx, sy, sw, sh);
    ctx.strokeStyle = 'rgba(120,255,160,0.95)';
    ctx.lineWidth = 2;
    ctx.strokeRect(sx+1, sy+1, sw-2, sh-2);
  }
  function drawBomb(x, y){ ctx.outline(()=>drawBomb0(x, y), '#e8e2d0'); }
  function drawBomb0(x, y){
    ctx.fillStyle = '#20232b';
    ctx.beginPath(); ctx.ellipse(x, y, 7, 14, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#e8c04a'; ctx.fillRect(x-6.5, y-3, 13, 4);
    ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(x, y-1, 1.6, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#20232b';
    ctx.beginPath();
    ctx.moveTo(x-6, y+8); ctx.lineTo(x-12, y+17); ctx.lineTo(x-3, y+12);
    ctx.moveTo(x+6, y+8); ctx.lineTo(x+12, y+17); ctx.lineTo(x+3, y+12);
    ctx.moveTo(x-2, y+11); ctx.lineTo(x, y+19); ctx.lineTo(x+2, y+11);
    ctx.fill();
    ctx.fillStyle = '#c0392b'; ctx.fillRect(x-1.5, y-15, 3, 3);
  }
  function drawNukeAir(f){
    const n = f.nuke;
    if(!n) return;
    if(n.state==='warn'){
      const p = clamp01(1 - n.timer/NUKE_WARN);
      drawBomb(CVW/2, -24 + p*128);
      ctx.save();
      ctx.font = '16px "Press Start 2P", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ff6a6a';
      ctx.fillText(String(Math.max(1, Math.ceil(n.timer))), CVW/2, 14);
      ctx.restore();
    } else {
      const e = NUKE_BLAST - n.timer, k = clamp01(e/0.8), fade = Math.max(0, n.timer/NUKE_BLAST);
      const cy = 118, stemH = 44*k;
      ctx.globalAlpha = 0.25 + 0.75*fade;
      ctx.fillStyle = 'rgba(255,170,60,0.95)'; ctx.fillRect(CVW/2-5, cy-stemH, 10, stemH);
      ctx.fillStyle = 'rgba(255,120,30,0.95)'; ctx.beginPath(); ctx.ellipse(CVW/2, cy-stemH, 24*k+4, 13*k+3, 0, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = 'rgba(255,225,130,0.95)'; ctx.beginPath(); ctx.ellipse(CVW/2, cy-stemH-4, 15*k+2, 8*k+2, 0, 0, Math.PI*2); ctx.fill();
      ctx.globalAlpha = 1;
      if(e < 0.5){ ctx.fillStyle = 'rgba(255,255,255,'+(1-e/0.5)+')'; ctx.fillRect(0, 0, CVW, CVH); }
    }
  }

  function drawFire(f){
    const boss = f.monsters.find(m=>m.isHermit || m.isFusedBoss);
    const t = performance.now()/1000;
    f.fireJets.forEach(j=>{
      const gx = j.x0*TILE, gy = j.y0*TILE, gw = (j.x1-j.x0+1)*TILE, gh = (j.y1-j.y0+1)*TILE;
      if(j.stage==='warn'){
        ctx.fillStyle = 'rgba(255,120,30,'+(0.12+0.1*Math.sin(t*14))+')';
        ctx.fillRect(gx, gy, gw, gh);
        ctx.strokeStyle = 'rgba(255,150,50,0.85)';
        ctx.lineWidth = 2;
        ctx.strokeRect(gx+1, gy+1, gw-2, gh-2);
      } else {
        ctx.fillStyle = 'rgba(255,90,20,'+(0.30+0.08*Math.sin(t*18))+')';
        ctx.fillRect(gx, gy, gw, gh);
        for(let ty=j.y0; ty<=j.y1; ty++){
          for(let tx=j.x0; tx<=j.x1; tx++){
            const h = 5 + Math.abs(Math.sin(t*12 + tx*1.7 + ty*2.3))*6;
            const px = tx*TILE, py = ty*TILE;
            ctx.fillStyle = '#ff8a1e';
            ctx.fillRect(px+3, py+TILE-h, 4, h);
            ctx.fillStyle = '#ffd24a';
            ctx.fillRect(px+9, py+TILE-h*0.8, 3, h*0.8);
          }
        }
      }
      if(boss && boss.alive){
        const hp = hermitHandPos(boss, j.hand);
        ctx.strokeStyle = j.stage==='active' ? 'rgba(255,160,40,0.9)' : 'rgba(255,200,120,0.5)';
        ctx.lineWidth = j.stage==='active' ? 3 : 1.5;
        ctx.beginPath(); ctx.moveTo(hp.x, hp.y); ctx.lineTo(gx+gw/2, gy+gh/2); ctx.stroke();
      }
    });
  }
  function drawBigSword(s){ ctx.outline(()=>drawBigSword0(s)); }
  function drawBigSword0(s){
    ctx.save();
    const cxs = s.orient==='h' ? Math.round(s.pos) : s.lane*TILE+TILE/2;
    const cys = s.orient==='h' ? s.lane*TILE+TILE/2 : Math.round(s.pos);
    ctx.translate(cxs, cys);
    ctx.rotate(s.orient==='h' ? (s.dir>0 ? 0 : Math.PI) : (s.dir>0 ? Math.PI/2 : -Math.PI/2));
    const L = SWORD_LEN;
    ctx.fillStyle = '#5b3a1e'; ctx.fillRect(-L/2, -2, 10, 4);               // handle
    ctx.fillStyle = '#e8c04a'; ctx.fillRect(-L/2+10, -8, 4, 16);            // guard (one full tile wide)
    ctx.fillStyle = '#dfe6f0'; ctx.fillRect(-L/2+14, -6, L-14-6, 12);       // blade
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-L/2+14, -6, L-14-6, 3);
    ctx.fillStyle = '#dfe6f0';
    ctx.beginPath(); ctx.moveTo(L/2-6,-6); ctx.lineTo(L/2,0); ctx.lineTo(L/2-6,6); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function drawSwords(f, layer){
    f.swords.forEach(s=>{
      if(s.state==='warn'){
        if(layer!=='ground') return;
        ctx.fillStyle = 'rgba(255,60,60,'+(0.16+0.12*Math.sin(s.timer*25))+')';
        if(s.orient==='h') ctx.fillRect(0, s.lane*TILE, CVW, TILE);
        else ctx.fillRect(s.lane*TILE, 0, TILE, CVH);
      } else if(layer==='air'){
        drawBigSword(s);
      }
    });
  }
  function drawSpiderCola(m){
    const hurt = m.hurtTimer>0;
    const px = m.x, py = m.y, cx2 = px+m.w/2;
    ctx.strokeStyle = hurt ? '#ffffff' : '#141414';
    ctx.lineWidth = 1;
    [-1,-0.6,-0.2,0.2,0.6,1].forEach(a=>{
      const wig = Math.sin(m.phase*3 + a*4)*1.5;
      ctx.beginPath();
      ctx.moveTo(cx2, py+m.h-4);
      ctx.lineTo(cx2 + a*7, py+m.h-6);
      ctx.lineTo(cx2 + a*10, py+m.h-1+wig);
      ctx.stroke();
    });
    ctx.fillStyle = hurt ? '#ffffff' : '#c9822e'; ctx.fillRect(px+2, py, m.w-4, m.h-4);
    ctx.fillStyle = hurt ? '#f0f0f0' : '#9a3a2a'; ctx.fillRect(px+2, py+3, m.w-4, 2);
    ctx.fillStyle = '#c7c7cf'; ctx.fillRect(px+2, py-2, m.w-4, 2);
    ctx.fillStyle = '#ff5a3c'; ctx.fillRect(px+4, py+1, 1, 1); ctx.fillRect(px+m.w-5, py+1, 1, 1);
    for(let i=0;i<m.maxHp;i++){
      ctx.fillStyle = i<m.hp ? '#c0392b' : '#3a2020';
      ctx.fillRect(px+i*4, py-7, 3, 3);
    }
  }
  function drawHermit(m){
    const hurt = m.hurtTimer>0;
    const lift = 8 + Math.sin(m.phase*0.8)*3;
    const cx2 = m.x + m.w/2, top = m.y - lift;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.ellipse(cx2, m.y+m.h+1, 9, 3.5, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = 'rgba(80,170,255,0.14)';
    ctx.beginPath(); ctx.ellipse(cx2, top+11, 19, 17, 0, 0, Math.PI*2); ctx.fill();
    ctx.lineCap = 'round';
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = hurt ? '#ffffff' : '#3a9bff';
    const hl = hermitHandPos(m,'L'), hr = hermitHandPos(m,'R');
    ctx.beginPath();
    ctx.moveTo(cx2, top+9);  ctx.lineTo(cx2, top+17);                 // torso
    ctx.moveTo(cx2, top+11); ctx.lineTo(hl.x, hl.y);                  // arms (raised)
    ctx.moveTo(cx2, top+11); ctx.lineTo(hr.x, hr.y);
    ctx.moveTo(cx2, top+17); ctx.lineTo(cx2-5, top+23);               // legs
    ctx.moveTo(cx2, top+17); ctx.lineTo(cx2+5, top+23);
    ctx.stroke();
    [hl, hr].forEach(h=>{
      if(m.handsGlow){
        ctx.fillStyle = 'rgba(255,140,30,0.45)';
        ctx.beginPath(); ctx.arc(h.x, h.y, 6, 0, Math.PI*2); ctx.fill();
      }
      ctx.fillStyle = m.handsGlow ? '#ff9a2e' : (hurt ? '#ffffff' : '#bfe0ff');
      ctx.beginPath(); ctx.arc(h.x, h.y, 3, 0, Math.PI*2); ctx.fill();
    });
    ctx.fillStyle = hurt ? '#ffffff' : '#3a9bff';
    ctx.strokeStyle = hurt ? '#dddddd' : '#1f6fc9';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx2, top+4, 5.5, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0d2d55';
    ctx.fillRect(cx2-3, top+2, 1.6, 2);
    ctx.fillRect(cx2+1.4, top+2, 1.6, 2);
    ctx.strokeStyle = '#0d2d55';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(cx2, top+4.6, 3, 0.15*Math.PI, 0.85*Math.PI); ctx.stroke();
    ctx.restore();
    const barW = 36;
    ctx.fillStyle = '#10202e'; ctx.fillRect(cx2-barW/2, top-8, barW, 4);
    ctx.fillStyle = '#3a9bff'; ctx.fillRect(cx2-barW/2, top-8, barW*Math.max(0,m.hp/m.maxHp), 4);
  }

  /* ================= FINAL BOSS: THE VOID CREATURE ================= */
  const VOID_HP = 20;   // every hit counts as exactly 1, so it always takes 20 hits
  const SPIKE_W = 5, SPIKE_H = 9, SPIKE_WARN = 0.9, SPIKE_ACTIVE = 0.8, SPIKE_DMG = 2, SPIKE_INTERVAL = 3.5;   // 5x9 = 45 tiles = 1/4 of the 18x10 floor
  const PILLAR_COUNT = 4, PILLAR_WARN = 1.0, PILLAR_FALL = 0.2, PILLAR_IMPACT = 0.35, PILLAR_DMG = 2, PILLAR_INTERVAL = 2.8;
  const TP_VANISH = 0.25, TP_WINDUP = 0.55, TP_SWING = 0.2, TP_RECOVER = 0.95, CLAW_RANGE = 28, CLAW_DMG = 2;

  function genVoidArena(){
    const grid = makeGrid(IW, IH, T.FLOOR);
    for(let x=0;x<IW;x++){ grid[0][x]=T.IWALL; grid[IH-1][x]=T.IWALL; }
    for(let y=0;y<IH;y++){ grid[y][0]=T.IWALL; grid[y][IW-1]=T.IWALL; }
    const boss = makeMonster(Math.floor(IW/2)-1, 2, VOID_HP, true, CLAW_DMG);
    boss.isVoidBoss = true;
    boss.oneHit = true;
    boss.vanished = false;
    boss.w = 22; boss.h = 26;
    boss.tpState = 'wait'; boss.tpTimer = 1.0; boss.faceLeft = false;
    return {
      grid, monsters:[boss], chestPos:{x:10,y:7}, chestSpawned:false,
      isBoss:true, isVoidArena:true, respawnTag:'voidArena',
      phase:1, sequenceStarted:false, holeX:undefined, holeY:undefined,
      spikeZones:[], spikeTimer:1.5,
      pillars:[], pillarTimer:2.0,
      meteors:[], meteorWavesRemaining:0, meteorTimer:999,
      fireJets:[], fireTimer:999, fireTickTimer:0,
      swords:[], swordTimer:999,
      summonWavesRemaining:0, summonTimer:999,
      nuke:null, nukeWavesRemaining:0, nukeTimer:999
    };
  }
  function startVoidFight(){
    voidFloor = genVoidArena();
    voidFightState = 'fighting';
    scene = 'voidFight';
    player.x = Math.floor(IW/2)*TILE;
    player.y = (IH-2)*TILE;
    if(voidPhase2Reached){
      voidFloor.holeX = CVW/2; voidFloor.holeY = 66;
      becomeFused(voidFloor, voidFloor.monsters[0]);
      toast('Three souls, one body...');
    } else {
      toast('You step into the black rift...');
    }
    updateActionIcon();
  }
  // the monster takes in the stick figure and the merchant: one boss with 40 health
  function becomeFused(f, boss){
    say('boss', 'WE WILL KILL YOU because you stole our lives.');
    boss.isVoidBoss = false;
    boss.isFusedBoss = true;
    boss.oneHit = true;
    boss.hp = 40; boss.maxHp = 40; boss.alive = true;
    boss.vanished = false; boss.hideBar = false; boss.hurtTimer = 0;
    boss.w = 24; boss.h = 28;
    boss.x = Math.max(TILE, Math.min(CVW-TILE-boss.w, f.holeX - boss.w/2));
    boss.y = Math.max(TILE, Math.min(CVH-TILE-boss.h, f.holeY - boss.h/2 - 14));
    boss.tpState = 'wait'; boss.tpTimer = 1.5; boss.faceLeft = false;
    f.monsters = [boss];
    f.phase = 2;
    f.sequenceStarted = false;
    f.spikeZones = []; f.pillars = []; f.fireJets = []; f.swords = []; f.meteors = [];
    // all three bosses attack at the same time, each on its own timer (monster: spikes + black holes + claw,
    // merchant: meteors + slimes, stick figure: fire + giant swords)
    f.spikeTimer = 2.0; f.pillarTimer = 3.0;
    f.meteorTimer = 2.5; f.meteorWavesRemaining = 9999;
    f.summonTimer = 4.0; f.summonWavesRemaining = 9999;
    f.fireTimer = 1.5; f.swordTimer = 4.5;
    f.nuke = null; f.nukeWavesRemaining = 2; f.nukeTimer = 10 + Math.random()*5;   // atomic bomb: 90% of the floor, twice, random times
    voidPhase2Reached = true;
    player.invTimer = 1.5;
  }
  function voidPuff(boss){
    const x = boss.x+boss.w/2, y = boss.y+boss.h/2;
    for(let i=0;i<3;i++){
      spawnChopParticles(x, y, '#2a2030');
      spawnChopParticles(x, y, '#9a4a8a');
    }
  }

  // vertical spikes: 2 bands in a row, each covering 1/4 of the map
  function randomSpikeRect(avoid){
    let r = null;
    for(let tries=0; tries<30; tries++){
      const x0 = 1 + Math.floor(Math.random()*(IW-2-SPIKE_W+1));
      const y0 = 1 + Math.floor(Math.random()*(IH-2-SPIKE_H+1));
      r = { x0, y0, x1:x0+SPIKE_W-1, y1:y0+SPIKE_H-1 };
      if(!avoid || r.x1<avoid.x0 || r.x0>avoid.x1) break;
    }
    return r;
  }
  function spawnSpikeVolley(f){
    const a = randomSpikeRect(null), b = randomSpikeRect(a);
    f.spikeZones = [
      { x0:a.x0, y0:a.y0, x1:a.x1, y1:a.y1, state:'warn',    timer:SPIKE_WARN },
      { x0:b.x0, y0:b.y0, x1:b.x1, y1:b.y1, state:'pending', timer:SPIKE_WARN }   // starts the moment the first erupts
    ];
    toast('Spikes tear up from the floor!');
  }
  function updateSpikes(f, dt){
    if(f.spikeZones.length===0){
      f.spikeTimer -= dt;
      if(f.spikeTimer<=0) spawnSpikeVolley(f);
      return;
    }
    const ptx = Math.floor((player.x+8)/TILE), pty = Math.floor((player.y+9)/TILE);
    f.spikeZones.forEach(z=>{
      z.timer -= dt;
      if(z.state==='pending' && z.timer<=0){ z.state = 'warn'; z.timer = SPIKE_WARN; }
      else if(z.state==='warn' && z.timer<=0){ z.state = 'active'; z.timer = SPIKE_ACTIVE; }
      else if(z.state==='active'){
        if(ptx>=z.x0 && ptx<=z.x1 && pty>=z.y0 && pty<=z.y1 && player.invTimer<=0){
          player.hp -= SPIKE_DMG;
          player.invTimer = 1.0;
          toast('Impaled!');
          if(player.hp<=0){ gameOver(); return; }
        }
        if(z.timer<=0) z.state = 'done';
      }
    });
    if(scene==='gameover') return;
    if(f.spikeZones.every(z=>z.state==='done')){ f.spikeZones = []; f.spikeTimer = SPIKE_INTERVAL; }
  }

  // black pillars falling from the sky
  function spawnPillarWave(f){
    const used = new Set();
    while(f.pillars.length<PILLAR_COUNT){
      const tx = 1 + Math.floor(Math.random()*(IW-2)), ty = 1 + Math.floor(Math.random()*(IH-2));
      const k = tx+','+ty;
      if(used.has(k)) continue;
      used.add(k);
      f.pillars.push({ tx, ty, state:'warn', timer:PILLAR_WARN });
    }
    toast('Black pillars fall from the sky!');
  }
  function updatePillars(f, dt){
    if(f.pillars.length===0){
      f.pillarTimer -= dt;
      if(f.pillarTimer<=0) spawnPillarWave(f);
      return;
    }
    f.pillars.forEach(p=>{
      p.timer -= dt;
      if(p.state==='warn' && p.timer<=0){ p.state = 'fall'; p.timer = PILLAR_FALL; }
      else if(p.state==='fall' && p.timer<=0){
        p.state = 'impact'; p.timer = PILLAR_IMPACT;
        const pcx = player.x+8, pcy = player.y+9;
        if(pcx>=p.tx*TILE-2 && pcx<=(p.tx+1)*TILE+2 && pcy>=p.ty*TILE-2 && pcy<=(p.ty+1)*TILE+2 && player.invTimer<=0){
          player.hp -= PILLAR_DMG;
          player.invTimer = 1.0;
          toast('Crushed!');
          if(player.hp<=0){ gameOver(); return; }
        }
        spawnChopParticles(p.tx*TILE+8, p.ty*TILE+8, '#2a2030');
        spawnChopParticles(p.tx*TILE+8, p.ty*TILE+8, '#9a4a8a');
      }
      else if(p.state==='impact' && p.timer<=0){ p.state = 'done'; }
    });
    if(scene==='gameover') return;
    if(f.pillars.every(p=>p.state==='done')){ f.pillars = []; f.pillarTimer = PILLAR_INTERVAL; }
  }

  // teleports next to you, over and over, and swings its spiked hand
  function updateVoidBoss(f, boss, dt){
    boss.tpTimer -= dt;
    const pcx = player.x+8, pcy = player.y+9;
    if(boss.tpState==='wait' && boss.tpTimer<=0){
      boss.tpState = 'vanish'; boss.tpTimer = TP_VANISH; boss.vanished = true; voidPuff(boss);
    } else if(boss.tpState==='vanish' && boss.tpTimer<=0){
      const ang = Math.random()*Math.PI*2;
      let bx = pcx + Math.cos(ang)*22 - boss.w/2, by = pcy + Math.sin(ang)*22 - boss.h/2;
      boss.x = Math.max(TILE, Math.min(CVW-TILE-boss.w, bx));
      boss.y = Math.max(TILE, Math.min(CVH-TILE-boss.h, by));
      boss.vanished = false;
      boss.faceLeft = pcx < boss.x+boss.w/2;
      boss.tpState = 'windup'; boss.tpTimer = TP_WINDUP;
      voidPuff(boss);
    } else if(boss.tpState==='windup'){
      boss.faceLeft = pcx < boss.x+boss.w/2;
      if(boss.tpTimer<=0){
        boss.tpState = 'swing'; boss.tpTimer = TP_SWING;
        const d = Math.hypot((boss.x+boss.w/2)-pcx, (boss.y+boss.h/2)-pcy);
        if(d < CLAW_RANGE && player.invTimer<=0){
          player.hp -= Math.max(1, CLAW_DMG - (armor.equipped?1:0));
          player.invTimer = 1.0;
          toast('Slashed by the claw!');
          if(player.hp<=0){ gameOver(); return; }
        }
      }
    } else if(boss.tpState==='swing' && boss.tpTimer<=0){
      boss.tpState = 'recover'; boss.tpTimer = TP_RECOVER;
    } else if(boss.tpState==='recover' && boss.tpTimer<=0){
      boss.tpState = 'vanish'; boss.tpTimer = TP_VANISH; boss.vanished = true; voidPuff(boss);
    }
  }

  function updateVoidAttacks(f, dt){
    if(voidFightState!=='fighting') return;
    const boss = f.monsters.find(m=>m.isVoidBoss || m.isFusedBoss);
    if(!boss || !boss.alive) return;
    updateVoidBoss(f, boss, dt);
    if(scene==='gameover') return;
    updateSpikes(f, dt);
    if(scene==='gameover') return;
    updatePillars(f, dt);
    if(scene==='gameover' || f.phase!==2) return;
    updateMeteors(f, dt);
    updateSummons(f, dt);
    updateFire(f, boss, dt);
    if(scene==='gameover') return;
    updateSwords(f, dt);
    if(scene==='gameover') return;
    updateNuke(f, dt);
  }

  function drawSpikes(f){
    const t = performance.now()/1000;
    f.spikeZones.forEach(z=>{
      if(z.state==='pending' || z.state==='done') return;
      const gx = z.x0*TILE, gy = z.y0*TILE, gw = (z.x1-z.x0+1)*TILE, gh = (z.y1-z.y0+1)*TILE;
      if(z.state==='warn'){
        ctx.fillStyle = 'rgba(150,30,70,'+(0.14+0.1*Math.sin(t*14))+')';
        ctx.fillRect(gx, gy, gw, gh);
        ctx.strokeStyle = 'rgba(220,70,120,0.85)';
        ctx.lineWidth = 2;
        ctx.strokeRect(gx+1, gy+1, gw-2, gh-2);
        ctx.fillStyle = 'rgba(220,70,120,0.55)';
        for(let ty=z.y0; ty<=z.y1; ty++) for(let tx=z.x0; tx<=z.x1; tx++) ctx.fillRect(tx*TILE+7, ty*TILE+10, 2, 4);
      } else {
        const grow = Math.min(1, (SPIKE_ACTIVE - z.timer)/0.12);
        const h = 15*grow;
        for(let ty=z.y0; ty<=z.y1; ty++){
          for(let tx=z.x0; tx<=z.x1; tx++){
            const px = tx*TILE, py = ty*TILE;
            ctx.fillStyle = '#14101c';
            ctx.beginPath();
            ctx.moveTo(px+1, py+16); ctx.lineTo(px+4.5, py+16-h); ctx.lineTo(px+8, py+16);
            ctx.moveTo(px+8, py+16); ctx.lineTo(px+11.5, py+16-h*0.85); ctx.lineTo(px+15, py+16);
            ctx.fill();
            ctx.fillStyle = '#b0446a';
            ctx.fillRect(px+4, py+16-h, 1.5, 2);
            ctx.fillRect(px+11, py+16-h*0.85, 1.5, 2);
          }
        }
      }
    });
  }
  function drawPillars(f, layer){
    f.pillars.forEach(p=>{
      const px = p.tx*TILE, py = p.ty*TILE;
      if(p.state==='warn'){
        if(layer!=='ground') return;
        const k = 1 - p.timer/PILLAR_WARN;
        ctx.fillStyle = 'rgba(10,0,20,'+(0.25+0.4*k)+')';
        ctx.beginPath(); ctx.arc(px+8, py+8, 5+5*k, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = 'rgba(190,90,255,'+(0.45+0.4*Math.sin(p.timer*30))+')';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(px+8, py+8, 10, 0, Math.PI*2); ctx.stroke();
      } else if(p.state==='fall' && layer==='air'){
        const q = 1 - p.timer/PILLAR_FALL;
        const cy = -12 + (py+8+12)*q;
        ctx.fillStyle = 'rgba(6,6,8,0.85)';
        ctx.fillRect(px+6, cy-44, 4, 44);
        drawHole(px+8, cy, 7, q*3, 1);
      } else if(p.state==='impact' && layer==='air'){
        const a = p.timer/PILLAR_IMPACT;
        ctx.fillStyle = 'rgba(200,120,255,'+(0.4*a)+')';
        ctx.beginPath(); ctx.arc(px+8, py+8, TILE*(1.2-0.3*a), 0, Math.PI*2); ctx.fill();
        drawHole(px+8, py+8, 11 + 3*(1-a), 0.4, 0.5+0.5*a);
      }
    });
  }
  // the creature from the drawing: black blocky body with red dots, a huge spiked claw for a right hand
  function drawVoidBoss(m, force){
    if((!m.alive && !force) || m.vanished) return;
    const hurt = m.hurtTimer>0;
    const cx2 = m.x+m.w/2, top = m.y - 8;
    const black = hurt ? '#ffffff' : '#0b0b10';
    const edge = hurt ? '#cccccc' : '#3b3b55';
    const dot = hurt ? '#bbbbbb' : '#8a3a56';
    ctx.fillStyle = m.isFusedBoss ? ['rgba(140,60,200,0.2)','rgba(255,150,50,0.2)','rgba(80,170,255,0.2)'][Math.floor(performance.now()/600)%3] : 'rgba(140,60,200,0.16)';
    ctx.beginPath(); ctx.ellipse(cx2, top+20, 24, 24, 0, 0, Math.PI*2); ctx.fill();
    if(m.tpState==='windup'){
      const k = 1 - m.tpTimer/TP_WINDUP;
      ctx.fillStyle = 'rgba(255,70,130,'+(0.08+0.12*k)+')';
      ctx.beginPath(); ctx.arc(cx2, m.y+m.h/2, CLAW_RANGE, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,90,150,'+(0.4+0.4*k)+')';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx2, m.y+m.h/2, CLAW_RANGE, 0, Math.PI*2); ctx.stroke();
    }
    ctx.save();
    ctx.translate(cx2, 0);
    if(m.faceLeft) ctx.scale(-1, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(0, m.y+m.h+1, 12, 4, 0, 0, Math.PI*2); ctx.fill();
    const ext = m.tpState==='swing' ? 7 : (m.tpState==='windup' ? -3 : 0);
    ctx.fillStyle = black; ctx.strokeStyle = edge; ctx.lineWidth = 1;
    const box = (x,y,w,h)=>{ ctx.fillRect(x,y,w,h); ctx.strokeRect(x+0.5,y+0.5,w-1,h-1); };
    box(-8, top+26, 7, 12);              // legs
    box(1, top+26, 7, 12);
    box(-8, top+11, 16, 16);             // torso
    box(-4.5, top, 9, 11);               // tall blank head
    box(-14, top+12, 6, 14);             // left arm
    box(8, top+12, 5, 6);                // right arm
    box(12+ext, top+8, 8, 14);           // palm of the claw
    [[19,8,13,29,2],[19,11,16,32,9],[19,15,20,32,17],[19,18,22,28,25]].forEach(f2=>{   // spiked fingers
      ctx.beginPath();
      ctx.moveTo(f2[0]+ext, top+f2[1]); ctx.lineTo(f2[0]+ext, top+f2[2]); ctx.lineTo(f2[3]+ext, top+f2[4]);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    });
    ctx.fillStyle = dot;
    [[-5,14],[0,17],[4,15],[-3,22],[3,23],[-12,16],[-10,21],[-5,31],[4,33],[-3,35],[15,12],[17,17],[14,19],[24,10],[26,14]].forEach(d=>{
      ctx.fillRect(d[0]+((d[0]>=12)?ext:0), top+d[1], 1.6, 1.6);
    });
    if(m.isFusedBoss){
      // the merchant: a spider cola stuck in the chest, spider legs
      ctx.fillStyle = hurt ? '#ffffff' : '#c9822e'; ctx.fillRect(-5, top+14, 10, 11);
      ctx.fillStyle = hurt ? '#e6e6ea' : '#9a3a2a'; ctx.fillRect(-5, top+18, 10, 3);
      ctx.fillStyle = '#c7c7cf'; ctx.fillRect(-5, top+12, 10, 2);
      ctx.strokeStyle = '#141414'; ctx.lineWidth = 1;
      [[-8,20,-15,28,-17,37],[-8,24,-13,32,-14,38],[8,24,14,31,16,38]].forEach(l=>{
        ctx.beginPath(); ctx.moveTo(l[0], top+l[1]); ctx.lineTo(l[2], top+l[3]); ctx.lineTo(l[4], top+l[5]); ctx.stroke();
      });
      // the stick figure: blue arm and a green smiling face, under the merchant's straw hat
      ctx.fillStyle = hurt ? '#ffffff' : '#3a9bff'; ctx.fillRect(-14, top+12, 6, 14);
      ctx.strokeStyle = '#1f6fc9'; ctx.strokeRect(-13.5, top+12.5, 5, 13);
      ctx.fillStyle = hurt ? '#ffffff' : '#3a9bff';
      ctx.strokeStyle = '#1f6fc9';
      ctx.beginPath(); ctx.arc(0, top+5, 6.5, 0, Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0d2d55';
      ctx.fillRect(-3.5, top+3, 1.8, 2.4); ctx.fillRect(1.7, top+3, 1.8, 2.4);
      ctx.strokeStyle = '#0d2d55'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(0, top+6, 3.4, 0.15*Math.PI, 0.85*Math.PI); ctx.stroke();
      ctx.fillStyle = hurt ? '#ffffff' : '#e8c04a'; ctx.fillRect(-10, top-1, 20, 2.5);
      ctx.fillStyle = hurt ? '#f0f0f0' : '#d99a3a'; ctx.fillRect(-5.5, top-6, 11, 5.5);
    }
    ctx.restore();
    if(m.tpState==='swing'){
      const dir = m.faceLeft ? Math.PI : 0;
      ctx.strokeStyle = 'rgba(255,215,255,0.95)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx2, m.y+m.h/2, CLAW_RANGE-3, dir-0.9, dir+0.9); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,90,150,0.8)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx2, m.y+m.h/2, CLAW_RANGE-7, dir-0.8, dir+0.8); ctx.stroke();
    }
    if(m.hideBar) return;
    const barW = 40, bx = cx2-barW/2, by = top-6;
    ctx.fillStyle = '#1a0f20'; ctx.fillRect(bx, by, barW, 4);
    ctx.fillStyle = m.isFusedBoss ? '#e07a5b' : '#b05be0'; ctx.fillRect(bx, by, barW*Math.max(0,m.hp/m.maxHp), 4);
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    const step = m.maxHp>20 ? 5 : 1;
    for(let i=step;i<m.maxHp;i+=step) ctx.fillRect(bx+barW*i/m.maxHp-0.25, by, 0.5, 4);
  }

  /* ================= THE HOLE + CUTSCENES ================= */
  const HOLE_RADII = [1.0,0.58,0.92,0.66,1.08,0.55,0.88,0.7,1.04,0.6,0.96,0.64,0.9,0.72];
  const ease = q=>q*q*(3-2*q), clamp01 = q=>Math.max(0,Math.min(1,q));
  const popScale = x=>{ const k=Math.min(1,x/0.25); return k*(1+0.25*Math.sin(k*Math.PI)); };
  const PHASE1_END_LEN = 12.8, FINAL_TBC_AT = 5.2;

  // the hole from the drawing: a jagged black blob with pencil scribbles
  function drawHole(hx, hy, R, rot, alpha){
    const n = HOLE_RADII.length;
    ctx.save();
    ctx.globalAlpha = alpha===undefined ? 1 : alpha;
    ctx.beginPath();
    for(let i=0;i<n;i++){
      const a = rot + i*(Math.PI*2/n), r = R*HOLE_RADII[i];
      const x = hx+Math.cos(a)*r, y = hy+Math.sin(a)*r;
      if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    }
    ctx.closePath();
    ctx.fillStyle = '#060608'; ctx.fill();
    ctx.strokeStyle = '#4a4a52'; ctx.lineWidth = Math.max(1, R*0.06); ctx.stroke();
    ctx.strokeStyle = 'rgba(90,90,100,0.55)'; ctx.lineWidth = 1;
    const lines = Math.max(3, Math.round(R/4));
    for(let i=0;i<lines;i++){
      const a = rot + i*2.4;
      ctx.beginPath();
      ctx.moveTo(hx+Math.cos(a)*R*0.15, hy+Math.sin(a)*R*0.15);
      ctx.lineTo(hx+Math.cos(a+0.5)*R*0.62, hy+Math.sin(a+0.5)*R*0.62);
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawVoidArenaBG(f, t){
    for(let ty=0; ty<IH; ty++){
      for(let tx=0; tx<IW; tx++){
        drawTile(f.grid[ty][tx], tx*TILE, ty*TILE, tx, ty, t);
      }
    }
    ctx.fillStyle = 'rgba(18,0,32,0.58)';
    ctx.fillRect(0, 0, CVW, CVH);
    for(let i=0;i<22;i++){
      const mx = (i*53 + t*6*(1+i%3)) % CVW, my = (i*31 + Math.sin(t+i)*6 + 40) % CVH;
      ctx.fillStyle = i%2 ? 'rgba(190,120,255,0.5)' : 'rgba(255,255,255,0.25)';
      ctx.fillRect(mx, my, 1, 1);
    }
  }
  function drawTrophy(cx2, cy2, k){
    if(k<=0) return;
    ctx.save();
    ctx.translate(cx2, cy2); ctx.scale(k, k);
    ctx.fillStyle = '#e8c04a';
    ctx.fillRect(-6, -9, 12, 3); ctx.fillRect(-5, -6, 10, 5); ctx.fillRect(-3, -1, 6, 2);
    ctx.fillRect(-9, -7, 3, 5); ctx.fillRect(6, -7, 3, 5);
    ctx.fillStyle = '#060608'; ctx.fillRect(-8, -6, 1, 3); ctx.fillRect(7, -6, 1, 3);
    ctx.fillStyle = '#b8902a'; ctx.fillRect(-1.5, 1, 3, 4); ctx.fillRect(-5, 5, 10, 3);
    ctx.fillStyle = '#fff3b0'; ctx.fillRect(-4, -8, 2, 6);
    ctx.restore();
  }
  function scramble(str, p){
    str = PIXLANG.t(str);
    const G = '#@%&$?!/<>';
    let out = '';
    for(let i=0;i<str.length;i++) out += (str[i]!==' ' && Math.random()<p) ? G[Math.floor(Math.random()*G.length)] : str[i];
    return out;
  }
  function drawGlitchText(str, x, y, size, intensity, color){
    ctx.save();
    ctx.font = size+'px "Press Start 2P", monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const jit = intensity*4;
    ctx.fillStyle = 'rgba(255,0,60,0.8)';  ctx.fillText(str, x-2-jit*Math.random(), y);
    ctx.fillStyle = 'rgba(0,255,255,0.8)'; ctx.fillText(str, x+2+jit*Math.random(), y);
    ctx.fillStyle = color; ctx.fillText(str, x+(Math.random()-0.5)*jit, y+(Math.random()-0.5)*jit);
    const bands = Math.floor(intensity*5);
    for(let i=0;i<bands;i++){
      const by = y - size + Math.random()*size*2, bh = 2+Math.random()*4, off = (Math.random()-0.5)*40*intensity;
      ctx.save(); ctx.beginPath(); ctx.rect(0, by, CVW, bh); ctx.clip();
      ctx.fillStyle = color; ctx.fillText(str, x+off, y);
      ctx.restore();
      ctx.fillStyle = Math.random()<0.5 ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.9)';
      ctx.fillRect(Math.random()*CVW, by, Math.random()*60*intensity, 1);
    }
    ctx.restore();
  }
  function drawSoul(x, y, kind, t){
    const pulse = 1 + 0.15*Math.sin(t*10);
    ctx.fillStyle = kind==='hermit' ? 'rgba(90,170,255,0.35)' : 'rgba(255,170,60,0.35)';
    ctx.beginPath(); ctx.arc(x, y, 9*pulse, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = kind==='hermit' ? '#9fe7ff' : '#ffd27a';
    ctx.beginPath(); ctx.arc(x, y, 4.2, 0, Math.PI*2); ctx.fill();
    if(kind==='hermit'){
      ctx.fillStyle = '#0d2d55';
      ctx.fillRect(x-2, y-1.5, 1, 1.5); ctx.fillRect(x+1, y-1.5, 1, 1.5);
      ctx.fillRect(x-1.5, y+1, 3, 0.8);
    } else {
      ctx.fillStyle = '#e8c04a'; ctx.fillRect(x-6, y-4.5, 12, 1.5);
      ctx.fillStyle = '#d99a3a'; ctx.fillRect(x-3, y-7.5, 6, 3);
    }
  }
  function drawClawHand(x, y, sc){
    ctx.save();
    ctx.translate(x, y); ctx.scale(sc, sc); ctx.rotate(-Math.PI/2);
    ctx.fillStyle = '#0b0b10'; ctx.strokeStyle = '#3b3b55'; ctx.lineWidth = 1;
    ctx.fillRect(0, -7, 8, 14); ctx.strokeRect(0.5, -6.5, 7, 13);
    [[8,-7,-12,-16],[8,-2,-4,-19],[8,3,4,-19],[8,7,12,-15]].forEach(fg=>{
      ctx.beginPath(); ctx.moveTo(fg[0], fg[1]); ctx.lineTo(fg[0], fg[1]+5); ctx.lineTo(fg[0]+13, fg[2]*0.5);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    });
    ctx.fillStyle = '#8a3a56'; ctx.fillRect(2, -3, 1.6, 1.6); ctx.fillRect(4, 2, 1.6, 1.6);
    ctx.restore();
  }
  function drawPlayerAt(x, y, sc, rot){
    ctx.save();
    ctx.translate(x+8, y+8); ctx.rotate(rot); ctx.scale(sc, sc);
    drawPlayer(-8, -8);
    ctx.restore();
  }

  function startCutscene(id, data){
    cutscene = { id, t:0, data: data||{} };
    document.getElementById('stage').classList.add('cinematic');
  }
  function endCutscene(){
    cutscene = null;
    document.getElementById('stage').classList.remove('cinematic');
  }
  // 20th hit: the monster does not die - it drops into a hole
  function startPhase1Cutscene(f, boss){
    f.spikeZones = []; f.pillars = [];
    boss.vanished = false; boss.hurtTimer = 0;
    f.holeX = Math.max(36, Math.min(CVW-36, boss.x+boss.w/2));
    f.holeY = Math.max(56, Math.min(CVH-40, boss.y+boss.h/2+4));
    startCutscene('phase1End', { boss });
    say('unknown', 'NOOO...');
  }
  // 40th hit: you cut it in half and the hole swallows everything
  function startFinalCutscene(f, boss){
    f.spikeZones = []; f.pillars = []; f.fireJets = []; f.swords = []; f.meteors = []; f.nuke = null;
    f.monsters = [boss];
    boss.vanished = false; boss.hideBar = true; boss.tpState = 'recover'; boss.airborne = false; boss.hurtTimer = 0;
    voidFightState = 'ended';
    const debris = [];
    for(let i=0;i<28;i++) debris.push({ a:Math.random()*Math.PI*2, r0:26+Math.random()*70, delay:Math.random()*1.2, c: i%2 ? '#4a4a55' : '#26262e' });
    startCutscene('finalEnd', { boss, bx:boss.x+boss.w/2, by:boss.y+boss.h/2, px:player.x, py:player.y, debris });
  }
  function updateCutscene(dt){
    cutscene.t += dt;
    if(cutscene.id==='finalEnd' && cutscene.t>=FINAL_TBC_AT+1.5) document.getElementById('endBtn').classList.remove('hidden');
    if(cutscene.id==='phase1End' && cutscene.t>=PHASE1_END_LEN){
      const boss = cutscene.data.boss;
      endCutscene();
      becomeFused(voidFloor, boss);
    }
  }

  function renderCutsceneA(c, t, f, now){
    const boss = c.data.boss, hx = f.holeX, hy = f.holeY;
    boss.hideBar = true; boss.tpState = 'recover'; boss.vanished = false;
    if(t < 2.0){                                       // the monster falls into a hole in the ground
      ctx.save();
      if(t>0.2 && t<1.6) ctx.translate((Math.random()-0.5)*2, (Math.random()-0.5)*2);
      drawVoidArenaBG(f, now);
      drawHole(hx, hy, 4 + 16*Math.min(1, t/0.7), 0, 1);
      const sink = t<0.5 ? 0 : Math.min(1, (t-0.5)/1.1);
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, CVW, hy+4); ctx.clip();
      boss.x = hx - boss.w/2; boss.y = hy - boss.h/2 - 6 + sink*44;
      drawVoidBoss(boss, true);
      ctx.restore();
      ctx.restore();
      if(t>1.6){ ctx.fillStyle = 'rgba(0,0,0,'+Math.min(1,(t-1.6)/0.4)+')'; ctx.fillRect(0, 0, CVW, CVH); }
    } else if(t < 4.4){                                // black screen: YOU WIN + 2 trophies
      const u = t-2.0;
      ctx.save();
      ctx.font = '16px "Press Start 2P", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f4ecd8'; ctx.fillText('YOU WIN', CVW/2, 92);
      ctx.restore();
      if(u>0.4) drawTrophy(68, 92, 1.5*popScale(u-0.4));
      if(u>0.8) drawTrophy(252, 92, 1.5*popScale(u-0.8));
    } else if(t < 7.0){                                // it glitches into "DO YOU THINK YOU WIN?"
      const u = t-4.4;
      if(u < 0.8){
        drawGlitchText(scramble('YOU WIN', u*0.8), CVW/2, 92, 16, 0.3+u*1.0, '#f4ecd8');
        if(Math.sin(u*45) > -0.2){ drawTrophy(68, 92, 1.5); drawTrophy(252, 92, 1.5); }
      } else {
        const w = u-0.8, p = Math.max(0, 0.5-w*0.45), it = Math.max(0.25, 0.8-w*0.25);
        drawGlitchText(scramble('DO YOU THINK', p), CVW/2, 80, 12, it, '#ff5a6a');
        drawGlitchText(scramble('YOU WIN?', p), CVW/2, 100, 12, it, '#ff5a6a');
      }
    } else if(t < 10.0){                               // cutscene: the monster climbs out of the hole
      const u = t-7.0;
      drawVoidArenaBG(f, now);
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 0, CVW, CVH);
      drawHole(hx, hy, 22, 0, 1);
      if(u>0.3) drawClawHand(hx+14, hy-3 - 8*(1-Math.min(1,(u-0.3)/0.5)), 1.1);
      if(u>1.0){
        const k = Math.min(1, (u-1.0)/1.7);
        ctx.save();
        ctx.beginPath(); ctx.rect(0, 0, CVW, hy+6); ctx.clip();
        boss.x = hx - boss.w/2; boss.y = hy - boss.h/2 - 14 + (1-ease(k))*44;
        drawVoidBoss(boss, true);
        ctx.restore();
      }
    } else {                                           // the souls of the stick figure and the merchant fly into him
      const u = t-10.0;
      drawVoidArenaBG(f, now);
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 0, CVW, CVH);
      drawHole(hx, hy, 22, 0, 1);
      boss.x = hx - boss.w/2; boss.y = hy - boss.h/2 - 14;
      boss.isFusedBoss = u >= 1.8;
      const shake = u>=1.8 && u<2.3 ? 2 : 0;
      ctx.save();
      if(shake) ctx.translate((Math.random()-0.5)*shake, (Math.random()-0.5)*shake);
      drawVoidBoss(boss, true);
      ctx.restore();
      const cx2 = boss.x+boss.w/2, cy2 = boss.y+boss.h/2;
      if(u < 1.8){
        const k = ease(u/1.8);
        const bez = (p0,p1,p2,q)=>(1-q)*(1-q)*p0 + 2*(1-q)*q*p1 + q*q*p2;
        [['hermit',24,36,90,8],['merchant',296,160,230,190]].forEach(sd=>{
          for(let i=6;i>=1;i--){
            const q = Math.max(0, k - i*0.045);
            ctx.globalAlpha = 0.5 - i*0.07;
            drawSoul(bez(sd[1],sd[3],cx2,q), bez(sd[2],sd[4],cy2,q), sd[0], now);
          }
          ctx.globalAlpha = 1;
          drawSoul(bez(sd[1],sd[3],cx2,k), bez(sd[2],sd[4],cy2,k), sd[0], now);
        });
      } else {
        const fl = Math.max(0, 1-(u-1.8)/0.5);
        ctx.fillStyle = 'rgba(255,255,255,'+fl+')'; ctx.fillRect(0, 0, CVW, CVH);
        ctx.strokeStyle = 'rgba(255,230,180,'+fl+')'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx2, cy2, (u-1.8)*70, 0, Math.PI*2); ctx.stroke();
      }
    }
  }

  function renderCutsceneB(c, t, f, now){
    const d = c.data, boss = d.boss, hx = f.holeX, hy = f.holeY;
    if(t >= FINAL_TBC_AT){                             // black screen: TO BE CONTINUED with two holes next to it
      const a = clamp01((t-FINAL_TBC_AT)/0.6);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = '16px "Press Start 2P", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f4ecd8'; ctx.fillText('TO BE', CVW/2, 86); ctx.fillText('CONTINUED', CVW/2, 108);
      ctx.restore();
      drawHole(32, 96, 20, 0.3, a);
      drawHole(CVW-32, 96, 20, 1.7, a);
      return;
    }
    ctx.save();
    if(t>1.6 && t<4.6) ctx.translate((Math.random()-0.5)*3, (Math.random()-0.5)*3);
    drawVoidArenaBG(f, now);
    const R = 20 + 85*ease(clamp01((t-1.6)/2.6));       // grows until the jagged hole covers 1/3 of the map (R=105)
    drawHole(hx, hy, R, t*0.15, 1);
    if(t>1.8){
      d.debris.forEach(db=>{
        const k = clamp01((t-1.8-db.delay)/1.2);
        if(k>=1) return;
        const r = db.r0*(1-k)*(R/60);
        ctx.fillStyle = db.c;
        const sz = 3*(1-k)+0.5;
        ctx.fillRect(hx+Math.cos(db.a)*r, hy+Math.sin(db.a)*r, sz, sz);
      });
    }
    // the player's slash
    const dirX = boss.x < d.px ? -1 : 1;
    const lunge = t>0.2 && t<0.6 ? Math.sin(clamp01((t-0.2)/0.4)*Math.PI)*12*dirX : 0;
    const q3 = clamp01((t-2.6)/1.3);
    if(q3 < 1){
      const x = d.px + lunge + (hx-8-d.px)*ease(q3), y = d.py + (hy-8-d.py)*ease(q3);
      drawPlayerAt(x, y, 1-q3, q3*6);
    }
    // the boss cut in half
    const ang = 0.45, dx = Math.cos(ang), dy = Math.sin(ang), nx = Math.sin(ang), ny = -Math.cos(ang);
    const Ax = d.bx-dx*90, Ay = d.by-dy*90, Bx = d.bx+dx*90, By = d.by+dy*90;
    const q2 = ease(clamp01((t-1.8)/2.0));
    if(q2 < 1){
      if(t < 0.7){
        drawVoidBoss(boss, true);
      } else {
        const sep = ease(clamp01((t-0.7)/0.9));
        [[1,-3,2],[-1,5,-2.5]].forEach(h=>{
          const sg = h[0];
          const ox = nx*sg*sep*10 + (hx-d.bx)*q2, oy = ny*sg*sep*10 + h[1]*sep + (hy-d.by)*q2;
          ctx.save();
          ctx.translate(d.bx+ox, d.by+oy);
          ctx.rotate(q2*h[2]); ctx.scale(1-0.9*q2, 1-0.9*q2);
          ctx.translate(-d.bx, -d.by);
          ctx.beginPath();
          ctx.moveTo(Ax, Ay); ctx.lineTo(Bx, By);
          ctx.lineTo(Bx+nx*sg*120, By+ny*sg*120); ctx.lineTo(Ax+nx*sg*120, Ay+ny*sg*120);
          ctx.closePath(); ctx.clip();
          drawVoidBoss(boss, true);
          ctx.restore();
        });
      }
    }
    ctx.restore();
    if(t>0.45 && t<0.95){
      const k = clamp01((t-0.45)/0.15), fade = t<0.75 ? 1 : 1-(t-0.75)/0.2;
      ctx.strokeStyle = 'rgba(255,255,255,'+fade+')'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(Ax, Ay); ctx.lineTo(Ax+(Bx-Ax)*k, Ay+(By-Ay)*k); ctx.stroke();
    }
    if(t>0.6 && t<0.8){ ctx.fillStyle = 'rgba(255,255,255,'+(0.6*(1-Math.abs(t-0.7)/0.1))+')'; ctx.fillRect(0, 0, CVW, CVH); }
    if(t>4.5){ ctx.fillStyle = 'rgba(0,0,0,'+clamp01((t-4.5)/0.7)+')'; ctx.fillRect(0, 0, CVW, CVH); }
  }
  function renderCutscene(){
    const now = performance.now()/1000;
    if(cutscene.id==='phase1End') renderCutsceneA(cutscene, cutscene.t, voidFloor, now);
    else renderCutsceneB(cutscene, cutscene.t, voidFloor, now);
  }

  /* ================= HITS TRACKING ================= */
  const hitsMap = new Map();
  function hitKey(tag,x,y){ return tag+':'+x+','+y; }
  function hitTile(tag,x,y,needed){
    const k = hitKey(tag,x,y);
    const h = (hitsMap.get(k)||0)+1;
    hitsMap.set(k,h);
    if(h>=needed){ hitsMap.delete(k); return true; }
    return false;
  }

  /* ================= RESPAWNING (rocks / ore / chests) ================= */
  let pendingRespawns = []; // {gridRef:'world'|'cave'|'floor0'|'floor1'|'floor2', x, y, timer, tileType}
  function queueRespawn(gridRef, x, y, timer, tileType){
    pendingRespawns.push({ gridRef, x, y, timer, tileType });
  }
  function resolveRespawnGrid(gridRef){
    if(gridRef==='world') return { grid: world, onScene: scene==='outside' };
    if(gridRef==='cave') return { grid: caveGrid, onScene: scene==='cave' };
    if(gridRef==='merchantArena') return { grid: merchantBossFloor ? merchantBossFloor.grid : null, onScene: scene==='merchantFight' };
    const idx = parseInt(gridRef.slice(5), 10);
    return { grid: floors[idx].grid, onScene: scene==='inside' && currentFloor===idx };
  }
  function updateRespawns(dt){
    for(let i=pendingRespawns.length-1; i>=0; i--){
      const r = pendingRespawns[i];
      r.timer -= dt;
      if(r.timer<=0){
        const { grid, onScene } = resolveRespawnGrid(r.gridRef);
        if(!grid){ pendingRespawns.splice(i,1); continue; }
        const onPlayerTile = onScene && player.x+13 > r.x*TILE && player.x+3 < (r.x+1)*TILE && player.y+15 > r.y*TILE && player.y+6 < (r.y+1)*TILE;
        if(onPlayerTile){ r.timer = 2; continue; }
        if(grid[r.y][r.x] !== r.tileType){ grid[r.y][r.x] = r.tileType; }
        pendingRespawns.splice(i,1);
      }
    }
  }

  /* ================= PLAYER ================= */
  const player = {
    x:0, y:0, w:16, h:16,
    facing:'down', moving:false, animTimer:0, animFrame:0,
    hp: maxHp, invTimer:0, onBoat:false
  };

  function collideRectSolid(grid, gw, gh, x, y, w, h, onBoat){
    const left = Math.floor(x / TILE);
    const right = Math.floor((x+w-1) / TILE);
    const top = Math.floor(y / TILE);
    const bottom = Math.floor((y+h-1) / TILE);
    for(let ty=top; ty<=bottom; ty++){
      for(let tx=left; tx<=right; tx++){
        if(tx<0||ty<0||tx>=gw||ty>=gh) return true;
        const tile = grid[ty][tx];
        if(onBoat){ if(tile!==T.WATER) return true; continue; }
        if(SOLID.has(tile)) return true;
      }
    }
    return false;
  }

  function moveEntity(grid, gw, gh, ent, dx, dy, onBoat){
    const hbx = 3, hby = 6, hbw = 10, hbh = 9;
    if(dx!==0){
      const nx = ent.x+dx;
      if(!collideRectSolid(grid,gw,gh, nx+hbx, ent.y+hby, hbw, hbh, onBoat)) ent.x = nx;
    }
    if(dy!==0){
      const ny = ent.y+dy;
      if(!collideRectSolid(grid,gw,gh, ent.x+hbx, ny+hby, hbw, hbh, onBoat)) ent.y = ny;
    }
  }

  function facingVector(f){
    if(f==='left') return [-1,0];
    if(f==='right') return [1,0];
    if(f==='up') return [0,-1];
    return [0,1];
  }

  /* ================= SCENES ================= */
  let scene = 'title'; // title | outside | cave | inside | gameover
  let camX=0, camY=0;
  let craftOpen=false, victoryOpen=false, shopOpen=false, questOpen=false, merchantVictoryOpen=false, hermitVictoryOpen=false;
  let stormActive=false, stormTimer=0, stormOverlayOpen=false;

  function updateActionIcon(){
    const el = document.getElementById('actionBtn');
    el.textContent = scene==='cave' ? '⛏️' : (scene==='inside' || scene==='merchantFight' || scene==='hermitFight' || scene==='voidFight') ? '⚔️' : (scene==='outside' && player.onBoat) ? '⚓' : '🪓';
  }

  function enterOutside(spawnAtStart){
    scene = 'outside';
    if(spawnAtStart){
      player.x = playerStartOutside.x*TILE;
      player.y = playerStartOutside.y*TILE;
    } else {
      player.x = doorOutside.x*TILE;
      player.y = (doorOutside.y+1)*TILE;
    }
    updateActionIcon();
  }
  function enterCave(){
    scene = 'cave';
    const midX = Math.floor(IW/2);
    player.x = midX*TILE; player.y = (IH-2)*TILE;
    updateActionIcon();
  }
  function exitCaveToOutside(){
    scene = 'outside';
    player.x = caveEntrancePos.x*TILE;
    player.y = (caveEntrancePos.y+1)*TILE;
    updateActionIcon();
  }
  function enterBuildingFloor(idx, spawnBottom){
    scene = 'inside';
    currentFloor = idx;
    const midX = Math.floor(IW/2);
    player.x = midX*TILE;
    player.y = spawnBottom ? (IH-2)*TILE : 1*TILE;
    updateActionIcon();
  }

  /* ================= INPUT ================= */
  const keys = {};
  let stickVec = {x:0,y:0};
  let actionPressed = false;

  function anyOverlayOpen(){
    return scene==='title' || scene==='gameover' || craftOpen || victoryOpen || shopOpen ||
           stormOverlayOpen || questOpen || merchantVictoryOpen || hermitVictoryOpen || dialogueOpen || fishOpen || smithOpen || vaultOpen;
  }

  window.addEventListener('keydown', (e)=>{
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault();
    keys[e.key.toLowerCase()] = true;
    if((e.key===' '||e.key==='e'||e.key==='E') && !e.repeat){ actionPressed = true; }
    if((e.key==='m'||e.key==='M') && !e.repeat && scene!=='title'){ toggleMute(); }
    if((e.key==='c'||e.key==='C') && !e.repeat && !victoryOpen && !shopOpen && !stormActive && !stormOverlayOpen && !questOpen && !merchantVictoryOpen && !cutscene && !dialogueOpen && !fishOpen && !smithOpen && !vaultOpen && scene!=='title' && scene!=='gameover'){ toggleCraft(); }
    if(dialogueOpen){ if(!e.repeat && (e.key===' '||e.key==='Enter'||e.key==='e'||e.key==='E')) advanceDialogue(); return; }
    if((e.key==='q'||e.key==='Q') && !e.repeat) useSkill();
    if((e.key==='h'||e.key==='H') && !e.repeat) drinkPotion();
    if(scene==='title'){ titleKey(e); }
    else if(scene==='gameover'){ if(!e.repeat) respawn(); }
  }, {passive:false});
  window.addEventListener('keyup', (e)=>{ keys[e.key.toLowerCase()] = false; });

  function readKeyboardVec(){
    let x=0,y=0;
    const B = SET.bind;
    if(keys['arrowleft']||keys[B.left]) x-=1;
    if(keys['arrowright']||keys[B.right]) x+=1;
    if(keys['arrowup']||keys[B.up]) y-=1;
    if(keys['arrowdown']||keys[B.down]) y+=1;
    return {x,y};
  }

  const stickEl = document.getElementById('stick');
  const knobEl = document.getElementById('stickKnob');
  let stickActive = false, stickId = null, stickOrigin = {x:0,y:0};

  function stickPointerDown(e){
    stickActive = true; stickId = e.pointerId;
    const r = stickEl.getBoundingClientRect();
    stickOrigin = {x:r.left+r.width/2, y:r.top+r.height/2};
    stickEl.classList.add('active');
    stickEl.setPointerCapture(e.pointerId);
    updateStick(e);
  }
  function updateStick(e){
    const dx = e.clientX - stickOrigin.x, dy = e.clientY - stickOrigin.y;
    const max = 34;
    const dist = Math.min(Math.hypot(dx,dy), max);
    const ang = Math.atan2(dy,dx);
    const kx = Math.cos(ang)*dist, ky = Math.sin(ang)*dist;
    knobEl.style.left = (28+kx)+'px';
    knobEl.style.top = (28+ky)+'px';
    stickVec = { x: dist>6 ? Math.cos(ang) : 0, y: dist>6 ? Math.sin(ang) : 0 };
  }
  function stickPointerUp(e){
    if(e.pointerId!==stickId) return;
    stickActive=false; stickId=null; stickVec={x:0,y:0};
    knobEl.style.left='28px'; knobEl.style.top='28px';
    stickEl.classList.remove('active');
  }
  stickEl.addEventListener('pointerdown', stickPointerDown);
  stickEl.addEventListener('pointermove', (e)=>{ if(stickActive && e.pointerId===stickId) updateStick(e); });
  stickEl.addEventListener('pointerup', stickPointerUp);
  stickEl.addEventListener('pointercancel', stickPointerUp);

  const actionBtn = document.getElementById('actionBtn');
  actionBtn.addEventListener('pointerdown', (e)=>{
    e.preventDefault();
    if(dialogueOpen){ advanceDialogue(); return; }
    actionPressed = true;
    if(scene==='title'){ if(menuSubOpen) return; if(!diffOpen) openDifficulty(); else startGame(DIFF_ORDER[diffSel]); }
    else if(scene==='gameover') respawn();
  });

  document.getElementById('craftBtn').addEventListener('pointerdown', (e)=>{
    e.preventDefault();
    if(scene!=='title' && scene!=='gameover' && !victoryOpen && !shopOpen && !stormActive && !stormOverlayOpen && !questOpen && !merchantVictoryOpen && !cutscene && !dialogueOpen && !fishOpen && !smithOpen && !vaultOpen) toggleCraft();
  });
  document.getElementById('closeCraftBtn').addEventListener('pointerdown', (e)=>{ e.stopPropagation(); toggleCraft(false); });
  document.getElementById('closeShopBtn').addEventListener('pointerdown', (e)=>{ e.stopPropagation(); toggleShop(false); });
  document.getElementById('dialogue').addEventListener('pointerdown', (e)=>{ e.stopPropagation(); e.preventDefault(); advanceDialogue(); });
  document.getElementById('respawnBtn').addEventListener('pointerdown', (e)=>{ e.stopPropagation(); respawn(); });
  document.getElementById('victoryCloseBtn').addEventListener('pointerdown', (e)=>{ e.stopPropagation(); victoryOpen=false; document.getElementById('victoryOverlay').classList.add('hidden'); });
  document.getElementById('closeQuestBtn').addEventListener('pointerdown', (e)=>{ e.stopPropagation(); toggleQuest(false); });
  function closeMerchantVictory(){
    merchantVictoryOpen = false;
    document.getElementById('merchantVictoryOverlay').classList.add('hidden');
    scene = 'outside';
    player.x = merchantPos.x*TILE;
    player.y = (merchantPos.y+1)*TILE;
    // the merchant (and his stall) vanish in a puff of smoke
    world[merchantPos.y][merchantPos.x] = T.GRASS;
    for(let i=0;i<4;i++){
      spawnChopParticles(merchantPos.x*TILE+8, merchantPos.y*TILE+6, '#e6e6ea');
      spawnChopParticles(merchantPos.x*TILE+8, merchantPos.y*TILE+6, '#9a9aa2');
    }
    updateActionIcon();
  }
  function closeHermitVictory(){
    hermitVictoryOpen = false;
    document.getElementById('hermitVictoryOverlay').classList.add('hidden');
    for(let y=0;y<IH;y++) for(let x=0;x<IW;x++){
      if(caveGrid[y][x]===T.QUESTGIVER) caveGrid[y][x] = T.CAVE_FLOOR;
    }
    scene = 'cave';
    player.x = Math.floor(IW/2)*TILE;
    player.y = (IH-2)*TILE;
    updateActionIcon();
  }
  document.getElementById('merchantVictoryCloseBtn').addEventListener('pointerdown', (e)=>{ e.stopPropagation(); closeMerchantVictory(); });
  document.getElementById('hermitVictoryCloseBtn').addEventListener('pointerdown', (e)=>{ e.stopPropagation(); closeHermitVictory(); });

  /* ================= STORM (world edge) ================= */
  const STORM_MARGIN = 2;
  function checkStormTrigger(){
    if(stormActive || stormOverlayOpen) return;
    if(scene!=='outside' || !player.onBoat) return;
    const ptx = Math.floor((player.x+8)/TILE), pty = Math.floor((player.y+8)/TILE);
    if(ptx<=STORM_MARGIN || ptx>=WORLD_W-1-STORM_MARGIN || pty<=STORM_MARGIN || pty>=WORLD_H-1-STORM_MARGIN){
      startStorm();
    }
  }
  function startStorm(){
    stormActive = true;
    stormTimer = 2.6;
  }
  function endStorm(){
    stormActive = false;
    stormOverlayOpen = true;
    document.getElementById('stormOverlay').classList.remove('hidden');
  }

  /* ================= CRAFTING ================= */
  function toggleCraft(force){
    craftOpen = force!==undefined ? force : !craftOpen;
    document.getElementById('craftPanel').classList.toggle('hidden', !craftOpen);
    if(craftOpen) refreshCraftPanel();
  }
  function craft(key){
    const r = RECIPES[key];
    if(key==='pickaxe'){
      if(tools.pickaxe) return;
      if(resources.wood>=r.cost.wood){
        resources.wood -= r.cost.wood; tools.pickaxe = true;
        toast('Crafted '+r.name+'!');
      } else toast('Not enough materials!');
    } else if(key==='armor'){
      if(armor.equipped) return;
      if(resources.wood>=r.cost.wood && resources.stone>=r.cost.stone){
        resources.wood -= r.cost.wood; resources.stone -= r.cost.stone;
        armor.equipped = true; maxHp = Math.min(HEART_CAP, maxHp+2); player.hp = Math.min(player.hp+2, maxHp);
        toast(r.name+' equipped!');
      } else toast('Not enough materials!');
    }
    refreshCraftPanel(); refreshHUD();
  }
  function refreshCraftPanel(){
    const list = document.getElementById('craftList');
    list.innerHTML = '';
    Object.keys(RECIPES).forEach(key=>{
      const r = RECIPES[key];
      const owned = key==='pickaxe' ? tools.pickaxe : armor.equipped;
      const canAfford = resources.wood>=r.cost.wood && resources.stone>=r.cost.stone;
      const row = document.createElement('div');
      row.className = 'craftRow';
      const costTxt = '🪵'+r.cost.wood + (r.cost.stone ? '&nbsp; 🪨'+r.cost.stone : '');
      row.innerHTML = '<div class="craftInfo">'+r.icon+' '+r.name+'<br><span class="cost">'+costTxt+'</span></div>';
      const btn = document.createElement('button');
      btn.className = 'btnPixel';
      btn.style.fontSize = '8px'; btn.style.padding = '8px 10px';
      if(owned){ btn.textContent = 'OWNED'; btn.disabled = true; btn.style.opacity = 0.5; }
      else {
        btn.textContent = 'CRAFT';
        if(!canAfford){ btn.style.opacity = 0.4; }
        btn.addEventListener('pointerdown', (e)=>{ e.stopPropagation(); craft(key); });
      }
      row.appendChild(btn);
      list.appendChild(row);
    });
  }

  /* ================= MERCHANT SHOP ================= */
  function toggleShop(force){
    shopOpen = force!==undefined ? force : !shopOpen;
    document.getElementById('shopPanel').classList.toggle('hidden', !shopOpen);
    if(shopOpen) refreshShopPanel();
  }
  function isItemAvailable(key){
    if(key==='sword') return !tools.ironSword;
    if(key==='boots') return !tools.swiftBoots;
    if(key==='boat') return !tools.boat;
    if(key==='rod') return !tools.rod;
    if(key==='potion') return potions < POTION_MAX;
    if(key==='heart') return maxHp < HEART_CAP;
    return true;
  }
  function shuffleArray(arr){
    for(let i=arr.length-1;i>0;i--){
      const j = Math.floor(Math.random()*(i+1));
      const tmp=arr[i]; arr[i]=arr[j]; arr[j]=tmp;
    }
    return arr;
  }
  function rollMerchantStock(){
    const pool = shuffleArray(Object.keys(SHOP_ITEMS).filter(k=>k!=='rod' && isItemAvailable(k)));
    merchantStock = tools.rod ? pool.slice(0,3) : ['rod'].concat(pool.slice(0,2));
    if(merchantStock.length===0) merchantStock = ['potion'];
  }
  function updateMerchant(dt){
    if(merchantGone || merchantBossState==='fighting') return;
    if(merchantPhase==='away'){
      merchantTimer -= dt;
      if(merchantTimer<=0 && boatDock){
        merchantPhase = 'arriving';
        merchantAnimT = 0;
        merchantBoat = { x: boatDock.x*TILE, y: boatDock.y*TILE };
      }
    } else if(merchantPhase==='arriving'){
      merchantAnimT += dt;
      const p = Math.min(1, merchantAnimT/MERCHANT_ROW_TIME);
      merchantBoat.x = lerp(boatDock.x*TILE, merchantPos.x*TILE, p);
      merchantBoat.y = lerp(boatDock.y*TILE, merchantPos.y*TILE, p);
      if(p>=1){
        merchantPhase = 'present';
        merchantBoat = null;
        merchantPresent = true;
        merchantTimer = MERCHANT_VISIT;
        rollMerchantStock();
        toast('A merchant ship has arrived with new goods!');
      }
    } else if(merchantPhase==='present'){
      merchantTimer -= dt;
      if(merchantTimer<=0){
        merchantPhase = 'leaving';
        merchantAnimT = 0;
        merchantPresent = false;
        if(shopOpen) toggleShop(false);
        merchantBoat = { x: merchantPos.x*TILE, y: merchantPos.y*TILE };
        toast('The merchant ship is sailing off...');
      }
    } else if(merchantPhase==='leaving'){
      merchantAnimT += dt;
      const p = Math.min(1, merchantAnimT/MERCHANT_ROW_TIME);
      merchantBoat.x = lerp(merchantPos.x*TILE, boatDock.x*TILE, p);
      merchantBoat.y = lerp(merchantPos.y*TILE, boatDock.y*TILE, p);
      if(p>=1){
        merchantPhase = 'away';
        merchantBoat = null;
        merchantTimer = MERCHANT_CYCLE - MERCHANT_VISIT;
      }
    }
  }
  function buyItem(key){
    const it = SHOP_ITEMS[key];
    if(key==='sword' && tools.ironSword) return;
    if(key==='boots' && tools.swiftBoots) return;
    if(key==='boat' && tools.boat) return;
    if(key==='rod' && tools.rod) return;
    if(key==='potion' && potions >= POTION_MAX){ toast('You can only carry '+POTION_MAX+' potions'); return; }
    if(key==='heart' && maxHp>=HEART_CAP){ toast('Max HP reached!'); return; }
    if(resources.gems < it.cost){ toast('Not enough gems!'); return; }
    resources.gems -= it.cost;
    if(key==='potion'){ potions++; toast('Potion stored ('+potions+'/'+POTION_MAX+') - press H to drink'+(difficulty==='hardcore' ? ', or it saves you when you die' : '')); }
    else if(key==='heart'){ maxHp += 1; player.hp += 1; toast('Max HP +1!'); }
    else if(key==='sword'){ tools.ironSword = true; applyWeaponDamage(); toast('Iron Sword equipped! +1 damage'); }
    else if(key==='boots'){ tools.swiftBoots = true; playerSpeedMultiplier = 1.25; toast('Swift Boots equipped! Faster movement'); }
    else if(key==='rod'){ tools.rod = true; toast('Fishing Rod! Face any water and press action'); }
    else if(key==='bundle'){ resources.wood += 5; resources.stone += 5; toast('+5 Wood, +5 Stone!'); }
    else if(key==='boat'){ tools.boat = true; spawnBoatAtDock(); toast('Your boat is waiting at the shore!'); toggleShop(false); }
    refreshShopPanel(); refreshHUD();
  }
  function refreshShopPanel(){
    const list = document.getElementById('shopList');
    list.innerHTML = '';
    merchantStock.forEach(key=>{
      const it = SHOP_ITEMS[key];
      const owned = (key==='sword' && tools.ironSword) || (key==='boots' && tools.swiftBoots) || (key==='boat' && tools.boat) || (key==='rod' && tools.rod) || (key==='potion' && potions>=POTION_MAX);
      const capped = key==='heart' && maxHp>=HEART_CAP;
      const canAfford = resources.gems >= it.cost;
      const row = document.createElement('div');
      row.className = 'craftRow';
      row.innerHTML = '<div class="craftInfo">'+it.icon+' '+it.name+'<br><span class="cost">💎'+it.cost+'</span></div>';
      const btn = document.createElement('button');
      btn.className = 'btnPixel';
      btn.style.fontSize = '8px'; btn.style.padding = '8px 10px';
      if(owned){ btn.textContent = 'OWNED'; btn.disabled = true; btn.style.opacity = 0.5; }
      else if(capped){ btn.textContent = 'MAX'; btn.disabled = true; btn.style.opacity = 0.5; }
      else {
        btn.textContent = 'BUY';
        if(!canAfford){ btn.style.opacity = 0.4; }
        btn.addEventListener('pointerdown', (e)=>{ e.stopPropagation(); buyItem(key); });
      }
      row.appendChild(btn);
      list.appendChild(row);
    });
  }

  /* ================= TOASTS ================= */
  const toastLayer = document.getElementById('toastLayer');
  function toast(msg){
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    toastLayer.appendChild(el);
    setTimeout(()=>{ el.style.transition='opacity 0.3s'; el.style.opacity='0'; setTimeout(()=>el.remove(),300); }, 1300);
  }

  /* ================= HUD ================= */
  const woodCountEl = document.getElementById('woodCount');
  const stoneCountEl = document.getElementById('stoneCount');
  const gemsBadge = document.getElementById('gemsBadge');
  const gemsCountEl = document.getElementById('gemsCount');
  const colaBadge = document.getElementById('colaBadge');
  const heartsEl = document.getElementById('hearts');
  function heartSVG(full){
    const c = full ? '#c0392b' : '#3a3228';
    return '<svg viewBox="0 0 7 6" shape-rendering="crispEdges"><path d="M1 0h2v1h1v-1h2v1h1v2h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1v-2h1z" fill="'+c+'"/>'+(full?'<path d="M1 1h1v1h-1z" fill="#ffb3a8"/><path d="M5 2h1v1h-1v1h-1v-1h1z" fill="#8f1f16"/>':'')+'</svg>';
  }
  const lifeBadge = document.getElementById('lifeBadge');
  const lifeText = document.getElementById('lifeText');
  /* ================= INVENTORY BAR ================= */
  const invBar = PIXBAR(document.getElementById('bar'), 9, ()=>{
    const inf = difficulty==='tester', num = n=>inf ? '∞' : n, L = [], put = (ok,i,t,n,use)=>{ if(ok) L.push({i,t,n,use}); };
    put(resources.wood>0, '🪵', 'Wood - craft with it (C)', num(resources.wood));
    put(resources.stone>0, '🪨', 'Stone - craft with it (C)', num(resources.stone));
    put(resources.gems>0, '💎', 'Gems - the merchant takes them', num(resources.gems));
    put(tools.ironSword && !weapon.swordShark, '🗡️', (weapon.upgraded ? 'Upgraded Iron Sword' : 'Iron Sword')+' - '+playerDamage+' damage');
    put(weapon.swordShark, '⚔️', 'Sword Shark - 5 damage');
    put(tools.pickaxe, '⛏️', 'Stone Pickaxe - mines rocks and ore');
    put(armor.equipped, '🛡️', 'Leather Armor - less damage');
    put(tools.swiftBoots, '👢', 'Swift Boots - you run faster');
    put(tools.boat, '🛶', 'Rowboat - it waits at the shore');
    put(tools.rod || tools.secretRod, '🎣', tools.secretRod ? 'Secret rod - face water and press action' : 'Fishing Rod - face water and press action');
    put(potions>0, '🧪', 'Health Potion (H)', potions, ()=>{ if(player.hp>=maxHp) toast('Your health is full already'); else drinkPotion(); });
    put(hasSpiderCola, '🥤', 'Spider Cola - show it to the merchant');
    put(hasKey, '🔑', 'A key... for a little hole somewhere');
    put(stones.blue && !placed.blue, '🔷', 'Blue stone');
    put(stones.orange && !placed.orange, '🔶', 'Orange stone');
    put(stones.green && !placed.green, '🟢', 'Green stone');
    const fish = FISH_KEYS.reduce((a,k)=>a+inv.fish[k], 0);
    put(fish>0, '🐟', 'Fish - sell them to the fish buyer', fish);
    put(inv.fangs>0, '🦷', 'Shark fangs - for the weapon maker', inv.fangs);
    return L;
  }, ()=>anyOverlayOpen() || !!cutscene || stormActive, toast);
  window.addEventListener('keydown', (e)=>{ if(!e.repeat && e.key>='1' && e.key<='9' && scene!=='title') invBar.tap(+e.key-1); }, true);
  window.addEventListener('blur', ()=>{ for(const k in keys) keys[k] = false; });
  function refreshHUD(){
    invBar.draw();
    const tester = difficulty==='tester';
    woodCountEl.textContent = tester ? '∞' : resources.wood;
    stoneCountEl.textContent = tester ? '∞' : resources.stone;
    gemsBadge.style.display = (resources.gems>0 || tester) ? 'flex' : 'none';
    gemsCountEl.textContent = tester ? '∞' : resources.gems;
    const dd = DIFFICULTIES[difficulty];
    lifeBadge.style.borderColor = dd.color;
    { const rb = document.getElementById('rodBadge'); rb.style.display = tools.secretRod ? 'flex' : 'none';
      if(tools.secretRod && (Math.random()<0.06 || !rb.dataset.on)){ rb.dataset.on = 1; document.getElementById('rodText').textContent = '🎣 '+glitchName(); } }
    document.getElementById('potionText').textContent = '🧪 '+potions+'/'+POTION_MAX;
    document.getElementById('skillText').textContent = skillCd>0 ? '⚡ '+Math.ceil(skillCd)+'s' : '⚡ SKILL (Q)';
    lifeText.textContent = tester ? 'TESTER' : ('LIVES ' + (livesLeft===Infinity ? '∞' : livesLeft));
    colaBadge.style.display = hasSpiderCola ? 'flex' : 'none';
    let h = '';
    for(let i=0;i<maxHp;i++) h += '<div class="heart">'+heartSVG(i<player.hp)+'</div>';
    heartsEl.innerHTML = h;
  }

  /* ================= PARTICLES ================= */
  let particles = [];
  let slashEffect = null; // {x, y, timer, dur, isKill, space:'outside'|'inside'}
  function spawnSlash(sx, sy, isKill, space){
    const dur = isKill ? 0.26 : 0.15;
    slashEffect = { x:sx, y:sy, timer:dur, dur, isKill, space };
  }
  function drawSlash(sx, sy, s){
    const a = Math.max(0, s.timer / s.dur);
    const h = s.isKill ? 18 : 11;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = s.isKill ? 3 : 2;
    ctx.beginPath();
    ctx.moveTo(sx, sy-h/2);
    ctx.lineTo(sx, sy+h/2);
    ctx.stroke();
    if(s.isKill){
      ctx.globalAlpha = a*0.5;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(sx, sy, h/2+3, 0, Math.PI*2);
      ctx.stroke();
    }
    ctx.restore();
  }
  function spawnChopParticles(px,py,color){
    for(let i=0;i<5;i++){
      particles.push({
        x:px, y:py,
        vx:(Math.random()-0.5)*40, vy:-20-Math.random()*30,
        life:0.4, color
      });
    }
  }

  /* ================= ACTIONS ================= */
  /* ================= BOAT ================= */
  function spawnBoatAtDock(){
    if(!boatDock) return;
    boat = { x: boatDock.x*TILE, y: boatDock.y*TILE };
    player.onBoat = false;
    updateActionIcon();
  }
  function tryBoardBoat(){
    if(!boat || player.onBoat) return false;
    const f = facingVector(player.facing);
    const frontX = player.x+8+f[0]*TILE, frontY = player.y+8+f[1]*TILE;
    if(Math.hypot(frontX-(boat.x+8), frontY-(boat.y+8)) < 14){
      player.onBoat = true;
      player.x = boat.x; player.y = boat.y;
      updateActionIcon();
      return true;
    }
    return false;
  }
  function tryDisembark(){
    const cxT = Math.floor((player.x+8)/TILE), cyT = Math.floor((player.y+8)/TILE);
    const f = facingVector(player.facing);
    const dirs = [f, [1,0], [-1,0], [0,1], [0,-1]];
    for(let i=0;i<dirs.length;i++){
      const tx = cxT+dirs[i][0], ty = cyT+dirs[i][1];
      if(tx<0||ty<0||tx>=WORLD_W||ty>=WORLD_H) continue;
      const tt = world[ty][tx];
      if(tt===T.SAND || tt===T.GRASS){
        boat.x = cxT*TILE; boat.y = cyT*TILE;   // boat stays moored on its water tile
        player.onBoat = false;
        player.x = tx*TILE; player.y = ty*TILE;
        updateActionIcon();
        return;
      }
    }
    toast('Move next to land to get off');
  }

  function doActionOutside(){
    if(player.onBoat){ tryDisembark(); return; }
    if(tryBoardBoat()) return;
    const pcx = player.x+8, pcy = player.y+8;
    const mcx = merchantPos.x*TILE+8, mcy = merchantPos.y*TILE+8;
    if(Math.hypot(pcx-mcx, pcy-mcy) < 26){
      if(hasSpiderCola && merchantBossState==='pending'){
        if(merchantPresent){
          hasSpiderCola = false;
          say('merchant', 'H... How did you get it?', startMerchantBossFight);
        } else {
          toast('Wait for the merchant to arrive first...');
        }
        return;
      }
      if(merchantPresent){
        if(performance.now() - lastMerchantTalk > 60000){
          lastMerchantTalk = performance.now();
          say('merchant', "Here's what I have today!", ()=>toggleShop(true));
        } else toggleShop(true);
      }
      else { toast('The merchant is away. Back in '+Math.ceil(merchantTimer)+'s'); }
      return;
    }
    const [fx,fy] = facingVector(player.facing);
    const px = player.x+8+fx*TILE, py = player.y+8+fy*TILE;
    const tx = Math.floor(px/TILE), ty = Math.floor(py/TILE);
    if(tx<0||ty<0||tx>=WORLD_W||ty>=WORLD_H) return;
    const tile = world[ty][tx];
    if(tile === T.SMITH){ openSmith('forge'); return; }
    if(tile === T.FISHER){ openSmith('fish'); return; }
    if(tile === T.HOLE){ useHole(); return; }
    if(tile === T.WATER){
      if(tools.secretRod){ toast(finishCatch(rollFish())); return; }          // secret rod: instant catch, no cooldown
      if(tools.rod) startFishing(tx, ty); else toast('You need a fishing rod - the merchant sells one');
      return;
    }
    if(tile === T.TREE){
      spawnChopParticles(tx*TILE+8, ty*TILE+8, '#3fa34d');
      const broke = hitTile('outside',tx,ty,TREE_HITS);
      spawnSlash(tx*TILE+8, ty*TILE+8, broke, 'outside');
      if(broke){
        world[ty][tx] = T.GRASS;
        resources.wood += 1;
        toast('+1 Wood');
        queueRespawn('world', tx, ty, TREE_RESPAWN, T.TREE);
      }
    } else if(tile === T.ROCK){
      if(!tools.pickaxe){ toast('Need a Pickaxe to mine!'); return; }
      spawnChopParticles(tx*TILE+8, ty*TILE+8, '#9c9ca0');
      if(hitTile('outside',tx,ty,ROCK_HITS)){
        world[ty][tx] = T.GRASS;
        resources.stone += 1;
        rocksMined += 1;
        toast('+1 Stone');
        queueRespawn('world', tx, ty, ROCK_RESPAWN, T.ROCK);
      }
    } else if(tile === T.CHEST){
      world[ty][tx] = T.CHEST_OPEN;
      resources.gems += 5;
      toast('Treasure! +5 Gems');
      queueRespawn('world', tx, ty, CHEST_RESPAWN, T.CHEST);
    }
  }

  function doActionCave(){
    const [fx,fy] = facingVector(player.facing);
    const px = player.x+8+fx*TILE, py = player.y+8+fy*TILE;
    const tx = Math.floor(px/TILE), ty = Math.floor(py/TILE);
    if(tx<0||ty<0||tx>=IW||ty>=IH) return;
    if(caveGrid[ty][tx] === T.QUESTGIVER){
      talkToHermit();
      return;
    }
    if(caveGrid[ty][tx] === T.CAVE_ORE){
      if(!tools.pickaxe){ toast('Need a Pickaxe to mine!'); return; }
      spawnChopParticles(tx*TILE+8, ty*TILE+8, '#b9c7dc');
      if(hitTile('cave',tx,ty,ORE_HITS)){
        caveGrid[ty][tx] = T.CAVE_FLOOR;
        resources.stone += 2;
        rocksMined += 1;
        if(Math.random() < 0.25){ resources.gems += 1; toast('+2 Stone, +1 Gem!'); }
        else toast('+2 Stone');
        queueRespawn('cave', tx, ty, ORE_RESPAWN, T.CAVE_ORE);
      }
    }
  }

  function doActionInside(f){
    const [fx,fy] = facingVector(player.facing);
    const ax = player.x+8+fx*10, ay = player.y+8+fy*10;
    f.monsters.forEach(m=>{
      if(!m.alive || m.hurtTimer>0 || m.airborne || m.vanished) return;
      const mcx = m.x+m.w/2, mcy = m.y+m.h/2;
      const hitRange = 8 + Math.max(m.w,m.h)/2;
      if(Math.hypot(ax-mcx, ay-mcy) < hitRange){
        m.hp -= (m.oneHit ? 1 : playerDamage);
        m.hurtTimer = 0.3;
        const killed = m.hp<=0;
        spawnSlash(mcx, mcy, killed, 'inside');
        if(killed){
          m.alive = false;
          if(!m.isSummon) m.respawnTimer = m.isBoss ? BOSS_RESPAWN : MONSTER_RESPAWN;
          toast(m.isBoss ? 'The boss is weakening...' : (m.isSpider ? 'Spider Cola crushed!' : (m.isSummon ? 'Slime destroyed!' : 'Monster defeated!')));
        }
      }
    });
    checkCleared(f);
    if(!f.isVoidArena) tryOpenChest(f);
  }
  function checkCleared(f){
    if(f.isVoidArena){
      const fallen = f.monsters.find(m=>(m.isVoidBoss || m.isFusedBoss) && !m.alive);
      if(fallen && !f.sequenceStarted){
        f.sequenceStarted = true;
        if(f.phase===2) startFinalCutscene(f, fallen); else startPhase1Cutscene(f, fallen);
      }
      return;
    }
    const clearCondition = f.isMerchantArena
      ? f.monsters.some(m=>m.isMerchant && !m.alive)
      : f.isHermitArena
        ? f.monsters.some(m=>m.isHermit && !m.alive)
        : f.monsters.every(m=>!m.alive);
    if(clearCondition && !f.chestSpawned){
      f.chestSpawned = true;
      if(f.isHermitArena){
        hermitFightState = 'defeated';
        resources.gems += 10; stones.green = true; toast('The hermit drops the GREEN stone!');
        voidFightState = 'pending';
        floors[2].grid[VOID_RIFT_POS.y][VOID_RIFT_POS.x] = T.VOID;
        showHermitVictory();
      } else {
        f.grid[f.chestPos.y][f.chestPos.x] = T.CHEST;
        if(f.isMerchantArena){
          merchantBossState = 'defeated';
          merchantGone = true;
          merchantPresent = false;
          merchantPhase = 'away';
          merchantBoat = null;
          if(shopOpen) toggleShop(false);
          resources.gems += 5;
          showMerchantVictory();
        } else if(f.isBoss){
          resources.gems += 3;
          showVictory();
        } else {
          toast('Area cleared! A chest appears');
        }
      }
    }
  }

  function tryOpenChest(f){
    { const [qx,qy] = facingVector(player.facing);
      const sx = Math.floor((player.x+8+qx*TILE)/TILE), sy = Math.floor((player.y+8+qy*TILE)/TILE);
      if(f.grid[sy] && f.grid[sy][sx]===T.STONE_O){ f.grid[sy][sx] = T.FLOOR; stones.orange = true; toast('You found the ORANGE stone!'); return; } }
    if(!f.chestSpawned) return;
    const [fx,fy] = facingVector(player.facing);
    const px = player.x+8+fx*TILE, py = player.y+8+fy*TILE;
    const tx = Math.floor(px/TILE), ty = Math.floor(py/TILE);
    if(tx===f.chestPos.x && ty===f.chestPos.y && f.grid[ty][tx]===T.CHEST){
      f.grid[ty][tx] = T.CHEST_OPEN;
      resources.gems += 1;
      toast('Treasure found! +1 Gem');
      queueRespawn(f.respawnTag, tx, ty, CHEST_RESPAWN, T.CHEST);
    }
  }

  function showVictory(){
    victoryOpen = true;
    document.getElementById('victoryOverlay').classList.remove('hidden');
  }
  function showMerchantVictory(){
    merchantVictoryOpen = true;
    document.getElementById('merchantVictoryOverlay').classList.remove('hidden');
  }
  function startMerchantBossFight(){
    merchantBossFloor = genMerchantBossFloor();
    merchantBossState = 'fighting';
    scene = 'merchantFight';
    player.x = Math.floor(IW/2)*TILE;
    player.y = (IH-2)*TILE;
    toast('The can hisses... the sky starts to burn!');
    updateActionIcon();
  }
  function showHermitVictory(){
    hermitVictoryOpen = true;
    document.getElementById('hermitVictoryOverlay').classList.remove('hidden');
  }
  function askHermitHowToLeave(){
    hermitFightState = 'asked';
    toggleQuest(false);
    say('player', ['HOW DO I LEAVE?', ['thin', "I don't know."], ['thin', 'You really want to mess with me?']], ()=>toggleQuest(true));
  }
  function talkToHermit(){
    if(merchantBossState==='defeated' && hermitFightState==='pending')
      say('thin', 'The merchant never comes, I see...', ()=>toggleQuest(true));
    else if(questState==='not_started')
      say('thin', 'I will give you a favor, but first break '+QUEST_ROCKS_NEEDED+' rocks and earn '+QUEST_GEMS_NEEDED+' gems.', ()=>toggleQuest(true));
    else toggleQuest(true);
  }
  function startHermitFight(){
    toggleQuest(false);
    hermitFloor = genHermitArena();
    hermitFightState = 'fighting';
    scene = 'hermitFight';
    player.x = Math.floor(IW/2)*TILE;
    player.y = (IH-2)*TILE;
    toast('The hermit rises into the air...');
    updateActionIcon();
  }

  /* ================= HERMIT'S QUEST ================= */
  function toggleQuest(force){
    questOpen = force!==undefined ? force : !questOpen;
    document.getElementById('questPanel').classList.toggle('hidden', !questOpen);
    if(questOpen) refreshQuestPanel();
  }
  function acceptQuest(){
    questState = 'in_progress';
    refreshQuestPanel();
  }
  function turnInQuest(){
    if(rocksMined<QUEST_ROCKS_NEEDED || resources.gems<QUEST_GEMS_NEEDED) return;
    resources.gems -= QUEST_GEMS_NEEDED;
    hasSpiderCola = true;
    questState = 'completed';
    refreshHUD();
    toggleQuest(false);
    say('thin', 'Use it wisely, or not.');
  }
  function refreshQuestPanel(){
    const body = document.getElementById('questBody');
    const btn = document.getElementById('questActionBtn');
    if(merchantBossState==='defeated' && hermitFightState!=='defeated' && hermitFightState!=='fighting'){
      if(hermitFightState==='pending'){
        body.innerHTML = 'The blue figure grins, his smile as wide as ever.<br><br>"The merchant is gone, I see..."';
        btn.textContent = 'HOW DO I LEAVE?';
        btn.style.display = 'inline-block';
        btn.onpointerdown = (e)=>{ e.stopPropagation(); askHermitHowToLeave(); };
      } else {
        body.innerHTML = 'The hermit tilts his head, smile never fading.';
        btn.textContent = 'RAISE YOUR SWORD';
        btn.style.display = 'inline-block';
        btn.onpointerdown = (e)=>{ e.stopPropagation(); startHermitFight(); };
      }
      return;
    }
    if(questState==='not_started'){
      body.innerHTML = 'A thin blue figure with a wide smile watches you from the shadows.<br><br>"Break '+QUEST_ROCKS_NEEDED+' rocks... bring me '+QUEST_GEMS_NEEDED+' gems... and I will give you something special."';
      btn.textContent = 'ACCEPT';
      btn.style.display = 'inline-block';
      btn.onpointerdown = (e)=>{ e.stopPropagation(); acceptQuest(); };
    } else if(questState==='in_progress'){
      const ready = rocksMined>=QUEST_ROCKS_NEEDED && resources.gems>=QUEST_GEMS_NEEDED;
      body.innerHTML = 'Rocks broken: '+Math.min(rocksMined,QUEST_ROCKS_NEEDED)+'/'+QUEST_ROCKS_NEEDED+
        '<br>Gems ready: '+resources.gems+'/'+QUEST_GEMS_NEEDED+' needed' +
        (ready ? '<br><br>"You have what I asked for..."' : '');
      btn.textContent = 'TURN IN';
      btn.style.display = ready ? 'inline-block' : 'none';
      btn.onpointerdown = (e)=>{ e.stopPropagation(); turnInQuest(); };
    } else {
      body.innerHTML = hasSpiderCola
        ? '"Use it wisely... or don\'t."'
        : '"That can is a part of you now, friend."';
      btn.style.display = 'none';
    }
  }

  /* ================= GAME FLOW ================= */
  /* ---- difficulty select screen ---- */
  function buildDifficultyCards(){
    const list = document.getElementById('diffList');
    list.innerHTML = '';
    DIFF_ORDER.forEach((key, i)=>{
      const d = DIFFICULTIES[key];
      const card = document.createElement('div');
      card.className = 'diffCard';
      card.style.setProperty('--c', d.color);
      card.innerHTML = '<div class="dName">'+(i+1)+'. '+d.name+'</div><div class="dDesc">'+d.desc+'</div>';
      card.addEventListener('pointerdown', (e)=>{ e.stopPropagation(); if(scene==='title' && diffOpen) startGame(key); });
      list.appendChild(card);
    });
    highlightDifficulty();
  }
  function highlightDifficulty(){
    [...document.getElementById('diffList').children].forEach((c,i)=> c.classList.toggle('selected', i===diffSel));
  }
  function openDifficulty(){
    initAudio();
    diffOpen = true;
    document.getElementById('titleOverlay').classList.add('hidden');
    document.getElementById('difficultyOverlay').classList.remove('hidden');
    highlightDifficulty();
  }
  function titleKey(e){
    if(menuSubOpen) return;
    if(!diffOpen){ if(!e.repeat && (e.key==='Enter'||e.key===' ')) openDifficulty(); return; }
    if(e.repeat) return;
    const k = e.key;
    if(k>='1' && k<='4'){ startGame(DIFF_ORDER[+k-1]); return; }
    if(k==='ArrowUp'||k==='ArrowLeft'||k==='w'||k==='W'||k==='a'||k==='A'){ diffSel = (diffSel+DIFF_ORDER.length-1)%DIFF_ORDER.length; highlightDifficulty(); }
    else if(k==='ArrowDown'||k==='ArrowRight'||k==='s'||k==='S'||k==='d'||k==='D'){ diffSel = (diffSel+1)%DIFF_ORDER.length; highlightDifficulty(); }
    else if(k==='Enter'||k===' '){ startGame(DIFF_ORDER[diffSel]); }
  }

  function applyDifficulty(key){
    difficulty = DIFFICULTIES[key] ? key : 'easy';
    livesLeft = DIFFICULTIES[difficulty].lives;
  }
  function loseGear(){
    tools.rod = false; tools.pickaxe = false; tools.ironSword = false; tools.swiftBoots = false; tools.boat = false;
    armor.equipped = false;
    weapon.swordShark = false; weapon.upgraded = false;
    maxHp = 5; playerDamage = 1; playerSpeedMultiplier = 1;
    boat = null; player.onBoat = false;
  }
  function grantAllGear(){
    tools.secretRod = true; tools.rod = true; tools.pickaxe = true; tools.ironSword = true; tools.swiftBoots = true; tools.boat = true;
    armor.equipped = true;
    maxHp = 7; playerDamage = 2; playerSpeedMultiplier = 1.25;
    player.hp = maxHp;
    spawnBoatAtDock();
  }
  function refillTester(){
    if(resources.wood < 999) resources.wood = 999;
    if(resources.stone < 999) resources.stone = 999;
    if(resources.gems < 999) resources.gems = 999;
  }

  function startGame(key){
    applyDifficulty(key || 'easy');
    initAudio();
    diffOpen = false;
    document.getElementById('titleOverlay').classList.add('hidden');
    document.getElementById('difficultyOverlay').classList.add('hidden');
    enterOutside(true);
    placeSpecials();
    if(difficulty==='tester'){ refillTester(); grantAllGear(); }
    refreshHUD();
  }
  function respawn(){
    if(scene!=='gameover') return;
    if(performance.now() - gameoverAt < 600) return;      // don't skip the screen by accident
    if(livesLeft <= 0){ location.reload(); return; }       // out of lives: the world is deleted, start fresh
    document.getElementById('gameoverOverlay').classList.add('hidden');
    if(!DIFFICULTIES[difficulty].keepGear) loseGear();
    player.hp = maxHp;
    player.invTimer = 1.0;
    player.onBoat = false;
    let restoredCola = false;
    if(merchantBossState==='fighting'){ merchantBossState = 'pending'; hasSpiderCola = true; restoredCola = true; }   // retry: the cola comes back
    if(hermitFightState==='fighting'){ hermitFightState = 'asked'; }
    if(voidFightState==='fighting'){ voidFightState = 'pending'; }                              // retry: talk to him again
    enterOutside(true);
    if(tools.boat) spawnBoatAtDock();
    if(restoredCola) toast('You still have the Spider Cola');
  }
  function gameOver(){
    if(scene==='gameover') return;
    if(DIFFICULTIES[difficulty].invincible){ player.hp = maxHp; return; }   // tester can't die
    if(difficulty==='hardcore' && potions>0){ potions--; player.hp = maxHp; toast('A Health Potion saved you! ('+potions+' left)'); return; }
    scene = 'gameover';
    gameoverAt = performance.now();
    livesLeft -= 1;                                      // Infinity stays Infinity
    const t = document.getElementById('gameoverTitle');
    const p = document.getElementById('gameoverText');
    const b = document.getElementById('respawnBtn');
    if(livesLeft <= 0){
      t.textContent = 'GAME OVER';
      p.innerHTML = 'You have no lives left.<br>Your world will be deleted<br>and a new one begins.';
      b.textContent = 'NEW WORLD';
    } else if(!DIFFICULTIES[difficulty].keepGear){
      t.textContent = 'DEFEATED';
      p.innerHTML = 'You were defeated and lost all your gear.<br>Lives left: <b>'+livesLeft+'</b>';
      b.textContent = 'RESPAWN';
    } else {
      t.textContent = 'DEFEATED';
      p.innerHTML = 'You were defeated.<br>Rest up and try again — your gear is still intact.';
      b.textContent = 'RESPAWN';
    }
    document.getElementById('gameoverOverlay').classList.remove('hidden');
  }

  /* ================= UPDATE ================= */
  function updateMonsters(f, dt){
    f.monsters.forEach(m=>{
      if(!m.alive){
        if(m.isSummon) return; // summoned slimes never come back
        if(m.respawnTimer>0){ m.respawnTimer -= dt; }
        else {
          m.alive = true; m.hp = m.maxHp; m.hurtTimer = 0; m.atkCooldown = 0.6;
          m.x = m.spawnX; m.y = m.spawnY;
          toast(m.isBoss ? 'The boss has returned!' : 'A new monster appears');
        }
        return;
      }
      if(m.hurtTimer>0) m.hurtTimer -= dt;
      m.phase += dt*4;
      if(m.isMerchant || m.isHermit || m.isVoidBoss || m.isFusedBoss) return; // bosses stay put; their attacks are scripted
      const mcx=m.x+m.w/2, mcy=m.y+m.h/2;
      const pcx=player.x+8, pcy=player.y+8;
      const d = Math.hypot(pcx-mcx, pcy-mcy);
      const chaseRange = m.isSpider ? 400 : (m.isBoss ? 130 : 90);
      if(d>2 && d<chaseRange){
        const sp = (m.isBoss ? 14 : 16) * (m.speedMul||1);
        m.x += (pcx-mcx)/d * sp*dt;
        m.y += (pcy-mcy)/d * sp*dt;
      }
      if(m.atkCooldown>0) m.atkCooldown -= dt;
      const atkRange = 8 + Math.max(m.w,m.h)/2;
      if(d < atkRange && m.atkCooldown<=0 && player.invTimer<=0){
        const dmg = Math.max(1, m.dmg - (armor.equipped?1:0));
        player.hp -= dmg;
        player.invTimer = 1.0;
        m.atkCooldown = m.isBoss ? 1.4 : 1.1;
        toast(m.isBoss ? 'The boss attacks!' : 'You got hit!');
        if(player.hp<=0){ gameOver(); }
      }
    });
  }

  let last = performance.now();
  function frameLoop(now){
    const dt = Math.min(0.05, (now-last)/1000);
    last = now;
    audioTick(dt); PIXMUSIC.play(...song());
    update(dt);
    render();
    requestAnimationFrame(frameLoop);
  }

  function update(dt){
    if(dialogueOpen){ actionPressed = false; return; }   // while chatting you can't move - just click
    if(cutscene){ updateCutscene(dt); actionPressed = false; return; }
    if(stormActive){
      stormTimer -= dt;
      if(stormTimer<=0){ endStorm(); }
      actionPressed = false;
      return;
    }
    if(anyOverlayOpen()){ actionPressed=false; return; }

    const kv = readKeyboardVec();
    let ix = kv.x || stickVec.x, iy = kv.y || stickVec.y;
    const mag = Math.hypot(ix,iy);
    if(mag>1){ ix/=mag; iy/=mag; }

    const speed = 62 * playerSpeedMultiplier * (player.onBoat ? 0.9 : 1);
    const moving = mag > 0.05;
    player.moving = moving;
    if(moving){
      if(Math.abs(ix) > Math.abs(iy)) player.facing = ix>0 ? 'right':'left';
      else player.facing = iy>0 ? 'down':'up';
      player.animTimer += dt;
      if(player.animTimer > 0.14){ player.animTimer=0; player.animFrame = 1-player.animFrame; }
    } else { player.animFrame = 0; }

    let grid, gw, gh;
    if(scene==='outside'){ grid=world; gw=WORLD_W; gh=WORLD_H; }
    else if(scene==='cave'){ grid=caveGrid; gw=IW; gh=IH; }
    else if(scene==='merchantFight'){ grid=merchantBossFloor.grid; gw=IW; gh=IH; }
    else if(scene==='hermitFight'){ grid=hermitFloor.grid; gw=IW; gh=IH; }
    else if(scene==='voidFight'){ grid=voidFloor.grid; gw=IW; gh=IH; }
    else { grid=floors[currentFloor].grid; gw=IW; gh=IH; }
    moveEntity(grid, gw, gh, player, ix*speed*dt, iy*speed*dt, scene==='outside' && player.onBoat);
    if(player.onBoat && boat){ boat.x = player.x; boat.y = player.y; }
    if(player.onBoat && player.moving){
      const nw = performance.now();
      if(!wake.length || nw - wake[wake.length-1].b > 70) wake.push({ x:player.x+8, y:player.y+13, b:nw });
    }

    if(player.invTimer>0) player.invTimer -= dt;
    if(slashEffect){ slashEffect.timer -= dt; if(slashEffect.timer<=0) slashEffect = null; }
    updateRespawns(dt);
    updateMerchant(dt);
    if(difficulty==='tester') refillTester();
    if(skillCd>0) skillCd -= dt;

    const ptx = Math.floor((player.x+8)/TILE), pty = Math.floor((player.y+8)/TILE);

    if(scene==='outside'){
      if(world[pty] && world[pty][ptx]===T.DOOR){ enterBuildingFloor(0,true); toast('You step into the ancient tower...'); }
      else if(world[pty] && world[pty][ptx]===T.CAVE_ENTRANCE){ enterCave(); toast('You venture into the dark cave...'); }
      if(actionPressed){ doActionOutside(); }
      checkStormTrigger();
    } else if(scene==='cave'){
      if(caveGrid[pty] && caveGrid[pty][ptx]===T.DOOR){ exitCaveToOutside(); toast('Back to the island'); }
      if(actionPressed){ doActionCave(); }
    } else if(scene==='inside'){
      const f = floors[currentFloor];
      const tile = f.grid[pty] ? f.grid[pty][ptx] : null;
      if(tile===T.DOOR){ enterOutside(false); toast('Back to the island'); }
      else if(tile===T.STAIRS_UP){ enterBuildingFloor(currentFloor+1,true); toast('Climbing up...'); }
      else if(tile===T.STAIRS_DOWN){ enterBuildingFloor(currentFloor-1,false); toast('Heading down...'); }
      else if(tile===T.VOID && voidFightState==='pending'){ say('unknown', 'DIE!', startVoidFight); }
      if(actionPressed){ doActionInside(f); }
      updateMonsters(f, dt);
    } else if(scene==='merchantFight'){
      if(actionPressed){ doActionInside(merchantBossFloor); }
      updateMonsters(merchantBossFloor, dt);
      updateMeteors(merchantBossFloor, dt);
      updateGas(merchantBossFloor, dt);
      updateSummons(merchantBossFloor, dt);
    } else if(scene==='hermitFight'){
      if(actionPressed){ doActionInside(hermitFloor); }
      updateMonsters(hermitFloor, dt);
      updateHermitAttacks(hermitFloor, dt);
    } else if(scene==='voidFight'){
      if(actionPressed){ doActionInside(voidFloor); }
      updateMonsters(voidFloor, dt);
      updateVoidAttacks(voidFloor, dt);
    }

    particles.forEach(p=>{ p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy += 60*dt; p.life -= dt; });
    particles = particles.filter(p=>p.life>0);

    actionPressed = false;
    refreshHUD();
  }

  /* ================= RENDER ================= */
  function drawMerchantFigure(px, py){
    ctx.fillStyle = '#1c1c22';
    ctx.fillRect(px+5, py+8, 6, 4);
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(px+4, py+2, 8, 7);
    ctx.fillStyle = '#1c1c22';
    ctx.fillRect(px+2, py+3, 3, 6);
    ctx.fillRect(px+11, py+3, 3, 6);
    ctx.fillStyle = '#c9b27a';
    ctx.fillRect(px+5, py-2, 6, 5);
    ctx.fillStyle = '#e8c04a';
    ctx.fillRect(px+3, py-5, 10, 2);
    ctx.fillStyle = '#d99a3a';
    ctx.fillRect(px+5, py-6, 6, 2);
  }

  function drawTile(type, px, py, gx, gy, t){
    switch(type){
      case T.WATER: {
        ctx.fillStyle = '#145a86';
        ctx.fillRect(px,py,TILE,TILE);
        const wob = Math.sin(t*2 + gx*0.7 + gy*0.4), wx = (gx*5+gy*3)%8, wy = (gx*7+gy*11)%9;
        ctx.fillStyle = '#104c74';
        ctx.fillRect(px+(wx+5)%12, py+(wy+8)%15, 4, 1); ctx.fillRect(px+(wx+1)%12, py+(wy+3)%15, 3, 1);
        if(wob>0.1){ ctx.fillStyle = '#2b7bab'; ctx.fillRect(px+wx+1,py+wy+3,2,1); ctx.fillRect(px+wx+3,py+wy+2,3,1); ctx.fillRect(px+wx+6,py+wy+3,2,1); }
        if(wob>0.75){ ctx.fillStyle = '#9fd3ee'; ctx.fillRect(px+wx+3,py+wy+2,2,1); }
        if(scene==='outside'){                                       // pixel foam along the beach
          const dry = (x,y)=>world[y] && world[y][x]!==undefined && world[y][x]!==T.WATER, f = Math.sin(t*1.6 + gx + gy) > 0 ? 1 : 2;
          for(const [c0,w] of [['#4fa3cf',f+1],['#dff4ff',f]]){
            ctx.fillStyle = c0;
            if(dry(gx,gy-1)) ctx.fillRect(px,py,TILE,w);
            if(dry(gx,gy+1)) ctx.fillRect(px,py+TILE-w,TILE,w);
            if(dry(gx-1,gy)) ctx.fillRect(px,py,w,TILE);
            if(dry(gx+1,gy)) ctx.fillRect(px+TILE-w,py,w,TILE);
          }
        }
        break;
      }
      case T.SAND: {
        ctx.tile(PIXL.tile('road', (gx*7+gy*13)%23, ['#e3c583','#c9a562','#f3dda6']), px, py);
        break;
      }
      case T.GRASS: {
        ctx.tile(PIXL.tile('grass', (gx*7+gy*13)%23, ['#48924a','#3b7d40','#62b45e','#f0c94a']), px, py);
        break;
      }
      case T.TREE: {
        drawTile(T.GRASS, px, py, gx, gy, t);
        ctx.outline(()=>{
          const R = (c,x,y,w,h)=>{ ctx.fillStyle = c; ctx.fillRect(px+x,py+y,w,h); };
          R('#5c3a22',6,10,4,5); R('#7d5231',7,10,1,5);
          R('#1f5e2c',3,-4,10,14); R('#1f5e2c',1,-1,14,9); R('#1f5e2c',2,-3,12,12);
          R('#2f7d38',3,-3,9,10); R('#2f7d38',2,-1,11,7);
          R('#3fa34d',4,-3,6,6); R('#3fa34d',3,-1,8,4); R('#3fa34d',9,4,2,1); R('#3fa34d',4,6,2,1);
          R('#74cf6c',5,-2,3,1); R('#74cf6c',4,-1,1,2); R('#74cf6c',8,1,1,1); R('#1f5e2c',8,4,1,1); R('#1f5e2c',5,5,1,1);
        }, '#12361b');
        break;
      }
      case T.ROCK: {
        drawTile(T.GRASS, px, py, gx, gy, t);
        ctx.outline(()=>{
          const R = (c,x,y,w,h)=>{ ctx.fillStyle = c; ctx.fillRect(px+x,py+y,w,h); };
          R('#5a5a62',2,7,12,7); R('#5a5a62',4,4,8,10); R('#5a5a62',3,5,10,9);
          R('#7d7d86',4,5,8,7); R('#7d7d86',2,8,9,3); R('#a4a4ae',4,5,5,2); R('#a4a4ae',3,7,3,2); R('#d5d5de',5,5,2,1);
          R('#48484f',9,8,1,2); R('#48484f',10,10,2,1); R('#48484f',6,11,2,1);
        }, '#232329');
        break;
      }
      case T.WALL: {
        ctx.tile(PIXL.tile('wood', (gx*7+gy*13)%23, ['#7a5230','#54361d','#96683f']), px, py);
        break;
      }
      case T.ROOF: {
        ctx.fillStyle = '#a5372a';
        ctx.fillRect(px,py,TILE,TILE);
        ctx.fillStyle = '#8a2a20';
        for(let r=0;r<4;r++){ ctx.fillStyle = '#6e1e17'; ctx.fillRect(px,py+r*4+3,TILE,1); for(let i=0;i<2;i++) ctx.fillRect(px+(i*8+(r%2?4:0)),py+r*4,1,3); ctx.fillStyle = '#c9503f'; for(let i=0;i<2;i++) ctx.fillRect(px+(i*8+(r%2?4:0)+1)%16,py+r*4,5,1); }
        break;
      }
      case T.DOOR: {
        ctx.fillStyle = '#241a10';
        ctx.fillRect(px,py,TILE,TILE);
        ctx.fillStyle = '#3a2a18';
        ctx.fillRect(px+3,py+2,10,14);
        break;
      }
      case T.FLOOR: {
        ctx.tile(PIXL.tile('stone', (gx*7+gy*13)%23, (gx+gy)%2===0 ? ['#4a4a55','#3a3a44','#595966'] : ['#454550','#363640','#53535f']), px, py);
        break;
      }
      case T.IWALL: {
        ctx.tile(PIXL.tile('brick', (gx*7+gy*13)%23, ['#2b2b35','#17171c','#3a3a47']), px, py);
        break;
      }
      case T.CHEST: {
        drawTile(scene==='outside' ? T.SAND : T.FLOOR, px, py, gx, gy, t);
        ctx.outline(()=>{
        ctx.fillStyle = '#6b4a22';
        ctx.fillRect(px+2,py+6,12,8);
        ctx.fillStyle = '#e8c04a';
        ctx.fillRect(px+2,py+9,12,2);
        });
        break;
      }
      case T.CHEST_OPEN: {
        drawTile(scene==='outside' ? T.SAND : T.FLOOR, px, py, gx, gy, t);
        ctx.outline(()=>{
        ctx.fillStyle = '#4a3418';
        ctx.fillRect(px+2,py+9,12,5);
        ctx.fillStyle = '#8a6a34';
        ctx.fillRect(px+2,py+5,12,3);
        ctx.fillStyle = '#f4d876';
        ctx.fillRect(px+6,py+8,4,3);
        });
        break;
      }
      case T.STAIRS_UP: {
        ctx.fillStyle = ((gx+gy)%2===0) ? '#55555f' : '#505058';
        ctx.fillRect(px,py,TILE,TILE);
        ctx.fillStyle = '#d8d0a8';
        for(let i=0;i<4;i++) ctx.fillRect(px+2, py+12-i*3, 12, 2);
        break;
      }
      case T.STAIRS_DOWN: {
        ctx.fillStyle = '#2c2c33';
        ctx.fillRect(px,py,TILE,TILE);
        ctx.fillStyle = '#17171c';
        ctx.fillRect(px+3,py+3,10,10);
        break;
      }
      case T.CAVE_ENTRANCE: {
        ctx.fillStyle = '#5a5a5e';
        ctx.fillRect(px,py,TILE,TILE);
        ctx.fillStyle = '#0c0c0e';
        ctx.beginPath();
        ctx.ellipse(px+8,py+10,6,7,0,0,Math.PI*2);
        ctx.fill();
        break;
      }
      case T.CAVE_FLOOR: {
        ctx.tile(PIXL.tile('road', (gx*7+gy*13)%23, ['#37332d','#29251f','#47423a']), px, py);
        break;
      }
      case T.CAVE_WALL: {
        ctx.tile(PIXL.tile('brick', (gx*7+gy*13)%23, ['#26221d','#14110e','#3a342c']), px, py);
        break;
      }
      case T.CAVE_ORE: {
        drawTile(T.CAVE_FLOOR, px, py, gx, gy, t);
        ctx.outline(()=>{
        ctx.fillStyle = '#7c8ba3';
        ctx.fillRect(px+4,py+5,8,7);
        ctx.fillStyle = '#b9c7dc';
        ctx.fillRect(px+5,py+6,3,3);
        ctx.fillRect(px+9,py+9,2,2);
        });
        break;
      }
      case T.SMITH: {
        drawTile(T.GRASS, px, py, gx, gy, t);
        ctx.outline(()=>{
        ctx.fillStyle = '#2b2b33'; ctx.fillRect(px+8, py+11, 7, 3); ctx.fillRect(px+10, py+14, 3, 2);   // anvil
        ctx.fillStyle = '#2e9e5b'; ctx.fillRect(px+2, py+11, 2, 4); ctx.fillRect(px+5, py+11, 2, 4);   // legs
        ctx.fillStyle = '#2a5fd0'; ctx.fillRect(px+1, py+4, 7, 7);                                      // tunic
        ctx.fillStyle = '#f0c48a'; ctx.fillRect(px+2, py, 5, 4);                                       // head
        const sw = Math.sin(t*6) > 0.4 ? -3 : 0;
        ctx.fillStyle = '#5b3a1e'; ctx.fillRect(px+8, py+3+sw, 2, 6); ctx.fillRect(px+7, py+2+sw, 6, 3);   // hammer
        });
        break;
      }
      case T.HOLE: {
        drawTile(T.SAND, px, py, gx, gy, t);
        ctx.fillStyle = '#2a1f14'; ctx.fillRect(px+3, py+5, 10, 7); ctx.fillRect(px+5, py+3, 6, 11);
        ctx.fillStyle = '#000'; ctx.fillRect(px+5, py+6, 6, 5);
        break;
      }
      case T.STONE_O: {
        drawTile(T.FLOOR, px, py, gx, gy, t);
        ctx.outline(()=>{
        const sh = Math.sin(t*5) > 0.6;
        ctx.fillStyle = '#e8821e'; ctx.fillRect(px+4, py+4, 8, 8); ctx.fillRect(px+6, py+2, 4, 12);
        ctx.fillStyle = sh ? '#fff3c4' : '#ffc66e'; ctx.fillRect(px+6, py+5, 3, 3);
        });
        break;
      }
      case T.FISHER: {
        drawTile(T.GRASS, px, py, gx, gy, t);
        ctx.outline(()=>{
        ctx.fillStyle = '#5b3a1e'; ctx.fillRect(px+2, py+11, 2, 4); ctx.fillRect(px+5, py+11, 2, 4);   // legs
        ctx.fillStyle = '#e07a2f'; ctx.fillRect(px+1, py+4, 7, 7);                                      // tunic
        ctx.fillStyle = '#f0c48a'; ctx.fillRect(px+2, py+1, 5, 3);                                      // head
        ctx.fillStyle = '#f2d24a'; ctx.fillRect(px+0, py, 9, 2); ctx.fillRect(px+2, py-2, 5, 2);        // straw hat
        ctx.fillStyle = '#9ad0ff'; ctx.fillRect(px+10, py+7+Math.round(Math.sin(t*3)), 4, 2);          // fish on a line
        });
        break;
      }
      case T.MERCHANT: {
        drawTile(T.GRASS, px, py, gx, gy, t);
        ctx.outline(()=>{
        // little boat-shaped stall (pointed prow, like a docked rowboat)
        ctx.fillStyle = '#7a4d26';
        ctx.fillRect(px+0, py+10, 16, 5);
        ctx.fillStyle = '#e8c04a';
        ctx.fillRect(px+6, py+10, 4, 5);
        ctx.fillStyle = '#5b3a1e';
        ctx.beginPath();
        ctx.moveTo(px+0, py+11);
        ctx.lineTo(px-3, py+12.5);
        ctx.lineTo(px+0, py+15);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#b07a3e';
        ctx.fillRect(px+0, py+10, 16, 1);
        if(merchantPresent){
          drawMerchantFigure(px, py);
          const bob = Math.sin(t*2)*2;
          ctx.fillStyle = '#e8c04a';
          ctx.fillRect(px+7, py-13+bob, 2, 5);
          ctx.fillRect(px+7, py-7+bob, 2, 2);
        } else {
          ctx.fillStyle = 'rgba(0,0,0,0.35)';
          ctx.fillRect(px+2, py+4, 12, 5);
        }
        });
        break;
      }
      case T.VOID: {
        drawTile(T.FLOOR, px, py, gx, gy, t);
        const pulse = 6.5 + Math.sin(t*3)*1;
        ctx.fillStyle = 'rgba(120,40,200,0.28)';
        ctx.beginPath(); ctx.arc(px+8, py+8, 9, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#050308';
        ctx.beginPath(); ctx.arc(px+8, py+8, pulse, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = 'rgba(190,100,255,0.9)';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(px+8, py+8, pulse, 0, Math.PI*2); ctx.stroke();
        for(let i=0;i<4;i++){
          const a = t*2 + i*Math.PI/2;
          ctx.fillStyle = '#d9a8ff';
          ctx.fillRect(px+8+Math.cos(a)*4.5-0.5, py+8+Math.sin(a)*4.5-0.5, 1, 1);
        }
        break;
      }
      case T.QUESTGIVER: {
        drawTile(T.CAVE_FLOOR, px, py, gx, gy, t);
        ctx.outline(()=>{
        const bob = Math.sin(t*1.5)*1;
        ctx.fillStyle = 'rgba(80,170,255,0.16)';
        ctx.beginPath();
        ctx.ellipse(px+8, py+8, 7.5, 8.5, 0, 0, Math.PI*2);
        ctx.fill();
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#3a9bff';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(px+8, py+6.8+bob); ctx.lineTo(px+8, py+11.5+bob);
        ctx.moveTo(px+8, py+8+bob);   ctx.lineTo(px+4, py+10.5+bob);
        ctx.moveTo(px+8, py+8+bob);   ctx.lineTo(px+12, py+10+bob);
        ctx.moveTo(px+8, py+11.5+bob); ctx.lineTo(px+5, py+15.5+bob);
        ctx.moveTo(px+8, py+11.5+bob); ctx.lineTo(px+11, py+15.5+bob);
        ctx.stroke();
        ctx.fillStyle = '#3a9bff';
        ctx.strokeStyle = '#1f6fc9';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(px+8, py+3.6+bob, 3.4, 0, Math.PI*2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0d2d55';
        ctx.fillRect(px+6.4, py+2.6+bob, 1, 1.4);
        ctx.fillRect(px+8.8, py+2.6+bob, 1, 1.4);
        ctx.strokeStyle = '#0d2d55';
        ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.arc(px+8, py+4+bob, 1.8, 0.15*Math.PI, 0.85*Math.PI); ctx.stroke();
        ctx.restore();
        });
        break;
      }
    }
  }

  function drawBoat(px, py, t, showArrow){ ctx.outline(()=>drawBoat0(px, py, t, showArrow)); }
  function drawBoat0(px, py, t, showArrow){
    const bob = Math.round(Math.sin(t*3));
    py += bob;
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(px+1, py+14, 14, 1);
    ctx.fillStyle = '#5b3a1e'; ctx.fillRect(px+2, py+11, 12, 3);
    ctx.fillStyle = '#7a4d26'; ctx.fillRect(px+1, py+9, 14, 3);
    ctx.fillStyle = '#b07a3e'; ctx.fillRect(px+1, py+9, 14, 1);
    ctx.fillStyle = '#5b3a1e'; ctx.fillRect(px, py+8, 2, 2); ctx.fillRect(px+14, py+8, 2, 2);
    if(showArrow){
      const ab = Math.round(Math.sin(t*4)*2);
      ctx.fillStyle = '#e8c04a';
      ctx.fillRect(px+6, py-5+ab, 4, 2);
      ctx.fillRect(px+7, py-3+ab, 2, 2);
    }
  }
  function drawBoatRim(px, py, t){
    const bob = Math.round(Math.sin(t*3));
    py += bob;
    ctx.fillStyle = '#7a4d26'; ctx.fillRect(px+1, py+10, 14, 3);
    ctx.fillStyle = '#b07a3e'; ctx.fillRect(px+1, py+10, 14, 1);
    ctx.fillStyle = '#5b3a1e'; ctx.fillRect(px+2, py+13, 12, 2);
  }

  function drawPlayer(px, py){
    const bob = player.moving && player.animFrame===1 ? 1 : 0;
    ctx.save();
    ctx.outline(()=>drawPlayerOn(ctx, px, py, bob, player.facing==='left', player.invTimer>0 && Math.floor(player.invTimer*12)%2===0, armor.equipped));
    ctx.restore();
  }
  function drawPlayerOn(g, px, py, bob, flip, ghost, armored){
    g.save();
    if(flip){ g.translate(px+16, py); g.scale(-1,1); px=0; py=0; } else { g.translate(px,py); px=0; py=0; }
    if(ghost){ g.globalAlpha = 0.35; }
    if(SKIN.wings){                                              // wings (any colour)
      g.fillStyle = SKIN.wing;
      const fl = bob ? 1 : 0;
      g.fillRect(px-4, py+2-fl, 4, 6); g.fillRect(px-6, py+0-fl, 3, 4); g.fillRect(px-3, py+7, 3, 3);
    }
    g.fillStyle = SKIN.pants;
    g.fillRect(px+4, py+11-bob, 3, 5+bob);
    g.fillRect(px+9, py+11+bob, 3, 5-bob);
    g.fillStyle = SKIN.shirt;
    g.fillRect(px+3, py+5, 10, 7);
    if(SKIN.flame){                                              // "Big Update" shirt: flames
      g.fillStyle = '#ff7a1a'; g.fillRect(px+4, py+10, 2, 2); g.fillRect(px+7, py+8, 2, 4); g.fillRect(px+10, py+9, 2, 3);
      g.fillStyle = '#ffd23a'; g.fillRect(px+7, py+10, 2, 2);
    }
    if(armored){
      g.fillStyle = 'rgba(150,155,165,0.85)';
      g.fillRect(px+3, py+5, 10, 4);
    }
    g.fillStyle = SKIN.skin;
    g.fillRect(px+4, py, 8, 6);
    g.fillStyle = SKIN.hair;
    g.fillRect(px+3, py-1, 10, 3);
    if(SKIN.horns){                                              // Dominus Venori (first version): horned cap
      g.fillStyle = '#15151c'; g.fillRect(px+3, py-2, 10, 3);
      g.fillStyle = '#2a4bd0'; g.fillRect(px+4, py-1, 8, 1);
      g.fillStyle = '#ffffff'; g.fillRect(px+3, py-6, 2, 4); g.fillRect(px+11, py-6, 2, 4); g.fillRect(px+4, py-6, 1, 1); g.fillRect(px+11, py-6, 1, 1);
    }
    g.fillStyle = '#2a2018';
    g.fillRect(px+9, py+3, 2, 2);
    g.fillStyle = SKIN.backpack;
    g.fillRect(px, py+6, 3, 5);
    if(SKIN.bat){                                                // "Club Workshade" bat in the backpack
      g.fillStyle = '#c98a4b'; g.fillRect(px+1, py+1, 2, 6);
      g.fillStyle = '#7a4a20'; g.fillRect(px+1, py+6, 2, 1);
    }
    g.restore();
    g.globalAlpha = 1;
  }

  function drawMonster(m){ if(m.alive) ctx.outline(()=>drawMonster0(m)); }
  function drawMonster0(m){
    if(!m.alive) return;
    const squish = Math.sin(m.phase)*1.2;
    const w = m.w+4, h = m.h - squish;
    const px = m.x-2, py = m.y + squish;
    const hurt = m.hurtTimer>0;

    if(m.isSpider){ drawSpiderCola(m); return; }
    if(m.isHermit){ drawHermit(m); return; }
    if(m.isVoidBoss || m.isFusedBoss){ drawVoidBoss(m); return; }

    if(m.isMerchant){
      const lift = m.airborne ? 15 + Math.sin(m.phase*0.8)*3 : 0;
      const pyA = py - lift;
      const cx2 = m.x+m.w/2, cy2 = m.y+m.h/2-lift;
      if(m.airborne){
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.ellipse(m.x+m.w/2, m.y+m.h+1, w/2-2, 4, 0, 0, Math.PI*2);
        ctx.fill();
      }
      ctx.fillStyle = m.airborne ? 'rgba(110,190,70,0.18)' : 'rgba(192,57,43,0.18)';
      ctx.beginPath();
      ctx.ellipse(cx2, cy2, w/2+8, h/2+8, 0, 0, Math.PI*2);
      ctx.fill();
      ctx.strokeStyle = hurt ? '#ffffff' : '#141414';
      ctx.lineWidth = 1.5;
      const legs = [-1.1,-0.7,-0.3,0.3,0.7,1.1];
      legs.forEach(a=>{
        const wig = Math.sin(m.phase*2+a)*2;
        const lx = cx2 + Math.sin(a)*(w/2+9), ly = m.y+h-3-lift+Math.cos(a)*3+wig;
        const kx = cx2 + Math.sin(a)*(w/2-2), ky = m.y+h-6-lift;
        ctx.beginPath();
        ctx.moveTo(cx2, m.y+h-5-lift);
        ctx.lineTo(kx, ky);
        ctx.lineTo(lx, ly);
        ctx.stroke();
      });
      const canColor = m.airborne ? (hurt?'#ffffff':'#6fae4a') : (hurt?'#ffffff':'#c9822e');
      const canDark = m.airborne ? (hurt?'#f0f0f0':'#4d8a32') : (hurt?'#f0f0f0':'#a9681a');
      ctx.fillStyle = canColor;
      ctx.fillRect(px+5, pyA-1, w-10, h);
      ctx.fillStyle = canDark;
      ctx.fillRect(px+5, pyA-1, w-10, 3);
      ctx.fillStyle = hurt ? '#e6e6ea' : (m.airborne ? '#3a6b28' : '#9a3a2a');
      ctx.fillRect(px+5, pyA+h/2-2, w-10, 4);
      ctx.fillStyle = '#c7c7cf';
      ctx.fillRect(px+5, pyA-5, w-10, 4);
      ctx.fillStyle = '#9a9aa2';
      ctx.fillRect(px+5, pyA-5, w-10, 1);
      ctx.fillStyle = m.airborne ? '#9fe066' : '#ff5a3c';
      ctx.fillRect(px+7, pyA+3, 2, 2);
      ctx.fillRect(px+w-11, pyA+3, 2, 2);
      const barW = 32;
      ctx.fillStyle = '#2a1010';
      ctx.fillRect(m.x+m.w/2-barW/2, m.y-13-lift, barW, 4);
      ctx.fillStyle = '#c0392b';
      ctx.fillRect(m.x+m.w/2-barW/2, m.y-13-lift, barW*Math.max(0,m.hp/m.maxHp), 4);
      return;
    }

    const baseColor = m.isBoss ? (hurt?'#ffffff':'#8a1f1f') : (m.isGreen ? (hurt?'#ffffff':'#3f9a4a') : (hurt?'#ffffff':'#6a3fb0'));
    const hiColor = m.isBoss ? (hurt?'#f0f0f0':'#b23a2a') : (m.isGreen ? (hurt?'#f0f0f0':'#5fbf5f') : (hurt?'#f0f0f0':'#8a5fd0'));
    if(m.isBoss){
      ctx.fillStyle = 'rgba(192,57,43,0.18)';
      ctx.beginPath();
      ctx.ellipse(m.x+m.w/2, m.y+m.h/2, w/2+6, h/2+6, 0, 0, Math.PI*2);
      ctx.fill();
      ctx.fillStyle = hiColor;
      ctx.fillRect(px+3,py-4,3,5);
      ctx.fillRect(px+w-7,py-4,3,5);
    }
    ctx.fillStyle = baseColor;
    ctx.fillRect(px, py+3, w, h-3);
    ctx.fillStyle = hiColor;
    ctx.fillRect(px+2, py, w-4, 5);
    ctx.fillStyle = '#1a1020';
    ctx.fillRect(px+3, py+5, 2, 2);
    ctx.fillRect(px+w-6, py+5, 2, 2);

    if(m.isBoss){
      const barW = 30;
      ctx.fillStyle = '#2a1010';
      ctx.fillRect(m.x+m.w/2-barW/2, m.y-11, barW, 4);
      ctx.fillStyle = '#c0392b';
      ctx.fillRect(m.x+m.w/2-barW/2, m.y-11, barW*Math.max(0,m.hp/m.maxHp), 4);
    } else {
      for(let i=0;i<m.maxHp;i++){
        ctx.fillStyle = i<m.hp ? '#c0392b' : '#3a2020';
        ctx.fillRect(m.x+i*5, m.y-6, 3, 3);
      }
    }
  }

  function render(){
    ctx.fillStyle = '#000';
    ctx.fillRect(0,0,CVW,CVH);

    if(scene==='title' || scene==='gameover') return;
    if(cutscene){ renderCutscene(); return; }

    const t = performance.now()/1000;

    if(scene==='outside'){
      camX = Math.max(0, Math.min(player.x+8 - CVW/2, WORLD_W*TILE - CVW));
      camY = Math.max(0, Math.min(player.y+8 - CVH/2, WORLD_H*TILE - CVH));
      camX = Math.round(camX); camY = Math.round(camY);
      const startTx = Math.floor(camX/TILE), startTy = Math.floor(camY/TILE);
      const offX = -(camX - startTx*TILE), offY = -(camY - startTy*TILE);
      for(let ty=startTy; ty<=startTy+VH+1; ty++){
        for(let tx=startTx; tx<=startTx+VW+1; tx++){
          if(tx<0||ty<0||tx>=WORLD_W||ty>=WORLD_H) continue;
          const px = (tx-startTx)*TILE+offX, py = (ty-startTy)*TILE+offY;
          if(px<-TILE||py<-TILE||px>CVW||py>CVH) continue;
          drawTile(world[ty][tx], px, py, tx, ty, t);
        }
      }
      particles.forEach(p=>{ ctx.fillStyle = p.color; ctx.fillRect(p.x-camX, p.y-camY, 2, 2); });
      if(boat && !player.onBoat) drawBoat(boat.x-camX, boat.y-camY, t, true);
      if(merchantBoat){
        drawBoat(merchantBoat.x-camX, merchantBoat.y-camY, t, false);
        ctx.outline(()=>drawMerchantFigure(merchantBoat.x-camX, merchantBoat.y-camY-3));
        drawBoatRim(merchantBoat.x-camX, merchantBoat.y-camY, t);
      }
      { // white trail left behind a moving boat
        const nw = performance.now();
        for(let i=wake.length-1;i>=0;i--){
          const age = (nw - wake[i].b) / 900;
          if(age >= 1){ wake.splice(i,1); continue; }
          ctx.strokeStyle = 'rgba(255,255,255,'+(0.7*(1-age)).toFixed(2)+')'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.ellipse(wake[i].x-camX, wake[i].y-camY, 2+age*5, 1+age*2.5, 0, 0, Math.PI*2); ctx.stroke();
        }
      }
      if(player.onBoat){
        { // the boat floats on a white circle
          const bx = player.x-camX+8, by = player.y-camY+13 + Math.round(Math.sin(t*3));
          ctx.strokeStyle = 'rgba(255,255,255,'+(0.65+0.25*Math.sin(t*4)).toFixed(2)+')'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.ellipse(bx, by, 12, 5, 0, 0, Math.PI*2); ctx.stroke();
        }
        drawBoat(player.x-camX, player.y-camY, t, false);
        drawPlayer(player.x-camX, player.y-camY-3);
        drawBoatRim(player.x-camX, player.y-camY, t);
      } else {
        drawPlayer(Math.round(player.x)-camX, Math.round(player.y)-camY);
      }
      if(fishCast){ // thrown line, bobber and the white circle where it landed
        const age = performance.now() - fishCast.t0;
        const sx = player.x+8-camX, sy = player.y+4-camY, tx2 = fishCast.x-camX, ty2 = fishCast.y-camY;
        const k = Math.min(1, age/300);
        const bx = sx+(tx2-sx)*k, by = sy+(ty2-sy)*k - Math.sin(k*Math.PI)*14;
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo((sx+bx)/2, Math.max(sy,by)+(k<1?0:5), bx, by); ctx.stroke();
        if(k >= 1){
          ctx.beginPath(); ctx.ellipse(bx, by+1, 5, 3, 0, 0, Math.PI*2); ctx.stroke();            // the little white circle
          const ph = (age/900) % 1;
          ctx.strokeStyle = 'rgba(255,255,255,'+(0.8*(1-ph)).toFixed(2)+')';
          ctx.beginPath(); ctx.ellipse(bx, by+1, 5+ph*6, 3+ph*3.5, 0, 0, Math.PI*2); ctx.stroke();  // spreading ripple
        }
        ctx.fillStyle = '#e8453c'; ctx.fillRect(bx-1, by-1, 3, 3);
      }
      if(slashEffect && slashEffect.space==='outside') drawSlash(slashEffect.x-camX, slashEffect.y-camY, slashEffect);
    } else if(scene==='cave'){
      for(let ty=0; ty<IH; ty++){
        for(let tx=0; tx<IW; tx++){
          drawTile(caveGrid[ty][tx], tx*TILE, ty*TILE, tx, ty, t);
        }
      }
      particles.forEach(p=>{ ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, 2, 2); });
      drawPlayer(player.x, player.y);
    } else if(scene==='inside'){
      const f = floors[currentFloor];
      for(let ty=0; ty<IH; ty++){
        for(let tx=0; tx<IW; tx++){
          drawTile(f.grid[ty][tx], tx*TILE, ty*TILE, tx, ty, t);
        }
      }
      f.monsters.forEach(m=>drawMonster(m));
      drawPlayer(player.x, player.y);
      if(slashEffect && slashEffect.space==='inside') drawSlash(slashEffect.x, slashEffect.y, slashEffect);
    } else if(scene==='merchantFight'){
      const f = merchantBossFloor;
      for(let ty=0; ty<IH; ty++){
        for(let tx=0; tx<IW; tx++){
          drawTile(f.grid[ty][tx], tx*TILE, ty*TILE, tx, ty, t);
        }
      }
      drawGasCloud(f);
      f.monsters.forEach(m=>drawMonster(m));
      drawMeteors(f);
      drawPlayer(player.x, player.y);
      if(slashEffect && slashEffect.space==='inside') drawSlash(slashEffect.x, slashEffect.y, slashEffect);
    } else if(scene==='voidFight'){
      const f = voidFloor;
      const shaking = f.nuke && f.nuke.state==='blast' && f.nuke.t<0.7;
      if(shaking){ ctx.save(); ctx.translate((Math.random()-0.5)*4, (Math.random()-0.5)*4); }
      drawVoidArenaBG(f, t);
      if(f.holeX!==undefined) drawHole(f.holeX, f.holeY, 20, 0, 0.95);
      drawSpikes(f);
      drawPillars(f, 'ground');
      drawFire(f);
      drawNukeGround(f);
      drawSwords(f, 'ground');
      drawMeteors(f);
      f.monsters.forEach(m=>drawMonster(m));
      drawPlayer(player.x, player.y);
      drawPillars(f, 'air');
      drawSwords(f, 'air');
      particles.forEach(p=>{ ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, 2, 2); });
      if(slashEffect && slashEffect.space==='inside') drawSlash(slashEffect.x, slashEffect.y, slashEffect);
      if(shaking) ctx.restore();
      drawNukeAir(f);
    } else if(scene==='hermitFight'){
      const f = hermitFloor;
      const shaking = f.nuke && f.nuke.state==='blast' && f.nuke.t<0.7;
      if(shaking){ ctx.save(); ctx.translate((Math.random()-0.5)*4, (Math.random()-0.5)*4); }
      for(let ty=0; ty<IH; ty++){
        for(let tx=0; tx<IW; tx++){
          drawTile(f.grid[ty][tx], tx*TILE, ty*TILE, tx, ty, t);
        }
      }
      drawFire(f);
      drawNukeGround(f);
      drawSwords(f, 'ground');
      f.monsters.forEach(m=>drawMonster(m));
      drawPlayer(player.x, player.y);
      drawSwords(f, 'air');
      particles.forEach(p=>{ ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, 2, 2); });
      if(slashEffect && slashEffect.space==='inside') drawSlash(slashEffect.x, slashEffect.y, slashEffect);
      if(shaking) ctx.restore();
      drawNukeAir(f);
    }

    if(stormActive){
      ctx.fillStyle = 'rgba(5,8,15,0.55)';
      ctx.fillRect(0,0,CVW,CVH);
      ctx.strokeStyle = 'rgba(180,200,255,0.5)';
      ctx.lineWidth = 1;
      for(let i=0;i<40;i++){
        const rx = (i*37 + (t*260)%CVW) % CVW;
        const ry = (i*53 + (t*400)%CVH) % CVH;
        ctx.beginPath();
        ctx.moveTo(rx,ry);
        ctx.lineTo(rx-4,ry+10);
        ctx.stroke();
      }
      if(Math.sin(t*13) > 0.96){
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(0,0,CVW,CVH);
      }
    }
  }

  /* ================= MUSIC: which song where ================= */
  function song(){
    if(scene==='title') return ['desert_king', 0.8];
    if(scene==='gameover') return [''];
    if(cutscene) return cutscene.id==='phase1End' ? (cutscene.t<1.6 ? ['void_emperor'] : cutscene.t>7 ? ['final_stand'] : ['']) : (cutscene.t<1.6 ? ['final_stand'] : cutscene.t<FINAL_TBC_AT ? [''] : ['everyone_goes_home', 0.9]);
    if(stormOverlayOpen) return ['everyone_goes_home', 0.9];
    if(fishOpen) return ['the_lake_that_hums', 0.9];
    if(shopOpen || smithOpen) return ['shopkeeper_is_asleep', 0.8];
    if(scene==='merchantFight') return ['trickster'];
    if(scene==='hermitFight') return ['frozen_duel'];
    if(scene==='voidFight') return [voidFloor && voidFloor.phase===2 ? 'final_stand' : 'void_emperor'];
    if(scene==='inside') return [['angry_envelope', 'knight_of_loose_change', 'iron_colossus'][currentFloor], 0.9];
    if(stormActive) return ['storm_rider'];
    if(scene==='cave') return ['snowfall_save_point', 0.8];
    return player.onBoat ? ['storm_rider', 0.8] : ['desert_king', 0.7];
  }

  /* ================= AUDIO: ocean waves (generated live, no sound files) ================= */
  const audio = { ctx:null, master:null, sceneGain:null, sceneFilter:null, muted:false, acc:0 };
  let waterDist = null, waterDistMax = 6;     // distance (in tiles) from every tile to the nearest water, and how deep inland this island goes
  function computeWaterDist(){
    waterDist = makeGrid(WORLD_W, WORLD_H, 99);
    const q = [];
    for(let y=0;y<WORLD_H;y++) for(let x=0;x<WORLD_W;x++) if(world[y][x]===T.WATER){ waterDist[y][x] = 0; q.push([x,y]); }
    for(let i=0;i<q.length;i++){
      const x = q[i][0], y = q[i][1], d = waterDist[y][x];
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(dd=>{
        const nx = x+dd[0], ny = y+dd[1];
        if(nx<0||ny<0||nx>=WORLD_W||ny>=WORLD_H) return;
        if(waterDist[ny][nx] > d+1){ waterDist[ny][nx] = d+1; q.push([nx,ny]); }
      });
    }
    waterDistMax = 6;
    for(let y=0;y<WORLD_H;y++) for(let x=0;x<WORLD_W;x++) if(waterDist[y][x]<99 && waterDist[y][x]>waterDistMax) waterDistMax = waterDist[y][x];
  }
  function initAudio(){
    if(audio.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return;
    try{
      const ac = new AC();
      audio.ctx = ac;
      audio.master = ac.createGain();
      audio.master.gain.value = audio.muted ? 0 : 1;
      audio.master.connect(ac.destination);
      audio.sceneGain = ac.createGain(); audio.sceneGain.gain.value = 0; audio.sceneGain.connect(audio.master);
      audio.sceneFilter = ac.createBiquadFilter(); audio.sceneFilter.type = 'lowpass'; audio.sceneFilter.frequency.value = 18000;
      audio.sceneFilter.connect(audio.sceneGain);

      const noise = (kind)=>{
        const sr = ac.sampleRate, len = Math.floor(sr*8), fade = Math.floor(sr*0.3);
        const buf = ac.createBuffer(1, len, sr), d = buf.getChannelData(0);
        let last = 0, peak = 0;
        for(let i=0;i<len;i++){
          const w = Math.random()*2-1;
          if(kind==='brown'){ last = (last + 0.02*w)/1.02; d[i] = last; } else d[i] = w;
          if(Math.abs(d[i])>peak) peak = Math.abs(d[i]);
        }
        const k = 0.8/(peak||1);
        for(let i=0;i<len;i++) d[i] *= k;
        for(let i=0;i<fade;i++){ const a = i/fade; d[i] = d[i]*a + d[len-fade+i]*(1-a); }   // seamless loop
        const src = ac.createBufferSource();
        src.buffer = buf; src.loop = true; src.loopStart = 0; src.loopEnd = (len-fade)/sr;
        src.start(0, Math.random()*5);
        return src;
      };
      const lfo = (hz, startAt)=>{ const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = hz; o.start(startAt||0); return o; };
      const scaled = (osc, depth, param)=>{ const g = ac.createGain(); g.gain.value = depth; osc.connect(g); g.connect(param); };

      // layer 1: the deep swell breathing in and out
      const swellFilter = ac.createBiquadFilter(); swellFilter.type = 'lowpass'; swellFilter.frequency.value = 700;
      const swellGain = ac.createGain(); swellGain.gain.value = 0.5;
      noise('brown').connect(swellFilter); swellFilter.connect(swellGain); swellGain.connect(audio.sceneFilter);
      const wave1 = lfo(0.085), wave2 = lfo(0.053);               // ~12 s and ~19 s: the waves never repeat exactly
      scaled(wave1, 0.24, swellGain.gain); scaled(wave2, 0.08, swellGain.gain);   // never fully silent: min 0.18, max 0.82
      scaled(wave1, 500, swellFilter.frequency);

      // layer 2: the foam, hissing as each wave crashes and washes back
      const foamHP = ac.createBiquadFilter(); foamHP.type = 'highpass'; foamHP.frequency.value = 900;
      const foamLP = ac.createBiquadFilter(); foamLP.type = 'lowpass'; foamLP.frequency.value = 5200;
      const foamGain = ac.createGain(); foamGain.gain.value = 0;
      noise('white').connect(foamHP); foamHP.connect(foamLP); foamLP.connect(foamGain); foamGain.connect(audio.sceneFilter);
      const crest = lfo(0.085, ac.currentTime + 1.6);              // the crash arrives just after the swell peaks
      const shaper = ac.createWaveShaper();
      const curve = new Float32Array(256);
      for(let i=0;i<256;i++){ const x = i/255*2-1; curve[i] = x>0 ? x*x : 0; }
      shaper.curve = curve;
      crest.connect(shaper);
      const foamDepth = ac.createGain(); foamDepth.gain.value = 0.2;
      shaper.connect(foamDepth); foamDepth.connect(foamGain.gain);
    }catch(e){ audio.ctx = null; }
  }
  function unlockAudio(){
    initAudio();
    if(audio.ctx && audio.ctx.state==='suspended') audio.ctx.resume();
  }
  function toggleMute(){
    audio.muted = !audio.muted; PIXMUSIC.set(SET.music, audio.muted);
    document.getElementById('muteBtn').textContent = audio.muted ? '🔇' : '🔊';
    if(audio.ctx) audio.master.gain.setTargetAtTime(audio.muted ? 0 : 1, audio.ctx.currentTime, 0.08);
  }
  // louder at the shore and out at sea, quieter inland, muffled in the cave and tower, silent in fights and cutscenes
  function audioTick(dt){
    if(!audio.ctx) return;
    audio.acc += dt;
    if(audio.acc < 0.2) return;
    audio.acc = 0;
    let level = 0, cutoff = 18000;
    if(!cutscene){
      if(scene==='outside'){
        if(player.onBoat) level = 1.0;
        else {
          const tx = Math.floor((player.x+8)/TILE), ty = Math.floor((player.y+9)/TILE);
          const d = (waterDist && waterDist[ty] && waterDist[ty][tx]!==undefined) ? waterDist[ty][tx] : 12;
          level = 0.3 + 0.7*(1 - clamp01((d-1)/(waterDistMax-1)));   // loud at the shore, 30% in the middle of the island
        }
      } else if(scene==='cave'){ level = 0.12; cutoff = 600; }
      else if(scene==='inside'){ level = 0.1; cutoff = 500; }
    }
    const t = audio.ctx.currentTime;
    audio.sceneGain.gain.setTargetAtTime(level, t, 0.6);
    audio.sceneFilter.frequency.setTargetAtTime(cutoff, t, 0.6);
  }
  ['pointerdown','touchend','keydown'].forEach(ev=>window.addEventListener(ev, unlockAudio, {passive:true}));
  if(document.addEventListener){
    document.addEventListener('visibilitychange', ()=>{
      if(!audio.ctx) return;
      if(document.hidden) audio.ctx.suspend(); else audio.ctx.resume();
    });
  }
  document.getElementById('muteBtn').addEventListener('pointerdown', (e)=>{ e.stopPropagation(); toggleMute(); });

  /* ================= INIT ================= */
  buildDifficultyCards();
  restore();
  genIsland();
  computeWaterDist();
  genCave();
  floors = [genFloor(0), genFloor(1), genFloor(2)];
  currentFloor = 0;
  refreshHUD();
  fitCanvas();

  /* ================= PLAYER ACCOUNT: save everything, load everything ================= */
  function snapshot(){
    if(scene==='gameover' && livesLeft<=0) return { data:'', status:'Chapter 1: game over', look:JSON.stringify({SKIN,OWN,SET}) };
    if(!['outside','cave','inside'].includes(scene) || cutscene || player.hp<=0 || stormActive || stormOverlayOpen || merchantBossState==='fighting' || hermitFightState==='fighting' || voidFightState==='fighting') return null;
    const s = { v:1, difficulty, lives: livesLeft===Infinity ? -1 : livesLeft, scene, currentFloor, maxHp, playerDamage, playerSpeedMultiplier,
      player:{ x:Math.round(player.x*10)/10, y:Math.round(player.y*10)/10, facing:player.facing, hp:player.hp, onBoat:player.onBoat },
      resources, inv, weapon, stones, placed, vault, hasKey, keyFound, blueFound, potions, rocksMined, questState, hasSpiderCola, merchantBossState, merchantGone, hermitFightState, voidFightState, voidPhase2Reached,
      tools, armor, merchantPresent, merchantTimer:Math.round(merchantTimer), merchantStock,
      world, cx, cy, doorOutside, playerStartOutside, caveEntrancePos, merchantPos, reefChestPos, boatDock, boat, caveGrid, floors,
      respawns: pendingRespawns.map(r=>Object.assign({}, r, {timer:Math.ceil(r.timer)})) };
    const where = scene==='cave' ? 'cave' : scene==='inside' ? 'tower floor '+(currentFloor+1) : player.onBoat ? 'on the boat' : 'island';
    return { data:JSON.stringify(s), status:'Chapter 1: '+where+', '+player.hp+' of '+maxHp+' hearts, '+DIFFICULTIES[difficulty].name.toLowerCase(), look:JSON.stringify({SKIN,OWN,SET}) };
  }
  function loadSnapshot(t){
    let s; try{ s = JSON.parse(t); }catch(e){ return false; }
    if(!s || s.v!==1 || !Array.isArray(s.world) || !Array.isArray(s.floors) || s.floors.length!==3 || !s.player) return false;
    startGame(s.difficulty);
    livesLeft = s.lives<0 ? Infinity : s.lives; maxHp = s.maxHp; playerDamage = s.playerDamage; playerSpeedMultiplier = s.playerSpeedMultiplier;
    for(const [o,k] of [[resources,'resources'],[weapon,'weapon'],[stones,'stones'],[placed,'placed'],[vault,'vault'],[tools,'tools'],[armor,'armor']]) Object.assign(o, s[k]);
    Object.assign(inv.fish, s.inv.fish); inv.fangs = s.inv.fangs;
    hasKey=s.hasKey; keyFound=s.keyFound; blueFound=s.blueFound; potions=s.potions; rocksMined=s.rocksMined; questState=s.questState; hasSpiderCola=s.hasSpiderCola;
    merchantBossState=s.merchantBossState; merchantGone=s.merchantGone; hermitFightState=s.hermitFightState; voidFightState=s.voidFightState; voidPhase2Reached=s.voidPhase2Reached;
    world=s.world; cx=s.cx; cy=s.cy; doorOutside=s.doorOutside; playerStartOutside=s.playerStartOutside; caveEntrancePos=s.caveEntrancePos; merchantPos=s.merchantPos; reefChestPos=s.reefChestPos; boatDock=s.boatDock; boat=s.boat;
    caveGrid=s.caveGrid; floors=s.floors; pendingRespawns=s.respawns||[]; hitsMap.clear();
    merchantPresent=!!s.merchantPresent; merchantPhase=merchantPresent?'present':'away'; merchantBoat=null; merchantTimer=s.merchantTimer; merchantStock=s.merchantStock||[];
    computeWaterDist();
    scene=s.scene; currentFloor=s.currentFloor||0; Object.assign(player, s.player); player.invTimer=1.5;
    updateActionIcon(); refreshHUD(); toast('Welcome back! You play on from here.');
    return true;
  }
  PIXSAVE.start({ id:'ch1', menu:()=>scene==='title' && !diffOpen && !menuSubOpen, get:snapshot, load:loadSnapshot, look:d=>{ Object.assign(SKIN,d.SKIN); Object.assign(OWN,d.OWN); Object.assign(SET,d.SET); applySettings(); persist(); } });
  requestAnimationFrame((n)=>{ last=n; requestAnimationFrame(frameLoop); });
})();
