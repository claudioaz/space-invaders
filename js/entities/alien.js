import { CONFIG } from "../config.js";

// Desenhos dos alienígenas: cada string é uma linha, "1" = pixel aceso.
// Tipo 0: lula (8x8), tipo 1: caranguejo (11x8), tipo 2: polvo (12x8).
const SPRITES = [
    [
        "00011000",
        "00111100",
        "01111110",
        "11011011",
        "11111111",
        "00100100",
        "01011010",
        "10100101"
    ],
    [
        "00100000100",
        "00010001000",
        "00111111100",
        "01101110110",
        "11111111111",
        "10111111101",
        "10100000101",
        "00011011000"
    ],
    [
        "000011110000",
        "011111111110",
        "111111111111",
        "111001100111",
        "111111111111",
        "000110011000",
        "001101101100",
        "110000000011"
    ]
];

// Alienígena: guarda posição e tipo, e sabe se desenhar.
export class Alien {
    constructor(x, y, type) {
        this.type = type;
        this.sprite = SPRITES[type];

        // Cada pixel do desenho vira um quadrado de ALIEN_SCALE x ALIEN_SCALE
        this.width = this.sprite[0].length * CONFIG.ALIEN_SCALE;
        this.height = this.sprite.length * CONFIG.ALIEN_SCALE;

        // (x, y) é o canto superior esquerdo
        this.x = x;
        this.y = y;

        this.alive = true;
    }

    draw(ctx) {
        const scale = CONFIG.ALIEN_SCALE;

        ctx.fillStyle = CONFIG.ALIEN_COLOR;

        for (let row = 0; row < this.sprite.length; row++) {
            for (let col = 0; col < this.sprite[row].length; col++) {
                if (this.sprite[row][col] === "1") {
                    ctx.fillRect(
                        this.x + col * scale,
                        this.y + row * scale,
                        scale,
                        scale
                    );
                }
            }
        }
    }
}
