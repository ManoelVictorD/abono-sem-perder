# Arquitetura - Abono Sem Perder

PWA estático 100% local. Sem backend, sem login, sem rede com dado do usuário. A página nunca consulta o benefício de verdade nem pede senha ou CPF (trava em `tests/static.test.js`: nenhum `fetch`/XHR no app).

```
index.html          casca + ficha de conferência + fontes (pt-BR)
src/main.js         fiação: formulário, salvos, export/import, SW
src/ui.js           DOM do resultado/salvos (createElement + textContent)
src/styles.css      tokens + identidade folha de calendário verde/amarelo
src/lib/regras.js   núcleo puro: requisitos, valor, banco, prazo, roteiro
src/lib/dados.js    fatos e regras com fonte/data/validade, opções fechadas
src/lib/validators.js  saneamento de entrada/URL
src/lib/store.js    conferências salvas só no localStorage
src/lib/relatorio.js   resumo em texto puro
public/sw.js        service worker: só shell público + assets com hash
scripts/            gate visual, console, axe, visual, performance, fuzz
tests/              Vitest (unidade, estados, frescor, trava estática)
```

Decisões: resultado é regra determinística auditável (impeditivo vira sem-direito, atenção vira confira, vencido vira prazo-vencido, já sacou manda), nunca modelo; prazo seguro é sempre 28/12/2026 com a divergência de 30/12 explicada; nenhum parâmetro de URL muda regra, valor ou veredito (só `exemplo=1` para a demonstração determinística dos gates); nenhum `innerHTML`; dado salvo nunca entra no Cache Storage; frescor de regras com workflow agendado diário que falha quando a validade vence, mesmo sem push.
