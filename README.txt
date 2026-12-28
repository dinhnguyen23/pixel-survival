PIXEL SURVIVAL - website files (in site/)

index.html              the menu with the three chapters (open this one first)
chapter-1.html          Desert Island
chapter-2-3.html        Contain and sanity, The Under World
chapter-4.html          The haunted school

css/                    how each page looks
js/chapter-1.js ...     the game code for each chapter
js/music.js             plays the songs            (used by all chapters)
js/accounts.js          the one account for all chapters, and saves
js/pixel-painter.js     draws the pixel shapes     (used by all chapters)
js/lang.js              the Tiếng Việt / English buttons and how texts are swapped
js/lang-vi.js           all Vietnamese texts (new English text? add a line here)
js/peerjs.min.js        PeerJS 1.5.4 for multiplayer, MIT licence, https://peerjs.com
assets/music, assets/pics, assets/fonts
_worker.js              the account server (Cloudflare): log in, passwords, saves
_routes.json, _headers  settings for Cloudflare
js/server.js            tells the game that this website has an account server

UPDATES
The website files are in the folder site/. Every change on the main branch goes to
https://pixel-survival-d8t.pages.dev by itself (.github/workflows/deploy.yml).
It needs the repository secret CLOUDFLARE_API_TOKEN (Cloudflare key: Account > Cloudflare Pages > Edit).
The D1 database is connected in the Cloudflare dashboard with the variable name DB. Don't add a wrangler
config file, because it would replace that setting.

Accounts and saves are in the D1 database and also in each browser. The server never gets a password, only a scrambled key of it.
Without an account server, make js/server.js empty: then accounts stay in each browser.
