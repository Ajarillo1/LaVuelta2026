#-------------------------------------------------------------------------------
# Name:        xml2altimetria.py
# Purpose:
#
# Author:      jaril
#
# Created:     27/09/2026
#
# -*- coding: utf-8 -*-
#
# Procesamiento del archivo etapaEsquema.xml
# Genera el archivo altimetria.svg
# Universidad de Oviedo
#-------------------------------------------------------------------------------

import xml.etree.ElementTree as ET


class Xml2Altimetria:

    """
    Lee el archivo etapaEsquema.xml utilizando XPath
    y genera el archivo altimetria.svg.
    """

    def __init__(self, nombreXML, nombreSVG):

        self.nombreXML = nombreXML
        self.nombreSVG = nombreSVG

        # Namespace del archivo XML
        self.espaciosNombres = {
            "uni": "http://www.uniovi.es"
        }

        # Árbol DOM
        self.arbol = None
        self.raiz = None

        # Puntos que forman el perfil
        self.puntosPerfil = []

        # Longitud total de la etapa
        self.longitudEtapa = 0.0

    def leerXML(self):

        """
        Lee el archivo XML y construye el árbol DOM.
        """

        try:

            self.arbol = ET.parse(self.nombreXML)
            self.raiz = self.arbol.getroot()

        except IOError:

            print("No se encuentra el archivo", self.nombreXML)
            exit()

        except ET.ParseError:

            print("Error al analizar el archivo XML")
            exit()

    def obtenerAltitud(self, elemento):

        """
        Obtiene la altitud de un elemento mediante XPath.
        """

        altitud = elemento.find(
            "uni:altitud",
            self.espaciosNombres
        )

        if altitud is None:
            return None

        return float(altitud.text)

    def obtenerDistancia(self, elemento):

        """
        Obtiene la distancia de un elemento mediante XPath.
        Los elementos que no tienen distancia devuelven None.
        """

        distancia = elemento.find(
            "uni:distancia",
            self.espaciosNombres
        )

        if distancia is None:
            return None

        return float(distancia.text)

    def obtenerNombre(self, elemento, nombrePorDefecto):

        """
        Obtiene el nombre de un elemento mediante XPath.
        """

        nombre = elemento.find(
            "uni:nombre",
            self.espaciosNombres
        )

        if nombre is None:
            return nombrePorDefecto

        return nombre.text

    def obtenerLongitudEtapa(self):

        """
        Obtiene la longitud total de la etapa mediante XPath.
        """

        longitud = self.raiz.find(
            "uni:datosEtapa/uni:longitudEtapa",
            self.espaciosNombres
        )

        if longitud is not None:
            self.longitudEtapa = float(longitud.text)

    def obtenerPuntos(self):

        """
        Extrae mediante XPath los puntos que forman el perfil
        altimétrico de la etapa.
        """

        self.puntosPerfil = []

        # ---------------------------------------------------------
        # SALIDA
        # ---------------------------------------------------------

        salida = self.raiz.find(
            "uni:puntosSalidaMeta/uni:salida",
            self.espaciosNombres
        )

        if salida is not None:

            altitud = self.obtenerAltitud(salida)

            if altitud is not None:

                self.puntosPerfil.append({
                    "distancia": 0.0,
                    "altitud": altitud,
                    "tipo": "salida",
                    "nombre": "Salida"
                })

        # ---------------------------------------------------------
        # PUERTOS DE MONTAÑA
        # ---------------------------------------------------------

        puertos = self.raiz.findall(
            "uni:hitos/uni:puertoMontana",
            self.espaciosNombres
        )

        for puerto in puertos:

            distancia = self.obtenerDistancia(puerto)
            altitud = self.obtenerAltitud(puerto)
            nombre = self.obtenerNombre(
                puerto,
                "Puerto de montaña"
            )

            if distancia is not None and altitud is not None:

                self.puntosPerfil.append({
                    "distancia": distancia,
                    "altitud": altitud,
                    "tipo": "puerto",
                    "nombre": nombre
                })

        # ---------------------------------------------------------
        # SPRINTS
        # ---------------------------------------------------------

        sprints = self.raiz.findall(
            "uni:hitos/uni:sprint",
            self.espaciosNombres
        )

        for sprint in sprints:

            distancia = self.obtenerDistancia(sprint)
            altitud = self.obtenerAltitud(sprint)
            nombre = self.obtenerNombre(
                sprint,
                "Sprint"
            )

            if distancia is not None and altitud is not None:

                self.puntosPerfil.append({
                    "distancia": distancia,
                    "altitud": altitud,
                    "tipo": "sprint",
                    "nombre": nombre
                })

        # ---------------------------------------------------------
        # PUNTOS ANÓNIMOS
        # ---------------------------------------------------------

        puntosAnonimos = self.raiz.findall(
            "uni:hitos/uni:puntoAnonimo",
            self.espaciosNombres
        )

        for punto in puntosAnonimos:

            distancia = self.obtenerDistancia(punto)
            altitud = self.obtenerAltitud(punto)
            nombre = self.obtenerNombre(
                punto,
                "Punto anónimo"
            )

            if distancia is not None and altitud is not None:

                self.puntosPerfil.append({
                    "distancia": distancia,
                    "altitud": altitud,
                    "tipo": "anonimo",
                    "nombre": nombre
                })

        # ---------------------------------------------------------
        # META
        # ---------------------------------------------------------

        meta = self.raiz.find(
            "uni:puntosSalidaMeta/uni:meta",
            self.espaciosNombres
        )

        if meta is not None:

            altitud = self.obtenerAltitud(meta)

            if altitud is not None:

                self.puntosPerfil.append({
                    "distancia": self.longitudEtapa,
                    "altitud": altitud,
                    "tipo": "meta",
                    "nombre": "Meta"
                })

        # Ordenar los puntos por distancia
        self.puntosPerfil.sort(
            key=lambda punto: punto["distancia"]
        )

    def obtenerMinimoAltitud(self):

        """
        Obtiene la altitud mínima de los puntos del perfil.
        """

        altitudes = []

        for punto in self.puntosPerfil:
            altitudes.append(punto["altitud"])

        return min(altitudes)

    def obtenerMaximoAltitud(self):

        """
        Obtiene la altitud máxima de los puntos del perfil.
        """

        altitudes = []

        for punto in self.puntosPerfil:
            altitudes.append(punto["altitud"])

        return max(altitudes)

    def calcularCoordenadaX(self, distancia, margenIzquierdo, ancho):

        """
        Calcula la coordenada X de un punto del perfil.
        """

        return (
            margenIzquierdo +
            distancia / self.longitudEtapa * ancho
        )

    def calcularCoordenadaY(
        self,
        altitud,
        margenSuperior,
        alto,
        altitudMinima,
        altitudMaxima
    ):

        """
        Calcula la coordenada Y de un punto del perfil.
        """

        rangoAltitud = altitudMaxima - altitudMinima

        return (
            margenSuperior +
            alto -
            (altitud - altitudMinima) /
            rangoAltitud * alto
        )

    def escribirCabecera(self, archivo):

        """
        Escribe la cabecera del archivo SVG y los estilos.
        """

        archivo.write(
            '<?xml version="1.0" encoding="UTF-8"?>\n'
        )

        archivo.write(
            '<svg xmlns="http://www.w3.org/2000/svg" '
            'width="1400" height="700" '
            'viewBox="0 0 1400 700">\n'
        )

        archivo.write(
            '<style>\n'
            'text { font-family: Arial, sans-serif; }\n'
            '.titulo { font-size: 24px; font-weight: bold; }\n'
            '.subtitulo { font-size: 16px; }\n'
            '.ejes { stroke: black; stroke-width: 2; }\n'
            '.rejilla { stroke: #cccccc; stroke-width: 1; }\n'
            '.perfil { fill: #d9e8f5; stroke: #205493; '
            'stroke-width: 3; }\n'
            '.punto { stroke: black; stroke-width: 1; }\n'
            '.etiqueta { font-size: 13px; }\n'
            '.escala { font-size: 12px; }\n'
            '</style>\n'
        )

        archivo.write(
            '<rect x="0" y="0" width="1400" height="700" '
            'fill="white"/>\n'
        )

        archivo.write(
            '<text x="700" y="35" text-anchor="middle" '
            'class="titulo">'
            'Perfil altimétrico - Etapa 16'
            '</text>\n'
        )

        archivo.write(
            '<text x="700" y="60" text-anchor="middle" '
            'class="subtitulo">'
            'Cortegana - La Rábida. Palos de la Frontera'
            '</text>\n'
        )

    def escribirEjesYRejilla(
        self,
        archivo,
        margenIzquierdo,
        margenSuperior,
        ancho,
        alto,
        altitudMinima,
        altitudMaxima
    ):

        """
        Escribe los ejes y las líneas de escala de altitud.
        """

        # Eje vertical
        archivo.write(
            '<line x1="' + str(margenIzquierdo) +
            '" y1="' + str(margenSuperior) +
            '" x2="' + str(margenIzquierdo) +
            '" y2="' + str(margenSuperior + alto) +
            '" class="ejes"/>\n'
        )

        # Eje horizontal
        archivo.write(
            '<line x1="' + str(margenIzquierdo) +
            '" y1="' + str(margenSuperior + alto) +
            '" x2="' + str(margenIzquierdo + ancho) +
            '" y2="' + str(margenSuperior + alto) +
            '" class="ejes"/>\n'
        )

        # Escala vertical cada 100 metros
        primeraAltitud = int(altitudMinima / 100) * 100
        ultimaAltitud = int(altitudMaxima / 100 + 1) * 100

        for altitud in range(
            primeraAltitud,
            ultimaAltitud + 1,
            100
        ):

            if altitud < altitudMinima:
                continue

            if altitud > altitudMaxima:
                continue

            y = self.calcularCoordenadaY(
                altitud,
                margenSuperior,
                alto,
                altitudMinima,
                altitudMaxima
            )

            archivo.write(
                '<line x1="' + str(margenIzquierdo) +
                '" y1="' + str(y) +
                '" x2="' + str(margenIzquierdo + ancho) +
                '" y2="' + str(y) +
                '" class="rejilla"/>\n'
            )

            archivo.write(
                '<text x="' + str(margenIzquierdo - 10) +
                '" y="' + str(y + 4) +
                '" text-anchor="end" class="escala">' +
                str(altitud) +
                ' m</text>\n'
            )

        # Nombre del eje vertical
        xTexto = margenIzquierdo - 55
        yTexto = margenSuperior + alto / 2

        archivo.write(
            '<text x="' + str(xTexto) +
            '" y="' + str(yTexto) +
            '" text-anchor="middle" '
            'transform="rotate(-90 ' +
            str(xTexto) + ' ' + str(yTexto) + ')" '
            'class="etiqueta">Altitud (m)</text>\n'
        )

    def escribirEscalaHorizontal(
        self,
        archivo,
        margenIzquierdo,
        margenSuperior,
        ancho,
        alto
    ):

        """
        Escribe la escala horizontal de distancia.
        """

        distancia = 0

        while distancia <= self.longitudEtapa:

            x = self.calcularCoordenadaX(
                distancia,
                margenIzquierdo,
                ancho
            )

            archivo.write(
                '<line x1="' + str(x) +
                '" y1="' + str(margenSuperior) +
                '" x2="' + str(x) +
                '" y2="' + str(margenSuperior + alto) +
                '" class="rejilla"/>\n'
            )

            archivo.write(
                '<text x="' + str(x) +
                '" y="' + str(margenSuperior + alto + 22) +
                '" text-anchor="middle" class="escala">' +
                str(distancia) +
                ' km</text>\n'
            )

            distancia += 20

        # Si la longitud total no coincide con una marca de 20 km,
        # se escribe también la distancia final.
        if self.longitudEtapa % 20 != 0:

            x = self.calcularCoordenadaX(
                self.longitudEtapa,
                margenIzquierdo,
                ancho
            )

            archivo.write(
                '<line x1="' + str(x) +
                '" y1="' + str(margenSuperior) +
                '" x2="' + str(x) +
                '" y2="' + str(margenSuperior + alto) +
                '" class="rejilla"/>\n'
            )

            archivo.write(
                '<text x="' + str(x) +
                '" y="' + str(margenSuperior + alto + 22) +
                '" text-anchor="middle" class="escala">' +
                str(self.longitudEtapa) +
                ' km</text>\n'
            )

        # Nombre del eje horizontal
        archivo.write(
            '<text x="' +
            str(margenIzquierdo + ancho / 2) +
            '" y="' +
            str(margenSuperior + alto + 48) +
            '" text-anchor="middle" '
            'class="etiqueta">Distancia (km)</text>\n'
        )

    def escribirPerfil(
        self,
        archivo,
        margenIzquierdo,
        margenSuperior,
        ancho,
        alto,
        altitudMinima,
        altitudMaxima
    ):

        """
        Escribe el polígono y la línea que representan
        el perfil altimétrico.
        """

        puntos = []

        for punto in self.puntosPerfil:

            x = self.calcularCoordenadaX(
                punto["distancia"],
                margenIzquierdo,
                ancho
            )

            y = self.calcularCoordenadaY(
                punto["altitud"],
                margenSuperior,
                alto,
                altitudMinima,
                altitudMaxima
            )

            puntos.append(
                str(x) + "," + str(y)
            )

        # Polígono para rellenar el perfil
        primerPunto = self.puntosPerfil[0]
        ultimoPunto = self.puntosPerfil[-1]

        xPrimero = self.calcularCoordenadaX(
            primerPunto["distancia"],
            margenIzquierdo,
            ancho
        )

        xUltimo = self.calcularCoordenadaX(
            ultimoPunto["distancia"],
            margenIzquierdo,
            ancho
        )

        yBase = margenSuperior + alto

        puntosPoligono = puntos + [
            str(xUltimo) + "," + str(yBase),
            str(xPrimero) + "," + str(yBase)
        ]

        archivo.write(
            '<polygon points="' +
            " ".join(puntosPoligono) +
            '" class="perfil"/>\n'
        )

        # Línea superior del perfil
        archivo.write(
            '<polyline points="' +
            " ".join(puntos) +
            '" fill="none" class="perfil"/>\n'
        )

    def escribirPuntosImportantes(
        self,
        archivo,
        margenIzquierdo,
        margenSuperior,
        ancho,
        alto,
        altitudMinima,
        altitudMaxima
    ):

        """
        Escribe las marcas de salida, sprint y meta.
        """

        for punto in self.puntosPerfil:

            if punto["tipo"] == "anonimo":
                continue

            x = self.calcularCoordenadaX(
                punto["distancia"],
                margenIzquierdo,
                ancho
            )

            y = self.calcularCoordenadaY(
                punto["altitud"],
                margenSuperior,
                alto,
                altitudMinima,
                altitudMaxima
            )

            archivo.write(
                '<line x1="' + str(x) +
                '" y1="' + str(y - 8) +
                '" x2="' + str(x) +
                '" y2="' + str(y + 8) +
                '" class="punto"/>\n'
            )

            archivo.write(
                '<circle cx="' + str(x) +
                '" cy="' + str(y) +
                '" r="5" fill="white" '
                'stroke="black" stroke-width="2"/>\n'
            )

            archivo.write(
                '<text x="' + str(x + 7) +
                '" y="' + str(y - 10) +
                '" class="etiqueta">' +
                punto["nombre"] +
                '</text>\n'
            )

    def escribirEpilogo(self, archivo):

        """
        Escribe las etiquetas de cierre del SVG.
        """

        archivo.write(
            '</svg>\n'
        )

    def generarSVG(self):

        """
        Genera el archivo SVG.
        """

        try:

            archivo = open(
                self.nombreSVG,
                'w',
                encoding='UTF-8'
            )

        except IOError:

            print("No se puede crear el archivo", self.nombreSVG)
            exit()

        margenIzquierdo = 90
        margenSuperior = 90
        ancho = 1240
        alto = 500

        altitudMinima = self.obtenerMinimoAltitud()
        altitudMaxima = self.obtenerMaximoAltitud()

        # Dejamos un pequeño margen vertical.
        altitudMinima -= 20
        altitudMaxima += 20

        self.escribirCabecera(archivo)

        self.escribirEjesYRejilla(
            archivo,
            margenIzquierdo,
            margenSuperior,
            ancho,
            alto,
            altitudMinima,
            altitudMaxima
        )

        self.escribirEscalaHorizontal(
            archivo,
            margenIzquierdo,
            margenSuperior,
            ancho,
            alto
        )

        self.escribirPerfil(
            archivo,
            margenIzquierdo,
            margenSuperior,
            ancho,
            alto,
            altitudMinima,
            altitudMaxima
        )

        self.escribirPuntosImportantes(
            archivo,
            margenIzquierdo,
            margenSuperior,
            ancho,
            alto,
            altitudMinima,
            altitudMaxima
        )

        self.escribirEpilogo(archivo)

        archivo.close()

    def ejecutar(self):

        """
        Ejecuta todo el proceso.
        """

        self.leerXML()
        self.obtenerLongitudEtapa()
        self.obtenerPuntos()
        self.generarSVG()


if __name__ == "__main__":

    nombreXML = "esquemaEtapa.xml"
    nombreSVG = "altimetria.svg"

    programa = Xml2Altimetria(
        nombreXML,
        nombreSVG
    )

    programa.ejecutar()

    print("Archivo SVG generado:", nombreSVG)
