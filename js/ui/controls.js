// Controles: teclado (computador) e botões na tela (celular).
// Não conhece o jogo: só liga/desliga as flags da nave e avisa o main.js
// quando o jogador pede pausa ou som. O disparo é lido pelo main.js em
// input.wantsToFire(), uma vez por passo de lógica.

// player: a nave (recebe movingLeft / movingRight)
// isPlaying: função que diz se o jogo está rodando (para travar a rolagem)
// onPause / onToggleMute: ações pedidas pelo jogador
export function initControls({ player, isPlaying, onPause, onToggleMute }) {
    const input = {
        firing: false,       // botão de tiro está segurado
        fireQueued: false,   // houve um toque rápido que ainda não virou tiro

        // Verdadeiro se o jogador quer atirar neste passo.
        // Consome o toque rápido, para não guardar tiros antigos.
        wantsToFire() {
            const wants = this.firing || this.fireQueued;
            this.fireQueued = false;

            return wants;
        }
    };

    function pressFire() {
        input.firing = true;
        input.fireQueued = true;
    }

    function releaseFire() {
        input.firing = false;
    }

    // Solta tudo (usado quando a aba perde o foco e não recebemos o "keyup")
    function releaseAll() {
        player.movingLeft = false;
        player.movingRight = false;
        input.firing = false;
        input.fireQueued = false;
    }

    // ---------- Teclado ----------

    document.addEventListener("keydown", (event) => {
        if (event.code === "ArrowLeft" || event.code === "KeyA") {
            player.movingLeft = true;
            event.preventDefault();
        }

        if (event.code === "ArrowRight" || event.code === "KeyD") {
            player.movingRight = true;
            event.preventDefault();
        }

        if (event.code === "Space") {
            event.preventDefault();

            if (!event.repeat) {
                pressFire();
            }
        }

        if ((event.code === "KeyP" || event.code === "Escape") && !event.repeat) {
            onPause();
        }

        if (event.code === "KeyM" && !event.repeat) {
            onToggleMute();
        }
    });

    document.addEventListener("keyup", (event) => {
        if (event.code === "ArrowLeft" || event.code === "KeyA") {
            player.movingLeft = false;
        }

        if (event.code === "ArrowRight" || event.code === "KeyD") {
            player.movingRight = false;
        }

        if (event.code === "Space") {
            releaseFire();
        }
    });

    window.addEventListener("blur", releaseAll);

    // ---------- Toque (botões na tela) ----------

    // Liga um botão que "segura": press() ao tocar, release() ao soltar.
    // Pointer Events funcionam com vários dedos ao mesmo tempo
    // (andar e atirar juntos).
    function bindHoldButton(id, press, release) {
        const button = document.getElementById(id);

        if (!button) return;

        button.addEventListener("pointerdown", (event) => {
            event.preventDefault();

            try {
                button.setPointerCapture(event.pointerId);
            } catch {
                // sem captura de ponteiro: o pointerleave abaixo cobre o caso
            }

            button.classList.add("is-pressed");
            press();
        });

        const stop = () => {
            button.classList.remove("is-pressed");
            release();
            button.blur();
        };

        button.addEventListener("pointerup", stop);
        button.addEventListener("pointercancel", stop);
        button.addEventListener("lostpointercapture", stop);

        // Menu de "segurar" do celular não deve abrir sobre o botão
        button.addEventListener("contextmenu", (event) => event.preventDefault());
    }

    bindHoldButton("left-button", () => { player.movingLeft = true; }, () => { player.movingLeft = false; });
    bindHoldButton("right-button", () => { player.movingRight = true; }, () => { player.movingRight = false; });
    bindHoldButton("shoot-button", pressFire, releaseFire);

    // Botão de pausa (funciona com mouse e toque)
    const pauseButton = document.getElementById("pause-button");

    if (pauseButton) {
        pauseButton.addEventListener("click", () => {
            pauseButton.blur();
            onPause();
        });
    }

    // Evita que a página role ou dê "puxar para atualizar" durante o jogo
    document.addEventListener(
        "touchmove",
        (event) => {
            if (isPlaying()) {
                event.preventDefault();
            }
        },
        { passive: false }
    );

    return { input, releaseAll };
}
