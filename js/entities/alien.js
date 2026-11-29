import { CONFIG } from "../config.js";

// Desenhos dos alienígenas: cada string é uma linha, "1" = pixel aceso.
// Tipo 0: lula (8x8), tipo 1: caranguejo (11x8), tipo 2: polvo (12x8).
// Cada tipo tem 2 quadros de animação; a formação alterna entre eles
// a cada passo, o que dá a impressão de que os alienígenas "andam".
const SPRITES = [
    [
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
            "00011000",
            "00111100",
            "01111110",
            "11011011",
            "11111111",
            "01011010",
            "10000001",
            "01000010"
        ]
    ],
    [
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
            "00100000100",
            "10010001001",
            "10111111101",
            "11101110111",
            "11111111111",
            "01111111110",
            "00100000100",
            "01000000010"
        ]
    ],
    [
        [
            "000011110000",
            "011111111110",
            "111111111111",
            "111001100111",
            "111111111111",
            "000110011000",
            "001101101100",
            "110000000011"
        ],
        [
            "000011110000",
            "011111111110",
            "111111111111",
            "111001100111",
            "111111111111",
            "001110011100",
            "011001100110",
            "001100001100"
        ]
    ]
];

// Alienígena: guarda posição e tipo, e sabe se desenhar.
export class Alien {
    constructor(x, y, type) {
        this.type = type;
        this.frames = SPRITES[type];

        // Cada pixel do desenho vira um quadrado de ALIEN_SCALE x ALIEN_SCALE
        // (os dois quadros têm o mesmo tamanho, então medimos o primeiro)
        this.width = this.frames[0][0].length * CONFIG.ALIEN_SCALE;
        this.height = this.frames[0].length * CONFIG.ALIEN_SCALE;

        // (x, y) é o canto superior esquerdo
        this.x = x;
        this.y = y;

        this.alive = true;
    }

    // frame: 0 ou 1, o quadro de animação a desenhar
    draw(ctx, frame = 0) {
        const scale = CONFIG.ALIEN_SCALE;
        const sprite = this.frames[frame];

        ctx.fillStyle = CONFIG.ALIEN_COLOR;

        for (let row = 0; row < sprite.length; row++) {
            for (let col = 0; col < sprite[row].length; col++) {
                if (sprite[row][col] === "1") {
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
