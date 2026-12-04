// Menu: a tela por cima do jogo (início, pausa e fim de jogo).
// Só mostra e esconde; quem decide o que cada botão faz é o main.js.

const overlay = document.getElementById("game-message");
const titleElement = document.getElementById("menu-title");
const textElement = document.getElementById("menu-text");
const helpElement = document.getElementById("menu-help");
const button = document.getElementById("start-button");

// O que acontece ao confirmar (botão ou Enter) na tela atual
let onConfirm = null;

function isVisible() {
    return overlay.style.display !== "none";
}

// title: título grande; text: linhas de texto (texto simples, "\n" quebra linha)
// buttonLabel: texto do botão; showHelp: mostra as instruções de controles
// translucent: deixa o jogo parcialmente visível por trás (pausa e fim)
export function showMenu({ title, text = "", buttonLabel, showHelp = false, translucent = false, confirm }) {
    titleElement.textContent = title;
    textElement.textContent = text;
    textElement.style.display = text ? "block" : "none";
    helpElement.style.display = showHelp ? "block" : "none";
    button.textContent = buttonLabel;

    overlay.classList.toggle("is-translucent", translucent);
    overlay.style.display = "flex";

    onConfirm = confirm;
}

export function hideMenu() {
    overlay.style.display = "none";
    onConfirm = null;
}

function confirmCurrent() {
    if (onConfirm) {
        onConfirm();
    }
}

button.addEventListener("click", () => {
    // Tira o foco do botão: senão a barra de espaço (tiro) "clicaria" nele de novo
    button.blur();
    confirmCurrent();
});

// Enter também confirma enquanto houver um menu na tela
document.addEventListener("keydown", (event) => {
    if (event.code === "Enter" && isVisible() && !event.repeat) {
        event.preventDefault();
        confirmCurrent();
    }
});
