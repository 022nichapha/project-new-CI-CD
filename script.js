const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("highScore");
const overlay = document.getElementById("overlay");
const overlayText = document.getElementById("overlayText");
const startBtn = document.getElementById("startBtn");
const gameContainer = document.getElementById("gameContainer");

const groundY = 170;
const gravity = 0.65;

let isPlaying = false;
let animationId;
let score = 0;
let highScore = localStorage.getItem("jumpGameHighScore") || 0;
highScoreEl.textContent = highScore;

let gameSpeed = 5;
let frameCount = 0;
let obstacles = [];

const player = {
  x: 60,
  y: groundY - 36,
  width: 32,
  height: 36,
  vy: 0,
  jumpForce: -12,
  isGrounded: true,
};

function resetGame() {
  player.y = groundY - player.height;
  player.vy = 0;
  player.isGrounded = true;
  obstacles = [];
  score = 0;
  gameSpeed = 5;
  frameCount = 0;
  scoreEl.textContent = "0";
}

function jump() {
  if (isPlaying && player.isGrounded) {
    player.vy = player.jumpForce;
    player.isGrounded = false;
  }
}

function spawnObstacle() {
  const height = 24 + Math.random() * 26;
  const width = 18 + Math.random() * 14;
  obstacles.push({
    x: canvas.width,
    y: groundY - height,
    width,
    height,
  });
}

function drawPlayer() {
  ctx.fillStyle = "#38bdf8";
  ctx.beginPath();
  ctx.roundRect(player.x, player.y, player.width, player.height, 8);
  ctx.fill();

  // ตาของตัวละคร
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(player.x + 20, player.y + 8, 5, 5);
}

function drawObstacles() {
  ctx.fillStyle = "#f43f5e";
  obstacles.forEach((obs) => {
    ctx.beginPath();
    ctx.roundRect(obs.x, obs.y, obs.width, obs.height, 4);
    ctx.fill();
  });
}

function drawGround() {
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(canvas.width, groundY);
  ctx.stroke();
}

function checkCollision(a, b) {
  return (
    a.x < b.x + b.width - 4 &&
    a.x + a.width - 4 > b.x &&
    a.y < b.y + b.height - 4 &&
    a.y + a.height - 4 > b.y
  );
}

function endGame() {
  isPlaying = false;
  cancelAnimationFrame(animationId);

  if (score > highScore) {
    highScore = score;
    localStorage.setItem("jumpGameHighScore", highScore);
    highScoreEl.textContent = highScore;
  }

  overlayText.textContent = `Game Over! ได้คะแนน ${score}`;
  startBtn.textContent = "เล่นอีกครั้ง";
  overlay.classList.remove("hidden");
}

function update() {
  if (!isPlaying) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // อัปเดตตัวละคร
  player.vy += gravity;
  player.y += player.vy;
  if (player.y >= groundY - player.height) {
    player.y = groundY - player.height;
    player.vy = 0;
    player.isGrounded = true;
  }

  // สร้างสิ่งกีดขวาง
  frameCount++;
  const spawnInterval = Math.max(55, Math.floor(95 - gameSpeed * 3));
  if (frameCount % spawnInterval === 0) {
    spawnObstacle();
  }

  // อัปเดตสิ่งกีดขวาง
  for (let i = obstacles.length - 1; i >= 0; i--) {
    const obs = obstacles[i];
    obs.x -= gameSpeed;

    if (checkCollision(player, obs)) {
      drawGround();
      drawPlayer();
      drawObstacles();
      endGame();
      return;
    }

    if (obs.x + obs.width < 0) {
      obstacles.splice(i, 1);
      score++;
      scoreEl.textContent = score;
      if (score % 5 === 0) {
        gameSpeed += 0.35; // เร็วขึ้นเรื่อยๆ ทุก 5 คะแนน
      }
    }
  }

  drawGround();
  drawPlayer();
  drawObstacles();

  animationId = requestAnimationFrame(update);
}

function startGame() {
  resetGame();
  isPlaying = true;
  overlay.classList.add("hidden");
  update();
}

startBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  startGame();
});

gameContainer.addEventListener("pointerdown", () => {
  if (isPlaying) {
    jump();
  }
});

window.addEventListener("keydown", (e) => {
  if (e.code === "Space" || e.code === "ArrowUp") {
    e.preventDefault();
    if (!isPlaying) {
      startGame();
    } else {
      jump();
    }
  }
});

// วาดฉากเริ่มต้น
drawGround();
drawPlayer();
