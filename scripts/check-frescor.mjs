// check-frescor.mjs - frescor agendado (auditoria 17/12, piso A87):
// roda no workflow frescor-dados.yml TODO DIA, mesmo sem push. Se a
// validade declarada das regras passar, falha de propósito até as
// fontes oficiais serem reconferidas - regra vencida nunca segue no
// ar como atual. Sem dependências: importa só dados.js (puro).
import { FRESCOR, REGRAS } from '../src/lib/dados.js';

const hoje = new Date().toISOString().slice(0, 10);
let falhas = 0;
for (const [nome, regra] of Object.entries(REGRAS)) {
  if (regra && typeof regra === 'object' && 'fonte' in regra) {
    if (!regra.fonte || regra.fonte.length <= 10) { console.error(`FRESCOR: regra ${nome} sem fonte nomeada.`); falhas += 1; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(regra.dataFonte ?? '') || regra.dataFonte > hoje) {
      console.error(`FRESCOR: regra ${nome} com dataFonte inválida/futura: ${regra.dataFonte}`); falhas += 1;
    }
  }
}
console.log(`regras: atualizadoEm=${FRESCOR.atualizadoEm} validoAte=${FRESCOR.validoAte} hoje=${hoje}`);
if (hoje > FRESCOR.validoAte) {
  console.error(`FRESCOR VENCIDO em ${FRESCOR.validoAte}: reconferir fontes (Ministério do Trabalho e Emprego/Caixa/Banco do Brasil) e atualizar src/lib/dados.js antes de publicar.`);
  falhas += 1;
}
if (falhas) process.exit(1);
console.log('OK: regras dentro da validade declarada, com fonte e data por regra.');
