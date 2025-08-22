const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const highscoreEl = document.getElementById("highscore");
const difficultyEl = document.getElementById("difficulty");

// Suara
const flapSound = new Audio("uhuy_otwcjly.mp3");
const pointSound = new Audio("rizz-sound-effect.mp3");
const hitSound = new Audio("ack.mp3");

let birdX = 50, birdY = 200, birdRadius = 15;
let gravity = 0.35, lift = -10, velocity = 0;
let pipes = [], frame = 0, score = 0;
let highscore = localStorage.getItem("fluffyHighscore") || 0;
let gameOver = false, gap = 120, gameStarted = false;

highscoreEl.textContent = highscore;

// Difficulty
function setDifficulty(level) {
  if (level === "easy") { gravity = 0.25; lift = -5; gap = 200; }
  else if (level === "normal") { gravity = 0.35; lift = -10; gap = 120; }
  else if (level === "hard") { gravity = 0.45; lift = -12; gap = 90; }
}
setDifficulty(difficultyEl.value);

difficultyEl.addEventListener("change", () => {
  setDifficulty(difficultyEl.value);
  resetGame();
});

// Kontrol
document.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    e.preventDefault();
    if (!gameStarted) { gameStarted = true; }
    else if (!gameOver) {
      velocity = lift;
      flapSound.currentTime = 0; flapSound.play();
    } else { resetGame(); }
  }
});

// Reset
function resetGame() {
  birdY = 200; velocity = 0; pipes = []; score = 0; frame = 0;
  gameOver = false; gameStarted = false;
  scoreEl.textContent = score;
}

// Bird
function drawBird() {
  ctx.beginPath();
  ctx.arc(birdX, birdY, birdRadius, 0, Math.PI * 2);
  ctx.fillStyle = "gold";
  ctx.fill();
  ctx.strokeStyle = "#333";
  ctx.stroke();
}

// Pipes
function drawPipes() {
  ctx.fillStyle = "#2ecc71";
  pipes.forEach(pipe => {
    ctx.fillRect(pipe.x, 0, pipe.width, pipe.top);
    ctx.fillRect(pipe.x, canvas.height - pipe.bottom, pipe.width, pipe.bottom);
  });
}

function updatePipes() {
  if (frame % 90 === 0) {
    let top = Math.random() * (canvas.height / 2);
    pipes.push({ x: canvas.width, width: 40, top, bottom: canvas.height - top - gap });
  }

  pipes.forEach(pipe => {
    pipe.x -= 2;

    if (birdX + birdRadius > pipe.x && birdX - birdRadius < pipe.x + pipe.width &&
      (birdY - birdRadius < pipe.top || birdY + birdRadius > canvas.height - pipe.bottom)) {
      if (!gameOver) hitSound.play();
      gameOver = true;

      if (score > highscore) {
        highscore = score;
        localStorage.setItem("fluffyHighscore", highscore);
        highscoreEl.textContent = highscore;
      }
    }

    if (pipe.x + pipe.width === birdX) {
      score++;
      scoreEl.textContent = score;
      pointSound.currentTime = 0; pointSound.play();
    }
  });

  if (pipes.length && pipes[0].x + pipes[0].width < 0) pipes.shift();
}

// Loop
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!gameStarted) {
    ctx.fillStyle = "#3498db";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#fff";
    ctx.font = "26px Poppins";
    ctx.fillText("Tekan Spasi untuk Mulai", 60, 250);
  } else if (!gameOver) {
    drawBird(); drawPipes();
    velocity += gravity * 0.6; birdY += velocity;
    updatePipes();

    if (birdY + birdRadius > canvas.height) {
      if (!gameOver) hitSound.play();
      gameOver = true;

      if (score > highscore) {
        highscore = score;
        localStorage.setItem("fluffyHighscore", highscore);
        highscoreEl.textContent = highscore;
      }
    }
    frame++;
  } else {
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#fff";
    ctx.font = "30px Poppins";
    ctx.fillText("Game Over", 120, 200);
    ctx.font = "18px Poppins";
    ctx.fillText("Tekan Spasi untuk Main Lagi", 70, 250);
  }

  requestAnimationFrame(draw);
}

draw();

// Tombol Play
document.getElementById("playBtn").addEventListener("click", () => {
  document.getElementById("introScreen").style.display = "none";
  document.getElementById("gameArea").style.display = "block";
});
