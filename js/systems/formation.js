import { CONFIG } from "../config.js";
import { Alien } from "../entities/alien.js";
import { Projectile } from "../entities/projectile.js";
import { getWaveSettings } from "./waves.js";

// Tipo de alienígena de cada linha, de cima para baixo (como no original):
// 1 linha de lulas, 2 de caranguejos e polvos nas demais. A sexta linha
// (que aparece nas fases mais avançadas) também é de polvos.
const ROW_TYPES = [0, 1, 1, 2, 2, 2];

// Cria todos os alienígenas em grade e devolve a lista.
// startY: altura da primeira linha (cada fase começa mais baixa).
// rows: quantas linhas a formação tem nesta fase.
function createAliens(startY, rows) {
    const aliens = [];

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < CONFIG.ALIEN_COLUMNS; col++) {
            const alien = new Alien(0, 0, ROW_TYPES[row]);

            // Guardamos a posição na grade para saber quem está na frente
            alien.row = row;
            alien.column = col;

            // Cada alienígena fica centralizado na sua célula da grade
            const cellX = CONFIG.ALIEN_START_X + col * CONFIG.ALIEN_CELL_WIDTH;
            const cellY = startY + row * CONFIG.ALIEN_CELL_HEIGHT;

            alien.x = cellX + (CONFIG.ALIEN_CELL_WIDTH - alien.width) / 2;
            alien.y = cellY;

            aliens.push(alien);
        }
    }

    return aliens;
}

// Formação: o grupo de alienígenas que se move junto, como no original.
// Ela não anda a cada quadro: anda em "passos", um de cada vez, e o
// intervalo entre os passos diminui quando restam menos alienígenas
// e também a cada fase.
export class Formation {
    constructor(startY = CONFIG.ALIEN_START_Y, wave = 1) {
        this.settings = getWaveSettings(wave);
        this.aliens = createAliens(startY, this.settings.rows);

        this.direction = 1;   // 1 = direita, -1 = esquerda
        this.frame = 0;       // quadro de animação atual (0 ou 1)
        this.timer = 0;       // quadros contados desde o último passo
    }

    // Alienígenas que ainda não foram atingidos
    getAlive() {
        return this.aliens.filter((alien) => alien.alive);
    }

    // Verdadeiro se algum alienígena vivo já chegou à altura limitY
    // (usado para saber se eles invadiram a posição da nave).
    hasInvaded(limitY) {
        return this.getAlive().some((alien) => alien.y + alien.height >= limitY);
    }

    // Alienígenas que podem atirar: só o da frente (o mais baixo vivo)
    // de cada coluna, para que ninguém atire através de outro alienígena.
    getShooters() {
        const front = new Map();

        for (const alien of this.getAlive()) {
            const current = front.get(alien.column);

            if (!current || alien.row > current.row) {
                front.set(alien.column, alien);
            }
        }

        return [...front.values()];
    }

    // Chamada a cada quadro: às vezes devolve um tiro novo, ou null.
    // activeShots = quantos tiros inimigos já estão na tela.
    tryShoot(activeShots) {
        if (activeShots >= this.settings.maxShots) return null;
        if (Math.random() > this.settings.fireChance) return null;

        const shooters = this.getShooters();

        if (shooters.length === 0) return null;

        // Sorteia um dos alienígenas da frente
        const shooter = shooters[Math.floor(Math.random() * shooters.length)];

        // O tiro sai do centro da base do alienígena
        const x = Math.round(
            shooter.x + (shooter.width - CONFIG.PROJECTILE_WIDTH) / 2
        );
        const y = shooter.y + shooter.height;

        return new Projectile(
            x,
            y,
            1,
            CONFIG.ENEMY_PROJECTILE_COLOR,
            this.settings.shotSpeed
        );
    }

    // Quadros de espera entre um passo e o próximo:
    // quanto menos alienígenas, menor a espera, e mais rápido o grupo anda.
    // Fases mais altas multiplicam a espera por um fator menor que 1.
    getStepInterval(aliveCount) {
        return Math.max(
            CONFIG.FORMATION_MIN_INTERVAL,
            Math.round(
                aliveCount *
                CONFIG.FORMATION_FRAMES_PER_ALIEN *
                this.settings.speedFactor
            )
        );
    }

    // Chamada a cada quadro do jogo.
    // Devolve true no quadro em que a formação deu um passo (para o som).
    update() {
        const alive = this.getAlive();

        if (alive.length === 0) return false;

        this.timer++;

        if (this.timer < this.getStepInterval(alive.length)) return false;

        this.timer = 0;
        this.step(alive);

        return true;
    }

    // Um passo do grupo: anda de lado ou, na borda, desce e inverte
    step(alive) {
        const margin = CONFIG.FORMATION_EDGE_MARGIN;
        const stepX = CONFIG.FORMATION_STEP_X * this.direction;

        // Posição do alienígena mais à esquerda e do mais à direita
        const left = Math.min(...alive.map((a) => a.x));
        const right = Math.max(...alive.map((a) => a.x + a.width));

        const hitsEdge =
            right + stepX > CONFIG.WIDTH - margin ||
            left + stepX < margin;

        if (hitsEdge) {
            // Em vez de andar de lado, desce e passa a ir para o outro lado
            for (const alien of alive) {
                alien.y += CONFIG.FORMATION_STEP_DOWN;
            }

            this.direction *= -1;
        } else {
            for (const alien of alive) {
                alien.x += stepX;
            }
        }

        // Alterna o desenho a cada passo
        this.frame = 1 - this.frame;
    }

    draw(ctx) {
        for (const alien of this.aliens) {
            if (alien.alive) {
                alien.draw(ctx, this.frame);
            }
        }
    }
}
