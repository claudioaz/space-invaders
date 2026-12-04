import { CONFIG } from "../config.js";
import { Projectile } from "./projectile.js";

// Nave do jogador: guarda posição, lê o estado dos controles
// e sabe se mover e se desenhar. Não conhece teclado nem loop.
export class Player {
    constructor(canvas) {
        this.canvas = canvas;

        this.width = CONFIG.PLAYER_WIDTH;
        this.height = CONFIG.PLAYER_HEIGHT;

        // Centralizada na horizontal, perto da base do canvas
        this.x = (canvas.width - this.width) / 2;
        this.y = canvas.height - this.height - CONFIG.PLAYER_BOTTOM_MARGIN;

        this.speed = CONFIG.PLAYER_SPEED;

        // Estado dos controles (ligado/desligado por quem controla a nave)
        this.movingLeft = false;
        this.movingRight = false;

        // Passos restantes de invulnerabilidade (0 = pode ser atingida)
        this.invulnerableSteps = 0;
    }

    // Volta ao centro e remove a invulnerabilidade (início de uma partida).
    // Os controles não são mexidos: se uma tecla estiver pressionada, continua valendo.
    reset() {
        this.x = (this.canvas.width - this.width) / 2;
        this.invulnerableSteps = 0;
    }

    isInvulnerable() {
        return this.invulnerableSteps > 0;
    }

    // Chamada quando a nave é atingida: começa o período de proteção
    hit() {
        this.invulnerableSteps = CONFIG.PLAYER_INVULNERABLE_STEPS;
    }

    // Atualiza a posição a cada quadro
    update() {
        if (this.movingLeft) {
            this.x -= this.speed;
        }

        if (this.movingRight) {
            this.x += this.speed;
        }

        // Impede a nave de sair da tela
        if (this.x < 0) {
            this.x = 0;
        }

        if (this.x + this.width > this.canvas.width) {
            this.x = this.canvas.width - this.width;
        }

        if (this.invulnerableSteps > 0) {
            this.invulnerableSteps--;
        }
    }

    // Cria um projétil saindo do canhão (centro da nave, no topo)
    shoot() {
        // Math.round evita meio pixel, que deixaria o tiro borrado
        const x = Math.round(this.x + (this.width - CONFIG.PROJECTILE_WIDTH) / 2);
        return new Projectile(x, this.y);
    }

    // Desenha a nave com retângulos (pixel art simples).
    // Enquanto está invulnerável, pisca (some e aparece a cada 6 passos).
    draw(ctx) {
        if (this.isInvulnerable() && Math.floor(this.invulnerableSteps / 6) % 2 === 0) {
            return;
        }

        ctx.fillStyle = CONFIG.PLAYER_COLOR;

        // Canhão
        ctx.fillRect(this.x + 18, this.y, 4, 5);

        // Torre
        ctx.fillRect(this.x + 14, this.y + 5, 12, 5);

        // Corpo
        ctx.fillRect(this.x + 4, this.y + 10, 32, 6);

        // Base
        ctx.fillRect(this.x, this.y + 16, 40, 8);
    }
}
