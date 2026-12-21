import { describe, it, expect } from 'vitest';
import { textoSeguro, normalizarEntrada, lerParametros } from '../src/lib/validators.js';
import { CHAVE, lerCasos, salvarCaso, apagarCaso, exportarCasos, importarCasos } from '../src/lib/store.js';
import { avaliar } from '../src/lib/regras.js';
import { moeda, montarRelatorio } from '../src/lib/relatorio.js';

const entrada = {
  tipo: 'pis', cadastro: 'sim', trabalho: 'sim-30', meses: 8,
  renda: 'ate-teto', dados: 'sim', jaSacou: 'nao',
  pedeSenha: false, trocouBanco: false,
};

function storageFalso(inicial = {}) {
  const mapa = new Map(Object.entries(inicial));
  return {
    getItem: (k) => (mapa.has(k) ? mapa.get(k) : null),
    setItem: (k, v) => mapa.set(k, String(v)),
    mapa,
  };
}

describe('textoSeguro', () => {
  it('remove controle, apara e trunca', () => {
    expect(textoSeguro('  a\u0001b\u007fc  ')).toBe('abc');
    expect(textoSeguro('x'.repeat(200))).toHaveLength(120);
    expect(textoSeguro('x'.repeat(200), 10)).toHaveLength(10);
  });
  it('não-texto vira vazio', () => {
    for (const v of [null, undefined, 42, {}, []]) expect(textoSeguro(v)).toBe('');
  });
});

describe('normalizarEntrada', () => {
  it('aceita entrada válida e descarta chave extra', () => {
    const n = normalizarEntrada({ ...entrada, extra: 'x', senha: '1234' });
    expect(n).toEqual(entrada);
    expect(n.extra).toBeUndefined();
    expect(n.senha).toBeUndefined();
  });
  it('força booleanos e meses numéricos', () => {
    const n = normalizarEntrada({ ...entrada, meses: '8', pedeSenha: 'sim', trocouBanco: 1 });
    expect(n.meses).toBe(8);
    expect(n.pedeSenha).toBe(false);
    expect(n.trocouBanco).toBe(false);
  });
  it('forma irrecuperável retorna null', () => {
    for (const v of [null, undefined, 'x', 42, [], {}]) expect(normalizarEntrada(v)).toBeNull();
    expect(normalizarEntrada({ ...entrada, meses: 99 })).toBeNull();
    expect(normalizarEntrada({ ...entrada, tipo: 'outro' })).toBeNull();
    expect(normalizarEntrada({ ...entrada, meses: 'oito' })).toBeNull();
  });
});

describe('lerParametros', () => {
  it('só exemplo=1 vale; nada muda regra ou veredito', () => {
    expect(lerParametros('?exemplo=1')).toEqual({ exemplo: true });
    expect(lerParametros('?exemplo=0')).toEqual({ exemplo: false });
    expect(lerParametros('?hoje=2027-01-01&valor=1621')).toEqual({ exemplo: false });
    expect(lerParametros('')).toEqual({ exemplo: false });
    expect(lerParametros(null)).toEqual({ exemplo: false });
    expect(lerParametros(undefined)).toEqual({ exemplo: false });
  });
});

describe('store local', () => {
  it('chave própria do app', () => {
    expect(CHAVE).toBe('abono-sem-perder:casos:v1');
  });
  it('salvar, ler e apagar', () => {
    const s = storageFalso();
    expect(lerCasos(s)).toEqual([]);
    const r = salvarCaso(s, { id: 'caso-1', rotulo: 'Conferência 8 meses', salvoEm: '2026-12-21T00:00:00Z', entrada });
    expect(r.ok).toBe(true);
    expect(lerCasos(s)).toHaveLength(1);
    expect(lerCasos(s)[0].rotulo).toBe('Conferência 8 meses');
    expect(apagarCaso(s, 'caso-1').ok).toBe(true);
    expect(lerCasos(s)).toEqual([]);
  });
  it('salvar inválido e storage que lança viram erro legível', () => {
    const s = storageFalso();
    expect(salvarCaso(s, { entrada: { tipo: 'x' } })).toEqual({ ok: false, erro: 'Conferência inválida para salvar.' });
    expect(salvarCaso(s, null).ok).toBe(false);
    const quebrado = { getItem: () => null, setItem: () => { throw new Error('cheio'); } };
    expect(salvarCaso(quebrado, { id: 'a', rotulo: 'b', salvoEm: '', entrada }))
      .toEqual({ ok: false, erro: 'Armazenamento local indisponível neste navegador.' });
    expect(apagarCaso(quebrado, 'a').ok).toBe(false);
  });
  it('dado corrompido vira lista vazia, nunca quebra', () => {
    expect(lerCasos(storageFalso({ [CHAVE]: 'lixo{' }))).toEqual([]);
    expect(lerCasos(storageFalso({ [CHAVE]: '{"a":1}' }))).toEqual([]);
    expect(lerCasos(storageFalso({ [CHAVE]: '[null,42,{"entrada":null}]' }))).toEqual([]);
    const lanca = { getItem: () => { throw new Error('x'); }, setItem: () => {} };
    expect(lerCasos(lanca)).toEqual([]);
  });
  it('teto de 20 casos e substituição pelo mesmo id', () => {
    const s = storageFalso();
    for (let i = 0; i < 25; i++) salvarCaso(s, { id: `caso-${i}`, rotulo: `c${i}`, salvoEm: '', entrada });
    expect(lerCasos(s)).toHaveLength(20);
    salvarCaso(s, { id: 'caso-24', rotulo: 'novo', salvoEm: '', entrada });
    expect(lerCasos(s)).toHaveLength(20);
    expect(lerCasos(s)[0].rotulo).toBe('novo');
  });
  it('rótulo com payload vira texto saneado', () => {
    const s = storageFalso();
    salvarCaso(s, { id: 'x', rotulo: '<img src=x onerror=alert(1)>', salvoEm: '', entrada });
    expect(lerCasos(s)[0].rotulo).toBe('<img src=x onerror=alert(1)>');
  });
});

describe('exportar e importar', () => {
  it('ida e volta preserva os casos', () => {
    const casos = [{ id: 'caso-1', rotulo: 'Conferência', salvoEm: '2026-12-21', entrada }];
    const texto = exportarCasos(casos);
    expect(JSON.parse(texto).app).toBe('abono-sem-perder');
    const r = importarCasos(texto);
    expect(r.ok).toBe(true);
    expect(r.casos).toEqual(casos);
  });
  it('arquivo grande, inválido ou de outro app é recusado', () => {
    expect(importarCasos('x'.repeat(200001)).erro).toContain('grande demais');
    expect(importarCasos(null).ok).toBe(false);
    expect(importarCasos('lixo').erro).toContain('JSON válido');
    expect(importarCasos('{"app":"outro","casos":[]}').erro).toContain('Abono Sem Perder');
    expect(importarCasos('{"app":"abono-sem-perder"}').ok).toBe(false);
    expect(importarCasos('[]').ok).toBe(false);
  });
  it('importação descarta caso inválido e mantém o válido', () => {
    const texto = JSON.stringify({ app: 'abono-sem-perder', casos: [{ entrada: null }, { id: 'ok', rotulo: 'r', salvoEm: '', entrada }] });
    const r = importarCasos(texto);
    expect(r.ok).toBe(true);
    expect(r.casos).toHaveLength(1);
    expect(r.casos[0].id).toBe('ok');
  });
});

describe('relatório em texto puro', () => {
  it('moeda em pt-BR', () => {
    expect(moeda(1621)).toContain('1.621,00');
    expect(moeda(1080.67)).toContain('1.080,67');
    expect(moeda(0)).toContain('0,00');
  });
  it('resumo completo com veredito, valor, banco e prazo', () => {
    const texto = montarRelatorio(entrada, avaliar(entrada, '2026-12-21'));
    expect(texto).toContain('ABONO SEM PERDER - resumo da conferência');
    expect(texto).toContain('Veredito: DIREITO PROVÁVEL: SAQUE ATÉ 28/12');
    expect(texto).toContain('Meses trabalhados em 2024: 8');
    expect(texto).toContain('Valor estimado:');
    expect(texto).toContain('1.080,67');
    expect(texto).toContain('(8/12 de R$ 1.621)');
    expect(texto).toContain('Banco pagador: Caixa Econômica Federal');
    expect(texto).toContain('Prazo seguro: 28/12/2026');
    expect(texto).toContain('Roteiro de saque:');
    expect(texto).toContain('sem vínculo com a Caixa, o Banco do Brasil ou o governo');
    expect(texto).not.toContain('Mensagem pedindo senha ou pagamento:');
  });
  it('com golpe inclui o bloco; resultado inválido vira vazio', () => {
    const e = { ...entrada, pedeSenha: true };
    const texto = montarRelatorio(e, avaliar(e));
    expect(texto).toContain('Mensagem pedindo senha ou pagamento:');
    expect(texto).toContain('- Não responda nem clique:');
    expect(texto).toContain('[GOLPE]');
    expect(montarRelatorio(entrada, { ok: false })).toBe('');
    expect(montarRelatorio(entrada, null)).toBe('');
  });
});

describe('store: padrões de saneamento', () => {
  it('id e rótulo vazios ganham padrão legível', () => {
    const s = storageFalso();
    const r = salvarCaso(s, { entrada });
    expect(r.ok).toBe(true);
    expect(lerCasos(s)[0].id).toBe('caso-1');
    expect(lerCasos(s)[0].rotulo).toBe('Conferência salva');
    const importado = importarCasos(JSON.stringify({
      app: 'abono-sem-perder',
      casos: [{ entrada }, { id: 42, rotulo: null, salvoEm: 7, entrada }],
    }));
    expect(importado.casos[0].id).toBe('caso');
    expect(importado.casos[0].rotulo).toBe('Conferência salva');
    expect(importado.casos[1].salvoEm).toBe('');
  });
});
