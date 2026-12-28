#!/usr/bin/env bash
# Finds the Cloudflare Pages project behind $SITE_HOST and writes its name and production branch to $GITHUB_OUTPUT.
# The project name can differ from the web address, so it is looked up instead of guessed.
set -euo pipefail

if [ -z "${CLOUDFLARE_API_TOKEN:-}" ]; then
  echo "::error::The repository secret CLOUDFLARE_API_TOKEN is missing. Add it under Settings > Secrets and variables > Actions."
  exit 1
fi

reply=$(curl -sS "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/pages/projects" \
  -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN")

if [ "$(jq -r '.success' <<<"$reply")" != "true" ]; then
  echo "::error::Cloudflare refused the key: $(jq -r '[.errors[]?.message] | join("; ")' <<<"$reply"). It needs the permission Account > Cloudflare Pages > Edit."
  exit 1
fi

project=$(jq -c --arg host "$SITE_HOST" '[.result[] | select(.subdomain == $host)][0] // empty' <<<"$reply")
if [ -z "$project" ]; then
  echo "::error::No Pages project uses the address $SITE_HOST in this Cloudflare account."
  exit 1
fi

if [ "$(jq -r '.deployment_configs.production.d1_databases.DB != null' <<<"$project")" != "true" ]; then
  echo "::warning::The database is not connected. In the Cloudflare project: Settings > Bindings > Add > D1 database, variable name DB. Then run this again."
fi

{
  echo "name=$(jq -r '.name' <<<"$project")"
  echo "branch=$(jq -r '.production_branch' <<<"$project")"
} | tee -a "$GITHUB_OUTPUT"
