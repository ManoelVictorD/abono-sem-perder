// fuzz.mjs - fuzzing das funções puras (baseline A46), seed fixo.
// Invariantes: entrada qualquer nunca lança exceção; direito provável
// nunca coexiste com impeditivo ou atenção; requisito impeditivo
// sempre vira sem-direito (salvo já sacou); valor sempre entre
// R$ 135,08 e R$ 1.621 e proporcional aos meses; pedido de senha
// sempre gera bloco de golpe; importação malformada nunca quebra.

import { avaliar, valorPorMeses } from '../src/lib/regras.js';
import { normalizarEntrada } from '../src/lib/validators.js';
import { importarCasos as importar } from '../src/lib/store.js';

let seed = 20261221;
function aleatorio() {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
}
const escolher = (lista) => lista[Math.floor(aleatorio() * lista.length)];

const ITERACOES = 4000;

for (let i = 0; i < ITERACOES; i++) {
  const entrada = {
    tipo: escolher(['pis', 'pasep', 'nao-sei', '', null]),
    cadastro: escolher(['sim', 'nao', 'nao-sei', 'x']),
    trabalho: escolher(['sim-30', 'menos-30', 'nao', 'nao-sei', '']),
    meses: escolher([1, 3, 6, 8, 12, 0, 13, 2.5, NaN, '8', null]),
    renda: escolher(['ate-teto', 'acima-teto', 'nao-sei', 'x']),
    dados: escolher(['sim', 'nao', 'nao-sei', '']),
    jaSacou: escolher(['nao', 'sim', 'nao-sei', '']),
    pedeSenha: aleatorio() > 0.7,
    trocouBanco: aleatorio() > 0.6,
  };
  const hoje = escolher(['2026-12-21', '2026-12-28', '2026-12-30', '2027-01-05']);
  const r = avaliar(entrada, hoje);
  if (r.ok) {
    if (r.veredito === 'direito-provavel' && (r.impeditivos > 0 || r.atencoes > 0 || r.prazo.vencido)) {
      throw new Error(`invariante: direito provável com pendência (${JSON.stringify(entrada)} ${hoje})`);
    }
    if (r.impeditivos > 0 && entrada.jaSacou !== 'sim' && r.veredito !== 'sem-direito') {
      throw new Error('invariante: impeditivo sem veredito sem-direito');
    }
    if (entrada.jaSacou === 'sim' && r.veredito !== 'ja-sacou') {
      throw new Error('invariante: já sacou sem veredito ja-sacou');
    }
    if (r.valorEstimado !== valorPorMeses(entrada.meses)) {
      throw new Error('invariante: valor divergente da tabela por meses');
    }
    if (r.valorEstimado < 135.08 || r.valorEstimado > 1621) {
      throw new Error('invariante: valor fora da faixa de 1 a 12 meses');
    }
    if (entrada.pedeSenha && !r.blocoGolpe) throw new Error('invariante: pede senha sem bloco de golpe');
    if (!entrada.pedeSenha && r.blocoGolpe) throw new Error('invariante: bloco de golpe sem pedido de senha');
    if (r.prazo.seguro !== '2026-12-28' || r.prazo.divergente !== '2026-12-30') {
      throw new Error('invariante: prazos divergentes do declarado');
    }
  }
  normalizarEntrada(entrada);
  importar(JSON.stringify({ app: 'abono-sem-perder', casos: [{ entrada }] }));
  importar(escolher(['', 'lixo', '{}', '[]', null]));
}

console.log(`Fuzz OK: ${ITERACOES} iterações, invariantes mantidas.`);
