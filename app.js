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
const resEmoji = document.getElementById("resEmoji");
const resTitulo = document.getElementById("resTitulo");
const resFrase = document.getElementById("resFrase");
const resTiempo = document.getElementById("resTiempo");
const resIntentos = document.getElementById("resIntentos");
const resPuntos = document.getElementById("resPuntos");
const resEstrellas = document.getElementById("resEstrellas");
const btnNuevo = document.getElementById("btnNuevo");
const btnOtra = document.getElementById("btnOtra");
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
    const min = Math.floor(s / 60);
    const seg = s % 60;
    return String(min).padStart(2, "0") + ":" +
        String(seg).padStart(2, "0");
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
    if (!tablero || !intentosTxt || !tiempoTxt ||
        !puntosTxt || !resultado)
        return;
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
            '<div class="ratio ratio-1x1 mem-carta border border-3 rounded-3 overflow-hidden" role="button" id="carta' + i + '">' +
                '<img src="' + reverso + '" class="object-fit-cover" alt="Carta">' +
                '</div>';
        const cartaElemento = col.firstElementChild;
        if (cartaElemento) {
            cartaElemento.addEventListener("click", function () {
                voltear(i);
            });
        }
        tablero.appendChild(col);
    }
}
// Mostrar imagen
function mostrar(i, frente) {
    const img = document.querySelector("#carta" + i + " img");
    if (!img)
        return;
    if (frente) {
        img.src = imagenes[cartas[i].pareja];
    }
    else {
        img.src = reverso;
    }
}
// Voltear cartas
function voltear(i) {
    if (bloqueado ||
        terminado ||
        cartas[i].encontrada ||
        i === primera) {
        return;
    }
    // Iniciar tiempo
    if (reloj === null) {
        reloj = setInterval(function () {
            segundos++;
            if (tiempoTxt) {
                tiempoTxt.textContent = formatoTiempo(segundos);
            }
        }, 1000);
    }
    mostrar(i, true);
    if (primera === null) {
        primera = i;
        return;
    }
    intentos++;
    if (intentosTxt) {
        intentosTxt.textContent = String(intentos);
    }
    // Comprobar si las cartas son iguales
    if (cartas[primera].pareja === cartas[i].pareja) {
        cartas[primera].encontrada = true;
        cartas[i].encontrada = true;
        document.getElementById("carta" + primera)
            ?.classList.add("mem-acierto");
        document.getElementById("carta" + i)
            ?.classList.add("mem-acierto");
        // 10 puntos por cada pareja correcta
        puntos += 10;
        if (puntosTxt) {
            puntosTxt.textContent = String(puntos);
        }
        encontradas++;
        primera = null;
        if (encontradas === imagenes.length) {
            ganar();
        }
    }
    else {
        bloqueado = true;
        const anterior = primera;
        setTimeout(function () {
            mostrar(anterior, false);
            mostrar(i, false);
            primera = null;
            bloqueado = false;
        }, 800);
    }
}
// Ganar juego
function ganar() {
    if (!resEmoji || !resTitulo || !resFrase ||
        !resTiempo || !resIntentos || !resPuntos ||
        !resEstrellas || !resultado)
        return;
    if (reloj !== null) {
        clearInterval(reloj);
        reloj = null;
    }
    terminado = true;
    let emoji;
    let titulo;
    let frase;
    let estrellas;
    if (intentos <= 14) {
        emoji = "🐘";
        titulo = "¡Memoria de elefante!";
        frase = "Casi no fallaste. Eres una máquina de recordar.";
        estrellas = "⭐⭐⭐";
    }
    else if (intentos <= 20) {
        emoji = "🦊";
        titulo = "¡Mente de zorro!";
        frase = "Rápido y astuto, tu memoria va muy bien.";
        estrellas = "⭐⭐🌑";
    }
    else {
        emoji = "🐢";
        titulo = "¡Lo lograste!";
        frase = "Poco a poco y sin rendirte. ¡Así se gana!";
        estrellas = "⭐🌑🌑";
    }
    resEmoji.textContent = emoji;
    resTitulo.textContent = titulo;
    resFrase.textContent = frase;
    resTiempo.textContent = formatoTiempo(segundos);
    resIntentos.textContent = "🎯 " + intentos + " intentos";
    resPuntos.textContent = "⭐ " + puntos + " puntos";
    resEstrellas.textContent = estrellas;
    resultado.classList.remove("d-none");
}
// Botones
btnNuevo?.addEventListener("click", iniciar);
btnOtra?.addEventListener("click", iniciar);
// Iniciar automáticamente
iniciar();
