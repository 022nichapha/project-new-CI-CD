// =====================================
// ระบบสลับแท็บเลือกเกม
// =====================================
const tabBtns = document.querySelectorAll(".tab-btn");
const gamePanels = document.querySelectorAll(".game-panel");
let activeGame = "jump-game";

tabBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.target;
    activeGame = target;

    tabBtns.forEach((b) => b.classList.remove("active"));
    gamePanels.forEach((p) => p.classList.remove("active"));

    btn.classList.add("active");
    document.getElementById(target).classList.add("active");

    // หยุดเกมกระโดดอัตโนมัติถ้าสลับไปเล่นเกมอื่น
    if (target !== "jump-game" && isJumpPlaying) {
      pauseJumpGame();
    }
  });
});

// =====================================
// เกมที่ 1: Jump Game
// =====================================
const canvas = document.getElementById("jumpCanvas");
const ctx = canvas.getContext("2d");
const jumpScoreEl = document.getElementById("jumpScore");
const jumpBestEl = document.getElementById("jumpBest");
const jumpOverlay = document.getElementById("jumpOverlay");
const jumpOverlayText = document.getElementById("jumpOverlayText");
const jumpStartBtn = document.getElementById("jumpStartBtn");
const jumpWrapper = document.getElementById("jumpWrapper");

const groundY = 170;
const gravity = 0.65;
let isJumpPlaying = false;
let jumpAnimId;
let jumpScore = 0;
let jumpBest = localStorage.getItem("hubJumpBest") || 0;
jumpBestEl.textContent = jumpBest;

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

function resetJump() {
  player.y = groundY - player.height;
  player.vy = 0;
  player.isGrounded = true;
  obstacles = [];
  jumpScore = 0;
  gameSpeed = 5;
  frameCount = 0;
  jumpScoreEl.textContent = "0";
}

function jump() {
  if (isJumpPlaying && player.isGrounded) {
    player.vy = player.jumpForce;
    player.isGrounded = false;
  }
}

function spawnObstacle() {
  const height = 24 + Math.random() * 26;
  const width = 18 + Math.random() * 14;
  obstacles.push({ x: canvas.width, y: groundY - height, width, height });
}

function drawJumpScene() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // พื้น
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(canvas.width, groundY);
  ctx.stroke();

  // ตัวละคร
  ctx.fillStyle = "#0284c7";
  ctx.beginPath();
  ctx.roundRect(player.x, player.y, player.width, player.height, 8);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(player.x + 20, player.y + 8, 6, 6);

  // สิ่งกีดขวาง
  ctx.fillStyle = "#f43f5e";
  obstacles.forEach((obs) => {
    ctx.beginPath();
    ctx.roundRect(obs.x, obs.y, obs.width, obs.height, 4);
    ctx.fill();
  });
}

function checkCollision(a, b) {
  return (
    a.x < b.x + b.width - 4 &&
    a.x + a.width - 4 > b.x &&
    a.y < b.y + b.height - 4 &&
    a.y + a.height - 4 > b.y
  );
}

function pauseJumpGame() {
  isJumpPlaying = false;
  cancelAnimationFrame(jumpAnimId);
  jumpOverlayText.textContent = "พักเกมอยู่ — กดเพื่อเล่นใหม่";
  jumpStartBtn.textContent = "เริ่มเกม";
  jumpOverlay.classList.remove("hidden");
}

function endJumpGame() {
  isJumpPlaying = false;
  cancelAnimationFrame(jumpAnimId);
  if (jumpScore > jumpBest) {
    jumpBest = jumpScore;
    localStorage.setItem("hubJumpBest", jumpBest);
    jumpBestEl.textContent = jumpBest;
  }
  jumpOverlayText.textContent = `Game Over! ได้ ${jumpScore} คะแนน`;
  jumpStartBtn.textContent = "เล่นอีกครั้ง";
  jumpOverlay.classList.remove("hidden");
}

function updateJump() {
  if (!isJumpPlaying) return;

  player.vy += gravity;
  player.y += player.vy;
  if (player.y >= groundY - player.height) {
    player.y = groundY - player.height;
    player.vy = 0;
    player.isGrounded = true;
  }

  frameCount++;
  const spawnInterval = Math.max(55, Math.floor(95 - gameSpeed * 3));
  if (frameCount % spawnInterval === 0) spawnObstacle();

  for (let i = obstacles.length - 1; i >= 0; i--) {
    const obs = obstacles[i];
    obs.x -= gameSpeed;

    if (checkCollision(player, obs)) {
      drawJumpScene();
      endJumpGame();
      return;
    }

    if (obs.x + obs.width < 0) {
      obstacles.splice(i, 1);
      jumpScore++;
      jumpScoreEl.textContent = jumpScore;
      if (jumpScore % 5 === 0) gameSpeed += 0.35;
    }
  }

  drawJumpScene();
  jumpAnimId = requestAnimationFrame(updateJump);
}

function startJumpGame() {
  resetJump();
  isJumpPlaying = true;
  jumpOverlay.classList.add("hidden");
  updateJump();
}

jumpStartBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  startJumpGame();
});

jumpWrapper.addEventListener("pointerdown", () => {
  if (isJumpPlaying) jump();
});

window.addEventListener("keydown", (e) => {
  if (activeGame !== "jump-game") return;
  if (e.code === "Space" || e.code === "ArrowUp") {
    e.preventDefault();
    if (!isJumpPlaying) startJumpGame();
    else jump();
  }
});

drawJumpScene();

// =====================================
// เกมที่ 2: Tic-Tac-Toe (XO)
// =====================================
const xoCells = document.querySelectorAll(".xo-cell");
const xoStatus = document.getElementById("xoStatus");
const xoResetBtn = document.getElementById("xoResetBtn");

let xoBoard = Array(9).fill("");
let xoPlayer = "X";
let xoActive = true;

const winPatterns = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function checkXoWinner() {
  for (const [a, b, c] of winPatterns) {
    if (xoBoard[a] && xoBoard[a] === xoBoard[b] && xoBoard[a] === xoBoard[c]) {
      return xoBoard[a];
    }
  }
  return xoBoard.includes("") ? null : "Draw";
}

xoCells.forEach((cell) => {
  cell.addEventListener("click", () => {
    const idx = cell.dataset.index;
    if (!xoActive || xoBoard[idx] !== "") return;

    xoBoard[idx] = xoPlayer;
    cell.textContent = xoPlayer;
    cell.classList.add(xoPlayer.toLowerCase());

    const result = checkXoWinner();
    if (result === "Draw") {
      xoStatus.innerHTML = "ผลลัพธ์: <strong>เสมอกัน!</strong>";
      xoActive = false;
    } else if (result) {
      xoStatus.innerHTML = `ผู้ชนะคือ: <strong>${result}</strong> 🎉`;
      xoActive = false;
    } else {
      xoPlayer = xoPlayer === "X" ? "O" : "X";
      xoStatus.innerHTML = `ตาของผู้เล่น: <strong>${xoPlayer}</strong>`;
    }
  });
});

xoResetBtn.addEventListener("click", () => {
  xoBoard = Array(9).fill("");
  xoPlayer = "X";
  xoActive = true;
  xoStatus.innerHTML = `ตาของผู้เล่น: <strong>X</strong>`;
  xoCells.forEach((cell) => {
    cell.textContent = "";
    cell.classList.remove("x", "o");
  });
});

// =====================================
// เกมที่ 3: Memory Match
// =====================================
const memoryGrid = document.getElementById("memoryGrid");
const memMovesEl = document.getElementById("memMoves");
const memPairsEl = document.getElementById("memPairs");
const memResetBtn = document.getElementById("memResetBtn");

const emojis = ["🐶", "🐱", "🐼", "🦊", "🐸", "🐙", "🍓", "🚀"];
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let memMoves = 0;
let memPairs = 0;

function initMemoryGame() {
  memoryGrid.innerHTML = "";
  firstCard = null;
  secondCard = null;
  lockBoard = false;
  memMoves = 0;
  memPairs = 0;
  memMovesEl.textContent = "0";
  memPairsEl.textContent = "0";

  const deck = [...emojis, ...emojis].sort(() => Math.random() - 0.5);

  deck.forEach((emoji) => {
    const card = document.createElement("button");
    card.className = "mem-card";
    card.dataset.emoji = emoji;
    card.textContent = emoji;

    card.addEventListener("click", () => flipCard(card));
    memoryGrid.appendChild(card);
  });
}

function flipCard(card) {
  if (lockBoard || card === firstCard || card.classList.contains("matched"))
    return;

  card.classList.add("flipped");

  if (!firstCard) {
    firstCard = card;
    return;
  }

  secondCard = card;
  memMoves++;
  memMovesEl.textContent = memMoves;
  lockBoard = true;

  if (firstCard.dataset.emoji === secondCard.dataset.emoji) {
    firstCard.classList.add("matched");
    secondCard.classList.add("matched");
    memPairs++;
    memPairsEl.textContent = memPairs;
    resetTurn();
  } else {
    setTimeout(() => {
      firstCard.classList.remove("flipped");
      secondCard.classList.remove("flipped");
      resetTurn();
    }, 650);
  }
}

function resetTurn() {
  [firstCard, secondCard] = [null, null];
  lockBoard = false;
}

memResetBtn.addEventListener("click", initMemoryGame);
initMemoryGame();
