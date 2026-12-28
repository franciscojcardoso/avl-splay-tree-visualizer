# AVL and splay trees in Python

[Versão em português](#versao-em-portugues)

Data Structures coursework implementing AVL and splay trees in Python, with an interactive visualizer and property tests. The original assignment asked for the tree classes, the rotation methods, the state of both trees after a fixed sequence of insertions, searches and deletions, and a discussion of optimal trees and search performance.

**Interactive visualizer:** https://franciscojcardoso.github.io/avl-splay-tree-visualizer/
The page goes live once GitHub Pages is enabled for this repository in Settings, Pages, branch `main`, folder `docs`. It runs entirely in the browser with plain HTML, CSS and JavaScript, no dependencies.

## What is in the repository

- `avl_tree.py`: AVL tree with insertion, search, removal, single and double rotations, height and balance factor tracking, and plotting of each operation.
- `splay_tree.py`: splay tree with insertion, search, removal, zig, zag, zig-zig, zag-zag, zig-zag and zag-zig rotations, and plotting of each operation.
- `docs/`: the interactive visualizer for GitHub Pages. Insert, remove and search values, step through each rotation, switch between AVL and splay with the same values, and read the theory section on the page.
- `tests/test_arvores.py`: property tests for the Python implementations, standard library only.
- `tests/test_visualizador.js`: property tests for the JavaScript logic, run with Node.
- `arvore_avl/` and `arvore_splay/`: images generated for the original assignment sequence.
- `experiments.py` and `main.py`: performance experiment sketch from the coursework.
- `optimal_tree.py`: placeholder for the optimal tree part of the assignment.

## Conventions

- AVL leaf height is 0 and empty subtree height is -1. Balance factor is right height minus left height and stays between -1 and 1.
- Duplicate keys are not inserted in either tree. In the splay tree, inserting or searching an existing key brings it to the root.
- Removal of a node with two children uses the in-order successor in both trees.
- A failed splay search does not reorganize the tree.

## Verification and fixes

The implementations were checked with property tests: random sequences of insertions, removals and searches with a fixed seed, compared against a reference set, plus invariants for BST ordering, AVL heights and balance, splay parent pointers and root placement after access. Edge cases cover empty tree, single element, duplicates, removing a missing key, removing the root, and sorted and reverse sequences.

One defect was found and fixed. AVL leaves were created with height 1 while the height update computed 0 for a leaf, so stored heights disagreed and the tree could end up unbalanced. Minimal example: inserting 32, 229, 282, 133, 214, 182. The fix initializes leaf height to 0, matching the empty subtree convention, and the sequence is kept as a regression test. A latent issue in the splay search was also fixed: searching for a smaller key with no left child descended to the right subtree instead of stopping.

The JavaScript visualizer mirrors the corrected Python algorithms. For the assignment sequence of insertions, searches and deletions, the final tree shapes in JavaScript and Python are identical.

## Running the tests

```bash
python3 -m unittest discover -s tests -v
node tests/test_visualizador.js
```

The Python tests stub the plotting imports, so they run without matplotlib or networkx installed. Running the plotting code in `avl_tree.py` and `splay_tree.py` requires matplotlib and networkx.

## Theory summary

A binary search tree keeps smaller keys on the left and larger keys on the right, but sorted insertions degenerate it into a linked list. The AVL tree prevents that by keeping every balance factor between -1 and 1 with rotations, guaranteeing O(log n) search, insertion and removal in the worst case. The splay tree instead moves every accessed node to the root with zig, zig-zig and zig-zag rotations, betting on locality of access: O(log n) amortized per operation, with recently accessed keys staying near the top. The visualizer page explains both in full, with the four AVL rotation cases and when each tree is the better choice.

---

<a id="versao-em-portugues"></a>

# Árvores AVL e splay em Python

Trabalho da disciplina de Estruturas de Dados implementando árvores AVL e splay em Python, com visualizador interativo e testes de propriedade. A lista original pedia as classes das árvores, os métodos de rotação, o estado das duas árvores após uma sequência fixa de inserções, buscas e deleções, e a discussão de árvores ótimas e desempenho de busca.

**Visualizador interativo:** https://franciscojcardoso.github.io/avl-splay-tree-visualizer/
A página entra no ar ao ativar o GitHub Pages deste repositório em Settings, Pages, branch `main`, pasta `docs`. Ela roda inteira no navegador com HTML, CSS e JavaScript puros, sem dependências.

## O que tem no repositório

- `avl_tree.py`: árvore AVL com inserção, busca, remoção, rotações simples e duplas, controle de altura e fator de balanceamento, e desenho de cada operação.
- `splay_tree.py`: árvore splay com inserção, busca, remoção, rotações zig, zag, zig-zig, zag-zag, zig-zag e zag-zig, e desenho de cada operação.
- `docs/`: o visualizador interativo para o GitHub Pages. Insira, remova e pesquise valores, veja cada rotação passo a passo, alterne entre AVL e splay com os mesmos valores e leia a seção de teoria na própria página.
- `tests/test_arvores.py`: testes de propriedade das implementações em Python, só com a biblioteca padrão.
- `tests/test_visualizador.js`: testes de propriedade da lógica em JavaScript, rodados com Node.
- `arvore_avl/` e `arvore_splay/`: imagens geradas para a sequência da lista original.
- `experiments.py` e `main.py`: esboço do experimento de desempenho da disciplina.
- `optimal_tree.py`: espaço reservado para a parte de árvore ótima da lista.

## Convenções

- Na AVL, folha tem altura 0 e subárvore vazia tem altura -1. O fator de balanceamento é altura da direita menos altura da esquerda e fica entre -1 e 1.
- Chave duplicada não entra em nenhuma das duas árvores. Na splay, inserir ou pesquisar uma chave existente leva o nó para a raiz.
- A remoção de nó com dois filhos usa o sucessor em ordem nas duas árvores.
- Pesquisa sem sucesso na splay não reorganiza a árvore.

## Verificação e correções

As implementações foram verificadas com testes de propriedade: sequências aleatórias de inserções, remoções e buscas com semente fixa, comparadas com um conjunto de referência, mais os invariantes de ordenação BST, alturas e balanceamento da AVL, ponteiros de pai da splay e nó acessado na raiz. Os casos de borda cobrem árvore vazia, um elemento, duplicata, remover inexistente, remover a raiz e sequências ordenadas e reversas.

Um defeito foi encontrado e corrigido. As folhas da AVL nasciam com altura 1, enquanto a atualização de altura calculava 0 para uma folha, então as alturas armazenadas discordavam e a árvore podia terminar desbalanceada. Exemplo mínimo: inserir 32, 229, 282, 133, 214, 182. A correção inicializa a altura da folha em 0, combinando com a convenção da subárvore vazia, e a sequência ficou como teste de regressão. Também foi corrigido um problema latente na busca da splay: pesquisar uma chave menor sem filho esquerdo descia para a subárvore direita em vez de parar.

O visualizador em JavaScript espelha os algoritmos Python corrigidos. Na sequência de inserções, buscas e deleções da lista, as formas finais das árvores em JavaScript e Python são idênticas.

## Rodando os testes

```bash
python3 -m unittest discover -s tests -v
node tests/test_visualizador.js
```

Os testes em Python substituem os imports de desenho, então rodam sem matplotlib ou networkx instalados. Rodar o desenho em `avl_tree.py` e `splay_tree.py` exige matplotlib e networkx.

## Resumo da teoria

Uma árvore binária de busca guarda chaves menores à esquerda e maiores à direita, mas inserções ordenadas degeneram a árvore numa lista encadeada. A AVL evita isso mantendo todo fator de balanceamento entre -1 e 1 com rotações, garantindo busca, inserção e remoção em O(log n) no pior caso. A splay, em vez disso, leva todo nó acessado para a raiz com rotações zig, zig-zig e zig-zag, apostando na localidade de acesso: O(log n) amortizado por operação, com chaves recentes perto do topo. A página do visualizador explica as duas por completo, com os quatro casos de rotação da AVL e quando cada árvore é a melhor escolha.
