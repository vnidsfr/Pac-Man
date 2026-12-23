/*Click Event Fahh meme, just for the craic :D*/

const startBtn = document.getElementById("play");
const startSound = new Audio("./medias/fahhMeme.mp3");

startBtn.addEventListener("click", () => {
  startSound.currentTime = 0;
  startSound.play();

  setTimeout(() => {
    window.location.href = "./game/level1/level1.html";
  }, 2980);
});
