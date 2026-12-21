// console-check.mjs - console totalmente silencioso (baseline A39).
// Carrega o app, roda o fluxo principal (exemplo de direito provável, salvar,
// abrir salvo) e FALHA se houver qualquer mensagem de console
// (log/info/warning/error), pageerror ou requisição própria falha.
// Uso: node scripts/console-check.mjs [url]

import { abrirNavegador, fixarDataDeTeste, URL_BASE } from './navegador.mjs';

const url = process.argv[2] ?? URL_BASE;
const mensagens = [];
const navegador = await abrirNavegador();
try {
  const pagina = await navegador.newPage({ viewport: { width: 1280, height: 900 } });
  pagina.on('console', (msg) => mensagens.push(`console.${msg.type()}: ${msg.text()}`));
  pagina.on('pageerror', (erro) => mensagens.push(`pageerror: ${erro.message}`));
  pagina.on('requestfailed', (req) => mensagens.push(`requestfailed: ${req.url()}`));
  pagina.on('response', (res) => {
    if (res.status() >= 400) mensagens.push(`HTTP ${res.status()}: ${res.url()}`);
  });

  await fixarDataDeTeste(pagina);
  await pagina.goto(url, { waitUntil: 'networkidle' });
  await pagina.click('#botao-exemplo');
  await pagina.waitForSelector('.veredito-cartao');
  const veredito = await pagina.textContent('.veredito-titulo');
  if (!veredito.includes('DIREITO PROVÁVEL')) mensagens.push(`veredito inesperado: ${veredito}`);
  await pagina.click('text=Salvar esta conferência');
  await pagina.waitForSelector('.salvo');
  await pagina.click('.salvo >> text=Abrir');
  await pagina.waitForSelector('.veredito-cartao');
} finally {
  await navegador.close();
}

if (mensagens.length) {
  console.error(`FALHOU (A39): ${mensagens.length} mensagem(ns) no console/fluxo:`);
  for (const m of mensagens) console.error(`- ${m}`);
  process.exit(1);
}
console.log('Console silencioso OK: 0 mensagens no carregamento e no fluxo principal.');
