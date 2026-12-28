// Tabela de angulos em radianos fora da classe para nao recriar o objeto a cada frame.
const angulosDirecao = Object.freeze({
  direita: 0,
  baixo: Math.PI / 2,
  esquerda: Math.PI,
  cima: -Math.PI / 2,
  0: 0,
  1: Math.PI / 2,
  3: -Math.PI / 2,
});

class PacMan {
  /** Cria uma instância do Pac-Man com fallback vetorial ou sprite opcional.*/
  constructor({ x = 0, y = 0, size = 32, speed = 2, spriteSrc = null } = {}) {
    this.x = x;
    this.y = y;
    this.targetX = x;
    this.targetY = y;
    this.size = size;
    this.speed = speed;

    /*// Direções numéricas partilhadas com o nível: 6 = direita, 2 = baixo, 4 = esquerda, 8 = cima.*/
    this.direction = 0;
    this.nextDirection = 0;

    /*Parâmetros da boca usados quando o sprite ainda não carregou. */

    this.mouthOpen = 0.015;

    this.mouthSpeed = 0.04;
    this.opening = true;

    /*Carrega o sprite de forma assíncrona; sem ele (ou antes de carregar), usa o arco amarelo.*/
    this.image = null;
    this.imageLoaded = false;
    if (spriteSrc) {
      this.image = new Image();
      this.image.onload = () => {
        this.imageLoaded = true;
      };
      this.image.src = spriteSrc;
    }
  }

  /*Atualiza a direcao (nao valida paredes nem limites do grid) */
  setDirection(dir) {
    this.direction = dir;
    this.nextDirection = dir;
  }

  /*Define o destino em pixels sem teletransportar (x,y) movimento fluido*/
  setTarget(x, y) {
    this.targetX = x;
    this.targetY = y;
  }

  /*Corta qualquer deslize pendente e realinha o sprite na morte ou no respawn.*/
  reset(x, y) {
    this.x = x;
    this.y = y;
    this.targetX = x;
    this.targetY = y;
    this.direction = 0;
    this.nextDirection = 0;
    this.mouthOpen = 0.015;
    this.opening = true;
  }

  /* Oscila a boca e desliza (x, y) suavemente até (targetX, targetY). */
  update(smoothFactor = 0.35) {
    /*Oscila mouthOpen entre 0.02 (quase fechada) e 0.24 (bem aberta).*/

    if (this.opening) {
      this.mouthOpen += this.mouthSpeed;
      if (this.mouthOpen >= 0.24) this.opening = false;
    } else {
      this.mouthOpen -= this.mouthSpeed;
      if (this.mouthOpen <= 0.02) this.opening = true;
    }

    /*Interpola a posicao visual ate ao centro da celula alvo*/
    if (smoothFactor > 0) {
      const dx = this.targetX - this.x;
      const dy = this.targetY - this.y;
      this.x = Math.abs(dx) < 0.5 ? this.targetX : this.x + dx * smoothFactor;
      this.y = Math.abs(dy) < 0.5 ? this.targetY : this.y + dy * smoothFactor;
    }
  }
  /* Desenha o Pac-Man centrado em (x, y) e rodado conforme `this.direction`.*/
  draw(ctx) {
    const angle = angulosDirecao[this.direction] ?? 0;

    /*ISola as transformacoes para a rotacao nao afetar o resto do canvas ' */
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(angle);

    if (this.imageLoaded) {
      /*Desenha o sprite centrado em (0, 0) */
      ctx.drawImage(
        this.image,
        -this.size / 2,
        -this.size / 2,
        this.size,
        this.size,
      );
    } else {
      /*Fallback: arco amarelo preenchido com recorte na boca*/

      const radius = this.size / 2;
      const mouth = this.mouthOpen * Math.PI;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, mouth, Math.PI * 2 - mouth);
      ctx.closePath();
      ctx.fillStyle = "#FFD400";
      ctx.fill();
    }
    ctx.restore();
  }
}
