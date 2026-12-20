/**
 * Clase Etapa para leer localmente el archivo etapaEsquema.xml mediante API File
 * y generar dinámicamente la información de la etapa en etapa.html.
 * Asignatura: Software y Estándares para la Web
 * Proyecto: LaVuelta2026
 */
class Etapa {
    /**
     * Tareas 2 y 5 (Ej. 4): Inicializa el atributo xml y registra el evento "change"
     * en el input de selección de archivo.
     */
    constructor() {
        this.xml = null;
        this.documentoXML = null;
        this.inputArchivo = document.getElementById("archivoXML");

        if (this.inputArchivo) {
            this.inputArchivo.addEventListener("change", () => this.cargarArchivo());
        }
    }

    /**
     * Tarea 5 (Ej. 4): Lee el archivo etapaEsquema.xml desde la máquina cliente con API File,
     * guarda el contenido en this.xml e invoca procesarXML() al finalizar.
     */
    cargarArchivo() {
        const archivo = this.inputArchivo.files[0];
        if (!archivo) {
            return;
        }

        const lector = new FileReader();

        lector.onload = (evento) => {
            this.xml = evento.target.result;
            this.procesarXML();
        };

        lector.onerror = () => {
            console.error("Error al leer el archivo etapaEsquema.xml.");
        };

        lector.readAsText(archivo, "UTF-8");
    }

    /**
     * Parsea el XML y ejecuta en orden todas las tareas de generación del DOM,
     * incluyendo la carga del mapa dinámico KML debajo de la altimetría.
     */
    procesarXML() {
        if (!this.xml) {
            return;
        }

        const xmlDoc = $.parseXML(this.xml);
        this.documentoXML = $(xmlDoc);

        this.actualizarTitulo();
        this.generarInformacionGeneral();
        this.generarClasificaciones();
        this.generarMultimedia();
        this.generarAltimetria();

        // Tarea 6 (Ej. 5): Crear el cargador KML y leer el mapa debajo de la altimetría
        const cargadorKML = new CargadorKML("xml/etapa.kml");
        cargadorKML.leerArchivoKML();

        this.limpiarSelector();
    }

    /**
     * Convierte duraciones XML Schema (ej. "PT3H56M33S") a formato legible "HH:MM:SS".
     */
    formatearDuracion(valor) {
        if (!valor) return "";
        const coincidencia = valor.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
        if (!coincidencia) {
            return valor;
        }
        const horas = String(coincidencia[1] || "0").padStart(2, "0");
        const minutos = String(coincidencia[2] || "0").padStart(2, "0");
        const segundos = String(coincidencia[3] || "0").padStart(2, "0");
        return `${horas}:${minutos}:${segundos}`;
    }

    /**
     * Tarea 6 (Ej. 4): Actualiza el encabezado <h2> de etapa.html.
     */
    actualizarTitulo() {
        const $datos = this.documentoXML.find("datosEtapa");
        const numEtapa = $datos.find("numero").text().trim();
        const salidaEtapa = $datos.find("salidaEtapa").text().trim();
        const metaEtapa = $datos.find("llegadaEtapa").text().trim();
        const fechaEtapa = $datos.find("fecha").text().trim();

        $("main > h2").text(`Etapa ${numEtapa}: ${salidaEtapa} a ${metaEtapa} (${fechaEtapa})`);
    }

    /**
     * Tarea 7 (Ej. 4): Crea la sección "Datos" con la información general y referencias.
     */
    generarInformacionGeneral() {
        const $seccion = $("<section>");
        const $h3Datos = $("<h3>").text("Datos");

        const $datos = this.documentoXML.find("datosEtapa");
        const $nodoLongitud = $datos.find("longitudEtapa");
        const longitud = `${$nodoLongitud.text().trim()} ${$nodoLongitud.attr("unidad") || "km"}`;

        const $nodoDesnivel = $datos.find("desnivel");
        const desnivel = `${$nodoDesnivel.text().trim()} ${$nodoDesnivel.attr("unidad") || "m"}`;

        const tiempoGanador = this.formatearDuracion($datos.find("tiempoGanador").text().trim());

        const $salida = this.documentoXML.find("puntosSalidaMeta > salida");
        const salidaLat = $salida.find("latitudGeografica").text().trim();
        const salidaLon = $salida.find("longitudGeografica").text().trim();
        const salidaAlt = $salida.find("altitud").text().trim();
        const coordSalida = `Latitud ${salidaLat}°, Longitud ${salidaLon}°, Altitud ${salidaAlt} m`;

        const $meta = this.documentoXML.find("puntosSalidaMeta > meta");
        const metaLat = $meta.find("latitudGeografica").text().trim();
        const metaLon = $meta.find("longitudGeografica").text().trim();
        const metaAlt = $meta.find("altitud").text().trim();
        const coordMeta = `Latitud ${metaLat}°, Longitud ${metaLon}°, Altitud ${metaAlt} m`;

        const $listaDatos = $("<ul>");
        $listaDatos.append($("<li>").text(`Longitud: ${longitud}`));
        $listaDatos.append($("<li>").text(`Desnivel: ${desnivel}`));
        $listaDatos.append($("<li>").text(`Tiempo del ganador: ${tiempoGanador}`));
        $listaDatos.append($("<li>").text(`Coordenadas de salida: ${coordSalida}`));
        $listaDatos.append($("<li>").text(`Coordenadas de meta: ${coordMeta}`));

        const $h4Referencias = $("<h4>").text("Referencias");
        const $listaReferencias = $("<ul>");

        this.documentoXML.find("referencias > referencia").each((_, elem) => {
            const $ref = $(elem);
            const url = $ref.attr("url");
            const titulo = $ref.attr("titulo") || url;

            if (url) {
                const $enlace = $("<a>")
                    .attr({
                        href: url,
                        target: "_blank",
                        rel: "noopener noreferrer"
                    })
                    .text(titulo);
                $listaReferencias.append($("<li>").append($enlace));
            }
        });

        $seccion.append($h3Datos).append($listaDatos).append($h4Referencias).append($listaReferencias);
        $("main").append($seccion);
    }

    /**
     * Tarea 8 (Ej. 4): Crea la sección "Clasificaciones".
     */
    generarClasificaciones() {
        const $seccion = $("<section>");
        $seccion.append($("<h3>").text("Clasificaciones"));

        const $h4Etapa = $("<h4>").text("Clasificación de la etapa");
        const $olEtapa = $("<ol>");
        this.documentoXML.find("clasificacionEtapa > puesto").each((_, elem) => {
            const $puesto = $(elem);
            const corredor = $puesto.find("corredor").text().trim();
            const equipo = $puesto.find("equipo").text().trim();
            const tiempo = this.formatearDuracion($puesto.find("tiempo").text().trim());
            const diferencia = $puesto.find("diferencia").text().trim();
            const textoDif = diferencia && diferencia !== "0" ? ` (+${diferencia} s)` : "";

            $olEtapa.append($("<li>").text(`${corredor} (${equipo}) - ${tiempo}${textoDif}`));
        });

        const $h4General = $("<h4>").text("Clasificación general");
        const $olGeneral = $("<ol>");
        this.documentoXML.find("clasificacionGeneral > puestoGeneral").each((_, elem) => {
            const $puesto = $(elem);
            const corredor = $puesto.find("corredor").text().trim();
            const equipo = $puesto.find("equipo").text().trim();
            const tiempoTotal = this.formatearDuracion($puesto.find("tiempoTotal").text().trim());
            const diferencia = $puesto.find("diferenciaGeneral").text().trim();
            const textoDif = diferencia && diferencia !== "0" ? ` (+${diferencia} s)` : "";

            $olGeneral.append($("<li>").text(`${corredor} (${equipo}) - ${tiempoTotal}${textoDif}`));
        });

        const $h4Equipos = $("<h4>").text("Clasificación general por equipos");
        const $olEquipos = $("<ol>");
        this.documentoXML.find("clasificacionEquipos > equipoClasificado").each((_, elem) => {
            const $eq = $(elem);
            const nombreEquipo = $eq.find("nombreEquipo").text().trim();
            const tiempoEquipo = this.formatearDuracion($eq.find("tiempoEquipo").text().trim());
            const diferencia = $eq.find("diferenciaEquipo").text().trim();
            const textoDif = diferencia && diferencia !== "0" ? ` (+${diferencia} s)` : "";

            $olEquipos.append($("<li>").text(`${nombreEquipo} - ${tiempoEquipo}${textoDif}`));
        });

        $seccion
            .append($h4Etapa).append($olEtapa)
            .append($h4General).append($olGeneral)
            .append($h4Equipos).append($olEquipos);

        $("main").append($seccion);
    }

    /**
     * Tarea 9 (Ej. 4): Crea la sección "Multimedia".
     */
    generarMultimedia() {
        const $seccion = $("<section>");
        $seccion.append($("<h3>").text("Multimedia"));

        this.documentoXML.find("galeriaFotografias > fotografia").each((_, elem) => {
            const $foto = $(elem);
            const src = $foto.text().trim();
            const alt = $foto.attr("descripcion") || "Fotografía de la etapa 16";

            if (src) {
                $seccion.append($("<img>").attr({ src: src, alt: alt }));
            }
        });

        this.documentoXML.find("galeriaVideos > video").each((_, elem) => {
            const $vid = $(elem);
            const src = $vid.text().trim();

            if (src) {
                const $video = $("<video>").attr({
                    src: src,
                    controls: true
                });
                $seccion.append($video);
            }
        });

        this.documentoXML.find("galeriaSonidos > sonido").each((_, elem) => {
            const $son = $(elem);
            const src = $son.text().trim();

            if (src) {
                const $audio = $("<audio>").attr({
                    src: src,
                    controls: true
                });
                $seccion.append($audio);
            }
        });

        $("main").append($seccion);
    }

    /**
     * Tarea 10 (Ej. 4): Crea la sección "Altimetría" con el gráfico SVG.
     */
    generarAltimetria() {
        const $seccion = $("<section>");
        const $h3 = $("<h3>").text("Altimetría");
        const $img = $("<img>").attr({
            src: "xml/altimetria.svg",
            alt: "Gráfico de altimetría de la etapa 16"
        });

        $seccion.append($h3).append($img);
        $("main").append($seccion);
    }

    /**
     * Tarea 11 (Ej. 4): Elimina el <label> y el <input> de selección del archivo XML.
     */
    limpiarSelector() {
        $('label[for="archivoXML"]').remove();
        $("#archivoXML").remove();
    }
}

/**
 * Clase CargadorKML para leer el archivo etapa.kml mediante fetch()
 * y representar el recorrido y punto de salida sobre un mapa dinámico de Leaflet.
 */
class CargadorKML {
    /**
     * Tarea 3 (Ej. 5): Inicializa la ruta del fichero KML y los atributos de almacenamiento.
     * @param {string} ruta_kml - Ruta relativa al archivo etapa.kml en el proyecto.
     */
    constructor(ruta_kml) {
        this.ruta_kml = ruta_kml;
        this.xml = null;
        this.puntos_kml = [];
        this.salida = null;
    }

    /**
     * Tarea 4 (Ej. 5): Obtiene el archivo etapa.kml mediante fetch(), guarda su texto en this.xml
     * e invoca procesarArchivoKML() e insertarCapaKML() en ese orden.
     */
    leerArchivoKML() {
        fetch(this.ruta_kml)
            .then((respuesta) => {
                if (!respuesta.ok) {
                    throw new Error(`No se pudo cargar el archivo KML (${respuesta.status})`);
                }
                return respuesta.text();
            })
            .then((textoKML) => {
                this.xml = textoKML;
                this.procesarArchivoKML();
                this.insertarCapaKML();
            })
            .catch((error) => {
                console.error("Error al leer el archivo etapa.kml:", error);
            });
    }

    /**
     * Tarea 5 (Ej. 5): Procesa el contenido KML usando DOMParser para extraer todos los puntos
     * en this.puntos_kml ([latitud, longitud]) y el punto de salida en this.salida.
     */
    procesarArchivoKML() {
        if (!this.xml) {
            return;
        }

        const parser = new DOMParser();
        const docKML = parser.parseFromString(this.xml, "text/xml");

        this.puntos_kml = [];
        this.salida = null;

        // Extraer coordenadas de LineString si existe; en su defecto, de todos los nodos coordinates
        const nodosLineString = docKML.querySelectorAll("LineString coordinates");
        const nodosCoordenadas = nodosLineString.length > 0
            ? nodosLineString
            : docKML.querySelectorAll("coordinates");

        nodosCoordenadas.forEach((nodo) => {
            const bloques = nodo.textContent.trim().split(/\s+/);
            bloques.forEach((bloque) => {
                const partes = bloque.split(",");
                if (partes.length >= 2) {
                    const longitud = parseFloat(partes[0]);
                    const latitud = parseFloat(partes[1]);
                    if (!Number.isNaN(latitud) && !Number.isNaN(longitud)) {
                        this.puntos_kml.push([latitud, longitud]);
                    }
                }
            });
        });

        // Establecer el punto de salida (primer punto del trazado o primer Point del KML)
        const primerPunto = docKML.querySelector("Point coordinates");
        if (primerPunto) {
            const partes = primerPunto.textContent.trim().split(",");
            const lonSalida = parseFloat(partes[0]);
            const latSalida = parseFloat(partes[1]);
            if (!Number.isNaN(latSalida) && !Number.isNaN(lonSalida)) {
                this.salida = [latSalida, lonSalida];
            }
        }

        if (!this.salida && this.puntos_kml.length > 0) {
            this.salida = this.puntos_kml[0];
        }
    }

    /**
     * Tarea 6 (Ej. 5): Crea el encabezado <h3> "Mapa dinámico" y el bloque <div> debajo de la altimetría,
     * centra el mapa en el punto de salida, coloca un marcador y dibuja la polilínea del recorrido.
     */
    insertarCapaKML() {
        if (!this.salida || this.puntos_kml.length === 0) {
            return;
        }

        const $h3Mapa = $("<h3>").text("Mapa dinámico");
        const $contenedorMapa = $("<div>");

        $("main").append($h3Mapa).append($contenedorMapa);

        // Inicializar mapa de Leaflet sobre el elemento DOM del <div>
        const mapa = L.map($contenedorMapa[0]).setView(this.salida, 9);

        // Capa base de OpenStreetMap
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(mapa);

        // Marcador en el punto de salida
        L.marker(this.salida)
            .addTo(mapa)
            .bindPopup("Salida de la etapa")
            .openPopup();

        // Línea visible conectando todos los puntos del recorrido KML
        L.polyline(this.puntos_kml, {
            color: "#660000",
            weight: 4,
            opacity: 0.85
        }).addTo(mapa);
    }
}

// Instanciación del objeto Etapa fuera de la clase
const etapa = new Etapa();