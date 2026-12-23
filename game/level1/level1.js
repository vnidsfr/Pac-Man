// Legenda: X = parede | . = bolinha | P = posição inicial do Pac-Man
// Linhas e colunas começam em 0: mapa[linha][coluna]
// Strings não podem ser alteradas letra por letra.
// Para mover: guarde a posição em variáveis
// ou converta com mapa.map(l => l.split("")).
//ex: 
//cópia do mapa em listas, para poder trocar as letras
//const grade = mapa.map(l => l.split(""));

//mapa de array com 20 linhas e 19 colunas

const mapa = [
  "XXXXXXXXXXXXXXXXXXX",
  "X........X........X",
  "X.XX..XX.X.XX..XX.X",
  "X.................X",
  "X.XX.XXXX.XXXX.XX.X",
  "X....X.......X....X",
  "X....X.......X....X",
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

criarTabuleiro(mapa);