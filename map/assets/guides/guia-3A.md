# Guía 3A · Ordenar el territorio con evidencia y normas

Unidad 3 · 140 min · Parejas o equipos pequeños · dos sesiones sugeridas

## Objetivo

Analizar la relación entre territorio, normativa y prioridades de conservación de dos áreas protegidas mediante evidencias cartográficas y documentales.

## Pregunta de investigación

¿En cuál de dos áreas priorizarías un diagnóstico de manejo y qué información espacial y normativa debe respaldarlo?

## Situación

Un equipo académico puede desarrollar un solo diagnóstico documental. Debe seleccionar un caso y proponer una estrategia preliminar. El ejercicio no determina permisos ni sustituye un plan de manejo aprobado.

## Preparación

Revisa 3.1 y 3.2. Recupera las matrices de 2A o 2B. Distingue categoría de manejo, subsistema, superficie y estado de delimitación.

## Territorio

Para el caso normativo inicial compara [Cotopaxi y Machalilla](/map/index.html?compare=HB01002,HB01005). Para la actividad "Antes y después" compara [Podocarpus y Yacuri](/map/index.html?compare=HB01006,HB01041); el docente puede aprobar otro par con fuentes suficientes.

## Contenidos del sílabo

- 3.1.1 Tratamiento constitucional de la diversidad biológica

- 3.1.2 Instrumentos internacionales

- 3.1.3 Desarrollo normativo de la diversidad biológica

- 3.2.1 Ordenamiento territorial

- 3.2.2 y 3.2.3 Estrategias de manejo y conservación

## Recursos

- Filtros por categoría, comparación de dos áreas y fichas del explorador.

- Referencia de creación en la ficha, servicio cartográfico original y documentación institucional para comprobar vigencia.

- Constitución, Convenio sobre la Diversidad Biológica y lecturas de estructura del SNAP; un plan de manejo o instrumento territorial pertinente si se localiza.

## Actividad complementaria MapBiomas 2000–2025 · Antes y después
1. Abre el [visor MapBiomas con Podocarpus](../../mapbiomas.html?mode=compare&from=2000&to=2025&area=HB01006). En **Visualización**, selecciona **Comparar dos años**, **Año inicial / único** 2000 y **Año final** 2025 y usa **Desliza la división entre los años** para observar la misma localización en ambos años. En **Localizar área protegida**, alterna Podocarpus (HB01006) y Yacuri (HB01041) para comparar su contexto.
2. Prepara una tabla de **cobertura observada en 2000 / cobertura observada en 2025 / cambio aparente / fuente / limitaciones**. Reconoce el tipo de clase mediante la leyenda de MapBiomas; no lo confundas con una categoría jurídica de manejo.
3. Separa tres tipos de información: cambio visual de cobertura del suelo (MapBiomas), ampliación de límites o reconocimiento de corredores (normativa 2025–2026) e inventarios de flora/fauna (fuentes biológicas fechadas). **Son indicadores distintos**.
4. Las vistas web generalizadas (~426 m/píxel en Web Mercator) no sirven para cuantificar hectáreas ni tasas. Para cálculos exactos requiere los GeoTIFF originales a 30 m, la máscara territorial apropiada y clases/escala compatibles. La delimitación SNAP actual no representa necesariamente el límite legal vigente de 2000.

**Fuente:** [MapBiomas Ecuador, Colección 4](https://ecuador.mapbiomas.org/iniciativas-y-productos/cobertura-y-uso-del-suelo/cobertura-30m/), mapas 2000 y 2025. Consulta fuentes jurídicas y biológicas por separado.

## Ruta de trabajo en BioSIG · Unidad 3

1. Desde esta guía abre [Trabajar en el SIG](../../index.html?compare=HB01006,HB01041). Compara Podocarpus (HB01006) y Yacuri (HB01041) en **Comparar áreas protegidas**, Atlas SNAP 2026 pp. 26 y 30.
2. Examina categorías y superficies de la capa IDE. Contrasta el atributo de Podocarpus (138.492,58 ha) con la nueva superficie oficial publicada tras la ampliación de 2026 (153.600,856 ha). Explica por qué un nuevo límite no prueba por sí solo recuperación de biodiversidad.
3. En **Comparar áreas protegidas**, abre **Ver antecedentes de flora y fauna · 2000–2025**. Registra los años reales y distingue un muestreo de campo de un inventario acumulado o divulgado. Si un área no tiene antecedentes incorporados, aparecerá **"Información no disponible"**. Consulta el reconocimiento del corredor Podocarpus–Yacuri en 2025 en las investigaciones adicionales: es una medida de gestión, no un conteo de poblaciones.
4. Comprueba las fuentes jurídicas, plantea un indicador de fauna o flora para monitorear cada cinco años con un método consistente y explica qué datos de base harían falta.
5. Completa la matriz histórica, calcula los cambios de superficie y redacta una decisión de manejo con fuente, fecha, limitaciones y condición para revisar la propuesta.

**Producto:** matriz temporal, contraste de superficies y propuesta de seguimiento; evita inferir tendencias biológicas a partir de cambios administrativos.

**Fuentes:** Atlas SNAP 2026, pp. 26 y 30; [corredor de conectividad Podocarpus–Yacuri, 2025](https://www.natureandculture.org/es/directorio/reconocimiento-corredor-de-conectividad-podocarpus-yacuri/).

## Itinerario

### 1. Define criterios antes de elegir · 15 min

- Escribe el problema hipotético de manejo y tres criterios de selección: relación territorial con el problema, evidencia disponible y utilidad para el diagnóstico.

- En parejas, uno revisa cartografía y otro documentación; intercambien funciones para comprobar sus registros.

**Comprobación:** Problema acotado y criterios definidos antes de observar resultados.

### 2. Consulta y compara con SIG · 25 min

- Revisa las dos áreas preparadas en **Comparar áreas protegidas**. Para cambiar la pareja, pulsa **Limpiar comparación** y utiliza **+ Comparar** en la ficha de cada área elegida. Registra nombre/código y, en **Datos cartográficos y referencia legal**, categoría IDE, subsistema IDE, superficie de la capa y estado del límite.

- Utiliza el filtro por categoría para observar su distribución en el continente. Registra cuántas entidades muestra la selección y qué patrón aparente observas; no lo interpretes como cobertura completa del SNAP vigente.

- Vuelve a las dos áreas y compara interior, borde y entorno en las imágenes. Anota una observación por caso en la matriz de la guía, fuera del visor. Separa atributos cartográficos de observaciones visuales.

**Comprobación:** Matriz de dos casos, consulta por categoría y dos observaciones geográficas.

### 3. Contrasta la documentación · 30 min

- En la ficha abre **Datos cartográficos y referencia legal** y transcribe la referencia de creación. Consulta también el enlace **Consultar geoportal oficial**. Busca en fuentes institucionales el documento pertinente y registra emisor, fecha, enlace y alcance.

- Relaciona un principio de conservación constitucional y un instrumento internacional con el problema. Explica su pertinencia sin inventar prohibiciones concretas.

- Contrasta categoría y límites de la capa con documentación posterior. Si no puedes verificar vigencia, escribe "pendiente de verificación"; no uses una noticia como texto normativo ni la capa histórica como prueba de un permiso.

**Comprobación:** Matriz norma/documento–principio–relación territorial–verificación pendiente.

### 4. Compara estrategias y datos · 25 min

- Para cada área, contrasta dos opciones de diagnóstico: seguimiento de cambios del entorno y estudio de conectividad o de relación con usos vecinos. Explica qué problema atiende cada una.

- Enumera capas necesarias —cobertura fechada, límites administrativos, usos del suelo o redes— con escala, fecha y fuente requerida. Diferencia las disponibles de las que todavía necesitas.

- Responde las preguntas espaciales y revisa si los criterios iniciales son suficientes.

**Comprobación:** Dos estrategias por caso con requisitos de datos y limitaciones.

### 5. Toma una decisión condicionada · 30 min

- Aplica la matriz de decisión a las dos áreas y elige área y estrategia de diagnóstico. Fundamenta con dos evidencias espaciales y una documental.

- Define responsable propuesto, indicador de proceso, indicador de resultado y condición que obligaría a revisar la elección. No prometas resultados ecológicos no medidos.

- Presenta una alternativa descartada. Si faltan datos esenciales en ambas áreas, decide primero obtenerlos y explica cuáles.

**Comprobación:** Estudio de caso con decisión, seguimiento y condiciones pendientes.

### 6. Simula una revisión técnica · 15 min

- Otra pareja actúa como revisora: comprueba trazabilidad, coherencia espacial y alcance de los documentos.

- Presenta el mapa y la decisión en tres minutos, incorpora una mejora y guarda la evidencia.

**Comprobación:** Respuesta a una objeción y versión revisada.

## Actividad integrada · Antes y después: Podocarpus y Yacuri

**Tiempo:** 25 minutos, dentro de la etapa 4. **Objetivo:** interpretar los cambios territoriales mediante la distinción entre ampliación administrativa y mejora biológica.

1. Revisa Podocarpus y Yacuri en **Comparar áreas protegidas**. Si no están preparados, pulsa **Limpiar comparación**, selecciona cada área y pulsa **+ Comparar** en su ficha. Registra categoría, ecosistemas, superficies, flora y fauna con fecha y fuente.
2. Contrasta las 138.492,58 ha de Podocarpus en la capa IDE con las 153.600,856 ha publicadas por el MAE tras el acuerdo del 30/10/2026. Calcula la diferencia y el porcentaje respecto de la superficie anterior. Explica por qué el polígono del visor aún no representa los límites nuevos.
3. Contrasta la declaratoria de Yacuri de 2009, el reporte del 28/12/2024 y el corredor establecido en 2025. Identifica presiones y medidas de conservación. No deduzcas una tendencia poblacional a partir de inventarios de distinta fecha o metodología.
4. Formula una hipótesis sobre conectividad y fauna y describe un indicador y un muestreo repetible para comprobarla.

| Variable | Podocarpus | Yacuri |
|---|---|---|
| Ecosistemas y flora (año y fuente) | | |
| Fauna (año, fuente y alcance) | | |
| Superficie de la capa (ha) | | |
| Antecedente histórico fechado | | |
| Evidencia reciente fechada | | |
| Limitación y dato por verificar | | |

**Entrega:** captura de la comparación, matriz y explicación de 120–180 palabras con fuentes. Criterios: exactitud y unidades, trazabilidad, distinción entre cambios de límites y estado biológico, y justificación de la hipótesis.

**Fuentes:** [MAE, ampliación de Podocarpus, 11/11/2026](https://www.ambienteyenergia.gob.ec/el-gobierno-de-daniel-noboa-fortalece-la-conservacion-del-patrimonio-natural-con-la-ampliacion-del-parque-nacional-podocarpus/); [Diario Crónica, entrevista al administrador de Yacuri, 28/12/2024](https://cronica.com.ec/2024/12/28/15-anos-del-parque-nacional-yacuri-area-con-diversidad-unica-de-flora-y-fauna/); [Naturaleza y Cultura Internacional, 13/11/2026](https://www.natureandculture.org/es/directorio/parque-nacional-que-protege-al-majestuoso-podocarpus-se-amplio/).

## Preguntas de análisis espacial

1. ¿Qué cambia al filtrar por categoría y por qué el número visible no equivale al total vigente del SNAP?

2. ¿Qué relaciones entre límite, entorno y problema son observables? ¿Cuáles requieren superponer otras capas?

3. ¿Qué diferencia hay entre la escala de origen, el acercamiento del visor y la precisión útil para una decisión predial?

4. ¿Cómo afectaría una diferencia entre cartografía histórica y documentación posterior a tu selección y a tus conclusiones?

## Matrices de trabajo

Añade filas según el itinerario. Indica no verificado/no observable donde corresponda.
| Área/código | categoría/subsistema según capa | superficie | estado | patrón espacial | fuente/fecha |
| --- | --- | --- | --- | --- | --- |
| Completar | Completar | Completar | Completar | Completar | Completar |


| Documento/emisor/fecha | principio o disposición consultada | relación con el caso | vigencia verificada o pendiente |
| --- | --- | --- | --- |
| Completar | Completar | Completar | Completar |


| Área y estrategia | relación territorial | evidencia disponible | utilidad | incertidumbre | decisión |
| --- | --- | --- | --- | --- | --- |
| Completar | Completar | Completar | Completar | Completar | Completar |



## Cierre: decisión

Compara ambos casos con los tres criterios definidos al inicio; usa suficiente, parcial o insuficiente y aporta evidencia para cada juicio. Escoge un área y una estrategia de diagnóstico, o decide recopilar primero datos esenciales. No sumes puntuaciones como si fueran una evaluación oficial de prioridad ambiental.

## Producto de entrega

Mapa de dos casos, resultado del filtro, matriz documental, matriz de decisión y propuesta de 250–350 palabras con responsables e indicadores verificables.

## Pregunta de salida

¿Qué conclusión no puedes sostener todavía con los datos cartográficos y normativos disponibles?

## Rúbrica formativa

Cada criterio: 2 = cumple lo descrito; 1 = parcial o insuficientemente justificado; 0 = sin evidencia evaluable. Total sugerido 10; revisión docente, no calificación automática.

- **Trazabilidad y contenidos:** Identifica área/código, fuente, fecha y escala; conecta los contenidos del sílabo con el caso y declara los datos no verificados.

- **Uso del SIG:** Documenta las consultas, comparaciones o sectores requeridos; el mapa permite localizar y revisar las evidencias.

- **Análisis espacial:** Responde las cuatro preguntas con relaciones territoriales y distingue observación, inferencia y limitación.

- **Decisión sustentada:** Compara las alternativas solicitadas, usa criterios, cita evidencias y explica qué dato cambiaría la elección.

- **Participación y comunicación:** Entrega el producto completo, registra retroalimentación de pares y una mejora; comunica con claridad y créditos.

## Mediación docente

Comprueba que consulten el documento y no solo su título. Pide distinguir selección didáctica, diagnóstico de manejo y autorización legal. Acepta como decisión fundada solicitar información antes de actuar.

## QGIS complementario

35 minutos adicionales; no requerido para completar el recorrido WebGIS.

1. Aplica el filtro **Categoría en la fuente** y abre **Datos y descargas para QGIS**. Pulsa **Descargar áreas visibles** e importa el GeoJSON en QGIS; esta descarga corresponde a los filtros activos, no a la pareja de comparación. Verifica que el número de entidades coincida con **Áreas disponibles**. Conserva los metadatos de la descarga.

2. Aplica simbología categorizada por subsystem y etiquetas por name. Observa cómo cambia el mensaje al representar subsistema en lugar de categoría.

3. Selecciona las dos áreas del caso en la capa completa y prepara un mapa comparativo con título, leyenda, fuente, fecha y escalas. Incluye "capa histórica de consulta educativa" en el pie.

Entrada WGS84 EPSG:4326. No se calculan superficies ni distancias en estas prácticas. Conserva proyecto y capas juntos.

## Fuentes

- Ministerio del Ambiente (2020). Apoyo al Sistema Nacional de Áreas Protegidas. Documento de proyecto: estructura del SNAP. https://www.ambiente.gob.ec/wp-content/uploads/downloads/2020/07/11.SNAP_.pdf

- Asamblea Nacional del Ecuador (2008, texto reformado del portal institucional). Constitución de la República: arts. 71–74 y 405. https://www.asambleanacional.gob.ec/es/contenido/constitucion_de_la_republica_del_ecuador_reformada

- Convenio sobre la Diversidad Biológica (1992). Artículo 8: Conservación in situ. https://www.cbd.int/convention/articles?a=cbd-08

- Clark, M. A., Douglas, M. y Choi, J. (2018). Biology 2e. §47.4: Preserving Biodiversity. OpenStax. https://openstax.org/books/biology-2e/pages/47-4-preserving-biodiversity

- QGIS Project. Manual de formación 3.44: clasificación de datos vectoriales. https://docs.qgis.org/3.44/en/docs/training_manual/vector_classification/classification.html

- QGIS Project. Manual de usuario 3.44: diseño y exportación de mapas. https://docs.qgis.org/3.44/en/docs/user_manual/print_layout/overview_layout.html

## Cuaderno de respuesta

### Caso, hipótesis y procedencia

[Completar]

### Registro SIG y matrices

[Completar]

### Respuestas de análisis espacial

[Completar]

### Decisión y alternativas

[Completar]

### Socialización, mejora y salida

[Completar]

### Fuentes y archivos de evidencia

[Completar]

## Condiciones de uso

La capa SNAP de IDE Ambiente se descargó el 6/12/2026, pero su fecha exacta de edición no está confirmada. Sus geometrías están simplificadas para uso educativo. Las imágenes en línea y fuentes externas requieren internet. Los registros regionales no prueban presencia local. Completa la guía en esta página y adjunta las evidencias. Pulsa Guardar borrador para conservarlas junto con tus respuestas en este navegador y dispositivo.

## Ampliación pedagógica integrada · noviembre de 2026

### Conceptos para comprender

La categoría de manejo y el subsistema son atributos distintos. La primera se relaciona con objetivos y régimen de manejo; el segundo identifica una forma de organización de la gestión dentro del SNAP. El dato cartográfico tiene una edición y una escala. El acercamiento en pantalla no aumenta la precisión original. La interpretación de una norma requiere consultar su texto, alcance y vigencia; una ficha o noticia no demuestra que una actividad esté autorizada.

### Desempeños observables

- Diferenciar categoría, subsistema y escala.
- Relacionar un problema territorial con documentación pertinente.
- Comparar estrategias sin convertir el ejercicio en autorización legal.

### Tutorial operativo de BIOSIG

1. **Entrar al explorador.** Desde esta guía abre [Trabajar en el SIG](../../index.html?compare=HB01006,HB01041). El visor prepara Podocarpus y Yacuri en **Comparar áreas protegidas**. Para observar el contexto general, pulsa **Ver continente**. Comprobación: Las fichas corresponden al caso de esta guía y el listado permite seleccionar otras áreas.

2. **Preparar la consulta.** En **Categoría en la fuente** selecciona **Todas las categorías** y en **Subsistema**, **Todos los subsistemas**. Borra el texto de **Buscar área**. Comprobación: **Áreas disponibles** vuelve a mostrar la selección completa de la capa.

3. **Encontrar el área.** Escribe el nombre en Buscar área y selecciona el resultado en Áreas disponibles. También puedes pulsar su polígono. Comprobación: La ficha muestra el nombre elegido; compruébalo antes de copiar datos.

4. **Revisar los atributos.** En la ficha abre **Datos cartográficos y referencia legal** y anota categoría IDE, subsistema IDE, superficie de la capa IDE y estado del límite. Para consultar la escala de origen, revisa el atributo **scale** del GeoJSON descargado; si todavía no lo consultaste, anota "no verificada". Abre **Fuente, cobertura y límites de uso de esta cartografía** para registrar la procedencia. Comprobación: Obtienes un registro con fuente y limitaciones; no confundes escala de origen con zoom.

5. **Leer el entorno.** Pulsa **Acercar al área en el mapa**. En **Mapa de fondo** selecciona **Satélite · en línea**. Activa y desactiva **Mostrar delimitaciones** sin cambiar de sector. Comprobación: Distingues el borde de la capa y los rasgos de la imagen. Si la imagen no carga, anota no observable.

6. **Conservar evidencia.** Captura la vista con la barra de escala y los créditos visibles. Pon nombre de archivo, área, fecha de consulta y descripción en tu registro. Comprobación: Puedes localizar de nuevo la observación. No atribuyes fecha de captura al mosaico si no está informada.

7. **Comparar dos áreas.** Si necesitas cambiar la pareja preparada, abre **Comparar áreas protegidas** y pulsa **Limpiar comparación**. Selecciona la primera área y pulsa **+ Comparar** en su ficha; busca la segunda y repite. Consulta las fichas del apartado **Comparar áreas protegidas**. Comprobación: Dos nombres distintos y atributos contrastables.

8. **Registrar y respaldar.** Anota la observación, el área y la fuente en el **Cuaderno de respuesta** o en la matriz de esta guía, fuera del visor. Conserva una copia de tu documento, las capturas y los proyectos en tu carpeta de trabajo. Comprobación: Puedes relacionar cada registro con su evidencia; pulsa Guardar borrador para conservar aquí las respuestas y los archivos adjuntos.

### Comprobación individual antes y después

Inicial: una ficha cartográfica histórica indica una categoría. ¿Permite decidir si una actividad está autorizada? Explica qué consultarías.

Final: otra área aparece con una denominación en un mapa de fecha no informada. ¿Permite aprobar una intervención? Explica cómo verificarías su régimen.

Esperado: distinguir dato de capa y autorización; consultar documentación oficial vigente y su alcance territorial.

Respuesta inicial: __________________

Respuesta final: __________________

Revisión orientativa: 0, confunde el concepto; 1, reconoce el límite; 2, reconoce el límite y propone verificación pertinente. Registrar la ayuda recibida. No es una prueba estandarizada.

### Modelo de razonamiento

"La capa presenta una categoría, pero la documentación consultada podría corresponder a otra edición. No concluiré que la actividad está permitida. Registraré la discrepancia y solicitaré el documento vigente antes de formular una recomendación específica". La ausencia de datos puede justificar una decisión de verificación previa.

### Paquete de evidencias

- Mapa de dos casos y registro del filtro de categoría.
- Matriz documental con texto consultado, procedencia y vigencia verificada o pendiente.
- Estudio de caso de 250 a 350 palabras con estrategia de diagnóstico, indicadores y límites.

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
| Decisión | Contrasta alternativas, aplica criterios y declara condiciones de cambio. | Omite alternativa o condición. | Sin justificación. |
| Comunicación y revisión | Entrega el producto y documenta una mejora. | Entrega incompleta o corrección sin explicar. | Sin producto evaluable ni revisión. |

La puntuación orienta la retroalimentación; no es una escala validada ni asignación automática de nota.
