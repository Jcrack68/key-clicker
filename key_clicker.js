// =========================================
// LÓGICA DEL JUEGO - KEY CLICKER (script.js)
// =========================================

// 1. Selección de elementos del HTML
const textoNivel = document.getElementById('nivel');
const textoPuntos = document.getElementById('puntos');
const textoRango = document.getElementById('rango');
const textoLitros = document.getElementById('litros');
const barraAgua = document.getElementById('barra-agua');
const botonesLlaves = document.querySelectorAll('.llave');
const btnPausa = document.getElementById('btn-pausa');

// Elementos de la ventana emergente (Modal)
const modalFin = document.getElementById('modal-fin');
const modalTitulo = document.getElementById('modal-titulo');
const modalMensaje = document.getElementById('modal-mensaje');
const btnReiniciar = document.getElementById('btn-reiniciar');

// 2. Variables de estado del juego
let nivel = 1;
let puntos = 0;
let litrosDesperdiciados = 0;
let llavesCerradasEnNivel = 0;
let juegoActivo = true;
let pausado = false;
let victoriaDesbloqueada = false;

// Temporizadores
let timerAbrirLlaves = null;
let timerFugaAgua = null;

// =========================================
// FUNCIONES PRINCIPALES
// =========================================

function iniciarJuego() {
  // Reiniciar variables
  nivel = 1;
  puntos = 0;
  litrosDesperdiciados = 0;
  llavesCerradasEnNivel = 0;
  juegoActivo = true;
  pausado = false;
  victoriaDesbloqueada = false;

  btnPausa.textContent = 'II PAUSA';
  modalFin.classList.add('oculto');

  // Eliminar botón extra de "Seguir jugando" si existía de una partida anterior
  const btnExtra = document.getElementById('btn-continuar');
  if (btnExtra) btnExtra.remove();

  // Cerrar todas las llaves al inicio
  botonesLlaves.forEach((llave) => cerrarVisualmente(llave));

  actualizarPantalla();
  arrancarTemporizadores();

  // Abrir una primera llave inmediatamente para empezar
  abrirLlaveAleatoria();
}

function arrancarTemporizadores() {
  detenerTemporizadores();

  // Velocidad con la que se abren las llaves (más rápido conforme sube el nivel)
  const velocidadApertura = Math.max(350, 1400 - nivel * 25);

  timerAbrirLlaves = setInterval(() => {
    if (!pausado && juegoActivo) {
      abrirLlaveAleatoria();
    }
  }, velocidadApertura);

  // Cada medio segundo se calcula el agua tirada por las llaves abiertas
  timerFugaAgua = setInterval(() => {
    if (!pausado && juegoActivo) {
      calcularFugaDeAgua();
    }
  }, 500);
}

function detenerTemporizadores() {
  clearInterval(timerAbrirLlaves);
  clearInterval(timerFugaAgua);
}

// Abre una llave cerrada al azar
function abrirLlaveAleatoria() {
  const llavesCerradas = Array.from(botonesLlaves).filter((llave) =>
    llave.classList.contains('cerrada')
  );

  // Si todas ya están abiertas, no hace nada
  if (llavesCerradas.length === 0) return;

  const indiceAzar = Math.floor(Math.random() * llavesCerradas.length);
  const llaveElegida = llavesCerradas[indiceAzar];

  llaveElegida.classList.remove('cerrada');
  llaveElegida.classList.add('abierta');
  llaveElegida.innerHTML = '💧<span>¡Haz clic!</span>';
}

function cerrarVisualmente(llave) {
  llave.classList.remove('abierta');
  llave.classList.add('cerrada');
  llave.innerHTML = '🚰<span>Cerrada</span>';
}

// Suma litros de agua desperdiciada según cuántas llaves sigan abiertas
function calcularFugaDeAgua() {
  const llavesAbiertas = document.querySelectorAll('.llave.abierta').length;

  if (llavesAbiertas > 0) {
    // Cada llave abierta tira 2 litros por segundo (1 litro cada 0.5s) + ligero aumento por nivel
    const fuga = llavesAbiertas * (.6 + nivel * 0.01);
    litrosDesperdiciados = Math.min(150, litrosDesperdiciados + fuga);
    actualizarPantalla();

    if (litrosDesperdiciados >= 150) {
      finalizarJuego();
    }
  }
}

// Controla cuando el jugador hace clic en una llave
botonesLlaves.forEach((llave) => {
  llave.addEventListener('click', () => {
    if (!juegoActivo || pausado) return;

    if (llave.classList.contains('abierta')) {
      // Acierto: cerrar llave y sumar puntos
      cerrarVisualmente(llave);
      puntos += 10 * nivel;
      llavesCerradasEnNivel++;

      // Cada 5 llaves cerradas se sube de nivel
      if (llavesCerradasEnNivel >= 5) {
        subirNivel();
      }
    } else {
      // Error: dio clic a una llave ya cerrada (+3 litros de penalización)
      litrosDesperdiciados = Math.min(150, litrosDesperdiciados + 3);
      if (litrosDesperdiciados >= 150) {
        finalizarJuego();
      }
    }

    actualizarPantalla();
  });
});

function subirNivel() {
  nivel++;
  llavesCerradasEnNivel = 0;
  arrancarTemporizadores(); // Actualiza la velocidad para el nuevo nivel

  // Al llegar al nivel 25 se gana en automático, pero damos opción de seguir por el Rango S+
  if (nivel === 25 && !victoriaDesbloqueada) {
    victoriaDesbloqueada = true;
    pausado = true;
    mostrarAvisoNivel25();
  }
}

// Calcula el rango según el nivel alcanzado
function obtenerRango(nivelActual) {
  if (nivelActual > 45) return 'S+';
  if (nivelActual >= 30) return 'S';
  if (nivelActual >= 25) return 'A+';
  if (nivelActual >= 20) return 'A';
  if (nivelActual >= 15) return 'A-';
  if (nivelActual >= 10) return 'B+';
  if (nivelActual >= 7) return 'B';
  if (nivelActual >= 5) return 'B-';
  return 'D';
}

function actualizarPantalla() {
  const litrosRedondeados = Math.round(litrosDesperdiciados);

  textoNivel.textContent = nivel;
  textoPuntos.textContent = puntos;
  textoRango.textContent = obtenerRango(nivel);
  textoLitros.textContent = litrosRedondeados;

  // Actualizar ancho de la barra de agua
  barraAgua.style.width = `${litrosRedondeados}%`;

  // Cambiar barra a color rojo si pasa de 100 litros
  if (litrosRedondeados >= 100) {
    barraAgua.classList.add('peligro');
  } else {
    barraAgua.classList.remove('peligro');
  }
}

// =========================================
// PANTALLAS DE PAUSA, VICTORIA Y DERROTA
// =========================================

function mostrarAvisoNivel25() {
  modalTitulo.textContent = '¡GANASTE! (Nivel 25 Alcanzado)';
  modalMensaje.textContent =
    'Has asegurado la victoria con Rango S. ¿Deseas terminar aquí o seguir jugando para superar el nivel 45 y conseguir el Rango S+?';

  // Agregar botón temporal para continuar jugando
  const btnContinuar = document.createElement('button');
  btnContinuar.id = 'btn-continuar';
  btnContinuar.className = 'btn-principal';
  btnContinuar.style.marginLeft = '10px';
  btnContinuar.style.backgroundColor = '#16a34a';
  btnContinuar.textContent = 'Seguir por Rango S+';

  btnContinuar.addEventListener('click', () => {
    modalFin.classList.add('oculto');
    btnContinuar.remove(); 
    pausado = false;
  });

  btnReiniciar.parentNode.appendChild(btnContinuar);
  modalFin.classList.remove('oculto');
}

function finalizarJuego() {
  juegoActivo = false;
  detenerTemporizadores();

  const btnExtra = document.getElementById('btn-continuar');
  if (btnExtra) btnExtra.remove();

  const rangoFinal = obtenerRango(nivel);

  if (nivel >= 25) {
    modalTitulo.textContent = '¡VICTORIA!';
    modalMensaje.textContent = `¡Excelente trabajo! Llegaste al Nivel ${nivel} con ${puntos} puntos y obtuviste el Rango ${rangoFinal}.`;
  } else {
    modalTitulo.textContent = '¡Perdiste!';
    modalMensaje.textContent = `Se desperdiciaron 100 L de agua. Llegaste al Nivel ${nivel} con ${puntos} puntos (Rango ${rangoFinal}).`;
  }

  modalFin.classList.remove('oculto');
}

// Botón de Pausa
btnPausa.addEventListener('click', () => {
  if (!juegoActivo) return;
  pausado = !pausado;
  btnPausa.textContent = pausado ? '▶ REANUDAR' : 'II PAUSA';
});

// Botón de Reiniciar
btnReiniciar.addEventListener('click', iniciarJuego);

// Arrancar el juego al cargar la página
iniciarJuego();