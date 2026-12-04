// HUD: as informações que ficam fora do canvas, no HTML (vidas, pontos...).

const livesElement = document.getElementById("lives");
const scoreElement = document.getElementById("score");
const highScoreElement = document.getElementById("high-score");
const waveElement = document.getElementById("wave");

// Pontos aparecem sempre com 4 dígitos: 0, 30 e 1250 viram 0000, 0030 e 1250
function formatScore(value) {
    return String(value).padStart(4, "0");
}

// Mostra a quantidade de vidas no painel
export function updateLives(lives) {
    livesElement.textContent = lives;
}

// Mostra a pontuação atual
export function updateScore(score) {
    scoreElement.textContent = formatScore(score);
}

// Mostra o recorde
export function updateHighScore(highScore) {
    highScoreElement.textContent = formatScore(highScore);
}

// Mostra a fase atual
export function updateWave(wave) {
    waveElement.textContent = wave;
}
