/*
  MAPA DA FASE 1: 20 linhas e 19 colunas. Para ler: mapa[linha][coluna], começando em 0.

  X = parede | . = bolinha | P = posição inicial do Pac-Man
  V, R, C, L = onde os fantasmas começam (Blinky, Pinky, Inky e Clyde)
*/
const mapa = [
  "XXXXXXXXXXXXXXXXXXX",
  "X........X........X",
  "X.XX..XX.X.XX..XX.X",
  "X.................X",
  "X.XX.XXXX.XXXX.XX.X",
  "X....X.......X....X",
  "X....X.VR.CL.X....X",
  "X....X.XX.XX.X....X",
  "X.................X",
  "XXXX.X.XXXXX.X.XXXX",
  "XXXX.X.......X.XXXX",
  "XXXX.X.XXXXX.X.XXXX",
  "X........X........X",
  "X.XX.XXX.X.XXX.XX.X",
  "X..X...........X..X",
  "X..X...XXXXX...X..X",
  "X........X........X",
  "X.XXXXXX.X.XXXXXX.X",
  "X.................X",
  "XXXXXXXXXXXXXXXXXXX",
];

/*
  POSIÇÕES DOS PERSONAGENS
  grade: cópia do mapa em listas de letras, usada para saber onde há parede.
  posicoes: linha e coluna atuais de cada personagem. Começam iguais às letras
  do mapa acima; se mudar uma letra de lugar, mudar aqui também.
  posicoesIniciais: cópia do começo, usada para voltar todos quando há batida.
*/
const grade = mapa.map((l) => l.split(""));
const posicoes = {
  pacman: { linha: 14, coluna: 9 },
  blinky: { linha: 6, coluna: 7 },
  pinky: { linha: 6, coluna: 8 },
  inky: { linha: 6, coluna: 10 },
  clyde: { linha: 6, coluna: 11 },
};
const posicoesIniciais = structuredClone(posicoes);

/*
  INÍCIO DA FASE (a ordem importa)
  1. desenha o tabuleiro; 
  2. cria os fantasmas;
  3. coloca os fantasmas para andar (um passo a cada 300 ms). [a velocidade do pacman tem que ser igual]
     O Blinky alterna entre ronda e perseguição, o Clyde persegue de longe e foge
     de perto, e os outros dois andam ao acaso.
  4. coloca os 5 bigdots em cima de bolinhas sorteadas.
*/
criarTabuleiro(mapa);
criarPecas();
iniciarFantasmas(300);
colocarBigdots();

//Integra a classe PacMan com a grade do mapa, o estado em `posicoes.pacman`
// e o ritmo de 300 ms usado em `iniciarFantasmas(300)`. //Assume que 'grade'
// `posicoes`, `PacMan` e `<canvas id="pacmanCanvas">` já existem no escopo global.
const boardEl = document.getElementById("board");
const pacmanCanvas = document.getElementById("pacmanCanvas");
const pacmanCtx = pacmanCanvas ? pacmanCanvas.getContext("2d") : null;

// Códigos numéricos de direção do Pac-Man (`6` direita, `2` baixo, `4` esquerda, `8` cima).
// para evitar conflito com o objeto global 'direcoes' ( que usa nomes por texto);

const DIRECOES_PACMAN = {
  6: { linha: 0, coluna: 1 },
  2: { linha: 1, coluna: 0 },
  4: { linha: 0, coluna: -1 },
  8: { linha: -1, coluna: 0 },
};

/*Mantido em 'let ' porque o tamanho real da celula depende da largura do '#board'.*/

let TILE_SIZE = 32;

/*Instancia inicializada em (0, 0); posicao e tamanho sao alinhados com o DOM logo abaixo*/

const pacMan = new PacMan({
  x: 0,
  y: 0,
  size: TILE_SIZE,
  speed: 2,
});

/*Ajusta o buffer do canvas e 'TITLE_SIZE' ao '#board# para nao ficar em 300,150*/
/*nem desalinhado apos css/layout ou resize*/

function sincronizarTabuleiroECanvas() {
  if (!boardEl) return;
  const rect = boardEl.getBoundingClientRect();
  const largura = rect.width || 19 * 32;
  const altura = rect.height || 20 * 32;
  /*Desenha o estado inical logo no frame 0 sem esperar 300 ms.
   */

  if (pacmanCanvas) {
    pacmanCanvas.width = Math.max(1, Math.round(largura));
    pacmanCanvas.height = Math.max(1, Math.round(altura));
  }
  /*Mapa fixo de 19 colunas: divide a largura util para centralizar o Pac-Man na celula*/
  TILE_SIZE = largura / 19;
  pacMan.size = TILE_SIZE;
  pacMan.x = posicoes.pacman.coluna * TILE_SIZE + TILE_SIZE / 2;
  pacMan.y = posicoes.pacman.linha * TILE_SIZE + TILE_SIZE / 2;
}

sincronizarTabuleiroECanvas(); // <-- CHANGED: initial sync
window.addEventListener("load", sincronizarTabuleiroECanvas); // <-- CHANGED
window.addEventListener("resize", sincronizarTabuleiroECanvas);

// Garante frame 0 visível antes do primeiro tick de 300 ms.
if (pacmanCtx) {
  pacMan.draw(pacmanCtx);
}
/**
 * Attempts to move Pac-Man one grid cell in `direcao`.
 * Validates bounds and `"X"` walls, updates `posicoes.pacman` and `pacMan`,
 * sincronizados e notifica `checarColisao()` se existir
 * @param {number} direcao - Direction code (`6`, `2`, `4`, or `8`).
 * @returns {boolean} `true` if Pac-Man moved, `false` if blocked.
 */
function moverPacMan(direcao) {
  const delta = DIRECOES_PACMAN[direcao];
  if (!delta) return false;

  const novaLinha = posicoes.pacman.linha + delta.linha;
  const novaColuna = posicoes.pacman.coluna + delta.coluna;

  const dentroDaGrade =
    novaLinha >= 0 &&
    novaLinha < grade.length &&
    novaColuna >= 0 &&
    novaColuna < grade[novaLinha].length;

  if (!dentroDaGrade || grade[novaLinha][novaColuna] === "X") {
    return false;
  }

  pacMan.direction = direcao;
  pacMan.setDirection(direcao);

  posicoes.pacman.linha = novaLinha;
  posicoes.pacman.coluna = novaColuna;

  pacMan.x = novaColuna * TILE_SIZE + TILE_SIZE / 2;
  pacMan.y = novaLinha * TILE_SIZE + TILE_SIZE / 2;

  // come a bolinha da casa nova e soma os pontos (função do dot.js)
  comerBolinha(novaLinha, novaColuna);

  /*Colisoes sao verificadas apos atualizar ambos os estados para evitar leitura defasada*/
  if (typeof checarColisao === "function") {
    checarColisao();
  }
  return true;
}

/** Keyboard mapping for WASD controls to numeric direction codes. */
const teclasADSW = {
  d: 6,
  s: 2,
  a: 4,
  w: 8,
};

/*// Só previne o comportamento padrão (scroll) quando a tecla pertence ao controlo do jogo.*/
window.addEventListener("keydown", (event) => {
  const tecla = event.key.toLocaleLowerCase();
  const direcao = teclasADSW[tecla];
  if (direcao === undefined) return;

  event.preventDefault();
  moverPacMan(direcao);
});

// 300 ms animation/render loop aligned with `iniciarFantasmas(300)`.
setInterval(() => {
  pacMan.update();
  if (pacmanCtx) {
    pacmanCtx.clearRect(0, 0, pacmanCanvas.width, pacmanCanvas.height);
    pacMan.draw(pacmanCtx);
  }
}, 300);
