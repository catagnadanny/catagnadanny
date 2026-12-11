# Guía 2B · Flora, agua y señales de presión territorial

Unidad 2 · 120 min · dos sesiones sugeridas

## Objetivo

Analizar la biodiversidad representativa de un área protegida mediante las fichas visuales de flora y fauna, sus ecosistemas, servicios ecosistémicos y evidencias cartográficas de BioSIG.

## Pregunta de investigación

¿Qué relación existe entre la flora y fauna representativas, los ecosistemas y la conservación del área protegida elegida?

## Tu entrega

Un mapa con tres sectores, los registros de observación y biodiversidad, y un plan de verificación de 200–300 palabras. MapBiomas y QGIS son opcionales.

## 1. Elige un área y plantea una hipótesis

Abre [Trabajar en el SIG](../../index.html). Elige cualquier área protegida del catálogo. Busca su nombre y abre su ficha. ¿Qué relación entre vegetación, agua y una posible presión te interesa investigar?

### Hipótesis inicial

[Completar]

## 2. Observa el interior, el borde y el exterior

Rotula A, B y C en una captura. Elige un sector interior, uno de borde y uno exterior. Describe cómo volver a encontrarlos a la misma escala. En cada registro indica la fuente y la fecha de consulta. Anota la escala cuando uses el mapa. Si falta información, indica qué falta.

| Sector A/B/C | ubicación reproducible | interior/borde/exterior | escala y fuente de imagen |
| --- | --- | --- | --- |
| Completar | Completar | Completar | Completar |

Para cada sector distingue lo que ves, una posible explicación y el dato que permitiría comprobarla. Puedes escribir «no observable».

| Sector | observación | hipótesis | evidencia publicada | dato que falta | forma de verificar |
| --- | --- | --- | --- | --- | --- |
| Completar | Completar | Completar | Completar | Completar | Completar |

## 3. Consulta las fichas de biodiversidad

Busca dos plantas y dos animales en **Ampliar ficha**. Si falta una planta, conserva tu área y registra en esa fila una evidencia documentada de hábitat, cobertura o función vegetal. Describe la evidencia en lugar del nombre científico e indica qué falta y dónde lo consultarías. Ambas opciones se evalúan igual. Para fauna, registra lo disponible.

| Flora o fauna | especie (nombre común y científico) o evidencia de hábitat | ecosistema / hábitat / función ecológica | conservación / servicio ecosistémico | fuente y crédito de imagen |
| --- | --- | --- | --- | --- |
| Planta o hábitat 1 | | | | |
| Planta o hábitat 2 | | | | |
| Fauna 1 | | | | |
| Fauna 2 | | | | |

## Preguntas de análisis espacial

1. ¿Qué diferencias aparecen entre el interior, el borde y el exterior a una escala comparable? ¿Qué diferencias podrían deberse a la imagen?

2. ¿Qué rasgos permiten localizar tus sectores sin usar coordenadas inventadas?

3. ¿Por qué la proximidad entre vegetación y agua no basta para establecer una relación causal o una conexión hidrológica?

4. ¿Qué datos espaciales y temporales necesitarías para distinguir una presión actual de un cambio estacional o histórico?

## Cierra tu investigación

En 200–300 palabras, elige qué sector verificar primero. Explica el mecanismo que propones entre vegetación, suelo y agua, por qué pospones otro sector, cómo recogerías evidencia y qué resultado cambiaría tu prioridad.

### Decisión y alternativas

[Completar]

Pide una observación sobre tu trabajo e indica qué mejoraste. Si trabajas individualmente, puedes solicitar la revisión a un compañero o al docente.

### Revisión y mejora

[Completar]

## Pregunta de salida

¿Qué dato necesitas antes de transformar tu prioridad de investigación en una acción de conservación?

### Fuentes y archivos de evidencia

[Completar]

Adjunta aquí el mapa y las demás evidencias. Usa el campo de fuentes para referencias adicionales. Las que ya figuran en las matrices se citan una sola vez.

## Opcional · MapBiomas 2000–2025

Abre el [comparador MapBiomas](../../mapbiomas.html?mode=compare&from=2000&to=2025). Selecciona tu territorio y compara el mismo sector y la misma cobertura en ambos años. Las cifras de superficie se consultan en la tabla del visor. Si faltan datos, registra la limitación.

Consulta dos coberturas en 2000, 2005, 2010, 2015, 2020 y 2025. Indica cuáles elegiste. Calcula la diferencia entre extremos cuando sean comparables y relaciona el cambio con una hipótesis de hábitat que puedas verificar.

| Año | Cobertura 1 (ha) | Cobertura 2 (ha) | Cobertura parcial o sin datos | Fuente |
| --- | --- | --- | --- | --- |
| 2000 | | | | |
| 2005 | | | | |
| 2010 | | | | |
| 2015 | | | | |
| 2020 | | | | |
| 2025 | | | | |

### Interpretación de las coberturas

[Completar]

## Opcional · QGIS

35 minutos adicionales. En **Fuente, cobertura y límites de uso de esta cartografía**, descarga la capa con metadatos. Abre el GeoJSON en QGIS y consulta la tabla de atributos. Para exportar tu selección, elige **Guardar objetos seleccionados como** y usa GeoPackage. Guarda proyecto y capas en la misma carpeta.

1. Carga el GeoJSON continental y selecciona por id el área elegida. Exporta solo esa entidad como GeoPackage.

2. Crea una capa de puntos GeoPackage con campos sector y descripcion. Activa edición y coloca A, B y C sobre el mapa como referencias de observación; guarda los cambios. No los presentes como registros de especies.

3. Etiqueta por sector. Diseña el mapa con el límite y los tres puntos; si usas un fondo externo, conserva sus créditos. Guarda proyecto y capas juntos y exporta el mapa con fuente y escala.

Entrada WGS84 EPSG:4326. No se calculan superficies ni distancias en estas prácticas. Conserva proyecto y capas juntos.

## Rúbrica formativa

Cada criterio: 2 = cumple lo descrito; 1 = parcial o insuficientemente justificado; 0 = sin evidencia evaluable. Total sugerido 10; revisión docente, no calificación automática.

- **Trazabilidad y contenidos:** Identifica área/código, fuente, fecha y escala; conecta los contenidos del sílabo con el caso y declara los datos no verificados.

- **Uso del SIG:** Documenta las consultas, comparaciones o sectores requeridos; el mapa permite localizar y revisar las evidencias.

- **Análisis espacial:** Responde las cuatro preguntas con relaciones territoriales y distingue observación, inferencia y limitación.

- **Decisión sustentada:** Compara las alternativas solicitadas, usa criterios, cita evidencias y explica qué dato cambiaría la elección.

- **Participación y comunicación:** Entrega el producto completo, registra retroalimentación de pares y una mejora; comunica con claridad y créditos.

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

## Fuentes

- Pontificia Universidad Católica del Ecuador (s. f.). BIOWEB Ecuador. Base de consulta de flora y fauna. https://bioweb.bio/

- Ministerio del Ambiente, Agua y Transición Ecológica (2023). Plan de acción nacional para la conservación, restauración y uso sostenible de los páramos. https://www.ambiente.gob.ec/wp-content/uploads/downloads/2023/11/PLAN-DE-ACCION-NACIONAL-PARA-LA-CONSERVACION-RESTAURACION-Y-USO-SOSTENIBLE-DE-LOS-PARAMOS.pdf

- Clark, M. A., Douglas, M. y Choi, J. (2018). Biology 2e. §47.3: Threats to Biodiversity. https://openstax.org/books/biology-2e/pages/47-3-threats-to-biodiversity

- IPBES (2019). Global assessment report on biodiversity and ecosystem services. https://ipbes.net/global-assessment

- QGIS Project. Manual de usuario 3.44: diseño y exportación de mapas. https://docs.qgis.org/3.44/en/docs/user_manual/print_layout/overview_layout.html

- [Atlas SNAP 2026](https://www.ambienteyenergia.gob.ec/atlas-del-sistema-nacional-de-areas-protegidas-del-ecuador/)
- [MapBiomas Ecuador, cobertura anual a 30 m](https://ecuador.mapbiomas.org/iniciativas-y-productos/cobertura-y-uso-del-suelo/cobertura-30m/)

## Contenidos del sílabo

- 2.3.1 Flora del Ecuador y ecosistemas

- 2.3.2 Especies endémicas

- 2.3.3 Manejo de cuencas hídricas en el Ecuador

- 2.4.1 Extinción de especies

- 2.4.2 y 2.4.3 Amenazas para la pérdida de biodiversidad

## Condiciones de uso

La capa SNAP de IDE Ambiente se descargó el 6/12/2026, pero su fecha exacta de edición no está confirmada. Sus geometrías están simplificadas para uso educativo. Las imágenes en línea y fuentes externas requieren internet. Los registros regionales no prueban presencia local. Completa la guía en esta página y adjunta las evidencias. Pulsa Guardar borrador para conservarlas junto con tus respuestas en este navegador y dispositivo.
