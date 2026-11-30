// Detecção de colisões.
// Todos os objetos do jogo têm x, y, width e height, então podemos
// tratá-los como retângulos e comparar uns com os outros.

// Colisão AABB (retângulos alinhados aos eixos): dois retângulos se
// sobrepõem quando, em AMBOS os eixos, um começa antes de o outro terminar.
export function rectsOverlap(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

// Procura, entre os alienígenas vivos, o primeiro atingido pelo tiro.
// Devolve o alienígena, ou null se o tiro não acertou nenhum.
export function findHitAlien(projectile, aliens) {
    for (const alien of aliens) {
        if (alien.alive && rectsOverlap(projectile, alien)) {
            return alien;
        }
    }

    return null;
}
