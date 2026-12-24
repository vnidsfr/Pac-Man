/*
  FANTASMAS (serve para todas as fases)

  Aqui ficam o desenho, o movimento, a colisão e as vidas.

  direcoes: quanto somar na linha e na coluna para andar um quadrado.
  A linha 0 é a mais alta, então diminuir a linha faz o fantasma subir.
  contrarias: o caminho de volta de cada direção.
*/
const direcoes = {
  cima: { linha: -1, coluna: 0 },
  baixo: { linha: 1, coluna: 0 },
  esquerda: { linha: 0, coluna: -1 },
  direita: { linha: 0, coluna: 1 },
};

const contrarias = {
  cima: "baixo",
  baixo: "cima",
  esquerda: "direita",
  direita: "esquerda",
};

/*
  PEÇAS DOS FANTASMAS
  Cada fantasma é uma peça solta por cima do tabuleiro, por isso ele desliza.
  pecas guarda a peça de cada um e criarPecas cria as quatro no lugar inicial.
  A classe com o nome do fantasma define a cor no CSS.
*/
const pecas = {};

function criarPecas() {
  const fantasmas = ["blinky", "pinky", "inky", "clyde"];

  fantasmas.forEach((nome) => {
    const peca = document.createElement("div");
    peca.classList.add("peca", nome);
    document.getElementById("board").appendChild(peca);
    pecas[nome] = peca;
    colocarPeca(peca, posicoes[nome].linha, posicoes[nome].coluna);
  });
}

/*
  Leva a peça até a linha e a coluna pedidas.
  No translate vem primeiro o lado (coluna) e depois a descida (linha).
*/
function colocarPeca(peca, linha, coluna) {
  peca.style.transform = `translate(calc(var(--quadrado) * ${coluna}), calc(var(--quadrado) * ${linha}))`;
}

/*
  Anda um quadrado na direção pedida, se lá não for parede: desliza a peça e
  guarda a nova posição. Ex: moverFantasma("pinky", "cima")
*/
function moverFantasma(nomeFantasma, direcao) {
  const board = document.getElementById("board");
  const ghost = posicoes[nomeFantasma];
  const novaColuna = ghost.coluna + direcoes[direcao].coluna;
  const novaLinha = ghost.linha + direcoes[direcao].linha;
  if (grade[novaLinha][novaColuna] !== "X") {
    colocarPeca(pecas[nomeFantasma], novaLinha, novaColuna);
    posicoes[nomeFantasma].coluna = novaColuna;
    posicoes[nomeFantasma].linha = novaLinha;
  }
}

/*
  Diz para onde o fantasma pode ir:
  1. livres: as quatro direções, menos as que dão em parede;
  2. opcoes: os caminhos livres, menos o de volta. Se ele foi para a "direita",
     a "esquerda" sai da lista (!== quer dizer "diferente de").
*/
function direcoesPossiveis(ghost) {
  const nomes = ["cima", "baixo", "esquerda", "direita"];
  const livres = nomes.filter((d) => {
    if (
      grade[ghost.linha + direcoes[d].linha][
        ghost.coluna + direcoes[d].coluna
      ] !== "X"
    ) {
      return true;
    }
  });
  const opcoes = livres.filter((d) => d !== contrarias[ghost.ultimaDirecao]);
  return opcoes;
}

/*
  Diz onde se chega dando um passo naquela direção. Só calcula, não move.
*/
function casaVizinha(lugar, direcao) {
  const linha = lugar.linha + direcoes[direcao].linha;
  const coluna = lugar.coluna + direcoes[direcao].coluna;
  return { linha: linha, coluna: coluna };
}

/*
  Escolhe, entre as opcoes, a direção que deixa mais perto do alvo. Começa
  achando que a primeira é a melhor e troca quando acha uma mais perto.
  A distancia() está no dot.js.
*/
function melhorDirecao(lugar, opcoes, alvo) {
  let melhor = opcoes[0];

  for (let i = 1; i < opcoes.length; i++) {
    const nova = distancia(casaVizinha(lugar, opcoes[i]), alvo);
    const atual = distancia(casaVizinha(lugar, melhor), alvo);
    if (nova < atual) {
      melhor = opcoes[i];
    }
  }

  return melhor;
}

/*
  Anda ao acaso: sorteia uma das direções possíveis e anda.
*/
function moverAleatorio(nomeFantasma) {
  const ghost = posicoes[nomeFantasma];
  const opcoes = direcoesPossiveis(ghost);
  const sorteio = Math.floor(Math.random() * opcoes.length);
  const direcao = opcoes[sorteio];
  ghost.ultimaDirecao = direcao;
  moverFantasma(nomeFantasma, direcao);
}

/*
  Anda atrás do alvo: vê para onde pode ir, escolhe a melhor direção e anda.
*/
function moverPerseguindo(nomeFantasma, alvo) {
  const ghost = posicoes[nomeFantasma];
  const opcoes = direcoesPossiveis(ghost);
  const direcao = melhorDirecao(ghost, opcoes, alvo);
  ghost.ultimaDirecao = direcao;
  moverFantasma(nomeFantasma, direcao);
}

/*
  Faz os fantasmas andarem sozinhos, um passo a cada "velocidade"
  milissegundos (menor = mais rápido). Chamar depois de criarPecas().

  Saída: um por vez. espera diz quanto cada um aguarda desde o começo.

  Blinky (vermelho): alterna entre dois modos, começando pela ronda.
  - ronda (10 segundos): vai para o canto de cima, à direita;
  - perseguição (15 segundos): vai atrás do Pac-Man.
  O trocarModo() faz essa troca, e nessa hora o Blinky pode dar meia-volta.
  Às vezes (0.1 = 1 a cada 10 passos) ele se distrai e anda ao acaso.

  Clyde (laranja): a mais de 7 quadrados do Pac-Man, vai atrás dele. Mais perto
  que isso, vai para o canto de baixo, à esquerda.

  Pinky e Inky: andam ao acaso.
*/
function iniciarFantasmas(velocidade) {
  const fantasmas = ["blinky", "pinky", "inky", "clyde"];
  fantasmas.forEach((nome) => {
    pecas[nome].style.transitionDuration = `${velocidade}ms`;
  });
  let perseguindo = false;
  function trocarModo() {
    let tempo = 10000;
    if (perseguindo) {
      tempo = 15000;
    }
    setTimeout(() => {
      perseguindo = !perseguindo;
      const blinky = posicoes.blinky;
      blinky.ultimaDirecao = contrarias[blinky.ultimaDirecao];
      trocarModo();
    }, tempo);
  }
  trocarModo();
  const espera = { blinky: 0, pinky: 2000, inky: 3000, clyde: 5000 };
  const inicio = Date.now();
  setInterval(() => {
    fantasmas.forEach((nome) => {
      if (Date.now() - inicio < espera[nome]) {
        return;
      }
      if (nome === "blinky") {
        let alvo = { linha: 1, coluna: 17 };
        if (perseguindo) {
          alvo = posicoes.pacman;
        }
        if (Math.random() < 0.1) {
          moverAleatorio(nome);
        } else {
          moverPerseguindo(nome, alvo);
        }
      } else if (nome === "clyde") {
        let alvo = { linha: 18, coluna: 1 };
        if (distancia(posicoes.clyde, posicoes.pacman) > 7) {
          alvo = posicoes.pacman;
        }
        moverPerseguindo(nome, alvo);
      } else {
        moverAleatorio(nome);
      }
    });
    checarColisao();
  }, velocidade);
}

/*
  COLISÃO E VIDAS
  Bateu quando um fantasma está na mesma linha e coluna do Pac-Man. É conferido
  a cada passo dos fantasmas; o movimento do Pac-Man também deve chamar.
*/
function checarColisao() {
  const fantasmas = ["blinky", "pinky", "inky", "clyde"];

  fantasmas.forEach((nome) => {
    const fantasma = posicoes[nome];
    if (
      fantasma.linha === posicoes.pacman.linha &&
      fantasma.coluna === posicoes.pacman.coluna
    ) {
      console.log("bateu no " + nome); //informação interna
      perderVida();
    }
  });
}

/*
  Tira uma vida (até chegar em 0) e leva o Pac-Man e os fantasmas de volta ao
  começo. Com 0 vidas o jogo continua, até existir a página de fim de jogo.
  O 14 e o 9 são o lugar inicial do Pac-Man, o mesmo do posicoes.
*/
let vidas = 3;

function perderVida() {
  if (vidas > 0) {
    vidas = vidas - 1;
    document.getElementById("lives").textContent = vidas;
  }

  if (vidas === 0) {
    // aqui vai entrar a página de fim de jogo, quando existir
  }

  const casas = document.getElementById("board").children;
  const largura = mapa[0].length;
  const pacman = posicoes.pacman;

  casas[pacman.linha * largura + pacman.coluna].classList.remove("pacman");
  pacman.linha = 14;
  pacman.coluna = 9;
  casas[pacman.linha * largura + pacman.coluna].classList.add("pacman");
  const fantasmas = ["blinky", "pinky", "inky", "clyde"];
  fantasmas.forEach((nome) => {
    posicoes[nome].linha = posicoesIniciais[nome].linha;
    posicoes[nome].coluna = posicoesIniciais[nome].coluna;
    colocarPeca(pecas[nome], posicoes[nome].linha, posicoes[nome].coluna);
  });
}
