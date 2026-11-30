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

    ENEMY_PROJECTILE_SPEED: 3,
    ENEMY_MAX_SHOTS: 3,
    ENEMY_FIRE_CHANCE: 0.02,

    FORMATION_STEP_X: 4,
    FORMATION_STEP_DOWN: 16,
    FORMATION_EDGE_MARGIN: 8,
    FORMATION_FRAMES_PER_ALIEN: 0.5,
    FORMATION_MIN_INTERVAL: 2,

    BACKGROUND: "#000000",
    PLAYER_COLOR: "#00ff66",
    PROJECTILE_COLOR: "#ffffff",
    ALIEN_COLOR: "#ffffff",
    ENEMY_PROJECTILE_COLOR: "#ffd400"
};
