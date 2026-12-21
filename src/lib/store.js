// store.js - conferências salvas SOMENTE no aparelho (localStorage).
// Nada sai do navegador: sem rede, sem conta, sem telemetria.
// Dado corrompido ou de versão antiga é descartado em silêncio seguro
// (lista vazia), nunca quebra a tela (baseline A10).

import { normalizarEntrada, textoSeguro } from './validators.js';

export const CHAVE = 'abono-sem-perder:casos:v1';
const MAX_CASOS = 20;

function saneado(item) {
  if (!item || typeof item !== 'object') return null;
  const entrada = normalizarEntrada(item.entrada);
  if (!entrada) return null;
  return {
    id: textoSeguro(item.id, 40) || 'caso',
    rotulo: textoSeguro(item.rotulo, 80) || 'Conferência salva',
    salvoEm: textoSeguro(item.salvoEm, 30),
    entrada,
  };
}

export function lerCasos(storage) {
  try {
    const bruto = storage.getItem(CHAVE);
    if (!bruto) return [];
    const lista = JSON.parse(bruto);
    if (!Array.isArray(lista)) return [];
    return lista.map(saneado).filter(Boolean).slice(0, MAX_CASOS);
  } catch {
    return [];
  }
}

export function salvarCaso(storage, caso) {
  const entrada = normalizarEntrada(caso?.entrada);
  if (!entrada) return { ok: false, erro: 'Conferência inválida para salvar.' };
  const casos = lerCasos(storage);
  const novo = {
    id: textoSeguro(caso.id, 40) || `caso-${casos.length + 1}`,
    rotulo: textoSeguro(caso.rotulo, 80) || 'Conferência salva',
    salvoEm: textoSeguro(caso.salvoEm, 30),
    entrada,
  };
  const atualizados = [novo, ...casos.filter((c) => c.id !== novo.id)].slice(0, MAX_CASOS);
  try {
    storage.setItem(CHAVE, JSON.stringify(atualizados));
  } catch {
    return { ok: false, erro: 'Armazenamento local indisponível neste navegador.' };
  }
  return { ok: true, casos: atualizados };
}

export function apagarCaso(storage, id) {
  const casos = lerCasos(storage).filter((c) => c.id !== id);
  try {
    storage.setItem(CHAVE, JSON.stringify(casos));
  } catch {
    return { ok: false, erro: 'Armazenamento local indisponível neste navegador.' };
  }
  return { ok: true, casos };
}

export function exportarCasos(casos) {
  return JSON.stringify({ app: 'abono-sem-perder', versao: 1, casos }, null, 2);
}

export function importarCasos(texto) {
  if (typeof texto !== 'string' || texto.length > 200000) {
    return { ok: false, erro: 'Arquivo grande demais ou inválido.' };
  }
  let bruto;
  try {
    bruto = JSON.parse(texto);
  } catch {
    return { ok: false, erro: 'Arquivo não é um JSON válido.' };
  }
  if (!bruto || bruto.app !== 'abono-sem-perder' || !Array.isArray(bruto.casos)) {
    return { ok: false, erro: 'Arquivo não parece uma exportação do Abono Sem Perder.' };
  }
  const casos = bruto.casos.map(saneado).filter(Boolean).slice(0, MAX_CASOS);
  return { ok: true, casos };
}
