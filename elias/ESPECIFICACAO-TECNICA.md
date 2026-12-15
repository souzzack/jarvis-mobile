# Elias — Especificação técnica dos recursos artísticos e do pipeline de animação

Versão 1.1 · 15/12/2026 · série "Conversas com Deus" (título provisório) · **aprovada pelo usuário**

**Ajustes operacionais da aprovação (valem sobre o resto do documento):**
1. Dimensões e coordenadas são **alvo de consistência**, não regra rígida: eu me adapto ao que chegar (normalizo escala e posição no pré-processamento).
2. No Lote 1, primeiro só a **imagem-base do quarto chuvoso, sem o Elias**.
3. As camadas do cenário só são pedidas **depois** da aprovação dessa imagem-base.
4. A pose 1 do Elias é uma **imagem-base própria**; os isolamentos vêm só depois dela aprovada.
5. O piloto não começa agora. O teste valida: estilo final do quarto, integração do Elias no cenário e consistência do método base + edições. Se funcionar, segue para o rig facial.

**Divisão de trabalho**
- **Arte (ChatGPT, com o usuário como ponte):** ilustrações do Elias, partes separadas, expressões, bocas, mãos, poses e cenários em camadas.
- **Técnica (Claude, neste repositório):** registro e recorte das camadas, rig facial e corporal, deformação, física, sincronia labial, câmera, luz, efeitos, legendas, trilha e render 1080×1920 a 24 fps.

**Regra de ouro:** a qualidade vem da arte pintada. A técnica nunca redesenha o personagem; ela só move, deforma, ilumina e compõe o que foi pintado.

---

## 1. Tecnologia escolhida

### 1.1 Motor: PixiJS 8 + Chromium headless + ffmpeg (tudo gratuito e local)

| Necessidade | Como o PixiJS resolve |
|---|---|
| Imagens rasterizadas com transparência | `Sprite` com textura PNG RGBA |
| Deformação de malha (estilo Live2D) | `MeshPlane` (grade de vértices editável) e shader próprio |
| Animação esquelética 2D | hierarquia de `Container` com pivô e *skinning* linear de 2 ossos na malha (cotovelo e joelho sem costura) |
| Máscaras (pupila dentro do olho, luz só no personagem) | `mask` por sprite e alpha |
| Luz e cor de cinema | *blend modes* (multiply, screen, add), `ColorMatrixFilter`, shaders de *rim light* |
| Profundidade de campo e parallax | `BlurFilter` por camada conforme a distância do foco, deslocamento por profundidade |
| Chuva no vidro, partículas, poeira, brilho | `DisplacementFilter`, partículas próprias, *bloom* por shader |
| Render determinístico | o relógio é avançado por quadro (`renderFrame(t)`), cada quadro vira PNG e o ffmpeg monta o vídeo |

**Desempenho:** o WebGL roda na CPU (SwiftShader). No teste de fumaça (`characters/rig/motor/teste_pixi.html`: malha deformável, luz aditiva e desfoque), foram cerca de 0,12 s por quadro em 1080×1920, contando a captura. Com cenário e personagem completos, a estimativa é de 0,5 a 2 s por quadro, então uma cena de 20 s (480 quadros) fica pronta em 5 a 15 min.

### 1.2 Ferramentas de apoio (gratuitas e locais)
- **faster-whisper** (pip): tempo de cada palavra das falas, para a sincronia labial. O estúdio já usa (`personagem/ferramentas/transcrever.py`).
- **Regras próprias de grafema para visema em PT-BR** (seção 6). A ortografia do português é regular o bastante para isso. O Rhubarb Lip Sync, gratuito, entra como alternativa.
- **opencv-python-headless** (pip): alinha as variações que o ChatGPT devolver levemente deslocadas e extrai cada parte por diferença.
- **Real-ESRGAN** (CPU, pip) ou **Upscayl** (app gratuito no computador do usuário): amplia os cenários 2×.
- **ffmpeg:** vídeo final, mixagem e legendas. As vozes seguem pelo ElevenLabs, como na série atual.

### 1.3 Alternativas avaliadas e por que ficaram de fora
- **Spine:** a melhor animação esquelética 2D, mas o editor é pago.
- **Live2D Cubism:** excelente para rostos, mas o editor é um app de computador, não roda aqui e a licença comercial tem regras próprias. Pode entrar no futuro se o usuário quiser riggar à mão.
- **DragonBones, OpenToonz, Synfig:** gratuitos, mas são apps de computador que não dá para automatizar neste ambiente.
- **three.js:** funciona (é o que a série do Davi usa), mas o PixiJS é mais direto para 2D.
- **Composição só em Python:** sem aceleração e sem malha deformável boa. Fica só para o pré-processamento.

### 1.4 Limitações que já se sabe que vão acontecer
1. **Tamanho das imagens do ChatGPT:** hoje o maior formato é de cerca de 1024×1536 (retrato), 1536×1024 (paisagem) ou 1024×1024. Por isso cada parte importante vem **em imagem própria, ocupando o quadro todo**, e os cenários são ampliados 2× aqui.
2. **Deriva de consistência:** cada geração muda um pouco o personagem. A saída é o **método de base fixa + edições** (seção 3), em que tudo nasce de uma imagem-base aprovada.
3. **Edições alteram pixels fora da área pedida:** o alinhamento automático e a extração por diferença resolvem, porque eu recorto só a região da peça.
4. **O ChatGPT não informa coordenadas exatas:** os pivôs são definidos por mim no arquivo do rig, a partir das regras de desenho da seção 4. O desenho só precisa deixar a articulação legível e com sobra pintada.

---

## 2. Regras que valem para todos os assets

| Item | Regra |
|---|---|
| Formato | PNG 32 bits (RGBA), sRGB, alpha reto (não pré-multiplicado) |
| Fundo | **transparente**. Se a ferramenta falhar, verde puro `#00FF00` chapado, sem degradê e sem reflexo verde na borda (eu removo aqui) |
| Sombra no chão | **nunca** pintada junto. A sombra de contato é feita no motor |
| Brilho (auréola, estrela, abajur) | a peça vem **sem** halo de brilho. O brilho é aplicado no motor, para poder pulsar |
| Luz no personagem | **neutra**: luz suave de cima à frente, levemente à esquerda, sombras de cel em 2 tons + leve pintura. Nada de luz colorida forte nem contraluz pintado. A luz de cada cena (abajur dourado, lua azul) é aplicada no motor |
| Luz no cenário | **pintada**, com o clima da cena (os cenários têm uma versão por horário) |
| Traço | contorno roxo-escuro `#2a1f2c`, espessura variável (mais grosso na sombra e nas pontas internas), sem preto puro |
| Textura | pintura digital sutil e grão de papel leve, **igual** em todas as peças. Sem texturas repetidas |
| Paleta oficial | `#202337` azul noturno · `#475475` azul acinzentado · `#746783` roxo suave · `#A69BAD` cinza lavanda · `#E9DFCF` bege · `#FFD575` dourado |
| Texto | nenhum texto, número ou assinatura dentro das imagens |
| Margem | 4% de área vazia em volta de cada peça. Nada encostando na borda do arquivo |
| Sobra nas articulações | toda peça que gira continua pintada **por baixo** da peça vizinha (ver 4.7). Sem corte reto no encaixe |
| Nomes | `elias_<vista>_<parte>_<variante>.png`, em minúsculas, sem acento e sem espaço. Ex.: `elias_frente_boca_a.png` |

---

## 3. Método de produção com o ChatGPT: base fixa + edições

É o que garante consistência e encaixe sem que o ChatGPT precise acertar coordenadas.

1. **Imagem-base:** o ChatGPT gera a vista ou pose completa (ex.: cabeça de frente, neutra). O usuário aprova. **Ela vira a régua de tudo.**
2. **Variações por edição da própria base:** cada variação é pedida como *edição da imagem-base*, mudando **só** uma coisa ("mesma imagem, mesmo enquadramento e tamanho; mude apenas a boca para…"). Nunca se gera uma nova do zero.
3. **Isolamentos:** para separar camadas, pede-se a edição "mantenha só o cabelo da frente, resto transparente". Para o que fica escondido, pede-se a peça "completa, como se a peça da frente não existisse" (ex.: rosto sem a franja, parede inteira sem a escrivaninha).
4. **Do lado técnico:** alinho cada variação à base (OpenCV), extraio a região que mudou por diferença e recorte, limpo as bordas e gero a camada final com a posição exata. O usuário não precisa recortar nada.

**Em toda conversa com o ChatGPT, anexe:** (a) a ficha conceitual original; (b) a imagem-base aprovada daquela vista; (c) o bloco de identidade da seção 11.

---

## 4. Elias: partes, tamanhos, pivôs

### 4.1 Escala e vistas
- **Proporção:** cerca de 5,2 cabeças de altura (cabeça grande, corpo longo e magro, ombros caídos, leve curvatura).
- **Imagens de corpo inteiro:** quadro 1024×1536. O personagem tem **1400 px** do topo do cabelo à sola, sem a auréola. Ele fica centrado em x = 512, com a sola em y = 1480.
- **Imagens de cabeça:** quadro 1024×1024. A cabeça com o cabelo tem cerca de **820 px** de altura, centrada, e a base do pescoço fica em y ≈ 960. É essa resolução que garante qualidade nos closes (rosto ocupando a largura do vídeo).
- **Vistas da cabeça, em ordem de prioridade:** frente · 3/4 olhando para a esquerda da tela · perfil esquerdo · costas · 3/4 olhando para a direita. O cabelo é assimétrico, então espelhar só vale em plano geral.
- **Vistas do corpo:** frente · 3/4 esquerda · perfil esquerdo · costas.

### 4.2 Cabeça (por vista)
| Arquivo | Conteúdo | Pivô (definido no rig) | Observação |
|---|---|---|---|
| `cabeca_base` | cabeça completa, neutra, olhos abertos, boca fechada | base do pescoço, centro | é a imagem-base, a régua da vista |
| `cabeca_pele` | rosto e crânio **sem** olhos, sobrancelhas, boca, nariz e cabelo; orelhas incluídas | idem | pele lisa onde ficariam olhos e boca |
| `nariz` | só o nariz e sua sombra | — | fica fixo, com leve deslocamento no giro |
| `pescoco` | pescoço continuando 30% para dentro da cabeça e do moletom | topo do pescoço | sobra nas duas pontas |
| `bochecha_rubor` | só o rubor das bochechas | — | a intensidade varia no motor |
| `olheira_e`, `olheira_d` | só as olheiras | — | intensidade de 0 a 1 |

### 4.3 Olhos (por lado: `_e` esquerdo, `_d` direito; por vista)
| Arquivo | Conteúdo |
|---|---|
| `olho_branco` | branco do olho com a sombra interna da pálpebra. **Também serve de máscara** da íris |
| `olho_iris` | íris e pupila escura, redonda, **sem** brilho. Desenhada inteira, mesmo a parte que fica escondida |
| `olho_brilho` | só o ponto de brilho (fixo em relação à luz) |
| `olho_contorno_inferior` | traço inferior e cílios de baixo |
| `palpebra_normal_100/75/50/25/00` | pálpebra superior com linha dos cílios e pele: aberta (caída, como na ficha), 75%, 50%, 25%, fechada. São 5 quadros |
| `palpebra_triste_100/50/00` | canto externo caído. 3 quadros |
| `palpebra_arregalado_100/50/00` | aberta acima da íris (surpresa, ansiedade). 3 quadros |
| `palpebra_feliz` | olho fechado em arco para cima (alívio, alegria) |
| `palpebra_apertado` | olho fechado com força (choro) |

As pupilas se movem dentro da máscara, e o piscar troca os quadros a 24 fps (aberto → 50 → 00 → 50 → aberto em 5 quadros).

### 4.4 Sobrancelhas (por lado)
`sobr_neutra`, `sobr_triste` (ponta interna alta), `sobr_preocupada` (enrugada e alta), `sobr_surpresa` (arco alto), `sobr_frustrada` (ponta interna baixa) e `sobr_relaxada`. São 6 por lado. O motor também gira e sobe cada uma entre esses desenhos.

### 4.5 Boca: visemas para português brasileiro
Cada boca é pintada **na posição da boca da imagem-base** (edição da base).

**Conjunto principal, neutro (12 bocas):**
| Código | Sons do PT-BR | Forma |
|---|---|---|
| `x` | silêncio, respiração | lábios fechados e relaxados |
| `mbp` | m, b, p | lábios comprimidos, levemente para dentro |
| `fv` | f, v | dentes de cima tocando o lábio de baixo |
| `a` | a, á, à, â | mandíbula bem aberta, língua baixa visível |
| `e` | é, ê, ei, e tônico | abertura média, cantos estendidos, dentes de cima visíveis |
| `i` | i, e átono final (/i/), "ti/di" (tchi/dji) | lábios estendidos, dentes quase juntos |
| `o` | ó, ô, ou | arredondada média, oval em pé |
| `u` | u, o átono final (/u/), w, final de "-ão" | bico pequeno arredondado |
| `dt` | t, d, n, s, z, ç, r fraco | dentes entreabertos, lábios relaxados |
| `l` | l, lh, nh | entreaberta, ponta da língua tocando os dentes de cima |
| `ch` | ch, x, j, g+e/i, s chiado | lábios projetados para frente, dentes visíveis |
| `kg` | c/q/k, g, rr e r forte | abertura pequena a média, sem língua visível |

As vogais nasais (ã, õ, em, im, um) usam a vogal correspondente com 70% de abertura, feito no motor.

**Conjuntos de humor:**
- **Tristeza (7):** `x`, `mbp`, `a`, `e`, `o`, `u`, `dt`, com cantos caídos.
- **Sorriso (6):** `x`, `mbp`, `a`, `e`, `i`, `o`, com cantos para cima.

**Bocas de expressão:** `choro_1`, `choro_2` (tremor), `riso_aberto`, `surpresa_o`, `mordendo_labio`, `suspiro`, `sorriso_discreto`, `bico_pensativo`.

### 4.6 Extras faciais (cabeça de frente e 3/4)
`lagrima_acumulo` (olho úmido), `lagrima_escorre_01..06` (sequência), `lagrima_rastro`, `gota_suor`, `curativo_bochecha` (aparece na ficha nova; uso por episódio) e `sombra_preocupacao` (sombra sob o olho para ansiedade).

### 4.7 Cabelo (por vista), para o movimento secundário
| Arquivo | Pivô | Sobra |
|---|---|---|
| `cabelo_tras` (massa atrás da cabeça) | centro do crânio | — |
| `cabelo_topo` (calota e volume de cima) | centro do crânio | — |
| `cabelo_lateral_e`, `cabelo_lateral_d` | raiz, na têmpora | raiz continua 15% para dentro da calota |
| `franja_1` … `franja_5` (mechas da frente, da esquerda para a direita) | raiz de cada mecha | idem |
| `antena` (a mecha enrolada do topo) | raiz | idem |

Cada mecha vira uma malha que dobra com mola (física simples): balança quando a cabeça vira ou o Elias se mexe, e com o vento no cenário do banco.

### 4.8 Corpo (por vista), na pose em pé de referência
| Arquivo | Pivô | Sobra obrigatória |
|---|---|---|
| `tronco` (moletom sem braços, ombros completos, bolso, remendos, dobras) | quadril, centro | lateral sob os braços completa |
| `capuz_tras` (capuz caído atrás do pescoço) | base do pescoço | — |
| `gola` (abertura do capuz na frente) | base do pescoço | — |
| `cordao_e`, `cordao_d` | ponto onde sai da gola | — |
| `estrela` (sem brilho) | centro | — |
| `braco_sup_e/d` (manga do ombro ao cotovelo) | centro do ombro | ombro redondo que entra 20% sob o tronco; ponta do cotovelo arredondada |
| `antebraco_e/d` (manga do cotovelo ao punho, com punho) | centro do cotovelo | cotovelo arredondado que entra sob a manga de cima |
| `calca_topo` (cintura e quadril) | quadril | — |
| `coxa_e/d` | articulação do quadril | topo arredondado sob o moletom |
| `canela_e/d` (com a barra larga caindo sobre o tênis) | joelho | joelho arredondado |
| `tenis_e/d` | tornozelo | parte de cima entra sob a barra |

**Mãos (biblioteca por lado, vistas de frente e 3/4):** relaxada (meio coberta pela manga, como na ficha), punho leve, aberta, apoiada (na cama ou no joelho), no peito, enxugando lágrima, coçando a nuca, segurando celular, segurando Bíblia (par), mãos em oração (par único), cobrindo o rosto (par) e apontando. O **pivô** é o centro do punho, com a pele continuando 20% para dentro da manga.

### 4.9 Auréola
`aureola_aro` (anel dourado chapado, sem brilho, visto levemente de cima), `aureola_balao` (a pontinha de balão de fala, separada) e `aureola_aro_frente`/`aureola_aro_tras` (o anel dividido, para passar à frente e atrás da antena). O motor faz o brilho, a pulsação e a intensidade, que **nunca apaga** quando o Elias sofre.

### 4.10 Poses-chave (arte própria, com o rig por cima)
Poses que o rig não alcança bem a partir da pose em pé recebem **imagem-base própria** (corpo inteiro, 1024×1536). Nelas eu separo só o que se mexe: a cabeça (que usa o rig da vista correspondente), os braços e as mãos.

| Prioridade | Pose | Uso |
|---|---|---|
| 1 | **Sentado na beirada da cama, 3/4 de costas, olhando a janela** | teste de cenário e piloto |
| 2 | Sentado na beirada da cama, 3/4 de frente | piloto (closes) |
| 3 | Abraçando os joelhos | ansiedade |
| 4 | Ajoelhado orando | oração |
| 5 | Sentado no banco (perfil e 3/4 de costas) | cenário do banco |
| 6 | Em pé de costas olhando pela janela | aberturas |
| 7 | Deitado na cama olhando o teto | insônia |
| 8 | Ciclo de caminhada de perfil (8 quadros) | transições |

### 4.11 Quadro a quadro (momentos-chave)
Para emoções fortes (choro que se desfaz, riso genuíno, susto) o ChatGPT pinta **4 a 8 desenhos** sobre a mesma imagem-base. Eu reproduzo a 12 desenhos por segundo, um a cada 2 quadros do vídeo de 24 fps, misturado ao rig (cabeça e cabelo continuam com movimento secundário).

---

## 5. Sistema de rig (reutilizável em todos os episódios)

### 5.1 Hierarquia (vista de frente)
```
raiz
└─ quadril
   ├─ coxa_d ─ canela_d ─ tenis_d
   ├─ coxa_e ─ canela_e ─ tenis_e
   └─ tronco (respiração: malha)
      ├─ braco_sup_d ─ antebraco_d ─ mao_d   (skinning 2 ossos no cotovelo)
      ├─ braco_sup_e ─ antebraco_e ─ mao_e
      ├─ capuz_tras, gola, cordao_d, cordao_e (mola), estrela
      └─ pescoco
         └─ cabeca (malha de giro)
            ├─ cabelo_tras, cabelo_lateral_*, cabelo_topo, franja_1..5, antena (molas)
            ├─ pele, olheiras, rubor, nariz
            ├─ olhos (branco ▸ íris mascarada ▸ brilho ▸ pálpebra ▸ contorno), sobrancelhas
            ├─ boca (troca de visema)
            └─ aureola (flutua com atraso suave)
```

### 5.2 Parâmetros (todos de −1 a 1 ou de 0 a 1, interpolados por curvas)
`angulo_x` (virar a cabeça dentro da vista: a malha desloca as feições, ±15°) · `angulo_y` (olhar para cima e para baixo) · `angulo_z` (inclinar) · `olho_abre_e/d` · `olho_humor` (normal, triste, arregalado, feliz) · `pupila_x/y` · `sobr_e/d` (forma e altura) · `boca_visema` · `boca_humor` (triste, neutro, sorriso) · `boca_abre` (amplitude da voz) · `rubor` · `olheira` · `lagrima` · `respira` · `tronco_x/z` · `ombros` (encolher) · `cabelo_vento` · `aureola_brilho` · `estrela_brilho`.

### 5.3 Deformadores
- **Malha de giro da cabeça:** grade 8×8 na pele e no cabelo. O `angulo_x` desloca a grade em perspectiva e empurra olhos, nariz e boca na direção do giro, com profundidades diferentes: nariz mais, olhos médio, orelhas menos. É o "falso 3D" do Live2D.
- **Respiração:** malha do tronco com sobe e desce de 0,6% e alargamento leve no peito, em ciclo de cerca de 4 s, com ombros e cabeça acompanhando com atraso.
- **Skinning de 2 ossos:** manga de cima e antebraço dobram sem costura até cerca de 35°. Acima disso entra a troca de peça ou uma pose-chave.
- **Molas:** franja, mechas, antena e cordões são molas amortecidas que reagem ao movimento da cabeça e do tronco.

### 5.4 Expressões combináveis
Uma expressão é só um conjunto de valores de parâmetros, então dá para somar e misturar (ex.: 60% tristeza + 40% alívio). Biblioteca inicial: neutralidade, cansaço, tristeza, ansiedade, insegurança, choro (não exagerado), reflexão, surpresa, oração, alívio, sorriso discreto e alegria genuína. O piscar e o micro-olhar são automáticos e aleatórios, com semente fixa para o render ser sempre igual.

### 5.5 Arquivos do rig
- `characters/rig/elias_<vista>.rig.json`: peças, pais, pivôs, ordem de profundidade, malhas, molas e ligação parâmetro → peça.
- `characters/expressions/*.json`: as expressões como conjuntos de parâmetros.
- `characters/rig/poses/*.json`: clipes de pose com quadros-chave, antecipação e acomodação (*ease*).
- `characters/rig/motor/`: o código do motor (PixiJS), igual para todos os episódios.

---

## 6. Sincronia labial em PT-BR
1. Voz gravada (ElevenLabs) → **faster-whisper** com tempo por palavra.
2. Cada palavra → sequência de visemas por regras do português (dígrafos ch, lh, nh, rr, ss, qu, gu; vogal átona final; nasais; "ti/di" palatalizados), com o tempo distribuído pela duração da palavra (vogais pesam o dobro das consoantes).
3. Ajustes: as bilabiais (m, b, p) sempre fecham por pelo menos 2 quadros, visemas mais curtos que 2 quadros são removidos e a boca abre um quadro antes do som.
4. A amplitude do áudio controla `boca_abre`, e a emoção da fala escolhe `boca_humor`.
5. Gera o arquivo `labial.json` por fala, que pode ser corrigido à mão.

---

## 7. Cenários em camadas (parallax e câmera)

### 7.1 Tamanho e registro
- **Imagem-base de cada cenário:** 1024×1536 (retrato), depois ampliada 2× aqui para **2048×3072**. O vídeo de 1080×1920 mostra cerca de 53% da largura, o que dá folga para panorâmica, aproximação até 1,6× e parallax.
- Todas as camadas de um cenário vêm **no mesmo quadro da imagem-base**, como edições da base: "mantenha só X, resto transparente". O que fica escondido atrás é **completado** ("pinte a parede inteira como se a escrivaninha não existisse").
- Cada camada recebe no motor uma **profundidade** (z). Com isso vêm o deslocamento de parallax, a escala na aproximação e o desfoque de profundidade de campo.

### 7.2 Quarto do Elias (versão do teste: noite com chuva)
| Camada | Conteúdo | z (profundidade) |
|---|---|---|
| `q_00_ceu` | céu noturno com nuvens de chuva, lua velada | 50 |
| `q_01_cidade_longe` | silhueta da cidade com janelas acesas (transparente acima) | 30 |
| `q_02_predios_perto` | prédio vizinho ou árvore escura além da janela | 15 |
| `q_03_janela` | moldura, peitoril e caixilhos, com o **vidro transparente** | 6 |
| `q_04_cortina_e`, `q_04_cortina_d` | cortinas separadas (malha com ondulação suave) | 5,8 |
| `q_05_parede` | parede do fundo com fotos, lembranças e estante com livros, **com o buraco da janela** | 6,2 |
| `q_06_escrivaninha` | mesa de madeira, Bíblia aberta, caderno com desenhos, caneca e planta pequena | 4,5 |
| `q_06_abajur` | abajur separado (para o brilho) | 4,4 |
| `q_06_relogio` + `relogio_ponteiros` | relógio de parede com ponteiros separados | 6,1 |
| `q_07_cama_tras` | cabeceira, travesseiros e colchão | 3,5 |
| `q_08_cama_frente` | borda do colchão e dobra do cobertor que passa **na frente** das pernas do Elias | 2,8 |
| `q_09_primeiro_plano` | objeto perto da câmera (canto da cabeceira, planta, mochila), que vai desfocado | 1,2 |
| `q_luz_abajur` | mancha de luz dourada pintada em escala de cinza (aplicada por adição) | — |
| `q_luz_janela` | feixe azul da lua pela janela (escala de cinza) | — |
| `q_sombra` | sombras de ambiente (multiplicação) | — |

**Feito por mim, sem asset:** gotas e escorridos no vidro com refração, reflexo da chuva nas paredes, brilho do abajur, poeira no feixe de luz, tremulação da cortina e névoa.

**Horários:** cada um é uma variação da base com a mesma composição: amanhecer, dia nublado, entardecer, noite, noite com chuva. Primeiro só **noite com chuva**, que é a do teste e do piloto.

### 7.3 Mundo interior
`mi_00_ceu` (degradê profundo azul-roxo com estrelas) · `mi_01_horizonte` (linha infinita) · `mi_02_agua` (superfície rasa espelhada, quase sem desenho, porque o reflexo e as ondulações são feitos no motor) · `mi_03_arvore` (árvore solitária) · `mi_04_portas` (2 ou 3 portas simbólicas, cada uma separada) · `mi_05_nuvens_01..06` (nuvens soltas, que flutuam e reagem à ansiedade) · `mi_06_lembrancas_01..08` (fragmentos de lembranças: foto, carta, desenho de criança) · `mi_07_luz_dourada` (camada de acolhimento). Partículas e distorções são feitas no motor.

### 7.4 O banco
`b_00_ceu_estrelado` · `b_01_cidade_longe` · `b_02_arvores_fundo` · `b_03_caminho_pedras` · `b_04_banco` · `b_05_poste` (com a luz separada: `b_05_poste_luz`) · `b_06_arvore_perto` com `b_06_folhas_01..04` (copas separadas para o vento) · `b_07_vegetacao_frente` · `b_luz_banco` (círculo de luz dourada) · `b_sombra`. Poeira, vento e folhas caindo são feitos no motor.

---

## 8. Luz de cena (no motor)
- **Gradação por cena:** azul noturno nas sombras e dourado suave nas luzes.
- **Luz do abajur no Elias:** máscara do lado voltado para o abajur, aplicada por adição em dourado com queda suave.
- **Luz da janela:** contorno azul na silhueta (*rim light* gerado do alpha da peça, deslocado na direção da janela).
- **Sombra de contato** na cama, no chão e no banco.
- **Presença de Deus:** luz dourada que entra devagar, em intensidade e temperatura, por curvas. Ela nunca vai a zero em cena de sofrimento.

---

## 9. Estrutura modular do projeto
```
elias/
  ESPECIFICACAO-TECNICA.md
  characters/
    elias/<vista>/                PNGs finais recortados (gerados pelo pré-processamento)
    elias/_entrada/               o que chega do ChatGPT, sem tocar (nunca sobrescrever)
    elias/referencias/            fichas conceituais
    expressions/                  expressões (.json) + prévias (.png)
    rig/                          *.rig.json, poses/, motor/ (PixiJS)
  backgrounds/
    bedroom/<horario>/            camadas + cena.json (profundidades, luzes)
    inner_world/, bench/
  lighting/                       presets de gradação e luz (.json)
  audio/                          trilhas (sintetizadas por episódio), ambiências (chuva, vento, relógio)
  animations/                     clipes reutilizáveis (piscar, respirar, levantar, sentar…)
  episodes/epNN/                  roteiro, vozes, labial.json, cenas (.json), legendas
  renders/                        quadros e vídeos (vídeos não vão para o git)
```
- **Cena (`episodes/epNN/cena_NN.json`):** cenário + horário, câmera (quadros-chave de posição, zoom e foco), personagem (pose, expressões e fala por tempo), luzes, efeitos (chuva, partículas) e áudio.
- **Render:** `node elias/characters/rig/motor/render.js epNN [cena]` gera os quadros, e o ffmpeg monta o vídeo de 24 fps com legenda queimada e área segura (250 px em cima e embaixo).
- Versões anteriores ficam preservadas: o que chega vai para `_entrada/` com data, e nada é sobrescrito.

---

## 10. Ordem dos pedidos ao ChatGPT

**Lote 1: teste de cenário (render estático 1080×1920)**
1. Quarto, noite com chuva: imagem-base 1024×1536 com a composição do teste (cama à esquerda, janela grande ao fundo, escrivaninha com Bíblia e abajur à direita, cidade sob chuva). **Sem o Elias.** → aprovação
2. As camadas `q_00` a `q_09` + luzes, como edições da base.
3. Elias, pose 1 (sentado na beirada da cama, 3/4 de costas, olhando a janela), 1024×1536, fundo transparente, luz neutra, na mesma escala de um quarto visto desse ângulo. → aprovação
4. Isolamentos da pose 1: cabeça (com cabelo), braços e mãos.

**Lote 2: rig facial (vista de frente)**
5. `cabeca_base` de frente → aprovação.
6. Pele limpa, olhos (todas as pálpebras), sobrancelhas, 12 bocas + humores, extras e cabelo separado.

**Lote 3: rig corporal (frente em pé) e vista 3/4**

**Lote 4: poses-chave 2 a 4, mundo interior e banco**

---

## 11. Blocos de texto para usar com o ChatGPT

**Bloco de identidade (colar em todo pedido do Elias):**
> Elias: jovem magro e alongado, postura levemente curvada, cabeça grande, cabelo castanho-escuro quase preto, volumoso, bagunçado e assimétrico, com franja caindo sobre os olhos e uma mecha enrolada no topo. Olhos grandes, pálpebras naturalmente caídas, pupilas escuras, olheiras arroxeadas. Pele clara. Moletom azul-acinzentado (#475475) largo, com capuz, cordões bege e mangas que cobrem metade das mãos, remendos costurados à mão em roxo suave e lavanda, uma nuvem bege na manga e uma estrela dourada de 4 pontas no peito (lado esquerdo dele). Calça larga escura com barra caindo sobre tênis gastos escuros com bico e sola bege. Auréola dourada flutuante em forma de anel com uma pontinha de balão de fala. Estilo: ilustração 2D desenhada à mão, contorno roxo-escuro de espessura variável, cel shading em 2 tons com pintura digital suave, textura sutil de papel, paleta #202337 #475475 #746783 #A69BAD #E9DFCF #FFD575. Igual à ficha conceitual anexa.

**Bloco técnico do personagem:**
> PNG com fundo transparente (se não for possível, fundo verde puro #00FF00 chapado). Luz neutra e suave de cima à frente, sem luz colorida, sem contraluz, sem sombra no chão, sem brilho em volta da auréola e da estrela, sem texto. Personagem inteiro dentro do quadro com margem.

**Modelo de pedido de variação:**
> Edite a imagem anexa (imagem-base aprovada). Mantenha EXATAMENTE o mesmo enquadramento, tamanho, posição, traço e cores. Mude APENAS [a boca para a forma "o": arredondada média, oval em pé]. Todo o resto idêntico.

**Modelo de pedido de isolamento:**
> Edite a imagem anexa. Mantenha APENAS [o cabelo da frente (franja)] exatamente como está, na mesma posição, e deixe todo o resto transparente. Onde a mecha encosta na cabeça, continue o desenho do cabelo por mais um pouco para dentro.

**Modelo de pedido de cenário:**
> Ilustração 2D desenhada à mão no mesmo estilo da ficha anexa (traço roxo-escuro variável, cel shading, pintura digital, textura de papel). Quarto pequeno e íntimo de um jovem, noite de chuva, vertical 2:3, perspectiva desenhada à mão com profundidade. Cama de solteiro com cobertor desarrumado à esquerda, janela grande ao fundo com cortinas e a cidade distante sob a chuva, escrivaninha de madeira à direita com uma Bíblia aberta, caderno com desenhos, abajur de luz quente, caneca e planta pequena. Estante com livros, fotos e lembranças na parede, relógio. Luz principal da lua pela janela (azul noturno) e do abajur (dourado suave). Sem pessoas, sem texto.

---

## 12. O que fica fora desta especificação
O episódio piloto e o código do motor. O motor começa **depois** da aprovação desta especificação e da chegada do Lote 1.
