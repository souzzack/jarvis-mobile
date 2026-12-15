# Lote 1: teste de cenário. Pedidos ao ChatGPT

Siga **na ordem**. Cada passo só começa depois que o anterior for aprovado aqui no estúdio.
Mande cada imagem que o ChatGPT devolver aqui no chat do Claude. Ela é guardada em `_entrada/` com data e conferida (tamanho, transparência, estilo).

---

## Passo 1: imagem-base do quarto, noite com chuva, SEM o Elias ✅ aprovado em 15/12/2026
Arquivo aprovado: `backgrounds/bedroom/_entrada/2026-12-15_quarto_noite_chuva_base_v1.png`.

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

## Passo 2: camadas do cenário ← **agora**

### Como pedir (vale para as 14 camadas)
1. **Anexe sempre a imagem-base aprovada** (`2026-12-15_quarto_noite_chuva_base_v1.png`), nunca uma camada já feita. Assim os erros não se acumulam de uma camada para outra.
2. **Um pedido por conversa nova** no ChatGPT. Conversa longa faz o modelo "lembrar" de versões anteriores e mudar o desenho.
3. Cole primeiro o **bloco comum** e, logo abaixo, o pedido da camada.
4. Mande cada resultado aqui com o código da camada (ex.: "2.4"). Eu confiro e alinho com a base, e aviso se precisar pedir de novo.
5. Comece pelos pedidos **2.1, 2.5 e 2.6**: são os que mais testam se a pintura e a perspectiva se mantêm. Se esses três passarem, os outros são mais simples.

**Bloco comum (colar no começo de todo pedido):**
> Edite a imagem anexa. Ela é a imagem-base aprovada de um cenário de animação e vai ser separada em camadas. Mantenha EXATAMENTE o mesmo tamanho (1024×1536, vertical), o mesmo enquadramento, a mesma perspectiva, a mesma posição de cada objeto, o mesmo traço roxo-escuro, a mesma pintura, a mesma luz e as mesmas cores. Não redesenhe, não reposicione, não melhore nada, não mude o estilo. A camada pedida tem que se encaixar pixel a pixel sobre a imagem original. Sem texto, sem assinatura, sem marca d'água.
>
> Onde eu pedir "transparente": pinte essa área de verde puro #00FF00 chapado, uniforme, sem xadrez, sem sombra, sem degradê e sem borda verde no objeto.

*(Atualizado depois da 2.1: o ChatGPT pinta o xadrez de "transparente" como parte da imagem, sem transparência real. O verde chapado eu troco por transparência aqui com precisão.)*

### Mudança de método (15/12, depois das cortinas) ← **vale a partir daqui**
As cortinas da 2.5/2.6 voltaram **redesenhadas**: as duas juntas numa imagem horizontal, de frente, compridas até o chão, com o varão e fora do lugar. Não servem para encaixar sobre a base. A conclusão: quando o ChatGPT "isola" um objeto, ele redesenha o objeto.

**Novo caminho para tudo o que já aparece inteiro na base** (cortinas, janela, abajur, cama, escrivaninha, tapete): o ChatGPT **não pinta o objeto de novo**. Ele só entrega uma **máscara de cores** (a mesma imagem com cada objeto coberto por uma cor chapada). Eu uso essa máscara para recortar o objeto **direto da imagem-base aprovada**, com a pintura original pixel por pixel, e refino a borda pelo contorno do desenho. A qualidade da pintura fica garantida porque é a própria base.

O ChatGPT continua pintando só o que **não existe** na base: o que fica escondido atrás dos objetos. A parede (2.1) já está feita. Falta o céu com a cidade (2.2).

O relógio também já está resolvido: a imagem extra de parede sem janela que veio junto tem o mostrador sem ponteiros no lugar certo. Os ponteiros saem por diferença com a base.

**Pedidos que faltam, nesta ordem:**

**M1 · Máscara de cores 1** ✅ recebida 15/12; cortinas, janela e abajur recortados da base (`camadas/`) · (conversa nova, anexe a base, **sem** o bloco comum)
> Edite a imagem anexa. Mantenha EXATAMENTE o mesmo tamanho, enquadramento e posição de tudo. Não redesenhe nada. Apenas cubra cada objeto abaixo com uma cor chapada, uniforme, sem sombra e sem contorno, ocupando exatamente a silhueta que ele tem na imagem (incluindo o contorno escuro do desenho):
> - cortina da esquerda: verde puro #00FF00
> - cortina da direita: magenta puro #FF00FF
> - janela (moldura, caixilhos, peitoril, vidro com tudo que se vê lá fora e o vaso de planta do peitoril): ciano puro #00FFFF
> - abajur (base, haste e cúpula, sem o halo de luz): azul puro #0000FF
>
> Todo o resto da imagem continua exatamente igual ao original.

**M2 · Máscara de cores 2** ✅ recebida 15/12; cama, cobertor, escrivaninha, tapete e planta recortados · (conversa nova, anexe a base, **sem** o bloco comum)
> Edite a imagem anexa. Mantenha EXATAMENTE o mesmo tamanho, enquadramento e posição de tudo. Não redesenhe nada. Apenas cubra cada objeto abaixo com uma cor chapada, uniforme, sem sombra e sem contorno, ocupando exatamente a silhueta que ele tem na imagem (incluindo o contorno escuro do desenho):
> - cama inteira (cabeceira, travesseiro, colchão, lençol, cobertor e estrutura de madeira), EXCETO a parte do cobertor que cai na frente, no canto inferior esquerdo: vermelho puro #FF0000
> - a parte do cobertor que cai pela lateral da cama no canto inferior esquerdo, com o remendo, mais perto da câmera: laranja puro #FF8000
> - escrivaninha com gavetas, cadeira, moletom pendurado e todos os objetos sobre a mesa (menos o abajur): amarelo puro #FFFF00
> - tapete do primeiro plano: azul puro #0000FF
> - vaso de planta sobre o peitoril da janela, com todas as folhas que pendem dele: ciano puro #00FFFF
>
> Todo o resto da imagem continua exatamente igual ao original.

**2.2 · Céu e cidade**: como está abaixo, com o bloco comum.

**2.13 e 2.14 · Abajur apagado e sem luar**: como estão abaixo, com o bloco comum.

Os pedidos 2.3 a 2.12 abaixo ficam **suspensos** (substituídos pelas máscaras). Ficam no arquivo só como registro.

### Os pedidos

**2.1 · Parede e fundo** (`q_05_parede`, z 6,2) ✅ recebida e recortada (`camadas/q_05_parede_v1.png`)
> Mostre o quarto VAZIO, como se nunca tivesse tido móveis: remova a cama (com travesseiros e cobertor), a escrivaninha com tudo em cima, a cadeira com o moletom, o abajur, o tapete, as duas cortinas e o relógio. Complete com a mesma pintura tudo o que ficava escondido atrás deles: a parede inteira, o rodapé e o piso de madeira inteiro, inclusive embaixo da cama e da escrivaninha, seguindo as linhas das tábuas e a mesma perspectiva. Mantenha a estante da direita, o pôster da estrela, as fotos no varal, os quadrinhos da parede direita e a planta pendurada no alto à esquerda. A moldura da janela e o vidro com tudo o que se vê lá fora (céu, lua, cidade) devem ficar transparentes: deixe só o buraco da janela na parede, com o contorno exato da moldura.

**2.2 · Céu e cidade** (`q_00_ceu` + `q_01_cidade`, z 50 / 30)
> Mostre APENAS o que se vê pela janela, a noite de chuva lá fora: o céu nublado, a lua e a cidade com as janelas acesas. Remova o quarto inteiro e preencha a IMAGEM TODA com essa paisagem, continuando o céu para cima e para os lados e a cidade para a esquerda e para a direita, na mesma altura do horizonte, no mesmo estilo e na mesma escala de quem olha da janela. A lua e os prédios que já aparecem na janela ficam exatamente no mesmo lugar. Sem moldura, sem vidro, sem gotas, sem reflexos.

**2.3 · Só a cidade** (`q_01_cidade`, opcional, para parallax entre céu e prédios)
> Mostre APENAS os prédios da cidade, como no pedido de céu e cidade: estendidos pela largura toda, na mesma altura e no mesmo lugar. O céu, as nuvens e a lua ficam transparentes.

**2.4 · Janela e moldura** (`q_03_janela`, z 6)
> Mantenha APENAS a janela: moldura, caixilhos, peitoril, o vaso de planta sobre o peitoril e o varão das cortinas com as argolas. O vidro deve ficar transparente: sem céu, sem cidade, sem lua, sem gotas e sem reflexos. Todo o resto da imagem também fica transparente. Onde as cortinas cobriam a moldura e o varão, continue o desenho deles por baixo.

**2.5 · Cortina esquerda** (`q_04_cortina_e`, z 5,8) ❌ v1 redesenhada, substituída pela máscara M1
> Mantenha APENAS a cortina da esquerda, inteira, presa no varão (sem o varão), com as mesmas dobras e pregas. Tudo o mais fica transparente. Pinte a cortina só com a luz azul fria da janela e da noite, com bem pouco reflexo quente (o abajur fica do outro lado do quarto). Onde a planta do peitoril cobria a barra da cortina, continue o tecido por baixo.

**2.6 · Cortina direita** (`q_04_cortina_d`, z 5,8)
> Mantenha APENAS a cortina da direita, inteira, presa no varão (sem o varão), com as mesmas dobras, a mesma luz e as mesmas cores. Tudo o mais fica transparente.

**2.7 · Escrivaninha, cadeira e objetos** (`q_06_escrivaninha`, z 4,5)
> Mantenha APENAS a escrivaninha com as gavetas, a cadeira com o moletom remendado pendurado e os objetos sobre a mesa (Bíblia aberta, caderno com a estrela, canecas, lápis, livros, caixas). Remova o abajur e complete o que ele cobria na mesa. Tudo o mais (parede, piso, quadrinhos, planta da direita) fica transparente. Complete as bordas da mesa e da cadeira que saem do quadro ou que estavam escondidas.

**2.8 · Abajur** (`q_06_abajur`, z 4,4)
> Mantenha APENAS o abajur de mesa, aceso, com a base, a haste articulada e a cúpula, exatamente no mesmo lugar e na mesma posição. Mantenha a lâmpada acesa na cúpula, mas sem o halo de luz ao redor e sem a luz que ele joga na parede e na mesa. Tudo o mais fica transparente.

**2.9 · Relógio sem ponteiros** (`q_06_relogio`, z 6,1)
> Mantenha APENAS o relógio de parede, com a moldura e o mostrador, e REMOVA os dois ponteiros, completando o mostrador limpo no lugar deles. Tudo o mais fica transparente.
*(Os ponteiros eu tiro por diferença entre a base e esta camada, e no motor eles giram.)*

**2.10 · Cama inteira (parte de trás)** (`q_07_cama_tras`, z 3,5)
> Mantenha APENAS a cama inteira: cabeceira, travesseiro, colchão, lençol, cobertor com o remendo e a estrutura de madeira. Tudo o mais fica transparente. Complete as partes da cama que saem do quadro à esquerda e embaixo, no mesmo estilo.

**2.11 · Cama, parte da frente** (`q_08_cama_frente`, z 2,8)
> Mantenha APENAS a parte do cobertor mais perto da câmera: o volume do cobertor roxo que cai pela lateral da cama no canto inferior esquerdo, com o remendo, desde a dobra no meio do colchão até onde ele sai do quadro. Todo o resto, inclusive o resto da cama, fica transparente.

**2.12 · Tapete (primeiro plano)** (`q_09_tapete`, z 1,2)
> Mantenha APENAS o tapete redondo azul com a estrela, no primeiro plano embaixo. Tudo o mais fica transparente. Complete as partes do tapete que saem do quadro, no mesmo estilo.

**2.13 · Abajur apagado** (para a máscara de luz do abajur)
> Mostre a mesma imagem inteira, com tudo no lugar, mas com o abajur APAGADO: sem a luz dourada na mesa, na parede, nos objetos, na cadeira e nas cortinas, sem o brilho da cúpula. O quarto fica só com a luz azul da noite que entra pela janela. Não mude mais nada.

**2.14 · Sem luar** (para a máscara de luz da janela)
> Mostre a mesma imagem inteira, com tudo no lugar, mas como se a luz azul que entra pela janela não existisse: o quarto iluminado só pelo abajur, com o resto em penumbra escura. A vista lá fora (céu, lua e cidade) continua igual. Não mude mais nada.

### O que eu faço com o que voltar
- **Alinhamento:** se o ChatGPT deslocar ou redimensionar um pouco, eu realinho cada camada sobre a base por pontos de referência. Um deslocamento pequeno é aceitável e corrigido; desenho mudado (dobras diferentes, objeto trocado de lugar) volta para refazer.
- **Fundo verde:** eu troco por transparência e limpo a borda.
- **Máscaras de luz e sombra:** a luz do abajur é a base menos a 2.13; a luz da janela é a base menos a 2.14; a sombra ambiente sai do que sobra escuro nas duas. Nenhuma delas precisa ser pintada pelo ChatGPT em cinza.
- **Prova de montagem:** junto todas as camadas e comparo com a base. Elas têm que somar à mesma imagem. Depois faço um teste de câmera curto (aproximação lenta com parallax) para você ver se a pintura e a perspectiva se seguram em movimento.

## Passo 3: Elias, pose 1, imagem-base própria (depois do Passo 2)
Sentado na beirada da cama, 3/4 de costas, olhando a janela. Fundo transparente, luz neutra.

## Passo 4: isolamentos da pose 1 (depois do Passo 3 aprovado)
Cabeça com cabelo, braços e mãos.

## Passo 5: render estático 1080×1920 (aqui no estúdio)
Composição das camadas + Elias + chuva no vidro + luz do abajur e da janela, feita no motor.
