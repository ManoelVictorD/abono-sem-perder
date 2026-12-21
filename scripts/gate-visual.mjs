// gate-visual.mjs - gate visual completo (baseline A96): regressão
// visual + axe + console zero + performance, juntos e reprovando.
// Pressupõe o build servido em APP_URL (padrão 127.0.0.1:4173).

import { spawnSync } from 'node:child_process';

const etapas = [
  ['console silencioso (A39)', 'scripts/console-check.mjs'],
  ['axe (A84)', 'scripts/axe-check.mjs'],
  ['regressão visual 3 viewports (A85/A94)', 'scripts/visual-regression.mjs'],
  ['performance budget (A86)', 'scripts/performance-budget.mjs'],
];

for (const [nome, script] of etapas) {
  console.log(`\n=== gate visual: ${nome} ===`);
  const r = spawnSync(process.execPath, [script], { stdio: 'inherit' });
  if (r.status !== 0) {
    console.error(`Gate visual REPROVADO em: ${nome}`);
    process.exit(r.status ?? 1);
  }
}
console.log('\nGate visual completo OK (console + axe + visual + performance).');
