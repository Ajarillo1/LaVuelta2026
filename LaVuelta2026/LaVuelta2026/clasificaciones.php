<?php
declare(strict_types=1);

require_once 'php/controladorClasificaciones.php';

$controlador = new ControladorClasificaciones();
$contenidoMain = $controlador->obtenerContenidoMain();
?>
<!DOCTYPE HTML>
<html lang="es">

<head>
    <meta charset="UTF-8" />
    <title>LaVuelta2026: Clasificaciones</title>
    <meta name="author" content="Alejandro Jarillo Pineda" />
    <meta name="description" content="Documento clasificaciones.php del proyecto LaVuelta2026" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />

    <link rel="stylesheet" type="text/css" href="estilo/estilo.css" />
    <link rel="stylesheet" type="text/css" href="estilo/layout.css" />
    <link rel="icon" href="multimedia/favicon.ico" type="image/x-icon" />
    <script src="js/menu.js" defer></script>
    <script src="js/buscador.js" defer></script>
</head>

<body>
    <header>
        <h1><a href="index.html">LaVuelta2026</a></h1>
        <button type="button" aria-label="Abrir menú de navegación" aria-expanded="false">☰</button>
        <nav>
            <a href="index.html" title="Página principal de La Vuelta 2026">Inicio</a>
            <a href="ciclista.html" title="Información sobre los ciclistas participantes">Ciclista</a>
            <a href="equipo.html" title="Detalles de los equipos de La Vuelta">Equipo</a>
            <a href="etapa.html" title="Recorrido y perfil de la etapa">Etapa</a>
            <a href="meteorologia.html" title="Previsión meteorológica de la etapa">Meteorología</a>
            <a href="clasificaciones.php" aria-current="page" title="Clasificación general y por puntos">Clasificaciones</a>
            <a href="juegos.html" title="Juegos interactivos sobre La Vuelta">Juegos</a>
            <a href="ayuda.html" title="Ayuda y accesibilidad del sitio web">Ayuda</a>
        </nav>
    </header>
<!-- Herramientas -->
    <div>
        <search>
            <label for="busqueda">
                <img src="multimedia/buscador.png" alt="Icono de búsqueda" width="16" height="16" />
            </label>
            <input type="search" id="busqueda" name="busqueda" placeholder="Buscar en el sitio..." />
            <button type="button">Buscar</button>
        </search>
        <a href="php/admin.php" title="Acceso a la zona de administración">
            <img src="multimedia/admin.png" alt="icono admin" width="16" height="16" />
            Admin
        </a>
    </div>
    <nav aria-label="migas">
        <ol>
            <li><a href="index.html">Inicio</a></li>
            <li>>></li>
            <li>Clasificaciones</li>
        </ol>
    </nav>

    <main>
        <h2>Clasificaciones</h2>
        <section>
            <?= $contenidoMain ?>
        </section>
    </main>

    <footer>
        <p>Alejandro Jarillo Pineda</p>
        <p><a href="mailto:UO302394@uniovi.es">UO302394@uniovi.es</a></p>
    </footer>
</body>

</html>