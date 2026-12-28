#!/usr/bin/env bash
# Checks that the live website shows the new version and that its account server can reach the database.
set -uo pipefail
live=$(mktemp)

for try in $(seq 1 12); do
  if curl -fsS -H 'Cache-Control: no-cache' "https://$SITE_HOST/version.txt?$GITHUB_RUN_ID-$try" -o "$live" && [ "$(cat "$live")" = "$GITHUB_SHA" ]; then
    echo "The new version is live."
    break
  fi
  if [ "$try" = 12 ]; then
    echo "::error::https://$SITE_HOST does not show the new version."
    exit 1
  fi
  sleep 5
done

# The code of the Home screen must be there, and browsers must be allowed to keep it (scripts/build.mjs).
# It asks for the same address as a player. Right after an update, some files can need a few seconds more.
page=$(curl -fsS -H 'Cache-Control: no-cache' "https://$SITE_HOST/?$GITHUB_RUN_ID")
for file in $(grep -oE '(src|href)="(js|css|assets)/[^"]+"' <<<"$page" | cut -d'"' -f2 | sort -u); do
  for try in $(seq 1 10); do
    head=$(curl -sS -o /dev/null -D - "https://$SITE_HOST/$file")
    if grep -qE '^HTTP/[0-9.]+ 200' <<<"$head" && ! grep -qi '^content-type: text/html' <<<"$head" && grep -qi '^cache-control:.*immutable' <<<"$head"; then break; fi
    if [ "$try" = 10 ]; then
      echo "$head"
      echo "::error::$file is missing on the live website, or browsers do not keep it."
      exit 1
    fi
    [ "$try" = 1 ] && echo "$file is not ready:" && echo "$head"
    sleep 5
  done
done
echo "The files of the Home screen are there."

# Only asks if a name exists, so it does not make an account.
answer=$(curl -sS -X POST "https://$SITE_HOST/api/name" -H 'Content-Type: application/json' -d '{"name":"deploy check"}')
echo "Account server: $answer"
if ! jq -e 'has("known")' <<<"$answer" >/dev/null 2>&1; then
  echo "::error::The game is live, but the account server does not work, so log in and saves do not sync. An answer of 'setup' means the database is not connected as DB."
  exit 1
fi

if [ "${ONLINE:-}" = 1 ]; then
  answer=$(curl -sS -X POST "https://$SITE_HOST/api/online" -H 'Content-Type: application/json' -d '{}')
  echo "Game server: $answer"
  # Knocks on the door without a log in: the answer 101 means that players can connect.
  door=$(curl -sS --http1.1 --max-time 5 -o /dev/null -w '%{http_code}' "https://$SITE_HOST/api/play?code=5check2" -H "Origin: https://$SITE_HOST" -H 'Connection: Upgrade' -H 'Upgrade: websocket' \
    -H 'Sec-WebSocket-Version: 13' -H "Sec-WebSocket-Key: $(head -c 16 /dev/urandom | base64)" -H 'Sec-WebSocket-Protocol: pix, none' || true)
  echo "Door for players: $door"
  if ! jq -e '.on == true' <<<"$answer" >/dev/null 2>&1 || [ "${door:0:3}" != 101 ]; then
    echo "::error::The game is live, but playing online does not work."
    exit 1
  fi
fi
