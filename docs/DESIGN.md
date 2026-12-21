# Design - Abono Sem Perder

## Identidade atribuída (lote 21/12/2026)

**A folha do calendário de dezembro como estrutura da página.** A metáfora organiza a composição inteira, não enfeita um formulário: o topo é a última semana do ano desenhada em dias reais (21 a 31), com o dia 28 em verde como prazo seguro do Ministério do Trabalho e Emprego, o dia 29 em amarelo como risco e o dia 30 em vermelho riscado como a data divergente da página da Caixa. A navegação é um ticket de prazo com picote tracejado e o resumo do essencial em fundo verde escuro. O formulário é uma ficha de conferência em grade de duas colunas com perguntas numeradas. O resultado é um cartão com ticket de valor e a barra dos 12 meses do ano-base preenchida mês a mês, com movimento real de subida dos segmentos. Cada requisito ganha selo textual próprio ("Cumprido" / "Confira" / "Impede" / "Golpe") e borda na cor do nível.

Nenhuma cor da paleta Armadaine (`#0A1628`, `#00D4B8`, `#FFB020`): trava em `tests/static.test.js`. Nenhum logo ou marca de banco ou governo imitado: o calendário é genérico e o aviso educativo declara que não há vínculo com a Caixa, o Banco do Brasil ou o governo. Nenhum layout de outro projeto: aqui não há escada, trilho de degraus nem painel; é uma folha de calendário com ficha e ticket.

## Referências criativas consultadas (baseline A140-A147, regras 65-67)

Referências nomeadas consideradas antes de codar: Henry Desroches, Ines Cherif, Bruno Arizio, Luis Bizarro, David Heckhoff, ITom, Naresh Khatri, Jay Perry, GSAP ScrollTrigger, Lenis, Three.js, OGL e as skills oil-ui, superdesign-skill, ui-craft e designtaste. Registro por decisão:

- **Identidade:** adotada a direção editorial de folha impressa (calendário de parede brasileiro) como objeto assinatura, na linha de composição tipográfica forte das referências nomeadas; rejeitado arquétipo de painel financeiro genérico e qualquer recoloração de projeto irmão.
- **Layout:** adaptada a grade editorial com ticket lateral fixo e ficha em duas colunas; rejeitado hero centralizado com cards iguais e formulário em cartão estreito único.
- **Movimento:** movimento real e coerente sem biblioteca pesada: segmentos da barra de meses sobem ao montar o resultado, skeleton com brilho no carregamento e toast com transição; GSAP ScrollTrigger, Lenis, Three.js e OGL avaliados e rejeitados para este tipo de interface (ferramenta de conferência rápida no celular, orçamento de performance apertado, sem cena 3D nem rolagem coreografada que ajude a decidir). Movimento reduzido desliga as animações.
- **Tipografia:** Liberation Sans auto-hospedada em woff2 com subset do próprio arquivo (licença SIL OFL conferida), títulos pesados e caixa mista; rejeitada fonte externa de CDN por privacidade, performance e determinismo da regressão visual.
- **Stack justificada (A149):** Vite + JavaScript puro com módulos testáveis, comparado a Astro e a framework de UI: a página é uma ferramenta local de uma tela com estado pequeno; Astro traria ilhas e build mais pesado sem ganho para o usuário, e framework de UI aumentaria o JavaScript inicial muito além do necessário. HTML, CSS e JS puros aqui são a escolha certa medida, não teto criativo: orçamento declarado em `docs/PERFORMANCE.md` (JS inicial até 200 KB gzip, CSS até 50 KB gzip, fontes até 100 KB woff2) e medido no gate. Degradação sem JavaScript mostra aviso legível; sem WebGL nada quebra porque não há WebGL; economia de dados é respeitada pelo shell leve e offline.
- **Anti-referências:** gradiente roxo de IA, card genérico recolordido, ilustração de banco de imagem, selo sobrepondo linha, texto pequeno poluindo a tela, imagem estática de projeto como prova. Prova é a interface real: screenshots versionados e olhados, barra de meses calculada do caso real.

## Tokens (versionados em `src/styles.css`, `:root`)

| Token | Valor | Uso |
| --- | --- | --- |
| `--papel` / `--papel-cartao` | `#f6efdd` / `#fffdf4` | fundo papel quente e superfície da ficha |
| `--tinta` / `--tinta-suave` | `#17301f` / `#43584a` | texto principal e secundário |
| `--verde` / `--verde-escuro` / `--verde-fundo` | `#146c43` / `#0d3b2e` / `#e0efe2` | prazo seguro, topo, direito provável |
| `--amarelo` / `--amarelo-fundo` | `#f2b705` / `#fdf0c8` | faixa do calendário, risco, conferir |
| `--vermelho` / `--vermelho-fundo` | `#b3261e` / `#fbe7e0` | data divergente, impeditivo, golpe |
| `--atencao` / `--atencao-fundo` | `#7a4d00` / `#fdf0d0` | pontos a conferir |
| `--borda` / `--linha-form` | `#d8c9a3` / `#8a7a4d` | bordas e linha da ficha |
| `--fonte-titulo` / `--fonte-corpo` | Liberation Sans embutida (woff2, OFL) | títulos pesados e leitura |
| `--esp-1..4`, `--raio`, `--sombra` | escala de respiro | espaçamento consistente |

Cor nunca é o único sinal: cada cartão traz o veredito em frase completa, cada requisito traz selo textual e o dia divergente traz risco e rótulo. Contraste conferido pelo axe nos 3 viewports (regra de contraste ligada, zero critical/serious) e alvo de toque de 44px ou mais.

## Componentes

- **Folha de calendário**: topo verde escuro com faixa amarela, título empilhado, selo "Prazo seguro: 28 de dezembro" e a última semana de dezembro em dias reais.
- **Ticket de prazo**: navegação com picote tracejado e resumo do essencial, fixo no computador e em faixa no tablet/celular.
- **Ficha de conferência**: oito perguntas numeradas em grade, opções em `fieldset` com alvo de 44px e ajuda curta sob o campo de meses.
- **Botão principal**: verde em pílula, com hover, active e desabilitado estilizados.
- **Cartão do veredito**: fundo na cor do veredito, kicker de conferência local, detalhe em frase completa e ticket de valor com barra de 12 meses.
- **Requisitos**: itens com borda esquerda na cor do nível, selo textual, título, explicação e fonte+data em texto suave.
- **Bloco de golpe**: moldura vermelha com passos numerados quando há mensagem pedindo senha ou pagamento.
- **Roteiro e alertas**: lista numerada de saque e lista de alertas antes de sacar.

## Estados, responsivo e matriz de larguras (A149/A150)

Carregando (skeleton com aria-busy no boot e na importação, sem salto de layout), vazio (antes da conferência), erro (preenchimento, com recuperação), sucesso (veredito), salvo/abrir/apagar, toast de confirmação, hover/focus/active com foco visível (`:focus-visible`), desabilitado estilizado, `prefers-reduced-motion` respeitado e impressão limpa. Breakpoints em 1024px (topo e ticket empilham), 720px (ficha em uma coluna, calendário em 3 colunas) e 380px (calendário em 2 colunas). Matriz de larguras 320, 390, 430, 768, 1024, 1280, 1440 e 1920px mais paisagem de celular e tablet verificada no nascimento com rolagem até o fim, zero rolagem horizontal, alinhamento conferido e capturas olhadas nas larguras-chave; gate executável cobre 1440x900, 768x1024 e 390x844 com regressão visual, axe e console zero.
