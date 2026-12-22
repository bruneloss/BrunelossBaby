# sAUAUdável

Diário alimentar com foto do prato, cardápio, despensa, treinos em casa e ofensiva. Personagem: Biscoito.

Site estático, sem etapa de build. Para abrir localmente: `python3 -m http.server` nesta pasta. As mesmas telas rodam em dois lugares: no Claude (dados na conta, IA do Claude) e no app Android (dados no celular, IA no servidor próprio). `window.AndroidPonte` diz qual é.

| Arquivo | O que tem |
| --- | --- |
| `js/taco.js` | 591 alimentos da TACO e 10 complementos marcados como estimados |
| `js/calculo.js` | Metas, gramas a partir da geometria do prato, faixa de incerteza, ofensiva, restrições, compras |
| `js/ia.js` | Pedidos à IA (foto e cardápio) e limpeza das respostas |
| `js/camera.js` | Visor da câmera dentro do app, com guia do prato |
| `js/dados.js` | Armazenamento privado por pessoa |
| `js/cao.js`, `js/exercicios.js` | Personagem, poses animadas e os 24 exercícios |
| `js/app.js`, `css/app.css` | Telas e estilo |
| `android/` | App Android (`br.com.sauaudavel.app`): WebView com as telas embutidas, permissão da câmera, widgets |
| `servidor/` | Worker da Cloudflare: IA por Workers AI, limite diário, entrega do APK e aviso de versão nova |

Decisões: calorias sempre saem da tabela, nunca da IA; exercício não aumenta a meta; a ofensiva conta com 2 refeições ou o treino do dia, com 1 folga por semana; não há corte de calorias para menores de 18, gestantes, diabetes, doença renal ou histórico de transtorno alimentar.

Fontes: TACO (NEPA/Unicamp) via `marcelosanto/tabela_taco` (MIT); escala de movimento do transitions.dev; barra de vidro inspirada no Glisse (MIT).


## APK

O workflow `.github/workflows/sauaudavel.yml` publica o servidor, monta e assina o APK, testa a IA com fotos reais e abre o app num emulador. Precisa só do segredo `CLOUDFLARE_API_TOKEN` (Workers, KV e Workers AI).

A assinatura e a chave do app ficam no KV `sauaudavel`. **Se esse KV for apagado, as próximas versões não instalam por cima das antigas.** Limites diários e modelo de IA: `servidor/wrangler.toml`.

## Precisão da foto

`servidor/testes/precisao/` mede a IA do APK em pratos pesados em balança (Nutrition5k, Google, CC BY 4.0). Roda sozinho quando algo nessa pasta muda e gasta cerca de 10 das 90 análises do dia.

Resultado em 23 pratos: erro médio de 21% no peso total e 35% nas calorias; as calorias reais caíram dentro da faixa mostrada em 15 dos 23. O ajuste de 1,15 e a faixa foram calibrados nesses mesmos pratos, que são de refeitório americano: em comida brasileira pode ser diferente.
