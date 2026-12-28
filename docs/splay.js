"use strict";

// Espelha splay_tree.py: inserir e buscar levam o no para a raiz com splay,
// duplicata não entra e sobe para a raiz, busca sem sucesso não reorganiza,
// remocao sobe o no para a raiz e transplanta o sucessor em ordem.
class NoSplay {
  constructor(chave) {
    this.chave = chave;
    this.pai = null;
    this.esquerda = null;
    this.direita = null;
  }
}

function clonarSplay(no, pai = null) {
  if (no === null) return null;
  const copia = new NoSplay(no.chave);
  copia.pai = pai;
  copia.esquerda = clonarSplay(no.esquerda, copia);
  copia.direita = clonarSplay(no.direita, copia);
  return copia;
}

class ArvoreSplay {
  constructor() {
    this.raiz = null;
  }

  buscarNo(chave) {
    const caminho = [];
    let atual = this.raiz;
    while (atual !== null) {
      caminho.push(atual.chave);
      if (chave === atual.chave) return { no: atual, caminho };
      atual = chave < atual.chave ? atual.esquerda : atual.direita;
    }
    return { no: null, caminho };
  }

  buscar(chave) {
    const passos = [];
    const { no, caminho } = this.buscarNo(chave);
    if (no === null) {
      passos.push(this.passo(`${chave} não esta na árvore. Na implementação do repositório, busca sem sucesso não reorganiza a splay.`, [], caminho));
      return { passos, mensagem: `${chave} não encontrado.`, encontrado: false };
    }
    passos.push(this.passo(`Encontrou ${chave}. Agora o splay leva esse no para a raiz, porque acesso recente tende a se repetir.`, [chave], caminho));
    this.splayComPassos(no, passos, caminho);
    return { passos, mensagem: `${chave} encontrado e levado para a raiz.`, encontrado: true };
  }

  inserir(chave) {
    const passos = [];
    const existente = this.buscarNo(chave);
    if (existente.no !== null) {
      passos.push(this.passo(`${chave} já existe. Duplicata não entra, mas o acesso leva o no para a raiz.`, [chave], existente.caminho));
      this.splayComPassos(existente.no, passos, existente.caminho);
      return { passos, mensagem: `${chave} já existia e subiu para a raiz.` };
    }
    const novoNo = new NoSplay(chave);
    const caminho = [...existente.caminho, chave];
    if (this.raiz === null) {
      this.raiz = novoNo;
      passos.push(this.passo(`Inseriu ${chave} como raiz.`, [chave], caminho));
      return { passos, mensagem: `${chave} inserido.` };
    }
    let atual = this.raiz;
    while (true) {
      if (chave < atual.chave) {
        if (atual.esquerda === null) { atual.esquerda = novoNo; novoNo.pai = atual; break; }
        atual = atual.esquerda;
      } else {
        if (atual.direita === null) { atual.direita = novoNo; novoNo.pai = atual; break; }
        atual = atual.direita;
      }
    }
    passos.push(this.passo(`Inseriu ${chave} como folha seguindo a regra da BST. Agora o splay leva o novo no para a raiz.`, [chave], caminho));
    this.splayComPassos(novoNo, passos, caminho);
    return { passos, mensagem: `${chave} inserido e levado para a raiz.` };
  }

  remover(chave) {
    const passos = [];
    const { no, caminho } = this.buscarNo(chave);
    if (no === null) {
      passos.push(this.passo(`${chave} não esta na árvore. Nada para remover.`, [], caminho));
      return { passos, mensagem: `${chave} não encontrado.` };
    }
    passos.push(this.passo(`Para remover, primeiro o splay leva ${chave} para a raiz.`, [chave], caminho));
    this.splayComPassos(no, passos, caminho);
    if (no.esquerda === null || no.direita === null) {
      const filho = no.esquerda !== null ? no.esquerda : no.direita;
      this.substituiNo(no, filho);
      passos.push(this.passo(`Removeu a raiz ${chave} e o filho dela assumiu o lugar.`, [], caminho));
    } else {
      let sucessor = no.direita;
      while (sucessor.esquerda !== null) sucessor = sucessor.esquerda;
      passos.push(this.passo(`A raiz ${chave} tem dois filhos. O sucessor em ordem, ${sucessor.chave}, assume o lugar dela.`, [chave, sucessor.chave], caminho));
      if (sucessor.pai !== no) {
        this.substituiNo(sucessor, sucessor.direita);
        sucessor.direita = no.direita;
        sucessor.direita.pai = sucessor;
      }
      this.substituiNo(no, sucessor);
      sucessor.esquerda = no.esquerda;
      sucessor.esquerda.pai = sucessor;
      passos.push(this.passo(`Removeu ${chave}. Nova raiz: ${sucessor.chave}.`, [sucessor.chave], caminho));
    }
    return { passos, mensagem: `${chave} removido.` };
  }

  substituiNo(no, novoFilho) {
    if (no.pai === null) {
      this.raiz = novoFilho;
    } else if (no === no.pai.esquerda) {
      no.pai.esquerda = novoFilho;
    } else {
      no.pai.direita = novoFilho;
    }
    if (novoFilho !== null) novoFilho.pai = no.pai;
  }

  splayComPassos(no, passos, caminho) {
    while (no !== this.raiz) {
      const pai = no.pai;
      if (pai === this.raiz) {
        if (no === pai.esquerda) {
          this.rotaçãoZig(no);
          passos.push(this.passo(`Zig: rotação à direita em ${pai.chave} e ${no.chave} chega à raiz.`, [no.chave, pai.chave], caminho));
        } else {
          this.rotaçãoZag(no);
          passos.push(this.passo(`Zag: rotação à esquerda em ${pai.chave} e ${no.chave} chega à raiz.`, [no.chave, pai.chave], caminho));
        }
      } else {
        const avô = pai.pai;
        if (avô.esquerda === pai && pai.esquerda === no) {
          this.rotaçãoZig(pai);
          passos.push(this.passo(`Zig-zig, primeira parte: rotação à direita no avô ${avô.chave}.`, [no.chave, pai.chave, avô.chave], caminho));
          this.rotaçãoZig(no);
          passos.push(this.passo(`Zig-zig, segunda parte: rotação à direita no pai ${pai.chave} e ${no.chave} sobe dois níveis.`, [no.chave, pai.chave], caminho));
        } else if (avô.direita === pai && pai.direita === no) {
          this.rotaçãoZag(pai);
          passos.push(this.passo(`Zag-zag, primeira parte: rotação à esquerda no avô ${avô.chave}.`, [no.chave, pai.chave, avô.chave], caminho));
          this.rotaçãoZag(no);
          passos.push(this.passo(`Zag-zag, segunda parte: rotação à esquerda no pai ${pai.chave} e ${no.chave} sobe dois níveis.`, [no.chave, pai.chave], caminho));
        } else if (avô.esquerda === pai && pai.direita === no) {
          this.rotaçãoZag(no);
          passos.push(this.passo(`Zig-zag, primeira parte: rotação à esquerda no pai ${pai.chave}.`, [no.chave, pai.chave, avô.chave], caminho));
          this.rotaçãoZig(no);
          passos.push(this.passo(`Zig-zag, segunda parte: rotação à direita no avô ${avô.chave} e ${no.chave} sobe dois níveis.`, [no.chave, avô.chave], caminho));
        } else {
          this.rotaçãoZig(no);
          passos.push(this.passo(`Zag-zig, primeira parte: rotação à direita no pai ${pai.chave}.`, [no.chave, pai.chave, avô.chave], caminho));
          this.rotaçãoZag(no);
          passos.push(this.passo(`Zag-zig, segunda parte: rotação à esquerda no avô ${avô.chave} e ${no.chave} sobe dois níveis.`, [no.chave, avô.chave], caminho));
        }
      }
    }
  }

  rotaçãoZig(no) {
    const pai = no.pai;
    pai.esquerda = no.direita;
    if (no.direita !== null) no.direita.pai = pai;
    no.direita = pai;
    no.pai = pai.pai;
    pai.pai = no;
    if (no.pai !== null && no.pai.esquerda === pai) no.pai.esquerda = no;
    else if (no.pai !== null && no.pai.direita === pai) no.pai.direita = no;
    if (pai === this.raiz) this.raiz = no;
  }

  rotaçãoZag(no) {
    const pai = no.pai;
    pai.direita = no.esquerda;
    if (no.esquerda !== null) no.esquerda.pai = pai;
    no.esquerda = pai;
    no.pai = pai.pai;
    pai.pai = no;
    if (no.pai !== null && no.pai.direita === pai) no.pai.direita = no;
    else if (no.pai !== null && no.pai.esquerda === pai) no.pai.esquerda = no;
    if (pai === this.raiz) this.raiz = no;
  }

  passo(mensagem, destaque, caminho) {
    return { árvore: clonarSplay(this.raiz), mensagem, destaque: [...destaque], caminho: [...caminho] };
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
  module.exports = { ArvoreSplay, NoSplay };
}
