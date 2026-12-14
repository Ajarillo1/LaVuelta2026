/**
 * Clase Ciudad para gestionar la información de la ciudad de salida (Cortegana)
 * y consultar su tiempo meteorológico actual desde la API XML de OpenWeatherMap.
 * Asignatura: Software y Estándares para la Web
 * Proyecto: LaVuelta2026
 */
class Ciudad {
    /**
     * Constructor de la clase Ciudad.
     * @param {string} nombre - Nombre de la ciudad.
     * @param {string} pais - País al que pertenece.
     * @param {string} gentilicio - Gentilicio de sus habitantes.
     */
    constructor(nombre, pais, gentilicio) {
        this.nombre = nombre;
        this.pais = pais;
        this.gentilicio = gentilicio;
        this.poblacion = 0;
        this.coordenadas = { latitud: 0, longitud: 0 };
        this.meteorologia = null;
    }

    /**
     * Asigna los datos secundarios de población y coordenadas geográficas.
     * @param {number} poblacion - Número de habitantes.
     * @param {Object} coordenadas - Objeto con propiedades latitud y longitud.
     */
    rellenarDatos(poblacion, coordenadas) {
        this.poblacion = poblacion;
        this.coordenadas = coordenadas;
    }

    getNombre() {
        return this.nombre;
    }

    getPais() {
        return this.pais;
    }

    getInfoSecundaria() {
        return `<ul>
                    <li>Gentilicio: ${this.gentilicio}</li>
                    <li>Población: ${this.poblacion.toLocaleString("es-ES")} habitantes</li>
                </ul>`;
    }

    escribirCoordenadas() {
        const main = document.querySelector("main");
        if (main) {
            const p = document.createElement("p");
            p.textContent = `Coordenadas geográficas: Latitud ${this.coordenadas.latitud}°, Longitud ${this.coordenadas.longitud}°`;
            main.appendChild(p);
        }
    }

    /**
     * Renderiza en meteorologia.html la sección inicial con los datos base de la ciudad.
     */
    mostrarInfoCiudad() {
        const main = document.querySelector("main");
        if (!main) return;

        const seccion = document.createElement("section");
        const encabezado = document.createElement("h3");
        encabezado.textContent = `${this.getNombre()} (${this.getPais()})`;

        seccion.appendChild(encabezado);
        seccion.innerHTML += this.getInfoSecundaria();
        main.appendChild(seccion);

        this.escribirCoordenadas();
    }

    /**
     * Tarea 3: Realiza una llamada AJAX mediante jQuery al servicio web de OpenWeatherMap
     * solicitando la información meteorológica actual en formato XML (mode=xml).
     */
    getMeteorologia() {
        const apiKey = "3c163585c708de2eba3c883cea97eaa9";
        const url = "https://api.openweathermap.org/data/2.5/weather";

        $.ajax({
            dataType: "xml",
            url: url,
            method: "GET",
            data: {
                lat: this.coordenadas.latitud,
                lon: this.coordenadas.longitud,
                appid: apiKey,
                mode: "xml",
                units: "metric",
                lang: "es"
            },
            success: (datosXML) => {
                this.procesarXML(datosXML);
            },
            error: (jqXHR, textStatus, errorThrown) => {
                console.error(`Error al obtener la meteorología XML: ${textStatus} - ${errorThrown}`);
            }
        });
    }

    /**
     * Tarea 4: Extrae del objeto XML recibido los parámetros meteorológicos requeridos
     * mediante selectores de jQuery y lanza su visualización en pantalla.
     * @param {XMLDocument} datosXML - Documento XML devuelto por OpenWeatherMap.
     */
    procesarXML(datosXML) {
        const $xml = $(datosXML);

        const temperatura = $xml.find("temperature").attr("value");
        const sensacionTermica = $xml.find("feels_like").attr("value");
        const humedad = $xml.find("humidity").attr("value");
        const presion = $xml.find("pressure").attr("value");
        const velocidadViento = $xml.find("wind > speed").attr("value");
        const direccionVientoNombre = $xml.find("wind > direction").attr("name") || "";
        const direccionVientoGrados = $xml.find("wind > direction").attr("value") || "";
        const salidaSolUTC = $xml.find("city > sun").attr("rise");
        const puestaSolUTC = $xml.find("city > sun").attr("set");
        const icono = $xml.find("weather").attr("icon");
        const descripcionTiempo = $xml.find("weather").attr("value") || "Icono del tiempo actual";

        // Conversión de las horas UTC del XML (YYYY-MM-DDTHH:MM:SS) a hora local legible
        const formatearHora = (fechaISO) => {
            if (!fechaISO) return "No disponible";
            const fecha = new Date(`${fechaISO}Z`);
            return fecha.toLocaleTimeString("es-ES", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit"
            });
        };

        this.meteorologia = {
            temperatura,
            sensacionTermica,
            humedad,
            presion,
            velocidadViento,
            direccionViento: direccionVientoNombre
                ? `${direccionVientoNombre} (${direccionVientoGrados}°)`
                : `${direccionVientoGrados}°`,
            salidaSol: formatearHora(salidaSolUTC),
            puestaSol: formatearHora(puestaSolUTC),
            icono,
            descripcionTiempo
        };

        this.mostrarMeteorologia();
    }

    /**
     * Tarea 5: Crea una nueva <section> en meteorologia.html con el encabezado <h3>
     * "El tiempo meteorológico hoy (dd/MM/YYYY)", el icono del tiempo y la lista <ul>
     * con todos los parámetros meteorológicos extraídos.
     */
    mostrarMeteorologia() {
        if (!this.meteorologia) return;

        // Obtener la fecha actual en formato dd/MM/YYYY
        const hoy = new Date();
        const dia = String(hoy.getDate()).padStart(2, "0");
        const mes = String(hoy.getMonth() + 1).padStart(2, "0");
        const anio = hoy.getFullYear();
        const fechaFormateada = `${dia}/${mes}/${anio}`;

        // Creación de elementos mediante jQuery
        const $seccion = $("<section>");
        const $encabezado = $("<h3>").text(`El tiempo meteorológico hoy (${fechaFormateada})`);

        // Ruta oficial del icono en OpenWeatherMap
        const urlIcono = `https://openweathermap.org/img/wn/${this.meteorologia.icono}@2x.png`;
        const $imagen = $("<img>").attr({
            src: urlIcono,
            alt: this.meteorologia.descripcionTiempo
        });

        // Lista no ordenada con los parámetros de la Tarea 3
        const $lista = $("<ul>");
        $lista.append($("<li>").text(`Temperatura actual: ${this.meteorologia.temperatura} °C`));
        $lista.append($("<li>").text(`Sensación térmica: ${this.meteorologia.sensacionTermica} °C`));
        $lista.append($("<li>").text(`Humedad: ${this.meteorologia.humedad} %`));
        $lista.append($("<li>").text(`Presión atmosférica: ${this.meteorologia.presion} hPa`));
        $lista.append($("<li>").text(`Velocidad del viento: ${this.meteorologia.velocidadViento} m/s`));
        $lista.append($("<li>").text(`Dirección del viento: ${this.meteorologia.direccionViento}`));
        $lista.append($("<li>").text(`Hora de salida del sol: ${this.meteorologia.salidaSol}`));
        $lista.append($("<li>").text(`Hora de puesta del sol: ${this.meteorologia.puestaSol}`));

        $seccion.append($encabezado).append($imagen).append($lista);
        $("main").append($seccion);
    }
}

// Instanciación de la ciudad de salida de la Etapa 16 (Cortegana)
const ciudadSalida = new Ciudad("Cortegana", "España", "corteganés / corteganesa");
ciudadSalida.rellenarDatos(4636, { latitud: 37.9094, longitud: -6.8194 });
ciudadSalida.mostrarInfoCiudad();
ciudadSalida.getMeteorologia();