# Guía 2A · Dos territorios, distintas formas de vida

Unidad 2 · 120 min · Parejas o equipos pequeños · dos sesiones sugeridas

## Objetivo

Relacionar las características ambientales de dos áreas protegidas con su fauna representativa mediante evidencias cartográficas y fichas de especies de BioSIG.

## Pregunta de investigación

¿Cómo se relacionan los ambientes de las dos áreas seleccionadas con las características de su fauna representativa?

## Situación

Un equipo docente dispone de dos sesiones virtuales para estudiar la megadiversidad mediante la relación entre dos territorios y su fauna representativa. La pareja seleccionada será la misma durante toda la actividad.

## Preparación

Revisa las lecciones 2.1 y 2.2. Reconoce la diferencia entre región, ecosistema, área protegida y registro de especie. No se requieren conocimientos previos de QGIS.

## Territorio

Cotopaxi (HB01002) y Yasuní (HB01009) son el ejemplo inicial. Puedes elegir otras dos áreas del catálogo de BioSIG; trabaja con esa pareja durante toda la guía.

## Contenidos del sílabo

- 2.1.1 y 2.1.2 Características ambientales del Ecuador

- 2.1.3 Características generales del Ecuador

- 2.2.1 Fauna del Ecuador y ecosistemas

- 2.2.2 Fauna del Ecuador

- 2.2.3 Áreas protegidas del Ecuador

## Recursos

- Explorador BioSIG con los dos polígonos, sus fichas territoriales y las fichas individuales de flora y fauna.

- Fotografías y mosaicos satelitales; si no hay conexión, usar imágenes consultadas previamente con sus créditos.

- BIOWEB y artículo de Bass et al. sobre Yasuní para contrastar información biológica. No atribuir a otras áreas datos publicados solo para Yasuní.

## Ruta de trabajo en BioSIG · Unidad 2

1. Desde esta guía abre [Trabajar en el SIG](../../index.html?compare=HB01002,HB01009). Se cargarán Cotopaxi (HB01002) y Yasuní (HB01009) en **Comparar áreas protegidas**. Si prefieres otras dos áreas, limpia la comparación y añade la pareja elegida mediante **+ Comparar**.
2. Contrasta los polígonos, el tipo de ambiente y las fichas del Atlas SNAP 2026 de las dos áreas elegidas (Cotopaxi p. 21 y Yasuní p. 25 en el ejemplo). Distingue la superficie de la capa IDE de los registros biológicos publicados.
3. En **Comparar áreas protegidas**, abre **Ver antecedentes de flora y fauna · 2000–2025** y revisa los registros con sus fechas reales. Distingue los muestreos de fauna del sector de la vía Maxus del Yasuní de la síntesis científica publicada en 2010. La reducción de biomasa de primates publicada en 2026 corresponde solo al sector de muestreo; los antecedentes no forman una serie anual completa.
4. Anota en la matriz los nombres de las especies, el año y la fuente; explica si existe evidencia suficiente para comparar su presencia, abundancia o hábitat entre áreas. Usa fotografías y vistas satelitales sin atribuirles censos de especies.
5. Si vas a trabajar en QGIS, abre **Fuente, cobertura y límites de uso de esta cartografía** y pulsa **Descargar capa con metadatos**; selecciona después los dos territorios en QGIS. La opción **Descargar áreas visibles**, dentro de **Datos y descargas para QGIS**, exporta los filtros del visor, no la pareja de comparación. Entrega una matriz comparativa de los dos territorios y una secuencia de enseñanza.

**Criterio fundamental:** las descripciones del Atlas y las publicaciones aisladas no representan una serie de biodiversidad por quinquenios. No inventes cambios para completar celdas vacías.

**Fuentes:** Atlas SNAP 2026, páginas de las áreas elegidas (21 y 25 en el ejemplo); [WCS Ecuador, monitoreo 2005–2025](https://ecuador.wcs.org/Recursos/Noticias/articleType/ArticleView/articleId/26800/categoryId/558/Veinte-anos-de-monitoreo-revelan-cambios-en-la-fauna-silvestre-de-la-via-Maxus-en-el-Parque-Nacional-Yasuni.aspx).

## Itinerario

### 1. Plantea una hipótesis · 10 min

- En parejas, escribe qué diferencias esperas entre tus dos áreas y por qué. Separa conocimiento previo de suposición.

- Asigna los roles de navegante SIG y relator; intercámbialos después de estudiar la segunda área.

**Comprobación:** Una hipótesis contrastable y dos variables ambientales por investigar.

### 2. Localiza y audita los datos · 20 min

- En el SIG, pulsa **Ver continente** y localiza las dos áreas seleccionadas con **Buscar área** y **Áreas disponibles**. Limpia la búsqueda entre consultas.

- Activa **Mostrar delimitaciones**. Lee el nombre y el código del área; abre **Datos cartográficos y referencia legal** para consultar categoría IDE, subsistema IDE, superficie y estado del límite. Consulta **Fuente, cobertura y límites de uso de esta cartografía** y revisa el atributo **scale** en el GeoJSON descargado para la escala de origen; si no lo consultaste, anota "no verificada".

- Registra fuente, fecha de consulta y fecha de actualización si existe; escribe "no informada" cuando corresponda. La categoría de la capa debe contrastarse con las fuentes normativas si su vigencia es relevante.

**Comprobación:** Dos filas de atributos con procedencia y limitaciones, no solo nombres.

### 3. Compara territorios con WebGIS · 25 min

- Revisa la pareja Cotopaxi–Yasuní preparada al abrir **Trabajar en el SIG** y transcribe los atributos relevantes. Para cambiarla, pulsa **Limpiar comparación** en **Comparar áreas protegidas**; selecciona la primera área y pulsa **+ Comparar** en su ficha; repite con la segunda.

- Pulsa **Acercar al área en el mapa**. En **Mapa de fondo** elige **Satélite · en línea** y activa o desactiva **Mostrar delimitaciones**. Describe dos rasgos visibles por área y la localización relativa respecto al litoral y a la otra área. Usa la barra de escala como referencia, sin calcular riqueza a partir de superficie.

- Distingue fotografía de campo y vista satelital: anota qué evidencia aporta cada una y qué no permite afirmar. Registra tu observación en la matriz de la guía, fuera del visor.

**Comprobación:** Matriz de dos áreas y una comparación identificada con fecha.

### 4. Contrasta fauna y ambiente · 25 min

- Abre **Ampliar ficha** de cada área y pulsa **Ver ficha de especie** en **Fauna destacada**. Selecciona una especie por territorio, consulta su descripción, hábitat, distribución y función ecológica y registra el nombre científico y las fuentes disponibles.

- Si la fuente solo informa una región o provincia, escribe "presencia dentro del área no verificada". No inventes coordenadas ni completes la fila por intuición.

- Relaciona los rasgos del paisaje con el hábitat descrito. Responde las preguntas de análisis; diferencia observación, explicación y dato faltante.

**Comprobación:** Dos fichas de fauna con nivel de certeza y al menos dos fuentes distintas.

### 5. Decide y argumenta · 25 min

- Contrasta las dos áreas elegidas con los criterios de ambiente, hábitat y fauna representativa. Usa la matriz de síntesis indicada abajo.

- Sustenta la relación entre ambiente y fauna con dos evidencias espaciales y una evidencia biológica por área. Explica qué dato adicional ayudaría a comprobarla.

- Diseña una pregunta para que tus futuros estudiantes comparen ambas áreas en el mapa.

**Comprobación:** Una relación argumentada entre los dos territorios y una condición de verificación.

### 6. Comparte y revisa · 15 min

- Otra pareja revisa tu matriz: ¿se puede rastrear cada afirmación hasta una observación o fuente?

- Expón tu decisión en tres minutos. Corrige al menos una afirmación a partir de la retroalimentación y guarda la evidencia final.

**Comprobación:** Una mejora registrada y una pregunta de salida respondida.

## Preguntas de análisis espacial

1. ¿Cómo cambia la ubicación relativa de las dos áreas respecto al litoral y qué información adicional necesitas para explicar su clima?

2. ¿Qué rasgos observas dentro y fuera de cada polígono? ¿Cuáles son visibles y cuáles solo hipótesis?

3. ¿Por qué una fotografía, una superficie mayor o un registro regional no demuestran mayor riqueza ni presencia local de una especie?

4. ¿Se mantiene tu comparación al considerar la escala y la procedencia de las imágenes? ¿Qué limitación afecta más a tu elección?

## Matrices de trabajo

Añade filas según el itinerario. Indica no verificado/no observable donde corresponda.
| Área y código | categoría/subsistema según capa | superficie/escala | estado del límite | fuente/fecha |
| --- | --- | --- | --- | --- |
| Completar | Completar | Completar | Completar | Completar |


| Área | ubicación relativa | dos rasgos observables | explicación tentativa | dato necesario |
| --- | --- | --- | --- | --- |
| Completar | Completar | Completar | Completar | Completar |


| Especie/nombre científico | hábitat | alcance espacial de la fuente | presencia verificada o pendiente | referencia |
| --- | --- | --- | --- | --- |
| Completar | Completar | Completar | Completar | Completar |



## Cierre: decisión

Sintetiza las semejanzas y diferencias de los dos territorios: ambiente, cobertura, hábitat y fauna. Sustenta cada relación con una fuente y señala qué información permitiría profundizarla. Explica su utilidad para una microclase.

## Producto de entrega

Dossier de dos áreas: matriz territorial, dos fichas de fauna, dos vistas del mapa con créditos y una explicación comparativa de 200–300 palabras. Incluye una pregunta espacial para una microclase.

## Pregunta de salida

¿Qué afirmación inicial cambió después de consultar el mapa y las fuentes?

## Rúbrica formativa

Cada criterio: 2 = cumple lo descrito; 1 = parcial o insuficientemente justificado; 0 = sin evidencia evaluable. Total sugerido 10; revisión docente, no calificación automática.

- **Trazabilidad y contenidos:** Identifica área/código, fuente, fecha y escala; conecta los contenidos del sílabo con el caso y declara los datos no verificados.

- **Uso del SIG:** Documenta las consultas, comparaciones o sectores requeridos; el mapa permite localizar y revisar las evidencias.

- **Análisis espacial:** Responde las cuatro preguntas con relaciones territoriales y distingue observación, inferencia y limitación.

- **Decisión sustentada:** Relaciona los dos territorios mediante criterios y evidencias; indica qué dato permitiría profundizar la explicación.

- **Participación y comunicación:** Entrega el producto completo, registra retroalimentación de pares y una mejora; comunica con claridad y créditos.

## Mediación docente

Antes: comprueba que los estudiantes distinguen observación de inferencia. Durante: pide que señalen en el mapa la evidencia que citan. Al cierre: cuestiona decisiones basadas solo en superficie o en imágenes llamativas.

## QGIS complementario

30 minutos adicionales; no requerido para completar el recorrido WebGIS.

1. Abre **Fuente, cobertura y límites de uso de esta cartografía** y pulsa **Descargar capa con metadatos**. Arrastra protected-areas.geojson a QGIS y revisa la tabla de atributos.

2. Selecciona por expresión: "id" IN ('HB01002','HB01009'). Exporta las entidades seleccionadas como un GeoPackage; conserva el original.

3. Etiqueta por name y representa category con símbolos categorizados. Prepara una vista general y una de detalle; registra la escala de cada una. Exporta un PDF con título, leyenda, escala, fuente y fecha.

Entrada WGS84 EPSG:4326. No se calculan superficies ni distancias en estas prácticas. Conserva proyecto y capas juntos.

## Fuentes

- Clark, M. A., Douglas, M. y Choi, J. (2018). Biology 2e. OpenStax. §44.2: Biogeography. https://openstax.org/books/biology-2e/pages/44-2-biogeography

- Pontificia Universidad Católica del Ecuador (s. f.). BIOWEB Ecuador. Base de consulta de flora y fauna. https://bioweb.bio/

- Bass, M. S. et al. (2010). Global Conservation Significance of Ecuador’s Yasuní National Park. PLOS ONE, 5(1), e8767. https://doi.org/10.1371/journal.pone.0008767

- QGIS Project. Manual de formación 3.44: clasificación de datos vectoriales. https://docs.qgis.org/3.44/en/docs/training_manual/vector_classification/classification.html

- QGIS Project. Manual de usuario 3.44: diseño y exportación de mapas. https://docs.qgis.org/3.44/en/docs/user_manual/print_layout/overview_layout.html

## Cuaderno de respuesta

### Caso, hipótesis y procedencia

[Completar]

### Registro SIG y matrices

[Completar]

### Respuestas de análisis espacial

[Completar]

### Síntesis comparativa

[Completar]

### Socialización, mejora y salida

[Completar]

### Fuentes y archivos de evidencia

[Completar]

## Condiciones de uso

La capa SNAP de IDE Ambiente se descargó el 6/12/2026, pero su fecha exacta de edición no está confirmada. Sus geometrías están simplificadas para uso educativo. Las imágenes en línea y fuentes externas requieren internet. Los registros regionales no prueban presencia local. Completa la guía en esta página y adjunta las evidencias. Pulsa Guardar borrador para conservarlas junto con tus respuestas en este navegador y dispositivo.

## Ampliación pedagógica integrada · noviembre de 2026

### Conceptos para comprender

La megadiversidad se estudia relacionando ambientes, especies y escalas. Un ecosistema es un sistema de interacciones; un área protegida es una delimitación de gestión y puede contener varios ambientes. La superficie de un polígono no informa por sí sola cuántas especies alberga. Un registro de fauna tiene fecha, ubicación y método; un dato provincial no prueba presencia dentro del límite. Comparar exige identificar qué variable se observa y con qué fuente se sostiene la explicación.

### Desempeños observables

- Distinguir área protegida y ecosistema.
- Relacionar un rasgo ambiental con una necesidad de hábitat documentada.
- Valorar la diversidad sin equipararla a tamaño o atractivo visual.

### Tutorial operativo de BIOSIG

1. **Entrar al explorador.** Desde esta guía abre [Trabajar en el SIG](../../index.html?compare=HB01002,HB01009). El visor prepara Cotopaxi y Yasuní en **Comparar áreas protegidas**. Para observar el contexto general, pulsa **Ver continente**. Comprobación: Las fichas corresponden al caso de esta guía y el listado permite seleccionar otras áreas.

2. **Preparar la consulta.** En **Categoría en la fuente** selecciona **Todas las categorías** y en **Subsistema**, **Todos los subsistemas**. Borra el texto de **Buscar área**. Comprobación: **Áreas disponibles** vuelve a mostrar la selección completa de la capa.

3. **Encontrar el área.** Escribe el nombre en Buscar área y selecciona el resultado en Áreas disponibles. También puedes pulsar su polígono. Comprobación: La ficha muestra el nombre elegido; compruébalo antes de copiar datos.

4. **Revisar los atributos.** En la ficha abre **Datos cartográficos y referencia legal** y anota categoría IDE, subsistema IDE, superficie de la capa IDE y estado del límite. Para consultar la escala de origen, revisa el atributo **scale** del GeoJSON descargado; si todavía no lo consultaste, anota "no verificada". Abre **Fuente, cobertura y límites de uso de esta cartografía** para registrar la procedencia. Comprobación: Obtienes un registro con fuente y limitaciones; no confundes escala de origen con zoom.

5. **Leer el entorno.** Pulsa **Acercar al área en el mapa**. En **Mapa de fondo** selecciona **Satélite · en línea**. Activa y desactiva **Mostrar delimitaciones** sin cambiar de sector. Comprobación: Distingues el borde de la capa y los rasgos de la imagen. Si la imagen no carga, anota no observable.

6. **Conservar evidencia.** Captura la vista con la barra de escala y los créditos visibles. Pon nombre de archivo, área, fecha de consulta y descripción en tu registro. Comprobación: Puedes localizar de nuevo la observación. No atribuyes fecha de captura al mosaico si no está informada.

7. **Comparar dos áreas.** Si necesitas cambiar la pareja preparada, abre **Comparar áreas protegidas** y pulsa **Limpiar comparación**. Selecciona la primera área y pulsa **+ Comparar** en su ficha; busca la segunda y repite. Consulta las fichas del apartado **Comparar áreas protegidas**. Comprobación: Dos nombres distintos y atributos contrastables.

8. **Registrar y respaldar.** Anota la observación, el área y la fuente en el **Cuaderno de respuesta** o en la matriz de esta guía, fuera del visor. Conserva una copia de tu documento, las capturas y los proyectos en tu carpeta de trabajo. Comprobación: Puedes relacionar cada registro con su evidencia; pulsa Guardar borrador para conservar aquí las respuestas y los archivos adjuntos.

### Comprobación individual antes y después

Inicial: un área tiene mayor superficie que otra. ¿Permite concluir que tiene más especies? Explica qué datos faltan.

Final: al comparar otras dos áreas, una se ve más extensa en el mapa. ¿Permite concluir que alberga mayor riqueza? Justifica qué comparación necesitas.

Esperado: no inferir riqueza desde superficie; solicitar inventarios comparables, alcance y esfuerzo de muestreo.

Respuesta inicial: __________________

Respuesta final: __________________

Revisión orientativa: 0, confunde el concepto; 1, reconoce el límite; 2, reconoce el límite y propone verificación pertinente. Registrar la ayuda recibida. No es una prueba estandarizada.

### Modelo de razonamiento

No basta decir "elijo Yasuní porque se ve más verde". Una respuesta mejor identifica el código del área, cita la fuente de la imagen, describe un rasgo observable y lo contrasta con una fuente de hábitat. Después explica por qué ese contraste sirve para enseñar y qué dato de fauna sigue sin verificarse. Este ejemplo muestra la forma de razonar; no proporciona una selección correcta única.

### Paquete de evidencias

- Mapa comparativo de dos áreas con título, nombres, fuente, fecha de consulta y escala visible.
- Dos fichas de fauna y una lámina comparativa para explicar ambiente y hábitat.
- Matriz de la pareja estudiada y explicación de 200 a 300 palabras.

### Ampliación opcional en QGIS: acciones y comprobaciones

1. **Descargar desde BIOSIG.** Abre **Fuente, cobertura y límites de uso de esta cartografía** y pulsa **Descargar capa con metadatos** para obtener la capa completa. Guarda protected-areas.geojson en una carpeta llamada Guía_SIG. Si necesitas únicamente el filtro actual, abre **Datos y descargas para QGIS** y pulsa **Descargar áreas visibles**: esta opción exporta las áreas que coinciden con **Buscar área**, **Categoría en la fuente** y **Subsistema**, no la pareja de comparación. Comprobación: Comprueba el archivo GeoJSON y conserva su fuente. La capa continental y marino-costera revisada contiene 78 entidades.

2. **Abrir los datos.** Inicia un proyecto de QGIS. Arrastra el archivo al lienzo. Si prefieres, utiliza Capa > Añadir capa > Añadir capa vectorial, elige el archivo y pulsa Añadir. Comprobación: La capa aparece en el panel y el mapa muestra polígonos. Si no los ves, clic derecho en la capa > Zoom a la capa.

3. **Revisar atributos y referencia.** Abre la tabla de atributos con clic derecho sobre la capa. Localiza id, name, category, subsystem, hectares y scale. Revisa la referencia espacial en las propiedades de la capa. Comprobación: Los nombres coinciden con BIOSIG. La entrada está en WGS84 EPSG:4326. No reasignes otro sistema para intentar moverla.

4. **Seleccionar el caso.** En la tabla usa Seleccionar por expresión. Para 2A escribe: "id" IN ('HB01002','HB01009') si trabajas con el ejemplo; sustituye los códigos por los de tu pareja si es diferente. Para 2B elige el código del área seleccionada; para 3A y 3B usa los códigos verificados de tu caso. Comprobación: La selección contiene exactamente las áreas previstas. Usa los códigos, no supongas que los nombres llevan la misma tilde en todas las fuentes.

5. **Guardar una copia del caso.** Con la selección activa, utiliza Exportar > Guardar objetos seleccionados como y elige GeoPackage. Guarda caso.gpkg y añade la capa resultante. Comprobación: La nueva capa solo contiene el caso. Si exportaste todo, repite marcando que se guarden únicamente los seleccionados.

6. **Representar una variable.** En Propiedades > Simbología elige Categorizado. Usa category o subsystem, pulsa Clasificar y Aplicar. En Etiquetas elige name. Comprobación: La leyenda diferencia la variable elegida. Cambiar color o etiqueta no cambia la categoría ni el valor de los datos.

7. En Proyecto > Nuevo diseño de impresión añade mapa, leyenda, escala, título, fuente y fecha de consulta.
8. Exporta a PDF y abre el archivo para revisarlo. Guarda el proyecto junto al GeoPackage y GeoJSON.
9. Aplica el mapa al caso; las anotaciones de sectores son hipótesis. No se requieren mediciones en esta práctica.

Documentación: https://docs.qgis.org/3.44/en/docs/user_manual/print_layout/overview_layout.html

### Transferencia y revisión

Aplica el razonamiento a otra área: explica una semejanza, una diferencia y un dato necesario antes de transferir tu decisión. Entrega tu trabajo al docente para recibir una fortaleza, una pregunta y una mejora.

### Revisión de la rúbrica integrada

Valorar cada criterio de 0 a 2; máximo sugerido 10. La guía web y el cuaderno editable incluyen los desempeños específicos por caso.

| Criterio | 2: logrado | 1: en proceso | 0: pendiente |
| --- | --- | --- | --- |
| Comprensión | Explica los conceptos del caso sin confundirlos. | Explicación parcial o confusión conceptual. | No explica o confunde conceptos centrales. |
| Operación SIG | Localiza y documenta las operaciones y comparaciones del caso. | Falta una operación o registro reproducible. | No localiza ni documenta. |
| Evidencia y análisis | Cuatro respuestas con fuente, relación espacial y límites. | Respuesta parcial o confusión dato/inferencia. | Sin evidencia ni relación espacial. |
| Decisión | Relaciona los dos territorios, aplica criterios y señala evidencia adicional. | Omite una relación o su evidencia. | Sin justificación. |
| Comunicación y revisión | Entrega el producto y documenta una mejora. | Entrega incompleta o corrección sin explicar. | Sin producto evaluable ni revisión. |

La puntuación orienta la retroalimentación; no es una escala validada ni asignación automática de nota.
