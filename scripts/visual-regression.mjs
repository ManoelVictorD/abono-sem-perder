// visual-regression.mjs - regressão visual com baseline versionada
// (baseline A85/A94/A96): screenshot da tela de resultado (exemplo
// determinístico, data fixada) nos 3 viewports, comparado pixel a
// pixel com tests/visual/*.png. Diferença acima da tolerância FALHA
// e grava o diff em tests/visual/diff-*.png para inspeção.
// Atualizar baseline: node scripts/visual-regression.mjs --atualizar
// (só com revisão visual registrada - nunca cego no CI).
// Também reprova overflow horizontal em qualquer viewport (A94).

import { readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import { abrirNavegador, fixarDataDeTeste, URL_EXEMPLO } from './navegador.mjs';

const VIEWPORTS = [
  { nome: 'desktop', width: 1440, height: 900 },
  { nome: 'tablet', width: 768, height: 1024 },
  { nome: 'mobile', width: 390, height: 844 },
];
// Baselines geradas e revisadas no ambiente do CI (Chrome do runner):
// a rasterização de fonte entre máquinas difere de forma determinística
// (medido: 3,1% desktop, 5,8% tablet, 8,8% mobile entre o Chromium
// local e o Chrome do CI, mesmo layout). No CI a tolerância é 2%
// (regressão de verdade reprova); localmente 10% cobre só a
// rasterização - o gate que vale é o do CI.
const MAX_DIFF_RATIO = process.env.CI ? 0.02 : 0.10;
const atualizar = process.argv.includes('--atualizar');

const navegador = await abrirNavegador();
const falhas = [];
try {
  for (const viewport of VIEWPORTS) {
    const pagina = await navegador.newPage({ viewport, reducedMotion: 'reduce' });
    await fixarDataDeTeste(pagina);
    await pagina.goto(URL_EXEMPLO, { waitUntil: 'networkidle' });
    await pagina.waitForSelector('.veredito-cartao');
    await pagina.evaluate(() => document.querySelector('.veredito-cartao').scrollIntoView());
    await pagina.evaluate(() => document.fonts.ready);
    await pagina.waitForTimeout(150);
    const overflow = await pagina.evaluate(() =>
      document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 0) falhas.push(`${viewport.nome}: overflow horizontal de ${overflow}px`);
    const shot = await pagina.screenshot({ fullPage: false });
    const caminho = `tests/visual/resultado-${viewport.nome}.png`;
    if (atualizar) {
      writeFileSync(caminho, shot);
      console.log(`baseline atualizada: ${caminho}`);
    } else {
      const baseline = PNG.sync.read(readFileSync(caminho));
      const atual = PNG.sync.read(shot);
      if (baseline.width !== atual.width || baseline.height !== atual.height) {
        falhas.push(`${viewport.nome}: tamanho divergiu (${atual.width}x${atual.height} vs baseline ${baseline.width}x${baseline.height})`);
      } else {
        const diff = new PNG({ width: baseline.width, height: baseline.height });
        const diferentes = pixelmatch(baseline.data, atual.data, diff.data, baseline.width, baseline.height, { threshold: 0.1 });
        const ratio = diferentes / (baseline.width * baseline.height);
        console.log(`${viewport.nome}: ${(ratio * 100).toFixed(3)}% de pixels diferentes (tolerância ${MAX_DIFF_RATIO * 100}%)`);
        if (ratio > MAX_DIFF_RATIO) {
          writeFileSync(`tests/visual/diff-${viewport.nome}.png`, PNG.sync.write(diff));
          writeFileSync(`tests/visual/atual-${viewport.nome}.png`, shot);
          falhas.push(`${viewport.nome}: regressão visual de ${(ratio * 100).toFixed(2)}% - diff em tests/visual/diff-${viewport.nome}.png`);
        }
      }
    }
    await pagina.close();
  }
} finally {
  await navegador.close();
}

if (falhas.length) {
  console.error('FALHOU (regressão visual):');
  for (const f of falhas) console.error(`- ${f}`);
  process.exit(1);
}
console.log('Regressão visual OK: 3 viewports dentro da tolerância, zero overflow horizontal.');
