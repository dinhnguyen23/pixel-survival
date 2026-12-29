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
  over:'#b8f34a 2 -3 12 6;#b8f34a 3 -4 10 1;#b8f34a 4 -7 1 3;#ff5dd0 3 -8 3 2;#b8f34a 11 -7 1 3;#ff5dd0 10 -8 3 2;#15151c 9 0 4 4;#fff 11 0 1 2;#15151c 4 0 3 4;#fff 5 0 1 2;#4a7a10 8 5 2 1;#2ec4b6 6 7 4 2'},
 /* sold in the shop (SPECIAL). They are characters of this game, not of other games or films */
 stubby:{n:'Stubby the Toy',c:['#ff7a2f','#1f9e8f','#ffcf9e','#ffcf9e','#ff7a2f'],bare:1,
  over:'#ffcf9e 4 -1 9 6;#ffcf9e 6 -3 5 2;#dba56f 6 -1 5 1;#1b1b1b 7 1 1 2;#1b1b1b 11 1 1 2;#1b1b1b 7 3 1 1;#1b1b1b 8 4 3 1;#1b1b1b 11 3 1 1;#d95f18 1 5 2 5;#ffcf9e 1 10 2 2;#d95f18 13 5 2 5;#ffcf9e 13 10 2 2;#fff 6 7 4 3;#ff7a2f 7 8 2 1;#167a6e 7 11 2 5'},
 digger:{n:'Digger',c:['#c0392b','#4b5563','#8a4a1c','#d99e6c','#8a4a1c'],bare:1,
  back:'#7a5230 -2 0 2 14;#9fdcf0 -4 -2 8 2;#9fdcf0 -5 0 2 3;#5fb3d0 3 0 2 2',over:'#8a4a1c 4 4 8 2;#d99e6c 8 4 2 1;#2a2018 10 2 2 2;#ffc928 3 -4 9 4;#d99a10 2 0 12 1;#fffbe0 11 -3 3 2;#7d1f16 5 6 1 5;#7d1f16 9 6 1 5;#7d1f16 3 8 10 1;#2a2018 3 10 10 1;#ffc928 7 10 2 1'},
 max:{n:'Meteor Max',c:['#f6f3ea','#e3dac4','#2b1d3a','#c98a5a','#12a594'],bare:1,
  back:'#12a594 -1 5 5 8;#12a594 -4 9 5 5;#0b7568 -5 12 4 2;#0b7568 0 7 1 6',over:'#ff8a1f 5 2 8 2;#fff 8 2 1 1;#fff 11 2 1 1;#2b1d3a 11 -2 3 2;#12a594 3 5 10 1;#ff8a1f 8 7 3 2;#ffd23a 6 8 2 1;#ffd23a 5 7 2 1;#ff8a1f 3 10 10 1;#ff8a1f 13 6 2 2'},
 volt:{n:'Volt',c:['#6a2fd0','#2a1a55','#35e0ff','#f2c396','#6a2fd0'],bare:1,
  back:'#fff36b -4 8 2 3;#fff36b -3 11 2 2;#fff36b 15 -4 2 3;#fff36b 14 -1 2 2;#fff36b -4 -5 1 3;#35e0ff 0 0 5 4;#35e0ff -2 -2 4 3;#35e0ff -1 4 4 2',over:'#35e0ff 2 -4 11 5;#35e0ff 3 -7 3 3;#35e0ff 7 -9 3 5;#35e0ff 11 -7 3 4;#c9f8ff 8 -7 1 4;#c9f8ff 4 -5 1 3;#35e0ff 9 1 1 1;#35e0ff 12 0 2 1;#15151c 9 2 3 1;#f2c396 6 5 4 2;#9b6bff 3 5 2 5;#ffd23a 3 10 10 1;#ffd23a 3 11 2 3'}};
const KEYS=['shirt','pants','hair','skin','backpack'],OLD0=HEROES.explorer.c;
for(const h of Object.values(HEROES))for(const k of['back','over'])h[k]=(h[k]||'').split(';').filter(Boolean).map(s=>{const[f,...n]=s.split(' ');return[f,...n.map(Number)]});
/* things to wear: from codes, and from the shop of Chapters 4 and 5. One for each place. */
const ITEMS={flame:['Big Update shirt','shirt'],bat:['Club bat','back'],wings:['Wings','back'],horns:['Horned cap','head'],crown:['Crystal crown','head'],suit:['Diamond shirt','shirt'],pack8:['Diamond backpack','back'],cap:['Black hat','head'],eye:['One big eye','eye'],stick:['Black stick','hand'],blade:['Long blade','hand'],trident:['Dotted trident','hand'],hammer:['Crystal hammer','hand'],staff:['Wood staff','hand'],hoodie:['Split hoodie','hood'],binary:['Binary shirt','shirt']};
/* the special things of the shop: id, name, price, place. 'who' is a character, 'pet' walks behind the player.
   The achievements of Chapters 4 and 5 pay about 10,800 coins together in easy mode, 2 times that in normal mode and 3 times in hardcore mode. */
const SPECIAL=[['light','Light blade',2500,'hand'],['gold','Golden crown',2000,'head'],['halo','Halo',1200,'head'],['stars','Star glasses',1200,'eye'],['rocket','Rocket pack',2000,'back'],['dark','Dark wings',2500,'back'],
 ['stubby','Stubby the Toy',2500,'who'],['digger','Digger',2500,'who'],['max','Meteor Max',3000,'who'],['volt','Volt',4000,'who'],
 ['kitten','Kitten',50,'pet'],['crow','Crow',2000,'pet'],['boo','Little ghost',2000,'pet'],['bolt','Robo buddy',2500,'pet'],['drake','Baby dragon',4000,'pet'],
 ['puppy','Puppy',50,'pet']]; // new things go at the end: friend codes count the places
for(const[i,n,,s]of SPECIAL)ITEMS[i]=[n,s];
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
 else if(k==='light'){c.rotate(-.5);F(c,'#58ffd0',-2,-17,4,14);F(c,'#fff',-1,-16,2,13);F(c,'#c9d3e8',-2,-3,4,2);F(c,'#3a4258',-1,-1,2,6);F(c,'#ff4d63',-1,1,1,1)}
 else if(k==='staff'){c.rotate(-.4);F(c,'#6b4226',-1,-13,2,20);F(c,'#8a5a33',-3,-16,5,4)}
 c.restore()}
/* the special items: what is behind the body, and what is on top */
function behind(c,q,b){if(q.back==='dark'){F(c,'#3b1a66',-5,1-b,8,3);F(c,'#3b1a66',-5,-3-b,3,4);F(c,'#3b1a66',-5,3-b,2,4);F(c,'#3b1a66',-2,4-b,2,4);F(c,'#3b1a66',-2,4,3,5);F(c,'#a64bd6',-5,-4-b,2,1);F(c,'#a64bd6',-3,-2-b,1,3);F(c,'#a64bd6',-2,1-b,4,1)}
 if(q.back==='rocket'){F(c,'#c9d3e8',-3,3,4,8);F(c,'#8f9bb5',-3,3,1,8);F(c,'#ff4d63',-2,1,2,2);F(c,'#4a5568',-3,11,4,1);F(c,'#ff9a3c',-3,12,4,2+b);F(c,'#ffd23a',-2,12,2,3+b)}}
function front(c,q){if(q.eye==='stars'){F(c,'#ffd23a',5,1,9,4);F(c,'#ffd23a',5,-1,2,2);F(c,'#ffd23a',12,-1,2,2);F(c,'#ff5dd0',6,2,3,2);F(c,'#ff5dd0',10,2,3,2);F(c,'#fff',6,2,1,1);F(c,'#fff',10,2,1,1)}
 if(q.head==='gold'){F(c,'#ffc928',3,-4,10,4);for(const x of[3,7,11])F(c,'#ffc928',x,-7,2,3);F(c,'#fff3a8',3,-4,10,1);F(c,'#e63946',7,-3,2,2);F(c,'#2f9fd0',4,-2,1,1);F(c,'#2f9fd0',11,-2,1,1)}
 if(q.head==='halo'){F(c,'#ffe66b',4,-8,8,1);F(c,'#ffe66b',2,-7,2,1);F(c,'#ffe66b',12,-7,2,1);F(c,'#ffc928',4,-6,8,1)}}
/* the player. K: the saved look, b: 0 or 1 while walking, armour: Chapter 1 */
function draw(c,K,b=0,armour=false){const h=get(K.who),q=worn(K),k=h?colours(K.who):K,long=h?h.long:K.long,skirt=h?h.skirt:K.skirt;
 if(q.back==='wings'){const w=K.wing||'#fff';F(c,w,-4,2-b,4,6);F(c,w,-6,-b,3,4);F(c,w,-3,7,3,3)}
 behind(c,q,b);if(h)all(c,h.back);if(long)F(c,k.hair,2,0,3,9);if(q.hand)deco(c,q.hand);
 F(c,k.pants,4,11-b,3,5+b);F(c,k.pants,9,11+b,3,5-b);if(skirt){F(c,k.skin,4,13-b,3,3+b);F(c,k.skin,9,13+b,3,3-b);F(c,k.pants,2,11,12,3)}
 const top=()=>{if(q.shirt==='flame'){F(c,'#ff7a1a',4,10,2,2);F(c,'#ff7a1a',7,8,2,4);F(c,'#ff7a1a',10,9,2,3);F(c,'#ffd23a',7,10,2,2)}
  if(q.shirt==='suit'){F(c,'#fff',3,5,10,7);F(c,'#111',3,5,3,2);F(c,'#111',10,5,3,2);F(c,'#111',3,10,3,2);F(c,'#111',10,10,3,2);F(c,'#a64bd6',7,7,2,2)}
  if(q.shirt==='binary'){F(c,'#0c1a10',3,5,10,7);for(let i=0;i<7;i++)F(c,'#58e07a',4+(i*3)%8,5+i,1,1)}
  if(q.hood){F(c,'#f3eafa',3,5,10,7);F(c,'#e87fb0',5,7,2,3);F(c,'#111',9,6,1,5)}
  if(armour)F(c,'rgba(150,155,165,.85)',3,5,10,4)};
 F(c,k.shirt,3,5,10,7);if(!h)top();F(c,k.skin,4,0,8,6);F(c,k.hair,3,-1,10,3);F(c,'#2a2018',9,3,2,2);if(h){all(c,h.over);if(q.shirt||q.hood||armour){top();F(c,k.skin,4,5,8,1)}}
 if(q.eye==='eye'){F(c,'#fff',7,2,5,3);F(c,'#6a1b9a',9,2,2,3);F(c,'#000',10,3,1,1)}
 if(q.hood){F(c,'#f3eafa',3,-2,5,8);F(c,'#15151c',8,-2,5,3)}
 if(!h||!h.bare||q.back==='pack8'||q.back==='bat')F(c,k.backpack,0,6,3,5);if(q.back==='pack8'){F(c,'#a64bd6',0,5,3,7);F(c,'#fff',1,6,1,1);F(c,'#fff',1,9,1,1)}if(q.back==='bat'){F(c,'#c98a4b',1,1,2,6);F(c,'#7a4a20',1,6,2,1)}
 if(q.head==='crown'){F(c,'#6a1b9a',3,-3,10,3);for(const x of[3,7,11]){F(c,'#6a1b9a',x,-7,2,4);F(c,'#9ff0cf',x,-8,1,2)}F(c,'#9ff0cf',6,-2,1,1);F(c,'#9ff0cf',9,-2,1,1)}
 if(q.head==='cap'){F(c,'#111',2,-2,12,2);F(c,'#111',4,-5,8,3)}
 if(q.head==='horns'){F(c,'#15151c',3,-2,10,3);F(c,'#2a4bd0',4,-1,8,1);F(c,'#fff',3,-6,2,4);F(c,'#fff',11,-6,2,4)}
 front(c,q)}
/* ===== PETS ===== They look to the right, x 0 is their middle and y 0 the floor. t: seconds, go: 1 while they walk */
const PETS={
 puppy(c,t,go){const s=go?Math.floor(t*8)%2:0,w=Math.floor(t*6)%2;F(c,'#c68642',-7,-9+w,2,4);F(c,'#c68642',-5,-6,9,4);F(c,'#7a4a22',-3,-6,2,2);F(c,'#c68642',-5+s,-2,2,2);F(c,'#c68642',1-s,-2,2,2);F(c,'#c68642',2,-11,6,6);F(c,'#e8c39e',6,-8,3,3);F(c,'#15151c',8,-8,1,1);F(c,'#15151c',5,-9,1,1);F(c,'#7a4a22',2,-11,2,5);F(c,'#e63946',3,-6,4,1);F(c,'#ff5d8f',7,-5,1,1)},
 kitten(c,t,go){const s=go?Math.floor(t*8)%2:0,w=Math.floor(t*3)%2;F(c,'#f4a261',-5,-6,8,4);F(c,'#d9803c',-3,-6,1,2);F(c,'#d9803c',0,-6,1,2);F(c,'#f4a261',-7,-9+w,2,5);F(c,'#fff4e6',-7,-10+w,2,2);F(c,'#f4a261',-5+s,-2,2,2);F(c,'#f4a261',1-s,-2,2,2);F(c,'#f4a261',1,-10,6,6);F(c,'#f4a261',1,-12,2,2);F(c,'#f4a261',5,-12,2,2);F(c,'#fff4e6',4,-6,3,2);F(c,'#15151c',3,-8,1,2);F(c,'#15151c',6,-8,1,2);F(c,'#ff5d8f',5,-6,1,1)},
 crow(c,t){const y=-13+Math.round(Math.sin(t*3)*2),u=Math.floor(t*7)%2;F(c,'#23263a',-4,y,7,4);F(c,'#23263a',-7,y+1,3,2);F(c,'#23263a',1,y-3,5,5);F(c,'#ffb703',6,y-1,3,2);F(c,'#fff',3,y-2,2,2);F(c,'#e63946',4,y-2,1,1);F(c,'#4b5278',-4,u?y-5:y+1,5,u?5:4);F(c,'#23263a',-5,u?y-6:y+4,3,2);F(c,'#ffb703',-2,y+4,1,2);F(c,'#ffb703',1,y+4,1,2)},
 boo(c,t){const y=-15+Math.round(Math.sin(t*2.5)*2),w=Math.floor(t*4)%2;F(c,'#eaf4ff',-4,y,8,10);F(c,'#eaf4ff',-3,y-2,6,2);for(let i=0;i<4;i++)F(c,'#eaf4ff',-4+i*2,y+10,2,(i+w)%2+1);F(c,'#b9d2ee',-4,y+1,1,9);F(c,'#15151c',-1,y+2,2,3);F(c,'#15151c',2,y+2,2,3);F(c,'#ff9ab8',1,y+6,1,1);F(c,'#eaf4ff',4,y+4,2,2)},
 bolt(c,t,go){const b=go?Math.floor(t*8)%2:0;F(c,'#3a4258',-5,-3,10,3);F(c,'#94a3b8',-4+b*2,-2,2,1);F(c,'#94a3b8',1+b*2,-2,2,1);F(c,'#ffc928',-4,-9,8,6);F(c,'#d99a10',-4,-9,1,6);F(c,'#0b1220',-1,-8,5,3);F(c,Math.floor(t*2)%4?'#58ffd0':'#ff4d63',0,-7,1,1);F(c,Math.floor(t*2)%4?'#58ffd0':'#ff4d63',2,-7,1,1);F(c,'#94a3b8',-1,-12,1,3);F(c,Math.floor(t*3)%2?'#ff4d63':'#ffd0d6',-2,-13,3,2)},
 drake(c,t,go){const y=-9+Math.round(Math.sin(t*4)),u=Math.floor(t*6)%2;F(c,'#2fbf71',-5,y,8,6);F(c,'#2fbf71',-8,y+3,3,2);F(c,'#ffd23a',-9,y+1,2,2);F(c,'#d8f7a0',-2,y+3,5,3);F(c,'#2fbf71',1,y-5,6,6);F(c,'#2fbf71',7,y-2,2,3);F(c,'#fff3c4',1,y-7,1,2);F(c,'#fff3c4',4,y-7,1,2);F(c,'#fff',4,y-4,2,2);F(c,'#15151c',5,y-4,1,2);F(c,'#15151c',8,y-2,1,1);F(c,'#8a4fc0',-6,u?y-6:y-2,5,u?6:4);F(c,'#8a4fc0',-8,u?y-7:y,3,2);F(c,'#2fbf71',-4,y+6,2,2);F(c,'#2fbf71',1,y+6,2,2)}};
/* the pet of a player follows a little behind. key: whose pet, x y: the feet of the player, u: size of one pixel of the drawing, ox oy: where the map starts on the screen */
const trail=new Map();
function pet(g,K,key,x,y,flip,u=2,ox=0,oy=0){const id=worn(K).pet;if(!id||!Object.hasOwn(PETS,id))return;const now=performance.now()/1000,far=22*u;let p=trail.get(key);
 if(!p||Math.hypot(x-p.x,y-p.y)>110*u||now-p.t>3){p={x:x+(flip?far:-far),y,t:now,fl:flip,go:0};if(trail.size>40)trail.clear();trail.set(key,p)}
 const dt=Math.min(.1,now-p.t),dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy);p.t=now;p.go=0;if(d>far){const k=(d-far)*Math.min(1,dt*7)/d;p.x+=dx*k;p.y+=dy*k;p.go=(d-far)>2*u?1:0;if(Math.abs(dx)>2)p.fl=dx<0}
 g.save();g.translate(Math.round((p.x-ox)/u)*u,Math.round((p.y-oy)/u)*u);g.scale(p.fl?-u:u,u);g.outline(()=>PETS[id](g,now,p.go));g.restore()}
/* a picture of a look, with the same outline as in the game */
function paint(s,w,x,f){const c=document.createElement('canvas'),h=28;c.width=w*s;c.height=h*s;const px=typeof PIXL==='function',g=px?PIXL(c,s):c.getContext('2d');g.scale(s,s);g.translate(x,10);if(px)g.outline(()=>f(g));else f(g);if(g.end)g.end();return c}
/* with the pet beside the player, when there is one. sword: also with the sword in the hand */
const picture=(K,s=4,sword=false)=>{const p=PETS[worn(K).pet];return paint(s,(p?44:26)+(sword?6:0),p?24:6,g=>{if(p){g.save();g.translate(-13,16);p(g,1,0);g.restore()}draw(g,K);
 if(sword){g.save();g.translate(14,9);g.rotate(.6);F(g,'#dfe6f0',-1,-11,3,9);F(g,'#fff',-1,-11,1,9);F(g,'#e8c04a',-3,-2,7,2);F(g,'#5b3a1e',-1,0,3,4);g.restore()}})};
const petPic=(id,s=4)=>paint(s,26,14,g=>{g.translate(0,14);PETS[id](g,1,0)});
return{HEROES,ITEMS,SPECIAL,KEYS,get,worn,colours,plain,draw,deco,behind,front,pet,picture,petPic}})();
