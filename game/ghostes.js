/*
  MOVIMENTO DOS FANTASMAS (serve para todas as fases, se for ter mais de uma no futuro)

  direcoes: quanto somar na linha e na coluna para andar um quadrado.
  A linha 0 é a mais alta, então diminuir a linha faz o fantasma subir.
  contrarias: o caminho de volta de cada direção, usado para os fantasmas não darem meia-volta.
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
  Anda um quadrado na direção pedida, se o destino não for parede:
  calcula a nova linha e coluna, desliza a peça até lá e guarda a nova posição.
  Ex: moverFantasma("pinky", "cima") 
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
  Devolve a lista de direções para onde o fantasma pode ir:
  1. livres: as quatro direções, tirando as que dão em parede;
  2. opcoes: os caminhos livres, menos o de volta. contrarias diz qual é a
     volta: se ele foi para a "direita", a "esquerda" sai da lista (!== quer
     dizer "diferente de"). Assim ele não fica indo e voltando.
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
  Anda ao acaso: sorteia uma das direções possíveis, anota em ultimaDirecao
  e anda.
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
  Devolve o lugar (linha e coluna) onde se chega dando um passo na direção
  pedida. Só calcula, não move ninguém.
*/
function casaVizinha(lugar, direcao) {
  const linha = lugar.linha + direcoes[direcao].linha;
  const coluna = lugar.coluna + direcoes[direcao].coluna;
  return { linha: linha, coluna: coluna };
}

/*
  Das direções em opcoes, devolve a que deixa mais perto do alvo. Começa
  achando que a primeira é a melhor e troca quando encontra uma com distância
  menor. A função distancia() está no dot.js.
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
  Anda um passo atrás do alvo: vê as direções possíveis, escolhe a melhor,
  anota em ultimaDirecao e anda.
*/
function moverPerseguindo(nomeFantasma, alvo) {
  const ghost = posicoes[nomeFantasma];
  const opcoes = direcoesPossiveis(ghost);
  const direcao = melhorDirecao(ghost, opcoes, alvo);
  ghost.ultimaDirecao = direcao;
  moverFantasma(nomeFantasma, direcao);
}

/*
  Faz os quatro fantasmas andarem sozinhos. Pinky e Inky andam ao acaso.
  O Blinky alterna entre dois modos:
  - ronda (10 segundos): vai para o canto de cima, à direita, e fica rodando lá;
  - perseguição (15 segundos): vem atrás do Pac-Man.
  Começa na ronda. O trocarModo() vira a chave (perseguindo) e marca a próxima
  troca. De vez em quando (0.1 = 1 a cada 10 passos) ele se distrai e anda ao
  acaso, para parecer mais vivo.
  O Clyde é o medroso: se está a mais de 7 quadrados do Pac-Man, vem atrás;
  se chega mais perto que isso, mira o canto de baixo, à esquerda. Não depende
  de tempo, só da distância.
  Saem um por vez: espera diz quanto cada um aguarda, em milissegundos, contando
  do início da fase (inicio). Enquanto não passa o tempo, o return pula ele.
  velocidade: tempo de cada passo em milissegundos (menor = mais rápido).
  O deslize dura o mesmo tempo do passo, para o movimento ficar contínuo.
  Chamar depois de criarPecas().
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
  }, velocidade);
}

/*
  PEÇAS DOS FANTASMAS
  Cada fantasma é uma peça solta por cima do tabuleiro, o que permite deslizar.
  pecas guarda a peça de cada um; criarPecas cria as quatro na posição inicial.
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
