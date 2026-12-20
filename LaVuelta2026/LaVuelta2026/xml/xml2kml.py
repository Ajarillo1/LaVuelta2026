#-------------------------------------------------------------------------------
# Name:        xml2kml.py
# Purpose:
#
# Author:      jaril
#
# Created:     27/09/2026
# Copyright:   (c) jaril 2026
# Licence:     <your licence>
#
# -*- coding: utf-8 -*-
#
# Procesamiento del archivo etapaEsquema.xml
# Genera el archivo etapa.kml
# Universidad de Oviedo
#-------------------------------------------------------------------------------
import xml.etree.ElementTree as ET


class Xml2Kml:
    """
    Lee el archivo etapaEsquema.xml utilizando XPath
    y genera el archivo etapa.kml.
    """

    def __init__(self, nombreXML, nombreKML):

        self.nombreXML = nombreXML
        self.nombreKML = nombreKML

        # Namespace del archivo XML
        self.espaciosNombres = {
            "uni": "http://www.uniovi.es"
        }

        # Árbol DOM
        self.arbol = None
        self.raiz = None

        # Puntos que forman el recorrido
        self.puntosRecorrido = []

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

    def obtenerCoordenadas(self, elemento):
        """
        Obtiene las coordenadas geográficas de un elemento
        utilizando XPath.
        """

        longitud = elemento.find(
            "uni:longitudGeografica",
            self.espaciosNombres
        )

        latitud = elemento.find(
            "uni:latitudGeografica",
            self.espaciosNombres
        )

        return float(longitud.text), float(latitud.text)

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

    def obtenerPuntos(self):
        """
        Extrae mediante XPath los puntos de la etapa.
        """

        self.puntosRecorrido = []

        # ---------------------------------------------------------
        # SALIDA
        # ---------------------------------------------------------

        salida = self.raiz.find(
            "uni:puntosSalidaMeta/uni:salida",
            self.espaciosNombres
        )

        if salida is not None:

            longitud, latitud = self.obtenerCoordenadas(salida)

            self.puntosRecorrido.append({
                "distancia": 0.0,
                "tipo": "salida",
                "nombre": "Salida",
                "longitud": longitud,
                "latitud": latitud
            })

        # ---------------------------------------------------------
        # PUERTOS DE MONTAÑA
        # ---------------------------------------------------------

        puertos = self.raiz.findall(
            "uni:hitos/uni:puertoMontana",
            self.espaciosNombres
        )

        for puerto in puertos:

            nombre = puerto.find(
                "uni:nombre",
                self.espaciosNombres
            )

            longitud, latitud = self.obtenerCoordenadas(puerto)
            distancia = self.obtenerDistancia(puerto)

            self.puntosRecorrido.append({
                "distancia": distancia,
                "tipo": "puerto",
                "nombre": nombre.text,
                "longitud": longitud,
                "latitud": latitud
            })

        # ---------------------------------------------------------
        # SPRINTS
        # ---------------------------------------------------------

        sprints = self.raiz.findall(
            "uni:hitos/uni:sprint",
            self.espaciosNombres
        )

        for sprint in sprints:

            nombre = sprint.find(
                "uni:nombre",
                self.espaciosNombres
            )

            longitud, latitud = self.obtenerCoordenadas(sprint)
            distancia = self.obtenerDistancia(sprint)

            self.puntosRecorrido.append({
                "distancia": distancia,
                "tipo": "sprint",
                "nombre": nombre.text,
                "longitud": longitud,
                "latitud": latitud
            })

        # ---------------------------------------------------------
        # PUNTOS ANÓNIMOS
        # ---------------------------------------------------------

        puntosAnonimos = self.raiz.findall(
            "uni:hitos/uni:puntoAnonimo",
            self.espaciosNombres
        )

        for punto in puntosAnonimos:

            nombre = punto.find(
                "uni:nombre",
                self.espaciosNombres
            )

            longitud, latitud = self.obtenerCoordenadas(punto)
            distancia = self.obtenerDistancia(punto)

            if nombre is None:
                nombreTexto = "Punto anónimo"
            else:
                nombreTexto = nombre.text

            self.puntosRecorrido.append({
                "distancia": distancia,
                "tipo": "anonimo",
                "nombre": nombreTexto,
                "longitud": longitud,
                "latitud": latitud
            })

        # ---------------------------------------------------------
        # ORDENAR LOS PUNTOS POR DISTANCIA
        # ---------------------------------------------------------

        self.puntosRecorrido.sort(
            key=lambda punto: punto["distancia"]
        )

        # ---------------------------------------------------------
        # META
        # ---------------------------------------------------------

        meta = self.raiz.find(
            "uni:puntosSalidaMeta/uni:meta",
            self.espaciosNombres
        )

        if meta is not None:

            longitud, latitud = self.obtenerCoordenadas(meta)

            self.puntosRecorrido.append({
                "distancia": 181.1,
                "tipo": "meta",
                "nombre": "Meta",
                "longitud": longitud,
                "latitud": latitud
            })

    def escribirCabecera(self, archivo):
        """
        Escribe la cabecera y los estilos del archivo KML.
        """

        archivo.write('<?xml version="1.0" encoding="UTF-8"?>\n')
        archivo.write(
            '<kml xmlns="http://www.opengis.net/kml/2.2">\n'
        )
        archivo.write('<Document>\n')

        archivo.write(
            '<name>Etapa 16 - La Vuelta a España 2026</name>\n'
        )

        # ---------------------------------------------------------
        # ESTILO SALIDA Y META - ROJO
        # ---------------------------------------------------------

        archivo.write('<Style id="rojo">\n')
        archivo.write('<IconStyle>\n')
        archivo.write('<color>ff0000ff</color>\n')
        archivo.write('<scale>1.2</scale>\n')
        archivo.write('<Icon>\n')
        archivo.write(
            '<href>http://maps.google.com/mapfiles/kml/'
            'paddle/red-circle.png</href>\n'
        )
        archivo.write('</Icon>\n')
        archivo.write('</IconStyle>\n')
        archivo.write('</Style>\n')

        # ---------------------------------------------------------
        # ESTILO PUERTOS - VERDE
        # ---------------------------------------------------------

        archivo.write('<Style id="verde">\n')
        archivo.write('<IconStyle>\n')
        archivo.write('<color>ff00ff00</color>\n')
        archivo.write('<scale>1.2</scale>\n')
        archivo.write('<Icon>\n')
        archivo.write(
            '<href>http://maps.google.com/mapfiles/kml/'
            'paddle/grn-circle.png</href>\n'
        )
        archivo.write('</Icon>\n')
        archivo.write('</IconStyle>\n')
        archivo.write('</Style>\n')

        # ---------------------------------------------------------
        # ESTILO SPRINT - AZUL
        # ---------------------------------------------------------

        archivo.write('<Style id="azul">\n')
        archivo.write('<IconStyle>\n')
        archivo.write('<color>ffff0000</color>\n')
        archivo.write('<scale>1.2</scale>\n')
        archivo.write('<Icon>\n')
        archivo.write(
            '<href>http://maps.google.com/mapfiles/kml/'
            'paddle/blu-circle.png</href>\n'
        )
        archivo.write('</Icon>\n')
        archivo.write('</IconStyle>\n')
        archivo.write('</Style>\n')

        # ---------------------------------------------------------
        # ESTILO PUNTOS ANÓNIMOS - AMARILLO
        # ---------------------------------------------------------

        archivo.write('<Style id="amarillo">\n')
        archivo.write('<IconStyle>\n')
        archivo.write('<color>ff00ffff</color>\n')
        archivo.write('<scale>1.0</scale>\n')
        archivo.write('<Icon>\n')
        archivo.write(
            '<href>http://maps.google.com/mapfiles/kml/'
            'paddle/ylw-circle.png</href>\n'
        )
        archivo.write('</Icon>\n')
        archivo.write('</IconStyle>\n')
        archivo.write('</Style>\n')

    def escribirPunto(self, archivo, punto):
        """
        Escribe un punto de la etapa en formato KML.
        """

        if punto["tipo"] == "salida":
            estilo = "rojo"
            descripcion = "Salida de la etapa"

        elif punto["tipo"] == "meta":
            estilo = "rojo"
            descripcion = "Meta de la etapa"

        elif punto["tipo"] == "puerto":
            estilo = "verde"
            descripcion = "Puerto de montaña"

        elif punto["tipo"] == "sprint":
            estilo = "azul"
            descripcion = "Sprint intermedio"

        else:
            estilo = "amarillo"
            descripcion = "Punto anónimo"

        archivo.write('<Placemark>\n')
        archivo.write(
            '<name>' + punto["nombre"] + '</name>\n'
        )
        archivo.write(
            '<description>' + descripcion + '</description>\n'
        )
        archivo.write(
            '<styleUrl>#' + estilo + '</styleUrl>\n'
        )

        archivo.write('<Point>\n')
        archivo.write(
            '<coordinates>' +
            str(punto["longitud"]) + ',' +
            str(punto["latitud"]) + ',0'
            '</coordinates>\n'
        )
        archivo.write('</Point>\n')

        archivo.write('</Placemark>\n')

    def escribirPuntos(self, archivo):
        """
        Escribe todos los puntos de interés.
        """

        for punto in self.puntosRecorrido:
            self.escribirPunto(archivo, punto)

    def escribirLinea(self, archivo):
        """
        Escribe la línea que representa el recorrido de la etapa.
        """

        archivo.write('<Placemark>\n')
        archivo.write('<name>Recorrido de la etapa</name>\n')

        archivo.write('<Style>\n')
        archivo.write('<LineStyle>\n')
        archivo.write('<color>ff000000</color>\n')
        archivo.write('<width>4</width>\n')
        archivo.write('</LineStyle>\n')
        archivo.write('</Style>\n')

        archivo.write('<LineString>\n')
        archivo.write('<tessellate>1</tessellate>\n')
        archivo.write('<coordinates>\n')

        for punto in self.puntosRecorrido:

            archivo.write(
                str(punto["longitud"]) + ',' +
                str(punto["latitud"]) + ',0\n'
            )

        archivo.write('</coordinates>\n')
        archivo.write('</LineString>\n')

        archivo.write('</Placemark>\n')

    def escribirEpilogo(self, archivo):
        """
        Escribe las etiquetas de cierre del KML.
        """

        archivo.write('</Document>\n')
        archivo.write('</kml>\n')

    def generarKML(self):
        """
        Genera el archivo KML.
        """

        try:
            archivo = open(
                self.nombreKML,
                'w',
                encoding='UTF-8'
            )
        except IOError:
            print("No se puede crear el archivo", self.nombreKML)
            exit()

        self.escribirCabecera(archivo)
        self.escribirPuntos(archivo)
        self.escribirLinea(archivo)
        self.escribirEpilogo(archivo)

        archivo.close()

    def ejecutar(self):
        """
        Ejecuta todo el proceso.
        """

        self.leerXML()
        self.obtenerPuntos()
        self.generarKML()


def main():
    """
    Programa principal.
    """

    nombreXML = "etapaEsquema.xml"
    nombreKML = "etapa.kml"

    programa = Xml2Kml(nombreXML, nombreKML)

    programa.ejecutar()

    print("Archivo KML generado:", nombreKML)


if __name__ == "__main__":
    main()
