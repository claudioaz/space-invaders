// Configurações gerais do jogo.
// Todo valor "mágico" deve morar aqui, para ser ajustado em um só lugar.

export const CONFIG = {
    WIDTH: 448,
    HEIGHT: 512,

    FPS: 60,

    PLAYER_SPEED: 4,
    PLAYER_LIVES: 3,
    PLAYER_WIDTH: 40,
    PLAYER_HEIGHT: 24,
    PLAYER_BOTTOM_MARGIN: 30,
    // Passos de lógica (60 por segundo) de invulnerabilidade após ser atingida
    PLAYER_INVULNERABLE_STEPS: 120,

    PROJECTILE_SPEED: 8,
    PROJECTILE_WIDTH: 3,
    PROJECTILE_HEIGHT: 12,

    ALIEN_ROWS: 5,
    ALIEN_COLUMNS: 11,
    // Pontos por tipo de alienígena (0 = lula, 1 = caranguejo, 2 = polvo):
    // quanto mais longe da nave, mais vale.
    ALIEN_POINTS: [30, 20, 10],
    ALIEN_SCALE: 2,
    ALIEN_CELL_WIDTH: 32,
    ALIEN_CELL_HEIGHT: 28,
    ALIEN_START_X: 48,
    ALIEN_START_Y: 60,

    // Tiros inimigos na fase 1 (nas fases seguintes crescem até os limites)
    ENEMY_PROJECTILE_SPEED: 3,
    ENEMY_MAX_SHOTS: 3,
    ENEMY_FIRE_CHANCE: 0.02,

    // Fases: cada fase começa mais baixa (até um limite) e mostra um aviso
    WAVE_LOWER_STEP: 16,
    WAVE_MAX_LOWER_STEPS: 5,
    WAVE_BANNER_STEPS: 90,

    // Dificuldade por fase
    WAVE_EXTRA_ROW_FROM: 3,          // a partir desta fase a formação ganha 1 linha
    WAVE_SPEED_FACTOR: 0.88,         // cada fase multiplica o intervalo entre passos por isto
    WAVE_MIN_SPEED_FACTOR: 0.35,     // limite: nunca fica mais rápido que isto
    ENEMY_FIRE_CHANCE_PER_WAVE: 0.003,
    ENEMY_FIRE_CHANCE_LIMIT: 0.045,
    ENEMY_MAX_SHOTS_LIMIT: 5,
    ENEMY_SHOT_SPEED_PER_WAVE: 0.15,
    ENEMY_SHOT_SPEED_LIMIT: 4.5,

    FORMATION_STEP_X: 4,
    FORMATION_STEP_DOWN: 16,
    FORMATION_EDGE_MARGIN: 8,
    FORMATION_FRAMES_PER_ALIEN: 0.5,
    FORMATION_MIN_INTERVAL: 2,

    // Barreiras: cada uma é uma grade de células que somem com os impactos
    BARRIER_COUNT: 4,
    BARRIER_Y: 384,
    BARRIER_CELL_SIZE: 2,
    BARRIER_DAMAGE_RADIUS: 3,   // raio da cratera, em células

    // UFO: aparece de tempos em tempos e vale pontos bônus
    UFO_Y: 30,
    UFO_SPEED: 1.5,
    UFO_POINTS: [50, 100, 150, 300],
    UFO_MIN_INTERVAL: 600,      // passos (10 s)
    UFO_MAX_INTERVAL: 1500,     // passos (25 s)
    UFO_MIN_ALIENS: 8,          // só aparece se restarem pelo menos tantos alienígenas
    UFO_SCORE_POPUP_STEPS: 50,

    BACKGROUND: "#000000",
    PLAYER_COLOR: "#00ff66",
    PROJECTILE_COLOR: "#ffffff",
    ALIEN_COLOR: "#ffffff",
    ENEMY_PROJECTILE_COLOR: "#ffd400",
    BARRIER_COLOR: "#00ff66",
    UFO_COLOR: "#ff3b3b"
};
