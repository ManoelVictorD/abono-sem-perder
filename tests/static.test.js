import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ler = (p) => readFileSync(join(process.cwd(), p), 'utf8');
const arquivosApp = () => ['src/main.js', 'src/ui.js', ...readdirSync('src/lib').map((f) => `src/lib/${f}`)];

describe('trava estática do nascimento', () => {
  it('nenhum innerHTML/outerHTML/document.write no código do app', () => {
    for (const arquivo of arquivosApp()) {
      const codigo = ler(arquivo);
      expect(codigo, arquivo).not.toMatch(/\.innerHTML|\.outerHTML|document\.write|insertAdjacentHTML/);
    }
  });

  it('CSP sem frame-ancestors e sem unsafe-inline (A39)', () => {
    const html = ler('index.html');
    const csp = /Content-Security-Policy" content="([^"]+)"/.exec(html)[1];
    expect(csp).not.toContain('frame-ancestors');
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).toContain("default-src 'self'");
  });

  it('identidade própria: folha de calendário verde/amarelo, paleta Armadaine ausente', () => {
    const css = ler('src/styles.css');
    expect(css).toContain('--papel: #f6efdd');
    expect(css).toContain('--tinta: #17301f');
    expect(css).toContain('--verde-escuro: #0d3b2e');
    expect(css).toContain('--amarelo: #f2b705');
    expect(css).toContain('--vermelho: #b3261e');
    expect(css.toLowerCase()).not.toContain('#0a1628');
    expect(css.toLowerCase()).not.toContain('#00d4b8');
    expect(css.toLowerCase()).not.toContain('#ffb020');
    expect(css).toContain('.calendario-dias');
    expect(css).toContain('.barra-meses');
  });

  it('arquivos de UI dentro do limite de linhas (A88: até 800, ideal até 500)', () => {
    for (const arquivo of ['src/main.js', 'src/ui.js', 'src/styles.css', 'index.html']) {
      expect(ler(arquivo).split('\n').length, arquivo).toBeLessThanOrEqual(800);
    }
  });

  it('sem resíduo do projeto-modelo', () => {
    const proibidos = ['tarefa-sem-pix', 'Tarefa Sem Pix', 'escada do golpe', 'degrau-veredito', 'encomenda-sem-taxa', 'passaporte-certo', 'cnh-no-prazo'];
    for (const arquivo of ['index.html', 'README.md', 'src/main.js', 'src/ui.js', 'src/styles.css', ...arquivosApp()]) {
      const texto = ler(arquivo);
      for (const termo of proibidos) expect(texto, `${arquivo}: ${termo}`).not.toContain(termo);
    }
  });

  it('sem travessão em nenhum material do app', () => {
    for (const arquivo of ['index.html', 'README.md', 'THREAT-MODEL.md', ...arquivosApp()]) {
      expect(ler(arquivo), arquivo).not.toContain('\u2014');
    }
  });

  it('a página nunca pede senha ou CPF e declara que não é site oficial', () => {
    const html = ler('index.html');
    expect(html).toContain('nunca pede senha, CPF ou cartão');
    expect(html).toContain('sem vínculo com a Caixa, o Banco do Brasil ou o governo');
    expect(html).not.toMatch(/type="password"/);
  });

  it('canário A49 presente no README e no THREAT-MODEL (sem acessar)', () => {
    const padrao = /(?:^|\s)https:\/\/[a-z0-9]+\.canarytokens\.com\/(?:\s|$)/m;
    expect(ler('README.md')).toMatch(padrao);
    expect(ler('THREAT-MODEL.md')).toMatch(padrao);
  });
});

describe('regressão: nascimento 21/12/2026', () => {
  it('service worker: isShell exato (sem endsWith vazio), shell network-first, cache próprio', () => {
    const sw = ler('public/sw.js');
    expect(sw).not.toContain("endsWith(p.replace('./', ''))");
    expect(sw).toContain("rel === p.replace('./', '')");
    expect(sw).toContain('abono-sem-perder-v1');
    expect(sw).toContain('./observabilidade-ui.js');
    expect(sw).toContain('network-first');
  });

  it('frescor com workflow agendado real (não só no push)', () => {
    const wf = ler('.github/workflows/frescor-dados.yml');
    expect(wf).toContain('schedule:');
    expect(wf).toContain('cron:');
    expect(wf).toContain('npm run check:frescor');
    expect(ler('package.json')).toContain('"check:frescor"');
    expect(ler('.github/workflows/actions.lock')).toContain('frescor-dados.yml');
  });

  it('nenhum parâmetro de URL muda regra, valor ou veredito', () => {
    for (const arquivo of arquivosApp()) {
      expect(ler(arquivo), arquivo).not.toMatch(/get\('hoje'\)|get\('valor'\)|get\('veredito'\)/);
    }
  });

  it('o app nunca acessa a rede com dado do usuário (sem fetch/XHR)', () => {
    for (const arquivo of arquivosApp()) {
      expect(ler(arquivo), arquivo).not.toMatch(/\bfetch\(|XMLHttpRequest|sendBeacon/);
    }
  });

  it('actions.lock tem workflows e dependencies, gitleaks com extend', () => {
    const lock = ler('.github/workflows/actions.lock');
    expect(lock).toContain('workflows:');
    expect(lock).toContain('dependencies:');
    const gitleaks = ler('.gitleaks.toml');
    expect(gitleaks).toContain('[extend]');
    expect(gitleaks).toContain('useDefault = true');
  });
});

describe('regressão AUD-01 21/12/2026: composição em folha de calendário, sem esqueleto genérico', () => {
  it('topo desenha a última semana de dezembro com 28 seguro e 30 divergente', () => {
    const html = ler('index.html');
    expect(html).toContain('class="folha-topo"');
    expect(html.match(/class="dia/g)).toHaveLength(11);
    expect(html).toContain('dia dia-seguro');
    expect(html).toContain('dia dia-divergente');
    expect(html).toContain('class="ticket-prazo"');
    expect(html).not.toContain('cabecalho-interno');
  });

  it('formulário é ficha em grade com ticket de prazo e barra de meses no resultado', () => {
    const html = ler('index.html');
    expect(html).toContain('class="grade-campos"');
    expect(html).toContain('class="ticket-resumo"');
    const css = ler('src/styles.css');
    expect(css).toContain('.grade-campos');
    expect(css).toContain('.ticket-valor');
    expect(css).toContain('.mes-cheio');
    expect(css).not.toContain('.cabecalho-interno');
  });

  it('prazo seguro e divergência declarados na página com fonte', () => {
    const html = ler('index.html');
    expect(html).toContain('276.831 trabalhadores');
    expect(html).toContain('R$ 304,8 milhões');
    expect(html).toContain('Prazo seguro: 28 de dezembro');
    expect(html).toContain('telefone 158');
  });
});
