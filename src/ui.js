// ui.js - construção do DOM do resultado e dos salvos.
// Só createElement + textContent: nenhum innerHTML, nenhum dado do
// usuário vira marcação (baseline A9; payload <img onerror> é texto).

import { moeda } from './lib/relatorio.js';

const CLASSE_VEREDITO = {
  'direito-provavel': 'cartao-direito',
  confira: 'cartao-confira',
  'sem-direito': 'cartao-sem-direito',
  'ja-sacou': 'cartao-ja-sacou',
  'prazo-vencido': 'cartao-vencido',
};

const ROTULO_NIVEL = {
  grave: 'Golpe',
  impeditivo: 'Impede',
  atencao: 'Confira',
  ok: 'Cumprido',
};

function el(doc, tag, classe, texto) {
  const node = doc.createElement(tag);
  if (classe) node.className = classe;
  if (texto != null) node.textContent = texto;
  return node;
}

function fonteTexto(item) {
  return `${item.fonte} · conferido em ${item.dataFonte.split('-').reverse().join('/')}`;
}

function detalheVeredito(resultado) {
  if (resultado.veredito === 'direito-provavel') {
    return `Todos os requisitos conferidos estão cumpridos. Valor estimado de ${moeda(resultado.valorEstimado)} por ${resultado.meses} mês(es) de 2024, pago pelo banco ${resultado.banco.nome}. Confirme no canal oficial e saque até 28/12/2026.`;
  }
  if (resultado.veredito === 'confira') {
    return `Há ${resultado.atencoes} ponto(s) para conferir antes de concluir. Resolva os itens marcados "Confira" no canal oficial e não deixe passar de 28/12/2026, o prazo seguro.`;
  }
  if (resultado.veredito === 'sem-direito') {
    return `Há ${resultado.impeditivos} requisito(s) não cumprido(s) neste ciclo. Veja o motivo item a item; se algum dado estiver errado no sistema, peça a correção e guarde o protocolo.`;
  }
  if (resultado.veredito === 'ja-sacou') {
    return 'Você já recebeu o abono 2026. Guarde o comprovante e desconfie de mensagem oferecendo segunda parcela ou valor esquecido do mesmo ciclo.';
  }
  return 'A data do Ministério do Trabalho e Emprego era 28/12/2026. Confira hoje na Carteira de Trabalho Digital e pelo telefone 158 se ainda há caminho para o seu caso, sem pagar ninguém para recuperar.';
}

export function montarResultado(doc, entrada, resultado, callbacks = {}) {
  const raiz = el(doc, 'div', 'resultado');
  raiz.dataset.estado = 'sucesso';

  // O cartão do veredito: folha de calendário com o valor estimado e
  // a barra dos 12 meses do ano-base preenchida mês a mês.
  const cartao = el(doc, 'div', `veredito-cartao ${CLASSE_VEREDITO[resultado.veredito]}`);
  cartao.append(el(doc, 'p', 'cartao-kicker', 'Conferência local · nenhum dado saiu do aparelho'));
  cartao.append(el(doc, 'h3', 'veredito-titulo', resultado.rotulo));
  cartao.append(el(doc, 'p', 'veredito-detalhe', detalheVeredito(resultado)));

  const ticket = el(doc, 'div', 'ticket-valor');
  ticket.append(
    el(doc, 'span', 'ticket-rotulo', `Valor estimado · ${resultado.meses} de 12 meses de 2024`),
    el(doc, 'strong', 'ticket-numero', moeda(resultado.valorEstimado)),
    el(doc, 'span', 'ticket-banco', `Banco pagador: ${resultado.banco.nome} · prazo seguro 28/12/2026`),
  );
  const barra = el(doc, 'div', 'barra-meses');
  barra.setAttribute('role', 'img');
  barra.setAttribute('aria-label', `${resultado.meses} de 12 meses trabalhados em 2024, valor estimado ${moeda(resultado.valorEstimado)} de até R$ 1.621`);
  for (let mes = 1; mes <= 12; mes++) {
    const segmento = el(doc, 'span', mes <= resultado.meses ? 'mes mes-cheio' : 'mes');
    segmento.setAttribute('aria-hidden', 'true');
    barra.append(segmento);
  }
  ticket.append(barra);
  cartao.append(ticket);
  raiz.append(cartao);

  raiz.append(el(doc, 'h3', 'subtitulo', 'Requisito por requisito'));
  const lista = el(doc, 'ul', 'sinais');
  for (const s of resultado.sinais) {
    const item = el(doc, 'li', `sinal sinal-${s.nivel}`);
    const cabeca = el(doc, 'p', 'sinal-cabeca');
    cabeca.append(el(doc, 'span', `selo selo-${s.nivel}`, ROTULO_NIVEL[s.nivel]), el(doc, 'strong', null, s.titulo));
    item.append(cabeca, el(doc, 'p', null, s.detalhe), el(doc, 'p', 'fonte-regra', fonteTexto(s)));
    lista.append(item);
  }
  raiz.append(lista);

  if (resultado.blocoGolpe) {
    const caixa = el(doc, 'div', 'bloco-golpe');
    caixa.append(el(doc, 'h3', 'subtitulo', 'Mensagem pedindo senha ou pagamento: é golpe'));
    const passos = el(doc, 'ol', 'passos');
    for (const p of resultado.blocoGolpe) {
      const item = el(doc, 'li', 'passo');
      item.append(el(doc, 'strong', null, p.titulo), el(doc, 'p', null, p.detalhe), el(doc, 'p', 'fonte-regra', fonteTexto(p)));
      passos.append(item);
    }
    caixa.append(passos);
    raiz.append(caixa);
  }

  raiz.append(el(doc, 'h3', 'subtitulo', 'Roteiro de saque, passo a passo'));
  const roteiro = el(doc, 'ol', 'roteiro');
  for (const passo of resultado.roteiro) roteiro.append(el(doc, 'li', null, passo));
  raiz.append(roteiro);

  const alertas = el(doc, 'div', 'alertas');
  alertas.append(el(doc, 'h3', 'subtitulo', 'Antes de sacar'));
  const listaAlertas = el(doc, 'ul', null);
  for (const alerta of resultado.alertas) listaAlertas.append(el(doc, 'li', null, alerta));
  alertas.append(listaAlertas);
  raiz.append(alertas);

  const acoes = el(doc, 'div', 'acoes-resultado');
  const btnSalvar = el(doc, 'button', 'botao-secundario', 'Salvar esta conferência');
  btnSalvar.type = 'button';
  btnSalvar.addEventListener('click', () => callbacks.onSalvar?.());
  const btnCopiar = el(doc, 'button', 'botao-secundario', 'Copiar resumo');
  btnCopiar.type = 'button';
  btnCopiar.addEventListener('click', () => callbacks.onCopiar?.());
  const btnImprimir = el(doc, 'button', 'botao-secundario', 'Imprimir / PDF');
  btnImprimir.type = 'button';
  btnImprimir.addEventListener('click', () => callbacks.onImprimir?.());
  acoes.append(btnSalvar, btnCopiar, btnImprimir);
  raiz.append(acoes);
  return raiz;
}

export function montarCarregando(doc, mensagem = 'Carregando…') {
  const caixa = el(doc, 'div', 'estado-carregando');
  caixa.dataset.estado = 'carregando';
  caixa.setAttribute('aria-busy', 'true');
  caixa.setAttribute('role', 'status');
  const barra = el(doc, 'div', 'skeleton skeleton-folha');
  barra.setAttribute('aria-hidden', 'true');
  caixa.append(barra, el(doc, 'p', null, mensagem));
  return caixa;
}

export function montarVazio(doc) {
  const caixa = el(doc, 'div', 'estado-vazio');
  caixa.dataset.estado = 'vazio';
  caixa.append(
    el(doc, 'p', null, 'Nenhuma conferência ainda. Responda sobre o seu caso de 2024 (vínculo, cadastro, meses, renda e saque) e o resultado aparece aqui: direito provável, valor estimado, banco pagador e prazo seguro.'),
  );
  return caixa;
}

export function montarErro(doc, mensagens) {
  const caixa = el(doc, 'div', 'estado-erro');
  caixa.dataset.estado = 'erro';
  caixa.setAttribute('role', 'alert');
  caixa.append(el(doc, 'p', null, 'Confira o preenchimento:'));
  const lista = el(doc, 'ul', null);
  for (const m of mensagens) lista.append(el(doc, 'li', null, m));
  caixa.append(lista);
  return caixa;
}

export function montarSalvos(doc, casos, callbacks = {}) {
  if (!casos.length) {
    const vazio = el(doc, 'p', 'estado-vazio', 'Nada salvo ainda. Faça uma conferência e toque em "Salvar esta conferência".');
    vazio.dataset.estado = 'vazio';
    return vazio;
  }
  const lista = el(doc, 'ul', 'salvos');
  for (const caso of casos) {
    const item = el(doc, 'li', 'salvo');
    const texto = el(doc, 'span', 'salvo-texto', caso.rotulo);
    const btnAbrir = el(doc, 'button', 'botao-secundario', 'Abrir');
    btnAbrir.type = 'button';
    btnAbrir.addEventListener('click', () => callbacks.onAbrir?.(caso));
    const btnApagar = el(doc, 'button', 'botao-secundario', 'Apagar');
    btnApagar.type = 'button';
    btnApagar.addEventListener('click', () => callbacks.onApagar?.(caso));
    item.append(texto, btnAbrir, btnApagar);
    lista.append(item);
  }
  return lista;
}
