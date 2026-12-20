

/**
 * Clase Buscador para filtrar y resaltar términos de texto en el DOM de la página.
 * Asignatura: Software y Estándares para la Web
 * Proyecto: LaVuelta2026
 */
class Buscador {
    /**
     * Constructor de la clase Buscador (Tarea 6).
     * Configura los manejadores para el clic en la lupa y la tecla Enter en el input.
     */
    constructor() {
        const imagenLupa = document.querySelector("search label img");
        const inputBusqueda = document.querySelector("search input#busqueda");

        if (imagenLupa) {
            imagenLupa.addEventListener("click", this.buscar.bind(this));
        }

        if (inputBusqueda) {
            inputBusqueda.addEventListener("keypress", (event) => {
                if (event.key === "Enter") {
                    event.preventDefault();
                    this.buscar();
                }
            });
        }
    }

    /**
     * Tarea 8: Elimina las etiquetas <mark> creadas en una búsqueda anterior
     * restaurando el nodo de texto original y normalizando el body.
     */
    limpiar_busqueda() {
        const marcas = document.querySelectorAll("mark");
        marcas.forEach((mark) => {
            const textoNodo = document.createTextNode(mark.textContent);
            mark.replaceWith(textoNodo);
        });
        document.body.normalize();
    }

    /**
     * Tarea 7: Ejecuta la búsqueda del texto ingresado por el usuario utilizando
     * TreeWalker y resalta las coincidencias con el elemento <mark>.
     */
    buscar() {
        // Primera instrucción: limpiar resultados previos (Tarea 8)
        this.limpiar_busqueda();

        const inputBusqueda = document.querySelector("search input#busqueda");
        if (!inputBusqueda) return;

        const textoABuscar = inputBusqueda.value.trim();
        if (textoABuscar === "") return;

        // 1. Objeto RegExp insensible a mayúsculas/minúsculas y búsqueda global
        const regexp = new RegExp(textoABuscar, "gi");
        const resultados = [];

        // 2. TreeWalker para recorrer únicamente los nodos de texto del <body>
        const walker = document.createTreeWalker(
            document.querySelector("body"),
            NodeFilter.SHOW_TEXT,
            {
                acceptNode: (node) => {
                    // Evitar buscar dentro del propio input de búsqueda o elementos de script/style
                    const padre = node.parentElement;
                    if (!padre) return NodeFilter.FILTER_REJECT;
                    
                    const tagPadre = padre.tagName.toLowerCase();
                    if (tagPadre === "script" || tagPadre === "style" || tagPadre === "search" || padre.closest("search")) {
                        return NodeFilter.FILTER_REJECT;
                    }
                    return NodeFilter.FILTER_ACCEPT;
                }
            }
        );

        // 3 y 4. Iteración sobre los nodos y filtro mediante test()
        let nodoActual = walker.nextNode();
        while (nodoActual) {
            regexp.lastIndex = 0; // Reiniciar índice para el flag 'g'
            if (regexp.test(nodoActual.textContent)) {
                resultados.push(nodoActual);
            }
            nodoActual = walker.nextNode();
        }

        // 5. Recorrido del array resultados e inserción de la etiqueta <mark>
        resultados.forEach((node) => {
            const nuevoTexto = node.textContent.replaceAll(regexp, "<mark>$&</mark>");
            node.parentElement.innerHTML = nuevoTexto;
        });
    }
}

// Instanciación del objeto Buscador fuera de la declaración de la clase
const buscador = new Buscador();