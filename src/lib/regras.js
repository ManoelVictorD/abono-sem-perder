// regras.js - o motor de conferência do Abono Sem Perder.
//
// Funções puras, sem DOM e sem rede: a entrada é o que a pessoa sabe
// do próprio caso (tipo de vínculo, cadastro, trabalho em 2024, meses,
// renda, dados do empregador, saque) e a saída é o veredito requisito
// por requisito, o valor estimado por meses, o banco pagador e o prazo
// seguro, cada item com a fonte da regra. Nada aqui consulta benefício
// de verdade nem pede senha ou CPF: quem confirma é o canal oficial.

import { REGRAS, OPCOES, ABONO_2026 } from './dados.js';

export const ROTULOS_VEREDITO = {
  'direito-provavel': 'DIREITO PROVÁVEL: SAQUE ATÉ 28/12',
  confira: 'CONFIRA OS PONTOS PENDENTES ANTES DE 28/12',
  'sem-direito': 'SEM DIREITO PROVÁVEL NESTE CICLO',
  'ja-sacou': 'VOCÊ JÁ SACOU O ABONO 2026',
  'prazo-vencido': 'O PRAZO SEGURO DE 28/12 JÁ PASSOU',
};

// Valor proporcional aos meses trabalhados no ano-base: meses/12 do
// teto de um salário mínimo vigente (R$ 1.621 em 2026), arredondado
// ao centavo. Meses fora de 1 a 12 não têm valor: retorna null.
export function valorPorMeses(meses) {
  if (!Number.isInteger(meses) || meses < 1 || meses > 12) return null;
  return Math.round((meses * ABONO_2026.valorMaximo * 100) / 12) / 100;
}

// Banco pagador pelo tipo de vínculo. Quem não sabe recebe os dois
// caminhos explicados, nunca um chute.
export function bancoPagador(tipo) {
  if (tipo === 'pis') {
    return {
      nome: 'Caixa Econômica Federal',
      detalhe: 'O PIS, de quem trabalhou em empresa privada, é pago pela Caixa: confira o aplicativo Caixa Tem e a conta Caixa; sem conta, o saque é na agência ou lotérica com documento oficial com foto.',
    };
  }
  if (tipo === 'pasep') {
    return {
      nome: 'Banco do Brasil',
      detalhe: 'O Pasep, de servidor público, é pago pelo Banco do Brasil: confira a conta e o aplicativo do banco; sem conta, o saque é na agência com documento oficial com foto.',
    };
  }
  return {
    nome: 'Caixa (PIS) ou Banco do Brasil (Pasep)',
    detalhe: 'Empresa privada é PIS e paga a Caixa; serviço público é Pasep e paga o Banco do Brasil. A Carteira de Trabalho Digital mostra qual é o seu caso antes de você ir ao banco errado.',
  };
}

// Dias entre duas datas ISO (AAAA-MM-DD), sem fuso: só o calendário.
export function diasEntre(deISO, ateISO) {
  const de = Date.parse(`${deISO}T00:00:00Z`);
  const ate = Date.parse(`${ateISO}T00:00:00Z`);
  if (Number.isNaN(de) || Number.isNaN(ate)) return null;
  return Math.round((ate - de) / 86400000);
}

export function validarEntrada(entrada) {
  const erros = [];
  if (!entrada || typeof entrada !== 'object') return ['Preencha a conferência para ver o resultado.'];
  if (!OPCOES.tipo.includes(entrada.tipo)) erros.push('Conte se o trabalho de 2024 foi em empresa privada ou no serviço público.');
  if (!OPCOES.cadastro.includes(entrada.cadastro)) erros.push('Conte há quanto tempo você tem cadastro no PIS ou no Pasep.');
  if (!OPCOES.trabalho.includes(entrada.trabalho)) erros.push('Conte quanto tempo você trabalhou com carteira assinada em 2024.');
  if (!Number.isInteger(entrada.meses) || entrada.meses < 1 || entrada.meses > 12) {
    erros.push('Informe os meses trabalhados em 2024, de 1 a 12.');
  }
  if (!OPCOES.renda.includes(entrada.renda)) erros.push('Conte como era a sua remuneração média mensal em 2024.');
  if (!OPCOES.dados.includes(entrada.dados)) erros.push('Conte se o empregador informou seus dados na RAIS ou no eSocial.');
  if (!OPCOES.jaSacou.includes(entrada.jaSacou)) erros.push('Conte se você já sacou o abono 2026.');
  return erros;
}

function sinal(id, nivel, titulo, detalhe, regra) {
  return { id, nivel, titulo, detalhe, fonte: regra.fonte, dataFonte: regra.dataFonte };
}

// Avalia o caso. Níveis: 'ok' (requisito cumprido), 'atencao' (ponto
// a conferir no canal oficial), 'impeditivo' (requisito não cumprido
// neste ciclo) e 'grave' (sinal de golpe). Veredito: já sacou manda;
// depois impeditivo; depois atenção; depois prazo vencido; senão
// direito provável. `hojeISO` é injetável para teste determinístico.
export function avaliar(entrada, hojeISO = '2026-12-21') {
  const erros = validarEntrada(entrada);
  if (erros.length) return { ok: false, erros };

  const sinais = [];

  if (entrada.cadastro === 'sim') {
    sinais.push(sinal('cadastro', 'ok', 'Cadastro com 5 anos ou mais',
      'O primeiro requisito está cumprido: cadastro no PIS ou no Pasep há pelo menos 5 anos.', REGRAS.requisitos));
  } else if (entrada.cadastro === 'nao') {
    sinais.push(sinal('cadastro', 'impeditivo', 'Cadastro com menos de 5 anos',
      'Quem se cadastrou no PIS ou no Pasep há menos de 5 anos não entra neste ciclo, mesmo tendo trabalhado em 2024. O direito pode aparecer nos próximos ciclos.', REGRAS.requisitos));
  } else {
    sinais.push(sinal('cadastro', 'atencao', 'Data do cadastro a conferir',
      'Confira a data do primeiro cadastro na Carteira de Trabalho Digital: ela precisa ter pelo menos 5 anos para este ciclo.', REGRAS.requisitos));
  }

  if (entrada.trabalho === 'sim-30') {
    sinais.push(sinal('trabalho', 'ok', '30 dias ou mais em 2024',
      'O tempo mínimo de carteira assinada no ano-base de 2024 está cumprido.', REGRAS.requisitos));
  } else if (entrada.trabalho === 'menos-30') {
    sinais.push(sinal('trabalho', 'impeditivo', 'Menos de 30 dias em 2024',
      'O abono exige pelo menos 30 dias de trabalho com carteira assinada no ano-base. Abaixo disso, não há pagamento neste ciclo.', REGRAS.requisitos));
  } else if (entrada.trabalho === 'nao') {
    sinais.push(sinal('trabalho', 'impeditivo', 'Sem carteira assinada em 2024',
      'Sem trabalho com carteira assinada em 2024, não há abono neste ciclo: o ano-base é 2024, não o ano do pagamento.', REGRAS.requisitos));
  } else {
    sinais.push(sinal('trabalho', 'atencao', 'Tempo de 2024 a conferir',
      'Confira na Carteira de Trabalho Digital os vínculos de 2024: são necessários pelo menos 30 dias com carteira assinada no ano.', REGRAS.requisitos));
  }

  if (entrada.renda === 'ate-teto') {
    sinais.push(sinal('renda', 'ok', 'Remuneração dentro do teto',
      'A remuneração média mensal de 2024 dentro do teto oficial cumpre o requisito de renda.', REGRAS.requisitos));
  } else if (entrada.renda === 'acima-teto') {
    sinais.push(sinal('renda', 'impeditivo', 'Remuneração acima do teto',
      'Remuneração média mensal de 2024 acima do teto oficial tira o direito neste ciclo, mesmo com cadastro e tempo cumpridos.', REGRAS.requisitos));
  } else {
    sinais.push(sinal('renda', 'atencao', 'Remuneração a comparar com o teto',
      'Compare a remuneração média mensal de 2024 com o teto oficial do abono. A consulta na Carteira de Trabalho Digital já faz essa conta com os dados informados.', REGRAS.requisitos));
  }

  if (entrada.dados === 'sim') {
    sinais.push(sinal('dados', 'ok', 'Dados informados pelo empregador',
      'Com os dados na RAIS ou no eSocial, o sistema consegue reconhecer o seu direito.', REGRAS.requisitos));
  } else if (entrada.dados === 'nao') {
    sinais.push(sinal('dados', 'atencao', 'Dados não informados ou com erro',
      'Sem a informação do empregador, o abono não é reconhecido. Procure o empregador de 2024 para corrigir a RAIS ou o eSocial e guarde o protocolo; se não resolver, ligue 158 e peça orientação antes de 28/12.', REGRAS.requisitos));
  } else {
    sinais.push(sinal('dados', 'atencao', 'Informação do empregador a conferir',
      'Se o benefício não aparecer na consulta oficial, a causa mais comum é dado não informado ou divergente. Confira com o empregador de 2024 e pelo telefone 158.', REGRAS.requisitos));
  }

  const banco = bancoPagador(entrada.tipo);
  sinais.push(sinal('banco', entrada.tipo === 'nao-sei' ? 'atencao' : 'ok',
    `Banco pagador: ${banco.nome}`, banco.detalhe, REGRAS.banco));

  const diasRestantes = diasEntre(hojeISO, ABONO_2026.prazoSeguro);
  const vencido = diasRestantes !== null && diasRestantes < 0;
  if (vencido) {
    sinais.push(sinal('prazo', 'atencao', 'Prazo seguro de 28/12 já passou',
      'A data do Ministério do Trabalho e Emprego era 28/12/2026. Confira hoje mesmo na Carteira de Trabalho Digital e pelo telefone 158 se ainda há caminho para o seu caso; não pague ninguém para "recuperar" o valor.', REGRAS.prazo));
  } else if (diasRestantes === 0) {
    sinais.push(sinal('prazo', 'atencao', 'Hoje é o prazo seguro: 28/12',
      'Hoje, 28/12/2026, é a data final do Ministério do Trabalho e Emprego. Não deixe para a data divergente de 30/12 que circula na página da Caixa: saque ou confirme hoje.', REGRAS.prazo));
  } else {
    sinais.push(sinal('prazo', 'ok', `Prazo seguro: 28/12/2026 (faltam ${diasRestantes} dia(s))`,
      'Circulam duas datas: 28/12 no Ministério do Trabalho e Emprego e 30/12 na página da Caixa. Trate 28/12 como o prazo final e não deixe para os dias 29 e 30.', REGRAS.prazo));
  }

  if (entrada.jaSacou === 'sim') {
    sinais.push(sinal('saque', 'ok', 'Abono 2026 já sacado',
      'Você já recebeu neste ciclo. Guarde o comprovante e desconfie de mensagem oferecendo "segunda parcela" ou "valor esquecido" do mesmo abono.', REGRAS.canais));
  } else if (entrada.jaSacou === 'nao-sei') {
    sinais.push(sinal('saque', 'atencao', 'Confira se já caiu na conta',
      'Muita gente tem o valor creditado e não percebe, sobretudo quem trocou de emprego ou de banco. Confira a conta do banco pagador e a Carteira de Trabalho Digital antes de concluir que não recebeu.', REGRAS.canais));
  } else {
    sinais.push(sinal('saque', 'ok', 'Ainda não sacado: dá tempo de conferir',
      'Você está entre quem ainda pode sacar. Confirme o direito no canal oficial e saque pelo banco pagador até 28/12/2026.', REGRAS.parado));
  }

  if (entrada.pedeSenha === true) {
    sinais.push(sinal('golpe', 'grave', 'Mensagem pedindo senha ou pagamento é golpe',
      'Nenhum canal oficial pede senha, código de confirmação ou Pix para liberar o abono. Não responda, não clique e não pague: a consulta e o saque são gratuitos pelos canais oficiais.', REGRAS.golpe));
  }
  if (entrada.trocouBanco === true) {
    sinais.push(sinal('troca', 'atencao', 'Troca de emprego ou de banco esconde o crédito',
      'Quem trocou de emprego ou de banco costuma não ver o crédito. Confira a conta antiga e a nova no banco pagador e atualize os dados pelo canal oficial.', REGRAS.canais));
  }

  const impeditivos = sinais.filter((s) => s.nivel === 'impeditivo').length;
  const atencoes = sinais.filter((s) => s.nivel === 'atencao').length;
  const graves = sinais.filter((s) => s.nivel === 'grave').length;
  const cumpridos = sinais.filter((s) => s.nivel === 'ok').length;

  let veredito;
  if (entrada.jaSacou === 'sim') veredito = 'ja-sacou';
  else if (impeditivos > 0) veredito = 'sem-direito';
  else if (vencido) veredito = 'prazo-vencido';
  else if (atencoes > 0) veredito = 'confira';
  else veredito = 'direito-provavel';

  const valorEstimado = valorPorMeses(entrada.meses);

  const roteiro = [
    'Abra a Carteira de Trabalho Digital ou o gov.br, digitando o endereço você mesmo, e consulte o abono salarial do ano-base 2024.',
    `Confirme o banco pagador do seu caso: ${banco.nome}. Confira aplicativo e conta antes de ir à agência.`,
    'Se o valor estiver disponível, saque ou confirme o crédito até 28/12/2026, a data do Ministério do Trabalho e Emprego. Não confie na data divergente de 30/12.',
    'Se não aparecer benefício, confira cadastro, vínculos de 2024 e dados do empregador; peça a correção ao empregador de 2024 e guarde o protocolo.',
    'Com dúvida ou divergência, ligue 158 (Ministério do Trabalho e Emprego) e anote o protocolo do atendimento.',
    'Guarde o comprovante do saque. Ninguém pode cobrar taxa, senha ou Pix para liberar o abono.',
  ];

  const alertas = [
    'Prazo seguro é 28/12/2026 (Ministério do Trabalho e Emprego). A data de 30/12 que circula na página da Caixa não é garantia: não deixe para 29 ou 30.',
    'Esta página não consulta o seu benefício e nunca pede senha, CPF ou cartão. Quem confirma o direito é a Carteira de Trabalho Digital, o gov.br e o banco pagador.',
    'Mensagem pedindo senha, código ou pagamento para liberar abono é golpe, mesmo com nome e logo de banco ou do governo.',
    'O valor aqui é estimativa pelos meses de 2024, até R$ 1.621. O valor oficial é o da consulta no canal oficial.',
  ];

  const blocoGolpe = entrada.pedeSenha === true
    ? [
      { titulo: 'Não responda nem clique', detalhe: 'Não informe senha, código de confirmação, foto de documento nem faça Pix. O abono não tem taxa de liberação.', fonte: REGRAS.golpe.fonte, dataFonte: REGRAS.golpe.dataFonte },
      { titulo: 'Confira só pelo canal oficial digitado por você', detalhe: 'Abra a Carteira de Trabalho Digital ou o gov.br pelo endereço que você mesmo digitar, nunca pelo link da mensagem.', fonte: REGRAS.canais.fonte, dataFonte: REGRAS.canais.dataFonte },
      { titulo: 'Se já pagou ou informou senha', detalhe: 'Troque a senha pelo canal oficial, avise o seu banco na hora e registre boletim de ocorrência. Guarde prints e comprovantes.', fonte: REGRAS.golpe.fonte, dataFonte: REGRAS.golpe.dataFonte },
    ]
    : null;

  return {
    ok: true,
    veredito,
    rotulo: ROTULOS_VEREDITO[veredito],
    sinais,
    cumpridos,
    atencoes,
    impeditivos,
    graves,
    meses: entrada.meses,
    valorEstimado,
    banco,
    prazo: {
      seguro: ABONO_2026.prazoSeguro,
      divergente: ABONO_2026.prazoDivergente,
      diasRestantes,
      vencido,
    },
    roteiro,
    alertas,
    blocoGolpe,
  };
}
