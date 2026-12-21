import { describe, it, expect } from 'vitest';
import { avaliar, validarEntrada, valorPorMeses, bancoPagador, diasEntre, ROTULOS_VEREDITO } from '../src/lib/regras.js';
import { ABONO_2026 } from '../src/lib/dados.js';

const base = {
  tipo: 'pis', cadastro: 'sim', trabalho: 'sim-30', meses: 8,
  renda: 'ate-teto', dados: 'sim', jaSacou: 'nao',
  pedeSenha: false, trocouBanco: false,
};
const sinal = (r, id) => r.sinais.find((s) => s.id === id);

describe('valorPorMeses: proporcional até R$ 1.621', () => {
  it('tabela completa de 1 a 12 meses', () => {
    const esperado = [135.08, 270.17, 405.25, 540.33, 675.42, 810.5, 945.58, 1080.67, 1215.75, 1350.83, 1485.92, 1621];
    for (let m = 1; m <= 12; m++) expect(valorPorMeses(m), `${m} meses`).toBe(esperado[m - 1]);
  });
  it('fora da faixa ou não inteiro retorna null', () => {
    for (const m of [0, 13, -1, 2.5, NaN, '8', null, undefined]) expect(valorPorMeses(m)).toBeNull();
  });
});

describe('bancoPagador', () => {
  it('PIS paga a Caixa, Pasep paga o Banco do Brasil', () => {
    expect(bancoPagador('pis').nome).toBe('Caixa Econômica Federal');
    expect(bancoPagador('pis').detalhe).toContain('Caixa Tem');
    expect(bancoPagador('pasep').nome).toBe('Banco do Brasil');
    expect(bancoPagador('pasep').detalhe).toContain('servidor público');
  });
  it('não sei explica os dois, sem chute', () => {
    const b = bancoPagador('nao-sei');
    expect(b.nome).toBe('Caixa (PIS) ou Banco do Brasil (Pasep)');
    expect(b.detalhe).toContain('Carteira de Trabalho Digital');
    expect(bancoPagador('qualquer').nome).toBe(b.nome);
  });
});

describe('diasEntre e prazo seguro', () => {
  it('conta dias de calendário sem fuso', () => {
    expect(diasEntre('2026-12-21', '2026-12-28')).toBe(7);
    expect(diasEntre('2026-12-28', '2026-12-28')).toBe(0);
    expect(diasEntre('2026-12-30', '2026-12-28')).toBe(-2);
    expect(diasEntre('lixo', '2026-12-28')).toBeNull();
    expect(diasEntre('2026-12-21', '')).toBeNull();
  });
  it('fatos do ciclo travados com fonte', () => {
    expect(ABONO_2026).toEqual({
      anoBase: 2024, valorMaximo: 1621, prazoSeguro: '2026-12-28',
      prazoDivergente: '2026-12-30', naoSacaram: 276831, totalParadoMilhoes: 304.8,
    });
  });
});

describe('validarEntrada', () => {
  it('entrada válida não tem erro', () => {
    expect(validarEntrada(base)).toEqual([]);
  });
  it('entrada ausente ou não objeto', () => {
    expect(validarEntrada(null)).toEqual(['Preencha a conferência para ver o resultado.']);
    expect(validarEntrada('x')).toEqual(['Preencha a conferência para ver o resultado.']);
    expect(validarEntrada(undefined)).toHaveLength(1);
  });
  it('cada campo inválido gera seu erro legível', () => {
    const erros = validarEntrada({ tipo: 'x', cadastro: '', trabalho: '', meses: 0, renda: '', dados: '', jaSacou: '' });
    expect(erros).toHaveLength(7);
    expect(erros[0]).toContain('empresa privada ou no serviço público');
    expect(erros[3]).toBe('Informe os meses trabalhados em 2024, de 1 a 12.');
  });
  it('meses extremos: 1 e 12 valem, 0, 13 e fração não', () => {
    expect(validarEntrada({ ...base, meses: 1 })).toEqual([]);
    expect(validarEntrada({ ...base, meses: 12 })).toEqual([]);
    expect(validarEntrada({ ...base, meses: 13 })).toHaveLength(1);
    expect(validarEntrada({ ...base, meses: 2.5 })).toHaveLength(1);
    expect(validarEntrada({ ...base, meses: NaN })).toHaveLength(1);
  });
  it('avaliar com erro devolve ok falso sem veredito', () => {
    const r = avaliar({ ...base, meses: 99 });
    expect(r.ok).toBe(false);
    expect(r.erros).toHaveLength(1);
    expect(r.veredito).toBeUndefined();
  });
});

describe('avaliar: direito provável', () => {
  it('caso completo PIS: veredito, valor, banco e prazo', () => {
    const r = avaliar(base, '2026-12-21');
    expect(r.ok).toBe(true);
    expect(r.veredito).toBe('direito-provavel');
    expect(r.rotulo).toBe('DIREITO PROVÁVEL: SAQUE ATÉ 28/12');
    expect(r.valorEstimado).toBe(1080.67);
    expect(r.banco.nome).toBe('Caixa Econômica Federal');
    expect(r.prazo).toEqual({ seguro: '2026-12-28', divergente: '2026-12-30', diasRestantes: 7, vencido: false });
    expect(r.cumpridos).toBe(7);
    expect(r.atencoes).toBe(0);
    expect(r.impeditivos).toBe(0);
    expect(r.graves).toBe(0);
    expect(r.blocoGolpe).toBeNull();
    expect(r.sinais.map((s) => s.id)).toEqual(['cadastro', 'trabalho', 'renda', 'dados', 'banco', 'prazo', 'saque']);
    expect(sinal(r, 'prazo').titulo).toBe('Prazo seguro: 28/12/2026 (faltam 7 dia(s))');
    expect(sinal(r, 'prazo').detalhe).toContain('30/12');
  });
  it('Pasep 12 meses: teto cheio no Banco do Brasil', () => {
    const r = avaliar({ ...base, tipo: 'pasep', meses: 12 }, '2026-12-21');
    expect(r.valorEstimado).toBe(1621);
    expect(r.banco.nome).toBe('Banco do Brasil');
    expect(r.veredito).toBe('direito-provavel');
  });
  it('hoje padrão é 21/12/2026 (7 dias)', () => {
    expect(avaliar(base).prazo.diasRestantes).toBe(7);
  });
  it('todo sinal carrega fonte e data', () => {
    for (const s of avaliar(base).sinais) {
      expect(s.fonte.length).toBeGreaterThan(20);
      expect(s.dataFonte).toBe('2026-12-19');
    }
  });
});

describe('avaliar: impeditivos viram sem-direito', () => {
  it('cadastro com menos de 5 anos', () => {
    const r = avaliar({ ...base, cadastro: 'nao' });
    expect(r.veredito).toBe('sem-direito');
    expect(sinal(r, 'cadastro').nivel).toBe('impeditivo');
    expect(r.impeditivos).toBe(1);
  });
  it('menos de 30 dias e sem carteira em 2024', () => {
    expect(avaliar({ ...base, trabalho: 'menos-30' }).veredito).toBe('sem-direito');
    const r = avaliar({ ...base, trabalho: 'nao' });
    expect(r.veredito).toBe('sem-direito');
    expect(sinal(r, 'trabalho').detalhe).toContain('ano-base é 2024');
  });
  it('renda acima do teto', () => {
    const r = avaliar({ ...base, renda: 'acima-teto' });
    expect(r.veredito).toBe('sem-direito');
    expect(sinal(r, 'renda').nivel).toBe('impeditivo');
  });
  it('impeditivo manda sobre atenção', () => {
    const r = avaliar({ ...base, cadastro: 'nao', dados: 'nao-sei' });
    expect(r.veredito).toBe('sem-direito');
    expect(r.atencoes).toBeGreaterThan(0);
  });
});

describe('avaliar: pontos a conferir', () => {
  it('não sei em cadastro, trabalho, renda e dados', () => {
    const r = avaliar({ ...base, cadastro: 'nao-sei', trabalho: 'nao-sei', renda: 'nao-sei', dados: 'nao-sei' });
    expect(r.veredito).toBe('confira');
    expect(r.atencoes).toBe(4);
    for (const id of ['cadastro', 'trabalho', 'renda', 'dados']) expect(sinal(r, id).nivel).toBe('atencao');
  });
  it('dados não informados pedem correção com protocolo', () => {
    const r = avaliar({ ...base, dados: 'nao' });
    expect(r.veredito).toBe('confira');
    expect(sinal(r, 'dados').detalhe).toContain('158');
    expect(sinal(r, 'dados').detalhe).toContain('protocolo');
  });
  it('tipo não sei e saque não sei pedem conferir', () => {
    const r = avaliar({ ...base, tipo: 'nao-sei', jaSacou: 'nao-sei' });
    expect(r.veredito).toBe('confira');
    expect(sinal(r, 'banco').nivel).toBe('atencao');
    expect(sinal(r, 'saque').titulo).toBe('Confira se já caiu na conta');
  });
  it('trocou de banco entra como atenção', () => {
    const r = avaliar({ ...base, trocouBanco: true });
    expect(r.veredito).toBe('confira');
    expect(sinal(r, 'troca').nivel).toBe('atencao');
  });
  it('no dia 28 o prazo pede ação hoje', () => {
    const r = avaliar(base, '2026-12-28');
    expect(r.prazo.diasRestantes).toBe(0);
    expect(sinal(r, 'prazo').nivel).toBe('atencao');
    expect(sinal(r, 'prazo').titulo).toBe('Hoje é o prazo seguro: 28/12');
    expect(r.veredito).toBe('confira');
  });
});

describe('avaliar: já sacou, vencido e golpe', () => {
  it('já sacou manda mesmo com impeditivo', () => {
    const r = avaliar({ ...base, jaSacou: 'sim', cadastro: 'nao' });
    expect(r.veredito).toBe('ja-sacou');
    expect(r.rotulo).toBe('VOCÊ JÁ SACOU O ABONO 2026');
    expect(sinal(r, 'saque').detalhe).toContain('segunda parcela');
  });
  it('depois de 28/12 o veredito é prazo vencido', () => {
    const r = avaliar(base, '2026-12-30');
    expect(r.veredito).toBe('prazo-vencido');
    expect(r.prazo.vencido).toBe(true);
    expect(r.prazo.diasRestantes).toBe(-2);
    expect(sinal(r, 'prazo').detalhe).toContain('158');
  });
  it('vencido com impeditivo continua sem-direito', () => {
    expect(avaliar({ ...base, renda: 'acima-teto' }, '2027-01-05').veredito).toBe('sem-direito');
  });
  it('pedido de senha é grave e gera bloco de golpe', () => {
    const r = avaliar({ ...base, pedeSenha: true });
    expect(r.graves).toBe(1);
    expect(sinal(r, 'golpe').nivel).toBe('grave');
    expect(r.blocoGolpe).toHaveLength(3);
    expect(r.blocoGolpe[0].titulo).toBe('Não responda nem clique');
    expect(r.blocoGolpe[2].detalhe).toContain('boletim de ocorrência');
    // Golpe não muda o direito: alerta junto do veredito.
    expect(r.veredito).toBe('direito-provavel');
  });
  it('roteiro e alertas completos com prazo seguro', () => {
    const r = avaliar(base);
    expect(r.roteiro).toHaveLength(6);
    expect(r.roteiro[0]).toContain('Carteira de Trabalho Digital');
    expect(r.roteiro[1]).toContain('Caixa Econômica Federal');
    expect(r.roteiro[2]).toContain('28/12/2026');
    expect(r.roteiro[4]).toContain('158');
    expect(r.alertas).toHaveLength(4);
    expect(r.alertas[0]).toContain('30/12');
    expect(r.alertas[1]).toContain('nunca pede senha, CPF ou cartão');
  });
  it('rótulos de todos os vereditos', () => {
    expect(Object.keys(ROTULOS_VEREDITO).sort()).toEqual(
      ['confira', 'direito-provavel', 'ja-sacou', 'prazo-vencido', 'sem-direito']);
  });
});
