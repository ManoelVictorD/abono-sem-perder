# Produto - Abono Sem Perder

Verificação guiada e 100% local do abono PIS/Pasep 2026: vínculo de 2024, cadastro, tempo de carteira, meses trabalhados, renda, dados do empregador e saque viram veredito requisito por requisito, valor estimado, banco pagador, prazo seguro de 28/12/2026 e roteiro de saque. PWA offline, tudo local, sem pedir senha, ferramenta educativa.

## Persona

Trabalhador com carteira assinada que pode ter abono 2026 parado e não sabe, sobretudo quem trocou de emprego ou de banco e quem viu duas datas finais diferentes (28/12 e 30/12) sem saber em qual confiar. Sem persona inventada além do uso documentado.

## Métrica de sucesso

A tarefa principal conclui sem erro e sem vazamento: suíte verde, console limpo, demonstração abrindo e fluxo principal executável de ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite

- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo sem necessidade declarada (ver PRIVACY.md).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.

## Produto, persona e métricas (ESP-01)

Jobs-to-be-done (JTBD): Quando chega dezembro e eu não sei se tenho abono parado, quero conferir requisitos, valor, banco e prazo seguro em um lugar só, para sacar antes de 28/12 sem cair em mensagem de golpe pedindo senha.

Métrica North Star: Conferências concluídas com veredito, valor e roteiro lidos até o fim, medido localmente sem telemetria de terceiros.

Métrica de guarda: Nenhum resultado trata 30/12 como prazo seguro e nenhum dado sai do aparelho.
