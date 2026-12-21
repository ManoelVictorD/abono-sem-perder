// axe-check.mjs - acessibilidade com axe-core no Chromium real
// (baseline A84/A96). Roda na tela inicial e no resultado do exemplo,
// nos 3 viewports; FALHA com violação critical/serious. Nenhuma regra
// desligada: contraste incluído.

import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { abrirNavegador, fixarDataDeTeste, URL_BASE, URL_EXEMPLO } from './navegador.mjs';

const require = createRequire(import.meta.url);
const fonteAxe = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const VIEWPORTS = [
  { nome: 'desktop', width: 1440, height: 900 },
  { nome: 'tablet', width: 768, height: 1024 },
  { nome: 'mobile', width: 390, height: 844 },
];

const navegador = await abrirNavegador();
const graves = [];
try {
  for (const viewport of VIEWPORTS) {
    for (const [rotulo, url] of [['inicial', URL_BASE], ['resultado', URL_EXEMPLO]]) {
      // bypassCSP só nesta página de teste: injetar o axe não pode exigir
      // afrouxar a CSP do app (que continua sem unsafe-inline).
      const contexto = await navegador.newContext({ viewport, bypassCSP: true });
      const pagina = await contexto.newPage();
      await fixarDataDeTeste(pagina);
      await pagina.goto(url, { waitUntil: 'networkidle' });
      if (rotulo === 'resultado') await pagina.waitForSelector('.veredito-cartao');
      await pagina.addScriptTag({ content: fonteAxe });
      const resultado = await pagina.evaluate(async () => window.axe.run(document, {
        resultTypes: ['violations'],
      }));
      for (const v of resultado.violations) {
        if (['critical', 'serious'].includes(v.impact)) {
          graves.push(`${viewport.nome}/${rotulo}: ${v.id} (${v.impact}) - ${v.help}`);
        }
      }
      await contexto.close();
    }
  }
} finally {
  await navegador.close();
}

if (graves.length) {
  console.error(`FALHOU (axe): ${graves.length} violação(ões) critical/serious:`);
  for (const g of graves) console.error(`- ${g}`);
  process.exit(1);
}
console.log('Axe OK: 0 violações critical/serious nos 3 viewports (inicial + resultado).');
