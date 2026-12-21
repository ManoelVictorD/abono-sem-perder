// main.js - fiação da interface do Abono Sem Perder.
// Tudo local: nenhuma requisição de rede com dado do usuário, nenhum
// analytics, nenhuma telemetria. A página nunca consulta o benefício
// de verdade nem pede senha ou CPF. O service worker só cacheia o shell.

import { avaliar } from './lib/regras.js';
import { lerParametros } from './lib/validators.js';
import { lerCasos, salvarCaso, apagarCaso, exportarCasos, importarCasos } from './lib/store.js';
import { montarRelatorio } from './lib/relatorio.js';
import { montarResultado, montarVazio, montarErro, montarSalvos, montarCarregando } from './ui.js';

const $ = (id) => /** @type {HTMLInputElement} */ (document.getElementById(id));
const params = lerParametros(window.location.search);

function toast(mensagem) {
  const caixa = $('toast');
  caixa.textContent = mensagem;
  caixa.classList.add('visivel');
  window.setTimeout(() => caixa.classList.remove('visivel'), 3200);
}

function radioValor(nome) {
  const marcado = document.querySelector(`input[name="${nome}"]:checked`);
  return marcado ? /** @type {HTMLInputElement} */ (marcado).value : '';
}

function marcarRadio(nome, valor) {
  for (const opcao of document.querySelectorAll(`input[name="${nome}"]`)) {
    /** @type {HTMLInputElement} */ (opcao).checked = /** @type {HTMLInputElement} */ (opcao).value === valor;
  }
}

function lerFormulario() {
  const mesesTexto = $('meses').value.trim();
  return {
    tipo: radioValor('tipo'),
    cadastro: radioValor('cadastro'),
    trabalho: radioValor('trabalho'),
    meses: mesesTexto === '' ? NaN : Number(mesesTexto),
    renda: radioValor('renda'),
    dados: radioValor('dados'),
    jaSacou: radioValor('jaSacou'),
    pedeSenha: $('pede-senha').checked,
    trocouBanco: $('trocou-banco').checked,
  };
}

function preencherFormulario(entrada) {
  marcarRadio('tipo', entrada.tipo);
  marcarRadio('cadastro', entrada.cadastro);
  marcarRadio('trabalho', entrada.trabalho);
  $('meses').value = String(entrada.meses);
  marcarRadio('renda', entrada.renda);
  marcarRadio('dados', entrada.dados);
  marcarRadio('jaSacou', entrada.jaSacou);
  $('pede-senha').checked = entrada.pedeSenha;
  $('trocou-banco').checked = entrada.trocouBanco;
}

function consultar(entrada) {
  const destino = $('resultado');
  const hojeISO = new Date().toISOString().slice(0, 10);
  const resultado = avaliar(entrada, hojeISO);
  destino.replaceChildren();
  if (!resultado.ok) {
    destino.append(montarErro(document, resultado.erros));
    return;
  }
  destino.append(montarResultado(document, entrada, resultado, {
    onSalvar: () => {
      const rotulo = `Conferência: ${entrada.meses} mês(es) de 2024 - ${resultado.rotulo}`;
      const r = salvarCaso(window.localStorage, {
        id: `caso-${Date.now()}`,
        rotulo,
        salvoEm: new Date().toISOString(),
        entrada,
      });
      if (r.ok) {
        renderizarSalvos();
        toast('Conferência salva neste aparelho.');
      } else {
        mostrarErroSalvos(r.erro);
      }
    },
    onCopiar: async () => {
      try {
        await navigator.clipboard.writeText(montarRelatorio(entrada, resultado));
        toast('Resumo copiado.');
      } catch {
        toast('Não consegui copiar automaticamente. Use Imprimir / PDF.');
      }
    },
    onImprimir: () => window.print(),
  }));
}

function mostrarErroSalvos(mensagem) {
  const caixa = $('erro-salvos');
  caixa.textContent = mensagem;
  caixa.hidden = !mensagem;
}

function renderizarSalvos() {
  const destino = $('lista-salvos');
  destino.replaceChildren(montarSalvos(document, lerCasos(window.localStorage), {
    onAbrir: (caso) => {
      preencherFormulario(caso.entrada);
      consultar(caso.entrada);
      document.getElementById('conferir').scrollIntoView({ behavior: 'smooth' });
    },
    onApagar: (caso) => {
      const r = apagarCaso(window.localStorage, caso.id);
      if (r.ok) {
        renderizarSalvos();
        toast('Conferência apagada deste aparelho.');
      } else {
        mostrarErroSalvos(r.erro);
      }
    },
  }));
}

function iniciar() {
  $('resultado').replaceChildren(montarVazio(document));
  $('resultado').setAttribute('aria-busy', 'false');
  renderizarSalvos();

  $('form-conferencia').addEventListener('submit', (evento) => {
    evento.preventDefault();
    consultar(lerFormulario());
  });

  $('botao-exemplo').addEventListener('click', () => {
    // Exemplo típico de quem ainda não sacou: empresa privada, 8 meses
    // de 2024, requisitos cumpridos, valor proporcional a caminho.
    const exemplo = {
      tipo: 'pis',
      cadastro: 'sim',
      trabalho: 'sim-30',
      meses: 8,
      renda: 'ate-teto',
      dados: 'sim',
      jaSacou: 'nao',
      pedeSenha: false,
      trocouBanco: false,
    };
    preencherFormulario(exemplo);
    consultar(exemplo);
  });

  $('exportar').addEventListener('click', () => {
    const blob = new Blob([exportarCasos(lerCasos(window.localStorage))], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'abono-sem-perder-salvos.json';
    link.click();
    URL.revokeObjectURL(url);
  });

  $('importar').addEventListener('change', async (evento) => {
    const arquivo = /** @type {HTMLInputElement} */ (evento.target).files?.[0];
    if (!arquivo) return;
    const lista = $('lista-salvos');
    if (arquivo.size > 200000) {
      mostrarErroSalvos('Arquivo grande demais para importar (limite de 200 mil caracteres).');
      /** @type {HTMLInputElement} */ (evento.target).value = '';
      return;
    }
    lista.setAttribute('aria-busy', 'true');
    lista.replaceChildren(montarCarregando(document, 'Carregando conferências importadas…'));
    const texto = await arquivo.text();
    const r = importarCasos(texto);
    lista.setAttribute('aria-busy', 'false');
    if (!r.ok) {
      mostrarErroSalvos(r.erro);
      renderizarSalvos();
      return;
    }
    mostrarErroSalvos('');
    for (const caso of r.casos) salvarCaso(window.localStorage, caso);
    renderizarSalvos();
    toast('Conferências importadas para este aparelho.');
    /** @type {HTMLInputElement} */ (evento.target).value = '';
  });

  if (params.exemplo) $('botao-exemplo').click();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Offline é melhoria, não requisito: sem SW o app segue íntegro.
    });
  }
}

iniciar();
