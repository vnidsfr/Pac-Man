/* função que desenha na tela o mapa que receber */
function criarTabuleiro(mapa) {
  const board = document.getElementById("board");

  for (let linha = 0; linha < mapa.length; linha++) {
    for (let coluna = 0; coluna < mapa[linha].length; coluna++) {
      const cell = document.createElement("div");
      const letra = mapa[linha][coluna];
      if (letra === "X") {
        cell.classList.add("wall");
      } else if (letra === ".") {
        cell.classList.add("dot");
      } else if (letra === "P") {
        cell.classList.add("pacman");
      }
      board.appendChild(cell);
    }
  }
}