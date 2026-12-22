# Design: Advocacia Caresia

## Conceito
A espada-balança dourada da fachada do escritório é o objeto central. No topo ela fica atrás do Dr. Iago; com a rolagem ele sai de cena, a balança gira e pesa cada área do direito. O mesmo gesto de peso volta nas placas penduradas de "Como funciona".

## Cores (`:root` em `assets/css/styles.css`)
| Token | Valor | Uso |
|---|---|---|
| `--noite` | `#0b0a08` | fundo principal |
| `--ouro` | `#cf9f55` | painel Tributário, botões, rodapé |
| `--ouro-claro` | `#e8c88f` | destaque de texto sobre escuro |
| `--ouro-fundo` | `#7a5520` | ouro com contraste sobre marfim |
| `--marfim` | `#f4eddf` | texto claro e seções claras |
| `--nogueira` | `#2b1a0e` | painel Trabalhista, O escritório |
| `--tinta` | `#17120b` | texto sobre ouro e marfim |

## Tipografia
Boska 400 nos títulos; Sofia Sans no texto e na interface. Ambas em `assets/fonts`, sem serviço externo.

## Movimento
- `assets/js/main.js`: GSAP, ScrollTrigger, SplitText e Lenis, locais em `assets/vendor`. O topo fica fixado por 230% da tela e "Como funciona" anda na horizontal.
- `assets/js/balanca.js`: cena three.js montada por código. Lê `window.BALANCA` (posição, escala, giro e peso) a cada quadro e pausa fora da tela.
- Com movimento reduzido, sem JavaScript ou sem WebGL, todo o conteúdo aparece parado, com a balança em SVG.
- Tela de até 760 px, ou tablet em pé, usa a balança acima do índice; as demais usam a balança à esquerda.

## Regras
- Cantos retos, sem rótulos pequenos acima dos títulos, sem texto em degradê, sem numeração de seções.
- Alvos de toque de 44 px ou mais e contraste mínimo de 4,5:1.
- Texto sempre informativo (Provimento 205/2021 da OAB); não inventar números, casos ou promessas.
- Ao mudar o topo, refazer `assets/img/og-image.jpg` (captura em 1200×630).
