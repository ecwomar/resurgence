const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const player = {
  x: 400,
  y: 300,
  size: 20,
  speed: 4,
  color: "lime",
  alive: true,
  respawnTimer: 0
};

const bullets = [];
const enemies = [];
let zone = { x: 100, y: 100, w: 600, h: 400, shrinkRate: 0.5 };

function spawnEnemy() {
  enemies.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    size: 20,
    color: "red"
  });
}

for (let i = 0; i < 5; i++) spawnEnemy();

function drawPlayer() {
  if (!player.alive) return;
  ctx.fillStyle = player.color;
  ctx.fillRect(player.x, player.y, player.size, player.size);
}

function drawEnemies() {
  enemies.forEach((e) => {
    ctx.fillStyle = e.color;
    ctx.fillRect(e.x, e.y, e.size, e.size);
  });
}

function drawBullets() {
  ctx.fillStyle = "yellow";
  bullets.forEach((b) => {
    ctx.beginPath();
    ctx.arc(b.x, b.y, 5, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawZone() {
  ctx.strokeStyle = "white";
  ctx.lineWidth = 3;
  ctx.strokeRect(zone.x, zone.y, zone.w, zone.h);
}

function moveBullets() {
  bullets.forEach((b, i) => {
    b.x += b.dx;
    b.y += b.dy;

    if (b.x < 0 || b.x > canvas.width || b.y < 0 || b.y > canvas.height) {
      bullets.splice(i, 1);
    }

    enemies.forEach((e, j) => {
      if (
        b.x > e.x && b.x < e.x + e.size &&
        b.y > e.y && b.y < e.y + e.size
      ) {
        enemies.splice(j, 1);
        bullets.splice(i, 1);
      }
    });
  });
}

function moveEnemies() {
  enemies.forEach((e) => {
    if (!player.alive) return;
    const dx = player.x - e.x;
    const dy = player.y - e.y;
    const dist = Math.hypot(dx, dy);
    e.x += (dx / dist) * 1.5;
    e.y += (dy / dist) * 1.5;

    if (
      e.x < player.x + player.size &&
      e.x + e.size > player.x &&
      e.y < player.y + player.size &&
      e.y + e.size > player.y
    ) {
      player.alive = false;
      player.respawnTimer = 200;
    }
  });
}

function movePlayer(keys) {
  if (!player.alive) return;
  if (keys["ArrowUp"]) player.y -= player.speed;
  if (keys["ArrowDown"]) player.y += player.speed;
  if (keys["ArrowLeft"]) player.x -= player.speed;
  if (keys["ArrowRight"]) player.x += player.speed;
}

function shoot(dirX, dirY) {
  if (!player.alive) return;
  bullets.push({
    x: player.x + player.size / 2,
    y: player.y + player.size / 2,
    dx: dirX * 6,
    dy: dirY * 6
  });
}

const keys = {};
document.addEventListener("keydown", (e) => {
  keys[e.key] = true;
  if (e.key === " ") {
    shoot(0, -1);
  }
});
document.addEventListener("keyup", (e) => {
  keys[e.key] = false;
});

function updateZone() {
  zone.x += zone.shrinkRate;
  zone.y += zone.shrinkRate;
  zone.w -= zone.shrinkRate * 2;
  zone.h -= zone.shrinkRate * 2;

  if (
    player.x < zone.x || player.x > zone.x + zone.w ||
    player.y < zone.y || player.y > zone.y + zone.h
  ) {
    player.alive = false;
    player.respawnTimer = 200;
  }
}

function respawnPlayer() {
  if (!player.alive) {
    player.respawnTimer--;
    if (player.respawnTimer <= 0) {
      player.x = Math.random() * (zone.w - 40) + zone.x;
      player.y = Math.random() * (zone.h - 40) + zone.y;
      player.alive = true;
    }
  }
}

function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  movePlayer(keys);
  moveBullets();
  moveEnemies();
  updateZone();
  respawnPlayer();

  drawZone();
  drawPlayer();
  drawEnemies();
  drawBullets();

  requestAnimationFrame(gameLoop);
}

gameLoop();
