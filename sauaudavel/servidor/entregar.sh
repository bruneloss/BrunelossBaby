#!/usr/bin/env bash
# Coloca o APK novo no servidor: o app instalado avisa que existe atualização.
set -euo pipefail
cd "$(dirname "$0")"
W="npx --yes wrangler@4"
KV="--namespace-id 81ea2cba2c5d409e95274f2aed3fd35f --remote"
$W kv key put apk $KV --path ../android/app/build/outputs/apk/release/app-release.apk
$W kv key put apk_versao "$VERSAO_CODIGO" $KV
