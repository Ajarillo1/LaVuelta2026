<?php
/*
- Clase GestorBaseDatos - Capa de Modelo y Persistencia (LaVuelta2026)
- 
- Gestiona la conexión con el servidor MySQL, la creación y mantenimiento de la
- base de datos en Tercera Forma Normal (3FN), la importación de datos desde
- ficheros heterogéneos (SQL, CSV, JSON y XML), la extracción web mediante scraping
- y las consultas SQL necesarias para generar las clasificaciones oficiales de LaVuelta 2026.
 *
- v1 - Jaime Solís Martínez 
- v2 - B. Cristina Pelayo García-Bustelo
 */

declare(strict_types=1);
require_once 'scraper.php';

class GestorBaseDatos
{
    /* URL base que contiene las clasificaciones para usar en el scraper */
    private string $urlBaseEtapa = "https://www.lavuelta.es/es/clasificaciones/etapa-";

    /* Declaración de atributos de la clase */
    private string $server;
    private string $username;
    private string $password;
    private string $database;

    public function __construct()
    {
        /* Inicialización de los atributos de la clase */
        $this->server = "localhost";
        $this->username = "DBUSERSEW";
        $this->password = "DBPSWDSEW";
        $this->database = "lavuelta2026";
    }

    /* Establece una conexión con el servidor de bases de datos MySQL */
    private function conectarServidor(): mysqli
    {
        try {
            return new mysqli($this->server, $this->username, $this->password);
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con el servidor de base de datos: " . $e->getMessage());
        }
    }

    /* Establece una conexión con la base de datos */
    private function conectarBaseDatos(): mysqli
    {
        try {
            $conexion = new mysqli($this->server, $this->username, $this->password, $this->database);
            $conexion->set_charset("utf8mb4");
            return $conexion;
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con la base de datos '{$this->database}': " . $e->getMessage());
        }
    }

  /* Lee y valida el contenido de un archivo .sql ubicado en la carpeta scripts-SQL */
    private function leerScriptSQL(string $nombreScript): string
    {
        $rutaHermana = dirname(__DIR__) . "/scripts-SQL/" . $nombreScript;
        $rutaInterna = __DIR__ . "/scripts-SQL/" . $nombreScript;

        if (file_exists($rutaHermana)) {
            $ruta = $rutaHermana;
        } elseif (file_exists($rutaInterna)) {
            $ruta = $rutaInterna;
        } else {
            throw new Exception("No se encuentra el archivo '$rutaHermana'.");
        }

        $contenido = file_get_contents($ruta);
        if ($contenido === false) {
            throw new Exception("No se pudo leer el contenido de '$ruta'.");
        }

        return $contenido;
    }
    /* Crea la base de datos y todas sus tablas ejecutando el script SQL inicial */
    public function crearBaseDatos(): string
    {
        $conexion = null;

        try {
            $sql = $this->leerScriptSQL("crearBD-Lavuelta2026.sql");
            $conexion = $this->conectarServidor();

            if (!$conexion->multi_query($sql)) {
                throw new Exception("Error al ejecutar el script de creación: " . $conexion->error);
            }

            do {
                if ($resultado = $conexion->store_result()) {
                    $resultado->free();
                }
                if ($conexion->errno) {
                    throw new Exception("Error en sentencia SQL: " . $conexion->error);
                }
            } while ($conexion->more_results() && $conexion->next_result());

            return "Base de datos 'lavuelta2026' creada correctamente.";
        } catch (Exception $e) {
            return "Error al crear la base de datos: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Elimina por completo la base de datos (estructura y datos) ejecutando el script SQL de borrado */
    public function borrarBaseDatos(): string
    {
        $conexion = null;

        try {
            $sql = $this->leerScriptSQL("borrarBD-Lavuelta2026.sql");
            $conexion = $this->conectarServidor();

            if (!$conexion->multi_query($sql)) {
                throw new Exception("Error al ejecutar el script de borrado: " . $conexion->error);
            }

            do {
                if ($resultado = $conexion->store_result()) {
                    $resultado->free();
                }
                if ($conexion->errno) {
                    throw new Exception("Error en sentencia SQL: " . $conexion->error);
                }
            } while ($conexion->more_results() && $conexion->next_result());

            return "Base de datos 'lavuelta2026' eliminada correctamente.";
        } catch (Exception $e) {
            return "Error al borrar la base de datos: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Vacía el contenido de todas las tablas ejecutando el script SQL de reinicialización */
    public function inicializarBaseDatos(): string
    {
        $conexion = null;

        try {
            $sql = $this->leerScriptSQL("reinicializarBD-Lavuelta2026.sql");
            $conexion = $this->conectarServidor();

            if (!$conexion->multi_query($sql)) {
                throw new Exception("Error al ejecutar el script de reinicialización: " . $conexion->error);
            }

            do {
                if ($resultado = $conexion->store_result()) {
                    $resultado->free();
                }
                if ($conexion->errno) {
                    throw new Exception("Error en sentencia SQL: " . $conexion->error);
                }
            } while ($conexion->more_results() && $conexion->next_result());

            return "Base de datos 'lavuelta2026' reinicializada correctamente.";
        } catch (Exception $e) {
            return "Error al reinicializar la base de datos: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->query("SET FOREIGN_KEY_CHECKS = 1;");
                $conexion->close();
            }
        }
    }

    /* Carga la información de las 21 etapas desde etapas.csv */
    public function cargarCSV(): string
    {
        $conexion = null;
        $stmt = null;
        $archivo = null;
        $rutaCSV = "etapas.csv";

        try {
            if (!file_exists($rutaCSV)) {
                throw new Exception("No se encuentra el archivo '$rutaCSV'.");
            }

            $sql = $this->leerScriptSQL("insertarEtapa.sql");
            $conexion = $this->conectarBaseDatos();
            $stmt = $conexion->prepare($sql);

            if (!$stmt) {
                throw new Exception("Error al preparar la consulta de etapas: " . $conexion->error);
            }

            $archivo = fopen($rutaCSV, "r");
            if ($archivo === false) {
                throw new Exception("No se pudo abrir el archivo '$rutaCSV'.");
            }

            // Saltar la fila de cabecera (num;fecha;salida;llegada;distancia;tipo)
            fgetcsv($archivo, 0, ";");

            $insertadas = 0;

            while (($datos = fgetcsv($archivo, 0, ";")) !== false) {
                if (count($datos) < 5) {
                    continue;
                }

                $etapa = (int) trim($datos[0]);
                $fecha = trim($datos[1]);
                $salida = trim($datos[2]);
                $llegada = trim($datos[3]);
                $kilometros = (float) trim($datos[4]);

                $stmt->bind_param("isssd", $etapa, $fecha, $salida, $llegada, $kilometros);

                if (!$stmt->execute()) {
                    throw new Exception("Error al insertar la etapa $etapa: " . $stmt->error);
                }

                $insertadas++;
            }

            return "Se han cargado correctamente $insertadas etapas desde '$rutaCSV'.";
        } catch (Exception $e) {
            return "Error al cargar el fichero CSV: " . $e->getMessage();
        } finally {
            if ($archivo !== null && is_resource($archivo)) {
                fclose($archivo);
            }
            if ($stmt !== null) {
                $stmt->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Carga los equipos y sus corredores desde ../js/lavuelta.json */
    public function cargarJSON(): string
    {
        $conexion = null;
        $stmtEquipo = null;
        $stmtCorredor = null;
        $rutaJSON = "../js/lavuelta.json";

        try {
            if (!file_exists($rutaJSON)) {
                throw new Exception("No se encuentra el archivo '$rutaJSON'.");
            }

            $contenidoJSON = file_get_contents($rutaJSON);
            if ($contenidoJSON === false) {
                throw new Exception("No se pudo leer el contenido de '$rutaJSON'.");
            }

            $datos = json_decode($contenidoJSON, true);
            if (json_last_error() !== JSON_ERROR_NONE || !isset($datos['equipos'])) {
                throw new Exception("Error al decodificar el fichero JSON: " . json_last_error_msg());
            }

            $sqlEquipo = $this->leerScriptSQL("insertarEquipo.sql");
            $sqlCorredor = $this->leerScriptSQL("insertarCorredor.sql");

            $conexion = $this->conectarBaseDatos();

            $stmtEquipo = $conexion->prepare($sqlEquipo);
            if (!$stmtEquipo) {
                throw new Exception("Error al preparar la consulta de equipos: " . $conexion->error);
            }

            $stmtCorredor = $conexion->prepare($sqlCorredor);
            if (!$stmtCorredor) {
                throw new Exception("Error al preparar la consulta de corredores: " . $conexion->error);
            }

            $idEquipo = 1;
            $corredoresInsertados = 0;

            foreach ($datos['equipos'] as $equipo) {
                $codigoUci = trim($equipo['codigo_uci']);
                $nombreEquipo = trim($equipo['nombre']);

                $stmtEquipo->bind_param("iss", $idEquipo, $codigoUci, $nombreEquipo);
                if (!$stmtEquipo->execute()) {
                    throw new Exception("Error al insertar el equipo '$nombreEquipo': " . $stmtEquipo->error);
                }

                if (isset($equipo['corredores']) && is_array($equipo['corredores'])) {
                    foreach ($equipo['corredores'] as $corredor) {
                        $dorsal = (int) $corredor['dorsal'];
                        $nombreCompleto = trim($corredor['nombre'] . ' ' . $corredor['apellidos']);
                        $nacionalidad = trim($corredor['nacionalidad_codigo']);

                        $stmtCorredor->bind_param("issi", $dorsal, $nombreCompleto, $nacionalidad, $idEquipo);
                        if (!$stmtCorredor->execute()) {
                            throw new Exception("Error al insertar el corredor dorsal $dorsal: " . $stmtCorredor->error);
                        }
                        $corredoresInsertados++;
                    }
                }

                $idEquipo++;
            }

            $equiposInsertados = $idEquipo - 1;
            return "Se han cargado correctamente $equiposInsertados equipos y $corredoresInsertados corredores desde '$rutaJSON'.";
        } catch (Exception $e) {
            return "Error al cargar el fichero JSON: " . $e->getMessage();
        } finally {
            if ($stmtCorredor !== null) {
                $stmtCorredor->close();
            }
            if ($stmtEquipo !== null) {
                $stmtEquipo->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Carga los abandonos desde abandonos.xml */
    public function cargarXML(): string
    {
        $conexion = null;
        $stmt = null;
        $rutaXML = "abandonos.xml";

        try {
            if (!file_exists($rutaXML)) {
                throw new Exception("No se encuentra el archivo '$rutaXML'.");
            }

            $contenidoXML = file_get_contents($rutaXML);
            if ($contenidoXML === false) {
                throw new Exception("No se pudo leer el contenido de '$rutaXML'.");
            }

            $sql = $this->leerScriptSQL("insertarAbandono.sql");
            $conexion = $this->conectarBaseDatos();
            $stmt = $conexion->prepare($sql);

            if (!$stmt) {
                throw new Exception("Error al preparar la consulta de abandonos: " . $conexion->error);
            }

            libxml_use_internal_errors(true);
            $xml = new SimpleXMLElement($contenidoXML);

            $abandonosInsertados = 0;

            foreach ($xml->etapa as $etapa) {
                $etapaAbandono = (int) $etapa['numero'];

                foreach ($etapa->abandono as $abandono) {
                    $dorsal = (int) $abandono['dorsal'];
                    $motivo = trim((string) $abandono);

                    $stmt->bind_param("iis", $dorsal, $etapaAbandono, $motivo);

                    if (!$stmt->execute()) {
                        throw new Exception("Error al insertar el abandono del dorsal $dorsal: " . $stmt->error);
                    }

                    $abandonosInsertados++;
                }
            }

            return "Se han cargado correctamente $abandonosInsertados abandonos desde '$rutaXML'.";
        } catch (Exception $e) {
            return "Error al cargar el fichero XML: " . $e->getMessage();
        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

  /* Llama al scraper o lee etapa21.csv para obtener los corredores clasificados en una etapa */
    private function descargarDatosEtapa(int $numEtapa): array
    {
        if ($numEtapa === 21) {
            $archivo = null;
            $rutaCSV = "etapa21.csv";
            $corredores = [];

            try {
                if (!file_exists($rutaCSV)) {
                    throw new Exception("No se encuentra el archivo '$rutaCSV'.");
                }

                $archivo = fopen($rutaCSV, "r");
                if ($archivo === false) {
                    throw new Exception("No se pudo abrir el archivo '$rutaCSV'.");
                }

                // Saltar cabecera (Puesto;Corredor;Dorsal;Equipo;Tiempo;Diferencia;Bonificacion;Penalizacion)
                fgetcsv($archivo, 0, ";");

                while (($datos = fgetcsv($archivo, 0, ";")) !== false) {
                    if (count($datos) < 8) {
                        continue;
                    }
                    $corredores[] = new Corredor(
                        trim((string) $datos[0]), // puesto
                        trim((string) $datos[1]), // corredor
                        trim((string) $datos[2]), // dorsal
                        trim((string) $datos[3]), // equipo
                        trim((string) $datos[4]), // tiempo
                        trim((string) $datos[5]), // diferencia
                        trim((string) $datos[6]), // bonificacion
                        trim((string) $datos[7])  // penalizacion
                    );
                }

                return $corredores;
            } finally {
                if ($archivo !== null && is_resource($archivo)) {
                    fclose($archivo);
                }
            }
        }

        $scraper = new ScraperVuelta($this->urlBaseEtapa . $numEtapa);
        return $scraper->procesar();
    }

    /* Vacía clasificacion_etapa y carga las clasificaciones desde la etapa 1 hasta $etapa */
    public function obtenerClasificacionEtapas(int $etapa): string
    {
        set_time_limit(300);
        $conexion = null;
        $stmt = null;

        try {
            $sqlTruncate = $this->leerScriptSQL("vaciarClasificacionEtapa.sql");
            $sqlInsert = $this->leerScriptSQL("insertarClasificacionEtapa.sql");

            $conexion = $this->conectarBaseDatos();

            // Comprobar que corredores ya está cargado antes de lanzar el scraping
            $resCorredores = $conexion->query("SELECT COUNT(*) AS total FROM corredores");
            $filaCorredores = $resCorredores ? $resCorredores->fetch_assoc() : null;
            if ($resCorredores) {
                $resCorredores->free();
            }
            if ((int) ($filaCorredores['total'] ?? 0) === 0) {
                throw new Exception("La tabla 'corredores' está vacía. Ejecuta primero 'Cargar CSV' y 'Cargar JSON'.");
            }

            $conexion->query($sqlTruncate);

            $stmt = $conexion->prepare($sqlInsert);
            if (!$stmt) {
                throw new Exception("Error al preparar la inserción de clasificaciones: " . $conexion->error);
            }

            $totalRegistros = 0;

            for ($numEtapa = 1; $numEtapa <= $etapa; $numEtapa++) {
                $clasificacion = $this->descargarDatosEtapa($numEtapa);

                foreach ($clasificacion as $corredor) {
                    $dorsal = (int) $corredor->dorsal;

                    // Ignorar registros ficticios sin datos (ej. etapa 3 devuelve dorsal '0')
                    if ($dorsal <= 0) {
                        continue;
                    }

                    $posicion = (int) $corredor->puesto;
                    $tiempoSegundos = $this->tiempoEnSegundos($corredor->tiempo);
                    $bonificacionSegundos = $this->tiempoEnSegundos($corredor->bonificacion);
                    $penalizacionSegundos = $this->tiempoEnSegundos($corredor->penalizacion);

                    $stmt->bind_param(
                        "iiiiii",
                        $numEtapa,
                        $dorsal,
                        $posicion,
                        $tiempoSegundos,
                        $bonificacionSegundos,
                        $penalizacionSegundos
                    );

                    if (!$stmt->execute()) {
                        throw new Exception("Error al insertar clasificación (etapa $numEtapa, dorsal $dorsal): " . $stmt->error);
                    }
                    $totalRegistros++;
                }
            }

            return "Se han cargado $totalRegistros registros de clasificación hasta la etapa $etapa.";
        } catch (Exception $e) {
            return "Error al obtener las clasificaciones de las etapas: " . $e->getMessage();
        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Abre una única conexión, detecta la última etapa y devuelve todas las clasificaciones */
    public function obtenerDatosClasificaciones(): array
    {
        $conexion = null;

        try {
            $sqlUltima = $this->leerScriptSQL("consultarUltimaEtapa.sql");
            $conexion = $this->conectarBaseDatos();

            $resultado = $conexion->query($sqlUltima);
            if (!$resultado) {
                throw new Exception("Error al consultar la última etapa: " . $conexion->error);
            }

            $fila = $resultado->fetch_assoc();
            $resultado->free();

            $etapaActual = (int) ($fila['ultima'] ?? 0);

            if ($etapaActual === 0) {
                return [
                    'etapaActual' => 0,
                    'infoEtapa'   => '',
                    'etapa'       => [],
                    'general'     => [],
                    'equipos'     => []
                ];
            }

         return [
                'etapaActual' => $etapaActual,
                'infoEtapa'   => $this->obtenerInfoEtapa($conexion, $etapaActual),
                'etapa'       => $this->obtenerClasificacionEtapaIndividual($conexion, $etapaActual),
                'general'     => $this->obtenerClasificacionGeneral($conexion, $etapaActual),
                'equipos'     => $this->obtenerClasificacionEquipos($conexion, $etapaActual)
            ];
        } catch (Exception $e) {
            throw $e;
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Devuelve el texto ("Salida > Llegada - dd/mm/aaaa") de una etapa concreta */
    private function obtenerInfoEtapa(mysqli $conexion, int $etapa): string
    {
        $stmt = null;

        try {
            $sql = $this->leerScriptSQL("consultarInfoEtapa.sql");
            $stmt = $conexion->prepare($sql);

            if (!$stmt) {
                throw new Exception("Error al preparar consultarInfoEtapa: " . $conexion->error);
            }

            $stmt->bind_param("i", $etapa);
            $stmt->execute();
            $resultado = $stmt->get_result();

            if ($fila = $resultado->fetch_assoc()) {
                $fechaFormateada = date("d/m/Y", strtotime((string) $fila['fecha']));
                return "{$fila['salida']} > {$fila['llegada']} - {$fechaFormateada}";
            }

            return "";
        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
        }
    }

    /* Clasificación individual de una etapa concreta */
    private function obtenerClasificacionEtapaIndividual(mysqli $conexion, int $etapa): array
    {
        $stmt = null;
        $clasificacion = [];

        try {
            $sql = $this->leerScriptSQL("consultarClasificacionEtapa.sql");
            $stmt = $conexion->prepare($sql);

            if (!$stmt) {
                throw new Exception("Error al preparar consultarClasificacionEtapa: " . $conexion->error);
            }

            $stmt->bind_param("i", $etapa);
            $stmt->execute();
            $resultado = $stmt->get_result();

            while ($fila = $resultado->fetch_assoc()) {
                $clasificacion[] = [
                    'posicion'     => (int) $fila['posicion'],
                    'dorsal'       => (int) $fila['dorsal'],
                    'ciclista'     => (string) $fila['ciclista'],
                    'nacionalidad' => (string) $fila['nacionalidad'],
                    'equipo'       => (string) $fila['equipo'],
                    'tiempo'       => (string) $fila['tiempo']
                ];
            }

            return $clasificacion;
        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
        }
    }

    /* Clasificación general individual acumulada hasta $hastaEtapa */
    private function obtenerClasificacionGeneral(mysqli $conexion, int $hastaEtapa): array
    {
        $stmt = null;
        $clasificacion = [];

        try {
            $sql = $this->leerScriptSQL("consultarClasificacionGeneral.sql");
            $stmt = $conexion->prepare($sql);

            if (!$stmt) {
                throw new Exception("Error al preparar consultarClasificacionGeneral: " . $conexion->error);
            }

            $stmt->bind_param("ii", $hastaEtapa, $hastaEtapa);
            $stmt->execute();
            $resultado = $stmt->get_result();

            $posicion = 1;
            while ($fila = $resultado->fetch_assoc()) {
                $clasificacion[] = [
                    'posicion'     => $posicion,
                    'dorsal'       => (int) $fila['dorsal'],
                    'ciclista'     => (string) $fila['ciclista'],
                    'nacionalidad' => (string) $fila['nacionalidad'],
                    'equipo'       => (string) $fila['equipo'],
                    'tiempo'       => (string) $fila['tiempo_total']
                ];
                $posicion++;
            }

            return $clasificacion;
        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
        }
    }

    /* Clasificación general por equipos hasta $hastaEtapa (suma de los 3 mejores tiempos por etapa) */
    private function obtenerClasificacionEquipos(mysqli $conexion, int $hastaEtapa): array
    {
        $stmt = null;

        try {
            $sql = $this->leerScriptSQL("consultarClasificacionEquipos.sql");
            $stmt = $conexion->prepare($sql);

            if (!$stmt) {
                throw new Exception("Error al preparar consultarClasificacionEquipos: " . $conexion->error);
            }

            $stmt->bind_param("i", $hastaEtapa);
            $stmt->execute();
            $resultado = $stmt->get_result();

            $datosEquipos = [];

            while ($fila = $resultado->fetch_assoc()) {
                $idEquipo = (int) $fila['id_equipo'];
                $numEtapa = (int) $fila['etapa'];
                $tiempoSegundos = (int) $fila['tiempo_segundos'];

                if (!isset($datosEquipos[$idEquipo])) {
                    $datosEquipos[$idEquipo] = [
                        'codigo_uci' => (string) $fila['codigo_uci'],
                        'equipo'     => (string) $fila['equipo'],
                        'etapas'     => []
                    ];
                }

                $datosEquipos[$idEquipo]['etapas'][$numEtapa][] = $tiempoSegundos;
            }

            $totalesEquipos = [];

            foreach ($datosEquipos as $equipo) {
                $tiempoTotal = 0;

                foreach ($equipo['etapas'] as $tiemposEtapa) {
                    sort($tiemposEtapa, SORT_NUMERIC);
                    $tresMejores = array_slice($tiemposEtapa, 0, 3);
                    $tiempoTotal += array_sum($tresMejores);
                }

                $totalesEquipos[] = [
                    'codigo_uci'     => $equipo['codigo_uci'],
                    'equipo'         => $equipo['equipo'],
                    'tiempoSegundos' => $tiempoTotal
                ];
            }

            usort($totalesEquipos, fn(array $a, array $b): int => $a['tiempoSegundos'] <=> $b['tiempoSegundos']);

            $clasificacionFinal = [];
            foreach ($totalesEquipos as $indice => $equipo) {
                $clasificacionFinal[] = [
                    'posicion'   => $indice + 1,
                    'codigo_uci' => $equipo['codigo_uci'],
                    'equipo'     => $equipo['equipo'],
                    'tiempo'     => $this->segundosATiempo($equipo['tiempoSegundos'])
                ];
            }

            return $clasificacionFinal;
        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
        }
    }

    /* Convierte segundos enteros a formato HH:MM:SS (coincidente con SEC_TO_TIME de MySQL) */
    private function segundosATiempo(int $segundos): string
    {
        $horas = intdiv($segundos, 3600);
        $minutos = intdiv($segundos % 3600, 60);
        $segs = $segundos % 60;

        return sprintf("%02d:%02d:%02d", $horas, $minutos, $segs);
    }

    /* Convierte cadenas de tiempo ("04h 58' 01''", "B : 10''") a segundos enteros */
    private function tiempoEnSegundos(string $tiempo): int
    {
        $limpio = trim(str_replace(['B :', 'P :', '+', 'h', "''", "'"], ' ', $tiempo));

        if ($limpio === '' || $limpio === '-') {
            return 0;
        }

        $partes = array_map('intval', preg_split('/\s+/', $limpio));

        if (count($partes) === 3) {
            return ($partes[0] * 3600) + ($partes[1] * 60) + $partes[2];
        }
        if (count($partes) === 2) {
            return ($partes[0] * 60) + $partes[1];
        }

        return $partes[0] ?? 0;
    }

} // Fin de la clase GestorBaseDatos