/*
  TECLADO VIRTUAL (serve para todas as fases)
  Cria os botões de direção para o celular. Cada toque anda uma casa, usando o
  moverPacMan(). O CSS esconde os botões no computador.
*/
function criarControles() {
  const botoes = [
    { nome: "Cima", simbolo: "▲", direcao: "cima" },
    { nome: "Esquerda", simbolo: "◀", direcao: "esquerda" },
    { nome: "Baixo", simbolo: "▼", direcao: "baixo" },
    { nome: "Direita", simbolo: "▶", direcao: "direita" },
  ];

  const controles = document.createElement("div");
  controles.id = "controles";

  botoes.forEach((botao) => {
    const elemento = document.createElement("button");
    elemento.id = botao.direcao;
    elemento.textContent = botao.simbolo;
    elemento.setAttribute("aria-label", botao.nome);
    elemento.addEventListener("pointerdown", () => {
        //funão malada do vini
      moverPacMan(botao.direcao);
    });
    controles.appendChild(elemento);
  });

  document.body.appendChild(controles);
}

criarControles();
