# Abono Sem Perder

![Tela inicial em desktop, baseline visual versionada](tests/visual/resultado-desktop.png)

**Você pode ter abono PIS/Pasep 2026 parado e nem saber.** O Ministério do Trabalho e Emprego contou 276.831 trabalhadores que ainda não sacaram o abono 2026, somando R$ 304,8 milhões (novembro/2026, conferido em 19/12/2026). Para piorar, circulam duas datas finais: 28/12/2026 no Ministério e 30/12/2026 na página da Caixa. O Abono Sem Perder é a verificação guiada do seu caso: requisitos, valor pelos meses trabalhados em 2024, banco pagador e o prazo seguro, tudo no seu aparelho e sem pedir senha.

Site: https://manoelvictord.github.io/abono-sem-perder/

## O que ele faz

- **Conferência guiada 100% local e offline:** vínculo de 2024 (empresa privada é PIS, serviço público é Pasep), cadastro no PIS/Pasep há 5 anos ou mais, pelo menos 30 dias de carteira assinada em 2024, meses trabalhados no ano-base, remuneração média dentro do teto oficial, dados informados pelo empregador na RAIS ou no eSocial e se você já sacou.
- **Veredito requisito por requisito:** "DIREITO PROVÁVEL: SAQUE ATÉ 28/12", "CONFIRA OS PONTOS PENDENTES ANTES DE 28/12", "SEM DIREITO PROVÁVEL NESTE CICLO", "VOCÊ JÁ SACOU O ABONO 2026" ou "O PRAZO SEGURO DE 28/12 JÁ PASSOU", com cada requisito explicado e a fonte + data da regra.
- **Valor estimado por meses:** proporcional aos meses de 2024, de R$ 135,08 (1 mês) até R$ 1.621 (12 meses), com a barra dos 12 meses preenchida no resultado.
- **Banco pagador certo:** PIS paga a Caixa Econômica Federal, Pasep paga o Banco do Brasil. Quem não sabe recebe os dois caminhos explicados.
- **Prazo seguro sem confusão:** 28/12/2026 é a data do Ministério do Trabalho e Emprego; a data de 30/12 da página da Caixa é divergente e não é garantia. Não deixe para 29 ou 30.
- **Alerta de golpe:** mensagem pedindo senha, código ou pagamento para liberar o abono é golpe, com bloco próprio do que fazer.
- **Roteiro de saque passo a passo:** Carteira de Trabalho Digital e gov.br digitados por você, banco pagador, correção de dados com o empregador de 2024 e telefone 158.
- **Conferências salvas só no aparelho**, com export/import JSON, resumo copiável e impressão/PDF.
- **Nunca pede senha, CPF ou cartão, nunca coleta dados e nunca consulta o seu benefício:** quem confirma o direito é o canal oficial. Não é site oficial e não tem vínculo com a Caixa, o Banco do Brasil ou o governo.

Diferente de uma notícia com calendário copiado, aqui a conta é do seu caso, com a divergência de datas explicada e fonte em cada regra.

## Regras e fontes (conferidas em 21/12/2026)

- **Valor parado:** Ministério do Trabalho e Emprego, novembro/2026, conferido em 19/12/2026 (276.831 trabalhadores, R$ 304,8 milhões).
- **Prazo:** Ministério do Trabalho e Emprego até 28/12/2026; página da Caixa com disponibilidade até 30/12/2026 (conferido em 19/12/2026). Prazo seguro: 28/12.
- **Requisitos:** cadastro no PIS/Pasep há pelo menos 5 anos, pelo menos 30 dias de carteira assinada em 2024, remuneração média mensal dentro do teto oficial e dados informados pelo empregador na RAIS ou no eSocial.
- **Valor:** proporcional aos meses de 2024, até um salário mínimo vigente, R$ 1.621 em 2026.
- **Banco pagador:** Caixa para o PIS, Banco do Brasil para o Pasep.
- **Canais oficiais:** Carteira de Trabalho Digital, gov.br e telefone 158.

Cada regra vive em `src/lib/dados.js` com fonte, data e validade (frescor até 20/01/2027): vencida a validade, o teste de frescor e o workflow diário falham até as fontes serem reconferidas.

## Rodar localmente

Requer Node ≥ 24.24.0.

```bash
npm ci
npm run dev        # desenvolvimento (Vite)
npm test           # testes (Vitest)
npm run build      # build de produção em dist/
npm run gate-visual # console zero + axe + regressão visual + performance (precisa do build servido)
```

## Segurança

CSP restritiva via meta, zero `innerHTML` (DOM só com `createElement` + `textContent`), nenhum `fetch` no app (nenhum dado sai do aparelho), service worker que só cacheia o shell público, CI com Gitleaks, TruffleHog, CodeQL, Semgrep, Trivy, ZAP, Scorecard e actions fixadas por SHA. Vulnerabilidades: ver [SECURITY.md](SECURITY.md). Modelo de ameaças em [THREAT-MODEL.md](THREAT-MODEL.md); matriz de testes em [docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md).

### Canário (baseline A49)

- **Canary token (A49) plantado em 21/12/2026:** https://k2dy7usyonye749uci21637xg.canarytokens.com/ -
  tripwire de detecção (web bug, memo conforme o repositório); se
  alguém acessar, o alerta chega ao e-mail do mantenedor. Nunca
  acessada por nós; a trava `canary-trava` confere a presença aqui e
  no THREAT-MODEL sem acessar a URL.

## Licença

MIT - ver [LICENSE](LICENSE).

## Como usar

```bash
npm ci --ignore-scripts
npm run dev
```

Testes: rode a suíte do repositório antes de qualquer mudança (comando no `package.json`/CI). Contribuição: veja `CONTRIBUTING.md`.

## Documentação

[como a documentação se organiza](docs/DOCUMENTACAO.md), [performance e orçamento](docs/PERFORMANCE.md), [runbook de operação](docs/RUNBOOK.md) e [release e verificação de atestação](docs/RELEASE.md).
