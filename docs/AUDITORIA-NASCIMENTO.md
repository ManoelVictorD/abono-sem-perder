# Auditoria de nascimento - AUD-01 a AUD-09 (baseline A98-A106)

Gate de nascimento do lote 21/12/2026 (aprovado em 19/12/2026 18:18, row 3858). Vereditos sobre a árvore do commit de nascimento; o SHA exato é registrado no fechamento do lote (push novo invalida o veredito afetado, A78). Auditor que reprova corrige e re-verifica na mesma passada.

## AUD-01 Design/personalidade - PASSA

Identidade atribuída: folha de calendário de dezembro, papel quente `#f6efdd`, tinta `#17301f`, verde escuro `#0d3b2e`, amarelo de calendário `#f2b705`, vermelho da data divergente `#b3261e`, ticket de prazo com picote, ficha em grade de duas colunas e barra dos 12 meses do ano-base. Folha de contato contra os vizinhos recentes: o modelo do lote anterior era uma escada lavanda/ameixa que subia degrau a degrau; aqui a página é a última semana de dezembro com o dia 28 em verde e o dia 30 riscado em vermelho, ficha numerada e ticket de valor. Diferenciação estrutural, não troca de cor: sem degraus, sem trilho, sem grade de cards genérica, sem gradiente. Detector de semelhança A140-A145 mediu 0,61 contra o modelo e 0,62 contra os irmãos recentes (reprova a partir de 0,70), na mesma faixa que os irmãos têm entre si, com diferenciação provada na folha de contato e segunda verificação olhando os screenshots; varredura de sinais de padrão de IA sem reprovação. Paleta Armadaine ausente por trava em teste; nenhum logo de banco ou governo imitado. Resíduo do modelo conferido por grep: só a lista de termos proibidos do teste estático cita o modelo.

## AUD-02 Layout visual - PASSA

Screenshots desktop 1440x900, tablet 768x1024 e mobile 390x844 (inicial + resultado do exemplo; baselines em `tests/visual/`) **olhados** um a um: zero sobreposição, zero corte de texto/botão, zero overflow horizontal (reprovado por script), cartão do veredito legível nos três, selos de requisito sem encostar no título, calendário sem invadir o texto. Matriz A149 de 8 larguras (320 a 1920px) e 2 paisagens verificada com rolagem até o fim, overflow zero e menor alvo de toque de 44px, capturas de 320, 768 e 1440px olhadas. Português conferido no render, sem travessão em nenhum material.

## AUD-03 UX/navegação/responsivo - PASSA

Tarefa principal executada: responder a ficha (vínculo, cadastro, trabalho, meses, renda, dados, saque, sinais) até o cartão do veredito com valor, banco e prazo, requisito por requisito, roteiro de saque e salvar/abrir salvo (console-check percorre exemplo, salvar, abrir). Exemplo em um toque. Erro de preenchimento volta com lista legível, sem beco sem saída. Mobile não é desktop encolhido: topo empilha, ficha vira uma coluna, calendário reflui, alvos de 44px ou mais.

## AUD-04 Acessibilidade/performance visual - PASSA

Axe-core no Chromium real, 3 viewports x tela inicial e resultado, zero violação critical/serious e nenhuma regra desligada (contraste incluído). Rótulos/`fieldset`+`legend` em todos os campos, `aria-live` no resultado, foco visível, toque de 44px ou mais, `prefers-reduced-motion` respeitado (sem animação). Performance medida: JS+CSS gzip 12,5 KB (teto 15 KB), HTML gzip 3,9 KB (teto 6 KB), CLS 0,0172 (teto 0,1), carregamento local 2113 ms dentro do teto de 3 s, `scripts/performance-budget.mjs`.

## AUD-05 Front-end - PASSA

Estado derivado do núcleo puro `avaliar()`; salvos relidos do storage a cada renderização. Zero `innerHTML` (trava + teste), zero `fetch` (o benefício nunca é consultado, travado em teste), zero mensagem de console no fluxo completo (A39), arquivos de UI abaixo de 520 linhas. Erro de storage/clipboard/importação degrada com mensagem, sem tela branca. 107 testes verdes, coverage linhas 100 / branches 100 / funções 100 / statements 100 com thresholds ratchet.

## AUD-06 Back-end - N/A por superfície inexistente

Sem servidor, API, banco, login ou pagamento: PWA estático 100% local. A validação que existiria no servidor vive no núcleo puro com testes adversariais e fuzz de 4000 iterações.

## AUD-07 Full-stack - N/A por superfície inexistente

Sem integração cliente-servidor. O contrato interno (JSON de exportação) é validado na importação com round-trip testado e descarte de campo estranho, inclusive senha.

## AUD-08 Arsenal/referências - PASSA

Cadeia referência, decisão e evidência em `docs/ARSENAL-2026-12-21.md`: folha de calendário para a identidade; referências criativas nomeadas de 20/12 com adotado/adaptado/rejeitado por decisão em `docs/DESIGN.md`; tokens para `:root`; axe/Playwright/Stryker para os gates; Ministério do Trabalho e Emprego, Caixa e Banco do Brasil para regras com fonte+data. Sem bolha temática: o produto é benefício trabalhista com prazo para pessoa comum, fora do eixo IA/LGPD/Cybersecurity como vitrine.

## AUD-09 Cético independente - PASSA

Refutação tentada sobre a evidência bruta: caso completo não marca sem-direito; cada impeditivo sozinho marca sem-direito; não sei em tudo marca confira, nunca direito por chute; meses fora de 1 a 12 não geram valor; 27/12 confere, 28/12 é hoje, 29/12 venceu; já sacou manda sobre impeditivo; pedido de senha gera bloco de golpe sem mudar o direito; XSS em rótulo salvo vira texto; importação gigante recusada antes de ler; parâmetro de URL forjado ignorado; canário A49 plantado em 21/12/2026 e conferido por leitura de arquivo (URL nunca acessada). Nenhuma ressalva restante no nascimento.
