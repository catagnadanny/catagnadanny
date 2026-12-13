# Validación del experimento Sacha

Fecha: 13 de diciembre de 2026. Base: `4af988450b58ac9e1aa685f028e28c98058eb877`. Node v24.22.3.

- `node --test tests/sacha.test.mjs`: **8/8 aprobadas**.
- Suite completa (`node --test tests/*.test.mjs tests/mapbiomas-series.test.cjs`, después de materializar recursos e instalar dependencias): **136 pruebas, 130 aprobadas, 6 fallidas**.
- `node build.mjs`: **aprobado**, incluidas sus 14 pruebas internas. Sacha no se incorpora al `dist` de BioSIG.
- Navegador Brave/Chromium automatizado: escritorio 1365 px y móvil 390 px, temas, fallback, minimizar/expandir, desactivar y recargar, reactivar sin permiso de voz, Escape, movimiento reducido y modo sin JavaScript: **aprobados**. Sin errores JS ni solicitudes externas del módulo durante el recorrido.
- Inspección visual de capturas de escritorio y móvil: sin desbordamiento horizontal ni controles superpuestos.
- Audio real no evaluado auditivamente. El consentimiento, la selección exclusiva de voces locales, ausencia de API/voz y cancelación se verifican con dobles de prueba. El navegador de revisión detectó una voz local en español.
- `git diff --exit-code` contra la base antes de añadir los archivos: sin modificaciones a archivos existentes. Solo adiciones `sacha/` y `tests/sacha.test.mjs`.

## Fallos preexistentes

Los seis fallos también aparecieron al ejecutar la suite original antes de añadir las pruebas de Sacha. No se han alterado las pruebas ni los archivos de aplicación que inspeccionan:

1. Guías 2A y 2B reflejan el SIG actual.
2. Guía 2B prioriza fichas visuales, libre elección y cuatro registros de especies.
3. Sin datos marinos y piloto 2024 no se presentan como cero observado.
4. El explorador integra 4 guías, elimina observaciones y muestra antecedentes con fechas reales.
5. La biblioteca de guías no hereda el encabezado fijo y no superpone tarjetas en móvil.
6. MapBiomas multitemporal conserva el piloto y seis capas filtrables.

La primera ejecución sin dependencias tuvo además dos errores de importación, resueltos al instalarlas. Una ejecución simultánea con la materialización de imágenes produjo un fallo transitorio adicional de imágenes; la ejecución final, sin compilación simultánea, no lo presenta. No se afirma que la suite general esté verde.

## Permisos y preview

El entorno restringido bloqueó inicialmente red y puertos locales. La ejecución autorizada permitió clonar, instalar dependencias, probar HTTP y arrancar el preview. No se accedió a credenciales ni se configuró Vercel.

pnpm 11 instaló las versiones del lockfile pero terminó con `ERR_PNPM_IGNORED_BUILDS` por la política de scripts de esbuild. El binario disponible permitió completar la compilación. No se cambió el lockfile ni la política del repositorio; se retiró el archivo auxiliar creado por esa versión de pnpm. La CI existente usa pnpm 10.

Preview independiente verificado: `http://127.0.0.1:4185`, mientras esté activo `node sacha/serve.mjs`. Solo accesible en este equipo. No se ha creado un preview público ni se ha ejecutado un despliegue de producción. Los enlaces educativos se contrastaron con las rutas reales del repositorio; no se modificaron sus destinos.

## Ajuste de voz solicitado después de la primera revisión

Añadido selector de voces locales, estilos Alegre/Suave/Natural y prueba breve con consentimiento. Estilo inicial: pitch 1.18, rate 1.04, volumen 0.85. La percepción de calidez depende de la voz instalada y requiere elección del usuario; no se promete expresividad humana. Suite de Sacha actualizada: 9/9 aprobadas. Se mantiene como referencia la ejecución completa anterior; este ajuste no modifica BioSIG ni su compilación.
