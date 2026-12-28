"use strict";

const SEQUENCIA_EXERCICIO = [26, 22, 32, 38, 81, 16, 94, 19, 21, 98, 49, 74, 13, 81, 11, 64, 36, 33, 19];

let tipoArvore = "avl";
let arvore = new ArvoreAVL();
let historicoInsercoes = [];
let passosAtuais = [];
let indicePasso = 0;
let temporizadorReproducao = null;

const formulario = document.getElementById("formulario-operacao");
const campoValor = document.getElementById("campo-valor");
const mensagemStatus = document.getElementById("mensagem-status");
const descricaoPasso = document.getElementById("descricao-passo");
const contadorPasso = document.getElementById("contador-passo");
const botaoAnterior = document.getElementById("botao-passo-anterior");
const botaoProximo = document.getElementById("botao-proximo-passo");
const botaoReproduzir = document.getElementById("botao-reproduzir");
const desenho = document.getElementById("desenho-arvore");
const descricaoSvg = document.getElementById("descricao-svg");
const resumoArvore = document.getElementById("resumo-arvore");
const registroOperacoes = document.getElementById("registro-operacoes");

function novaArvore() {
  return tipoArvore === "avl" ? new ArvoreAVL() : new ArvoreSplay();
}

function nomeArvore() {
  return tipoArvore === "avl" ? "AVL" : "splay";
}

function registrar(texto) {
  const item = document.createElement("li");
  item.textContent = texto;
  registroOperacoes.appendChild(item);
}

function executarOperacao(operacao, valor, registrarNoHistorico = true) {
  let resultado;
  if (operacao === "inserir") {
    resultado = arvore.inserir(valor);
    if (registrarNoHistorico) historicoInsercoes.push(valor);
  } else if (operacao === "remover") {
    resultado = arvore.remover(valor);
    if (registrarNoHistorico) {
      historicoInsercoes = historicoInsercoes.filter((item) => item !== valor);
    }
  } else {
    resultado = tipoArvore === "avl" ? buscarAVL(valor) : arvore.buscar(valor);
  }
  const rotulo = { inserir: "Inserir", remover: "Remover", pesquisar: "Pesquisar" }[operacao];
  registrar(`${rotulo} ${valor} na ${nomeArvore()}: ${resultado.mensagem}`);
  mensagemStatus.textContent = resultado.mensagem;
  mostrarPassos(resultado.passos);
  return resultado;
}

function buscarAVL(valor) {
  const resultadoBusca = arvore.buscar(valor);
  const mensagem = resultadoBusca.encontrado
    ? `${valor} encontrado. Na AVL a busca não reorganiza a árvore.`
    : `${valor} não encontrado. Caminho percorrido até onde a chave estaria.`;
  return {
    passos: [arvore.passo(mensagem, resultadoBusca.encontrado ? [valor] : [], resultadoBusca.caminho)],
    mensagem,
    encontrado: resultadoBusca.encontrado,
  };
}

function mostrarPassos(passos) {
  pararReproducao();
  passosAtuais = passos;
  indicePasso = 0;
  desenharPassoAtual();
}

function desenharPassoAtual() {
  const totalPassos = passosAtuais.length;
  botaoAnterior.disabled = indicePasso <= 0;
  botaoProximo.disabled = indicePasso >= totalPassos - 1;
  botaoReproduzir.disabled = totalPassos <= 1;
  if (totalPassos === 0) {
    contadorPasso.textContent = "Passo 0 de 0";
    descricaoPasso.textContent = "Nenhuma operação ainda.";
    desenharArvore(null, [], []);
    atualizarResumo(null);
    return;
  }
  const passo = passosAtuais[indicePasso];
  contadorPasso.textContent = `Passo ${indicePasso + 1} de ${totalPassos}`;
  descricaoPasso.textContent = passo.mensagem;
  desenharArvore(passo.arvore, passo.destaque, passo.caminho);
  atualizarResumo(passo.arvore);
}

function atualizarResumo(raiz) {
  const valores = [];
  coletarEmOrdem(raiz, valores);
  resumoArvore.textContent = valores.length === 0
    ? "Conteúdo em ordem: vazio."
    : `Conteúdo em ordem: ${valores.join(", ")}. Raiz: ${raiz.chave}.`;
}

function coletarEmOrdem(no, valores) {
  if (no === null) return;
  coletarEmOrdem(no.esquerda, valores);
  valores.push(no.chave);
  coletarEmOrdem(no.direita, valores);
}

function posicionarNos(raiz) {
  const posicoes = new Map();
  let proximaColuna = 0;
  let maiorNivel = 0;
  function visitar(no, nivel) {
    if (no === null) return;
    visitar(no.esquerda, nivel + 1);
    posicoes.set(no, { coluna: proximaColuna, nivel });
    proximaColuna = proximaColuna + 1;
    maiorNivel = Math.max(maiorNivel, nivel);
    visitar(no.direita, nivel + 1);
  }
  visitar(raiz, 0);
  return { posicoes, totalColunas: Math.max(proximaColuna, 1), maiorNivel };
}

function desenharArvore(raiz, destaque, caminho) {
  const largura = 960;
  const margemX = 48;
  const margemY = 44;
  const distanciaNivel = 76;
  const { posicoes, totalColunas, maiorNivel } = posicionarNos(raiz);
  const alturaDesenho = Math.max(220, margemY * 2 + maiorNivel * distanciaNivel);
  desenho.setAttribute("viewBox", `0 0 ${largura} ${alturaDesenho}`);
  while (desenho.children.length > 2) {
    desenho.removeChild(desenho.lastChild);
  }
  const valores = [];
  coletarEmOrdem(raiz, valores);
  descricaoSvg.textContent = raiz === null
    ? "Árvore vazia."
    : `Árvore ${nomeArvore()} com raiz ${raiz.chave} e valores em ordem: ${valores.join(", ")}.`;
  if (raiz === null) {
    const texto = elementoSvg("text", { x: largura / 2, y: alturaDesenho / 2, class: "no-valor" });
    texto.textContent = "Árvore vazia";
    desenho.appendChild(texto);
    return;
  }
  const passoX = totalColunas === 1 ? 0 : (largura - margemX * 2) / (totalColunas - 1);
  function coordenada(no) {
    const posicao = posicoes.get(no);
    return {
      x: totalColunas === 1 ? largura / 2 : margemX + posicao.coluna * passoX,
      y: margemY + posicao.nivel * distanciaNivel,
    };
  }
  function desenharArestas(no) {
    if (no === null) return;
    for (const filho of [no.esquerda, no.direita]) {
      if (filho !== null) {
        const origem = coordenada(no);
        const destino = coordenada(filho);
        desenho.appendChild(elementoSvg("line", {
          x1: origem.x, y1: origem.y, x2: destino.x, y2: destino.y, class: "aresta",
        }));
        desenharArestas(filho);
      }
    }
  }
  function desenharNos(no) {
    if (no === null) return;
    desenharNos(no.esquerda);
    desenharNos(no.direita);
    const { x, y } = coordenada(no);
    let classeCirculo = "no-circulo";
    if (caminho.includes(no.chave)) classeCirculo = "no-caminho";
    if (destaque.includes(no.chave)) classeCirculo = "no-destaque";
    desenho.appendChild(elementoSvg("circle", { cx: x, cy: y, r: 24, class: classeCirculo }));
    const textoValor = elementoSvg("text", { x, y: tipoArvore === "avl" ? y - 6 : y, class: "no-valor" });
    textoValor.textContent = String(no.chave);
    desenho.appendChild(textoValor);
    if (tipoArvore === "avl") {
      const textoAltura = elementoSvg("text", { x, y: y + 13, class: "no-detalhe" });
      textoAltura.textContent = `h ${no.altura}`;
      desenho.appendChild(textoAltura);
      const fator = fatorBalanceamentoAVL(no);
      const textoFator = elementoSvg("text", { x: x + 32, y: y - 18, class: "no-fator" });
      textoFator.textContent = fator > 0 ? `+${fator}` : String(fator);
      desenho.appendChild(textoFator);
    }
  }
  desenharArestas(raiz);
  desenharNos(raiz);
}

function elementoSvg(nome, atributos) {
  const elemento = document.createElementNS("http://www.w3.org/2000/svg", nome);
  for (const [atributo, valor] of Object.entries(atributos)) {
    elemento.setAttribute(atributo, String(valor));
  }
  return elemento;
}

function pararReproducao() {
  if (temporizadorReproducao !== null) {
    clearInterval(temporizadorReproducao);
    temporizadorReproducao = null;
    botaoReproduzir.textContent = "Reproduzir";
  }
}

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const operacao = evento.submitter.dataset.operacao;
  const valor = Number(campoValor.value);
  if (!Number.isInteger(valor)) {
    mensagemStatus.textContent = "Informe um valor inteiro para continuar.";
    campoValor.focus();
    return;
  }
  executarOperacao(operacao, valor);
  campoValor.select();
});

document.querySelectorAll('input[name="tipo-arvore"]').forEach((radio) => {
  radio.addEventListener("change", () => {
    tipoArvore = radio.value;
    const valoresParaReinserir = [...historicoInsercoes];
    arvore = novaArvore();
    let ultimoResultado = null;
    for (const valor of valoresParaReinserir) {
      ultimoResultado = arvore.inserir(valor);
    }
    registrar(`Trocou para a árvore ${nomeArvore()} reinserindo ${valoresParaReinserir.length} valor(es) na ordem original.`);
    mensagemStatus.textContent = valoresParaReinserir.length === 0
      ? `Árvore ${nomeArvore()} selecionada e vazia.`
      : `Árvore ${nomeArvore()} reconstruída com os mesmos valores. Compare a forma com a anterior.`;
    mostrarPassos(ultimoResultado === null ? [] : ultimoResultado.passos);
  });
});

document.getElementById("botao-exemplo").addEventListener("click", () => {
  let ultimoResultado = null;
  for (const valor of SEQUENCIA_EXERCICIO) {
    ultimoResultado = executarOperacao("inserir", valor);
  }
  mensagemStatus.textContent = `Sequência do exercício inserida na ${nomeArvore()}, incluindo as duplicatas 81 e 19.`;
  if (ultimoResultado !== null) mostrarPassos(ultimoResultado.passos);
});

document.getElementById("botao-aleatorios").addEventListener("click", () => {
  const valoresGerados = [];
  let ultimoResultado = null;
  for (let indice = 0; indice < 10; indice = indice + 1) {
    const valor = Math.floor(Math.random() * 100);
    valoresGerados.push(valor);
    ultimoResultado = executarOperacao("inserir", valor);
  }
  mensagemStatus.textContent = `Inseriu 10 valores aleatórios na ${nomeArvore()}: ${valoresGerados.join(", ")}.`;
  if (ultimoResultado !== null) mostrarPassos(ultimoResultado.passos);
});

document.getElementById("botao-limpar").addEventListener("click", () => {
  arvore = novaArvore();
  historicoInsercoes = [];
  registrar(`Limpou a árvore ${nomeArvore()}.`);
  mensagemStatus.textContent = `Árvore ${nomeArvore()} limpa.`;
  mostrarPassos([]);
});

botaoAnterior.addEventListener("click", () => {
  pararReproducao();
  indicePasso = Math.max(0, indicePasso - 1);
  desenharPassoAtual();
});

botaoProximo.addEventListener("click", () => {
  pararReproducao();
  indicePasso = Math.min(passosAtuais.length - 1, indicePasso + 1);
  desenharPassoAtual();
});

botaoReproduzir.addEventListener("click", () => {
  if (temporizadorReproducao !== null) {
    pararReproducao();
    return;
  }
  if (indicePasso >= passosAtuais.length - 1) indicePasso = 0;
  botaoReproduzir.textContent = "Pausar";
  desenharPassoAtual();
  temporizadorReproducao = setInterval(() => {
    if (indicePasso >= passosAtuais.length - 1) {
      pararReproducao();
      return;
    }
    indicePasso = indicePasso + 1;
    desenharPassoAtual();
  }, 1100);
});

desenharPassoAtual();
