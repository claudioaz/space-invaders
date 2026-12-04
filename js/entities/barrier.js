import { CONFIG } from "../config.js";
import { rectsOverlap } from "../systems/collision.js";

// Barreira de proteção: uma grade de células pequenas. Cada impacto
// apaga um buraco irregular, então a barreira some aos poucos.

const COLUMNS = 22;
const ROWS = 16;
const CELL = CONFIG.BARRIER_CELL_SIZE;

// Formato clássico: cantos de cima cortados e um arco embaixo
function isSolid(row, col) {
    if (row < 3) {
        const cut = 3 - row;

        if (col < cut || col >= COLUMNS - cut) return false;
    }

    if (row >= 13) {
        const grow = row - 13;

        if (col >= 8 - grow && col < 14 + grow) return false;
    }

    return true;
}

function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}

export class Barrier {
    constructor(x, y) {
        // (x, y) é o canto superior esquerdo
        this.x = x;
        this.y = y;

        this.width = COLUMNS * CELL;
        this.height = ROWS * CELL;

        // 1 = célula inteira, 0 = destruída
        this.cells = new Uint8Array(COLUMNS * ROWS);
        this.remaining = 0;

        for (let row = 0; row < ROWS; row++) {
            for (let col = 0; col < COLUMNS; col++) {
                if (isSolid(row, col)) {
                    this.cells[row * COLUMNS + col] = 1;
                    this.remaining++;
                }
            }
        }
    }

    destroyCell(row, col) {
        if (row < 0 || row >= ROWS || col < 0 || col >= COLUMNS) return;

        const index = row * COLUMNS + col;

        if (this.cells[index]) {
            this.cells[index] = 0;
            this.remaining--;
        }
    }

    // Intervalo de células cobertas por um retângulo (já limitado à grade)
    cellRange(rect) {
        return {
            col0: clamp(Math.floor((rect.x - this.x) / CELL), 0, COLUMNS - 1),
            col1: clamp(Math.floor((rect.x + rect.width - 1 - this.x) / CELL), 0, COLUMNS - 1),
            row0: clamp(Math.floor((rect.y - this.y) / CELL), 0, ROWS - 1),
            row1: clamp(Math.floor((rect.y + rect.height - 1 - this.y) / CELL), 0, ROWS - 1)
        };
    }

    // Tenta acertar a barreira com um tiro. Se acertar, abre uma cratera e
    // devolve true (o tiro deve ser descartado por quem chamou).
    hit(shot) {
        if (this.remaining === 0 || !rectsOverlap(shot, this)) return false;

        const { col0, col1, row0, row1 } = this.cellRange(shot);

        // O tiro bate primeiro na célula do lado de onde ele vem:
        // o da nave sobe (começa por baixo), o inimigo desce (começa por cima).
        const goingUp = shot.direction < 0;

        for (let i = 0; i <= row1 - row0; i++) {
            const row = goingUp ? row1 - i : row0 + i;

            for (let col = col0; col <= col1; col++) {
                if (this.cells[row * COLUMNS + col]) {
                    this.erode(row, col);
                    return true;
                }
            }
        }

        return false;
    }

    // Cratera: o centro sempre some; a borda some só em parte (irregular)
    erode(centerRow, centerCol) {
        const radius = CONFIG.BARRIER_DAMAGE_RADIUS;

        for (let dr = -radius; dr <= radius; dr++) {
            for (let dc = -radius; dc <= radius; dc++) {
                const distance = Math.hypot(dr, dc);

                if (distance <= 1.5 || (distance <= radius && Math.random() < 0.55)) {
                    this.destroyCell(centerRow + dr, centerCol + dc);
                }
            }
        }
    }

    // Apaga tudo que um retângulo (ex.: um alienígena) encosta
    eraseRect(rect) {
        if (this.remaining === 0 || !rectsOverlap(rect, this)) return;

        const { col0, col1, row0, row1 } = this.cellRange(rect);

        for (let row = row0; row <= row1; row++) {
            for (let col = col0; col <= col1; col++) {
                this.destroyCell(row, col);
            }
        }
    }

    draw(ctx) {
        if (this.remaining === 0) return;

        ctx.fillStyle = CONFIG.BARRIER_COLOR;

        // Desenha trechos contínuos de cada linha com um só retângulo
        for (let row = 0; row < ROWS; row++) {
            let runStart = -1;

            for (let col = 0; col <= COLUMNS; col++) {
                const solid = col < COLUMNS && this.cells[row * COLUMNS + col] === 1;

                if (solid && runStart === -1) {
                    runStart = col;
                } else if (!solid && runStart !== -1) {
                    ctx.fillRect(
                        this.x + runStart * CELL,
                        this.y + row * CELL,
                        (col - runStart) * CELL,
                        CELL
                    );
                    runStart = -1;
                }
            }
        }
    }
}

// Cria as barreiras espalhadas igualmente entre as laterais do canvas
export function createBarriers() {
    const count = CONFIG.BARRIER_COUNT;
    const barrierWidth = COLUMNS * CELL;
    const gap = (CONFIG.WIDTH - count * barrierWidth) / (count + 1);
    const barriers = [];

    for (let i = 0; i < count; i++) {
        const x = Math.round(gap + i * (barrierWidth + gap));

        barriers.push(new Barrier(x, CONFIG.BARRIER_Y));
    }

    return barriers;
}
