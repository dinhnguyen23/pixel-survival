# 🏝️ Pixel Survival

> 🎮 Pixel Survival is a pixel-art survival adventure in five chapters that runs in the browser, on phones and computers. Fight bosses, collect coins, dress up your character, and team up with friends online.

[![Play now](https://img.shields.io/badge/play-pixel--survival--d8t.pages.dev-2ea043)](https://pixel-survival-d8t.pages.dev)
[![Update the website](https://github.com/dinhnguyen23/pixel-survival/actions/workflows/deploy.yml/badge.svg)](https://github.com/dinhnguyen23/pixel-survival/actions/workflows/deploy.yml)

<p>
  <img src="site/assets/pics/chapter-1.webp" alt="Chapter 1: Desert Island" width="32%">
  <img src="site/assets/pics/chapter-4.webp" alt="Chapter 4: The haunted school" width="32%">
  <img src="site/assets/pics/chapter-5.webp" alt="Chapter 5: Step into the Unknown" width="32%">
</p>

---

## ✨ Features

- 📖 **Five chapters** – From a desert island to the unknown, all opened from one Home screen
- 🕹️ **Play anywhere** – A joystick on the screen for phones and computers, plus W A S D and the arrow keys
- 👥 **Play together** – MULTIPLAYER for up to 99 players in every chapter: pick a game in the list, or invite friends and your clan into a waiting room. 2 players on one computer in Chapters 4 and 5
- 🎚️ **Four modes** – Easy, Normal, Hardcore and Tester, picked when you start a new game
- 🪙 **Coins and lives** – Monsters drop ECOH Coins in every chapter. Spend them on extra lives, classes, characters, pets and items in the Shop
- 🧍 **One look everywhere** – Your character, pet and items are the same in every chapter
- 🏆 **Achievements** – In Chapters 4 and 5. A harder mode pays more coins
- 💾 **One account** – Log in once, and your saves sync between devices
- 🤝 **Players, friends and clans** – Find other players, add friends, join a clan and TEAM UP
- 🇻🇳 **Tiếng Việt / English** – Switch the language at any time

---

## 🗺️ Chapters

| # | Chapter | What to do |
|---|---------|------------|
| 1 | **Desert Island** | Chop trees, craft tools and armor, fight, and find one of 2 endings |
| 2 | **Contain and sanity** | Find a way out and fight |
| 3 | **The Under World** | Kill the Demorgon and find a way to the Overworld |
| 4 | **The haunted school** | Search the lockers, desks and toilets, find the key, the code and the spear, then beat everybody in the right hall |
| 5 | **Step into the Unknown** | Beat the Trinity Spawnity, three entities one after the other. Your decisions change what happens |

🔓 All chapters are open from the start. Chapters 4 and 5 need an account (free).

---

## 🚀 Getting Started

Open the game in your browser, nothing to install:

➡️ **[pixel-survival-d8t.pages.dev](https://pixel-survival-d8t.pages.dev)**

Pick a chapter on the Home screen. Log in or register on the Home screen to keep your progress on all your devices. ACCOUNT is beside your name.

---

## ⌨️ Controls

```text
Move            joystick, W A S D or the arrow keys
Hit / action    Space, or the HIT button
Skill           Q, or the SKILL button
Items           tap the inventory bar, or the number keys
Pause           ESC or the II button
Music on / off  M
```

Each chapter has its own extra keys. You find them all in HOW TO PLAY on the Home screen.

---

## 🛠️ Run It Yourself

The website files are in `site/`. To test on your own computer with accounts and online play, run these in two terminals, with `window.PIXONLINE=1` in `site/js/server.js`:

```bash
npx wrangler dev -c rooms/wrangler.jsonc --port 8790
npx wrangler pages dev site --d1 DB --service ROOMS=pixel-survival-rooms --port 8788
```

Without an account server, make `site/js/server.js` empty: accounts then stay in each browser.

---

## 📦 Updates

Every change on the `main` branch goes to [pixel-survival-d8t.pages.dev](https://pixel-survival-d8t.pages.dev) by itself, through the GitHub workflow in `.github/workflows/deploy.yml`. Change files only in `site/`.

---

## 📚 For Developers

<details>
<summary>📁 Files</summary>

```text
site/index.html          the Home screen: all chapters, settings, account (open this one first)
site/chapter-1.html      Desert Island
site/chapter-2-3.html    Contain and sanity, The Under World
site/chapter-4.html      The haunted school
site/chapter-5.html      Step into the Unknown

css/ui.css               the one style for the menus of all chapters
css/                     how the Home screen and each game look
js/shared.js             the screens all chapters share: chapter list, setting, how to play, credits, skin, pause
js/hub.js                shop, classes, achievements and the account of the Home screen. They run on the page of Chapter 5
js/characters.js         the ready-made characters, and the one drawing of the player for every chapter
js/chapter-1.js ...      the game code for each chapter
js/music.js              plays the songs            (used by all chapters)
js/accounts.js           the one account for all chapters, and saves
js/pixel-painter.js      draws the pixel shapes     (used by all chapters)
js/lang.js               the Tiếng Việt / English buttons and how texts are swapped
js/lang-vi.js            all Vietnamese texts (new English text? add a line here)
js/online.js             playing online: connects a player to the game server
js/team.js               playing together in Chapters 1 to 3: the same world, the others, shared events
js/hall.js               the waiting room of PLAY WITH FRIENDS: a pixel tavern
js/players.js            PLAYERS on the Home screen: all players and clans, friends, team up
assets/music, assets/voices, assets/pics, assets/fonts
scripts/make-vietnamese-font.py   makes the Vietnamese letters of the title font (press-start-2p-vietnamese.woff2) from the English ones
_worker.js               the account server (Cloudflare): log in, passwords, saves
_routes.json, _headers   settings for Cloudflare
js/server.js             tells the game that this website has an account server
```

</details>

<details>
<summary>🏠 The Home screen and the chapters</summary>

Every menu is on the Home screen. A chapter only has: continue, new game, buy lives (Chapters 4 and 5), pause, HOME and SETTING while playing.

The mode (easy, normal, hardcore, tester) is picked on the CHOOSE MODE screen (`PIXUI.choose` in `js/shared.js`) at the start of every new game. A saved game keeps its own. Online games use `PIXUI.mode()`, which is picked in SETTING on the Home screen (`SET.mode`).

Chapters that share a page, like 2 and 3, share one card on the Home screen. The card asks which one to play.

</details>

<details>
<summary>➕ A new chapter</summary>

Add its page, then a line in `CHAPTERS`, `HOW` and `CREDITS` in `js/shared.js`, a picture of 800 x 450 in `assets/pics` (webp, lossless), and its save slot in `js/accounts.js` and `_worker.js`. The Home screen shows it by itself.

</details>

<details>
<summary>🔓 All chapters are open</summary>

Every chapter is open from the start. Chapters 4 and 5 only ask the player to log in.

To lock a chapter again, add `lock:true` to its line in `CHAPTERS` (`js/shared.js`). It then opens when any chapter without a lock is finished. The texts about the lock name Chapters 4 and 5. They are in `js/shared.js`, `js/hub.js` and `js/lang-vi.js`.

A chapter still calls `PIXUI.finish(number, SET)` at its ending. The finished chapters are `SET.done`, saved with the skin and the settings, so they sync.

</details>

<details>
<summary>☁️ Updates and Cloudflare</summary>

The website files are in the folder `site/`. Every change on the main branch goes to https://pixel-survival-d8t.pages.dev by itself (`.github/workflows/deploy.yml`).

It needs the repository secret `CLOUDFLARE_API_TOKEN` (Cloudflare key: Account > Cloudflare Pages > Edit). The D1 database is connected in the Cloudflare dashboard with the variable name `DB`. Don't add a wrangler config file, because it would replace that setting.

</details>

<details>
<summary>⚡ Loading quickly</summary>

The workflow runs `scripts/build.mjs`. It makes the folder `dist/` from `site/`, and `dist/` goes to Cloudflare: smaller code, and names that change when a file changes, so browsers keep the files for 30 days and still get every update at once. Change files only in `site/`.

In the code, write the normal names between quotes (`'js/lang-vi.js'`, `'assets/music/'`), so that the script finds them.

Only what is needed is downloaded: the page and its code first, a song when it plays (it starts after its first 3 seconds are here, `js/music.js`), a voice when somebody talks, `js/lang-vi.js` only for players who use Vietnamese (`js/lang.js`). When Home is ready, it gets the code of the chapter the player will most likely open (end of `js/menu.js`). All songs must be mp3 with 64 kbit/s, stereo, 44.1 kHz (`RATE` in `js/music.js`). Chapters 4 and 5 share their functions in `js/school.js`.

</details>

<details>
<summary>🌐 Playing online</summary>

The game server is a second Cloudflare Worker, in the folder `rooms/` (the name is `pixel-survival-rooms`). `scripts/deploy-rooms.sh` sends it to Cloudflare and connects it to the website with the variable name `ROOMS`. The key then also needs Account > Workers Scripts > Edit. Without that permission the website still updates, but the MULTIPLAYER button is hidden (`window.PIXONLINE` in `js/server.js`).

- **MULTIPLAYER** on the Home screen lists the games that go on now (`/api/games`, the Lobby in `rooms/worker.js`). Nobody types a code: a player picks a game and asks to come in. The player who is in the game the longest gets the question, with yes already picked (`js/online.js`). Nobody answers: yes after 20 seconds.
- A game code is the chapter and 6 letters. The 6 letters are the room, so the room stays when the team goes on: when one player finishes a chapter, everybody goes to the next one (`PIXUI.finish` in `js/shared.js`). The game goes on when the player who started it leaves.
- **PLAY WITH FRIENDS** invites friends who are online or the whole clan into a waiting room: a pixel tavern (`js/hall.js`). Walk around, get a beer at the bar, tap an item on the rack to read about it. The player who made it presses START GAME, the door opens and everybody walks in.
- **Invites** pop up in the middle of the screen, also while you play a chapter alone (not while you are in a game with others).
- **Clan**: MULTIPLAYER on the Home screen shows how many games players of your clan play now. You come into those games without a question.
- **More players, live**: resources, monsters and their health follow the number of players in the game now, also when somebody comes in or leaves.
- **PVP** is off at first. Only the host (who made the game) turns it on or off, in LIST during the game.
- Chapters 1 to 3 play together through `js/team.js`: the same world from the game code, the others drawn where they are, and small events for what changes the world (a tree, a hit on a monster). Chapters 4 and 5 have their own code for it.
- More players: more monsters and more to collect, and everything comes back faster: `PIXNET.more(n)` is 1.25 × n (2 players: 2.5). Monsters and bosses get more health, but less than the number of players: `PIXNET.tough(n)` is 1 + 0.75 × (n − 1) (2 players: 1.75).

Test on your own computer, in two windows. Put `window.PIXONLINE=1` in `site/js/server.js` for the test:

```bash
npx wrangler dev -c rooms/wrangler.jsonc --port 8790
npx wrangler pages dev site --d1 DB --service ROOMS=pixel-survival-rooms --port 8788
```

</details>

<details>
<summary>👥 Players, friends and clans</summary>

The PLAYERS button is beside LOG OUT. The lists are in the D1 database (people, links, clans, teams in `_worker.js`, made by themselves). Only players who are logged in can see them, and only a name, a character, a clan and the day of the last login. Everybody can block others or leave the list. Friends, clans and teams need a yes from the other side. There is no chat outside an online game: keep it like that. The player who looks at PLAYERS is the first in the list, marked YOU.

TEAM UP starts an online game and calls the picked friends or clan members. They see it on their Home screen for 10 minutes.

Accounts and saves are in the D1 database and also in each browser. The server never gets a password, only a scrambled key of it. SETTING > ACCOUNT > DELETE ACCOUNT deletes everything about a player from the database. Only the number of the account stays (table gone), so that the player's other devices log out and delete their copy too. A new table with player data must also be added to remove in `_worker.js`.

Without an account server, make `js/server.js` empty: then accounts stay in each browser.

</details>

<details>
<summary>🐉 Special characters, pets and items</summary>

SKIN on the Home screen (`skin` in `js/shared.js`) has the ready-made characters and up to 4 looks that players make from colours (`SKIN.old`).

`js/characters.js` has the list `SPECIAL` (name, price, place). Characters are drawn in `HEROES`, pets in `PETS`, items in `deco` (hand), behind and front. They are only looks and are the same in every chapter. A new chapter calls `PIXHERO.pet(...)` just before it draws the player.

New ones must be this game's own designs, with a Vietnamese name in `js/lang-vi.js`.

</details>

<details>
<summary>🕹️ Moving</summary>

The joystick on the screen is the main way to move, on phones and computers. W A S D and the arrow keys work at the same time in every chapter. A new chapter uses `PIXUI.key(e)` for the pressed key and `PIXUI.dir(keys)` for the direction, and gives W, A, S and D no other job.

</details>

<details>
<summary>🪙 Coins and lives</summary>

Everything is in `js/shared.js`: `MODES` has the chance that a monster drops a coin in each mode, `DAY` how many coins monsters give at most on one day, `LIFE` the free lives of a new game in normal mode and the packs of extra lives in the shop. The 3 free lives are also in the text of `MODES` and in `js/lang-vi.js`. Coins and extra lives are the same in every chapter. They are kept in `SET.wal`, see `PURSE` in `js/shared.js`.

A new chapter sets `PIXUI.purse=SET` once, calls `PIXUI.drop(mode,x,y)` when a monster is beaten and `PIXUI.drawDrops(canvas)` while it draws. When the lives of a game are gone it asks `PIXUI.life()` for an extra one, and shows `PIXUI.out` when there is none.

The heart with the number of lives at the top right is the same in every chapter: `PIXUI.bar({...,lives:()=>[mode,lives]})` while playing and `PIXUI.corner(mode,lives)` on a start screen (`PIXUI.start` does it by itself, with modes and saved). It adds the bought lives in normal mode.

Online, everybody in the fight gets their own chance on a coin.

</details>

---

### Ideas from players (under CREDITS)

Players who are logged in write an idea under **CREDITS** (500 letters, 3 every 10 minutes and 10 a day; bad words, links, emails and phone numbers are refused). Everybody sees the newest ones with the name and the day. They are kept in the database (table `ideas`), not in a file of this repository, because players write them while the game runs.

Admins see **EDIT** and **DELETE** under every idea. An admin is a username in `ADMINS` at the end of the API part of `site/_worker.js` (for example `const ADMINS=['dinhnguyen'];`), or in the variable `ADMINS` of the Cloudflare Pages project (Settings > Variables, usernames with commas). A player can delete their own ideas. The Cloudflare dashboard (D1 > the database > table `ideas`) works too.

## 🙌 Credits

| Chapter | Storyline | Bosses and more |
|---------|-----------|-----------------|
| 1 | Đình Nguyên | Bosses and characters: Đình Nguyên, Anh Kiệt · Fishing idea: Tuấn Ngọc, Hoàng Anh |
| 2 | Đình Nguyên | Purple Bosses: Hoàng Anh, Tuấn Ngọc · Fishlemon: Tuấn Ngọc · Entity: Đình Nguyên, Hoàng Anh |
| 3 | Đình Nguyên | Fishlemon: Tuấn Ngọc · Entity: Đình Nguyên, Hoàng Anh |
| 4 | Đình Nguyên | Map: Khánh Chi · Boss: Anh Tuấn, Đình Nguyên, Khánh Chi, Anh Dũng · Spear of Justice: Đình Nguyên, Ice |
| 5 | Hoàng Anh | Map: Anh Tuấn, Khánh Minh · Boss: Đình Nguyên, Ice · Anh Bá Khí: Tuấn Ngọc |

The full credits of each chapter are in CREDITS on the Home screen.

---

## 🧰 Tech Overview

| Game | Accounts | Online play | Hosting |
|------|----------|-------------|---------|
| HTML, CSS, JavaScript | Cloudflare Worker + D1 | Cloudflare Worker (`rooms/`) | Cloudflare Pages |
