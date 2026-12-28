"use strict";

const assert = require("node:assert/strict");
const { ArvoreAVL, fatorBalanceamentoAVL } = require("../docs/avl.js");
const { ArvoreSplay } = require("../docs/splay.js");

function geradorComSemente(sementeInicial) {
  let estado = sementeInicial;
  return function proximoAleatorio() {
    estado = (estado * 1103515245 + 12345) % 2147483648;
    return estado / 2147483648;
  };
}

function verificarAVL(no, limiteInferior = null, limiteSuperior = null) {
  if (no === null) return -1;
  if (limiteInferior !== null) assert.ok(no.chave > limiteInferior);
  if (limiteSuperior !== null) assert.ok(no.chave < limiteSuperior);
  const alturaEsquerda = verificarAVL(no.esquerda, limiteInferior, no.chave);
  const alturaDireita = verificarAVL(no.direita, no.chave, limiteSuperior);
  assert.equal(no.altura, 1 + Math.max(alturaEsquerda, alturaDireita));
  const fator = fatorBalanceamentoAVL(no);
  assert.ok(fator >= -1 && fator <= 1, `fator ${fator} no no ${no.chave}`);
  return no.altura;
}

function verificarSplay(no, paiEsperado = null, limiteInferior = null, limiteSuperior = null) {
  if (no === null) return;
  assert.equal(no.pai, paiEsperado);
  if (limiteInferior !== null) assert.ok(no.chave > limiteInferior);
  if (limiteSuperior !== null) assert.ok(no.chave < limiteSuperior);
  verificarSplay(no.esquerda, no, limiteInferior, no.chave);
  verificarSplay(no.direita, no, no.chave, limiteSuperior);
}

function testarPropriedade(CriarArvore, verificar, nome) {
  const aleatorio = geradorComSemente(42);
  const arvore = CriarArvore();
  const referencia = new Set();
  for (let passo = 0; passo < 600; passo = passo + 1) {
    const valor = Math.floor(aleatorio() * 121);
    const sorteio = aleatorio();
    if (sorteio < 0.5) {
      arvore.inserir(valor);
      referencia.add(valor);
      if (nome === "splay") assert.equal(arvore.raiz.chave, valor);
    } else if (sorteio < 0.75) {
      arvore.remover(valor);
      referencia.delete(valor);
    } else if (nome === "avl") {
      const resultado = arvore.buscar(valor);
      assert.equal(resultado.encontrado, referencia.has(valor));
    } else {
      const resultado = arvore.buscar(valor);
      assert.equal(resultado.encontrado, referencia.has(valor));
      if (resultado.encontrado) assert.equal(arvore.raiz.chave, valor);
    }
    assert.deepEqual(arvore.emOrdem(), [...referencia].sort((a, b) => a - b),
      `${nome} diverge no passo ${passo}`);
    verificar(arvore.raiz);
  }
}

testarPropriedade(() => new ArvoreAVL(), (raiz) => verificarAVL(raiz), "avl");
testarPropriedade(() => new ArvoreSplay(), (raiz) => verificarSplay(raiz), "splay");

// Regressao da altura inicial da folha, mesma sequencia dos testes Python.
const arvoreRegressao = new ArvoreAVL();
for (const valor of [32, 229, 282, 133, 214, 182]) arvoreRegressao.inserir(valor);
assert.deepEqual(arvoreRegressao.emOrdem(), [32, 133, 182, 214, 229, 282]);
verificarAVL(arvoreRegressao.raiz);

// Sequencia do exercicio, com duplicatas.
const sequenciaExercicio = [26, 22, 32, 38, 81, 16, 94, 19, 21, 98, 49, 74, 13, 81, 11, 64, 36, 33, 19];
for (const CriarArvore of [() => new ArvoreAVL(), () => new ArvoreSplay()]) {
  const arvore = CriarArvore();
  for (const valor of sequenciaExercicio) arvore.inserir(valor);
  assert.deepEqual(arvore.emOrdem(), [...new Set(sequenciaExercicio)].sort((a, b) => a - b));
}

console.log("test_visualizador.js: todos os testes passaram");
