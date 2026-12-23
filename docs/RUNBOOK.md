# Operação do Abono Sem Perder

Este guia cobre a página pública de conferência do abono PIS/Pasep 2026.
O cálculo roda inteiro no aparelho de quem visita: não existe servidor
nosso guardando CPF, salário ou resposta do questionário. Por isso quase
todo incidente aqui é de conteúdo vencido ou de página fora do ar, e não
de banco de dados.

## O relógio que manda neste projeto

Duas datas finais circularam para o saque de 2026: 28/12/2026 no
Ministério do Trabalho e Emprego e 30/12/2026 na página da Caixa. A
interface mostra o prazo seguro, o mais cedo dos dois. Se uma fonte
oficial mudar a data, o sintoma operacional é o texto da tela ficar
errado mesmo com a página no ar. A vigia disso é o script de frescor:
rode `npm run check:frescor` e leia a saída antes de qualquer outra
coisa. Ele reprova quando a conferência das fontes passa da validade
registrada em `src/lib/dados.js`.

## Subir uma correção

1. Ajuste a regra ou o dado em `src/lib/regras.js` e `src/lib/dados.js`,
   nunca direto na tela em `src/ui.js`.
2. Rode `npm run build` e depois `npm run preview` para olhar o
   resultado em `http://127.0.0.1:4173` como visitante.
3. Confira o console com `npm run console-check`: mensagem no console
   reprova a publicação.
4. O merge na branch principal dispara o workflow `pages.yml`, que
   publica no GitHub Pages. Acompanhe a execução até o fim; página
   antiga em cache de service worker some na segunda visita.

## Sinais de saúde

O workflow `uptime.yml` visita o endereço público e confere resposta e
título; o objetivo e o orçamento de erro estão em `docs/SLO.md`. Saúde
aqui também é número certo: valor por meses trabalhados em 2024,
banco pagador conforme o vínculo (empresa privada paga pela Caixa,
serviço público pelo Banco do Brasil) e os requisitos de cinco anos de
cadastro e trinta dias de carteira. Um erro nesses três pontos é
incidente grave mesmo com uptime perfeito.

## Diagnóstico pelos sintomas

- Visitante diz que o valor não bate: reproduza com os meses que ele
  informou, compare com a tabela em `src/lib/regras.js` e rode a suíte
  de testes do cálculo antes de mexer em texto.
- Página branca após publicação: abra o console do navegador, procure
  erro de módulo e confira se o `vite build` gerou os arquivos com
  hash novo; service worker preso se resolve publicando de novo, sem
  pedir para o visitante limpar cache.
- Frescor reprovando no CI: não é falha de código, é fonte vencida.
  Reconferir Ministério e Caixa, atualizar a data de conferência e só
  então liberar.
- Relato de pedido de senha: a ferramenta nunca pede senha. Trate como
  golpe usando o nome do projeto e responda com o endereço oficial.

## Voltar atrás

Se uma publicação piorar a conferência, o rollback é republicar a
release anterior pelo fluxo de `docs/ROLLBACK.md`: o dado que a pessoa
digitou mora só no aparelho dela e não é tocado pela reversão. Nunca
reescreva tag já publicada; correção sai em versão nova.

## Quem chamar

O mantenedor é o dono do repositório. Falha de conteúdo com prazo
perto, por exemplo data errada na véspera do fim do saque, escala na
hora por issue de alerta marcada como urgente. Suspeita de segurança,
como página clonada pedindo credencial, segue o canal privado descrito
em `SECURITY.md`, sem detalhe público antes da contenção.
