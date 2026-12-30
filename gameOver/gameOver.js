const restartBtn = document.getElementById("restart");

if (restartBtn) {
  restartBtn.addEventListener("click", () => {
    restartBtn.disabled = true;
    pararSomGameOver();
    window.location.href = "../game/level1/level1.html";
  });
}

/*Elemento de audio em loop para a pagina de Game Over */
const somGameOver = new Audio(
  encodeURI("../medias/Thats all folks Looney Tunes.mp3"),
);

somGameOver.loop = true; /*Repete a track continuamente enquanto o jogador estiver nesta pagina */
somGameOver.volume = 0.4; /* Vol moderado para nao saturar o som*/

/*Tenta iniciar o loop ao carregar; se  o navegador bloquear o autoplay, espera pelo primeiro gesto*/
function iniciarSomGameOver() {
  somGameOver.play().catch(() => {
    const desbloquearAudio = () => {
      somGameOver.play().catch(() => {});
    };

    window.addEventListener("pointerdown", desbloquearAudio, { once: true });
    window.addEventListener("keydown", desbloquearAudio, { once: true });
  });
}

/*Para o audio e reposiciona no inicio antes de sair da pagina */
function pararSomGameOver() {
  somGameOver.pause();
  somGameOver.currentTime = 0;
}

/*Tira o som asssim que o DOM DE gameOver.html estiver pronto*/
window.addEventListener("DOMContentLoaded", iniciarSomGameOver);

/* Garante que o som pare ao clicar em restart, ou sair*/
window.addEventListener("pagehide", pararSomGameOver);
