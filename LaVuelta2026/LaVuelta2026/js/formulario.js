/**
 * Clase Formulario para procesar y calificar las respuestas del cuestionario.
 * Asignatura: Software y Estándares para la Web
 * Proyecto: LaVuelta2026
 */
class Formulario {
    /**
     * Constructor de la clase Formulario.
     * Inicializa los atributos de puntuación y datos no puntuables del usuario.
     */
    constructor() {
        this.puntuacion = 0;
        this.dureza = "";
        this.descripcion = "";
        this.usuario = "";
    }

    /**
     * Tarea 5: Recorre las respuestas del formulario, evalúa las respuestas correctas
     * e invoca al método calificar().
     * @param {Event} event - Evento del botón o envío del formulario.
     */
    analizar(event) {
        // Evitar el comportamiento por defecto de envío del formulario
        event.preventDefault();

        // Obtener el formulario más próximo al botón pulsado mediante el target del evento
        const form = event.target.closest("form") || event.target.form || event.target;

        if (!form) return;

        // Reiniciar la puntuación acumulada
        this.puntuacion = 0;

        // Extraer los campos no puntuables mediante querySelector y guardarlos en atributos
        const campoUsuario = form.querySelector('input[name="usuario"]') || form.querySelector('input[name="nombre"]');
        const campoDureza = form.querySelector('input[name="dificultad"]') || form.querySelector('input[name="dureza"]');
        const campoDescripcion = form.querySelector('textarea[name="comentario"]') || form.querySelector('textarea[name="descripcion"]');

        this.usuario = campoUsuario ? campoUsuario.value.trim() : "Usuario";
        this.dureza = campoDureza ? campoDureza.value : "5";
        this.descripcion = campoDescripcion ? campoDescripcion.value.trim() : "";

        // Comprobación de respuestas puntuables

        // 1. Número de kilómetros (Respuesta correcta: 185)
        const campoKm = form.querySelector('input[name="kilometros"]');
        if (campoKm && campoKm.value === "185") {
            this.puntuacion++;
        }

        // 2. Equipo de Ramses Debruyne (Respuesta correcta: "alpecin")
        const campoEquipo = form.querySelector('input[name="equipo"]:checked');
        if (campoEquipo && campoEquipo.value === "alpecin") {
            this.puntuacion++;
        }

        // 3. Provincia de la etapa (Respuesta correcta: "huelva")
        const campoProvincia = form.querySelector('select[name="provincia"]');
        if (campoProvincia && campoProvincia.value === "huelva") {
            this.puntuacion++;
        }

        // 4. Localidades por las que pasa (Cortegana y La Rábida marcados)
        const chkCortegana = form.querySelector('input[name="paso"][value="cortegana"]');
        const chkRabida = form.querySelector('input[name="paso"][value="rabida"]');
        if (chkCortegana && chkCortegana.checked && chkRabida && chkRabida.checked) {
            this.puntuacion++;
        }

        // Invocar al método calificar pasando la referencia del formulario
        this.calificar(form);
    }

    /**
     * Tarea 6: Muestra la calificación obtenida por el usuario añadiendo un párrafo
     * debajo del formulario mediante insertAdjacentElement.
     * @param {HTMLFormElement} form - Elemento formulario del DOM.
     */
    calificar(form) {
        // Eliminar mensaje previo si ya existía una calificación anterior
        const mensajePrevio = form.parentNode.querySelector("p.resultado-calificacion");
        if (mensajePrevio) {
            mensajePrevio.remove();
        }

        // Crear el nuevo elemento <p>
        const parrafoResultado = document.createElement("p");
        parrafoResultado.className = "resultado-calificacion";

        // Formatear el texto requerido: "WWWW has obtenido XXXX puntos, la dureza que has asignado a la etapa es YYYY y tu descripción ZZZZ"
        parrafoResultado.textContent = `${this.usuario} has obtenido ${this.puntuacion} puntos, la dureza que has asignado a la etapa es ${this.dureza} y tu descripción ${this.descripcion}`;

        // Añadir el nuevo párrafo debajo del formulario
        form.insertAdjacentElement("afterend", parrafoResultado);
    }
}

// Instanciación y vinculación del evento al formulario
document.addEventListener("DOMContentLoaded", () => {
    const miFormulario = new Formulario();
    const formularioElement = document.querySelector("main form");

    if (formularioElement) {
        // Escuchar el evento de envío o la pulsación del botón de envío
        formularioElement.addEventListener("submit", (event) => miFormulario.analizar(event));
    }
});