import { describe, it, expect } from 'vitest';
import { FRESCOR, REGRAS } from '../src/lib/dados.js';

// Frescor de dados (baseline A86): as regras têm fonte, data de
// conferência e validade. Quando a validade passa, este teste FALHA
// de propósito: é o alarme para reconferir as fontes oficiais antes
// de publicar qualquer coisa nova. Não "conserte" empurrando a data
// sem reconferir.
describe('frescor das regras', () => {
  it('toda regra tem fonte e data de conferência', () => {
    for (const regra of Object.values(REGRAS)) {
      expect(regra.fonte.length).toBeGreaterThan(10);
      expect(regra.dataFonte).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(regra.dataFonte <= FRESCOR.atualizadoEm).toBe(true);
    }
  });

  it('as regras ainda estão dentro da validade declarada', () => {
    const hojeISO = new Date().toISOString().slice(0, 10);
    expect(
      hojeISO <= FRESCOR.validoAte,
      `Regras vencidas em ${FRESCOR.validoAte}: reconferir fontes (Ministério do Trabalho e Emprego/Caixa/Banco do Brasil) e atualizar dados.js antes de publicar.`,
    ).toBe(true);
  });

  it('validade é posterior à atualização e tem janela curta', () => {
    expect(FRESCOR.validoAte > FRESCOR.atualizadoEm).toBe(true);
    const dias = (Date.parse(FRESCOR.validoAte) - Date.parse(FRESCOR.atualizadoEm)) / 86400000;
    expect(dias).toBeLessThanOrEqual(120);
  });
});
