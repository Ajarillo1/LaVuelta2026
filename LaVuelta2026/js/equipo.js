/**
 * Clase Ciclista para representar la información de cada corredor.
 * Asignatura: Software y Estándares para la Web
 * Proyecto: LaVuelta2026
 */
class Ciclista {
    /**
     * Constructor de la clase Ciclista.
     * @param {string} nombre - Nombre del ciclista.
     * @param {string} apellidos - Apellidos del ciclista.
     * @param {number|string} dorsal - Número de dorsal.
     * @param {string} fechaNacimiento - Fecha de nacimiento.
     * @param {string} nacionalidad - Nacionalidad.
     */
    constructor(nombre, apellidos, dorsal, fechaNacimiento, nacionalidad) {
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.dorsal = dorsal;
        this.fechaNacimiento = fechaNacimiento;
        this.nacionalidad = nacionalidad;
    }

    /**
     * Devuelve el nombre completo del ciclista.
     * @returns {string} Formato: Nombre - Apellidos
     */
    getNombreCompleto() {
        return `${this.nombre} - ${this.apellidos}`;
    }

    /**
     * Devuelve el dorsal del ciclista.
     * @returns {number|string}
     */
    getDorsal() {
        return this.dorsal;
    }

    /**
     * Devuelve la fecha de nacimiento y la nacionalidad del ciclista.
     * @returns {string} Formato: fecha, nacionalidad
     */
    getInformacionAdicional() {
        return `${this.fechaNacimiento}, ${this.nacionalidad}`;
    }
}

/**
 * Clase Equipo para representar la información del equipo.
 */
class Equipo {
    /**
     * Constructor de la clase Equipo.
     * @param {string} nombre - Nombre del equipo.
     * @param {string} codigoUCI - Código UCI oficial del equipo.
     * @param {string} pais - País al que representa.
     */
    constructor(nombre, codigoUCI, pais) {
        this.nombre = nombre;
        this.codigoUCI = codigoUCI;
        this.pais = pais;
        this.gerente = "";
        this.categoria = "";
        this.web = "";
        this.alineacion = [];
    }

    /**
     * Rellena el valor del resto de atributos existentes.
     * @param {string} gerente - Nombre del director o gerente del equipo.
     * @param {string} categoria - Categoría del equipo.
     * @param {string} web - Dirección web oficial o ficha en La Vuelta.
     */
    rellenarAtributos(gerente, categoria, web) {
        this.gerente = gerente;
        this.categoria = categoria;
        this.web = web;
    }

    /**
     * Devuelve el nombre del equipo y su código UCI.
     * @returns {string}
     */
    datosBasicos() {
        return `${this.nombre} (${this.codigoUCI})`;
    }

    /**
     * Devuelve el nombre del país al que representa.
     * @returns {string}
     */
    getPais() {
        return this.pais;
    }

    /**
     * Devuelve la información secundaria del equipo estructurada en una lista <ul>.
     * @returns {string}
     */
    getInformacionSecundaria() {
        return `<ul>
            <li>Director: ${this.gerente}</li>
            <li>Categoría: ${this.categoria}</li>
        </ul>`;
    }

    /**
     * Escribe la dirección web oficial en la primera sección del documento HTML.
     */
    getPaginaWeb() {
        const primeraSeccion = document.querySelector("main section");
        if (primeraSeccion) {
            const parrafoWeb = document.createElement("p");
            const enlaceWeb = document.createElement("a");
            
            enlaceWeb.href = this.web;
            enlaceWeb.title = `Ficha oficial del equipo ${this.nombre} en La Vuelta`;
            enlaceWeb.textContent = `Página oficial del equipo en La Vuelta: ${this.web}`;
            
            parrafoWeb.appendChild(enlaceWeb);
            primeraSeccion.appendChild(parrafoWeb);
        }
    }

    /**
     * Lee asíncronamente el fichero lavuelta.json y filtra la información del equipo.
     */
    async leerEquipo() {
        try {
            const respuesta = await fetch("js/lavuelta.json");
            if (!respuesta.ok) {
                console.error(`Error HTTP: ${respuesta.status} al cargar lavuelta.json`);
                return;
            }
            const datos = await respuesta.json();
            
            const listaEquipos = Array.isArray(datos) ? datos : (datos.equipos || datos.teams || []);
            
            // Buscar por codigo_uci o codigoUCI coincidiendo con this.codigoUCI
            const equipoEncontrado = listaEquipos.find(eq => {
                const cod = eq.codigo_uci || eq.codigoUCI || eq.codigo || eq.uci || eq.id;
                return cod && cod.toString().toUpperCase() === this.codigoUCI.toUpperCase();
            });

            if (equipoEncontrado) {
                const corredores = equipoEncontrado.corredores || 
                                   equipoEncontrado.ciclistas || 
                                   equipoEncontrado.alineacion || [];
                this.alinearCiclistas(corredores);
            } else {
                console.warn(`No se encontró el equipo con código UCI "${this.codigoUCI}" en lavuelta.json`);
            }
        } catch (error) {
            console.error("Error al leer lavuelta.json:", error);
        }
    }

    /**
     * Recorre los corredores recibidos y crea los objetos Ciclista.
     * @param {Array} datosCiclistas - Array de corredores desde el JSON.
     */
    alinearCiclistas(datosCiclistas) {
        if (Array.isArray(datosCiclistas)) {
            datosCiclistas.forEach(c => {
                const ciclista = new Ciclista(
                    c.nombre,
                    c.apellidos,
                    c.dorsal,
                    c.fecha_nacimiento || c.fechaNacimiento || c.nacimiento,
                    c.nacionalidad
                );
                this.alineacion.push(ciclista);
            });
        }
    }

    /**
     * Renderiza las tarjetas de corredores ordenadas por dorsal en el HTML.
     */
    mostrarAlineacion() {
        // Orden ascendente por número de dorsal
        this.alineacion.sort((a, b) => Number(a.getDorsal()) - Number(b.getDorsal()));

        const secciones = document.querySelectorAll("main section");
        let seccionAlineacion = Array.from(secciones).find(sec => {
            const h3 = sec.querySelector("h3");
            return h3 && h3.textContent.toLowerCase().includes("alineación");
        });

        if (!seccionAlineacion && secciones.length > 0) {
            seccionAlineacion = secciones[secciones.length - 1];
        }

        if (seccionAlineacion) {
            const articulosPrevios = seccionAlineacion.querySelectorAll("article");
            articulosPrevios.forEach(art => art.remove());

            this.alineacion.forEach(ciclista => {
                const articulo = document.createElement("article");

                const h4 = document.createElement("h4");
                h4.textContent = ciclista.getNombreCompleto();

                const img = document.createElement("img");
                img.src = "multimedia/icono-ciclista.png";
                img.alt = `Icono genérico de ${ciclista.getNombreCompleto()}`;
                img.width = 128;
                img.height = 128;

                const pDorsal = document.createElement("p");
                pDorsal.textContent = `Dorsal: ${ciclista.getDorsal()}`;

                const pInfo = document.createElement("p");
                pInfo.textContent = ciclista.getInformacionAdicional();

                articulo.appendChild(h4);
                articulo.appendChild(img);
                articulo.appendChild(pDorsal);
                articulo.appendChild(pInfo);

                seccionAlineacion.appendChild(articulo);
            });
        }
    }
}

/* ===================================================
   INSTANCIACIÓN Y EJECUCIÓN (CÓDIGO UCI: APC)
   =================================================== */

const alpecin = new Equipo("Alpecin-Deceuninck", "APC", "Bélgica");
alpecin.rellenarAtributos(
    "Christoph Roodhooft",
    "UCI WorldTeam",
    "https://www.lavuelta.es/es/equipo/APT/alpecin-premier-tech"
);

// 1. Crear e insertar la sección de datos del equipo
const nuevaSeccionEquipo = document.createElement("section");
const encabezadoH3 = document.createElement("h3");
encabezadoH3.textContent = `${alpecin.datosBasicos()} - ${alpecin.getPais()}`;
nuevaSeccionEquipo.appendChild(encabezadoH3);

nuevaSeccionEquipo.insertAdjacentHTML("beforeend", alpecin.getInformacionSecundaria());

const encabezadoH2 = document.querySelector("main h2");
if (encabezadoH2) {
    encabezadoH2.insertAdjacentElement("afterend", nuevaSeccionEquipo);
}

// 2. Insertar enlace web oficial
alpecin.getPaginaWeb();

// 3. Cargar JSON y renderizar alineación
alpecin.leerEquipo().then(() => {
    alpecin.mostrarAlineacion();
});