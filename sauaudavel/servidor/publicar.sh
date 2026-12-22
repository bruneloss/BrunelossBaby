#!/usr/bin/env bash
# Publica o servidor e descobre o endereço dele.
set -euo pipefail
cd "$(dirname "$0")"
W="npx --yes wrangler@4"
$W deploy
printf '%s' "$CHAVE_APP" | $W secret put CHAVE_APP
SUB=$(curl -sSf -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" "https://api.cloudflare.com/client/v4/accounts/55b9892cfff71d18ba54c2ded7f64666/workers/subdomain" | node -pe 'JSON.parse(require("fs").readFileSync(0)).result.subdomain')
echo "URL_SERVIDOR=https://sauaudavel.$SUB.workers.dev" >> "$GITHUB_ENV"
echo "Servidor: https://sauaudavel.$SUB.workers.dev"
