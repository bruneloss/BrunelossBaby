#!/usr/bin/env bash
# Assinatura do APK e chave do app: criadas uma vez e guardadas no KV só deste app.
# Com a mesma assinatura, cada versão nova instala por cima da anterior.
set -euo pipefail
cd "$(dirname "$0")"
W="npx --yes wrangler@4"
KV="--namespace-id 81ea2cba2c5d409e95274f2aed3fd35f --remote"
ARQ="$RUNNER_TEMP/sauaudavel.jks"
# se a lista falhar, o script para aqui: nunca cria chave nova por causa de um erro de rede
LISTA=$($W kv key list $KV)
tem() { grep -q "\"name\": *\"$1\"" <<<"$LISTA"; }
ler() { $W kv key get "$1" $KV --text; }
if tem assinatura && tem assinatura_senha; then
  SENHA=$(ler assinatura_senha); echo "::add-mask::$SENHA"
  ler assinatura | base64 -d > "$ARQ"
  echo "Usando a assinatura guardada."
else
  SENHA=$(openssl rand -hex 16); echo "::add-mask::$SENHA"
  keytool -genkeypair -keystore "$ARQ" -alias sauaudavel -keyalg RSA -keysize 2048 -validity 10000 -storepass "$SENHA" -keypass "$SENHA" -dname "CN=sAUAUdavel, C=BR" 2>/dev/null
  base64 -w0 "$ARQ" > "$RUNNER_TEMP/jks.b64"
  $W kv key put assinatura $KV --path "$RUNNER_TEMP/jks.b64" >/dev/null
  $W kv key put assinatura_senha "$SENHA" $KV >/dev/null
  echo "Assinatura nova criada e guardada."
fi
keytool -list -keystore "$ARQ" -storepass "$SENHA" >/dev/null 2>&1 || { echo "::error::A assinatura guardada não abre"; exit 1; }
if tem chave_app; then CHAVE=$(ler chave_app); else CHAVE=$(openssl rand -hex 24); $W kv key put chave_app "$CHAVE" $KV >/dev/null; fi
echo "::add-mask::$CHAVE"
[ ${#CHAVE} -eq 48 ] || { echo "::error::Chave do app inválida"; exit 1; }
{ echo "KEYSTORE_ARQUIVO=$ARQ"; echo "KEYSTORE_SENHA=$SENHA"; echo "CHAVE_APP=$CHAVE"; } >> "$GITHUB_ENV"
