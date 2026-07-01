const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const ghostTrail = [];
const ghostImg = new Image();
const bgImg = new Image();
const enemyImg = new Image();
const soulImg = new Image();


let imagesLoaded = 0;

ghostImg.onload = () => { imagesLoaded++; if (imagesLoaded === 4) gameLoop(); };
bgImg.onload = () => { imagesLoaded++; if (imagesLoaded === 4) gameLoop(); };
enemyImg.onload = () => { imagesLoaded++; if (imagesLoaded === 4) gameLoop(); };
soulImg.onload = () => { imagesLoaded++; if (imagesLoaded === 4) gameLoop(); };

ghostImg.src = 'ghost.png';
bgImg.src = 'background.png';
enemyImg.src = 'enemy.png';
soulImg.src = 'soul.png';

const collectSounds = [];
for (let i = 0; i < 5; i++) {
    const sound = new Audio('collect.wav');
    sound.volume = 0.5;
    collectSounds.push(sound);
}

let collectSoundIndex = 0;

function playCollectSound() {
    const sound = collectSounds[collectSoundIndex];
    sound.currentTime = 0;
    sound.play().catch(e => console.log(e));
    collectSoundIndex = (collectSoundIndex + 1) % collectSounds.length;
}

const bgMusic = new Audio();
bgMusic.src = 'music.wav';
bgMusic.loop = true;
bgMusic.volume = 1;

bgMusic.onerror = () => {
    console.log('Music file not found or cannot be loaded');
};

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Keep the canvas sized correctly if the phone rotates or the window resizes
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

const ghost = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    size: 35,
    speed: 2.75
};

const enemy = {
    x: 0,
    y: 0,
    size: 35,
    speed: 1.25
};

const particles = [];
for (let i = 0; i < 50; i++) {
    particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 0.5,
        speedY: Math.random() * 0.5 + 0.1,
        opacity: Math.random() * 0.5 + 0.1
    });
}

let score = 0;
let highScore = 0;
let gameStarted = false;
let gameOver = false;

const keys = {};

function startOrRestart() {
    if (!gameStarted) {
        gameStarted = true;
        for (let i = 0; i < 5; i++) {
            spawnSoul();
        }
        bgMusic.play();
    } else if (gameOver) {
        restartGame();
        bgMusic.play();
    }
}

window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if (e.key === ' ') {
        startOrRestart();
    }
});

window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// ---------- Touch / mobile controls ----------
// A simple virtual joystick: touch anywhere, drag to steer, release to stop.
// Tapping (without much drag) on the start/game-over screen also starts/restarts.

let touchActive = false;
let touchStartX = 0;
let touchStartY = 0;
let touchDX = 0;
let touchDY = 0;
const JOYSTICK_MAX_RADIUS = 60; // px, how far you can drag before it maxes out
const TAP_THRESHOLD = 12; // px, movement below this counts as a "tap" not a drag

canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
    touchDX = 0;
    touchDY = 0;
    touchActive = true;
}, { passive: false });

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (!touchActive) return;
    const touch = e.touches[0];
    touchDX = touch.clientX - touchStartX;
    touchDY = touch.clientY - touchStartY;
}, { passive: false });

canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    const dist = Math.sqrt(touchDX * touchDX + touchDY * touchDY);
    if (dist < TAP_THRESHOLD) {
        // it was a tap, not a drag - use it to start/restart the game
        startOrRestart();
    }
    touchActive = false;
    touchDX = 0;
    touchDY = 0;
}, { passive: false });

canvas.addEventListener('touchcancel', () => {
    touchActive = false;
    touchDX = 0;
    touchDY = 0;
});

function getTouchMovement() {
    if (!touchActive) return { x: 0, y: 0 };
    const dist = Math.sqrt(touchDX * touchDX + touchDY * touchDY);
    if (dist < TAP_THRESHOLD) return { x: 0, y: 0 };
    const clampedDist = Math.min(dist, JOYSTICK_MAX_RADIUS);
    const normX = touchDX / dist;
    const normY = touchDY / dist;
    const strength = clampedDist / JOYSTICK_MAX_RADIUS; // 0 to 1
    return { x: normX * strength, y: normY * strength };
}

function drawJoystick() {
    if (!touchActive) return;
    const dist = Math.sqrt(touchDX * touchDX + touchDY * touchDY);
    if (dist < TAP_THRESHOLD) return;

    ctx.beginPath();
    ctx.arc(touchStartX, touchStartY, JOYSTICK_MAX_RADIUS, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.stroke();

    const clampedDist = Math.min(dist, JOYSTICK_MAX_RADIUS);
    const angle = Math.atan2(touchDY, touchDX);
    const knobX = touchStartX + Math.cos(angle) * clampedDist;
    const knobY = touchStartY + Math.sin(angle) * clampedDist;

    ctx.beginPath();
    ctx.arc(knobX, knobY, 20, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(200, 220, 255, 0.5)';
    ctx.fill();
}
// ---------- End touch controls ----------

const souls = [];

function spawnSoul() {
    souls.push({
        x: Math.random() * (canvas.width - 60) + 30,
        y: Math.random() * (canvas.height - 60) + 30,
        size: 10,
        glow: 0,
        glowDir: 1
    });
}

setInterval(() => {
    if (gameStarted && !gameOver) spawnSoul();
}, 1000);

function moveGhost() {
    ghostTrail.push({ x: ghost.x, y: ghost.y });
    if (ghostTrail.length > 10) ghostTrail.shift();

    if (keys['ArrowUp'] || keys['w'])    ghost.y -= ghost.speed;
    if (keys['ArrowDown'] || keys['s'])  ghost.y += ghost.speed;
    if (keys['ArrowLeft'] || keys['a'])  ghost.x -= ghost.speed;
    if (keys['ArrowRight'] || keys['d']) ghost.x += ghost.speed;

    const touchMove = getTouchMovement();
    ghost.x += touchMove.x * ghost.speed;
    ghost.y += touchMove.y * ghost.speed;

    if (ghost.x < ghost.size) ghost.x = ghost.size;
    if (ghost.x > canvas.width - ghost.size) ghost.x = canvas.width - ghost.size;
    if (ghost.y < ghost.size) ghost.y = ghost.size;
    if (ghost.y > canvas.height - ghost.size) ghost.y = canvas.height - ghost.size;
}

function moveEnemy() {
    const dx = ghost.x - enemy.x;
    const dy = ghost.y - enemy.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    const currentSpeed = Math.min(enemy.speed + score * 0.02, 2.5);
    
    enemy.x += (dx / distance) * currentSpeed;
    enemy.y += (dy / distance) * currentSpeed;
}

function drawGhost() {

    ctx.drawImage(
        ghostImg,
        ghost.x - ghost.size * 1.75,
        ghost.y - ghost.size * 2,
        ghost.size * 3.5,
        ghost.size * 4
    );
}

function drawEnemy() {

    ctx.drawImage(
        enemyImg,
        enemy.x - enemy.size * 2,
        enemy.y - enemy.size * 2,
        enemy.size * 4,
        enemy.size * 5
    );
}

function drawSouls() {
    souls.forEach(soul => {
        soul.glow += 0.05 * soul.glowDir;
        if (soul.glow > 1) soul.glowDir = -1;
        if (soul.glow < 0) soul.glowDir = 1;

        ctx.beginPath();
        ctx.arc(soul.x, soul.y, soul.size + soul.glow * 5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(150, 200, 255, 0.15)';
        ctx.fill();

        ctx.drawImage(
            soulImg,
            soul.x - soul.size * 4,
            soul.y - soul.size * 4,
            soul.size * 8,
            soul.size * 8
        );
        
    });
}

function checkCollision() {
    for (let i = souls.length - 1; i >= 0; i--) {
        const soul = souls[i];
        const dx = ghost.x - soul.x;
        const dy = ghost.y - soul.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < ghost.size + soul.size) {
            souls.splice(i, 1);
            score++;
            playCollectSound();
        }
    }
}

function checkEnemyCollision() {
    const dx = ghost.x - enemy.x;
    const dy = ghost.y - enemy.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance < ghost.size + enemy.size) {
        if (score > highScore) highScore = score;
        gameOver = true;
        try {
            bgMusic.pause();
            bgMusic.currentTime = 0;
        } catch(e) {
            console.log('Audio error:', e);
        }
    }
}

function drawScore() {
    const dx = ghost.x - enemy.x;
    const dy = ghost.y - enemy.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 200) {
        ctx.fillStyle = `rgba(255, 50, 50, ${0.3 + Math.random() * 0.2})`;
        ctx.font = 'bold 28px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('⚠ DANGER ⚠', canvas.width / 2, 50);
        ctx.textAlign = 'left';
    }

    ctx.fillStyle = 'white';
    ctx.font = '24px Arial';
    ctx.fillText('Souls: ' + score, 20, 40);
    ctx.fillText('Best: ' + highScore, 20, 70);
}

function drawGameOver() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#ff4444';
    ctx.font = 'bold 72px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 80);

    ctx.fillStyle = 'white';
    ctx.font = '36px Arial';
    ctx.fillText('Souls collected: ' + score, canvas.width / 2, canvas.height / 2);

    ctx.fillStyle = 'rgba(180, 220, 255, 0.9)';
    ctx.font = '28px Arial';
    ctx.fillText('Best: ' + highScore, canvas.width / 2, canvas.height / 2 + 50);

    ctx.fillStyle = 'white';
    ctx.font = '24px Arial';
    ctx.fillText('Press SPACE or tap to restart', canvas.width / 2, canvas.height / 2 + 110);

    ctx.textAlign = 'left';
}

function restartGame() {
    ghost.x = canvas.width / 2;
    ghost.y = canvas.height / 2;
    enemy.x = 0;
    enemy.y = 0;
    score = 0;
    souls.length = 0;
    ghostTrail.length = 0;
    gameOver = false;
    gameStarted = true;

    for (let i = 0; i < 5; i++) {
        spawnSoul();
    }
}

function drawStartScreen() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'rgba(180, 220, 255, 0.9)';
    ctx.font = 'bold 72px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('GHOST HUNTER', canvas.width / 2, canvas.height / 2 - 80);

    ctx.fillStyle = 'white';
    ctx.font = '28px Arial';
    ctx.fillText('Collect souls, avoid the hunter', canvas.width / 2, canvas.height / 2);

    ctx.font = '22px Arial';
    ctx.fillStyle = 'rgba(180, 220, 255, 0.7)';
    ctx.fillText('Move with Arrow Keys / WASD or drag on screen', canvas.width / 2, canvas.height / 2 + 60);

    ctx.fillStyle = 'white';
    ctx.font = '28px Arial';
    ctx.fillText('Press SPACE or tap to start', canvas.width / 2, canvas.height / 2 + 120);

    ctx.textAlign = 'left';
}

function drawParticles() {
    particles.forEach(p => {
        p.y -= p.speedY;
        
        if (p.y < 0) {
            p.y = canvas.height;
            p.x = Math.random() * canvas.width;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(150, 180, 255, ${p.opacity})`;
        ctx.fill();
    });
}

function drawTrail() {
    ghostTrail.forEach((pos, index) => {
        const opacity = (index / ghostTrail.length) * 0.3; 
        const size = (index / ghostTrail.length) * ghost.size;
        
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200, 220, 255, ${opacity})`;
        ctx.fill();
    });
}
function drawBackground() {
    ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
}

function gameLoop() {
    drawBackground();

    drawParticles();

    if (!gameStarted) {
    drawStartScreen();   // drawSouls() removed here
} else if (gameOver) {
    drawGameOver();
} else {
    moveGhost();
    moveEnemy();
    checkCollision();
    checkEnemyCollision();
    drawTrail();
    drawGhost();
    drawSouls();
    drawEnemy();
    drawScore();
    drawJoystick();
}

    requestAnimationFrame(gameLoop);
}

gameLoop();
