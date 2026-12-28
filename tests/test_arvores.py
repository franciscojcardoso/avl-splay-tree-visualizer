import contextlib
import io
import math
import random
import sys
import types
import unittest
from pathlib import Path

# As implementacoes importam matplotlib/networkx so para plotar.
# Os testes de correcao nao precisam dessas dependencias.
sys.modules.setdefault("matplotlib", types.ModuleType("matplotlib"))
sys.modules.setdefault("matplotlib.pyplot", types.ModuleType("matplotlib.pyplot"))
sys.modules.setdefault("networkx", types.ModuleType("networkx"))
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from avl_tree import AVL
from splay_tree import SPLAY


def silencioso(funcao, *argumentos):
    with contextlib.redirect_stdout(io.StringIO()):
        return funcao(*argumentos)


def coletar_em_ordem(no, valores):
    if no is None:
        return
    coletar_em_ordem(no.esquerda, valores)
    valores.append(no.chave)
    coletar_em_ordem(no.direita, valores)


def conteudo(arvore):
    valores = []
    coletar_em_ordem(arvore.raiz, valores)
    return valores


def verificar_bst(teste, no, limite_inferior, limite_superior):
    if no is None:
        return -1
    if limite_inferior is not None:
        teste.assertGreater(no.chave, limite_inferior)
    if limite_superior is not None:
        teste.assertLess(no.chave, limite_superior)
    altura_esquerda = verificar_bst(teste, no.esquerda, limite_inferior, no.chave)
    altura_direita = verificar_bst(teste, no.direita, no.chave, limite_superior)
    return 1 + max(altura_esquerda, altura_direita)


def verificar_avl(teste, no, limite_inferior=None, limite_superior=None):
    if no is None:
        return -1
    if limite_inferior is not None:
        teste.assertGreater(no.chave, limite_inferior)
    if limite_superior is not None:
        teste.assertLess(no.chave, limite_superior)
    altura_esquerda = verificar_avl(teste, no.esquerda, limite_inferior, no.chave)
    altura_direita = verificar_avl(teste, no.direita, no.chave, limite_superior)
    altura_esperada = 1 + max(altura_esquerda, altura_direita)
    teste.assertEqual(no.altura, altura_esperada,
                     f"altura armazenada errada no no {no.chave}")
    fator = altura_direita - altura_esquerda
    teste.assertGreaterEqual(fator, -1, f"AVL desbalanceada no no {no.chave}")
    teste.assertLessEqual(fator, 1, f"AVL desbalanceada no no {no.chave}")
    return altura_esperada


def verificar_pais_splay(teste, no, pai_esperado=None):
    if no is None:
        return
    teste.assertIs(no.pai, pai_esperado, f"pai errado no no {no.chave}")
    verificar_pais_splay(teste, no.esquerda, no)
    verificar_pais_splay(teste, no.direita, no)


class TesteAVL(unittest.TestCase):
    def inserir_varios(self, arvore, valores):
        for valor in valores:
            silencioso(arvore.InserirAVL, valor)

    def test_arvore_vazia_e_um_elemento(self):
        arvore = AVL()
        self.assertIsNone(silencioso(arvore.BuscaAVL, 10))
        silencioso(arvore.RemoveAVL, 10)
        self.assertEqual(conteudo(arvore), [])
        silencioso(arvore.InserirAVL, 10)
        self.assertEqual(conteudo(arvore), [10])
        self.assertEqual(arvore.raiz.altura, 0)
        silencioso(arvore.RemoveAVL, 10)
        self.assertEqual(conteudo(arvore), [])

    def test_duplicata_nao_duplica(self):
        arvore = AVL()
        self.inserir_varios(arvore, [10, 5, 15, 10, 5])
        self.assertEqual(conteudo(arvore), [5, 10, 15])
        verificar_avl(self, arvore.raiz)

    def test_sequencias_ordenadas_e_reversas(self):
        for valores in (list(range(1, 64)), list(range(63, 0, -1))):
            arvore = AVL()
            self.inserir_varios(arvore, valores)
            self.assertEqual(conteudo(arvore), sorted(valores))
            altura = verificar_avl(self, arvore.raiz)
            self.assertLessEqual(altura, math.ceil(1.45 * math.log2(len(valores) + 2)))

    def test_regressao_altura_inicial_da_folha(self):
        # Sequencia minima que desbalanceava a arvore quando a folha
        # nascia com altura 1 e a atualizacao calculava altura 0.
        arvore = AVL()
        self.inserir_varios(arvore, [32, 229, 282, 133, 214, 182])
        self.assertEqual(conteudo(arvore), [32, 133, 182, 214, 229, 282])
        verificar_avl(self, arvore.raiz)

    def test_remover_raiz_e_inexistente(self):
        arvore = AVL()
        self.inserir_varios(arvore, [20, 10, 30, 5, 15, 25, 35])
        silencioso(arvore.RemoveAVL, 999)
        self.assertEqual(conteudo(arvore), [5, 10, 15, 20, 25, 30, 35])
        raiz_antiga = arvore.raiz.chave
        silencioso(arvore.RemoveAVL, raiz_antiga)
        self.assertNotIn(raiz_antiga, conteudo(arvore))
        verificar_avl(self, arvore.raiz)

    def test_propriedade_aleatoria(self):
        gerador = random.Random(42)
        arvore = AVL()
        referencia = set()
        for passo in range(600):
            valor = gerador.randint(0, 120)
            operacao = gerador.choice(["inserir", "inserir", "remover", "buscar"])
            if operacao == "inserir":
                silencioso(arvore.InserirAVL, valor)
                referencia.add(valor)
            elif operacao == "remover":
                silencioso(arvore.RemoveAVL, valor)
                referencia.discard(valor)
            else:
                encontrado = silencioso(arvore.BuscaAVL, valor)
                self.assertEqual(encontrado is not None, valor in referencia)
            self.assertEqual(conteudo(arvore), sorted(referencia),
                             f"conteudo diverge no passo {passo}")
            verificar_avl(self, arvore.raiz)


class TesteSplay(unittest.TestCase):
    def inserir_varios(self, arvore, valores):
        for valor in valores:
            arvore.InserirSPLAY(valor)

    def verificar(self, arvore, referencia):
        self.assertEqual(conteudo(arvore), sorted(referencia))
        verificar_bst(self, arvore.raiz, None, None)
        verificar_pais_splay(self, arvore.raiz)

    def test_arvore_vazia_e_um_elemento(self):
        arvore = SPLAY()
        self.assertIsNone(arvore.BuscaSPLAY(10))
        arvore.RemoveSPLAY(10)
        self.assertEqual(conteudo(arvore), [])
        arvore.InserirSPLAY(10)
        self.assertEqual(arvore.raiz.chave, 10)
        arvore.RemoveSPLAY(10)
        self.assertEqual(conteudo(arvore), [])
        self.assertIsNone(arvore.raiz)

    def test_inserido_e_acessado_vao_para_raiz(self):
        arvore = SPLAY()
        for valor in [20, 10, 30, 5, 15, 25, 35]:
            arvore.InserirSPLAY(valor)
            self.assertEqual(arvore.raiz.chave, valor)
        for valor in [5, 35, 15, 20]:
            encontrado = arvore.BuscaSPLAY(valor)
            self.assertIsNotNone(encontrado)
            self.assertEqual(arvore.raiz.chave, valor)
        self.verificar(arvore, {5, 10, 15, 20, 25, 30, 35})

    def test_duplicata_nao_duplica_e_sobe(self):
        arvore = SPLAY()
        self.inserir_varios(arvore, [10, 5, 15, 10, 5])
        self.assertEqual(conteudo(arvore), [5, 10, 15])
        self.assertEqual(arvore.raiz.chave, 5)
        self.verificar(arvore, {5, 10, 15})

    def test_busca_inexistente_retorna_none_e_preserva(self):
        arvore = SPLAY()
        self.inserir_varios(arvore, [10, 20, 30])
        self.assertIsNone(arvore.BuscaSPLAY(5))
        self.assertIsNone(arvore.BuscaSPLAY(25))
        self.assertIsNone(arvore.BuscaSPLAY(99))
        self.verificar(arvore, {10, 20, 30})

    def test_remover_raiz_e_inexistente(self):
        arvore = SPLAY()
        self.inserir_varios(arvore, [20, 10, 30, 5, 15, 25, 35])
        arvore.RemoveSPLAY(999)
        self.verificar(arvore, {5, 10, 15, 20, 25, 30, 35})
        raiz_antiga = arvore.raiz.chave
        arvore.RemoveSPLAY(raiz_antiga)
        self.verificar(arvore, {5, 10, 15, 20, 25, 30, 35} - {raiz_antiga})

    def test_sequencias_ordenadas_e_reversas(self):
        for valores in (list(range(1, 64)), list(range(63, 0, -1))):
            arvore = SPLAY()
            self.inserir_varios(arvore, valores)
            self.verificar(arvore, set(valores))
            for valor in valores[::7]:
                arvore.BuscaSPLAY(valor)
                self.assertEqual(arvore.raiz.chave, valor)
            self.verificar(arvore, set(valores))

    def test_propriedade_aleatoria(self):
        gerador = random.Random(42)
        arvore = SPLAY()
        referencia = set()
        for passo in range(600):
            valor = gerador.randint(0, 120)
            operacao = gerador.choice(["inserir", "inserir", "remover", "buscar"])
            if operacao == "inserir":
                arvore.InserirSPLAY(valor)
                referencia.add(valor)
                self.assertEqual(arvore.raiz.chave, valor)
            elif operacao == "remover":
                arvore.RemoveSPLAY(valor)
                referencia.discard(valor)
            else:
                encontrado = arvore.BuscaSPLAY(valor)
                self.assertEqual(encontrado is not None, valor in referencia)
                if encontrado is not None:
                    self.assertEqual(arvore.raiz.chave, valor)
            self.verificar(arvore, referencia)


if __name__ == "__main__":
    unittest.main()
