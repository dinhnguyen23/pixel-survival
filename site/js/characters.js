/* ===== CHARACTERS =====
   The ready-made characters, and the one place that draws the player for every chapter.
   A character changes only how the player looks, never how strong the player is.
   Everything is drawn on a grid of 16 x 16 pixels, looking to the right: legs from y 11, body from y 5, head from y 0.
   Shapes are written as "colour x y w h", with ; between them. 'back' is behind the body, 'over' is on top. */
const PIXHERO=(()=>{'use strict';
const HEROES={
 explorer:{n:'Explorer',c:['#2f6fb0','#5c3a22','#4a3018','#f2c396','#255a92']},                       // shirt, pants, hair, skin, backpack
 ninja:{n:'Ninja',c:['#2b2f45','#1d2033','#2b2f45','#f2c396','#e63946'],bare:1,
  back:'#e63946 -2 1 5 1;#e63946 -4 2 4 1;#e63946 -3 4 3 1',over:'#2b2f45 3 -1 10 3;#e63946 3 1 10 1;#2b2f45 4 5 8 1;#2b2f45 3 2 3 4;#e63946 3 9 10 1;#e63946 4 10 1 2'},
 knight:{n:'Knight',c:['#b4bfd6','#6d778c','#c9d3e8','#f2c396','#c1121f'],bare:1,
  back:'#c1121f 0 5 4 9;#8d0b16 0 12 3 2',over:'#c9d3e8 3 -1 10 7;#8f9bb5 3 4 10 1;#15151c 7 2 6 2;#9fe7ff 9 2 2 2;#e63946 5 -4 5 3;#e63946 2 -3 4 3;#c1121f 2 -1 2 3;#e63946 7 6 2 5;#e63946 5 7 6 2'},
 rosie:{n:'Rosie',girl:1,long:1,skirt:1,c:['#ff5d8f','#d93a73','#8a4420','#ffd9b8','#ffd23a'],
  over:'#ff3b6a 2 -4 3 4;#ff3b6a 6 -4 3 4;#ffd23a 5 -3 1 2;#ff9aa8 8 5 2 1;#fff 6 5 4 1;#ffd23a 7 7 2 2'},
 princess:{n:'Princess',girl:1,long:1,skirt:1,c:['#9b5de5','#7b3fd0','#ffd23a','#ffe0c2','#ff8fc7'],bare:1,
  back:'#ffd23a 1 0 4 10',over:'#ffb703 4 -3 8 2;#ffb703 4 -5 1 2;#ffb703 7 -5 2 2;#ffb703 11 -5 1 2;#ff3b6a 7 -3 2 1;#ff9aa8 8 5 2 1;#ff8fc7 3 9 10 1;#fff 7 6 2 1'},
 kitty:{n:'Kitty',girl:1,skirt:1,c:['#2ec4b6','#ff8fab','#fff4e6','#fff4e6','#ff8fab'],bare:1,
  back:'#fff4e6 -2 10 5 2;#fff4e6 -4 6 2 5;#f4a261 -4 4 2 2',over:'#fff4e6 3 -3 3 3;#ff8fab 4 -2 1 2;#fff4e6 10 -3 3 3;#ff8fab 11 -2 1 2;#f4a261 6 -1 4 2;#ff5d8f 11 4 2 1;#f4a261 4 3 2 1;#ffd23a 7 5 3 1'},
 robot:{n:'Robot',c:['#4cc9f0','#4a5568','#94a3b8','#cbd5e1','#f77f00'],
  over:'#94a3b8 7 -4 1 3;#ff4d63 6 -6 3 2;#0b1220 6 1 7 4;#58ffd0 10 2 2 2;#58ffd0 7 2 2 2;#0b3a5a 5 7 6 3;#ffd23a 6 8 1 1;#58ffd0 8 8 1 1;#ff4d63 10 8 1 1'},
 zombie:{n:'Zombie',c:['#8a4fc0','#3b4a7a','#2f5d2a','#7ac74f','#5c3a22'],bare:1,
  over:'#2f5d2a 4 2 1 2;#2f5d2a 11 1 1 2;#fff 8 2 4 3;#e63946 10 3 2 1;#3a1020 7 5 4 1;#fff 9 5 1 1;#7ac74f 4 10 2 2;#7ac74f 9 9 3 1;#7ac74f 12 6 4 2;#5a9c38 5 4 1 1'},
 dragon:{n:'Dragon',c:['#ff6b2c','#d9480f','#ff6b2c','#ff6b2c','#c1121f'],bare:1,
  back:'#c1121f -5 1 3 7;#c1121f -2 4 4 5;#ff9a3c -4 3 1 5;#ff6b2c -2 11 6 2;#ff6b2c -4 9 2 3;#ffd23a -5 8 2 2',over:'#fff3c4 4 -4 2 4;#fff3c4 9 -4 2 4;#ff8a4c 10 3 5 3;#7a1f08 13 3 1 1;#fff 8 1 3 3;#15151c 9 2 2 2;#ffd23a 7 6 5 6;#e59a1a 7 8 5 1;#e59a1a 7 10 5 1;#ffd23a 2 0 1 2;#ffd23a 2 3 1 2'},
 alien:{n:'Alien',c:['#7b2ff7','#5a1fc0','#b8f34a','#b8f34a','#2ec4b6'],
  over:'#b8f34a 2 -3 12 6;#b8f34a 3 -4 10 1;#b8f34a 4 -7 1 3;#ff5dd0 3 -8 3 2;#b8f34a 11 -7 1 3;#ff5dd0 10 -8 3 2;#15151c 9 0 4 4;#fff 11 0 1 2;#15151c 4 0 3 4;#fff 5 0 1 2;#4a7a10 8 5 2 1;#2ec4b6 6 7 4 2'}};
const KEYS=['shirt','pants','hair','skin','backpack'],OLD0=HEROES.explorer.c;
for(const h of Object.values(HEROES))for(const k of['back','over'])h[k]=(h[k]||'').split(';').filter(Boolean).map(s=>{const[f,...n]=s.split(' ');return[f,...n.map(Number)]});
/* things to wear: from codes, and from the shop of Chapters 4 and 5. One for each place. */
const ITEMS={flame:['Big Update shirt','shirt'],bat:['Club bat','back'],wings:['Wings','back'],horns:['Horned cap','head'],crown:['Crystal crown','head'],suit:['Diamond shirt','shirt'],pack8:['Diamond backpack','back'],cap:['Black hat','head'],eye:['One big eye','eye'],stick:['Black stick','hand'],blade:['Long blade','hand'],trident:['Dotted trident','hand'],hammer:['Crystal hammer','hand'],staff:['Wood staff','hand'],hoodie:['Split hoodie','hood'],binary:['Binary shirt','shirt']};
const get=id=>Object.hasOwn(HEROES,String(id))?HEROES[id]:null;
/* what is worn. Saves from before had one switch for each of the four old things */
const worn=K=>K.eq||{shirt:K.flame?'flame':'',back:K.wings?'wings':K.bat?'bat':'',head:K.horns?'horns':''};
const colours=id=>Object.fromEntries(KEYS.map((k,i)=>[k,HEROES[id].c[i]]));
const plain=K=>KEYS.every((k,i)=>!K[k]||K[k].toLowerCase()===OLD0[i])&&!K.long&&!K.skirt; // the look every new player had
const F=(c,k,x,y,w,h)=>{c.fillStyle=k;c.fillRect(x,y,w,h)},all=(c,l)=>{for(const r of l)F(c,...r)};
/* something held in the back hand */
function deco(c,k){c.save();c.translate(1,9);
 if(k==='stick'){c.rotate(-.5);F(c,'#111',-1,-9,2,14)}
 else if(k==='blade'){c.rotate(-.5);F(c,'#f2f2ff',-2,-17,4,15);F(c,'#b9b9d0',1,-17,1,15);F(c,'#6b4226',-1,-2,2,5)}
 else if(k==='trident'){c.rotate(-.5);F(c,'#f4a24a',-1,-9,2,16);F(c,'#f4a24a',-4,-11,8,3);for(const x of[-4,-1,2])F(c,'#f7bd72',x,-17,2,6);for(let i=0;i<4;i++)F(c,'#a3253f',-.5,-7+i*3,1,1)}
 else if(k==='hammer'){c.rotate(-.5);F(c,'#e08ac8',-1,-9,2,14);F(c,'#2f9fd0',-6,-16,12,7);F(c,'#1a6f96',-6,-16,2,7);F(c,'#1a6f96',4,-16,2,7);F(c,'#fff',-1,-14,2,3)}
 else if(k==='staff'){c.rotate(-.4);F(c,'#6b4226',-1,-13,2,20);F(c,'#8a5a33',-3,-16,5,4)}
 c.restore()}
/* the player. K: the saved look, b: 0 or 1 while walking, armour: Chapter 1 */
function draw(c,K,b=0,armour=false){const h=get(K.who),q=worn(K),k=h?colours(K.who):K,long=h?h.long:K.long,skirt=h?h.skirt:K.skirt;
 if(q.back==='wings'){const w=K.wing||'#fff';F(c,w,-4,2-b,4,6);F(c,w,-6,-b,3,4);F(c,w,-3,7,3,3)}
 if(h)all(c,h.back);if(long)F(c,k.hair,2,0,3,9);if(q.hand)deco(c,q.hand);
 F(c,k.pants,4,11-b,3,5+b);F(c,k.pants,9,11+b,3,5-b);if(skirt){F(c,k.skin,4,13-b,3,3+b);F(c,k.skin,9,13+b,3,3-b);F(c,k.pants,2,11,12,3)}
 const top=()=>{if(q.shirt==='flame'){F(c,'#ff7a1a',4,10,2,2);F(c,'#ff7a1a',7,8,2,4);F(c,'#ff7a1a',10,9,2,3);F(c,'#ffd23a',7,10,2,2)}
  if(q.shirt==='suit'){F(c,'#fff',3,5,10,7);F(c,'#111',3,5,3,2);F(c,'#111',10,5,3,2);F(c,'#111',3,10,3,2);F(c,'#111',10,10,3,2);F(c,'#a64bd6',7,7,2,2)}
  if(q.shirt==='binary'){F(c,'#0c1a10',3,5,10,7);for(let i=0;i<7;i++)F(c,'#58e07a',4+(i*3)%8,5+i,1,1)}
  if(q.hood){F(c,'#f3eafa',3,5,10,7);F(c,'#e87fb0',5,7,2,3);F(c,'#111',9,6,1,5)}
  if(armour)F(c,'rgba(150,155,165,.85)',3,5,10,4)};
 F(c,k.shirt,3,5,10,7);if(!h)top();F(c,k.skin,4,0,8,6);F(c,k.hair,3,-1,10,3);F(c,'#2a2018',9,3,2,2);if(h){all(c,h.over);if(q.shirt||q.hood||armour){top();F(c,k.skin,4,5,8,1)}}
 if(q.eye){F(c,'#fff',7,2,5,3);F(c,'#6a1b9a',9,2,2,3);F(c,'#000',10,3,1,1)}
 if(q.hood){F(c,'#f3eafa',3,-2,5,8);F(c,'#15151c',8,-2,5,3)}
 if(!h||!h.bare||q.back==='pack8'||q.back==='bat')F(c,k.backpack,0,6,3,5);if(q.back==='pack8'){F(c,'#a64bd6',0,5,3,7);F(c,'#fff',1,6,1,1);F(c,'#fff',1,9,1,1)}if(q.back==='bat'){F(c,'#c98a4b',1,1,2,6);F(c,'#7a4a20',1,6,2,1)}
 if(q.head==='crown'){F(c,'#6a1b9a',3,-3,10,3);for(const x of[3,7,11]){F(c,'#6a1b9a',x,-7,2,4);F(c,'#9ff0cf',x,-8,1,2)}F(c,'#9ff0cf',6,-2,1,1);F(c,'#9ff0cf',9,-2,1,1)}
 if(q.head==='cap'){F(c,'#111',2,-2,12,2);F(c,'#111',4,-5,8,3)}
 if(q.head==='horns'){F(c,'#15151c',3,-2,10,3);F(c,'#2a4bd0',4,-1,8,1);F(c,'#fff',3,-6,2,4);F(c,'#fff',11,-6,2,4)}}
/* a picture of a look, with the same outline as in the game */
function picture(K,s=4){const c=document.createElement('canvas'),w=26,h=28;c.width=w*s;c.height=h*s;if(typeof PIXL==='function'){const g=PIXL(c,s);g.scale(s,s);g.translate(6,10);g.outline(()=>draw(g,K));if(g.end)g.end()}else{const g=c.getContext('2d');g.scale(s,s);g.translate(6,10);draw(g,K)}return c}
return{HEROES,ITEMS,KEYS,get,worn,colours,plain,draw,deco,picture}})();
