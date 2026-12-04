import { CONFIG } from "./config.js";
import { Player } from "./entities/player.js";
import { Formation } from "./systems/formation.js";
import { findHitAlien, rectsOverlap } from "./systems/collision.js";
import { getAlienPoints, loadHighScore, saveHighScore } from "./systems/scoring.js";
import { getWaveStartY } from "./systems/waves.js";
import { updateLives, updateScore, updateHighScore } from "./ui/hud.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const startButton = document.getElementById("start-button");
const gameMessage = document.getElementById("game-message");

const player = new Player(canvas);
let wave = 1;
let formation = new Formation(getWaveStartY(wave));

// Passos de lógica restantes do aviso "FASE n" (a formação espera)
let transitionTimer = 0;

// Como no original, só pode haver um tiro do jogador na tela por vez
let projectile = null;

// Tiros dos alienígenas (pode haver vários ao mesmo tempo)
let enemyProjectiles = [];

let lives = CONFIG.PLAYER_LIVES;

let score = 0;
let highScore = loadHighScore();

// Soma pontos e, se passou do recorde, o recorde sobe junto e é guardado
function addScore(points) {
    score += points;
    updateScore(score);

    if (score > highScore) {
        highScore = score;
        updateHighScore(highScore);
        saveHighScore(highScore);
    }
}

let gameRunning = false;

// Tempo fixo: a lógica do jogo roda sempre a CONFIG.FPS passos por segundo,
// em qualquer monitor (60, 120, 144 Hz...).
const STEP_MS = 1000 / CONFIG.FPS;

// Limite de tempo por quadro: se a aba ficou em segundo plano, não tentamos
// "recuperar" todo o tempo perdido de uma vez.
const MAX_FRAME_MS = 100;

let lastTime = 0;       // instante do quadro anterior
let accumulator = 0;    // tempo acumulado que ainda não virou passo de lógica

// Pinta o fundo preto (chamada a cada quadro)
function clearScreen() {
    ctx.fillStyle = CONFIG.BACKGROUND;
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
}

// Tela mostrada antes de apertar START
function drawWaitingScreen() {
    clearScreen();

    ctx.fillStyle = CONFIG.PLAYER_COLOR;
    ctx.font = "14px monospace";
    ctx.textAlign = "center";

    ctx.fillText("SPACE INVADERS", CONFIG.WIDTH / 2, 80);
    ctx.fillText("AGUARDANDO INÍCIO...", CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2);
}

// Tela de fim de jogo (provisória: o menu de verdade vem numa etapa futura)
function drawGameOver() {
    ctx.fillStyle = CONFIG.PLAYER_COLOR;
    ctx.textAlign = "center";

    ctx.font = "28px monospace";
    ctx.fillText("GAME OVER", CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2);

    ctx.font = "12px monospace";
    ctx.fillText(
        "APERTE F5 PARA JOGAR DE NOVO",
        CONFIG.WIDTH / 2,
        CONFIG.HEIGHT / 2 + 30
    );
}

// Atualiza os tiros dos alienígenas: criar, mover, acertar a nave
function updateEnemyProjectiles() {
    const newShot = formation.tryShoot(enemyProjectiles.length);

    if (newShot) {
        enemyProjectiles.push(newShot);
    }

    for (const shot of enemyProjectiles) {
        shot.update();

        if (rectsOverlap(shot, player)) {
            lives--;
            updateLives(lives);
            shot.used = true;
        }
    }

    // Mantém só os tiros que ainda estão na tela e não acertaram a nave
    enemyProjectiles = enemyProjectiles.filter(
        (shot) => !shot.used && !shot.isOffScreen()
    );

    if (lives <= 0) {
        gameRunning = false;
    }
}

// Começa a próxima fase: formação nova, mais baixa, e tiros limpos
function startNextWave() {
    wave++;

    formation = new Formation(getWaveStartY(wave));
    projectile = null;
    enemyProjectiles = [];

    transitionTimer = CONFIG.WAVE_BANNER_STEPS;
}

// Lógica: muda o estado do jogo
function update() {
    player.update();

    // Entre fases só a nave se mexe, enquanto o aviso aparece
    if (transitionTimer > 0) {
        transitionTimer--;
        return;
    }

    formation.update();

    // Os alienígenas chegaram à altura da nave: invasão, fim de jogo
    if (formation.hasInvaded(player.y)) {
        lives = 0;
        updateLives(lives);
        gameRunning = false;
        return;
    }

    updateEnemyProjectiles();

    if (projectile) {
        projectile.update();

        if (projectile.isOffScreen()) {
            // Tiro saiu pelo topo: libera para um novo disparo
            projectile = null;
        } else {
            // Tiro acertou um alienígena: ele some e o tiro também
            const hitAlien = findHitAlien(projectile, formation.aliens);

            if (hitAlien) {
                hitAlien.alive = false;
                projectile = null;
                addScore(getAlienPoints(hitAlien));
            }
        }
    }

    // Todos os alienígenas destruídos: próxima fase
    if (formation.getAlive().length === 0) {
        startNextWave();
    }
}

// Visual: desenha o estado atual
function draw() {
    clearScreen();

    formation.draw(ctx);
    player.draw(ctx);

    for (const shot of enemyProjectiles) {
        shot.draw(ctx);
    }

    if (projectile) {
        projectile.draw(ctx);
    }

    // Fase atual, num canto
    ctx.fillStyle = CONFIG.PLAYER_COLOR;
    ctx.textAlign = "left";
    ctx.font = "12px monospace";
    ctx.fillText(`FASE ${wave}`, 8, CONFIG.HEIGHT - 8);

    // Aviso no início de cada fase
    if (transitionTimer > 0) {
        ctx.textAlign = "center";
        ctx.font = "24px monospace";
        ctx.fillText(`FASE ${wave}`, CONFIG.WIDTH / 2, 340);
    }
}

// Game Loop: roda uma vez por quadro enquanto o jogo estiver ativo
// timestamp: o instante (em ms) que o navegador entrega a cada quadro
function gameLoop(timestamp) {
    if (!gameRunning) return;

    // No primeiro quadro ainda não há "quadro anterior"
    if (lastTime === 0) {
        lastTime = timestamp;
    }

    // Soma o tempo que passou desde o quadro anterior
    accumulator += Math.min(timestamp - lastTime, MAX_FRAME_MS);
    lastTime = timestamp;

    // Roda a lógica quantas vezes o tempo acumulado pedir:
    // 60 Hz: 1 passo por quadro; 144 Hz: às vezes nenhum; 30 Hz: 2.
    while (accumulator >= STEP_MS && gameRunning) {
        update();
        accumulator -= STEP_MS;
    }

    // O desenho acontece uma vez por quadro, como antes
    draw();

    // Perdeu a última vida: o loop para e aparece o fim de jogo
    if (!gameRunning) {
        drawGameOver();
        return;
    }

    requestAnimationFrame(gameLoop);
}

function startGame() {
    if (gameRunning) return;

    gameRunning = true;
    gameMessage.style.display = "none";

    console.log("Space Invaders iniciado!");

    // Zera o relógio para o primeiro quadro não herdar tempo de antes
    lastTime = 0;
    accumulator = 0;

    // A primeira fase também começa com o aviso
    transitionTimer = CONFIG.WAVE_BANNER_STEPS;

    requestAnimationFrame(gameLoop);
}

// Teclado: só liga e desliga as flags da nave
document.addEventListener("keydown", (event) => {
    if (event.code === "ArrowLeft" || event.code === "KeyA") {
        player.movingLeft = true;
        event.preventDefault();
    }

    if (event.code === "ArrowRight" || event.code === "KeyD") {
        player.movingRight = true;
        event.preventDefault();
    }

    if (event.code === "Space") {
        event.preventDefault();

        // Só atira com o jogo ativo, sem aviso de fase e sem outro tiro na tela
        if (gameRunning && transitionTimer === 0 && !projectile) {
            projectile = player.shoot();
        }
    }
});

document.addEventListener("keyup", (event) => {
    if (event.code === "ArrowLeft" || event.code === "KeyA") {
        player.movingLeft = false;
    }

    if (event.code === "ArrowRight" || event.code === "KeyD") {
        player.movingRight = false;
    }
});

// Mostra no painel os valores iniciais (o recorde vem do navegador)
updateScore(score);
updateHighScore(highScore);
updateLives(lives);

startButton.addEventListener("click", startGame);

drawWaitingScreen();
