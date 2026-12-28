
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreElement = document.getElementById("score");
const comboElement = document.getElementById("combo");
const judgmentElement = document.getElementById("judgment");
const messageElement = document.getElementById("message");
const startButton = document.getElementById("startButton");

// 게임 설정
const BPM = 100;
const BEAT_MS = 60000 / BPM;
const BEATS_PER_PITCH = 4;
const FLIGHT_MS = 1050;

let running = false;
let score = 0;
let combo = 0;

let startTime = 0;
let pitchIndex = 0;
let pitchActive = false;
let lastBeatIndex = -1;

let judgmentText = "READY";
let judgmentTime = 0;
let swingTime = 0;

let audioContext = null;

// 음악 박자 소리
function playTick(strong = false) {
    if (!audioContext) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = strong ? 1000 : 650;

    gain.gain.setValueAtTime(0.12, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + 0.08
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.08);
}

// 다음 타격 예정 시간
function getTargetTime() {
    return startTime +
        (BEATS_PER_PITCH + pitchIndex * BEATS_PER_PITCH) * BEAT_MS;
}

// 게임 시작
async function startGame() {
    if (audioContext && audioContext.state === "suspended") {
        await audioContext.resume();
    }

    if (!audioContext) {
        audioContext = new AudioContext();
    }

    await audioContext.resume();

    score = 0;
    combo = 0;
    pitchIndex = 0;
    pitchActive = false;
    lastBeatIndex = -1;

    running = true;

    startTime = performance.now() + 1500;

    scoreElement.textContent = score;
    comboElement.textContent = combo;
    judgmentElement.textContent = "READY";

    messageElement.textContent = "박자를 기다리세요!";
    startButton.textContent = "RESTART";
}

// 타격 판정
function hit() {
    if (!running || !pitchActive) return;

    const now = performance.now();
    const targetTime = getTargetTime();

    const difference = Math.abs(now - targetTime);

    let result = "";
    let points = 0;

    if (difference <= 55) {
        result = "PERFECT";
        points = 1000;
    } else if (difference <= 110) {
        result = "GREAT";
        points = 700;
    } else if (difference <= 180) {
        result = "GOOD";
        points = 400;
    } else {
        result = "MISS";
    }

    showJudgment(result, points);

    swingTime = now;
    pitchActive = false;
    pitchIndex++;
}

// 판정 결과 반영
function showJudgment(result, points) {
    judgmentText = result;
    judgmentTime = performance.now();

    if (result === "MISS") {
        combo = 0;
        messageElement.textContent = "아쉽다! 다음 공을 노려봐!";
    } else {
        score += points;
        combo++;

        messageElement.textContent =
            result + "! " + points + "점 획득!";
    }

    scoreElement.textContent = score;
    comboElement.textContent = combo;
    judgmentElement.textContent = result;
}

// 공이 날아오는지 확인
function updateGame(now) {
    if (!running || now < startTime) return;

    // 음악 박자 확인
    const beatIndex = Math.floor(
        (now - startTime) / BEAT_MS
    );

    if (beatIndex > lastBeatIndex) {
        playTick(beatIndex % 4 === 0);
        lastBeatIndex = beatIndex;
    }

    const targetTime = getTargetTime();
    const launchTime = targetTime - FLIGHT_MS;

    // 투수가 공을 던짐
    if (!pitchActive && now >= launchTime) {
        pitchActive = true;
        messageElement.textContent = "타격 준비!";
    }

    // 타격하지 못하면 MISS
    if (pitchActive && now > targetTime + 180) {
        showJudgment("MISS", 0);
        pitchActive = false;
        pitchIndex++;
    }
}

// 야구장 그리기
function drawField() {
    // 하늘
    ctx.fillStyle = "#87CEEB";
    ctx.fillRect(0, 0, 900, 500);

    // 관중석
    ctx.fillStyle = "#50556A";
    ctx.fillRect(0, 0, 900, 160);

    // 관중석 조명
    for (let i = 0; i < 15; i++) {
        ctx.fillStyle = "#FFD54F";
        ctx.beginPath();
        ctx.arc(30 + i * 60, 30, 5, 0, Math.PI * 2);
        ctx.fill();
    }

    // 잔디
    ctx.fillStyle = "#399447";
    ctx.fillRect(0, 160, 900, 340);

    // 내야
    ctx.fillStyle = "#C69B68";
    ctx.beginPath();
    ctx.moveTo(450, 210);
    ctx.lineTo(680, 370);
    ctx.lineTo(450, 490);
    ctx.lineTo(220, 370);
    ctx.closePath();
    ctx.fill();

    // 홈베이스
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.moveTo(720, 370);
    ctx.lineTo(740, 380);
    ctx.lineTo(740, 395);
    ctx.lineTo(720, 405);
    ctx.lineTo(700, 395);
    ctx.lineTo(700, 380);
    ctx.closePath();
    ctx.fill();
}

// 투수 그리기
function drawPitcher() {
    // 다리
    ctx.fillStyle = "#222";
    ctx.fillRect(395, 330, 12, 40);
    ctx.fillRect(415, 330, 12, 40);

    // 몸
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(390, 260, 45, 75);

    // 머리
    ctx.fillStyle = "#F1C27D";
    ctx.beginPath();
    ctx.arc(412, 245, 18, 0, Math.PI * 2);
    ctx.fill();

    // 모자
    ctx.fillStyle = "#D32F2F";
    ctx.fillRect(394, 225, 37, 9);
}

// 타자 그리기
function drawBatter() {
    // 다리
    ctx.fillStyle = "#222";
    ctx.fillRect(700, 365, 14, 40);
    ctx.fillRect(730, 365, 14, 40);

    // 몸
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(695, 290, 50, 80);

    // 머리
    ctx.fillStyle = "#F1C27D";
    ctx.beginPath();
    ctx.arc(720, 270, 20, 0, Math.PI * 2);
    ctx.fill();

    // 헬멧
    ctx.fillStyle = "#D32F2F";
    ctx.fillRect(700, 250, 40, 12);

    // 배트
    ctx.strokeStyle = "#8B4513";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";

    const isSwinging =
        performance.now() - swingTime < 250;

    ctx.beginPath();

    if (isSwinging) {
        ctx.moveTo(720, 320);
        ctx.lineTo(790, 300);
    } else {
        ctx.moveTo(740, 320);
        ctx.lineTo(780, 255);
    }

    ctx.stroke();
}

// 공 그리기
function drawBall(now) {
    if (!running || !pitchActive) return;

    const targetTime = getTargetTime();
    const launchTime = targetTime - FLIGHT_MS;

    const progress = Math.max(
        0,
        Math.min(1, (now - launchTime) / FLIGHT_MS)
    );

    const x = 430 + progress * 280;
    const y = 285 + Math.sin(progress * Math.PI) * 15;

    // 공
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "red";
    ctx.lineWidth = 2;
    ctx.stroke();
}

// 박자 안내
function drawBeat(now) {
    if (!running || now < startTime) return;

    const beatIndex = Math.floor(
        (now - startTime) / BEAT_MS
    );

    const currentBeat = beatIndex % 4 + 1;

    ctx.fillStyle = "white";
    ctx.font = "bold 28px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "BEAT " + currentBeat,
        450,
        65
    );
}

// 판정 글자 표시
function drawJudgment(now) {
    if (now - judgmentTime > 900) return;

    if (judgmentText === "READY") return;

    ctx.textAlign = "center";
    ctx.font = "bold 48px Arial";

    ctx.fillStyle =
        judgmentText === "PERFECT" ? "#FFD54F" :
        judgmentText === "MISS" ? "#FF4444" :
        "#FFFFFF";

    ctx.fillText(judgmentText, 450, 190);
}

// 게임 대기 화면
function drawStartScreen() {
    if (running) return;

    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(0, 0, 900, 500);

    ctx.fillStyle = "white";
    ctx.textAlign = "center";
    ctx.font = "bold 42px Arial";
    ctx.fillText("BASEBALL RHYTHM", 450, 210);

    ctx.font = "24px Arial";
    ctx.fillText("GAME START를 눌러주세요!", 450, 270);

    ctx.font = "18px Arial";
    ctx.fillText("SPACE BAR / TOUCH", 450, 320);
}

// 전체 화면 그리기
function drawGame(now) {
    drawField();
    drawPitcher();
    drawBatter();
    drawBall(now);
    drawBeat(now);
    drawJudgment(now);
    drawStartScreen();
}

// 게임 반복 실행
function gameLoop() {
    const now = performance.now();

    updateGame(now);
    drawGame(now);

    requestAnimationFrame(gameLoop);
}

// 키보드 입력
document.addEventListener("keydown", function(event) {
    if (event.code === "Space") {
        event.preventDefault();
        hit();
    }
});

// 화면 터치 및 마우스 입력
canvas.addEventListener("pointerdown", function(event) {
    hit();
});

// 시작 버튼
startButton.addEventListener("click", startGame);

// 게임 실행
gameLoop();
