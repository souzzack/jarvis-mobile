# Lote 1: teste de cenário. Pedidos ao ChatGPT

Siga **na ordem**. Cada passo só começa depois que o anterior for aprovado aqui no estúdio.
Mande cada imagem que o ChatGPT devolver aqui no chat do Claude. Ela é guardada em `_entrada/` com data e conferida (tamanho, transparência, estilo).

---

## Passo 1: imagem-base do quarto, noite com chuva, SEM o Elias ← **agora**

Anexe no ChatGPT as duas fichas do Elias (`characters/elias/referencias/`) e cole:

> Crie uma ilustração 2D desenhada à mão, no mesmo estilo artístico das fichas conceituais anexas: contorno roxo-escuro de espessura variável, cel shading em 2 tons com pintura digital suave, textura sutil de papel. Use apenas o estilo das fichas; **não desenhe nenhum personagem**.
>
> Cena: o quarto pequeno e íntimo de um jovem, numa noite de chuva. Formato vertical 2:3 (retrato), na maior resolução possível.
>
> Composição (câmera um pouco acima da altura dos olhos, num canto do quarto, perspectiva desenhada à mão com profundidade):
> - **Janela grande ao fundo, levemente à direita do centro**, com cortinas leves dos dois lados, vidro com gotas de chuva escorrendo e, lá fora, a cidade distante com janelas acesas sob a chuva e um céu noturno nublado com a lua velada.
> - **Cama de solteiro à esquerda**, com cobertor desarrumado e travesseiros. A **beirada do colchão voltada para a janela fica livre e bem visível na parte de baixo do quadro, um pouco à esquerda do centro**: é onde o personagem vai se sentar depois, de costas para nós, olhando a janela.
> - **Escrivaninha de madeira à direita**, com uma Bíblia aberta, um caderno com desenhos e anotações, uma caneca, uma planta pequena e um **abajur aceso com luz quente**.
> - Na parede: estante com livros, fotografias e lembranças presas, um relógio.
> - Objetos do dia a dia que mostrem a personalidade de um jovem (mochila, fone de ouvido, tênis no chão).
>
> Luz: a principal vem da janela (luz azul fria da lua e da cidade sob a chuva) e do abajur (dourado suave). Atmosfera cinematográfica, calma e um pouco melancólica, com sombras suaves. Paleta: #202337 azul noturno, #475475, #746783, #A69BAD, #E9DFCF bege, #FFD575 dourado. Sem saturação excessiva.
>
> Sem pessoas, sem texto, sem assinatura, sem marca d'água.

**O que vou conferir:** se o estilo combina com as fichas, se a beirada da cama está livre para o Elias, se a luz é azul com dourado e se a perspectiva aguenta parallax (frente, meio e fundo bem separados).

---

## Passo 2: camadas do cenário (só depois do Passo 1 aprovado)
Os textos dos pedidos saem daqui depois da aprovação, um por camada (`q_00` a `q_09` + luzes, especificação seção 7.2), sempre como **edição da imagem-base aprovada**.

## Passo 3: Elias, pose 1, imagem-base própria (depois do Passo 2)
Sentado na beirada da cama, 3/4 de costas, olhando a janela. Fundo transparente, luz neutra.

## Passo 4: isolamentos da pose 1 (depois do Passo 3 aprovado)
Cabeça com cabelo, braços e mãos.

## Passo 5: render estático 1080×1920 (aqui no estúdio)
Composição das camadas + Elias + chuva no vidro + luz do abajur e da janela, feita no motor.
