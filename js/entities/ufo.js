import { CONFIG } from "../config.js";

// Desenho do disco voador: cada string é uma linha, "1" = pixel aceso.
const SPRITE = [
    "0000011111100000",
    "0001111111111000",
    "0011111111111100",
    "0110110110110110",
    "1111111111111111",
    "0011100110011100",
    "0001000000001000"
];

const SCALE = 2;

// UFO: atravessa o topo da tela e vale pontos bônus.
// direction: 1 = vem da esquerda, -1 = vem da direita.
export class Ufo {
    constructor(direction = 1) {
        this.direction = direction;

        this.width = SPRITE[0].length * SCALE;
        this.height = SPRITE.length * SCALE;

        // Começa totalmente fora da tela, do lado de onde vem
        this.x = direction === 1 ? -this.width : CONFIG.WIDTH;
        this.y = CONFIG.UFO_Y;

        this.speed = CONFIG.UFO_SPEED;

        // Pontos sorteados quando o disco aparece
        this.points = CONFIG.UFO_POINTS[
            Math.floor(Math.random() * CONFIG.UFO_POINTS.length)
        ];

        // Passos desde que apareceu (usado para o som)
        this.age = 0;
    }

    update() {
        this.x += this.speed * this.direction;
        this.age++;
    }

    // Verdadeiro quando saiu completamente pelo lado oposto
    isOffScreen() {
        return this.direction === 1
            ? this.x > CONFIG.WIDTH
            : this.x + this.width < 0;
    }

    draw(ctx) {
        ctx.fillStyle = CONFIG.UFO_COLOR;

        for (let row = 0; row < SPRITE.length; row++) {
            for (let col = 0; col < SPRITE[row].length; col++) {
                if (SPRITE[row][col] === "1") {
                    ctx.fillRect(
                        this.x + col * SCALE,
                        this.y + row * SCALE,
                        SCALE,
                        SCALE
                    );
                }
            }
        }
    }
}
