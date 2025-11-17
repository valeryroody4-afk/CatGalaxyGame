// 🎮 === CONFIGURACIÓN DEL JUEGO ===
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 800;
canvas.height = 500;

// === IMÁGENES ===
const catImg = new Image();
catImg.src = "img/IconCat-removebg.png"; // 🐱 Gatito astronauta

const boletoImg = new Image();
boletoImg.src = "img/-boletoremovebg.png"; // 🎟️ Objeto bueno

const atunImg = new Image();
atunImg.src = "img/atun-remover.png"; // 🐟 Objeto especial (50 puntos)

const meteoritoImg = new Image();
meteoritoImg.src = "img/meteorito-removebg.png"; // ☄️ Objeto malo

// === VARIABLES PRINCIPALES ===
let cat = { x: 370, y: 400, width: 60, height: 60, speed: 6 };
let objects = [];
let score = 0;
let time = 0;
let gameOver = false;
let difficulty = 0.08; // 🟢 Valor inicial de dificultad 8%

// === ELEMENTOS DEL DOM ===
const restartBtn = document.getElementById("restartBtn");
const retryBtn = document.getElementById("retryBtn");
const gameOverScreen = document.getElementById("gameOverScreen");

// === CREAR OBJETOS ALEATORIAMENTE ===
function spawnObject() {
  const random = Math.random();
  let type;

  // ⚠️ Los meteoritos predominan el juego, ajustados por la dificultad
  // A mayor dificultad, mayor probabilidad de meteoritos
  const meteorChance = 0.55 + difficulty; // Ejemplo: 0.63 (63%) al inicio

  if (random < 0.20) type = "boleto";        // 20% boletos
  else if (random < 0.35) type = "atun";     // 15% atunes
  else type = "meteorito";                   // Resto meteoritos (65%+ dificultad)

  objects.push({
    x: Math.random() * (canvas.width - 60),
    y: -70,
    size: 70,
    // 💥 La velocidad base aumenta con la dificultad
    speed: (2 + Math.random() * 3) * (1 + difficulty),
    type,
    waveOffset: Math.random() * 100 // 🌊 movimiento natural de caída
  });
}

// === DIBUJAR PERSONAJE ===
function drawCat() {
  ctx.drawImage(catImg, cat.x, cat.y, cat.width, cat.height);
}

// === DIBUJAR OBJETOS ===
function drawObjects() {
  objects.forEach(obj => {
    let img;
    if (obj.type === "boleto") img = boletoImg;
    else if (obj.type === "atun") img = atunImg;
    else img = meteoritoImg;

    ctx.drawImage(img, obj.x, obj.y, obj.size, obj.size);
  });
}

// === MOVER OBJETOS ===
function moveObjects() {
  objects.forEach(obj => {
    obj.y += obj.speed * 0.9;
    if (obj.type === "meteorito") {
      // Movimiento leve lateral para caída más realista (sin girar)
      obj.x += Math.sin((obj.y + obj.waveOffset) * 0.03) * 0.7;
    }
  });
  objects = objects.filter(obj => obj.y < canvas.height + 70);
}

// === DETECTAR COLISIONES ===
function detectCollisions() {
  objects.forEach((obj, i) => {
    if (
      cat.x < obj.x + obj.size &&
      cat.x + cat.width > obj.x &&
      cat.y < obj.y + obj.size &&
      cat.y + cat.height > obj.y
    ) {
      if (obj.type === "boleto") score += 10;
      else if (obj.type === "atun") score += 50;
      else if (obj.type === "meteorito") endGame();

      objects.splice(i, 1);
    }
  });
}

// === AUMENTAR DIFICULTAD PROGRESIVA ===
function updateDifficulty() {
  // ⚙️ Cada 200 puntos aumenta la dificultad en 8%
  const newDifficulty = 0.08 + Math.floor(score / 200) * 0.08;

  // 🔺 Cuando sube la dificultad, ajusta la velocidad del gato también
  if (newDifficulty > difficulty) {
    difficulty = newDifficulty;
    cat.speed += 0.4;
  }
}

// === ACTUALIZAR HUD ===
function updateHUD() {
  document.getElementById("score").textContent = "Puntaje: " + score;
  document.getElementById("time").textContent = "Tiempo: " + time + "s";
}

// === FIN DEL JUEGO ===
function endGame() {
  gameOver = true;
  gameOverScreen.style.display = "flex";
}

// === REINICIAR JUEGO ===
function restartGame() {
  cat.x = 370;
  cat.y = 400;
  objects = [];
  score = 0;
  time = 0;
  difficulty = 0.08; // 🔄 Reinicia con 8% dificultad
  gameOver = false;
  gameOverScreen.style.display = "none";
}

// === CONTROLES ===
let keys = {};
window.addEventListener("keydown", e => (keys[e.key] = true));
window.addEventListener("keyup", e => (keys[e.key] = false));

function moveCat() {
  if (keys["ArrowLeft"] && cat.x > 0) cat.x -= cat.speed;
  if (keys["ArrowRight"] && cat.x + cat.width < canvas.width) cat.x += cat.speed;
  if (keys["ArrowUp"] && cat.y > 0) cat.y -= cat.speed;
  if (keys["ArrowDown"] && cat.y + cat.height < canvas.height) cat.y += cat.speed;
}

// === CONTADOR DE TIEMPO ===
setInterval(() => {
  if (!gameOver) time++;
}, 1000);

// === BUCLE PRINCIPAL ===
function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!gameOver) {
    moveCat();
    moveObjects();
    detectCollisions();
    updateDifficulty();
    updateHUD();
    drawCat();
    drawObjects();

    // 🌌 Frecuencia de aparición aumenta con la dificultad
    if (Math.random() < 0.04 + difficulty * 0.02) spawnObject();
  }

  requestAnimationFrame(gameLoop);
}

// === BOTONES ===
restartBtn.addEventListener("click", restartGame);
retryBtn.addEventListener("click", restartGame);

// === INICIAR JUEGO ===
gameLoop();
