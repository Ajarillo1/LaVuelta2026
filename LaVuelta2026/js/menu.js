/**
 * Clase Menu para gestionar la apertura y cierre del menú en dispositivos móviles.
 * Asignatura: Software y Estándares para la Web
 * Proyecto: LaVuelta2026
 */
class Menu {
    /**
     * Constructor de la clase Menu.
     * Inicializa los atributos del botón y del menú, y añade el evento click.
     */
    constructor() {
        this.boton = document.querySelector("header > button");
        this.menu = document.querySelector("header nav");

        if (this.boton) {
            this.boton.addEventListener("click", () => this.desplegar());
        }
    }

    /**
     * Alterna la clase "abierto" en el primer nav del documento,
     * actualiza el texto del botón ("☰" / "x") y el atributo aria-expanded.
     */
    desplegar() {
        const nav = document.querySelector("nav");
        if (nav && this.boton) {
            // Alternar la clase "abierto"
            nav.classList.toggle("abierto");
            const estaAbierto = nav.classList.contains("abierto");

            // Cambiar el texto del botón entre ☰ y x
            this.boton.textContent = estaAbierto ? "x" : "☰";

            // Modificar el atributo aria-expanded entre true y false
            this.boton.setAttribute("aria-expanded", estaAbierto ? "true" : "false");
        }
    }
}

// Instanciación del objeto fuera de la declaración de la clase
const menu = new Menu();