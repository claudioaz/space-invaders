import { CONFIG } from "../config.js";

// Fases (waves): cada fase começa com a formação um pouco mais baixa,
// como no original, e fica mais difícil de forma gradual. Depois de
// alguns níveis cada valor para num limite, para o jogo continuar possível.

// Altura (y) onde a formação começa na fase indicada (1, 2, 3...)
export function getWaveStartY(wave) {
    const lowerSteps = Math.min(wave - 1, CONFIG.WAVE_MAX_LOWER_STEPS);

    return CONFIG.ALIEN_START_Y + lowerSteps * CONFIG.WAVE_LOWER_STEP;
}

// Dificuldade da fase indicada (1, 2, 3...):
// - rows: linhas de alienígenas (ganha uma a partir da fase 3)
// - speedFactor: multiplica o intervalo entre passos (menor = mais rápido)
// - fireChance / maxShots / shotSpeed: quanto os alienígenas atiram
export function getWaveSettings(wave) {
    const level = Math.max(0, wave - 1);

    return {
        rows: wave >= CONFIG.WAVE_EXTRA_ROW_FROM
            ? CONFIG.ALIEN_ROWS + 1
            : CONFIG.ALIEN_ROWS,

        speedFactor: Math.max(
            CONFIG.WAVE_MIN_SPEED_FACTOR,
            Math.pow(CONFIG.WAVE_SPEED_FACTOR, level)
        ),

        fireChance: Math.min(
            CONFIG.ENEMY_FIRE_CHANCE_LIMIT,
            CONFIG.ENEMY_FIRE_CHANCE + level * CONFIG.ENEMY_FIRE_CHANCE_PER_WAVE
        ),

        maxShots: Math.min(
            CONFIG.ENEMY_MAX_SHOTS_LIMIT,
            CONFIG.ENEMY_MAX_SHOTS + Math.floor(level / 2)
        ),

        shotSpeed: Math.min(
            CONFIG.ENEMY_SHOT_SPEED_LIMIT,
            CONFIG.ENEMY_PROJECTILE_SPEED + level * CONFIG.ENEMY_SHOT_SPEED_PER_WAVE
        )
    };
}
