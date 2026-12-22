# sAUAUdável (modelo de teste)

Diário alimentar com foto do prato, cardápio, despensa, treinos em casa e ofensiva. Personagem: Biscoito.

Site estático, sem etapa de build. Para abrir localmente: `python3 -m http.server` nesta pasta. Sem o Claude em volta, a análise por IA fica desligada e os dados ficam no navegador.

| Arquivo | O que tem |
| --- | --- |
| `js/taco.js` | 591 alimentos da TACO e 10 complementos marcados como estimados |
| `js/calculo.js` | Metas, gramas a partir da geometria do prato, faixa de incerteza, ofensiva, restrições, compras |
| `js/ia.js` | Pedidos à IA (foto e cardápio) e limpeza das respostas |
| `js/dados.js` | Armazenamento privado por pessoa |
| `js/cao.js`, `js/exercicios.js` | Personagem, poses animadas e os 24 exercícios |
| `js/app.js`, `css/app.css` | Telas e estilo |

Decisões: calorias sempre saem da tabela, nunca da IA; exercício não aumenta a meta; a ofensiva conta com 2 refeições ou o treino do dia, com 1 folga por semana; não há corte de calorias para menores de 18, gestantes, diabetes, doença renal ou histórico de transtorno alimentar.

Fontes: TACO (NEPA/Unicamp) via `marcelosanto/tabela_taco` (MIT); escala de movimento do transitions.dev; barra de vidro inspirada no Glisse (MIT).
