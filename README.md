# Desde cero

Demo de simulación de vida incremental en español, creada con asistencia de IA para código, textos y gráficos vectoriales. Proyecto de Horckun en desarrollo.

Empieza sin dinero, personaliza tu personaje y consigue ropa, trabajo, vehículos y vivienda. Cuida la saciedad, energía, salud e higiene. Decide qué bienes usar, alquilar o vender y configura tu rutina para el tiempo que pases fuera del juego.

[Descarga gratuita en itch.io](https://horckun.itch.io/desde-cero).

![Coche aparcado fuera de casa](screenshots/car-house.png)

## Jugar

Descarga el repositorio y extrae todos sus archivos. Abre index.html en Edge o Chrome. En Windows puedes usar JUGAR.cmd. Funciona sin conexión y sin instalación. Usa el ratón y la barra espaciadora para hacer recados.

La partida se guarda localmente en el navegador. Antes de actualizar, exporta una copia desde Mi rutina. Para recuperarla, usa Importar copia en la nueva versión. Consulta LEEME.txt para más detalles.

## Desarrollo

JavaScript, HTML y CSS sin dependencias de ejecución. engine.js contiene la simulación, app.js la interfaz, art.js e interiors.js los dibujos SVG. Edición 0.3.2 con la corrección del coche aparcado en el exterior.

Con Node.js instalado, ejecuta las pruebas desde esta carpeta.

```sh
node --test tests/*.test.cjs
```

## Estado y uso del código

Economía provisional y guardado local, sin sincronización en la nube. El código se publica bajo la [licencia MIT](LICENSE). Puedes modificarlo y distribuirlo conservando el aviso de licencia.
