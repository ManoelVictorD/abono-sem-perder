# ADR 0001 - Registro de decisões de arquitetura

Status: aceito (2026-12-21, nascimento).

## Contexto
Verificação guiada e 100% local do abono PIS/Pasep 2026: requisitos, valor pelos meses de 2024, banco pagador e prazo seguro de 28/12/2026 viram veredito requisito por requisito e roteiro de saque, sem pedir senha. PWA offline, tudo local, ferramenta educativa. Evolui com auditorias recorrentes de especialistas (ESP-01 a 21). Decisão relevante sem registro vira retrabalho e regressão.

## Decisão
Toda decisão estrutural (fronteira de módulo, dependência, formato de dado, controle de segurança, superfície pública) ganha um ADR numerado nesta pasta, com contexto, decisão, alternativas e consequência. Núcleo de regra de negócio fica puro e testável; borda (UI, rede, disco) depende do núcleo, nunca o contrário (fitness conferida nos testes). O benefício nunca é consultado: zero fetch no app, travado em teste. O prazo seguro é 28/12/2026 por construção, com a data divergente de 30/12 sempre explicada.

## Consequência
Histórico auditável; revisão de arquitetura compara código e ADR.
