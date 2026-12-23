/*
  FRUTAS (serve para todas as fases)

  Coloca 5 frutas em lugares aleatórios onde há bolinha, com pelo menos 5
  quadrados de distância entre elas. Usa o mapa da fase e o tabuleiro já
  desenhado, então chamar colocarFrutas() depois de criarTabuleiro(mapa).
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
function sortearFruta() {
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
    if (distancia(lugar, escolhidos[i]) < 5) {
      return false;
    }
  }
  return true;
}

/*
  Acha o quadrado do lugar na tela (os quadrados ficam em uma fila só dentro do
  board) e dá a ele a classe fruta, que muda o desenho da bolinha no CSS.
*/
function pintarFruta(lugar) {
  const board = document.getElementById("board");
  const casa = board.children[lugar.linha * mapa[0].length + lugar.coluna];
  casa.classList.add("fruta");
}

/*
  Sorteia lugares até juntar 5 que estejam longe uns dos outros e do Pac-Man,
  pintando cada um que for aceito. Devolve a lista, para conferir no Console.
*/
function colocarFrutas() {
  const escolhidos = [];
  while (escolhidos.length < 5) {
    const lugar = sortearFruta();
    if (estaLonge(lugar, escolhidos)&& distancia(lugar, posicoes.pacman) >= 5) {
      escolhidos.push(lugar);
      pintarFruta(lugar);
    }
  }
  return escolhidos;
}
