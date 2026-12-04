// Som: efeitos sintetizados com a Web Audio API, sem arquivos de áudio.
// O navegador só libera o áudio depois de um clique/toque do jogador,
// por isso o contexto é criado em unlockAudio() (chamada ao iniciar).
// Se o áudio não existir ou falhar, o jogo continua normalmente, mudo.

let context = null;
let muted = false;
let stepIndex = 0;

// As quatro notas graves da marcha dos alienígenas, em ciclo
const STEP_NOTES = [110, 98, 87, 82];

export function unlockAudio() {
    try {
        if (!context) {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;

            if (AudioContextClass) {
                context = new AudioContextClass();
            }
        }

        if (context && context.state === "suspended") {
            context.resume();
        }
    } catch {
        context = null;
    }
}

function tone({ freq, endFreq = freq, duration, type = "square", volume = 0.08, delay = 0 }) {
    if (!context || muted) return;

    try {
        const start = context.currentTime + delay;
        const oscillator = context.createOscillator();
        const gain = context.createGain();

        oscillator.type = type;
        oscillator.frequency.setValueAtTime(freq, start);
        oscillator.frequency.exponentialRampToValueAtTime(Math.max(endFreq, 1), start + duration);

        gain.gain.setValueAtTime(volume, start);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

        oscillator.connect(gain);
        gain.connect(context.destination);

        oscillator.start(start);
        oscillator.stop(start + duration + 0.02);
    } catch {
        // áudio indisponível: ignoramos
    }
}

const SOUNDS = {
    shoot: () => tone({ freq: 900, endFreq: 200, duration: 0.12 }),

    alienKilled: () => tone({ freq: 320, endFreq: 60, duration: 0.15, type: "sawtooth" }),

    playerHit: () => tone({ freq: 180, endFreq: 30, duration: 0.6, type: "sawtooth", volume: 0.12 }),

    step: () => {
        tone({ freq: STEP_NOTES[stepIndex % STEP_NOTES.length], duration: 0.07, volume: 0.1 });
        stepIndex++;
    },

    ufo: () => {
        tone({ freq: 520, endFreq: 760, duration: 0.09, type: "triangle", volume: 0.06 });
    },

    ufoHit: () => {
        tone({ freq: 300, endFreq: 1200, duration: 0.35, type: "triangle", volume: 0.1 });
    },

    wave: () => {
        tone({ freq: 440, duration: 0.1, delay: 0 });
        tone({ freq: 554, duration: 0.1, delay: 0.1 });
        tone({ freq: 659, duration: 0.18, delay: 0.2 });
    },

    gameOver: () => {
        tone({ freq: 392, duration: 0.2, type: "sawtooth", delay: 0 });
        tone({ freq: 330, duration: 0.2, type: "sawtooth", delay: 0.22 });
        tone({ freq: 262, duration: 0.5, type: "sawtooth", delay: 0.44 });
    }
};

export function playSound(name) {
    if (SOUNDS[name]) {
        SOUNDS[name]();
    }
}

// Liga/desliga o som. Devolve true se agora está mudo.
export function toggleMute() {
    muted = !muted;

    return muted;
}

export function isMuted() {
    return muted;
}
