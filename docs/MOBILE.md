# Mobile/PWA - Abono Sem Perder (ESP-07)

Breakpoint móvel testado (390x844 no gate visual e matriz de larguras A149 no nascimento), safe-area via `viewport-fit=cover`, manifest com ícones maskable distintos (folha de calendário verde/amarelo com o dia 28 destacado), service worker com cache versionado `abono-sem-perder-v1` só com shell público, alvo de toque de 44px ou mais e texto legível sem zoom forçado.

Manifest com app shortcuts e screenshots do diálogo de instalação (ESP-07, web.dev/W3C), enhancement com fallback: sem suporte, o app abre igual pela tela inicial.
share_target N/A justificado: parâmetro vindo de terceiro não pode preencher nem forjar a conferência (política registrada em src/lib/validators.js, só exemplo=1 é aceito); receber texto compartilhado abriria exatamente o vetor de golpe que o produto combate.
