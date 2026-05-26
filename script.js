// ==========================================
// 1. APPLICATION STAGE
// Defining objects, setting up rules, state, 
// and handling user input.
// ==========================================
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game State & Logic Rules
let score = 0;
let baseSpeed = 2; // Speed increases as score goes up

// Audio Elements 
const shootSound = new Audio('shoot.mp3');
const hitSound = new Audio('hit.mp3');

// Object 1: The Target (What to draw & How it behaves)
class Target {
    constructor() {
        this.radius = 30;
        this.x = -this.radius; // Start off-screen left
        this.y = Math.random() * (canvas.height - this.radius * 2) + this.radius;
        this.speed = baseSpeed + Math.random() * 2;
        this.color = '#e74c3c';
    }
}

// Object 2: The Crosshair (What to draw & How it behaves)
class Crosshair {
    constructor() {
        this.x = canvas.width / 2;
        this.y = canvas.height / 2;
        this.size = 15;
        this.color = '#2980b9';
    }
}

const targets = [new Target(), new Target(), new Target()];
const crosshair = new Crosshair();

// User Input: Update crosshair position on mouse move
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    crosshair.x = e.clientX - rect.left;
    crosshair.y = e.clientY - rect.top;
});

// User Input: Handle shooting logic on click
canvas.addEventListener('mousedown', () => {
    shootSound.currentTime = 0;
    shootSound.play(); // Play audio on click

    // GEOMETRY OVERLAP CHECK ON CLICK
    for (let i = 0; i < targets.length; i++) {
        let t = targets[i];
        // Pythagorean theorem to check distance between mouse and target center
        let dist = Math.hypot(crosshair.x - t.x, crosshair.y - t.y);

        if (dist < t.radius) {
            // Target Hit!
            hitSound.currentTime = 0;
            hitSound.play();
            score += 10;
            baseSpeed += 0.5; // Speed changes over time (Requirement)
            targets[i] = new Target(); // Respawn a new target
        }
    }
});


// ==========================================
// 2. GEOMETRY STAGE
// Transforming coordinates, moving objects in 
// space, and calculating physical boundaries.
// ==========================================
function updateGeometry() {
    for (let i = 0; i < targets.length; i++) {
        let t = targets[i];

        // Transformation: Move target along the X axis
        t.x += t.speed;

        // Boundary Check: If it goes off screen right, reset to left
        if (t.x > canvas.width + t.radius) {
            targets[i] = new Target();
            // Optional: You could add a penalty for missing here!
        }
    }
}


// ==========================================
// 3. RASTERIZATION & RENDERING STAGE
// Converting math/geometry into pixels, applying 
// colors, and drawing to the screen.
// ==========================================
function drawRasterization() {
    // Clear previous frame (preparing the pixel grid)
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Rasterize Targets
    for (let t of targets) {
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
        ctx.fillStyle = t.color;
        ctx.fill(); // Fills pixels
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#c0392b';
        ctx.stroke(); // Draws pixel borders

        // Inner bullseye
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.radius / 2, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
    }

    // Rasterize Crosshair
    ctx.beginPath();
    ctx.moveTo(crosshair.x - crosshair.size, crosshair.y);
    ctx.lineTo(crosshair.x + crosshair.size, crosshair.y);
    ctx.moveTo(crosshair.x, crosshair.y - crosshair.size);
    ctx.lineTo(crosshair.x, crosshair.y + crosshair.size);
    ctx.lineWidth = 3;
    ctx.strokeStyle = crosshair.color;
    ctx.stroke(); // Rendering lines

    // Rasterize UI (Score)
    ctx.fillStyle = '#2c3e50';
    ctx.font = '24px Arial';
    ctx.fillText(`Score: ${score}`, 20, 40);
}

// Main Game Loop (The Engine)
function gameLoop() {
    updateGeometry();      // Compute math & positions
    drawRasterization();   // Render to screen
    requestAnimationFrame(gameLoop); // Loop continuously
}

// Start the game
gameLoop();