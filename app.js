"use strict";
// Imágenes de las cartas
const imagenes = [
    "img/carta1.png", "img/carta2.png",
    "img/carta3.png", "img/carta4.png",
    "img/carta5.png", "img/carta6.png",
    "img/carta7.png", "img/carta8.png"
];
const reverso = "img/reverso.png";
// Elementos del HTML
const tablero = document.getElementById("tablero");
const intentosTxt = document.getElementById("intentos");
const tiempoTxt = document.getElementById("tiempo");
const puntosTxt = document.getElementById("puntos");
const resultado = document.getElementById("resultado");
const resumen = document.getElementById("resumen");
// Modal de Bootstrap
const modalElemento = document.getElementById("modalRegistro");
const modalRegistro = new bootstrap.Modal(modalElemento);
let cartas = [];
let primera = null;
let bloqueado = false;
let intentos = 0;
let encontradas = 0;
let segundos = 0;
let puntos = 0;
let reloj = null;
let terminado = false;
// Formato del tiempo
function formatoTiempo(s) {
    let min = Math.floor(s / 60);
    let seg = s % 60;
    if (min < 10)
        min = "0" + min;
    if (seg < 10)
        seg = "0" + seg;
    return min + ":" + seg;
}
// Mezclar cartas
function mezclar(lista) {
    for (let i = lista.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [lista[i], lista[j]] = [lista[j], lista[i]];
    }
}
// Iniciar juego
function iniciar() {
    if (reloj !== null) {
        clearInterval(reloj);
    }
    segundos = 0;
    intentos = 0;
    encontradas = 0;
    puntos = 0;
    primera = null;
    bloqueado = false;
    terminado = false;
    reloj = null;
    intentosTxt.textContent = "0";
    tiempoTxt.textContent = "00:00";
    puntosTxt.textContent = "0";
    resultado.classList.add("d-none");
    cartas = [];
    for (let i = 0; i < imagenes.length; i++) {
        cartas.push({ pareja: i, encontrada: false });
        cartas.push({ pareja: i, encontrada: false });
    }
    mezclar(cartas);
    tablero.innerHTML = "";
    for (let i = 0; i < cartas.length; i++) {
        const col = document.createElement("div");
        col.className = "col";
        col.innerHTML =
            '<div class="ratio ratio-1x1 mem-carta border border-3 rounded-3 overflow-hidden" role="button" id="carta' + i + '" onclick="voltear(' + i + ')">' +
                '<img src="' + reverso + '" class="object-fit-cover" alt="Carta">' +
                '</div>';
        tablero.appendChild(col);
    }
}
// Mostrar imagen
function mostrar(i, frente) {
    const img = document.querySelector("#carta" + i + " img");
    if (frente) {
        img.src = imagenes[cartas[i].pareja];
    }
    else {
        img.src = reverso;
    }
}
// Voltear cartas
function voltear(i) {
    if (bloqueado || cartas[i].encontrada || i === primera || terminado) {
        return;
    }
    // Iniciar tiempo
    if (reloj === null) {
        reloj = setInterval(() => {
            segundos++;
            tiempoTxt.textContent = formatoTiempo(segundos);
        }, 1000);
    }
    mostrar(i, true);
    if (primera === null) {
        primera = i;
        return;
    }
    intentos++;
    intentosTxt.textContent = intentos.toString();
    // Comprobar si las cartas son iguales
    if (cartas[primera].pareja === cartas[i].pareja) {
        cartas[primera].encontrada = true;
        cartas[i].encontrada = true;
        document.getElementById("carta" + primera)?.classList.add("mem-acierto");
        document.getElementById("carta" + i)?.classList.add("mem-acierto");
        // Sumar 10 puntos por cada pareja correcta
        puntos += 10;
        puntosTxt.textContent = puntos.toString();
        encontradas++;
        primera = null;
        if (encontradas === imagenes.length) {
            ganar();
        }
    }
    else {
        bloqueado = true;
        const anterior = primera;
        setTimeout(() => {
            mostrar(anterior, false);
            mostrar(i, false);
            primera = null;
            bloqueado = false;
        }, 800);
    }
}
// Ganar juego
function ganar() {
    if (reloj !== null) {
        clearInterval(reloj);
    }
    terminado = true;
    resumen.textContent =
        intentos + " intentos · " +
            formatoTiempo(segundos) + " · " +
            puntos + " puntos";
    resultado.classList.remove("d-none");
}
// Nuevo juego
document.getElementById("btnNuevo")?.addEventListener("click", () => {
    if (terminado) {
        modalRegistro.show();
    }
    else {
        iniciar();
    }
});
// Omitir registro
document.getElementById("btnOmitir")?.addEventListener("click", () => {
    modalRegistro.hide();
    iniciar();
});
// Seguir navegando
document.getElementById("btnSeguir")?.addEventListener("click", () => {
    window.location.href = "index.html#juegos";
});
// Iniciar automáticamente
iniciar();
