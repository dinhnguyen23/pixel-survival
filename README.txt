PIXEL SURVIVAL - website files (in site/)

index.html              the Home screen: all chapters, settings, account (open this one first)
chapter-1.html          Desert Island
chapter-2-3.html        Contain and sanity, The Under World
chapter-4.html          The haunted school
chapter-5.html          Step into the Unknown

css/ui.css              the one style for the menus of all chapters
css/                    how the Home screen and each game look
js/shared.js            the screens all chapters share: chapter list, setting, how to play, credits, skin, pause
js/hub.js               shop, classes, achievements and the account of the Home screen. They run on the page of Chapter 5
js/characters.js        the ready-made characters, and the one drawing of the player for every chapter
js/chapter-1.js ...     the game code for each chapter
js/music.js             plays the songs            (used by all chapters)
js/accounts.js          the one account for all chapters, and saves
js/pixel-painter.js     draws the pixel shapes     (used by all chapters)
js/lang.js              the Tiếng Việt / English buttons and how texts are swapped
js/lang-vi.js           all Vietnamese texts (new English text? add a line here)
js/online.js            playing online: connects a player to the game server
js/players.js           PLAYERS on the Home screen: all players and clans, friends, team up
assets/music, assets/voices, assets/pics, assets/fonts
scripts/make-vietnamese-font.py   makes the Vietnamese letters of the title font (press-start-2p-vietnamese.woff2) from the English ones
_worker.js              the account server (Cloudflare): log in, passwords, saves
_routes.json, _headers  settings for Cloudflare
js/server.js            tells the game that this website has an account server

THE HOME SCREEN AND THE CHAPTERS
Every menu is on the Home screen. A chapter only has: continue, new game, buy lives (Chapters 4 and 5), pause, HOME and SETTING while playing.
The mode (easy, normal, hardcore, tester) is SET.mode, picked in SETTING on the Home screen. New games use PIXUI.mode(). A saved game keeps its own.

A NEW CHAPTER
Add its page, then a line in CHAPTERS, HOW and CREDITS in js/shared.js, a picture of 800 x 450 in assets/pics (webp, lossless),
and its save slot in js/accounts.js and _worker.js. The Home screen shows it by itself.

THE LOCK OF CHAPTERS 4 AND 5
Chapters with lock:true in CHAPTERS (js/shared.js) all open when any one of Chapters 1 to 3 is finished. The texts are there, in js/hub.js and in js/lang-vi.js.
A chapter calls PIXUI.finish(number, SET) at its ending. The finished chapters are SET.done, saved with the skin and the settings, so they sync.
Players who played Chapter 4 or 5 before the locks came keep both open (SET.open). Starting over as a new player locks them again.

UPDATES
The website files are in the folder site/. Every change on the main branch goes to
https://pixel-survival-d8t.pages.dev by itself (.github/workflows/deploy.yml).
It needs the repository secret CLOUDFLARE_API_TOKEN (Cloudflare key: Account > Cloudflare Pages > Edit).
The D1 database is connected in the Cloudflare dashboard with the variable name DB. Don't add a wrangler
config file, because it would replace that setting.

LOADING QUICKLY
The workflow runs scripts/build.mjs. It makes the folder dist/ from site/, and dist/ goes to Cloudflare: smaller code, and names that
change when a file changes, so browsers keep the files for 30 days and still get every update at once. Change files only in site/.
In the code, write the normal names between quotes ('js/lang-vi.js', 'assets/music/'), so that the script finds them.
Only what is needed is downloaded: the page and its code first, a song when it plays (it starts after its first 3 seconds are here, js/music.js),
a voice when somebody talks, js/lang-vi.js only for players who use Vietnamese (js/lang.js). When Home is ready, it gets the code of the chapter
the player will most likely open (end of js/menu.js). All songs must be mp3 with 96 kbit/s (RATE in js/music.js).

PLAYING ONLINE
The game server is a second Cloudflare Worker, in the folder rooms/ (the name is pixel-survival-rooms). scripts/deploy-rooms.sh sends it
to Cloudflare and connects it to the website with the variable name ROOMS. The key then also needs Account > Workers Scripts > Edit.
Without that permission the website still updates, but the PLAY ONLINE button is hidden (window.PIXONLINE in js/server.js).
Test on your own computer, in two windows. Put window.PIXONLINE=1 in site/js/server.js for the test:
  npx wrangler dev -c rooms/wrangler.jsonc --port 8790
  npx wrangler pages dev site --d1 DB --service ROOMS=pixel-survival-rooms --port 8788

PLAYERS, FRIENDS AND CLANS
The PLAYERS button is beside LOG OUT. The lists are in the D1 database (people, links, clans, teams in _worker.js, made by themselves).
Only players who are logged in can see them, and only a name, a character, a clan and the day of the last login. Everybody can block others
or leave the list. Friends, clans and teams need a yes from the other side. There is no chat outside an online game: keep it like that.
The player who looks at PLAYERS is the first in the list, marked YOU.
TEAM UP starts an online game and calls the picked friends or clan members. They see it on their Home screen for 10 minutes.

Accounts and saves are in the D1 database and also in each browser. The server never gets a password, only a scrambled key of it.
SETTING > ACCOUNT > DELETE ACCOUNT deletes everything about a player from the database. Only the number of the account stays (table gone),
so that the player's other devices log out and delete their copy too. A new table with player data must also be added to remove in _worker.js.
Without an account server, make js/server.js empty: then accounts stay in each browser.

SPECIAL CHARACTERS, PETS AND ITEMS
js/characters.js has the list SPECIAL (name, price, place). Characters are drawn in HEROES, pets in PETS, items in deco (hand), behind and front.
They are only looks and are the same in every chapter. A new chapter calls PIXHERO.pet(...) just before it draws the player.
New ones must be this game's own designs, with a Vietnamese name in js/lang-vi.js.

MOVING
The joystick on the screen is the main way to move, on phones and computers. W A S D and the arrow keys work at the same time in every chapter.
A new chapter uses PIXUI.key(e) for the pressed key and PIXUI.dir(keys) for the direction, and gives W, A, S and D no other job.

COINS AND LIVES
Everything is in js/shared.js: MODES has the chance that a monster drops a coin in each mode, DAY how many coins monsters give at most on one day,
LIFE the free lives of a new game in normal mode and the packs of extra lives in the shop. The 3 free lives are also in the text of MODES
and in js/lang-vi.js. Coins and extra lives are the same in every chapter. They are kept in SET.wal, see PURSE in js/shared.js.
A new chapter sets PIXUI.purse=SET once, calls PIXUI.drop(mode,x,y) when a monster is beaten and PIXUI.drawDrops(canvas) while it draws.
When the lives of a game are gone it asks PIXUI.life() for an extra one, and shows PIXUI.out when there is none.
The heart with the number of lives at the top right is the same in every chapter: PIXUI.bar({...,lives:()=>[mode,lives]}) while playing and
PIXUI.corner(mode,lives) on a start screen (PIXUI.start does it by itself, with modes and saved). It adds the bought lives in normal mode.
Online, everybody in the fight gets their own chance on a coin.
