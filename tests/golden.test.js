// golden.test.js - textos exatos de sinais, erros, roteiro e alertas.
// Golden de propósito: mudar qualquer frase exige revisar este
// arquivo, e mutante de string literal morre aqui.
import { describe, it, expect } from 'vitest';
import { avaliar, validarEntrada } from '../src/lib/regras.js';

const base = {
  tipo: 'pis', cadastro: 'sim', trabalho: 'sim-30', meses: 8,
  renda: 'ate-teto', dados: 'sim', jaSacou: 'nao',
  pedeSenha: false, trocouBanco: false,
};
const titulos = (r) => r.sinais.map((s) => [s.id, s.nivel, s.titulo]);

describe('golden: sinais do caso completo', () => {
  it('ids, níveis e títulos exatos', () => {
    expect(titulos(avaliar(base, '2026-12-21'))).toEqual([
      ['cadastro', 'ok', 'Cadastro com 5 anos ou mais'],
      ['trabalho', 'ok', '30 dias ou mais em 2024'],
      ['renda', 'ok', 'Remuneração dentro do teto'],
      ['dados', 'ok', 'Dados informados pelo empregador'],
      ['banco', 'ok', 'Banco pagador: Caixa Econômica Federal'],
      ['prazo', 'ok', 'Prazo seguro: 28/12/2026 (faltam 7 dia(s))'],
      ['saque', 'ok', 'Ainda não sacado: dá tempo de conferir'],
    ]);
  });
  it('detalhes exatos dos sinais principais', () => {
    const r = avaliar(base, '2026-12-21');
    const por = Object.fromEntries(r.sinais.map((s) => [s.id, s.detalhe]));
    expect(por.cadastro).toBe('O primeiro requisito está cumprido: cadastro no PIS ou no Pasep há pelo menos 5 anos.');
    expect(por.trabalho).toBe('O tempo mínimo de carteira assinada no ano-base de 2024 está cumprido.');
    expect(por.renda).toBe('A remuneração média mensal de 2024 dentro do teto oficial cumpre o requisito de renda.');
    expect(por.dados).toBe('Com os dados na RAIS ou no eSocial, o sistema consegue reconhecer o seu direito.');
    expect(por.banco).toBe('O PIS, de quem trabalhou em empresa privada, é pago pela Caixa: confira o aplicativo Caixa Tem e a conta Caixa; sem conta, o saque é na agência ou lotérica com documento oficial com foto.');
    expect(por.prazo).toBe('Circulam duas datas: 28/12 no Ministério do Trabalho e Emprego e 30/12 na página da Caixa. Trate 28/12 como o prazo final e não deixe para os dias 29 e 30.');
    expect(por.saque).toBe('Você está entre quem ainda pode sacar. Confirme o direito no canal oficial e saque pelo banco pagador até 28/12/2026.');
  });
});

describe('golden: ramos alternativos', () => {
  it('tudo não sei', () => {
    const r = avaliar({ ...base, tipo: 'nao-sei', cadastro: 'nao-sei', trabalho: 'nao-sei', renda: 'nao-sei', dados: 'nao-sei', jaSacou: 'nao-sei' });
    expect(titulos(r)).toEqual([
      ['cadastro', 'atencao', 'Data do cadastro a conferir'],
      ['trabalho', 'atencao', 'Tempo de 2024 a conferir'],
      ['renda', 'atencao', 'Remuneração a comparar com o teto'],
      ['dados', 'atencao', 'Informação do empregador a conferir'],
      ['banco', 'atencao', 'Banco pagador: Caixa (PIS) ou Banco do Brasil (Pasep)'],
      ['prazo', 'ok', 'Prazo seguro: 28/12/2026 (faltam 7 dia(s))'],
      ['saque', 'atencao', 'Confira se já caiu na conta'],
    ]);
    expect(r.veredito).toBe('confira');
    expect(r.rotulo).toBe('CONFIRA OS PONTOS PENDENTES ANTES DE 28/12');
  });
  it('impeditivos e dados não informados', () => {
    const r = avaliar({ ...base, cadastro: 'nao', trabalho: 'menos-30', renda: 'acima-teto', dados: 'nao' });
    expect(titulos(r).slice(0, 4)).toEqual([
      ['cadastro', 'impeditivo', 'Cadastro com menos de 5 anos'],
      ['trabalho', 'impeditivo', 'Menos de 30 dias em 2024'],
      ['renda', 'impeditivo', 'Remuneração acima do teto'],
      ['dados', 'atencao', 'Dados não informados ou com erro'],
    ]);
    expect(r.rotulo).toBe('SEM DIREITO PROVÁVEL NESTE CICLO');
  });
  it('sem carteira, já sacou, golpe e troca', () => {
    const r = avaliar({ ...base, trabalho: 'nao', jaSacou: 'sim', pedeSenha: true, trocouBanco: true });
    const por = Object.fromEntries(r.sinais.map((s) => [s.id, [s.nivel, s.titulo]]));
    expect(por.trabalho).toEqual(['impeditivo', 'Sem carteira assinada em 2024']);
    expect(por.saque).toEqual(['ok', 'Abono 2026 já sacado']);
    expect(por.golpe).toEqual(['grave', 'Mensagem pedindo senha ou pagamento é golpe']);
    expect(por.troca).toEqual(['atencao', 'Troca de emprego ou de banco esconde o crédito']);
  });
  it('prazo hoje e vencido', () => {
    expect(avaliar(base, '2026-12-28').sinais.find((s) => s.id === 'prazo').titulo)
      .toBe('Hoje é o prazo seguro: 28/12');
    const v = avaliar(base, '2026-12-29');
    expect(v.sinais.find((s) => s.id === 'prazo').titulo).toBe('Prazo seguro de 28/12 já passou');
    expect(v.rotulo).toBe('O PRAZO SEGURO DE 28/12 JÁ PASSOU');
  });
});

describe('golden: roteiro, alertas e erros exatos', () => {
  it('roteiro de saque exato (Pasep)', () => {
    expect(avaliar({ ...base, tipo: 'pasep' }).roteiro).toEqual([
      'Abra a Carteira de Trabalho Digital ou o gov.br, digitando o endereço você mesmo, e consulte o abono salarial do ano-base 2024.',
      'Confirme o banco pagador do seu caso: Banco do Brasil. Confira aplicativo e conta antes de ir à agência.',
      'Se o valor estiver disponível, saque ou confirme o crédito até 28/12/2026, a data do Ministério do Trabalho e Emprego. Não confie na data divergente de 30/12.',
      'Se não aparecer benefício, confira cadastro, vínculos de 2024 e dados do empregador; peça a correção ao empregador de 2024 e guarde o protocolo.',
      'Com dúvida ou divergência, ligue 158 (Ministério do Trabalho e Emprego) e anote o protocolo do atendimento.',
      'Guarde o comprovante do saque. Ninguém pode cobrar taxa, senha ou Pix para liberar o abono.',
    ]);
  });
  it('alertas exatos', () => {
    expect(avaliar(base).alertas).toEqual([
      'Prazo seguro é 28/12/2026 (Ministério do Trabalho e Emprego). A data de 30/12 que circula na página da Caixa não é garantia: não deixe para 29 ou 30.',
      'Esta página não consulta o seu benefício e nunca pede senha, CPF ou cartão. Quem confirma o direito é a Carteira de Trabalho Digital, o gov.br e o banco pagador.',
      'Mensagem pedindo senha, código ou pagamento para liberar abono é golpe, mesmo com nome e logo de banco ou do governo.',
      'O valor aqui é estimativa pelos meses de 2024, até R$ 1.621. O valor oficial é o da consulta no canal oficial.',
    ]);
  });
  it('erros exatos por campo', () => {
    expect(validarEntrada({})).toEqual([
      'Conte se o trabalho de 2024 foi em empresa privada ou no serviço público.',
      'Conte há quanto tempo você tem cadastro no PIS ou no Pasep.',
      'Conte quanto tempo você trabalhou com carteira assinada em 2024.',
      'Informe os meses trabalhados em 2024, de 1 a 12.',
      'Conte como era a sua remuneração média mensal em 2024.',
      'Conte se o empregador informou seus dados na RAIS ou no eSocial.',
      'Conte se você já sacou o abono 2026.',
    ]);
  });
  it('bloco de golpe exato', () => {
    const r = avaliar({ ...base, pedeSenha: true });
    expect(r.blocoGolpe.map((p) => p.titulo)).toEqual([
      'Não responda nem clique',
      'Confira só pelo canal oficial digitado por você',
      'Se já pagou ou informou senha',
    ]);
    expect(r.blocoGolpe[0].detalhe).toBe('Não informe senha, código de confirmação, foto de documento nem faça Pix. O abono não tem taxa de liberação.');
    expect(r.blocoGolpe[1].detalhe).toBe('Abra a Carteira de Trabalho Digital ou o gov.br pelo endereço que você mesmo digitar, nunca pelo link da mensagem.');
    expect(r.blocoGolpe[2].detalhe).toBe('Troque a senha pelo canal oficial, avise o seu banco na hora e registre boletim de ocorrência. Guarde prints e comprovantes.');
  });
});

import { montarRelatorio, moeda } from '../src/lib/relatorio.js';

describe('golden: relatório completo exato', () => {
  it('texto inteiro do caso completo, linha a linha', () => {
    const r = avaliar(base, '2026-12-21');
    const texto = montarRelatorio(base, r);
    const linhas = texto.split('\n');
    expect(linhas.slice(0, 13)).toEqual([
      'ABONO SEM PERDER - resumo da conferência',
      'Veredito: DIREITO PROVÁVEL: SAQUE ATÉ 28/12',
      'Vínculo em 2024: Empresa privada (PIS)',
      'Cadastro PIS/Pasep: Sim, há 5 anos ou mais',
      'Trabalho em 2024: Sim, 30 dias ou mais com carteira assinada',
      'Meses trabalhados em 2024: 8',
      'Remuneração média de 2024: Até o teto oficial do abono',
      'Dados do empregador: Sim, o empregador informou (RAIS/eSocial)',
      'Saque do abono 2026: Ainda não saquei',
      `Valor estimado: ${moeda(1080.67)} (8/12 de R$ 1.621)`,
      'Banco pagador: Caixa Econômica Federal',
      'Prazo seguro: 28/12/2026 (Ministério do Trabalho e Emprego). A data de 30/12 da página da Caixa é divergente: não deixe para 29 ou 30.',
      '',
    ]);
    expect(linhas[13]).toBe('Requisitos conferidos:');
    expect(linhas.filter((l) => l.startsWith('- [OK]'))).toHaveLength(7);
    expect(texto).toContain('- [OK] Cadastro com 5 anos ou mais: O primeiro requisito está cumprido');
    expect(texto).toContain('conferido em 2026-12-19]');
    expect(linhas).toContain('Roteiro de saque:');
    expect(linhas).toContain('1. Abra a Carteira de Trabalho Digital ou o gov.br, digitando o endereço você mesmo, e consulte o abono salarial do ano-base 2024.');
    expect(linhas).toContain('6. Guarde o comprovante do saque. Ninguém pode cobrar taxa, senha ou Pix para liberar o abono.');
    expect(linhas).toContain('Alertas:');
    expect(linhas[linhas.length - 1]).toBe('Ferramenta educativa, sem vínculo com a Caixa, o Banco do Brasil ou o governo. Não consulta benefício e nunca pede senha ou CPF. Regras conferidas em 2026-12-21; prazo seguro 28/12/2026.');
  });
  it('rótulos de nível e opções no relatório de todos os ramos', () => {
    const e = { tipo: 'nao-sei', cadastro: 'nao', trabalho: 'menos-30', meses: 1, renda: 'acima-teto', dados: 'nao', jaSacou: 'sim', pedeSenha: true, trocouBanco: true };
    const texto = montarRelatorio(e, avaliar(e, '2026-12-21'));
    expect(texto).toContain('Vínculo em 2024: Não sei dizer');
    expect(texto).toContain('Cadastro PIS/Pasep: Não, foi depois disso');
    expect(texto).toContain('Trabalho em 2024: Trabalhei, mas menos de 30 dias');
    expect(texto).toContain('Remuneração média de 2024: Acima do teto oficial');
    expect(texto).toContain('Dados do empregador: Não informou, ou houve erro nos dados');
    expect(texto).toContain('Saque do abono 2026: Já saquei o abono 2026');
    expect(texto).toContain('(1/12 de R$ 1.621)');
    expect(texto).toContain('Banco pagador: Caixa (PIS) ou Banco do Brasil (Pasep)');
    expect(texto).toContain('- [SEM DIREITO] Cadastro com menos de 5 anos');
    expect(texto).toContain('- [CONFERIR] Dados não informados ou com erro');
    expect(texto).toContain('- [GOLPE] Mensagem pedindo senha ou pagamento é golpe');
    expect(texto).toContain('Mensagem pedindo senha ou pagamento:');
    const e2 = { tipo: 'pasep', cadastro: 'nao-sei', trabalho: 'nao', meses: 12, renda: 'nao-sei', dados: 'nao-sei', jaSacou: 'nao-sei', pedeSenha: false, trocouBanco: false };
    const t2 = montarRelatorio(e2, avaliar(e2, '2026-12-21'));
    expect(t2).toContain('Vínculo em 2024: Serviço público (Pasep)');
    expect(t2).toContain('Cadastro PIS/Pasep: Não sei quando foi o cadastro');
    expect(t2).toContain('Trabalho em 2024: Não trabalhei com carteira assinada em 2024');
    expect(t2).toContain('Remuneração média de 2024: Não sei comparar');
    expect(t2).toContain('Dados do empregador: Não sei se informou');
    expect(t2).toContain('Saque do abono 2026: Não sei se já caiu ou se saquei');
    expect(t2).toContain('(12/12 de R$ 1.621)');
    const e3 = { ...base, trabalho: 'nao-sei' };
    expect(montarRelatorio(e3, avaliar(e3))).toContain('Trabalho em 2024: Não sei / não lembro');
  });
});
