"use strict";
// ==========================================
// Juego de Memoria - TypeScript
// ==========================================
const TIEMPO_TOTAL = 120; // segundos
const MAX_INTENTOS = 5; // intentos incorrectos permitidos
const PUNTOS_POR_PAREJA = 10;
const DEMORA_VOLTEO = 800; // ms antes de ocultar un par incorrecto
const imagenes = [
    "img/carta1.png", "img/carta2.png",
    "img/carta3.png", "img/carta4.png",
    "img/carta5.png", "img/carta6.png",
    "img/carta7.png", "img/carta8.png"
];
const reverso = "img/reverso.png";
// ---------- Actividad 5: elementos del DOM ----------
const tablero = document.getElementById("tablero");
const intentosTxt = document.getElementById("intentos");
const tiempoTxt = document.getElementById("tiempo");
const puntosTxt = document.getElementById("puntos");
const mensaje = document.getElementById("mensaje");
const resultado = document.getElementById("resultado");
const resEmoji = document.getElementById("resEmoji");
const resTitulo = document.getElementById("resTitulo");
const resFrase = document.getElementById("resFrase");
const resEtiqueta = document.getElementById("resEtiqueta");
const resTiempo = document.getElementById("resTiempo");
const resIntentos = document.getElementById("resIntentos");
const resPuntos = document.getElementById("resPuntos");
const resEstrellas = document.getElementById("resEstrellas");
const btnIniciar = document.getElementById("btnIniciar");
const btnNuevo = document.getElementById("btnNuevo");
const btnOtra = document.getElementById("btnOtra");
// ---------- Actividad 6: estado del juego ----------
let cartas = [];
let primera = null;
let bloqueado = false;
let fallos = 0;
let encontradas = 0;
let tiempoRestante = TIEMPO_TOTAL;
let puntos = 0;
let reloj = null;
let estado = "listo";
// ---------- Actividad 7: funciones principales ----------
function formatoTiempo(s) {
    const min = Math.floor(s / 60);
    const seg = s % 60;
    return String(min).padStart(2, "0") + ":" + String(seg).padStart(2, "0");
}
function mezclar(lista) {
    for (let i = lista.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [lista[i], lista[j]] = [lista[j], lista[i]];
    }
}
function mostrarMensaje(texto, tipo = "normal") {
    if (!mensaje)
        return;
    mensaje.textContent = texto;
    mensaje.classList.remove("ok", "error");
    if (tipo !== "normal") {
        mensaje.classList.add(tipo);
    }
}
function actualizarMarcadores() {
    if (intentosTxt)
        intentosTxt.textContent = fallos + "/" + MAX_INTENTOS;
    if (tiempoTxt)
        tiempoTxt.textContent = formatoTiempo(tiempoRestante);
    if (puntosTxt)
        puntosTxt.textContent = String(puntos);
}
function detenerReloj() {
    if (reloj !== null) {
        clearInterval(reloj);
        reloj = null;
    }
}
function mostrar(i, frente) {
    const img = document.querySelector("#carta" + i + " img");
    if (!img)
        return;
    img.src = frente ? imagenes[cartas[i].pareja] : reverso;
}
// Prepara el tablero (estado "listo"): el juego no empieza hasta pulsar Iniciar
function reiniciar() {
    if (!tablero || !resultado)
        return;
    detenerReloj();
    tiempoRestante = TIEMPO_TOTAL;
    fallos = 0;
    encontradas = 0;
    puntos = 0;
    primera = null;
    bloqueado = false;
    estado = "listo";
    actualizarMarcadores();
    resultado.classList.add("d-none");
    if (btnIniciar)
        btnIniciar.disabled = false;
    mostrarMensaje('Presiona "Iniciar juego" para comenzar.');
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
            cartaElemento.addEventListener("click", () => voltear(i));
        }
        tablero.appendChild(col);
    }
}
// ---------- Actividad 10: temporizador de 120 segundos ----------
function iniciarJuego() {
    if (estado !== "listo")
        return;
    estado = "jugando";
    if (btnIniciar)
        btnIniciar.disabled = true;
    mostrarMensaje("¡Juego en curso! Encuentra todas las parejas.");
    reloj = window.setInterval(() => {
        tiempoRestante--;
        actualizarMarcadores();
        if (tiempoRestante <= 0) {
            terminar(false, "tiempo");
        }
    }, 1000);
}
function voltear(i) {
    if (estado === "listo") {
        mostrarMensaje('Primero presiona "Iniciar juego".', "error");
        return;
    }
    if (estado !== "jugando" || bloqueado || cartas[i].encontrada || i === primera) {
        return;
    }
    mostrar(i, true);
    if (primera === null) {
        primera = i;
        return;
    }
    const anterior = primera;
    if (cartas[anterior].pareja === cartas[i].pareja) {
        // Acierto
        cartas[anterior].encontrada = true;
        cartas[i].encontrada = true;
        document.getElementById("carta" + anterior)?.classList.add("mem-acierto");
        document.getElementById("carta" + i)?.classList.add("mem-acierto");
        puntos += PUNTOS_POR_PAREJA;
        encontradas++;
        primera = null;
        actualizarMarcadores();
        mostrarMensaje("¡Pareja encontrada! +" + PUNTOS_POR_PAREJA + " puntos.", "ok");
        if (encontradas === imagenes.length) {
            terminar(true);
        }
    }
    else {
        // Intento incorrecto
        fallos++;
        bloqueado = true;
        actualizarMarcadores();
        if (fallos >= MAX_INTENTOS) {
            terminar(false, "intentos");
        }
        else {
            mostrarMensaje("No coinciden. Te quedan " + (MAX_INTENTOS - fallos) + " intentos.", "error");
        }
        setTimeout(() => {
            mostrar(anterior, false);
            mostrar(i, false);
            primera = null;
            bloqueado = false;
        }, DEMORA_VOLTEO);
    }
}
// ---------- Actividad 11: finalización del juego ----------
function terminar(gano, motivo) {
    if (estado !== "jugando")
        return;
    detenerReloj();
    estado = gano ? "ganado" : "perdido";
    if (tiempoRestante < 0)
        tiempoRestante = 0;
    actualizarMarcadores();
    if (!resultado || !resEmoji || !resTitulo || !resFrase || !resEtiqueta ||
        !resTiempo || !resIntentos || !resPuntos || !resEstrellas)
        return;
    const usado = TIEMPO_TOTAL - tiempoRestante;
    if (gano) {
        let emoji, titulo, frase, estrellas;
        if (fallos <= 1) {
            emoji = "🐘";
            titulo = "¡Memoria de elefante!";
            frase = "Casi no fallaste. Eres una máquina de recordar.";
            estrellas = "⭐⭐⭐";
        }
        else if (fallos <= 3) {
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
        resEtiqueta.textContent = "Lo lograste en un tiempo de";
        resTiempo.textContent = formatoTiempo(usado);
        resEstrellas.textContent = estrellas;
        mostrarMensaje("¡Felicidades! Encontraste todas las parejas.", "ok");
    }
    else {
        resEmoji.textContent = motivo === "tiempo" ? "⏰" : "💥";
        resTitulo.textContent = "¡Juego terminado!";
        resFrase.textContent = motivo === "tiempo"
            ? "Se acabó el tiempo de 120 segundos."
            : "Llegaste a " + MAX_INTENTOS + " intentos incorrectos.";
        resEtiqueta.textContent = "Tiempo jugado";
        resTiempo.textContent = formatoTiempo(usado);
        resEstrellas.textContent = "🌑🌑🌑";
        mostrarMensaje(motivo === "tiempo"
            ? "Perdiste: se acabó el tiempo."
            : "Perdiste: alcanzaste los 5 intentos incorrectos.", "error");
    }
    resIntentos.textContent = "🎯 " + fallos + "/" + MAX_INTENTOS + " fallos";
    resPuntos.textContent = "⭐ " + puntos + " puntos";
    resultado.classList.remove("d-none");
    if (btnIniciar)
        btnIniciar.disabled = true;
}
// ---------- Actividad 8: eventos ----------
btnIniciar?.addEventListener("click", iniciarJuego);
btnNuevo?.addEventListener("click", reiniciar);
btnOtra?.addEventListener("click", reiniciar);
// Carga inicial del tablero (a la espera de "Iniciar juego")
reiniciar();