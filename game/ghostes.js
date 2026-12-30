/* FANTASMAS (serve para todas as fases)

  Aqui ficam o desenho, o movimento, a colisão e as vidas.
*/

/*
  GUIA DE DIFICULDADE (mude um valor por vez e teste)

  FUNÇÃO iniciarFantasmas
  - perseguição do Marte   -> tempo = 15000      menor = mais fácil
  - ronda do Marte         -> tempo = 10000      maior = mais fácil
  - saída da base          -> const espera       maior = mais fácil
  - distração do Marte     -> Math.random()      maior = mais fácil
  - Cometa desiste         -> > 7                maior = mais fácil

  FUNÇÃO alvoEmboscada (Nebula)
  - casas à frente         -> * 4 (os dois)      testar 0 a 6 (0 = só segue)

  FUNÇÃO alvoCerco (Netuno)
  - ponto à frente         -> * 2 (os dois)      menor = cerco mais apertado

  FORA DE FUNÇÃO
  - vidas                  -> let vidas          maior = mais fácil
  - velocidade dos aliens  -> iniciarFantasmas(300), no level1.js
                              maior = mais lentos = mais fácil

  NO dot.js, FUNÇÃO colocarBigdots
  - quantidade de bigdots  -> length < 5         só pesa com o modo amedrontado
*/

/*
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
  const fantasmas = ["marte", "nebula", "netuno", "cometa"];

  fantasmas.forEach((nome) => {
    const peca = document.createElement("div");
    peca.classList.add("peca", nome);
    document.getElementById("board").appendChild(peca);
    pecas[nome] = peca;
    carregarDesenho(nome, peca);
    colocarPeca(peca, posicoes[nome].linha, posicoes[nome].coluna);
  });
}

/*
  Coloca o SVG (do desenhos.js) dentro da peça, para o CSS conseguir mexer nos
  olhos e na boca.
*/
function carregarDesenho(nome, peca) {
  peca.innerHTML = DESENHOS[nome];
  peca.classList.add("com-desenho");
}

/* A boca morde quando o Pac-Man está a 4 quadrados ou menos. */
function atualizarBocas() {
  Object.keys(pecas).forEach((nome) => {
    const perto = distancia(posicoes[nome], posicoes.pacman) <= 4;
    pecas[nome].classList.toggle("perto", perto);
  });
}

let timerMedo = null;

/* Deixa os quatro com medo por 8 segundos. */
function amedrontarAliens() {
  Object.values(pecas).forEach((peca) => peca.classList.add("amedrontado"));
  clearTimeout(timerMedo); // outro bigdot recomeça a contagem
  timerMedo = setTimeout(acalmarAliens, 8000);
}

/* Volta todos ao normal. */
function acalmarAliens() {
  Object.values(pecas).forEach((peca) => peca.classList.remove("amedrontado"));
}

let comidos = 0; // quantos foram comidos com o bigdot atual

/* Alien comido: soma os pontos, volta para a base e some por 3 segundos. */
function comerAlien(nome) {
  comidos = comidos + 1;
  pontos = pontos + 100 * 2 ** comidos; // 200, 400, 800, 1600
  document.getElementById("score").textContent = pontos;

  const peca = pecas[nome];
  peca.classList.remove("amedrontado");
  peca.classList.add("sumido");

  posicoes[nome].linha = posicoesIniciais[nome].linha;
  posicoes[nome].coluna = posicoesIniciais[nome].coluna;
  colocarPeca(peca, posicoes[nome].linha, posicoes[nome].coluna);

  setTimeout(() => peca.classList.remove("sumido"), 3000);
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
  guarda a nova posição. Ex: moverFantasma("nebula", "cima")
*/
function moverFantasma(nomeFantasma, direcao) {
  const board = document.getElementById("board");
  const ghost = posicoes[nomeFantasma];
  const novaColuna = ghost.coluna + direcoes[direcao].coluna;
  const novaLinha = ghost.linha + direcoes[direcao].linha;
  if (grade[novaLinha][novaColuna] !== "X") {
    colocarPeca(pecas[nomeFantasma], novaLinha, novaColuna);
    pecas[nomeFantasma].dataset.olhar = direcao;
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

/* Para fuga dos aliens, aqui ele escolhe a direção que deixa mais longe do Pac-Man */
function moverFugindo(nomeFantasma) {
  const ghost = posicoes[nomeFantasma];
  const opcoes = direcoesPossiveis(ghost);
  let direcao = opcoes[0];

  opcoes.forEach((opcao) => {
    const nova = distancia(casaVizinha(ghost, opcao), posicoes.pacman);
    const atual = distancia(casaVizinha(ghost, direcao), posicoes.pacman);
    if (nova > atual) {
      direcao = opcao;
    }
  });

  ghost.ultimaDirecao = direcao;
  moverFantasma(nomeFantasma, direcao);
}

/* Alvo da Nebula: algumas casas à frente do Pac-Man. O bichão é traiçoeiro */
function alvoEmboscada() {
  const passo = direcoes[pacMan.direction];

  // parado (no começo ou depois de morrer): vai direto nele
  if (!passo) return posicoes.pacman;

  return {
    linha: posicoes.pacman.linha + passo.linha * 4,
    coluna: posicoes.pacman.coluna + passo.coluna * 4,
  };
}

/*
  Alvo do Netuno: cerca o Pac-Man junto com o Marte. Pega um ponto 2 casas à
  frente do Pac-Man e espelha o Marte do outro lado desse ponto.
*/
function alvoCerco() {
  // parado, não há "à frente": usa a própria casa do Pac-Man
  const passo = direcoes[pacMan.direction] || { linha: 0, coluna: 0 };

  const ponto = {
    linha: posicoes.pacman.linha + passo.linha * 2,
    coluna: posicoes.pacman.coluna + passo.coluna * 2,
  };

  return {
    linha: ponto.linha + (ponto.linha - posicoes.marte.linha),
    coluna: ponto.coluna + (ponto.coluna - posicoes.marte.coluna),
  };
}

/*
  Faz os fantasmas andarem sozinhos, um passo a cada "velocidade"
  milissegundos (menor = mais rápido). Chamar depois de criarPecas().

  Saída: um por vez. espera diz quanto cada um aguarda desde o começo.

  Marte (vermelho): alterna entre dois modos, começando pela ronda.
  - ronda (10 segundos): vai para o canto de cima, à direita;
  - perseguição (15 segundos): vai atrás do Pac-Man.
  O trocarModo() faz essa troca, e nessa hora o Marte pode dar meia-volta.
  Às vezes (0.1 = 1 a cada 10 passos) ele se distrai e anda ao acaso.

  Cometa (laranja): a mais de 7 quadrados do Pac-Man, vai atrás dele. Mais perto
  que isso, vai para o canto de baixo, à esquerda.

  Nebula: emboscada, mira 4 casas à frente do Pac-Man.

  Netuno: cerca o Pac-Man pelo lado oposto ao Marte.
*/
function iniciarFantasmas(velocidade) {
  const fantasmas = ["marte", "nebula", "netuno", "cometa"];
  fantasmas.forEach((nome) => {
    pecas[nome].style.transitionDuration = `${velocidade}ms`;
  });

  if (intervaloFantasmasId !== null) {
    clearInterval(intervaloFantasmasId);
    intervaloFantasmasId = null;
  }
  if (timerModo !== null) {
    clearTimeout(timerModo);
    timerModo = null;
  }

  fantasmasBloqueados = false;
  let perseguindo = false;

  function trocarModo() {
    if (fantasmasBloqueados) return;
    let tempo = 10000;
    if (perseguindo) {
      tempo = 15000;
    }

    timerModo = setTimeout(() => {
      if (fantasmasBloqueados) return;
      perseguindo = !perseguindo;
      fantasmas.forEach((nome) => {
        const alien = posicoes[nome];
        alien.ultimaDirecao = contrarias[alien.ultimaDirecao];
      });
      trocarModo();
    }, tempo);
  }
  trocarModo();

  const espera = { marte: 0, nebula: 2000, netuno: 3000, cometa: 5000 };
  const inicio = Date.now();
  const cantos = {
    marte: { linha: 1, coluna: 17 },
    nebula: { linha: 1, coluna: 1 },
    netuno: { linha: 18, coluna: 17 },
    cometa: { linha: 18, coluna: 1 },
  };

  intervaloFantasmasId = setInterval(() => {
    if (fantasmasBloqueados) return;
    fantasmas.forEach((nome) => {
      if (
        Date.now() - inicio < espera[nome] ||
        pecas[nome].classList.contains("sumido")
      ) {
        return;
      }
      // alien com medo, fugir vale mais que ronda ou perseguição
      if (pecas[nome].classList.contains("amedrontado")) {
        moverFugindo(nome);
        return;
      }
      // ronda: cada um vai para o seu canto e dá um respiro ao Pac-Man
      if (!perseguindo) {
        moverPerseguindo(nome, cantos[nome]);
        return;
      }
      if (nome === "marte") {
        if (Math.random() < 0.1) {
          moverAleatorio(nome);
        } else {
          moverPerseguindo(nome, posicoes.pacman);
        }
      } else if (nome === "cometa") {
        let alvo = cantos.cometa;
        if (distancia(posicoes.cometa, posicoes.pacman) > 7) {
          alvo = posicoes.pacman;
        }
        moverPerseguindo(nome, alvo);
      } else if (nome === "nebula") {
        moverPerseguindo(nome, alvoEmboscada());
      } else {
        moverPerseguindo(nome, alvoCerco());
      }
    });
    checarColisao();
    atualizarBocas();
  }, velocidade);
}

/*
  COLISÃO E VIDAS
  Bateu quando um fantasma está na mesma linha e coluna do Pac-Man. É conferido
  a cada passo dos fantasmas; o movimento do Pac-Man também deve chamar.
*/
function checarColisao() {
  if (fantasmasBloqueados) return;
  const fantasmas = ["marte", "nebula", "netuno", "cometa"];

  fantasmas.forEach((nome) => {
    const fantasma = posicoes[nome];
    const peca = pecas[nome];
    if (peca.classList.contains("sumido")) return; // já foi comido

    if (
      fantasma.linha === posicoes.pacman.linha &&
      fantasma.coluna === posicoes.pacman.coluna
    ) {
      if (peca.classList.contains("amedrontado")) {
        comerAlien(nome);
      } else {
        perderVida();
      }
    }
  });
}

/*
  let vidas define a quantidade inicial de vidas 
  Tira uma vida ate chegar a zero e leva o Pac-Man e os fantasmas de volta ao comeco.  
  Com 0 vidas redireciona para a pagina de game over
*/
let vidas = 3;
document.getElementById("lives").textContent = vidas;

function perderVida() {
  if (vidas > 0) {
    vidas = vidas - 1;
    document.getElementById("lives").textContent = vidas;
  }

  if (vidas === 0) {
    // aqui vai entrar a página de fim de jogo
    /*// Lê o texto atual do HUD (#score) e tenta convertê-lo para número (NaN se vazio ou inválido).*/
    const pontosDOM = Number(document.getElementById("score")?.textContent);
    /*Usa o valor do DOM se for um numero infinito; senao recorre a variavel global 'pontos'; por fim, 0*/
    const pontosFinais = Number.isFinite(pontosDOM)
      ? pontosDOM
      : typeof pontos === "number"
        ? pontos
        : 0;

    /*Garante que a funcao definida no level1.js existe antes de a invocar*/
    if (typeof irParaGameOver === "function") {
      /*Grava lastScore/bestScore no localStorage e redireciona para gameOver.html*/
      irParaGameOver(pontosFinais);
      return;
    }
  }
  reiniciarPosicoes();
}
/* Volta o Pac-Man arrependido e os quatro aliens para os lugares iniciais. */
function reiniciarPosicoes() {
  resetarPacManPosicao(); // Pac-Man: posição e desenho

  const fantasmas = ["marte", "nebula", "netuno", "cometa"];
  fantasmas.forEach((nome) => {
    posicoes[nome].linha = posicoesIniciais[nome].linha;
    posicoes[nome].coluna = posicoesIniciais[nome].coluna;
    colocarPeca(pecas[nome], posicoes[nome].linha, posicoes[nome].coluna);
  });
}

/*Bloqueia o movimento e as colisoes dos fantasmas quando o jog termina*/
let fantasmasBloqueados = false;
/*Guarda o ID do setInverval dos fantasmas para cancelar o loop do game Over*/
let intervaloFantasmasId = null;
/* Guarda o ID do setTimeout de troca de modo (ronda/perseguicao)*/
let timerModo = null;

/*Congela os fantasmas e limpa todos os timers ativados para nao mexerem  apos o Game Over*/
function pararFantasmas() {
  fantasmasBloqueados = true;

  if (intervaloFantasmasId !== null) {
    clearInterval(intervaloFantasmasId);
    intervaloFantasmasId = null;
  }

  if (timerModo !== null) {
    clearTimeout(timerModo);
    timerModo = null;
  }

  if (timerMedo !== null) {
    clearTimeout(timerMedo);
    timerMedo = null;
  }
}
