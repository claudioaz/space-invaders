import { CONFIG } from "./config.js";
import { Player } from "./entities/player.js";
import { Ufo } from "./entities/ufo.js";
import { createBarriers } from "./entities/barrier.js";
import { Formation } from "./systems/formation.js";
import { findHitAlien, rectsOverlap } from "./systems/collision.js";
import { getAlienPoints, loadHighScore, saveHighScore } from "./systems/scoring.js";
import { getWaveStartY } from "./systems/waves.js";
import { isMuted, playSound, toggleMute, unlockAudio } from "./systems/audio.js";
import { updateLives, updateScore, updateHighScore, updateWave } from "./ui/hud.js";
import { initControls } from "./ui/controls.js";
import { hideMenu, showMenu } from "./ui/menu.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

// Estados do jogo: menu inicial, jogando, pausado e fim de jogo
const STATE = {
    MENU: "menu",
    PLAYING: "playing",
    PAUSED: "paused",
    GAME_OVER: "gameover"
};

let state = STATE.MENU;

const player = new Player(canvas);

let wave = 1;
let formation;

// Passos de lógica restantes do aviso "FASE n" (a formação espera)
let transitionTimer = 0;

// Como no original, só pode haver um tiro do jogador na tela por vez
let projectile = null;

// Tiros dos alienígenas (pode haver vários ao mesmo tempo)
let enemyProjectiles = [];

// Barreiras: criadas a cada partida (não a cada fase)
let barriers = [];

// UFO atual (ou null) e passos até o próximo poder aparecer
let ufo = null;
let ufoTimer = 0;

// Efeitos visuais curtos (pontos do UFO): { text, x, y, timer }
let effects = [];

let lives = CONFIG.PLAYER_LIVES;

let score = 0;
let highScore = loadHighScore();

// Recorde no começo da partida, para saber se o jogador o superou
let highScoreAtStart = highScore;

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

// Tempo fixo: a lógica do jogo roda sempre a CONFIG.FPS passos por segundo,
// em qualquer monitor (60, 120, 144 Hz...).
const STEP_MS = 1000 / CONFIG.FPS;

// Limite de tempo por quadro: se a aba ficou em segundo plano, não tentamos
// "recuperar" todo o tempo perdido de uma vez.
const MAX_FRAME_MS = 100;

let lastTime = 0;       // instante do quadro anterior
let accumulator = 0;    // tempo acumulado que ainda não virou passo de lógica
let loopId = 0;         // id do requestAnimationFrame atual

// Sorteia quantos passos esperar até o próximo UFO
function randomUfoInterval() {
    const { UFO_MIN_INTERVAL, UFO_MAX_INTERVAL } = CONFIG;

    return UFO_MIN_INTERVAL + Math.floor(Math.random() * (UFO_MAX_INTERVAL - UFO_MIN_INTERVAL));
}

// Pinta o fundo preto (chamada a cada quadro)
function clearScreen() {
    ctx.fillStyle = CONFIG.BACKGROUND;
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
}

// Deixa tudo pronto para uma partida nova: limpa o estado da anterior
function resetGame() {
    score = 0;
    lives = CONFIG.PLAYER_LIVES;
    wave = 1;
    highScoreAtStart = highScore;

    formation = new Formation(getWaveStartY(wave), wave);
    barriers = createBarriers();

    projectile = null;
    enemyProjectiles = [];
    effects = [];

    ufo = null;
    ufoTimer = randomUfoInterval();

    // A primeira fase também começa com o aviso
    transitionTimer = CONFIG.WAVE_BANNER_STEPS;

    player.reset();

    updateScore(score);
    updateHighScore(highScore);
    updateLives(lives);
    updateWave(wave);
}

// Começa a próxima fase: formação nova (mais baixa e mais difícil), tiros
// limpos. Pontos, vidas e barreiras continuam como estão.
function startNextWave() {
    wave++;

    formation = new Formation(getWaveStartY(wave), wave);
    projectile = null;
    enemyProjectiles = [];

    ufo = null;
    ufoTimer = randomUfoInterval();

    transitionTimer = CONFIG.WAVE_BANNER_STEPS;

    updateWave(wave);
    playSound("wave");
}

// Termina a partida e mostra a tela de Game Over
function endGame() {
    if (state !== STATE.PLAYING) return;

    state = STATE.GAME_OVER;
    cancelAnimationFrame(loopId);

    playSound("gameOver");
    draw();

    const lines = [`PONTUAÇÃO: ${String(score).padStart(4, "0")}`, `FASE: ${wave}`];

    if (score > highScoreAtStart) {
        lines.push("NOVO RECORDE!");
    }

    showMenu({
        title: "GAME OVER",
        text: lines.join("\n"),
        buttonLabel: "JOGAR DE NOVO",
        translucent: true,
        confirm: startGame
    });
}

// A nave foi atingida: perde uma vida e fica protegida por um tempo
function hitPlayer() {
    lives--;
    updateLives(lives);

    playSound("playerHit");
    player.hit();

    // Limpa os tiros inimigos para o jogador respirar
    enemyProjectiles = [];

    if (lives <= 0) {
        endGame();
    }
}

// Tenta acertar alguma barreira com o tiro. Verdadeiro se acertou.
function damageBarriers(shot) {
    for (const barrier of barriers) {
        if (barrier.hit(shot)) {
            return true;
        }
    }

    return false;
}

// Atualiza os tiros dos alienígenas: criar, mover, bater em barreira ou na nave
function updateEnemyProjectiles() {
    const newShot = formation.tryShoot(enemyProjectiles.length);

    if (newShot) {
        enemyProjectiles.push(newShot);
    }

    let playerWasHit = false;

    for (const shot of enemyProjectiles) {
        shot.update();

        if (damageBarriers(shot)) {
            shot.used = true;
            continue;
        }

        // Durante a invulnerabilidade o tiro passa direto pela nave
        if (!player.isInvulnerable() && rectsOverlap(shot, player)) {
            shot.used = true;
            playerWasHit = true;
        }
    }

    // Mantém só os tiros que ainda estão na tela e não acertaram nada
    enemyProjectiles = enemyProjectiles.filter(
        (shot) => !shot.used && !shot.isOffScreen()
    );

    if (playerWasHit) {
        hitPlayer();
    }
}

// Move o tiro da nave e resolve o que ele acertou (no máximo UMA coisa)
function updatePlayerProjectile() {
    if (!projectile) return;

    projectile.update();

    if (projectile.isOffScreen()) {
        // Tiro saiu pelo topo: libera para um novo disparo
        projectile = null;
        return;
    }

    // Barreira (o tiro sobe e bate nelas antes dos alienígenas)
    if (damageBarriers(projectile)) {
        projectile = null;
        return;
    }

    // Tiro inimigo: os dois se anulam
    const hitShot = enemyProjectiles.find((shot) => rectsOverlap(projectile, shot));

    if (hitShot) {
        enemyProjectiles = enemyProjectiles.filter((shot) => shot !== hitShot);
        projectile = null;
        return;
    }

    // UFO
    if (ufo && rectsOverlap(projectile, ufo)) {
        destroyUfo();
        projectile = null;
        return;
    }

    // Alienígena: ele some e o tiro também
    const hitAlien = findHitAlien(projectile, formation.aliens);

    if (hitAlien) {
        hitAlien.alive = false;
        projectile = null;
        addScore(getAlienPoints(hitAlien));
        playSound("alienKilled");
    }
}

// UFO acertado: pontos bônus, aviso na tela e som
function destroyUfo() {
    addScore(ufo.points);

    effects.push({
        text: String(ufo.points),
        x: ufo.x + ufo.width / 2,
        y: ufo.y + ufo.height,
        timer: CONFIG.UFO_SCORE_POPUP_STEPS
    });

    playSound("ufoHit");

    ufo = null;
    ufoTimer = randomUfoInterval();
}

// Faz o UFO aparecer de tempos em tempos e atravessar a tela
function updateUfo() {
    if (ufo) {
        ufo.update();

        if (ufo.isOffScreen()) {
            ufo = null;
            ufoTimer = randomUfoInterval();
        } else if (ufo.age % 20 === 0) {
            playSound("ufo");
        }

        return;
    }

    if (ufoTimer > 0) {
        ufoTimer--;
        return;
    }

    // Como no original, com poucos alienígenas restantes o UFO não vem mais
    if (formation.getAlive().length >= CONFIG.UFO_MIN_ALIENS) {
        ufo = new Ufo(Math.random() < 0.5 ? 1 : -1);
    }
}

// Alienígena que desce até uma barreira a destrói por onde passa
function crushBarriers() {
    const alive = formation.getAlive();

    for (const barrier of barriers) {
        if (barrier.remaining === 0) continue;

        for (const alien of alive) {
            barrier.eraseRect(alien);
        }
    }
}

function updateEffects() {
    for (const effect of effects) {
        effect.timer--;
    }

    effects = effects.filter((effect) => effect.timer > 0);
}

// Lógica: muda o estado do jogo (um passo de 1/60 s)
function update() {
    player.update();
    updateEffects();

    // Entre fases só a nave se mexe, enquanto o aviso aparece
    if (transitionTimer > 0) {
        transitionTimer--;
        input.wantsToFire(); // descarta tiros pedidos durante o aviso
        return;
    }

    if (formation.update()) {
        playSound("step");
    }

    // Os alienígenas chegaram à altura da nave: invasão, fim de jogo
    if (formation.hasInvaded(player.y)) {
        lives = 0;
        updateLives(lives);
        endGame();
        return;
    }

    if (input.wantsToFire() && !projectile) {
        projectile = player.shoot();
        playSound("shoot");
    }

    updateEnemyProjectiles();

    if (state !== STATE.PLAYING) return;

    updatePlayerProjectile();
    updateUfo();
    crushBarriers();

    // Todos os alienígenas destruídos: próxima fase
    if (formation.getAlive().length === 0) {
        startNextWave();
    }
}

// Visual: desenha o estado atual
function draw() {
    clearScreen();

    // Linha do chão, logo abaixo da nave
    ctx.fillStyle = CONFIG.PLAYER_COLOR;
    ctx.fillRect(0, player.y + player.height + 4, CONFIG.WIDTH, 2);

    for (const barrier of barriers) {
        barrier.draw(ctx);
    }

    formation.draw(ctx);

    if (ufo) {
        ufo.draw(ctx);
    }

    player.draw(ctx);

    for (const shot of enemyProjectiles) {
        shot.draw(ctx);
    }

    if (projectile) {
        projectile.draw(ctx);
    }

    // Pontos do UFO que acabou de ser destruído
    ctx.fillStyle = CONFIG.UFO_COLOR;
    ctx.textAlign = "center";
    ctx.font = "14px monospace";

    for (const effect of effects) {
        ctx.fillText(effect.text, effect.x, effect.y);
    }

    // Fase atual, num canto
    ctx.fillStyle = CONFIG.PLAYER_COLOR;
    ctx.textAlign = "left";
    ctx.font = "12px monospace";
    ctx.fillText(`FASE ${wave}`, 8, CONFIG.HEIGHT - 8);

    if (isMuted()) {
        ctx.textAlign = "right";
        ctx.fillText("SOM OFF", CONFIG.WIDTH - 8, CONFIG.HEIGHT - 8);
    }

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
    if (state !== STATE.PLAYING) return;

    // No primeiro quadro ainda não há "quadro anterior"
    if (lastTime === 0) {
        lastTime = timestamp;
    }

    // Soma o tempo que passou desde o quadro anterior
    accumulator += Math.min(timestamp - lastTime, MAX_FRAME_MS);
    lastTime = timestamp;

    // Roda a lógica quantas vezes o tempo acumulado pedir:
    // 60 Hz: 1 passo por quadro; 144 Hz: às vezes nenhum; 30 Hz: 2.
    while (accumulator >= STEP_MS && state === STATE.PLAYING) {
        update();
        accumulator -= STEP_MS;
    }

    // O desenho acontece uma vez por quadro
    if (state === STATE.PLAYING) {
        draw();
        loopId = requestAnimationFrame(gameLoop);
    }
}

// Liga o loop do zero (sem herdar tempo de antes)
function startLoop() {
    cancelAnimationFrame(loopId);

    lastTime = 0;
    accumulator = 0;

    loopId = requestAnimationFrame(gameLoop);
}

function startGame() {
    if (state === STATE.PLAYING) return;

    unlockAudio();
    resetGame();
    hideMenu();

    state = STATE.PLAYING;

    playSound("wave");
    startLoop();
}

function pauseGame() {
    if (state !== STATE.PLAYING) return;

    state = STATE.PAUSED;
    cancelAnimationFrame(loopId);

    showMenu({
        title: "PAUSADO",
        text: "P OU ESC PARA CONTINUAR",
        buttonLabel: "CONTINUAR",
        translucent: true,
        confirm: resumeGame
    });
}

function resumeGame() {
    if (state !== STATE.PAUSED) return;

    hideMenu();

    state = STATE.PLAYING;
    startLoop();
}

function togglePause() {
    if (state === STATE.PLAYING) {
        pauseGame();
    } else if (state === STATE.PAUSED) {
        resumeGame();
    }
}

// Controles (teclado e toque)
const { input, releaseAll } = initControls({
    player,
    isPlaying: () => state === STATE.PLAYING,
    onPause: togglePause,
    onToggleMute: toggleMute
});

// Se o jogador troca de aba ou minimiza, o jogo pausa sozinho
document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        releaseAll();
        pauseGame();
    }
});

// Estado inicial: campo de jogo desenhado por trás do menu de início
resetGame();
draw();

showMenu({
    title: "SPACE INVADERS",
    text: "PREPARE-SE PARA A INVASÃO",
    buttonLabel: "START GAME",
    showHelp: true,
    confirm: startGame
});
