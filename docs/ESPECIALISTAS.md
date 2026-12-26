# Especialistas por disciplina - abono-sem-perder (A110/F93)

Camada adicional aos 9 auditores AUD-01 a 09 e à auditoria mecânica: nenhum substitui o outro, ambos crescem, nada diminui. Achado de especialista que vira critério geral entra também no auditor/detector correspondente na mesma passada.

**Amarração:** vereditos conferidos na passada ESP-01 a ESP-07 de 21/12/2026 sobre a árvore resultante desta passada, marcada pela tag v1.0.0 com release e SBOM (push novo invalida o veredito afetado, A78).
**Evidência local desta passada:** 107 testes verdes, coverage linhas 100 / branches 100 / funções 100 / statements 100, lint, typecheck checkJs, fuzz 4000 iterações, build, console zero, axe 0 critical/serious nos 3 viewports, regressão visual com baselines olhadas, performance dentro do budget, canário A49 plantado.
Referência (arsenal/skill da disciplina + baseline) para decisão para evidência em cada linha; departamento sem superfície é N/A justificado, nunca pulado.

| ID | Departamento | Veredito | Referência, decisão e evidência |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | Dor real dez/2026 (Ministério do Trabalho e Emprego: 276.831 trabalhadores não sacaram R$ 304,8 milhões do abono 2026, com duas datas finais circulando) para verificação guiada de requisitos, valor, banco e prazo seguro, com roteiro de saque e bloco de golpe |
| ESP-02 | Arquitetura de software | PASSA | Núcleo puro `src/lib` (regras/validadores/relatório) + UI DOM textContent + PWA; benefício nunca consultado, zero fetch |
| ESP-03 | UX/UI/design system | PASSA | Identidade folha de calendário verde/amarelo com tokens versionados, estados completos, relatório copiável coerente com a UI |
| ESP-04 | Front-end | PASSA | JS com typecheck checkJs, sem innerHTML/fetch, console zero, coverage incluindo a UI |
| ESP-05 | Back-end/API | N/A | Sem servidor/API/banco: superfície inexistente; o aplicável (validação local, contratos internos) está em ESP-02/11/14 |
| ESP-06 | Dados/BI | PASSA | Regra com fonte nomeada/data/validade e workflow agendado de frescor diário que falha quando vence |
| ESP-07 | Mobile | PASSA | PWA instalável responsiva 390px, SW shell network-first versionado, toque de 44px ou mais |
| ESP-08 | Desktop | N/A | Sem app desktop empacotado: superfície inexistente |
| ESP-09 | IoT/embarcado | N/A | Sem firmware/hardware: superfície inexistente |
| ESP-10 | Cloud/DevOps/SRE | PASSA | Pages + CI com ZAP/CodeQL/Semgrep/Trivy/SBOM/uptime; custo zero |
| ESP-11 | Segurança ofensiva | PASSA | Prazo divergente, impeditivo escondido, valor fora da tabela, pedido de senha, XSS em salvo, importação gigante e URL forjada atacados em teste (`docs/TESTE-ADVERSARIO.md`) |
| ESP-12 | Segurança defensiva/AppSec | PASSA | CSP restritiva, frame-buster, actions pinadas por SHA + actions.lock, canário A49 plantado com trava |
| ESP-13 | Privacidade/LGPD/governança IA | PASSA | Dados só no aparelho; importação/exportação locais com teto e revalidação; nunca pede senha, CPF ou cartão |
| ESP-14 | QA/testes todas camadas | PASSA | Fuzz, mutação com break, coverage ratchet, regressão visual, axe, matriz por camada (`docs/MATRIZ-TESTES.md`) |
| ESP-15 | Performance | PASSA | Budget medido (JS+CSS gzip 12,5 KB/teto 15 KB, CLS 0,0172) e gate visual 3 viewports |
| ESP-16 | Acessibilidade | PASSA | Axe 0 critical/serious, foco visível, rótulos/legend, reduced-motion |
| ESP-17 | Código limpo/higiene | PASSA | Lint + typecheck checkJs reais, UI até 500 linhas, sem código morto do modelo (grep de resíduo limpo, só lista de proibidos) |
| ESP-18 | Documentação/DX | PASSA | README, DESIGN, arquitetura, matriz, teste adversário, auditoria de nascimento/especializada, arsenal |
| ESP-19 | Release/supply chain | PASSA | Lock com integrity, SBOM CycloneDX, actions pinadas + actions.lock, Dependabot com cooldown |
| ESP-20 | Observabilidade/incidente | PASSA | Uptime horário com issue, canário A49, plano de incidentes; sem telemetria externa |
| ESP-21 | Dados/ML/IA | N/A | Sem modelo/ML/IA própria: superfície inexistente; veredito determinístico auditável |

Canário A49: plantado em 21/12/2026, presente em README.md e THREAT-MODEL.md, conferido por leitura de arquivo; URL nunca acessada.

## Práticas itemizadas ESP-08 a ESP-14 (baseline A127/A128, 2026-12-20)

Veredito prática a prática, aplicável onde a superfície existe e N/A
só por superfície inexistente, conferido ao vivo nesta passada.

- ESP-08 Desktop: N/A, sem aplicativo desktop empacotado: superfície inexistente.
- ESP-09 IoT/embarcado: N/A, sem firmware nem hardware: superfície inexistente.

- ESP-10 Cloud/DevOps/SRE: sem servidor próprio nem nuvem paga; IaC,
  multi-AZ, IAM, cofre de segredo de nuvem, drift e FinOps são N/A por
  superfície inexistente (custo zero, GitHub Pages e Actions). SLO e
  orçamento de erro em `docs/SLO.md`, rollback em `docs/ROLLBACK.md`,
  entrega progressiva com canary de tráfego é N/A sem tráfego próprio:
  a promoção é o merge com CI verde e o rollback é a release anterior.
  Game day de resiliência é N/A sem serviço operado; a resiliência
  provada é a recuperação pela release anterior.
- ESP-11 Segurança ofensiva: superfície mapeada e ameaças em
  `THREAT-MODEL.md` (leitura STRIDE por ativo e fronteira), classes
  IDOR, corrida e exfiltração tratadas conforme a superfície abaixo,
  red team do próprio produto registrado em `docs/TESTE-ADVERSARIO.md`
  quando existe e purple team como validação de detecção pelo canário
  A49 e pelos scanners bloqueantes do CI.
- ESP-12 AppSec: OWASP SAMM como referência de maturidade; SCA com
  ferramenta e gate nomeados no CI (Dependabot com cooldown, Socket,
  Trivy e auditoria do ecossistema), DAST ZAP com `fail_action: true` e
  `.zap/rules.tsv` só com header impossível no GitHub Pages, lockfile
  íntegro conferido na instalação do CI, assinatura de artefato pela
  atestação do workflow de release com SBOM. VEX é N/A sem advisory não
  aplicável aberto; havendo um, o VEX nasce com ele. Análise de
  alcançabilidade: CodeQL e Semgrep no código próprio; govulncheck é
  N/A sem Go. Revisão obrigatória de pull request é N/A sem time: o
  gate é o CI bloqueante com CODEOWNERS.
- ESP-14 QA: pirâmide declarada em `docs/MATRIZ-TESTES.md` (muita
  unidade, integração e adversarial no meio, E2E e visual no topo),
  flaky zero: quarentena só com dono e prazo escritos na matriz, nunca
  teste desligado em silêncio; dados de teste isolados, sintéticos e
  limpos após a rodada; teste exploratório por sessão com charter
  registrado na matriz quando a superfície de UI muda.
- ESP-11 (superfície deste repositório): sem conta nem objeto de outro usuário, IDOR é N/A; corrida tratada na importação e no armazenamento local com revalidação; exfiltração bloqueada por CSP sem rede e provada em teste.
- ESP-13 Privacidade/LGPD/governança de IA Aplicada: privacy by design e by default: dado só no aparelho, base legal e finalidade em `PRIVACY.md`, retenção até a pessoa apagar ou exportar, zero telemetria de terceiros, sem IA própria e sem decisão automatizada sobre pessoa (o veredito orienta, quem decide é a pessoa), Shadow AI N/A sem ferramenta de IA no produto.

## Práticas itemizadas ESP-15 a ESP-21 (baseline A129/A130, 2026-12-20)

Veredito prática a prática, aplicável onde a superfície existe e N/A
só por superfície inexistente, conferido ao vivo nesta passada.

- ESP-15 Performance: aplicado. Orçamento medido no CI e
  `lighthouserc.json` com LCP até 2,5 s, CLS até 0,1, bloqueio até
  200 ms e teto de JavaScript e CSS do resumo de recursos.
  Core Web Vitals de campo medidos no aparelho por
  `observabilidade-ui.js`, com diagnóstico de INP por Long Animation
  Frames: quadro acima de 50 ms com bloqueio e script causador.
  RAIL, CSS crítico, preload, cache e perfil antes de otimizar
  declarados em `docs/PERFORMANCE.md`; teste de carga com p95 e p99 além do erro em `tests/carga.k6.js`. HTTP/2 ou superior é o
  do GitHub Pages onde a demonstração mora, sem servidor próprio
  para declarar; índice de banco e N+1 são N/A sem banco próprio.
- ESP-16 Acessibilidade: aplicado e verificado. Skip link com âncora
  real, landmarks, rótulos e regiões vivas nomeados, foco visível,
  alvo de toque de 44 por 44 px e linguagem simples. Critérios novos
  da WCAG 2.2 conferidos um a um: foco não obscurecido (2.4.11) sem
  elemento fixo cobrindo o foco e com margem de rolagem nos alvos,
  arrastar com alternativa de toque simples (2.5.7) sem gesto de
  arrastar obrigatório, alvo mínimo (2.5.8) acima do piso interno de
  44, ajuda consistente (3.2.6) no mesmo lugar em toda tela, entrada
  redundante evitada (3.3.7) sem pedir de novo o que já foi dado e
  autenticação acessível (3.3.8) sem teste de memória onde houver
  entrada. Axe executável e teclado conferidos no CI.
- ESP-17 Código limpo: aplicado. `.editorconfig` e `.gitattributes`
  presentes, lint, formato e typecheck reais reprovando no CI,
  cache e artefato gerado fora do versionamento, conventional
  commits declarados no `CONTRIBUTING.md`, refatoração protegida por
  teste de caracterização antes de mexer no comportamento. Knip executável no CI com entradas declaradas em `knip.json`, achado removido ou justificado um a um, com exceção declarada só para o runtime externo do k6, que não é dependência npm.
- ESP-18 Documentação e DX: aplicado. README com o que é, por que,
  como usar e captura da interface; `CONTRIBUTING.md`,
  `CODE_OF_CONDUCT.md`, templates de issue e de pull request,
  `CHANGELOG.md` no formato Keep a Changelog e `SUPPORT.md`.
  Documentação nos quatro modos do Diátaxis declarada em
  `docs/DOCUMENTACAO.md`, exemplo executável como está escrito,
  link relativo quebrado zero conferido por ferramenta no CI e
  onboarding pelo caminho do README em minutos. Documentação
  versionada separada é N/A sem versão pública paralela: o documento
  acompanha a release.
- ESP-19 Release e supply chain: aplicado. Tag SemVer com release e
  notas por versão, SBOM anexado e atestação de proveniência do
  workflow de release. Canal estável e de prévia declarados em
  `docs/RELEASE.md`, com verificação da atestação por quem consome
  em `scripts/verificar-atestacao.sh`, identidade do assinante
  conferida e caminho offline com bundle registrado.
- ESP-20 Observabilidade: aplicado. Fronteira de erro acessível na
  interface por `observabilidade-ui.js`, sem vazar dado pessoal.
  Runbook em `docs/RUNBOOK.md` com sinais, recuperação, postmortem
  sem culpa, painel de operação e custo de observabilidade zero
  declarado. Alerta de uptime que fecha só na recuperação e alerta
  por taxa de queima do orçamento de erro em janelas múltiplas no
  runbook e em `docs/SLO.md`, com calculadora executável. Métricas
  RED em serviço e USE em recurso declaradas por superfície no
  runbook; tracing distribuído é N/A sem serviço próprio em rede e
  log estruturado vale onde há serviço, sem dado pessoal.
- ESP-21 Dados, ML e IA Aplicada: N/A justificado: sem modelo de ML ou IA e sem conjunto de dados publicado; regras determinísticas com fonte, data e validade vigiadas por frescor. Veredito determinístico auditável dispensa cartão de modelo, e a avaliação humana amostral vale para mudança de regra, registrada no cartão de dados quando houver conjunto.

## ESP-16 Acessibilidade: cores forçadas (2026-12-22)

- Veredito: PASSA. Suporte real a `@media (forced-colors: active)` em
  `elevacao-a11y.css`, folha que a interface já carrega, sem redesenho e sem tocar
  na identidade fora desse modo.
- Critério: borda em `CanvasText`, fundo `Canvas`, link `LinkText`,
  botão `ButtonFace`/`ButtonText`, campo `Field`/`FieldText`, foco
  `:focus-visible` com contorno de 3px em `Highlight`, estado atual e
  selecionado com contorno `Highlight`, desabilitado em `GrayText`,
  selo/status/alerta com borda própria para nenhuma informação depender
  só de cor de fundo, e `canvas`/`svg`/`img` com
  `forced-color-adjust: auto`. Nenhum `forced-color-adjust: none`: a
  paleta escolhida pela pessoa nunca é anulada.
- Gate executável: `tests/forced-colors-esp16.test.js` cobra a media query, o foco visível em
  `Highlight`, as cores do sistema e a ligação da folha na página, na
  suíte de testes que o CI já executa. Remover o bloco reprova o CI.
- Prova de render: Chromium headless local com emulação
  `forced-colors: active` via CDP sobre a página real do repositório,
  com `matchMedia` ativo e estilos computados conferidos; números e
  HEAD final no relatório da passada de 2026-12-22 16:30, frente B.

## Passada ESP-18 e ESP-19 de 2026-12-23

- ESP-18 Documentação e DX: PASSA nesta passada. Criado `llms.txt` na raiz com título, resumo coerente com o README e links só para arquivos existentes, conferidos um a um. Índice Diátaxis em `docs/DOCUMENTACAO.md` separando tutorial, guia de tarefa, referência e explicação sobre os documentos que existem, com modo ausente registrado quando for o caso, sem conteúdo inventado.
- ESP-19 Release e supply chain: PASSA nesta passada no recorte conferido. `SECURITY.md` ganhou tabela de versões suportadas verdadeira para a versão real do repo (1.0.0), preservado o canal de reporte já existente. CHANGELOG conferido contra essa versão. Guia de release existente em docs/RELEASE.md.

## ESP-20 Observabilidade e incidente: correção pós-re-auditoria de 2026-12-23

- Veredito ESP-20: PASSA nesta correção. A re-auditoria da passada de 2026-12-23 16:30 reprovou `docs/RUNBOOK.md` por similaridade de molde com runbooks de outros repositórios. O documento foi reescrito específico deste serviço: runbook reescrito em torno do prazo de saque e do frescor das fontes oficiais, com diagnóstico por sintoma do visitante. Temas de subida, saúde, diagnóstico, rollback e escalação presentes, com comandos reais do repositório.

## Passada ESP-15 a ESP-21 de 2026-12-26

Verificação sobre a árvore desta passada, com correção aplicada onde
faltava. O fio condutor foi o prazo de saque do abono: tudo que pode
fazer alguém perder a data entrou na conferência.

- ESP-15, imagem responsiva: N/A. A página não exibe imagem de
  conteúdo; os únicos arquivos raster são ícones do manifesto e
  capturas de tela da demonstração, que não entram no fluxo de
  leitura de quem confere se tem abono parado. Sem elemento de
  imagem na página, não há candidato de srcset para declarar.
- ESP-16, título de página: PASSA. O título único diz o produto e a
  pergunta que o visitante traz, sobre abono PIS/Pasep 2026 parado, e
  a página é uma só, sem troca de vista que pedisse título novo.
- ESP-17, exceção capturada: PASSA. Varredura executada nos arquivos
  de código atrás de captura vazia ou silenciosa; os blocos restantes
  registram o motivo em comentário, como o frame-buster que mantém o
  conteúdo no frame sem vazar nada e a observabilidade que degrada
  sem quebrar quando a API falta. Nenhum catch vazio restou.
- ESP-18, variáveis de ambiente: PASSA com correção. Nasceu
  `.env.example` documentando APP_URL, CHROMIUM_EXECUTABLE e o CI da
  plataforma, com finalidade, obrigatoriedade e exemplo fictício; a
  página publicada continua sem ler variável nenhuma.
- ESP-19, revisão de dependência no PR: PASSA. O job
  dependency-review do ci.yml roda só em pull request, com a action
  fixada por SHA completo e registrada no actions.lock, reprovando
  vulnerabilidade alta ou crítica em dependência adicionada ou
  atualizada.
- ESP-20, alerta acionável: PASSA com correção. O docs/SLO.md ganhou
  o critério de chamar uma pessoa amarrado à semana do prazo final:
  urgência, ação possível e impacto em quem pode perder o saque,
  juntos; o resto fica na issue do uptime.
- ESP-21, esquema de dados de treino e serviço: N/A. Não há modelo,
  treino nem serviço de inferência; a regra do abono é determinística
  e conferida contra as fontes oficiais citadas.
