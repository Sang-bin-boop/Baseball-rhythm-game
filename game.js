const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("score");
const comboText = document.getElementById("combo");
const bestText = document.getElementById("best");
const judgmentText = document.getElementById("judgment");

const startScreen = document.getElementById("startScreen");
const pauseScreen = document.getElementById("pauseScreen");
const resultScreen = document.getElementById("resultScreen");

let gameState = "ready";
let score = 0;
let combo = 0;
let best = 0;

let ball = null;
let lastTime = 0;
let elapsed = 0;
let spawnTimer = 0;

let swingTime = 0;
let swingDuration = 260;
let swingActive = false;

const BPM = 100;
const BEAT_MS = 60000 / BPM;
const FLIGHT_TIME = 1500;
const SPAWN_INTERVAL = BEAT_MS * 2;

let audioContext = null;
let audioTimer = null;
let nextBeatTime = 0;
let pausedAt = 0;

function initAudio() {
  if (!audioContext) {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (AudioContextClass) {
      audioContext = new AudioContextClass();
    }
  }

  if (audioContext && audioContext.state === "suspended") {
    audioContext.resume();
  }
}

function playTone(frequency, duration, volume = 0.12) {
  if (!audioContext) return;

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.frequency.value = frequency;
  oscillator.type = "sine";

  gain.gain.setValueAtTime(volume, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    audioContext.currentTime + duration
  );

  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration);
}

function startMetronome() {
  stopMetronome();

  nextBeatTime = audioContext.currentTime;

  audioTimer = setInterval(() => {
    if (gameState !== "playing" || !audioContext) return;

    while (
      nextBeatTime <
      audioContext.currentTime + 0.1
    ) {
      playTone(880, 0.09, 0.1);
      nextBeatTime += BEAT_MS / 1000;
    }
  }, 25);
}

function stopMetronome() {
  if (audioTimer) {
    clearInterval(audioTimer);
    audioTimer = null;
  }
}

function startGame() {
  initAudio();

  score = 0;
  combo = 0;
  elapsed = 0;
  spawnTimer = 0;

  ball = null;
  swingActive = false;
  swingTime = 0;

  updateScore();

  startScreen.classList.add("hidden");
  pauseScreen.classList.add("hidden");
  resultScreen.classList.add("hidden");

  gameState = "playing";

  startMetronome();

  lastTime = performance.now();

  showJudgment("PLAY BALL!", "#ffe16b");

  requestAnimationFrame(gameLoop);
}

function pauseGame() {
  if (gameState !== "playing") return;

  gameState = "paused";
  pausedAt = performance.now();

  stopMetronome();

  if (audioContext) audioContext.suspend();

  pauseScreen.classList.remove("hidden");
}

function resumeGame() {
  if (gameState !== "paused") return;

  gameState = "playing";

  pauseScreen.classList.add("hidden");

  if (audioContext) audioContext.resume();

  lastTime = performance.now();
  startMetronome();

  requestAnimationFrame(gameLoop);
}

function exitGame() {
  gameState = "ready";

  stopMetronome();

  if (audioContext) audioContext.suspend();

  ball = null;
  swingActive = false;

  pauseScreen.classList.add("hidden");
  resultScreen.classList.add("hidden");
  startScreen.classList.remove("hidden");

  showJudgment("READY?", "#ffffff");

  drawScene();
}

function finishGame() {
  gameState = "over";

  stopMetronome();

  if (audioContext) audioContext.suspend();

  ball = null;

  document.getElementById("finalScore").textContent =
    "최종 점수: " + score;

  resultScreen.classList.remove("hidden");
}

function updateScore() {
  scoreText.textContent = score;
  comboText.textContent = combo;
  bestText.textContent = best;
}

function showJudgment(text, color) {
  judgmentText.textContent = text;
  judgmentText.style.color = color;
}


function swing() {
  if (gameState !== "playing") return;

  // 스윙 애니메이션 시작
  swingActive = true;
  swingTime = 0;

  playTone(180, 0.12, 0.08);

  if (!ball || ball.hit) {
    combo = 0;
    showJudgment("MISS", "#ff5555");
    updateScore();
    return;
  }

  const distance = Math.abs(ball.progress - 0.88);

  if (distance <= 0.10) {
    score += 1000;
    combo++;
    showJudgment("PERFECT!", "#ffe16b");
    playTone(1100, 0.18);
  } else if (distance <= 0.18) {
    score += 700;
    combo++;
    showJudgment("GREAT!", "#65e8ff");
  } else if (distance <= 0.28) {
    score += 400;
    combo++;
    showJudgment("GOOD!", "#9dff86");
  } else {
    combo = 0;
    showJudgment("MISS", "#ff5555");
  }

  if (combo > best) best = combo;

  ball.hit = true;
  ball.hitTime = performance.now();

  updateScore();
}


  const distance = Math.abs(ball.progress - 0.88);

  if (distance <= 0.07) {
    score += 1000;
    combo++;
    showJudgment("PERFECT!", "#ffe16b");
    playTone(1100, 0.18);
  } else if (distance <= 0.14) {
    score += 700;
    combo++;
    showJudgment("GREAT!", "#65e8ff");
    playTone(850, 0.15);
  } else if (distance <= 0.22) {
    score += 400;
    combo++;
    showJudgment("GOOD!", "#9dff86");
    playTone(650, 0.12);
  } else {
    combo = 0;
    showJudgment("MISS", "#ff5555");
  }

  if (combo > best) best = combo;

  ball.hit = true;
  ball.hitTime = performance.now();

  updateScore();
}

function spawnBall() {
  ball = {
    progress: 0,
    hit: false,
    hitTime: 0
  };
}

function updateGame(deltaTime) {
  elapsed += deltaTime;
  spawnTimer += deltaTime;

  if (!ball && spawnTimer >= SPAWN_INTERVAL) {
    spawnTimer = 0;
    spawnBall();
  }

  if (ball && !ball.hit) {
    ball.progress += deltaTime / FLIGHT_TIME;

    if (ball.progress >= 1) {
      ball = null;
      combo = 0;
      showJudgment("MISS", "#ff5555");
      updateScore();
    }
  }

  if (ball && ball.hit) {
    if (performance.now() - ball.hitTime > 300) {
      ball = null;
    }
  }

  if (swingActive) {
    swingTime += deltaTime;

    if (swingTime >= swingDuration) {
      swingActive = false;
    }
  }

  if (elapsed >= 60000) {
    finishGame();
  }
}

function drawBackground() {
  const sky = ctx.createLinearGradient(0, 0, 0, 350);
  sky.addColorStop(0, "#162c45");
  sky.addColorStop(1, "#526b79");

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 900, 600);

  ctx.fillStyle = "#26333e";
  ctx.fillRect(0, 100, 900, 180);

  for (let i = 0; i < 150; i++) {
    const x = (i * 67) % 900;
    const y = 110 + (i * 37) % 160;

    ctx.fillStyle = ["#eeeeee", "#d84b4b", "#e6b84c", "#4c9f9a"][i % 4];
    ctx.fillRect(x, y, 5, 5);
  }

  ctx.fillStyle = "#287a43";
  ctx.fillRect(0, 280, 900, 320);

  ctx.fillStyle = "#b77a45";
  ctx.beginPath();
  ctx.moveTo(450, 260);
  ctx.lineTo(790, 570);
  ctx.lineTo(110, 570);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.moveTo(450, 510);
  ctx.lineTo(470, 525);
  ctx.lineTo(450, 540);
  ctx.lineTo(430, 525);
  ctx.closePath();
  ctx.fill();
}

function drawPitcher() {
  ctx.fillStyle = "#f0c7a1";
  ctx.beginPath();
  ctx.arc(450, 220, 13, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#e8e8e8";
  ctx.fillRect(432, 235, 36, 48);

  ctx.fillStyle = "#243d67";
  ctx.fillRect(434, 280, 13, 40);
  ctx.fillRect(453, 280, 13, 40);

  ctx.fillStyle = "#243d67";
  ctx.fillRect(437, 205, 26, 7);
}


function drawBatter() {
  // 타자의 어깨
  ctx.fillStyle = "#d7dce5";
  ctx.beginPath();
  ctx.ellipse(450, 580, 105, 85, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // 타자의 소매
  ctx.fillStyle = "#263f70";
  ctx.fillRect(345, 535, 35, 65);
  ctx.fillRect(520, 535, 35, 65);

  // 방망이
  ctx.save();

  ctx.translate(520, 530);

  let angle = -0.8;

  if (swingActive) {
    const progress = Math.min(swingTime / swingDuration, 1);

    // 부드럽게 회전하는 스윙
    angle = -0.8 + progress * 2.2;
  }

  ctx.rotate(angle);

  ctx.fillStyle = "#e5c28a";
  ctx.fillRect(-15, -9, 190, 18);

  ctx.fillStyle = "#8b5a2b";
  ctx.fillRect(-20, -9, 35, 18);

  ctx.restore();
}


function drawStrikeZone() {
  ctx.strokeStyle = "rgba(255,255,255,0.8)";
  ctx.lineWidth = 3;

  ctx.strokeRect(350, 330, 200, 160);

  ctx.strokeStyle = "rgba(255,255,255,0.3)";
  ctx.lineWidth = 1;

  ctx.beginPath();
  ctx.moveTo(450, 330);
  ctx.lineTo(450, 490);
  ctx.moveTo(350, 410);
  ctx.lineTo(550, 410);
  ctx.stroke();
}

function drawBall() {
  if (!ball || ball.hit) return;

  const t = ball.progress;

  const x = 450;
  const y = 220 + 240 * t;

  const radius = 5 + t * 12;

  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#dd3333";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.arc(x, y, radius * 0.6, -1, 1);
  ctx.stroke();
}

function drawScene() {
  ctx.clearRect(0, 0, 900, 600);

  drawBackground();
  drawPitcher();
  drawStrikeZone();
  drawBatter();
  drawBall();
}

function gameLoop(timestamp) {
  if (gameState !== "playing") return;

  const deltaTime = Math.min(timestamp - lastTime, 50);
  lastTime = timestamp;

  updateGame(deltaTime);
  drawScene();

  if (gameState === "playing") {
    requestAnimationFrame(gameLoop);
  }
}

// 버튼 연결
document.getElementById("startButton").addEventListener("click", startGame);
document.getElementById("pauseButton").addEventListener("click", pauseGame);
document.getElementById("resumeButton").addEventListener("click", resumeGame);
document.getElementById("restartButton").addEventListener("click", startGame);
document.getElementById("exitButton").addEventListener("click", exitGame);
document.getElementById("retryButton").addEventListener("click", startGame);
document.getElementById("homeButton").addEventListener("click", exitGame);
document.getElementById("hitButton").addEventListener("click", swing);

canvas.addEventListener("pointerdown", swing);

document.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
    event.preventDefault();
    swing();
  }

  if (event.code === "Escape") {
    if (gameState === "playing") {
      pauseGame();
    } else if (gameState === "paused") {
      resumeGame();
    }
  }
});

drawScene();
