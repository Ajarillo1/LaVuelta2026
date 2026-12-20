/**
 * Clase Noticias para consultar y mostrar noticias desde TheNewsApi mediante fetch().
 * Asignatura: Software y Estándares para la Web
 * Proyecto: LaVuelta2026
 */
class Noticias {
    /**
     * Tarea 3: Constructor de la clase Noticias.
     * Inicializa el término de búsqueda y la parte fija de la URL de TheNewsApi.
     * @param {string} busqueda - Término de búsqueda para la consulta.
     */
    constructor(busqueda) {
        this.busqueda = busqueda;
        this.url = "https://api.thenewsapi.com/v1/news/all";
        this.apiKey = "MWrVVAHO2JIT9llimMW1P83hD6BJwLWbAGEhSE6n"; 
    }

    /**
     * Tarea 4: Realiza una llamada al servicio web de noticias utilizando fetch()
     * y devuelve la promesa con los datos convertidos a JSON.
     * @returns {Promise<Object>} Promesa que resuelve el objeto JSON de noticias.
     */
    buscar() {
        const parametros = new URLSearchParams({
            api_token: this.apiKey,
            search: this.busqueda,
            language: "es",
            limit: "3"
        });

        const urlCompleta = `${this.url}?${parametros.toString()}`;

        return fetch(urlCompleta)
            .then((respuesta) => {
                if (!respuesta.ok) {
                    throw new Error(`Error HTTP ${respuesta.status}: ${respuesta.statusText}`);
                }
                return respuesta.json();
            })
            .then((datosJSON) => {
                this.procesarInformacion(datosJSON);
                return datosJSON;
            })
            .catch((error) => {
                console.error("Error al obtener las noticias de TheNewsApi:", error);
            });
    }

    /**
     * Tarea 5: Extrae del objeto JSON devuelto por TheNewsApi el listado de noticias
     * con su titular, entradilla y enlace a la fuente.
     * @param {Object} datosJSON - Objeto JSON recibido de la API.
     */
    procesarInformacion(datosJSON) {
        if (!datosJSON || !Array.isArray(datosJSON.data)) {
            return;
        }

        this.noticias = datosJSON.data.map((item) => ({
            titular: item.title || "Sin titular",
            entradilla: item.description || item.snippet || "Sin descripción disponible.",
            enlace: item.url || "#",
            fuente: item.source || "Fuente original"
        }));

        this.mostrarNoticias();
    }

    /**
     * Tarea 6: Crea en index.html, debajo del carrusel de imágenes, una <section>
     * con el encabezado <h3> "Noticias" y los datos de cada noticia usando jQuery.
     */
    mostrarNoticias() {
        const $seccion = $("<section>");
        const $tituloSeccion = $("<h3>").text("Noticias");
        $seccion.append($tituloSeccion);

        if (this.noticias.length === 0) {
            $seccion.append($("<p>").text("No se han encontrado noticias recientes para esta búsqueda."));
        } else {
            this.noticias.forEach((noticia) => {
                const $titular = $("<h4>").text(noticia.titular);
                const $entradilla = $("<p>").text(noticia.entradilla);
                const $enlace = $("<a>")
                    .attr({
                        href: noticia.enlace,
                        target: "_blank",
                        rel: "noopener noreferrer"
                    })
                    .text(`Leer noticia completa (${noticia.fuente})`);
                const $parrafoEnlace = $("<p>").append($enlace);

                $seccion.append($titular).append($entradilla).append($parrafoEnlace);
            });
        }

        // Insertar siempre después del carrusel (<article>) si ya está cargado, o al final de <main>
        const $carrusel = $("main > article");
        if ($carrusel.length > 0) {
            $carrusel.after($seccion);
        } else {
            $("main").append($seccion);
        }
    }
}

// Instanciación fuera de la clase con "Vuelta a España" y tu equipo de equipo.html
const noticias = new Noticias('"Vuelta a España" | "Red Bull BORA"');
noticias.buscar();