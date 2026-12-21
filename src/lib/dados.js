// dados.js - fatos, fontes e validade do Abono Sem Perder.
//
// Cada regra carrega fonte e data. O campo `validoAte` é a marca de
// frescor: o teste de frescor FALHA quando a data passa, obrigando
// reconferir as fontes antes de qualquer nova publicação. Dado vencido
// nunca é exibido como atual. Número que a fonte não publica não é
// inventado: aqui só entram os fatos declarados nas fontes abaixo.

export const FRESCOR = {
  atualizadoEm: '2026-12-21',
  // Janela curta de propósito: o prazo do abono 2026 termina na última
  // semana de dezembro; em janeiro as fontes são reconferidas e a
  // ferramenta é atualizada ou aposentada com aviso.
  validoAte: '2027-01-20',
};

// Fatos do ciclo 2026 (ano-base 2024), com fonte e data.
export const ABONO_2026 = {
  anoBase: 2024,
  // Valor máximo: um salário mínimo vigente em 2026.
  valorMaximo: 1621,
  // Prazo seguro: a data do Ministério do Trabalho e Emprego.
  prazoSeguro: '2026-12-28',
  // Data divergente que circula na página da Caixa. Não é o prazo
  // seguro: quem deixar para 29 ou 30 de dezembro pode perder.
  prazoDivergente: '2026-12-30',
  naoSacaram: 276831,
  totalParadoMilhoes: 304.8,
};

export const REGRAS = {
  parado: {
    fonte: 'Ministério do Trabalho e Emprego (novembro/2026, conferido em 19/12/2026): 276.831 trabalhadores ainda não sacaram o abono PIS/Pasep 2026, somando R$ 304,8 milhões parados',
    dataFonte: '2026-12-19',
  },
  prazo: {
    fonte: 'Ministério do Trabalho e Emprego (conferido em 19/12/2026): o prazo para sacar o abono 2026 vai até 28/12/2026; a página da Caixa informa disponibilidade até 30/12/2026, e é essa divergência que confunde. O prazo seguro é 28/12',
    dataFonte: '2026-12-19',
  },
  requisitos: {
    fonte: 'Ministério do Trabalho e Emprego / gov.br (conferido em 19/12/2026): abono salarial exige cadastro no PIS/Pasep há pelo menos 5 anos, pelo menos 30 dias de trabalho com carteira assinada no ano-base (2024), remuneração média mensal dentro do teto oficial e dados informados pelo empregador na RAIS ou no eSocial',
    dataFonte: '2026-12-19',
  },
  valor: {
    fonte: 'Ministério do Trabalho e Emprego / gov.br (conferido em 19/12/2026): o valor é proporcional aos meses trabalhados no ano-base, até o teto de um salário mínimo vigente, R$ 1.621 em 2026',
    dataFonte: '2026-12-19',
  },
  banco: {
    fonte: 'Caixa Econômica Federal e Banco do Brasil (conferido em 19/12/2026): o PIS, de quem trabalhou em empresa privada, é pago pela Caixa; o Pasep, de servidor público, é pago pelo Banco do Brasil',
    dataFonte: '2026-12-19',
  },
  canais: {
    fonte: 'gov.br e Ministério do Trabalho e Emprego (conferido em 19/12/2026): a consulta oficial é pela Carteira de Trabalho Digital e pelo gov.br, com atendimento pelo telefone 158; o saque segue o banco pagador, inclusive aplicativo e agência com documento',
    dataFonte: '2026-12-19',
  },
  golpe: {
    fonte: 'Orientação oficial de segurança (conferido em 19/12/2026): nenhum canal oficial pede senha, código de confirmação ou pagamento para liberar o abono; mensagem que cobra taxa ou Pix para liberar benefício é golpe',
    dataFonte: '2026-12-19',
  },
};

// Opções fechadas do formulário (valores estáveis; o rótulo que a
// pessoa lê vive no index.html e no relatório).
export const OPCOES = {
  tipo: ['pis', 'pasep', 'nao-sei'],
  cadastro: ['sim', 'nao', 'nao-sei'],
  trabalho: ['sim-30', 'menos-30', 'nao', 'nao-sei'],
  renda: ['ate-teto', 'acima-teto', 'nao-sei'],
  dados: ['sim', 'nao', 'nao-sei'],
  jaSacou: ['nao', 'sim', 'nao-sei'],
};

export const ROTULOS_OPCAO = {
  tipo: {
    pis: 'Empresa privada (PIS)',
    pasep: 'Serviço público (Pasep)',
    'nao-sei': 'Não sei dizer',
  },
  cadastro: {
    sim: 'Sim, há 5 anos ou mais',
    nao: 'Não, foi depois disso',
    'nao-sei': 'Não sei quando foi o cadastro',
  },
  trabalho: {
    'sim-30': 'Sim, 30 dias ou mais com carteira assinada',
    'menos-30': 'Trabalhei, mas menos de 30 dias',
    nao: 'Não trabalhei com carteira assinada em 2024',
    'nao-sei': 'Não sei / não lembro',
  },
  renda: {
    'ate-teto': 'Até o teto oficial do abono',
    'acima-teto': 'Acima do teto oficial',
    'nao-sei': 'Não sei comparar',
  },
  dados: {
    sim: 'Sim, o empregador informou (RAIS/eSocial)',
    nao: 'Não informou, ou houve erro nos dados',
    'nao-sei': 'Não sei se informou',
  },
  jaSacou: {
    nao: 'Ainda não saquei',
    sim: 'Já saquei o abono 2026',
    'nao-sei': 'Não sei se já caiu ou se saquei',
  },
};
