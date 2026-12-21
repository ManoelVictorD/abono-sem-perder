// mutacao-reforco.test.js - asserções exatas nas fronteiras que o
// Stryker costuma deixar vivas: comparações de meses, dias do prazo,
// contadores, ordem de prioridade do veredito e arredondamento.
import { describe, it, expect } from 'vitest';
import { avaliar, valorPorMeses, diasEntre, validarEntrada } from '../src/lib/regras.js';
import { normalizarEntrada } from '../src/lib/validators.js';
import { importarCasos, salvarCaso, lerCasos } from '../src/lib/store.js';

const base = {
  tipo: 'pis', cadastro: 'sim', trabalho: 'sim-30', meses: 8,
  renda: 'ate-teto', dados: 'sim', jaSacou: 'nao',
  pedeSenha: false, trocouBanco: false,
};

describe('fronteiras de meses e valor', () => {
  it('1 mês é o mínimo e 12 o teto, vizinhos fora', () => {
    expect(valorPorMeses(1)).toBe(135.08);
    expect(valorPorMeses(0)).toBeNull();
    expect(valorPorMeses(12)).toBe(1621);
    expect(valorPorMeses(13)).toBeNull();
    expect(validarEntrada({ ...base, meses: 1 })).toEqual([]);
    expect(validarEntrada({ ...base, meses: 0 })).toHaveLength(1);
  });
  it('arredondamento ao centavo em cada mês', () => {
    expect(valorPorMeses(2)).toBe(270.17);
    expect(valorPorMeses(5)).toBe(675.42);
    expect(valorPorMeses(7)).toBe(945.58);
    expect(valorPorMeses(11)).toBe(1485.92);
  });
  it('valor cresce estritamente com os meses', () => {
    for (let m = 2; m <= 12; m++) expect(valorPorMeses(m)).toBeGreaterThan(valorPorMeses(m - 1));
  });
});

describe('fronteiras do prazo', () => {
  it('27 confere, 28 é hoje, 29 venceu', () => {
    expect(avaliar(base, '2026-12-27').prazo.diasRestantes).toBe(1);
    expect(avaliar(base, '2026-12-27').veredito).toBe('direito-provavel');
    expect(avaliar(base, '2026-12-28').prazo.diasRestantes).toBe(0);
    expect(avaliar(base, '2026-12-28').prazo.vencido).toBe(false);
    expect(avaliar(base, '2026-12-29').prazo.diasRestantes).toBe(-1);
    expect(avaliar(base, '2026-12-29').prazo.vencido).toBe(true);
    expect(avaliar(base, '2026-12-29').veredito).toBe('prazo-vencido');
  });
  it('diasEntre sinais e zeros exatos', () => {
    expect(diasEntre('2026-12-28', '2026-12-28')).toBe(0);
    expect(diasEntre('2026-01-01', '2027-01-01')).toBe(365);
    expect(diasEntre('2026-12-21', '2026-12-30')).toBe(9);
  });
});

describe('contadores e prioridade do veredito', () => {
  it('contadores somam o total de sinais', () => {
    const r = avaliar({ ...base, dados: 'nao', cadastro: 'nao', pedeSenha: true, trocouBanco: true });
    expect(r.cumpridos + r.atencoes + r.impeditivos + r.graves).toBe(r.sinais.length);
    expect(r.sinais).toHaveLength(9);
    expect(r.graves).toBe(1);
    expect(r.impeditivos).toBe(1);
    expect(r.atencoes).toBe(2);
    expect(r.cumpridos).toBe(5);
  });
  it('prioridade: já sacou > impeditivo > vencido > confira > direito', () => {
    expect(avaliar({ ...base, jaSacou: 'sim', cadastro: 'nao' }, '2026-12-30').veredito).toBe('ja-sacou');
    expect(avaliar({ ...base, cadastro: 'nao' }, '2026-12-30').veredito).toBe('sem-direito');
    expect(avaliar({ ...base, dados: 'nao-sei' }, '2026-12-30').veredito).toBe('prazo-vencido');
    expect(avaliar({ ...base, dados: 'nao-sei' }, '2026-12-21').veredito).toBe('confira');
    expect(avaliar(base, '2026-12-21').veredito).toBe('direito-provavel');
  });
  it('checkbox só vale com true booleano', () => {
    expect(avaliar({ ...base, pedeSenha: 'sim' }).blocoGolpe).toBeNull();
    expect(avaliar({ ...base, pedeSenha: 1 }).graves).toBe(0);
    expect(avaliar({ ...base, trocouBanco: 'sim' }).sinais.some((s) => s.id === 'troca')).toBe(false);
  });
});

describe('fronteiras de importação e store', () => {
  it('200000 caracteres passa, 200001 não', () => {
    const grande = JSON.stringify({ app: 'abono-sem-perder', casos: [], enchimento: 'x'.repeat(199940) });
    expect(grande.length).toBeLessThanOrEqual(200000);
    expect(importarCasos(grande).ok).toBe(true);
    expect(importarCasos('x'.repeat(200001)).ok).toBe(false);
  });
  it('normalizar meses texto e fração', () => {
    expect(normalizarEntrada({ ...base, meses: '12' }).meses).toBe(12);
    expect(normalizarEntrada({ ...base, meses: 8.0 }).meses).toBe(8);
    expect(normalizarEntrada({ ...base, meses: 8.5 })).toBeNull();
  });
  it('salvar substitui e mantém ordem do mais novo', () => {
    const mapa = new Map();
    const s = { getItem: (k) => mapa.get(k) ?? null, setItem: (k, v) => mapa.set(k, v) };
    salvarCaso(s, { id: 'a', rotulo: 'primeiro', salvoEm: '', entrada: base });
    salvarCaso(s, { id: 'b', rotulo: 'segundo', salvoEm: '', entrada: base });
    expect(lerCasos(s).map((c) => c.id)).toEqual(['b', 'a']);
    salvarCaso(s, { id: 'a', rotulo: 'atualizado', salvoEm: '', entrada: base });
    expect(lerCasos(s).map((c) => c.rotulo)).toEqual(['atualizado', 'segundo']);
  });
});

import { textoSeguro, lerParametros } from '../src/lib/validators.js';
import { CHAVE, apagarCaso, exportarCasos } from '../src/lib/store.js';

describe('reforço: validators e store exatos', () => {
  it('textoSeguro fronteiras de comprimento e controle', () => {
    expect(textoSeguro('a'.repeat(121))).toHaveLength(120);
    expect(textoSeguro('a'.repeat(119))).toHaveLength(119);
    expect(textoSeguro('\u0000\u001f\u007f')).toBe('');
    expect(textoSeguro(' a b ')).toBe('a b');
    expect(textoSeguro('abcdef', 3)).toBe('abc');
    expect(textoSeguro('ab', 3)).toBe('ab');
  });
  it('lerParametros só exemplo igual a 1', () => {
    expect(lerParametros('?exemplo=1&x=2').exemplo).toBe(true);
    expect(lerParametros('?exemplo=01').exemplo).toBe(false);
    expect(lerParametros('?exemplo=true').exemplo).toBe(false);
    expect(lerParametros('exemplo=1').exemplo).toBe(true);
    expect(lerParametros(42).exemplo).toBe(false);
  });
  it('normalizar descarta e força cada campo', () => {
    expect(normalizarEntrada({ ...base, pedeSenha: true, trocouBanco: true }).pedeSenha).toBe(true);
    expect(normalizarEntrada({ ...base, meses: null })).toBeNull();
    expect(normalizarEntrada({ ...base, meses: undefined })).toBeNull();
    expect(normalizarEntrada({ ...base, cadastro: 'SIM' })).toBeNull();
    expect(normalizarEntrada([base])).toBeNull();
  });
  it('store: apagar inexistente, exportar exato, teto exato', () => {
    const mapa = new Map();
    const s = { getItem: (k) => mapa.get(k) ?? null, setItem: (k, v) => mapa.set(k, String(v)) };
    expect(apagarCaso(s, 'nada')).toEqual({ ok: true, casos: [] });
    salvarCaso(s, { id: 'a', rotulo: 'um', salvoEm: '2026-12-21', entrada: base });
    salvarCaso(s, { id: 'b', rotulo: 'dois', salvoEm: '2026-12-21', entrada: base });
    expect(apagarCaso(s, 'a').casos.map((c) => c.id)).toEqual(['b']);
    expect(exportarCasos(lerCasos(s))).toBe(JSON.stringify({
      app: 'abono-sem-perder', versao: 1,
      casos: [{ id: 'b', rotulo: 'dois', salvoEm: '2026-12-21', entrada: base }],
    }, null, 2));
    expect(CHAVE).toBe('abono-sem-perder:casos:v1');
    for (let i = 0; i < 30; i++) salvarCaso(s, { id: `c${i}`, rotulo: `r${i}`, salvoEm: '', entrada: base });
    expect(lerCasos(s)).toHaveLength(20);
    expect(lerCasos(s)[0].id).toBe('c29');
    expect(lerCasos(s)[19].id).toBe('c10');
  });
  it('importar fronteiras de forma', () => {
    expect(importarCasos(JSON.stringify({ app: 'abono-sem-perder', casos: 'x' })).ok).toBe(false);
    expect(importarCasos(JSON.stringify({ app: 'abono-sem-perder', casos: [] }))).toEqual({ ok: true, casos: [] });
    expect(importarCasos(JSON.stringify({ casos: [] })).erro).toContain('não parece uma exportação do Abono Sem Perder');
    const muitos = Array.from({ length: 25 }, (_, i) => ({ id: `i${i}`, rotulo: 'r', salvoEm: '', entrada: base }));
    expect(importarCasos(JSON.stringify({ app: 'abono-sem-perder', casos: muitos })).casos).toHaveLength(20);
  });
});
