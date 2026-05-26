const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const restartBtn = document.getElementById('restartBtn');

// 1. APPLICATION STAGE
let score = 0;
let baseSpeed = 2;
let timeLeft = 30;
let gameOver = false;
let timerInterval;


class Target {
    constructor() {
        this.radius = 30;
        this.x = -this.radius;
        this.y = Math.random() * (canvas.height - this.radius * 2) + this.radius;
        this.speed = baseSpeed + Math.random() * 2;
        this.color = '#e74c3c';
    }
}

// Object Definition: Bomb (Decoy)
class Bomb {
    constructor() {
        this.radius = 30;
        this.x = -this.radius;
        this.y = Math.random() * (canvas.height - this.radius * 2) + this.radius;
        this.speed = baseSpeed + Math.random() * 3;
        this.color = '#111111';
    }
}

// Object Definition: Crosshair
class Crosshair {
    constructor() {
        this.x = canvas.width / 2;
        this.y = canvas.height / 2;
        this.size = 15;
        this.color = '#2980b9';
    }
}

// Instantiating the objects
let targets = [new Target(), new Target(), new Target()];
let bombs = [new Bomb()];
const crosshair = new Crosshair();

// Application Logic: Timer Management
function startTimer() {
    timerInterval = setInterval(() => {
        if (timeLeft > 0) {
            timeLeft--;
        } else {
            endGame();
        }
    }, 1000);
}

// Application Logic: Game Over State
function endGame() {
    gameOver = true;
    clearInterval(timerInterval);
    restartBtn.style.display = 'block';
}

// Application Logic: User Interaction (Mouse movement)
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    crosshair.x = e.clientX - rect.left;
    crosshair.y = e.clientY - rect.top;
});


canvas.addEventListener('mousedown', () => {
    if (gameOver) return;


    for (let i = 0; i < bombs.length; i++) {
        let b = bombs[i];
        let dist = Math.hypot(crosshair.x - b.x, crosshair.y - b.y);
        if (dist < b.radius) {
            endGame(); // Hit a bomb, instant game over
            return;
        }
    }


    for (let i = 0; i < targets.length; i++) {
        let t = targets[i];
        let dist = Math.hypot(crosshair.x - t.x, crosshair.y - t.y);
        if (dist < t.radius) {
            score += 10;
            baseSpeed += 0.5;
            targets[i] = new Target();
        }
    }
});

// Application Logic: Restart the game
restartBtn.addEventListener('click', () => {
    score = 0;
    baseSpeed = 2;
    timeLeft = 30;
    gameOver = false;
    restartBtn.style.display = 'none';


    targets = [new Target(), new Target(), new Target()];
    bombs = [new Bomb()];

    startTimer();
    gameLoop();
});


// 2. GEOMETRY STAGE
// Transforming coordinates and moving objects in 3D/2D space.

function updateGeometry() {

    for (let i = 0; i < targets.length; i++) {
        targets[i].x += targets[i].speed;


        if (targets[i].x > canvas.width + targets[i].radius) {
            targets[i] = new Target();
        }
    }

    for (let i = 0; i < bombs.length; i++) {
        bombs[i].x += bombs[i].speed;


        if (bombs[i].x > canvas.width + bombs[i].radius) {
            bombs[i] = new Bomb();
        }
    }
}


// 3. RASTERIZATION & RENDERING STAGE

function drawRasterization() {
    // Clear screen to prep pixel grid for new frame
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Rasterize Targets (Drawing the geometry)
    for (let t of targets) {
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
        ctx.fillStyle = t.color;
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#c0392b';
        ctx.stroke();

        // Inner bullseye
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.radius / 2, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
    }

    // Rasterize Bombs
    for (let b of bombs) {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#e67e22'; // Orange outline for danger
        ctx.stroke();
    }

    // Rasterize Crosshair
    ctx.beginPath();
    ctx.moveTo(crosshair.x - crosshair.size, crosshair.y);
    ctx.lineTo(crosshair.x + crosshair.size, crosshair.y);
    ctx.moveTo(crosshair.x, crosshair.y - crosshair.size);
    ctx.lineTo(crosshair.x, crosshair.y + crosshair.size);
    ctx.lineWidth = 3;
    ctx.strokeStyle = crosshair.color;
    ctx.stroke();

    // Render Text (UI Overlay)
    ctx.fillStyle = '#2c3e50';
    ctx.font = '24px Arial';
    ctx.fillText(`Score: ${score}`, 20, 40);
    ctx.fillText(`Time: ${timeLeft}s`, canvas.width - 120, 40);

    // Rasterize Game Over Screen Overlay
    if (gameOver) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#e74c3c';
        ctx.font = 'bold 60px Arial';
        ctx.textAlign = 'center';

        if (timeLeft > 0) {
            ctx.fillText('YOU HIT A BOMB!', canvas.width / 2, canvas.height / 2 - 60);
        } else {
            ctx.fillText('TIME IS UP!', canvas.width / 2, canvas.height / 2 - 60);
        }

        ctx.fillStyle = '#fff';
        ctx.font = '40px Arial';
        ctx.fillText(`Final Score: ${score}`, canvas.width / 2, canvas.height / 2 + 10);
        ctx.textAlign = 'left'; // Reset alignment for next frame
    }
}

// THE GRAPHICS PIPELINE LOOP

function gameLoop() {
    if (!gameOver) {
        updateGeometry();
    }

    drawRasterization();

    if (!gameOver) {
        requestAnimationFrame(gameLoop);
    }
}

// Initialize Application
startTimer();
gameLoop();