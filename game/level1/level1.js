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
  "X..X.....P.....X..X",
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
