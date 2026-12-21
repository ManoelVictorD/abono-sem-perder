// relatorio.js - resumo em texto puro da conferência, para copiar,
// imprimir ou guardar. Texto puro de propósito: cola em qualquer
// lugar sem carregar formatação nem script.

import { FRESCOR, ROTULOS_OPCAO } from './dados.js';

export function moeda(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

const NIVEL = { grave: 'GOLPE', impeditivo: 'SEM DIREITO', atencao: 'CONFERIR', ok: 'OK' };

export function montarRelatorio(entrada, resultado) {
  if (!resultado?.ok) return '';
  const linhas = [
    'ABONO SEM PERDER - resumo da conferência',
    `Veredito: ${resultado.rotulo}`,
    `Vínculo em 2024: ${ROTULOS_OPCAO.tipo[entrada.tipo]}`,
    `Cadastro PIS/Pasep: ${ROTULOS_OPCAO.cadastro[entrada.cadastro]}`,
    `Trabalho em 2024: ${ROTULOS_OPCAO.trabalho[entrada.trabalho]}`,
    `Meses trabalhados em 2024: ${resultado.meses}`,
    `Remuneração média de 2024: ${ROTULOS_OPCAO.renda[entrada.renda]}`,
    `Dados do empregador: ${ROTULOS_OPCAO.dados[entrada.dados]}`,
    `Saque do abono 2026: ${ROTULOS_OPCAO.jaSacou[entrada.jaSacou]}`,
    `Valor estimado: ${moeda(resultado.valorEstimado)} (${resultado.meses}/12 de R$ 1.621)`,
    `Banco pagador: ${resultado.banco.nome}`,
    'Prazo seguro: 28/12/2026 (Ministério do Trabalho e Emprego). A data de 30/12 da página da Caixa é divergente: não deixe para 29 ou 30.',
    '',
    'Requisitos conferidos:',
  ];
  for (const s of resultado.sinais) {
    linhas.push(`- [${NIVEL[s.nivel]}] ${s.titulo}: ${s.detalhe} [${s.fonte}; conferido em ${s.dataFonte}]`);
  }
  linhas.push('', 'Roteiro de saque:');
  resultado.roteiro.forEach((passo, i) => linhas.push(`${i + 1}. ${passo}`));
  if (resultado.blocoGolpe) {
    linhas.push('', 'Mensagem pedindo senha ou pagamento:');
    for (const p of resultado.blocoGolpe) linhas.push(`- ${p.titulo}: ${p.detalhe}`);
  }
  linhas.push(
    '',
    'Alertas:',
    ...resultado.alertas.map((a) => `- ${a}`),
    '',
    `Ferramenta educativa, sem vínculo com a Caixa, o Banco do Brasil ou o governo. Não consulta benefício e nunca pede senha ou CPF. Regras conferidas em ${FRESCOR.atualizadoEm}; prazo seguro 28/12/2026.`,
  );
  return linhas.join('\n');
}
