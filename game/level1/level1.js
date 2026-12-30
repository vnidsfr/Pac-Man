/*
  MAPA DA FASE 1: 20 linhas e 19 colunas. Para ler: mapa[linha][coluna], começando em 0.

  X = parede | . = bolinha | P = posição inicial do Pac-Man
  V, R, C, L = onde os fantasmas começam (Marte, Nebula, Netuno e Cometa)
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
  marte: { linha: 6, coluna: 7 },
  nebula: { linha: 6, coluna: 8 },
  netuno: { linha: 6, coluna: 10 },
  cometa: { linha: 6, coluna: 11 },
};
const posicoesIniciais = structuredClone(posicoes);

/*
  INÍCIO DA FASE (a ordem importa)
  1. desenha o tabuleiro; 
  2. cria os fantasmas;
  3. coloca os fantasmas para andar (um passo a cada 300 ms). [a velocidade do pacman tem que ser igual]
     O Marte alterna entre ronda e perseguição, o Cometa persegue de longe e foge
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

// Direção do Pac-Man
const DIRECOES_PACMAN = {
  direita: { linha: 0, coluna: 1 },
  baixo: { linha: 1, coluna: 0 },
  esquerda: { linha: 0, coluna: -1 },
  cima: { linha: -1, coluna: 0 },
};

/*Mantido em 'let ' porque o tamanho real da celula depende da largura do '#board'.*/

let TILE_SIZE = 32;
/*Bloqueia o movimento do colisor durante a sequencia de morte/reset.*/
let pacmanBloqueado = false;

/*Instancia inicializada em (0, 0); posicao e tamanho sao alinhados com o DOM logo abaixo*/

const pacMan = new PacMan({
  x: 0,
  y: 0,
  size: TILE_SIZE,
  speed: 2,
});

/*Converte uma celula do mapa para o centro em pixels do canvas. */
function centroDaCelula(linha, coluna) {
  return {
    x: coluna * TILE_SIZE + TILE_SIZE / 2,
    y: linha * TILE_SIZE + TILE_SIZE / 2,
  };
}

/*Redesenha o canvas imediatamente sem esperar o proximo frame */
function redesenharPacMan() {
  if (!pacmanCtx || !pacmanCanvas) return;
  pacmanCtx.clearRect(0, 0, pacmanCanvas.width, pacmanCanvas.height);
  pacMan.draw(pacmanCtx);
}
/*Expoe o bloqueio do colisor para a rotina de morte/colisao do grupo.*/
function bloquearMovimentoPacMan(bloquado = true) {
  pacmanBloqueado = Boolean(bloquado);
}

/*Repoe 'posicoes.pacman' e o sprite sem deslize residual apor a morte, eee faleceu lol*/
function resetarPacManPosicao({ desbloquear = true } = {}) {
  posicoes.pacman.linha = posicoesIniciais.pacman.linha;
  posicoes.pacman.coluna = posicoesIniciais.pacman.coluna;

  const centro = centroDaCelula(posicoes.pacman.linha, posicoes.pacman.coluna);
  pacMan.reset(centro.x, centro.y);
  pacmanBloqueado = !desbloquear;
  redesenharPacMan();
}

/*Ajusta o buffer do canvas e 'TITLE_SIZE' ao '#board# para não desalinhar após CSS/layout ou resize.*/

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
  const centro = centroDaCelula(posicoes.pacman.linha, posicoes.pacman.coluna);
  pacMan.x = centro.x;
  pacMan.y = centro.y;
  pacMan.setTarget(centro.x, centro.y);
}

/*mantém o alvo alinhado no início e no resize*/
sincronizarTabuleiroECanvas(); /* initial sync*/
window.addEventListener("load", sincronizarTabuleiroECanvas);
window.addEventListener("resize", sincronizarTabuleiroECanvas);

// Garante o frame 0 visicel antes do primeiro tick.*/
redesenharPacMan();

/**
 * Attempts to move Pac-Man one grid cell in `direcao`.
 * Validates bounds and `"X"` walls, updates `posicoes.pacman` and `pacMan`,
 * sincronizados e notifica `checarColisao()` se existir
 *  - Direction code (`6`, `2`, `4`, or `8`).
 *  `true` if Pac-Man moved, `false` if blocked.
 */
function moverPacMan(direcao) {
  if (pacmanBloqueado)
    return false; /*Ignora input logico enquanto esta em morte, falecido coitado*/

  /*Restaura o calculo de 'delta' antes de ler 'delta.linha' e 'delta.coluna'.*/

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

  posicoes.pacman.linha = novaLinha;
  posicoes.pacman.coluna = novaColuna;

  /*Colisoes sao verificadas apos atualizar ambos os estados para evitar leitura defasada*/
  if (typeof checarColisao === "function") {
    checarColisao();
  }
  /*Se a colisao bloqueou ou resetou o pac-man, nao agenda deslize para a celula antiga*/
  if (pacmanBloqueado) return false;
  //enquanto ele se move, come a bolinha da celula que ele entrou
  const comeu = comerBolinha(posicoes.pacman.linha, posicoes.pacman.coluna);

  if (comeu) {
    tocarSomBolinha(comeu === "bigdot" ? 392.0 : null);
  }
  /*Define o destino em pixels para deslizar em vez de teletransportar, so apos validar a colisao*/
  const centro = centroDaCelula(posicoes.pacman.linha, posicoes.pacman.coluna);
  pacMan.setDirection(direcao);
  pacMan.setTarget(centro.x, centro.y);
  return true;
}

/** Keyboard mapping for WASD and arrows controls to numeric direction codes. */
const teclasADSW = {
  d: "direita",
  s: "baixo",
  a: "esquerda",
  w: "cima",
  arrowright: "direita",
  arrowdown: "baixo",
  arrowleft: "esquerda",
  arrowup: "cima",
};

/*// Só previne o comportamento padrão (scroll) quando a tecla pertence ao controlo do jogo.*/
window.addEventListener("keydown", (event) => {
  if (pacmanBloqueado)
    return; /*Bloqueia teclas de movimento durante o falecimento*/

  const tecla = event.key.toLocaleLowerCase();
  const direcao = teclasADSW[tecla];
  if (direcao === undefined) return;

  event.preventDefault();
  moverPacMan(direcao);
});

/*Mantem apenas o ritmo de 300 ms para a boca (passando 0 para nao mexer no deslize).*/
setInterval(() => {
  if (!pacmanBloqueado) {
    /*Pausa o pulso da boca enquanto a colisor esta bloqueado*/
    pacMan.update(0);
  }
}, 800);

/*Ciclo continuo por frame para interpolar e desenhar o deslize suave aprovado pelo colisor.*/

function animarPacMan() {
  if (!pacmanBloqueado) {
    /*Congela a interpolacao durante o falecimento/reset*/
    pacMan.update(
      0.35,
    ); /*Avanca o deslize visual do Pac-Man em 35% da distancia ate a celula alvo*/
  }
  redesenharPacMan(); /*Limpa o canvas e desenha o Pac-Man na posical atual, mesmo durante a morte/reset*/
  requestAnimationFrame(
    animarPacMan,
  ); /*Agenda a proxima execucao desta funcao no proximo frame do navegador*/
}
requestAnimationFrame(
  animarPacMan,
); /*Inicia o loop continuo de animacao logo que o script carrega*/

/*Frequencias em Hz de uma escala pentatonica usadas para gerar beats aleatorios*/
/*quando o pac-man come uma bolinha sem depender de pastas de audio externos*/
const NOTAS_BOLINHA = [523.25, 587.33, 659.25, 783.99, 880.0];

/*Instancia reutilizavel do contexto de audio (cria apenas no primeiro uso).*/
let audioCtx = null;

/*Reproduz um som curto via Web Audio API  ao consumir uma bolinha 
/*Frequencia em Hz para forcar uma nota especifica. Se omitida, escolhe um indice 
aleatorio de 'NOTAS_BOLINHA'.*/

function tocarSomBolinha(freqOverride = null) {
  /*Obtem o constructor comparivel com o navegador e sai sem erro se nao existir*/
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  /*Inicializa o AudioContext e o retoma se estiver suspenso*/
  if (!audioCtx) audioCtx = new AudioCtx();
  if (audioCtx.state === "suspended") audioCtx.resume();

  /*Sorteia um indice numerico para mapear uma nota da tabela e aplica o override se existir*/
  const indice = Math.floor(Math.random() * NOTAS_BOLINHA.length);
  const freq = freqOverride ?? NOTAS_BOLINHA[indice];

  const agora = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  /*Onda triangular da um timbre curto e retro sem ser tao aspero como uma onda quadrada*/
  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, agora);
  gain.gain.setValueAtTime(0.001, agora);
  gain.gain.exponentialRampToValueAtTime(0.08, agora + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, agora + 0.08);

  /*Liga oscilator -> ganho -> saida de audio e agenda inicio/stop.
   */
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(agora);
  osc.stop(agora + 0.085);
}

/*Wrapper de fallback em torno de moverPacMan para tocar o som da bolinha em cada passo valido*/

const _moverPacManOriginal = moverPacMan;
moverPacMan = function (direcao) {
  const moved = _moverPacManOriginal(direcao);
  if (moved) {
    tocarSomBolinha();
  }
  return moved;
};

/*Lista de faixas de fundo (se quiser pode adicionar alguma outra)*/
const FAIXAS_MUSICA = [
  encodeURI("./Elevator Music Kevin MacLeod Background Music HD.mp3"),
];

/*Reproduzir dedicado a musica de fundo em loop, com volume baixo para nao abafar os efeitos*/
const musicaFundo = new Audio();
musicaFundo.loop = true;
musicaFundo.volume = 0.25;

/*Evita iniciar a reproducao mais do que uma vez na mesma sesh*/
let musicaIniciada = false;

/*Escolhe uma faixa aleatoria de FAIXAS_MUSICA  e atribui-a ao elemento de audio*/
function escolherMusicaAleatoria() {
  if (!FAIXAS_MUSICA.length) return;
  const indice = Math.floor(Math.random() * FAIXAS_MUSICA.length);
  musicaFundo.src = FAIXAS_MUSICA[indice];
}

/*Inicia a musica do primerio gesto do utilizador, repoe a flag se o navegador bloquear*/
function iniciarMusicaFundo() {
  if (musicaIniciada || !musicaFundo.src) return;
  musicaIniciada = true;

  musicaFundo.play().catch(() => {
    musicaIniciada = false;
  });
}

/*Pre-selecionado uma faixa ao carregar e desbloquiea o audio na na primeira tecla ou clique*/
escolherMusicaAleatoria();

window.addEventListener("keydown", iniciarMusicaFundo, { once: true });
window.addEventListener("pointerdown", iniciarMusicaFundo, { once: true });

/*Flag para impedir que a transicao de Game Over dispare mais do que uma vez na mesma ronda*/
let gameOverAcionado = false;
/*Guarda o ID do timer para evitar duplicacoes se algo tentar chamar de novo*/
let gameOverTimeout = null;

function tocarSomGameOver() {
  /*Adicionando som para o game Over*/
  const som = new Audio(encodeURI("../../medias/Game Over sound effect.mp3"));
  som.volume = 0.6;
  /*Inicia a reproducao do audio e ignora silenciosamente se o nevagador bloqueare o autoplay*/
  som.play().catch(() => {});
  return som;
}

function irParaGameOver(pontosAtuais = 0) {
  /*Se ja foi acionado, sai logo para evitar loops ou redirecionametnos duplicados*/
  if (gameOverAcionado) return;
  gameOverAcionado = true;

  /*Bloqueia o movimento do Pac-man e os fantasmas, e pausa a musica de fundo*/
  bloquearMovimentoPacMan(true);
  if (typeof pararFantasmas === "function") {
    pararFantasmas();
  }
  musicaFundo.pause();

  /*Le o recorde guardado no browser (0 se ainda nao existir) e calcula o maior valor*/
  const bestAtual = Number(localStorage.getItem("bestScore") || 0);
  const novoBest = Math.max(bestAtual, Number(pontosAtuais) || 0);

  /*Persiste ja a pontuacao e  o recorde antes do delay de 5s */
  localStorage.setItem("lastScore", String(pontosAtuais));
  localStorage.setItem("bestScore", String(novoBest));

  /*Dispara o som de Game Over*/
  const somGameOver = tocarSomGameOver();

  /*Espera 5s antes de mudar de pagina;*/
  clearTimeout(gameOverTimeout);
  gameOverTimeout = setTimeout(() => {
    somGameOver.pause();
    window.location.href = "../../gameOver/gameOver.html";
  }, 5000);
}
