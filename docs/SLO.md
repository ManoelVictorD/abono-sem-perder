# SLO e recuperação - Abono Sem Perder

- **Objetivo:** demonstração disponível e íntegra; orçamento de erro
  mensal de 1% das verificações de uptime.
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Alerta por taxa de queima

Objetivo de disponibilidade da demonstração: 99% das verificações
horárias no mês, orçamento de erro de 1%. Queima de 6 ou mais em
janela longa de 24 h com janela curta de 1 h é incidente; 3 ou mais
em 72 h com 6 h é correção priorizada; 1 ou mais em 30 dias com 72 h
revisa o orçamento. Cálculo executável em `scripts/taxa-de-queima.mjs` e regra completa
em `docs/RUNBOOK.md`.

## Quando chamar uma pessoa (2026-12-26)

A issue do uptime horário só vira chamado de gente quando três coisas
se juntam: a página do abono fora do ar ou servindo conteúdo velho,
impacto visível para quem pode perder o prazo de saque, e uma ação
clara esperando decisão. Exemplo que acorda: duas verificações
seguidas falhando na semana do prazo final, porque aí cada hora fora
do ar pode custar o dinheiro de alguém. Exemplo que não acorda
ninguém: uma falha isolada que se recupera na verificação seguinte,
ou link externo de fonte oficial lento com a página respondendo. Isso
fica na fila da issue, com o orçamento de erro decidindo a prioridade,
e nunca vira alerta repetido para a mesma causa já registrada.
