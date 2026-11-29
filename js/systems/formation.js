import { CONFIG } from "../config.js";
import { Alien } from "../entities/alien.js";

// Tipo de alienígena de cada linha, de cima para baixo (como no original):
// 1 linha de lulas, 2 de caranguejos e 2 de polvos.
const ROW_TYPES = [0, 1, 1, 2, 2];

// Cria a formação: uma lista com todos os alienígenas em grade.
export function createFormation() {
    const aliens = [];

    for (let row = 0; row < CONFIG.ALIEN_ROWS; row++) {
        for (let col = 0; col < CONFIG.ALIEN_COLUMNS; col++) {
            const alien = new Alien(0, 0, ROW_TYPES[row]);

            // Cada alienígena fica centralizado na sua célula da grade
            const cellX = CONFIG.ALIEN_START_X + col * CONFIG.ALIEN_CELL_WIDTH;
            const cellY = CONFIG.ALIEN_START_Y + row * CONFIG.ALIEN_CELL_HEIGHT;

            alien.x = cellX + (CONFIG.ALIEN_CELL_WIDTH - alien.width) / 2;
            alien.y = cellY;

            aliens.push(alien);
        }
    }

    return aliens;
}
