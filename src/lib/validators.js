// validators.js - validação e saneamento de tudo que entra de fora
// (formulário, URL, arquivo importado, armazenamento local).
// Princípio (baseline A9/A10): dado ruim vira erro legível, nunca
// exceção nem tela quebrada.

import { validarEntrada } from './regras.js';
import { OPCOES } from './dados.js';

const MAX_TEXTO = 120;

export function textoSeguro(valor, max = MAX_TEXTO) {
  if (typeof valor !== 'string') return '';
  return valor.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max);
}

// Normaliza um objeto qualquer para o formato de entrada conhecido,
// descartando chaves extras e forçando tipos. Retorna null se a forma
// for irrecuperável.
export function normalizarEntrada(bruto) {
  if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) return null;
  const entrada = {
    tipo: OPCOES.tipo.includes(bruto.tipo) ? bruto.tipo : '',
    cadastro: OPCOES.cadastro.includes(bruto.cadastro) ? bruto.cadastro : '',
    trabalho: OPCOES.trabalho.includes(bruto.trabalho) ? bruto.trabalho : '',
    meses: Number.isInteger(bruto.meses) ? bruto.meses : Number(bruto.meses),
    renda: OPCOES.renda.includes(bruto.renda) ? bruto.renda : '',
    dados: OPCOES.dados.includes(bruto.dados) ? bruto.dados : '',
    jaSacou: OPCOES.jaSacou.includes(bruto.jaSacou) ? bruto.jaSacou : '',
    pedeSenha: bruto.pedeSenha === true,
    trocouBanco: bruto.trocouBanco === true,
  };
  return validarEntrada(entrada).length === 0 ? entrada : null;
}

// Parâmetros de URL aceitos: SÓ exemplo=1 (demonstração determinística
// dos gates visuais). Nenhum parâmetro muda regra, valor ou veredito:
// link montado por terceiro não forja "direito provável".
export function lerParametros(busca) {
  const params = new URLSearchParams(typeof busca === 'string' ? busca : '');
  return { exemplo: params.get('exemplo') === '1' };
}
