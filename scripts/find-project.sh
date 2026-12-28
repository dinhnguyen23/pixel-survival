#!/usr/bin/env bash
# Finds the Cloudflare Pages project behind $SITE_HOST and writes its name and production branch to $GITHUB_OUTPUT.
# The project name can differ from the web address, so it is looked up instead of guessed.
set -euo pipefail

if [ -z "${CLOUDFLARE_API_TOKEN:-}" ]; then
  echo "::error::The repository secret CLOUDFLARE_API_TOKEN is missing. Add it under Settings > Secrets and variables > Actions."
  exit 1
fi

# Says what kind of text the secret holds, never the text itself: the logs of a public repository are public.
key=$CLOUDFLARE_API_TOKEN
case "$key" in
  *[[:space:]]*) kind="text with a space or a new line in it, so more than the key was pasted" ;;
  cfut_*|cfat_*) kind="an API token" ;;
  *cfut_*|*cfat_*) kind="an API token with extra characters before it" ;;
  *[*•.…]*) kind="hidden dots or stars, or a shortened key, instead of the key" ;;
  cfk_*) kind="the Global API Key, which is the wrong one" ;;
  *) if [[ "$key" =~ ^[0-9a-f-]{32,37}$ ]]; then kind="an ID or an old Global API Key, not an API token"; else kind="something without the usual start of a Cloudflare API token (cfut_ or cfat_)"; fi ;;
esac
kind="$kind (${#key} characters, a new key has about 53)"
echo "The saved secret looks like: $kind"

ask() {
  curl -sS "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/pages/projects" \
    -H "Authorization: Bearer $1"
}

prefix=
reply=$(ask "$key")
# A key saved without its first five letters still works once they are put back.
if [ "$(jq -r '.success' <<<"$reply")" != "true" ] && [[ "$key" =~ ^[0-9A-Za-z]{48}$ ]]; then
  for start in cfut_ cfat_; do
    again=$(ask "$start$key")
    if [ "$(jq -r '.success' <<<"$again")" = "true" ]; then
      echo "The saved key is missing its start, $start. It is added for this update."
      prefix=$start
      reply=$again
      break
    fi
  done
fi

if [ "$(jq -r '.success' <<<"$reply")" != "true" ]; then
  echo "::error::Cloudflare refused the key: $(jq -r '[.errors[]?.message] | join("; ")' <<<"$reply") The saved secret looks like $kind. It needs the permission Account > Cloudflare Pages > Edit."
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
  echo "prefix=$prefix"
  echo "name=$(jq -r '.name' <<<"$project")"
  echo "branch=$(jq -r '.production_branch' <<<"$project")"
} | tee -a "$GITHUB_OUTPUT"
