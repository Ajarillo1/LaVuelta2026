/**
 * Clase Carrusel para gestionar la galería de imágenes desde la API de Flickr.
 * Asignatura: Software y Estándares para la Web
 * Proyecto: LaVuelta2026
 */
class Carrusel {
    /**
     * Constructor de la clase Carrusel.
     * @param {string} [busqueda=""] - Término de búsqueda para la llamada a la API de Flickr.
     */
    constructor(busqueda = "") {
        this.busqueda = busqueda;
        this.actual = 0;
        this.maximo = 4;
        this.fotografias = [];
    }

    /**
     * Realiza una llamada AJAX mediante jQuery al servicio web de Flickr
     * para obtener un objeto JSON con las imágenes que coincidan con el término de búsqueda.
     */
    getFotografias() {
        const flickrAPI = "https://api.flickr.com/services/feeds/photos_public.gne?jsoncallback=?";

        $.getJSON(flickrAPI, {
            tags: this.busqueda,
            tagmode: "any",
            format: "json"
        })
        .done((datos) => {
            if (datos && Array.isArray(datos.items)) {
                datos.items.forEach((item) => {
                    if (item.media && item.media.m) {
                        item.media.m = item.media.m.replace("_m.jpg", "_z.jpg");
                    }
                });
            }

            this.procesarJSONFotografias(datos);
        })
        .fail((jqXHR, textStatus, errorThrown) => {
            console.error(`Error al obtener fotografías de Flickr: ${textStatus} - ${errorThrown}`);
        });
    }

    /**
     * Extrae la URL y el texto alternativo (descripción, título o texto por defecto)
     * de 5 fotografías diferentes del objeto JSON.
     * @param {Object} datos - Objeto JSON devuelto por la API de Flickr.
     */
    procesarJSONFotografias(datos) {
        if (!datos || !Array.isArray(datos.items)) {
            return;
        }

        this.fotografias = [];
        const total = Math.min(this.maximo + 1, datos.items.length);

        for (let i = 0; i < total; i++) {
            const item = datos.items[i];

            // 1. Buscar descripción real en el HTML de item.description (a partir del tercer <p>)
            let textoAlternativo = "";
            if (item.description) {
                const parrafos = $("<div>").html(item.description).find("p");
                if (parrafos.length > 2) {
                    textoAlternativo = parrafos.slice(2).text().trim();
                }
            }

            // 2. Si no tiene descripción, comprobar si tiene título válido
            if (!textoAlternativo && item.title && item.title.trim() !== "" && item.title.trim().toLowerCase() !== "untitled") {
                textoAlternativo = item.title.trim();
            }

            // 3. Si tampoco tiene título, asignar texto alternativo por defecto
            if (!textoAlternativo) {
                textoAlternativo = "Fotografía de La Vuelta Ciclista a España";
            }

            this.fotografias.push({
                alt: textoAlternativo,
                url: item.media.m
            });
        }

        if (this.fotografias.length > 0) {
            this.mostrarFotografias();
        }
    }

    /**
     * Crea mediante jQuery un <article> con un <h2> "Instantáneas de LaVuelta"
     * y un <img> con la primera fotografía y su atributo alt.
     */
    mostrarFotografias() {
        const primeraFoto = this.fotografias[this.actual];
        if (!primeraFoto) {
            return;
        }

        const articulo = $("<article>");
        const encabezado = $("<h2>").text("Instantáneas de LaVuelta");
        const imagen = $("<img>").attr({
            src: primeraFoto.url,
            alt: primeraFoto.alt
        });

        articulo.append(encabezado).append(imagen);
        $("main").append(articulo);

        setInterval(this.cambiarFotografia.bind(this), 3000);
    }

    /**
     * Actualiza cada 3 segundos tanto la ruta (src) como el texto alternativo (alt)
     * de la fotografía mostrada en pantalla.
     */
    cambiarFotografia() {
        this.actual++;
        if (this.actual > this.maximo) {
            this.actual = 0;
        }

        const fotoSiguiente = this.fotografias[this.actual];
        if (fotoSiguiente) {
            $("article h2 + img").attr({
                src: fotoSiguiente.url,
                alt: fotoSiguiente.alt
            });
        }
    }
}

const carrusel = new Carrusel("Vuelta a España");
carrusel.getFotografias();