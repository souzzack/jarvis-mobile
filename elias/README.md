# Projeto Elias — série animada 2D ("Conversas com Deus", título provisório)

Briefing completo do usuário: ver a conversa de 15/12/2026 (16 seções). Referências do personagem em `characters/elias/referencias/`.

## Estrutura
- `characters/elias/` — referências e visualizador (`ver.html?e=<expressão>&zoom=&cx=&cy=&fundo=papel`)
- `characters/rig/elias2d.js` — o Elias desenhado em SVG, peça por peça (cabeça, mechas, olhos, pálpebras, braços, antebraços, mãos, pernas, auréola, estrela), com pivôs para o rig e 12 expressões
- `characters/expressions/` — biblioteca de expressões renderizada
- `backgrounds/bedroom`, `backgrounds/inner_world`, `backgrounds/bench` — cenários em camadas (parallax)
- `animations/`, `lighting/`, `audio/`, `episodes/`, `renders/`

## Técnica
Desenho vetorial escrito em código (SVG): traço orgânico com deslocamento por ruído, contorno de espessura variável, cel shading por sombra deslocada recortada na peça e textura de papel. Sem modelagem 3D. Render com Playwright/Chromium, quadros a 24 fps, vertical 1080×1920.

## Ordem de execução (do briefing)
1. Elias em 2D fiel ao esboço (v1 em SVG reprovada; arte passa a vir do ChatGPT, ver ESPECIFICACAO-TECNICA.md)
2. Ficha visual completa
3. Três cenários
4. Testes de composição
5. Rig facial e corporal
6. Testes de animação
7. Piloto "Deus, você me escuta?" (só depois da aprovação do personagem e dos cenários)
