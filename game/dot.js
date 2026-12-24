/*
  DOTS: bolinhas e bigdots (serve para todas as fases)

  Bigdot é a bolinha grande, que vai valer 100 pontos (a pontuação ainda não
  foi feita).

  Coloca 5 bigdots em lugares aleatórios onde há bolinha, com pelo menos 5
  quadrados de distância entre eles e do Pac-Man. Usa o mapa, as posições da
  fase e o tabuleiro já desenhado, então chamar colocarBigdots() depois de
  criarTabuleiro(mapa).
*/

/*
  Percorre o mapa inteiro e devolve a lista dos lugares com bolinha (".").
  Cada lugar é um objeto com linha e coluna.
*/
function listarBolinhas() {
  const lugares = [];

  for (let linha = 0; linha < mapa.length; linha++) {
    for (let coluna = 0; coluna < mapa[linha].length; coluna++) {
      if (mapa[linha][coluna] === ".") {
        lugares.push({ linha: linha, coluna: coluna });
      }
    }
  }

  return lugares;
}

/*
  Sorteia um dos lugares com bolinha. Só escolhe, não pinta nada na tela.
*/
function sortearBigdot() {
  const lugares = listarBolinhas();
  const sorteio = Math.floor(Math.random() * lugares.length);
  const lugar = lugares[sorteio];
  return lugar;
}

/*
  Distância entre dois lugares: quantos quadrados andar nas linhas mais quantos
  andar nas colunas, sem diagonal. Math.abs tira o sinal de menos, para a ordem
  dos lugares não importar.
*/
function distancia(a, b) {
  const linhas = Math.abs(a.linha - b.linha);
  const colunas = Math.abs(a.coluna - b.coluna);
  return linhas + colunas;
}

/*
  Responde se o lugar está a 5 quadrados ou mais de todos os já escolhidos.
  Basta um estar perto demais para a resposta ser false.
*/
function estaLonge(lugar, escolhidos) {
  for (let i = 0; i < escolhidos.length; i++) {
    if (distancia(lugar, escolhidos[i]) < 10) {
      return false;
    }
  }
  return true;
}

/*
  Acha o quadrado do lugar na tela (os quadrados ficam em uma fila só dentro do
  board) e dá a ele a classe bigdot, que muda o desenho da bolinha no CSS.
*/
function pintarBigdot(lugar) {
  const board = document.getElementById("board");
  const casa = board.children[lugar.linha * mapa[0].length + lugar.coluna];
  casa.classList.add("bigdot");
}

/*
  Sorteia lugares até juntar 5 que estejam longe uns dos outros e do Pac-Man,
  pintando cada um que for aceito. Devolve a lista, para conferir no Console.
*/
function colocarBigdots() {
  const escolhidos = [];
  while (escolhidos.length < 5) {
    const lugar = sortearBigdot();
    if (estaLonge(lugar, escolhidos)&& distancia(lugar, posicoes.pacman) >= 5) {
      escolhidos.push(lugar);
      pintarBigdot(lugar);
    }
  }
  return escolhidos;
}
let pontos = 0;

function comerBolinha(linha, coluna) {
  const board = document.getElementById("board");
  const casa = board.children[linha * mapa[0].length + coluna];

  if (casa.classList.contains("bigdot")) {
    pontos = pontos + 100;
  } else if (casa.classList.contains("dot")) {
    pontos = pontos + 10;
  }

  casa.classList.remove("dot", "bigdot");
  document.getElementById("score").textContent = pontos;
}
