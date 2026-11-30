// HUD: as informações que ficam fora do canvas, no HTML (vidas, pontos...).

const livesElement = document.getElementById("lives");

// Mostra a quantidade de vidas no painel
export function updateLives(lives) {
    livesElement.textContent = lives;
}
