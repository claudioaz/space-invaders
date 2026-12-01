import { CONFIG } from "../config.js";

// Pontuação: quanto vale cada alienígena e como guardar o recorde.
// Este arquivo só calcula e guarda; quem mostra na tela é o hud.js.

// Chave usada para guardar o recorde no navegador (localStorage)
const HIGH_SCORE_KEY = "space-invaders-high-score";

// Pontos que um alienígena vale, de acordo com o tipo dele
export function getAlienPoints(alien) {
    return CONFIG.ALIEN_POINTS[alien.type];
}

// Lê o recorde guardado. Se não houver (ou o navegador bloquear), é 0.
export function loadHighScore() {
    try {
        const saved = Number(localStorage.getItem(HIGH_SCORE_KEY));

        return Number.isFinite(saved) && saved > 0 ? saved : 0;
    } catch {
        return 0;
    }
}

// Guarda o recorde. Se o navegador bloquear o armazenamento, o jogo
// continua funcionando; só não lembra do recorde na próxima vez.
export function saveHighScore(score) {
    try {
        localStorage.setItem(HIGH_SCORE_KEY, String(score));
    } catch {
        // sem armazenamento disponível: ignoramos
    }
}
