// sem-innerhtml.mjs - trava de lint (baseline A87): innerHTML novo
// sem justificativa reprova. O app constrói DOM só com
// createElement + textContent; qualquer ocorrência é regressão.

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const arquivos = ['src/main.js', 'src/ui.js', ...readdirSync('src/lib').map((f) => join('src/lib', f))];
const proibido = /\.innerHTML|\.outerHTML|insertAdjacentHTML|document\.write/;
let falhou = false;
for (const arquivo of arquivos) {
  if (proibido.test(readFileSync(arquivo, 'utf8'))) {
    console.error(`FALHOU (A87): innerHTML/equivalente em ${arquivo} - use createElement + textContent.`);
    falhou = true;
  }
}
if (falhou) process.exit(1);
console.log('A87 OK: nenhum innerHTML no código do app.');
