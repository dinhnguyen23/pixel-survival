#!/usr/bin/env bash
# Sends the game server for online play (rooms/) to Cloudflare and connects it to the website as ROOMS.
# Writes on=1 to $GITHUB_OUTPUT when online play works. It never stops the update of the website: without the
# permission Account > Workers Scripts > Edit, the website goes live without the PLAY ONLINE button.
set -uo pipefail
api=https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID
cf() { curl -sS --retry 2 -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" -H 'Content-Type: application/json' "$@"; }
connected() { jq -e '.result.deployment_configs.production.services.ROOMS.service == "pixel-survival-rooms"' >/dev/null 2>&1; }

project=$(cf "$api/pages/projects/$PROJECT")

# Cloudflare wants every account with Workers to have a workers.dev name, also when it is not used.
if [ "$(cf "$api/workers/subdomain" | jq -r '.errors[0].code // empty')" = 10007 ]; then
  cf -X PUT "$api/workers/subdomain" -d "{\"subdomain\":\"pixel-survival-${CLOUDFLARE_ACCOUNT_ID:0:8}\"}" | jq -c '{success, errors}'
fi

if ! npx --yes wrangler@4.177.0 deploy -c rooms/wrangler.jsonc; then
  if connected <<<"$project"; then
    echo "::warning::The game server was not updated. The one from before keeps running."
    echo "on=1" >> "$GITHUB_OUTPUT"
  else
    echo "::warning::Online play is off: the game server could not be sent to Cloudflare. The key needs the permission Account > Workers Scripts > Edit."
  fi
  exit 0
fi

if ! connected <<<"$project"; then
  database=$(jq -c '.result.deployment_configs.production.d1_databases // {}' <<<"$project")
  cf -X PATCH "$api/pages/projects/$PROJECT" -d '{"deployment_configs":{"production":{"services":{"ROOMS":{"service":"pixel-survival-rooms","environment":"production"}}}}}' | jq -c '{success, errors}'
  project=$(cf "$api/pages/projects/$PROJECT")
  # The accounts are in this database, so look twice that it is still connected.
  if [ "$(jq -c '.result.deployment_configs.production.d1_databases // {}' <<<"$project")" != "$database" ]; then
    echo "::warning::The database connection changed. Putting it back."
    cf -X PATCH "$api/pages/projects/$PROJECT" -d "{\"deployment_configs\":{\"production\":{\"d1_databases\":$database}}}" | jq -c '{success, errors}'
  fi
  if ! connected <<<"$project"; then
    echo "::warning::Online play is off: the game server is not connected to the website."
    exit 0
  fi
fi
echo "on=1" >> "$GITHUB_OUTPUT"
