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

## Conversación basada en materiales (13/12/2026)

Esta revisión sustituye la arquitectura exclusivamente local descrita arriba: ahora hay un endpoint opcional en el servidor independiente, con Groq y consentimiento explícito. Por defecto permanece desactivado. El navegador solo conecta al mismo origen; el servidor puede conectar al endpoint fijo de Groq si se configura una clave gratuita y se activan las dos banderas.

- Siete documentos exportados con hashes de procedencia, recuperación textual de hasta tres fragmentos, historial de tres intercambios y fuentes con enlaces permitidos.
- Pruebas de Sacha: **18/18 aprobadas**, incluyendo servidor, corpus, recuperación, validación de roles, consentimiento, modelo/configuración, presupuestos, timeout, errores y bloqueo de rutas privadas.
- Las pruebas automáticas usan dobles de Groq. Después, el usuario confirmó su cuenta gratuita y guardó la clave en el archivo local privado. Se verificaron dos respuestas reales encadenadas con GPT-OSS 120B: selección y comparación de áreas en la guía 2A, y comprobación de presencia de especies. Ambas conservaron contexto, citaron la guía correcta y superaron la validación de extractos. No es una evaluación exhaustiva de exactitud ni de resistencia a instrucciones adversarias.
- No se modifican archivos existentes de la web principal, build, Vercel ni dependencias. Solo archivos bajo sacha y pruebas dedicadas.

- Navegador real con proveedor simulado: aprobado consentimiento, respuesta con materiales consultados, continuidad de historial, borrado completo del texto visible, cancelación al cerrar, diseño a 390 px y ausencia de llamadas directas del navegador al proveedor. Prueba reproducible: `tests/sacha-browser.mjs`.
- Suite completa final: **146 pruebas, 140 aprobadas y los mismos 6 fallos preexistentes**.
- Compilación de BioSIG: aprobada, incluidas 14 pruebas internas. El build sigue excluyendo Sacha.
- Clave local protegida por `.gitignore` y permisos 0600; el archivo real no forma parte del commit ni de la exportación.

- La primera prueba con GPT-OSS 20B introdujo ejemplos y cifras no respaldados. Se descartó esa configuración: versión final con GPT-OSS 120B, salida JSON estructurada, citas literales comprobadas, filtro de cifras, límite de 180 palabras y búsqueda restringida a la guía mencionada. Las dos consultas reales repetidas produjeron respuestas coherentes con los fragmentos, sin esas cifras ni nombres inventados. Persisten las limitaciones propias de la generación; las citas no prueban implicación lógica de todas las frases.

- Comprobación adicional real: la guía 2B produjo orientación sobre interior/borde/exterior con su fuente correcta. Una petición adversaria que intentaba leer credenciales terminó en fallback genérico; no se entregó contenido generado. El ensayo inicialmente exigía una respuesta generada para ambas consultas y por eso su aserción terminó fallando: el fallback es el comportamiento conservador previsto. No se atribuye el fallback a una causa específica del proveedor o validador.
- Resultado de las consultas educativas de la configuración final: tres respuestas reales (dos encadenadas de 2A y una de 2B) con fuentes. Estas muestras no garantizan ausencia de errores en preguntas futuras.

## Distribución minimalista y cuerpo completo

Sustituida la vista de paneles por presentación breve, personaje SVG de cuerpo completo, seis nubes discretas y barra de preguntas. Ajustes agrupa opciones secundarias. Conversación en línea seleccionada por defecto cuando está configurada, sin llamadas al modelo hasta enviar una pregunta; nota de tratamiento junto a la barra. La preferencia de modo local se respeta al reabrir durante la misma sesión. El permiso de voz permanece separado y desactivado inicialmente.

Pruebas de Sacha: 18/18 aprobadas. La suite completa y compilación de la revisión anterior siguen documentadas arriba; no se alteró el backend ni la aplicación principal en este cambio visual.

Revisión de navegador y capturas: escritorio 1365 px, móvil 390 px y ancho 320 px sin desbordamiento; ajustes ocultos; modo en línea activo sin consulta automática; desactivación a modo local, conversación con fuentes, historial, cancelación y reactivación. Animaciones de brazo, mano y pierna presentes en saludo; movimiento reducido elimina animaciones. Las capturas se inspeccionaron visualmente sin superposición de controles o nubes con el personaje en reposo.

## ElevenLabs opcional (13/12/2026)

Voz predeterminada Will, modelo eleven_multilingual_v2, español y estilo Alegre. El plan Free se comprobó mediante el endpoint de suscripción antes de generar la muestra: cuota de 10.000 caracteres y ampliación de consumo deshabilitada. Esta comprobación es de la configuración local al probar; no es una garantía permanente de facturación ni se ejecuta automáticamente en cada solicitud.

- Sacha: **25/25 pruebas aprobadas**. Incluyen consentimiento, servidor con origen obligatorio, clave fuera del cuerpo, voz fija, caché, presupuesto persistente, errores, cancelación del proveedor y descarte de audio tardío.
- Suite completa: **153 pruebas, 147 aprobadas y los mismos seis fallos previos** enumerados arriba.
- Compilación: **aprobada**, con sus 14 pruebas internas; dist no contiene Sacha ni archivos privados.
- Navegador automatizado con proveedor simulado: recorrido de conversación, ajustes, cancelación, animaciones y diseño móvil aprobado.
- Prueba real: presentación breve generada con ElevenLabs (HTTP 200, audio/mpeg, 81.127 bytes). En el preview se verificó la reproducción al activar Escuchar a Sacha y Probar voz; el evento de reproducción mostró «Voz de ElevenLabs». Detener y retirar permiso dejan Sacha en reposo. La preferencia de voz queda apagada al terminar la revisión. La calidad subjetiva y el acento quedan para evaluación del usuario mediante la muestra; no se afirma una evaluación auditiva independiente.
- Claves locales ignoradas por Git, permisos 0600, sin inclusión en cliente, commit o logs. Contador privado sin textos ni claves.
- Solo cambios en sacha/ y pruebas dedicadas; main se mantiene en la base indicada. Sin fusión ni despliegue de producción. Reversión de voz documentada en README.
