// 1. Canvas 가져오기
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// 2. 야구장 그리기
function drawField() {
    // 하늘
    ctx.fillStyle = "#87CEEB";
    ctx.fillRect(0, 0, 900, 500);

    // 관중석
    ctx.fillStyle = "#555555";
    ctx.fillRect(0, 0, 900, 160);

    // 관중석 구분선
    ctx.fillStyle = "#333333";
    ctx.fillRect(0, 150, 900, 10);

    // 잔디
    ctx.fillStyle = "#399447";
    ctx.fillRect(0, 160, 900, 340);

    // 내야
    ctx.fillStyle = "#C69B68";
    ctx.beginPath();
    ctx.moveTo(450, 220);
    ctx.lineTo(650, 370);
    ctx.lineTo(450, 480);
    ctx.lineTo(250, 370);
    ctx.closePath();
    ctx.fill();
}

// 3. 투수 그리기
function drawPitcher() {
    ctx.fillStyle = "white";
    ctx.fillRect(390, 260, 35, 75);

    ctx.fillStyle = "#222222";
    ctx.fillRect(395, 335, 10, 30);
    ctx.fillRect(415, 335, 10, 30);

    // 머리
    ctx.fillStyle = "#F1C27D";
    ctx.beginPath();
    ctx.arc(407, 245, 17, 0, Math.PI * 2);
    ctx.fill();

    // 모자
    ctx.fillStyle = "#CC3333";
    ctx.fillRect(390, 225, 35, 8);
}

// 4. 타자 그리기
function drawBatter() {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(700, 300, 40, 90);

    // 머리
    ctx.fillStyle = "#F1C27D";
    ctx.beginPath();
    ctx.arc(720, 280, 20, 0, Math.PI * 2);
    ctx.fill();

    // 배트
    ctx.strokeStyle = "#8B4513";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(735, 310);
    ctx.lineTo(780, 245);
    ctx.stroke();
}

// 5. 공 그리기
function drawBall() {
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(500, 300, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "red";
    ctx.lineWidth = 1;
    ctx.stroke();
}

// 6. 전체 화면 그리기
function drawGame() {
    drawField();
    drawPitcher();
    drawBatter();
    drawBall();
}

drawGame();
