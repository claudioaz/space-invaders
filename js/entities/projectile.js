import { CONFIG } from "../config.js";

// Projétil: usado pela nave (sobe) e pelos alienígenas (desce).
// direction: -1 = para cima, 1 = para baixo.
export class Projectile {
    constructor(
        x,
        y,
        direction = -1,
        color = CONFIG.PROJECTILE_COLOR,
        speed = CONFIG.PROJECTILE_SPEED
    ) {
        this.width = CONFIG.PROJECTILE_WIDTH;
        this.height = CONFIG.PROJECTILE_HEIGHT;

        // (x, y) é o canto superior esquerdo do tiro
        this.x = x;
        this.y = y;

        this.direction = direction;
        this.color = color;
        this.speed = speed;
    }

    // Move o tiro a cada quadro, na direção dele
    update() {
        this.y += this.speed * this.direction;
    }

    // Verdadeiro quando o tiro saiu completamente do canvas (topo ou base)
    isOffScreen() {
        return this.y + this.height < 0 || this.y > CONFIG.HEIGHT;
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
}
