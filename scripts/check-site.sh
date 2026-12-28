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

# Only asks if a name exists, so it does not make an account.
answer=$(curl -sS -X POST "https://$SITE_HOST/api/name" -H 'Content-Type: application/json' -d '{"name":"deploy check"}')
echo "Account server: $answer"
if ! jq -e 'has("known")' <<<"$answer" >/dev/null 2>&1; then
  echo "::error::The game is live, but the account server does not work, so log in and saves do not sync. An answer of 'setup' means the database is not connected as DB."
  exit 1
fi
