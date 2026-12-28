"use strict";

// Espelha avl_tree.py: folha com altura 0, subárvore vazia com altura -1,
// fator de balanceamento = altura(direita) - altura(esquerda),
// duplicata não entra, remocao com sucessor em ordem.
class NodoAVL {
  constructor(chave) {
    this.chave = chave;
    this.altura = 0;
    this.esquerda = null;
    this.direita = null;
  }
}

function alturaAVL(no) {
  return no === null ? -1 : no.altura;
}

function atualizarAlturaAVL(no) {
  no.altura = 1 + Math.max(alturaAVL(no.esquerda), alturaAVL(no.direita));
}

function fatorBalanceamentoAVL(no) {
  return no === null ? 0 : alturaAVL(no.direita) - alturaAVL(no.esquerda);
}

function rotacaoDireitaAVL(no) {
  const filhoEsquerdo = no.esquerda;
  no.esquerda = filhoEsquerdo.direita;
  filhoEsquerdo.direita = no;
  atualizarAlturaAVL(no);
  atualizarAlturaAVL(filhoEsquerdo);
  return filhoEsquerdo;
}

function rotacaoEsquerdaAVL(no) {
  const filhoDireito = no.direita;
  no.direita = filhoDireito.esquerda;
  filhoDireito.esquerda = no;
  atualizarAlturaAVL(no);
  atualizarAlturaAVL(filhoDireito);
  return filhoDireito;
}

function clonarAVL(no) {
  if (no === null) return null;
  const copia = new NodoAVL(no.chave);
  copia.altura = no.altura;
  copia.esquerda = clonarAVL(no.esquerda);
  copia.direita = clonarAVL(no.direita);
  return copia;
}

class ArvoreAVL {
  constructor() {
    this.raiz = null;
  }

  buscar(chave) {
    const caminho = [];
    let atual = this.raiz;
    while (atual !== null) {
      caminho.push(atual.chave);
      if (chave === atual.chave) return { encontrado: true, caminho };
      atual = chave < atual.chave ? atual.esquerda : atual.direita;
    }
    return { encontrado: false, caminho };
  }

  inserir(chave) {
    const passos = [];
    const caminho = [];
    if (this.raiz === null) {
      this.raiz = new NodoAVL(chave);
      passos.push(this.passo(`Inseriu ${chave} como raiz.`, [chave], [chave]));
      return { passos, mensagem: `${chave} inserido.` };
    }
    let atual = this.raiz;
    const ancestrais = [];
    while (true) {
      caminho.push(atual.chave);
      if (chave === atual.chave) {
        passos.push(this.passo(`${chave} já existe. Duplicata não entra na AVL.`, [chave], caminho));
        return { passos, mensagem: `${chave} já existia, nada mudou.` };
      }
      ancestrais.push(atual);
      if (chave < atual.chave) {
        if (atual.esquerda === null) { atual.esquerda = new NodoAVL(chave); break; }
        atual = atual.esquerda;
      } else {
        if (atual.direita === null) { atual.direita = new NodoAVL(chave); break; }
        atual = atual.direita;
      }
    }
    caminho.push(chave);
    this.recalcularAlturas(this.raiz);
    passos.push(this.passo(`Inseriu ${chave} como folha seguindo a regra da BST. Agora confere o balanceamento subindo pelo caminho.`, [chave], caminho));
    this.balancearAncestrais(ancestrais, passos, caminho);
    if (passos.length === 1) {
      passos.push(this.passo("Nenhum nó ficou com fator fora de -1 a 1. Nenhuma rotação foi necessária.", [chave], caminho));
    }
    return { passos, mensagem: `${chave} inserido e árvore balanceada.` };
  }

  remover(chave) {
    const passos = [];
    const caminho = [];
    let atual = this.raiz;
    const ancestrais = [];
    while (atual !== null && atual.chave !== chave) {
      caminho.push(atual.chave);
      ancestrais.push(atual);
      atual = chave < atual.chave ? atual.esquerda : atual.direita;
    }
    if (atual === null) {
      passos.push(this.passo(`${chave} não esta na árvore. Nada para remover.`, [], caminho));
      return { passos, mensagem: `${chave} não encontrado.` };
    }
    caminho.push(chave);
    let noRemovido = atual;
    if (atual.esquerda !== null && atual.direita !== null) {
      let sucessor = atual.direita;
      const caminhoSucessor = [atual];
      while (sucessor.esquerda !== null) {
        caminhoSucessor.push(sucessor);
        sucessor = sucessor.esquerda;
      }
      passos.push(this.passo(`${chave} tem dois filhos. O sucessor em ordem e ${sucessor.chave}, que ocupa o lugar dele.`, [chave, sucessor.chave], caminho));
      atual.chave = sucessor.chave;
      ancestrais.push(...caminhoSucessor);
      noRemovido = sucessor;
    }
    const filho = noRemovido.esquerda !== null ? noRemovido.esquerda : noRemovido.direita;
    const pai = ancestrais.length > 0 ? ancestrais[ancestrais.length - 1] : null;
    if (pai === null) {
      this.raiz = filho;
    } else if (pai.esquerda === noRemovido) {
      pai.esquerda = filho;
    } else {
      pai.direita = filho;
    }
    this.recalcularAlturas(this.raiz);
    passos.push(this.passo(`Removeu ${chave}. Agora confere o balanceamento subindo pelo caminho.`, [], caminho));
    this.balancearAncestrais(ancestrais, passos, caminho);
    return { passos, mensagem: `${chave} removido e árvore balanceada.` };
  }

  balancearAncestrais(ancestrais, passos, caminho) {
    for (let indice = ancestrais.length - 1; indice >= 0; indice = indice - 1) {
      const no = ancestrais[indice];
      atualizarAlturaAVL(no);
      const fator = fatorBalanceamentoAVL(no);
      if (fator > 1) {
        if (alturaAVL(no.direita.direita) >= alturaAVL(no.direita.esquerda)) {
          this.substituir(no, rotacaoEsquerdaAVL(no));
          passos.push(this.passo(`Nó ${no.chave} com fator ${fator}: caso direita-direita, rotação simples à esquerda.`, [no.chave], caminho));
        } else {
          const filho = no.direita;
          no.direita = rotacaoDireitaAVL(filho);
          passos.push(this.passo(`Nó ${no.chave} com fator ${fator}: caso direita-esquerda, primeiro rotação à direita no filho ${filho.chave}.`, [no.chave, filho.chave], caminho));
          this.substituir(no, rotacaoEsquerdaAVL(no));
          passos.push(this.passo(`Depois rotação à esquerda em ${no.chave} e o balanceamento volta.`, [no.chave], caminho));
        }
      } else if (fator < -1) {
        if (alturaAVL(no.esquerda.esquerda) >= alturaAVL(no.esquerda.direita)) {
          this.substituir(no, rotacaoDireitaAVL(no));
          passos.push(this.passo(`Nó ${no.chave} com fator ${fator}: caso esquerda-esquerda, rotação simples à direita.`, [no.chave], caminho));
        } else {
          const filho = no.esquerda;
          no.esquerda = rotacaoEsquerdaAVL(filho);
          passos.push(this.passo(`Nó ${no.chave} com fator ${fator}: caso esquerda-direita, primeiro rotação à esquerda no filho ${filho.chave}.`, [no.chave, filho.chave], caminho));
          this.substituir(no, rotacaoDireitaAVL(no));
          passos.push(this.passo(`Depois rotação à direita em ${no.chave} e o balanceamento volta.`, [no.chave], caminho));
        }
      }
    }
    this.recalcularAlturas(this.raiz);
  }

  substituir(noAntigo, noNovo) {
    if (this.raiz === noAntigo) { this.raiz = noNovo; return; }
    const pilha = [this.raiz];
    while (pilha.length > 0) {
      const atual = pilha.pop();
      if (atual.esquerda === noAntigo) { atual.esquerda = noNovo; return; }
      if (atual.direita === noAntigo) { atual.direita = noNovo; return; }
      if (atual.esquerda !== null) pilha.push(atual.esquerda);
      if (atual.direita !== null) pilha.push(atual.direita);
    }
  }

  recalcularAlturas(no) {
    if (no === null) return -1;
    const esquerda = this.recalcularAlturas(no.esquerda);
    const direita = this.recalcularAlturas(no.direita);
    no.altura = 1 + Math.max(esquerda, direita);
    return no.altura;
  }

  passo(mensagem, destaque, caminho) {
    return { árvore: clonarAVL(this.raiz), mensagem, destaque: [...destaque], caminho: [...caminho] };
  }

  emOrdem(no = this.raiz, valores = []) {
    if (no === null) return valores;
    this.emOrdem(no.esquerda, valores);
    valores.push(no.chave);
    this.emOrdem(no.direita, valores);
    return valores;
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { ArvoreAVL, NodoAVL, alturaAVL, fatorBalanceamentoAVL };
}
