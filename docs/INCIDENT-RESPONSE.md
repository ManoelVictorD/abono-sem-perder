# Resposta a incidentes - Abono Sem Perder

## Cenários

1. **Veredito/orientação errada no ar** (o incidente número 1, tranquilizar vítima de golpe): reproduzir com teste, corrigir a regra em `src/lib/regras.js`/`dados.js`, publicar e registrar no CHANGELOG o que mudou e por quê. Se a orientação errada possa ter prejudicado alguém, o README ganha aviso visível até a correção estar no ar.
2. **Site fora do ar ou conteúdo adulterado:** o uptime horário abre issue; conferir o último deploy do Pages e o HEAD da `main`; se houver divergência, republicar a partir do commit íntegro e investigar a origem (token, Action, dependência) antes de declarar resolvido.
3. **Dependência ou Action comprometida:** Dependabot/Trivy/Socket alertam; fixar versão limpa, rodar o CI completo e republicar. Nunca "aguardar o próximo ciclo" com versão comprometida conhecida no ar.
4. **Segredo vazado:** revogar/rotacionar primeiro, depois limpar o histórico; Gitleaks/TruffleHog e push protection são a detecção, não a correção.
5. **Canário A49 disparou:** alguém acessou a URL plantada: tratar como sinal de varredura do repositório, revisar acessos e commits recentes e registrar o fato; nunca acessar a URL do canário para "testar".

## Contato

victorduarterabelo@gmail.com, ver também `SECURITY.md` e `public/.well-known/security.txt`.
