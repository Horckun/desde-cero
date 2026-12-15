# Desde cero — versión 0.3.3

Código publicado bajo [licencia MIT](LICENSE). Proyecto de Horckun creado con asistencia de IA para código, textos y gráficos vectoriales. [Descarga en itch.io](https://horckun.itch.io/desde-cero) · [Código en GitHub](https://github.com/Horckun/desde-cero).

La versión 0.3.3 unifica las entregas local, GitHub e itch.io e incluye el coche aparcado en el exterior. Consulta [RELEASING.md](RELEASING.md) para generar y verificar futuras entregas desde una misma fuente.

![Coche aparcado fuera de casa](screenshots/car-house.png)

En **Mi patrimonio** puedes consultar el efectivo, el patrimonio y la renta por hora. Abre **Movimientos y balance** para revisar los movimientos. Para vender un bien alquilado, pulsa **Retirar alquiler** y después **Vender**. Si aparece un error de guardado y persiste, exporta la partida antes de cerrar.

Actualización de higiene: en **Mi vida**, junto a las necesidades, ahora tienes **Ducha pública · 4 €**. Recupera hasta 60 puntos de higiene sin superar 100. Es la misma acción que ya existía en Mercado; también se explica cuándo la higiene baja afecta a la salud. No cambian precios, progresión ni guardados. No hay higiene automática ni baños domésticos diferenciados en esta actualización.

Un juego local para PC sobre empezar sin nada y construir una vida, con un personaje estático y un entorno que cambia con tus posesiones.

## Actualizar desde una versión anterior sin perder la partida

Primero abre tu versión anterior y usa **Mi rutina → Exportar partida**. Cierra sus pestañas. Extrae todos los archivos de la 0.3.3 en la misma carpeta, sustituyendo los archivos del juego, y vuelve a abrir index.html en el mismo navegador. Incluye el nuevo archivo interiors.js. Se mantiene la clave y el formato del guardado. Si eliges otra carpeta o navegador y no aparece tu progreso, crea un personaje temporal y usa **Mi rutina → Importar copia** para recuperar el JSON exportado; confirma la sustitución de esa partida temporal.

Tu saldo, aspecto, objetos y rutina se conservan. La versión 0.3 añade selección de vivienda/vehículo, hitos y un registro financiero. El registro empieza al actualizar e incluye el intervalo pendiente desde el último guardado, pero no inventa ingresos ni gastos anteriores. No hay conversión ni reinicio de tu dinero. Conserva la copia previa si necesitas regresar a una versión antigua: las versiones antiguas no gestionan los nuevos datos de progreso.

Novedades: escenarios propios de estudio, piso y casa; siete hitos con recompensas únicas; cocina; elección de vivienda y vehículo; desglose financiero. Se mantienen los precios, salarios y alquileres de 0.2.

## Abrir el juego

Haz doble clic en **JUGAR.cmd** o abre **index.html** con Microsoft Edge o Google Chrome. Mantén engine.js, interiors.js, art.js, app.js y styles.css junto al HTML. No requiere instalación, servidor, cuenta ni conexión a Internet. Si recibes el ZIP, extráelo entero antes de abrir el juego.

Esta edición se ejecuta en el navegador del PC; no es todavía un ejecutable nativo de Windows. El lanzador solo abre el HTML local.

## Primeros pasos

1. Crea tu personaje adulto: nombre, chico/chica, pelo, colores, facciones, constitución y altura.
2. Haz recados con el botón o la tecla espacio. Ganas 1 € por acción, máximo cuatro acciones por segundo. Consume un poco de energía y saciedad.
3. Compra ropa por 25 € en Mercado. Se muestra sobre el personaje y permite trabajar en una tienda por 45 € por encargo.
4. Compra una bicicleta por 200 €. Úsala para repartir por 65 € por encargo, o alquílarla por 10 €/hora. Los encargos comparten una espera de 10 segundos y consumen 3 de energía y 2 de saciedad. El patinete cuesta 90 € y genera 4 €/hora al alquilarlo.
5. Consigue una habitación por 650 € para cambiar de escenario y descansar mejor. En esta economía de juego representa un derecho de uso transferible, no una vivienda a precio real.
6. En Mi patrimonio puedes usar, alquilar o vender tus posesiones. No puedes usar ni vender lo alquilado sin retirarlo antes. Reventa al 60 %.
7. Configura Mi rutina antes de cerrar: comida, alojamiento temporal, cuidados, presupuesto diario y reserva protegida.

## De habitación a estudio

En **Mi vida**, debajo del personaje y las acciones, aparecen siete hitos. Sus recompensas se cobran pulsando el botón, una sola vez por partida:

| Hito | Recompensa |
|---|---:|
| Conseguir ropa | 15 € |
| Completar el primer trabajo | 75 € |
| Conseguir una vivienda | 125 € |
| Acumular 8 horas de descanso bajo techo | 150 € |
| Cobrar 25 € por alquileres | 100 € |
| Alcanzar 1.500 € de efectivo | 200 € |
| Comprar el estudio | 500 € |

Los logros conseguidos permanecen aunque gastes el dinero o vendas el objeto. En partidas antiguas se reconocen las posesiones actuales y la existencia de un último trabajo; las horas de descanso y alquileres no registrados comienzan de cero. Restaurar una copia anterior restaura también sus logros, como el resto del progreso: no existe un control antitrampas externo.

El estudio cuesta **12.000 €**. Si vives en él, puedes **Cocinar en casa** por 5 €, con +50 saciedad y +3 salud. También se puede cocinar viviendo en piso, casa, isla o planeta. La cocina es una acción manual; tu rutina alimentaria conserva sus opciones anteriores.

En **Mi patrimonio**, pulsa **Vivir aquí** o **Usar este vehículo** para elegir entre objetos disponibles. Los demás no se alquilan automáticamente. Si vendes o alquilas lo elegido, el juego utiliza otra opción disponible de mayor nivel; si no hay ninguna, vuelves a la calle o a ir a pie. Sin una preferencia explícita también se usa la opción disponible de mayor nivel. El patinete elegido no sirve para repartir: selecciona una bici, moto o coche.

El resumen financiero muestra entradas, salidas y diferencia acumuladas desde que se registra esta información. Incluye compras y ventas de propiedades y permite ver el desglose. **El balance registrado no es el saldo de tu cuenta ni una previsión diaria.**

## Tiempo y supervivencia

- Todo funciona con **horas reales**, tanto dentro como fuera de la partida. Ingreso base: 1 €/hora, más tus alquileres.
- Al cerrar o dejar la pestaña en segundo plano, el personaje descansa. Al volver se calculan hasta **72 horas por ausencia**. El resto se pausa, sin ingresos ni gastos adicionales.
- Recuperas 20 de energía/h en la calle y 50/h bajo techo, hasta 100. También puedes descansar con el botón del juego. El descanso bajo techo incluye el alojamiento temporal mientras puedas pagarlo dentro de tu presupuesto y reserva.
- La rutina funciona durante el descanso, no durante el juego activo. Prioridades: comida, salud y alojamiento temporal. El presupuesto se reinicia a las 00:00 UTC.
- El alojamiento temporal cuesta 2 €/hora y no convierte la habitación en una propiedad. Si no alcanza el dinero, se omite. La reserva protege los gastos automáticos, no las compras que haces manualmente.
- La salud nunca baja de 10. La ayuda gratuita del barrio ofrece una salida cuando estás agotado, hambriento o con poca salud. No hay muerte definitiva, deuda ni venta automática.
- Los euros son ficticios. No hay pagos ni compras con dinero real.

## Guardado y copias

El progreso se guarda automáticamente en el almacenamiento del navegador, en esta ruta local. Usa siempre el mismo navegador y la misma carpeta. Borrar datos, usar navegación privada, cambiar de navegador o mover la carpeta puede hacer que no aparezca el guardado.

En **Mi rutina → Exportar partida** puedes guardar una copia JSON. **Importar copia** permite restaurarla, con confirmación antes de sustituir la partida. Solo se permite una pestaña activa para evitar que dos sesiones sobrescriban el progreso. Tras un cierre abrupto, un bloqueo puede tardar 15 segundos en liberarse; recarga después.

## Alcance y límites de esta edición

- Incluye el recorrido inicial y un catálogo de 14 posesiones hasta el planeta, con compra, venta y alquiler donde procede.
- Arte vectorial original y personalización básica; patinete y bici tienen dibujos diferentes. Habitación, estudio, piso y casa presentan escenarios propios. Los vehículos avanzados y la isla/planeta todavía comparten ilustraciones provisionales.
- La economía inicial está preparada para probar el recorrido. La progresión de grandes fortunas todavía necesita pruebas y ajuste con sesiones prolongadas.
- Alquileres revocables sin contratos a plazo, una unidad por artículo e ingresos netos de mantenimiento; no hay depreciación dinámica, impuestos, empleados ni enfermedades específicas.
- El tiempo depende del reloj del PC. Se evita cobrar dos veces el mismo intervalo y se limita una ausencia, pero no existe protección contra trampas basada en servidor.

## Desarrollo y QA

Motor independiente: engine.js. Interfaz: app.js. Ilustraciones: art.js e interiors.js. Estilos: styles.css.

Pruebas del motor, con Node.js:

```powershell
node --test tests/engine.test.cjs tests/v02.test.cjs tests/v03.test.cjs
```

Las pruebas de navegador usan Playwright y Edge (`node tests/ui-smoke.cjs`, `node tests/qa-extended.cjs`, `node tests/ui-v02.cjs`, `node tests/ui-v03.cjs`). Trabajan con contextos temporales, no con la partida del usuario. Los resultados de la revisión están en QA.md.
