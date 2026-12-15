# Entregas de Desde cero

La carpeta de trabajo desde-cero es la fuente de las entregas. GitHub conserva el código publicado. Se preparan los cambios en esta carpeta y se generan ambos canales desde el mismo estado.

1. Revisa cambios remotos antes de editar. Aumenta VERSION y el número visible en index.html, README.md y LEEME.txt cuando cambie el juego.
2. Ejecuta las pruebas del motor y los recorridos de navegador de guardado y migración con perfiles temporales.
3. Ejecuta `python release.py --out ../release-NUEVA-VERSION` con Python 3 y Node.js instalados. El script incluye solo archivos enumerados, ejecuta las pruebas y genera ZIP para jugadores, ZIP fuente y carpeta github. Rechaza reutilizar un número para otro contenido respecto al manifiesto existente.
4. Respalda la entrega sin borrar copias anteriores. Publica el contenido de github conservando el historial y sube el ZIP PC a itch.io. Mantén la descarga gratuita y oculta el archivo anterior cuando la nueva subida haya terminado.
5. Descarga ambos canales sin autenticación. Ejecuta `python release.py --verify ruta/zip-itch.zip ruta/zip-github.zip`. Cada archivo de ejecución debe coincidir con el manifiesto local. Registra el commit publicado y el resultado.

La publicación y la actualización de copias descargadas requieren estos pasos. No hay sincronización automática ni actualizador dentro del juego. Exporta la partida desde Mi rutina antes de cambiar de carpeta o navegador. Las partidas permanecen locales y no forman parte de las entregas.
