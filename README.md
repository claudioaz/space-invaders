# space-invaders
Retro arcade Space Invaders inspired game built with HTML, CSS and JavaScript.

## Controles
- **Computador:** `← →` ou `A D` movem, `Espaço` atira, `P` ou `Esc` pausa, `M` liga/desliga o som.
- **Celular:** botões ◀ FIRE ▶ na tela e botão PAUSAR.

## Como rodar
- **Local:** rode `JOGAR.bat` (ou `python servidor.py`) e abra `http://localhost:8000`.
  Os módulos ES não funcionam abrindo o `index.html` direto do disco.
- **Online:** publicado pelo GitHub Pages (Settings → Pages → branch `main`, pasta `/ (root)`).

## Jogar offline no celular (PWA)
1. Abra o endereço do jogo no celular **com internet**, uma vez.
2. Android (Chrome): menu ⋮ → **Instalar app**. iPhone (Safari): Compartilhar → **Adicionar à Tela de Início**.
3. Depois disso o jogo abre sem internet, em tela cheia.

Se criar, renomear ou apagar arquivos do jogo, atualize a lista `FILES` em `sw.js`.
