// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { montarResultado, montarVazio, montarErro, montarSalvos, montarCarregando } from '../src/ui.js';
import { avaliar } from '../src/lib/regras.js';

const base = {
  tipo: 'pis', cadastro: 'sim', trabalho: 'sim-30', meses: 8,
  renda: 'ate-teto', dados: 'sim', jaSacou: 'nao',
  pedeSenha: false, trocouBanco: false,
};

describe('estados da interface (A95)', () => {
  it('sucesso direito provável: cartão, ticket de valor e barra de meses', () => {
    const node = montarResultado(document, base, avaliar(base, '2026-12-21'));
    expect(node.dataset.estado).toBe('sucesso');
    expect(node.querySelector('.veredito-cartao.cartao-direito')).not.toBeNull();
    expect(node.textContent).toContain('DIREITO PROVÁVEL: SAQUE ATÉ 28/12');
    expect(node.textContent).toContain('1.080,67');
    expect(node.textContent).toContain('Banco pagador: Caixa Econômica Federal');
    expect(node.querySelectorAll('.barra-meses .mes')).toHaveLength(12);
    expect(node.querySelectorAll('.barra-meses .mes-cheio')).toHaveLength(8);
    expect(node.querySelector('.barra-meses').getAttribute('aria-label')).toContain('8 de 12 meses');
    expect(node.querySelectorAll('.sinal-ok')).toHaveLength(7);
    expect(node.querySelector('.bloco-golpe')).toBeNull();
    expect(node.textContent).toContain('Roteiro de saque, passo a passo');
    expect(node.textContent).toContain('Antes de sacar');
  });

  it('sucesso confira, sem-direito, já sacou e vencido têm cartão próprio', () => {
    const confira = montarResultado(document, base, avaliar({ ...base, dados: 'nao-sei' }));
    expect(confira.querySelector('.cartao-confira')).not.toBeNull();
    expect(confira.textContent).toContain('CONFIRA OS PONTOS PENDENTES');
    const sem = montarResultado(document, base, avaliar({ ...base, cadastro: 'nao' }));
    expect(sem.querySelector('.cartao-sem-direito')).not.toBeNull();
    expect(sem.querySelectorAll('.sinal-impeditivo')).toHaveLength(1);
    const sacou = montarResultado(document, base, avaliar({ ...base, jaSacou: 'sim' }));
    expect(sacou.querySelector('.cartao-ja-sacou')).not.toBeNull();
    const vencido = montarResultado(document, base, avaliar(base, '2026-12-30'));
    expect(vencido.querySelector('.cartao-vencido')).not.toBeNull();
    expect(vencido.textContent).toContain('O PRAZO SEGURO DE 28/12 JÁ PASSOU');
  });

  it('golpe mostra bloco próprio e selo grave', () => {
    const e = { ...base, pedeSenha: true };
    const node = montarResultado(document, e, avaliar(e));
    expect(node.querySelector('.bloco-golpe')).not.toBeNull();
    expect(node.querySelectorAll('.sinal-grave')).toHaveLength(1);
    expect(node.textContent).toContain('Não responda nem clique');
  });

  it('ações chamam os callbacks', () => {
    const onSalvar = vi.fn(); const onCopiar = vi.fn(); const onImprimir = vi.fn();
    const node = montarResultado(document, base, avaliar(base), { onSalvar, onCopiar, onImprimir });
    const botoes = [...node.querySelectorAll('.acoes-resultado button')];
    expect(botoes.map((b) => b.textContent)).toEqual(['Salvar esta conferência', 'Copiar resumo', 'Imprimir / PDF']);
    botoes.forEach((b) => b.click());
    expect(onSalvar).toHaveBeenCalledTimes(1);
    expect(onCopiar).toHaveBeenCalledTimes(1);
    expect(onImprimir).toHaveBeenCalledTimes(1);
  });

  it('sem callbacks não quebra ao clicar', () => {
    const node = montarResultado(document, base, avaliar(base));
    node.querySelectorAll('.acoes-resultado button').forEach((b) => b.click());
    expect(node.dataset.estado).toBe('sucesso');
  });

  it('carregando: skeleton com aria-busy e role status', () => {
    const node = montarCarregando(document, 'Carregando conferências importadas…');
    expect(node.dataset.estado).toBe('carregando');
    expect(node.getAttribute('aria-busy')).toBe('true');
    expect(node.getAttribute('role')).toBe('status');
    expect(node.textContent).toContain('Carregando conferências importadas…');
    expect(montarCarregando(document).textContent).toContain('Carregando…');
  });

  it('vazio e erro legíveis', () => {
    const vazio = montarVazio(document);
    expect(vazio.dataset.estado).toBe('vazio');
    expect(vazio.textContent).toContain('Nenhuma conferência ainda');
    const erro = montarErro(document, ['Informe os meses trabalhados em 2024, de 1 a 12.']);
    expect(erro.dataset.estado).toBe('erro');
    expect(erro.getAttribute('role')).toBe('alert');
    expect(erro.textContent).toContain('Confira o preenchimento:');
    expect(erro.textContent).toContain('de 1 a 12');
  });

  it('salvos: vazio, lista com abrir/apagar e payload como texto', () => {
    expect(montarSalvos(document, []).dataset.estado).toBe('vazio');
    const onAbrir = vi.fn(); const onApagar = vi.fn();
    const casos = [{ id: 'a', rotulo: '<img src=x onerror=alert(1)>', salvoEm: '', entrada: base }];
    const node = montarSalvos(document, casos, { onAbrir, onApagar });
    expect(node.querySelector('img')).toBeNull();
    expect(node.textContent).toContain('<img src=x onerror=alert(1)>');
    const botoes = [...node.querySelectorAll('button')];
    botoes[0].click(); botoes[1].click();
    expect(onAbrir).toHaveBeenCalledWith(casos[0]);
    expect(onApagar).toHaveBeenCalledWith(casos[0]);
    const semCb = montarSalvos(document, casos);
    semCb.querySelectorAll('button').forEach((b) => b.click());
  });
});
