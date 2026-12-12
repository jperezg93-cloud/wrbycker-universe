# WrBycker Universe

[Puerta Principal](https://jperezg93-cloud.github.io/Grupo-de-trabajo-Wrbycker/puerta/) · [Universe](https://jperezg93-cloud.github.io/wrbycker-universe/) · [Arquitectura y recuperación](https://github.com/jperezg93-cloud/Grupo-de-trabajo-Wrbycker/blob/main/docs/DEPLOY.md)

Universe es el espacio público de personajes, historias y experiencias de WrBycker. Conserva el tema claro y el monograma oficial. Los enlaces de la cabecera y del pie permiten regresar a la Puerta. Los enlaces a plataformas externas se abren por separado.

## Límites

Universe no lee ni modifica las colecciones de Control Center. Los sitios comparten el origen de GitHub Pages. Las rutas y los scopes de los service workers delimitan la navegación y las cachés, pero no aíslan el almacenamiento del origen. No publicar datos personales, exportaciones ni secretos en el sitio.

## Mantenimiento

- Editar las secciones en `index.html`, el estilo en `assets/styles.css` y la navegación en `assets/app.js`. La aplicación no requiere compilación ni paquetes npm.
- El manifest mantiene `id`, `scope` y `start_url` en `./`. Las imágenes PNG de 192 y 512 píxeles son idénticas a las aprobadas de Control Center. Se sirven dentro de Universe para permitir la instalación independiente de cada publicación.
- Al cambiar los recursos estáticos, actualizar la versión en `sw.js`. La caché v5 solo atiende los archivos públicos enumerados y conserva la última portada válida ante fallos de red.
- Ejecutar `node --check assets/app.js`, `node --check sw.js` y `node --test tests/site.cjs` con Node 22. Verificar también las cuatro secciones, las seis tarjetas, el regreso a la Puerta y el arranque sin conexión en HTTPS.

GitHub Actions valida las solicitudes de integración. Al integrar en `main`, publica únicamente los archivos web validados. El punto de recuperación previo es `recuperacion/pre-consolidacion-20261212` en `9c195d8`. Ante una regresión, revertir el commit de integración mediante otra rama y repetir las pruebas antes de integrar.
