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

## Árvore de oportunidade e solução (OST)

Método de Teresa Torres (Product Talk), baseline A131, registrado em
2026-12-22 na passada ESP-01. Resultado ligado à North Star já
declarada neste documento (conferências concluídas com veredito, valor
e roteiro lidos até o fim, sem telemetria de terceiros): quem tem
abono 2026 parado descobre, numa conferência local, se tem direito
provável, quanto vale pelos meses de 2024, qual banco paga e por que
28/12/2026 é o prazo seguro, sem entregar senha a ninguém.

Oportunidades do cliente, derivadas da dor documentada:

1. Duas datas finais circulam (28/12 no Ministério e 30/12 na página
   da Caixa) e quem confia na maior pode perder o saque.
2. Quem trocou de emprego ou de banco não sabe se o vínculo de 2024
   foi informado pelo empregador nem onde o dinheiro cai.
3. Mensagem de golpe pedindo senha ou código imita o aviso oficial
   justamente de quem está ansioso para não perder o prazo.

Soluções comparadas para a oportunidade principal (a primeira):

| Solução | Como atacaria | Decisão e motivo |
|---|---|---|
| Veredito requisito por requisito com prazo seguro único de 28/12 e fonte com data em cada regra (adotada) | A conferência guiada trata 30/12 como divergente sem garantia e fecha com roteiro de saque | Adotada: resolve a dúvida na decisão de quando sacar, 100% local e sem pedir senha, CPF ou cartão |
| Mostrar as duas datas lado a lado e deixar a pessoa escolher | Exibir 28/12 e 30/12 com as fontes e nenhuma recomendação | Descartada: transfere o risco para quem menos tem como julgar; a guarda deste produto proíbe tratar 30/12 como prazo seguro |
| Consultar o benefício real com login gov.br dentro da ferramenta | Integrar a consulta oficial para responder direito e valor exatos | Descartada: exigiria credencial e dado pessoal, quebraria o tudo local e criaria superfície de golpe; quem confirma o direito é o canal oficial |

Teste de suposição antes da próxima evolução: a suposição mais
arriscada é que o veredito com prazo seguro muda o comportamento de
quem esperaria até 29 ou 30/12. Antes de construir lembrete ativo,
testar com os casos já cobertos pela suíte em sessões acompanhadas.
Limiar declarado como hipótese, antes do teste: pelo menos 8 de 10
participantes afirmam que sacariam até 28/12 e explicam a divergência
das datas com as próprias palavras. Abaixo disso, corrige-se a
explicação do prazo antes de adicionar funcionalidade nova.

## Classificação de Kano das funcionalidades

Método de Kano e outros (1984), baseline A158. Origem desta
classificação: hipótese registrada com evidência do README e do
código, sem amostra de usuários; nenhum coeficiente de satisfação ou
de insatisfação é afirmado, e coeficientes só entram quando houver
amostra com o par de perguntas funcional e disfuncional. Regra de
decisão: funcionalidade obrigatória incompleta reprova o lançamento;
indiferente e reversa não entram sem justificativa registrada neste
documento.

| Funcionalidade | Classe | Justificativa |
|---|---|---|
| Veredito requisito por requisito com fonte e data da regra | Obrigatória | Sem isso a conferência vira chute; é a promessa central do produto |
| Prazo seguro de 28/12/2026 com a divergência de 30/12 explicada | Obrigatória | Errar a data custa o abono inteiro; a guarda do produto depende dela |
| Valor estimado proporcional aos meses trabalhados em 2024 | Desempenho | Quanto mais claro o cálculo mês a mês, maior a confiança para ir sacar |
| Banco pagador certo (PIS na Caixa, Pasep no Banco do Brasil) com os dois caminhos para quem não sabe | Desempenho | Acertar o banco encurta o roteiro; errar manda a pessoa para a fila errada |
| Conferência 100% local e offline, sem pedir senha, CPF ou cartão | Atrativa | Quem espera entregar documento a um site se surpreende; também é o escudo contra o golpe |
| Conferências salvas só no aparelho com exportação, resumo copiável e impressão | Atrativa | Ajuda a retomar e a mostrar para a família sem conta nem nuvem |
| Alerta de golpe com bloco próprio do que fazer | Atrativa | Não era pedido, mas protege justamente quem chegou pela ansiedade do prazo |
| Cadastro com CPF para consultar o benefício automaticamente | Reversa | Coletar CPF e consultar benefício contraria o tudo local e imita o golpe; fora, sem justificativa que supere esse custo |
| Notificação promocional de outros benefícios | Indiferente | Não muda sacar ou não sacar até 28/12; fora até haver evidência de demanda |
