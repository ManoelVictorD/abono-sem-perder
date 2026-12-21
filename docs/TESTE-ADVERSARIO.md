# Teste adversário - Abono Sem Perder (baseline A21/A54)

Tentativas de quebrar o resultado e a interface antes da publicação, com o resultado esperado conferido em teste automatizado ou no gate:

1. **Prazo divergente como garantia** (deixar para 29 ou 30/12): todo resultado, roteiro e alerta tratam 28/12/2026 como prazo seguro e explicam a data de 30/12 da página da Caixa, `tests/golden.test.js`.
2. **Caso completo limpo** (PIS, cadastro 5 anos, 30 dias ou mais, 8 meses, renda no teto, dados informados, não sacou): direito provável, valor R$ 1.080,67, Caixa, 7 dias restantes em 21/12, testado.
3. **Cada impeditivo sozinho** (cadastro novo, menos de 30 dias, sem carteira em 2024, renda acima do teto): sem-direito mesmo com todo o resto cumprido, testado + invariante no fuzz.
4. **Não sei em tudo**: confira com cada ponto explicado, nunca direito provável por chute, testado.
5. **Meses extremos** (0, 13, fração, NaN, texto): erro legível ou valor nulo na tabela, nunca exceção nem valor inventado, testado + fuzz.
6. **Já sacou com impeditivo**: veredito já-sacou manda, com alerta de segunda parcela falsa, testado.
7. **Depois do prazo** (29/12 em diante): prazo-vencido com caminho pelo 158, sem promessa de recuperação paga, testado.
8. **Mensagem pedindo senha**: sinal grave e bloco de golpe, sem mudar o direito, testado.
9. **XSS em rótulo salvo/importado** (`<img onerror>`): vira texto, nenhum elemento criado, `tests/ui-estados.test.js`; trava de `innerHTML` no lint.
10. **Importação maliciosa**: JSON estranho, gigante (mais de 200 mil caracteres, recusado antes de ler) ou com chaves extras como senha: erro legível ou descarte, nunca exceção, `tests/store-validators.test.js`.
11. **Storage corrompido ou cheio**: lista vazia / erro legível, tela íntegra, testado.
12. **Parâmetro de URL forjado** (`?hoje=2027-01-01`, `?valor=1621`, `?veredito=direito`): ignorado, só `exemplo=1` é aceito e nenhum parâmetro muda regra, valor ou veredito, testado.
13. **O app consultando o benefício**: proibido por construção (sem `fetch`/XHR no código) e travado em teste estático.
