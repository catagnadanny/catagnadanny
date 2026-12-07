# BioSIG · Áreas protegidas y conservación de la biodiversidad del Ecuador

Versión del 7 de diciembre de 2026. Autor: Danny Israel Catagña Rios. Universidad Nacional de Chimborazo; Facultad de Ciencias de la Educación, Humanas y Tecnologías; carrera de Pedagogía de las Ciencias Experimentales Química y Biología.

## Estado de esta versión

La web está disponible en [catagnadanny.vercel.app](https://catagnadanny.vercel.app/). La revisión fotográfica del 7 de diciembre de 2026 actualiza imágenes de referencia y créditos de las 78 fichas del Atlas, conservando su información territorial y educativa.

## Contenido

- Inicio con el título completo de la tesis, autor, introducción, objetivo general, objetivos específicos y justificación.
- Apartado **Recursos de aprendizaje**, con el encabezado **Áreas protegidas y conservación de la biodiversidad del Ecuador**.
- Dos temas: **Ecuador, país megadiverso** y **Conservación de la biodiversidad en el Ecuador**. Se mantiene su correspondencia con las unidades 2 y 3 del sílabo; la numeración no se muestra en las tarjetas.
- Mapa con delimitaciones, fotografías, búsqueda, filtros, comparación y descarga de cartografía.
- Bibliografía y créditos académicos y fotográficos.
- Panel para subir recursos interactivos, guardar borradores, publicar, editar y retirar contenidos con el catálogo del proyecto.

## Ejecutar localmente

Requiere Node.js 22 o posterior y pnpm compatible con el archivo de bloqueo:

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm start
```

Abre `http://127.0.0.1:4173`. No abras `index.html` mediante doble clic: las consultas y el visor necesitan el servidor.

Configura las variables necesarias en un archivo local excluido de Git antes de iniciar el servidor. Los valores de administración y las credenciales se gestionan fuera de esta documentación pública.

## Subir un recurso

1. Abre [Administración](https://catagnadanny.vercel.app/admin) e inicia sesión con una cuenta autorizada para administrar los recursos.
2. Pulsa **Añadir recurso**, selecciona el tema y escribe el título y propósito de aprendizaje.
3. Selecciona un **HTML autónomo**, o una **carpeta completa del recurso** cuando incluya imágenes, CSS o JavaScript separados.
4. Si recibiste un ZIP, descomprímelo primero. La carga directa de ZIP no está implementada.
5. Elige la página inicial, normalmente `index.html`, y guarda como borrador. Revisa el contenido localmente; el visor público no abre borradores.
6. Publica cuando esté listo. Abre el recurso desde el catálogo y verifica actividades, enlaces e imágenes.

Límites: 200 archivos, 20 MB por archivo y 100 MB en total. Las carpetas conservan sus rutas relativas; los nombres deben ser compatibles con Storage. Si renombras un archivo, actualiza también sus referencias en HTML, CSS o JavaScript.

Reemplazar un recurso conserva su identificador, carga una versión nueva y limpia la anterior después de actualizar el catálogo. Retirar de publicación lo conserva como borrador. Eliminar solicita confirmación. Si falla la limpieza, el panel permite reintentarla.

## Verificación y límites

`pnpm run check` comprueba rutas, contenidos, imágenes, archivos, aislamiento del visor y permisos con PostgreSQL local (PGlite). También comprueba que no se cree una conexión remota sin configuración y que cada proyecto tenga su propia sesión de navegador. El esquema de instalación se prueba desde cero, sin depender de la tabla de administradores anterior.

La revisión fotográfica del 7 de diciembre de 2026 supera las 40 pruebas automatizadas del proyecto y la compilación de producción. Se comprueba la integridad de los recursos generados y la presentación de las fichas compactas, ampliadas y del comparador.

El mapa incluye **78 áreas continentales y marino-costeras**, seleccionadas de los 81 registros de la capa SNAP de [IDE Ambiente](http://ide.ambiente.gob.ec/mapainteractivo/). Excluye Galápagos y Hermandad e incluye las islas costeras del litoral. Fuente: `v_fa210_snap_dPolygon.shp`, aportada el 6 de diciembre de 2026; fecha de edición no confirmada. Geometrías reproyectadas de EPSG:32717 a EPSG:4326, simplificadas a 20 m y redondeadas a 5 decimales para consulta educativa. No utilizar para deslindes. La capa histórica de 58 áreas queda preservada en `map/assets/archive/protected-areas-58.geojson`. [Atlas oficial del SNAP](https://www.ambienteyenergia.gob.ec/atlas-del-sistema-nacional-de-areas-protegidas-del-ecuador/).

Los recursos se abren con aislamiento del navegador: permiten scripts, formularios y descargas, pero no acceso al origen del administrador. Contenidos que dependen de localStorage, IndexedDB, workers o ventanas emergentes pueden necesitar adaptación. El visor no implementa una API SCORM ni registra calificaciones. Las rutas absolutas de los materiales deben adaptarse al visor.

La plataforma apoya la propuesta de enseñanza; no acredita por sí sola su eficacia pedagógica. Cada recurso debe incorporar objetivos, actividades, evaluación y bibliografía coherentes con la tesis.

### Comparación ecológica y temporal

Las 78 áreas mantienen sus atributos SNAP. Las fichas de Podocarpus, Yacuri, Yasuní y Cajas incorporan referencias fechadas en `map/assets/area-ecology.js`; las restantes indican que falta evidencia específica. La ampliación de Podocarpus del 30/10/2026 se informa por separado, sin alterar el polígono. La guía 3A en Markdown contiene una actividad de contraste temporal, enlazada desde el visor y la colección de conservación. El cuaderno DOCX anterior no se ha modificado.

### Atlas SNAP 2026: 78 fichas documentales

Las fichas del visor incorporan descripciones basadas en el **Atlas del Sistema Nacional de Áreas Protegidas del Ecuador: información geográfica y estadística**, Ministerio de Ambiente y Energía (2026), proporcionado como PDF de 100 páginas. El archivo `map/assets/atlas-profiles.js` enlaza **78 perfiles** por código SNAP a las páginas 19–98 y cita la página correspondiente en cada ficha. Se excluyen **Parque Nacional Galápagos (p. 18)**, **Reserva Marina Galápagos (p. 63)** y **Reserva Marina Hermandad (p. 70)**.

Se añadieron únicamente datos descriptivos, sin reemplazar polígonos, categorías, superficies ni fichas científicas anteriores. **Diferencias de fecha:** la geometría del visor procede de IDE Ambiente; no debe asumirse que refleja todas las ampliaciones descritas en fuentes posteriores (por ejemplo, Podocarpus 2026). **Control editorial:** la introducción de El Cóndor en la p. 79 parece referirse por error al Chocó y a la laguna de Cube, por lo que no se reproduce ese párrafo.

Fuente: https://www.ambienteyenergia.gob.ec/atlas-del-sistema-nacional-de-areas-protegidas-del-ecuador/

### Cuatro guías y antecedentes documentados 2000–2025

El catálogo `/#guias` reúne las cuatro actividades **2A, 2B, 3A y 3B**. El menú principal contiene un desplegable «Guías didácticas» cuyos enlaces abren directamente la guía completa para leer e imprimir; las etiquetas muestran solo «Guía» y su código. Las tarjetas del catálogo también permiten preparar el caso en el SIG. Se conserva la descarga del texto editable dentro de cada guía y la exportación de polígonos a QGIS en el visor.

La sección **Antecedentes de flora y fauna · 2000–2025** muestra registros ordenados por sus años reales de observación o publicación. `map/assets/bio-history.js` contiene una lista por cada una de las 78 áreas, con fuente, fecha y ámbito; `map/assets/bio-history-review.json` documenta las búsquedas, su fecha de consulta y el estado de cada área. Una lista vacía presenta un único mensaje **«Información no disponible»**. No se construyen cortes quinquenales artificiales ni se interpola biodiversidad. Una publicación puede resumir registros acumulados; una fecha editorial no se presenta como un censo de ese año. Los reconocimientos de corredores y ampliaciones siguen en las investigaciones complementarias como eventos de gestión, **no como registros biológicos**.

Las cuatro guías Markdown se adaptaron al inventario continental de 78 áreas y al uso de estas herramientas. No se modificaron los documentos DOCX antiguos, las geometrías ni las referencias de origen de IDE Ambiente.

### Recurso interactivo permanente: Ecuador, país megadiverso

La colección `#unidad/1` dispone de un recurso didáctico HTML independiente de Supabase, en `recursos/ecuador-megadiverso/index.html`, accesible mediante «Iniciar recurso interactivo». Funciona sin iniciar sesión ni disponer de materiales adicionales en Administración y está diseñado para estudiantes de formación docente (35–45 minutos sugeridos).

**Cuatro estaciones:** (1) exploración de ambientes de Cotopaxi, Yasuní, Machalilla y Cajas con fotografías acreditadas, descripciones del Atlas SNAP 2026 y superficies de la capa IDE; (2) relaciones entre ecosistemas, flora, fauna, endemismo y regulación del agua, con ejercicio y retroalimentación; (3) interpretación crítica de imágenes, hipótesis y cambios ambientales; (4) autoevaluación formativa de cinco ítems con explicaciones y enlaces a las guías 2A/2B.

El recurso **no recopila datos personales ni registra calificaciones**. Los accesos `map/index.html?area=ID` y `map/index.html?compare=ID1,ID2` abren el mapa con los espacios correspondientes seleccionados, tras comprobar los identificadores contra las 78 áreas de la capa continental. Se conservan Galápagos y Hermandad fuera de la cobertura. Las descripciones y superficies no constituyen series temporales de biodiversidad; las inferencias deben justificarse con muestreos comparables.

### Corrección del recurso «Ecuador, país megadiverso» (Unidad 2)

**Causa de la página no encontrada:** la versión anterior contenía `recursos/ecuador-megadiverso/` en GitHub, pero `build.mjs` no copiaba `recursos` al directorio `dist` utilizado por Vercel. El proceso de compilación ahora incluye esa carpeta, con su HTML, JavaScript, estilos y ficha de trabajo.

En las tarjetas de `#unidades` e Inicio, el botón de la primera colección dice **«Empezar»** y abre directamente la ruta absoluta `/recursos/ecuador-megadiverso/index.html`. La segunda colección conserva su navegación original.

La lección ahora desarrolla explícitamente los cuatro apartados del sílabo de la Unidad 2: **2.1 Características ambientales** del Ecuador continental; **2.2 Fauna y áreas protegidas**; **2.3 Flora, endemismo y manejo de cuencas**; y **2.4 Extinción y amenazas**. Incluye ejemplos procedentes de las fichas del Atlas SNAP 2026, cuatro estaciones, diez preguntas de autoevaluación con explicaciones, propuesta de clase de 80–90 minutos, criterios de valoración y `ficha-de-trabajo.md` descargable. Conserva el enfoque continental y marino-costero, sin Galápagos.

**Validación de publicación:** después de desplegar, comprobar que `/recursos/ecuador-megadiverso/index.html`, `/recursos/ecuador-megadiverso/app.js`, `/recursos/ecuador-megadiverso/styles.css` y `/recursos/ecuador-megadiverso/ficha-de-trabajo.md` responden correctamente. El test automatizado comprueba la inclusión de la carpeta en el build y los contenidos del recurso.


### Comparación temporal MapBiomas 2000–2024 en el visor BioSIG

MapBiomas tiene un **apartado independiente**, `map/mapbiomas.html`, accesible desde el menú principal de BioSIG, desde la página de mapa y desde una tarjeta ubicada después del explorador SNAP. La página independiente muestra el **mapa y la leyenda de 21 clases en dos columnas** (a la derecha en escritorio; inmediatamente debajo en pantallas estrechas). Ofrece **Sin capa histórica**, **Año 2000**, **Año 2024** y **Comparar 2000 y 2024**, un deslizador de división, intensidad, selector de área y opciones para alternar años. Los límites originales de las 78 áreas SNAP se superponen en esta vista, sin modificar los datos ni los controles del mapa principal.

**Origen:** dos GeoTIFF de cobertura anual 2000 y 2024 de la Colección 4 de [MapBiomas Ecuador](https://ecuador.mapbiomas.org/iniciativas-y-productos/cobertura-y-uso-del-suelo/cobertura-30m/), aportados por el usuario. Se integraron vistas clasificadas PNG con transparencia, remuestreadas por vecino más cercano, de **900 × 864 píxeles** y resolución visual aproximada **850 m/píxel**, conservando su extensión geográfica `[[-5.153275458880048,-82.000195428055],[1.469823467876361,-75.1043679810399]]`. Es un mapa **generalizado para consulta visual**, no una capa para medir hectáreas ni degradación, deforestación o recuperación con precisión. Los GeoTIFF originales son aproximadamente de 30 m; se requiere procesarlos directamente para obtener superficies y matrices de cambios válidas.

**Archivos:** `map/mapbiomas.html` y `map/mapbiomas-page.js` (mapa independiente), `map/mapbiomas-history.js` (acceso y redirección de enlaces anteriores), `map/mapbiomas-history.css` (diseño y leyenda lateral), `map/assets/mapbiomas/coverage-2000.png`, `coverage-2024.png` y `metadata.json`. Las clases y colores corresponden al producto oficial; la leyenda del panel es una síntesis visual y no sustituye los códigos originales. Atribución: **MapBiomas Ecuador, CC BY 4.0**. Sin Galápagos, y con zonas marinas potencialmente sin clasificación. La cobertura temporal no representa censos de especies.

**Uso educativo:** las Guías **2B** y **3A** incorporan ejercicios de observación y comparación 2000–2024 y advierten las limitaciones. Para abrir directamente la comparación, usar `map/mapbiomas.html?mapbiomas=compare`. Los parámetros `?area=HB01002&mapbiomas=compare` enfocan el área solicitada. Los enlaces anteriores `map/index.html?mapbiomas=compare` se redirigen al nuevo apartado y conservan el parámetro `area` cuando es válido.


### Interfaz simplificada y comparador respaldado por el Atlas · diciembre de 2026

**Identidad y navegación:** `assets/favicon.svg` usa un símbolo de mapa y marcador de biodiversidad en lugar de la hoja aislada. Se retira el rótulo «Repositorio educativo» de la cabecera principal. La navegación pasa a un menú desplegable accesible (también en escritorio) con secciones y accesos individuales a las Guías 2A, 2B, 3A y 3B. La ruta `/#guias` muestra las cuatro actividades en tarjetas y permite abrir sus casos preseleccionados en el SIG o descargar los documentos originales. `/#guias/2A` (o 2B, 3A, 3B) abre la misma biblioteca enfocando la guía.

**Mapa principal más despejado:** `/#mapa` prioriza el iframe del visor SNAP, mientras que fuentes y descargas permanecen en un elemento `details`. Dentro de `map/index.html`, el mapa y las fichas territoriales siguen visibles; la comparación de dos áreas, sus antecedentes biológicos y la exportación a QGIS se muestran mediante menús `details`, cerrados inicialmente. Al agregar un área o abrir un enlace `?compare=...`, se despliega la comparación automáticamente. El iframe notifica su altura a la página principal mediante un mensaje de mismo origen para evitar espacios vacíos al plegar y desplegar secciones.

**Integridad del Atlas en el comparador:** `map/assets/atlas-profiles.js` ya contenía 78 descripciones con las páginas 19–98 de la edición del Atlas SNAP 2026 (fuente de las fichas originales, exceptuando páginas que no corresponden al ámbito). La versión anterior mostraba «Sin evidencia específica verificada» en columnas que solo consultaban `AREA_ECOLOGY`, una base de investigación externa más profunda para cuatro áreas. Ahora el comparador utiliza **el Atlas como fuente principal para las 78 áreas**: cada comparación conserva la descripción íntegra de la síntesis por área, página correspondiente, atributos de IDE Ambiente y advertencias de fuente. La investigación adicional de las cuatro áreas se ofrece en un panel complementario, sin convertir su ausencia en un «vacío del Atlas». Los antecedentes fechados de 2000–2025 se consultan por separado; los años sin registros siguen sin sustituirse por datos inventados.

Las descripciones de `atlas-profiles.js` son **síntesis del Atlas**, no una transcripción tabular íntegra de los 100 folios ni un inventario actualizado. Un nombre de especie, una cifra de abundancia o una tendencia temporal que no esté explícitamente respaldada por la ficha o por otra fuente no se atribuye a ella. El PDF proporcionado contiene además mapas y gráficos; puede consultarse junto con la indicación de página en cada ficha.


### Fichas ampliadas y comparador adaptable · Atlas SNAP 2026

A partir del PDF de 100 páginas se incorporan tres registros enlazados a las 78 páginas correspondientes a la capa continental y marino-costera (19–98, exceptuando 63 y 70):

- `map/assets/atlas-general.js`: superficie publicada, fecha de creación, categoría y subsistema de cada ficha, preservando las inconsistencias explícitas de la fuente.
- `map/assets/atlas-conservation.js`: **468 valores de conservación** transcritos de los recuadros de las 78 fichas (seis entradas por página, 122 de flora y 346 de fauna; son entradas destacadas, no un conteo de especies únicas ni inventarios completos). Nombres científicos conforme a los rótulos de la fuente cuando son legibles; los dudosos se omiten o se advierten.
- `map/assets/atlas-metrics.js`: **639 datos tabulares seleccionados** (220 coberturas de tierra, 220 ecosistemas, 158 zonas de importancia hídrica y 41 sistemas submareales). Se mantienen valores y unidades del documento, sin recalcularlos ni inferir porcentajes o tendencias. Se priorizan hasta tres categorías terrestres por bloque y datos hídricos/marinos pertinentes. La selección no reproduce todos los renglones ni apartados turísticos, sociales o de carbono del documento.

El comparador presenta una ficha por área, dos columnas en pantallas amplias y una sola en móviles; datos legales desplegables, fuentes por página y advertencias explícitas. La ficha del área seleccionada en el mapa permite desplegar los mismos contenidos. La superficie publicada en el Atlas se distingue de la superficie de la geometría IDE; los datos terrestres y marinos no se equiparan y la ausencia de una lista de plantas no indica que no exista flora. Se preservan los límites SNAP, guías y registros históricos ya verificados.

### Fichas visuales con fotografías · diciembre de 2026

Las 78 fichas muestran una portada fotográfica, superficie y fecha de creación destacadas, imágenes de flora y fauna con sus nombres comunes y científicos, y bloques visuales para ecosistemas, cobertura, importancia hídrica y sistemas submareales. Los valores de conservación permanecen visibles al abrir la ficha. El botón **Ampliar ficha** ofrece una vista de lectura completa; cuando el mapa está integrado en la página principal, el enlace abre el visor independiente para aprovechar toda la pantalla. El comparador también utiliza las fichas ilustradas.

**Imágenes y procedencia:** `map/assets/atlas-images.js` relaciona cada fotografía con su página, posición y rótulo en el PDF proporcionado. `source-assets/atlas-images.json.gz` conserva las imágenes en un paquete reproducible; `scripts/materialize-atlas-images.mjs` comprueba sus SHA-256 y genera `map/assets/atlas-images/` antes de las pruebas y de la compilación. La web sirve los WebP individualmente, sin descargar ni decodificar el paquete en el navegador. Los originales del Atlas conservan su resolución intrínseca. Las 12 fotografías de campo existentes conservan sus autores, fuentes y licencias y se priorizan como portadas; las demás áreas utilizan su fotografía del Atlas. Las imágenes de especies se presentan en tamaño compacto, adecuado a los originales, y se cargan bajo demanda.

**Correcciones fotográficas documentadas:** las imágenes de referencia se contrastan con su fuente y conservan autor y licencia. Su uso no atribuye una observación ni una toma fotográfica al área consultada:

| Recuadro original | Imagen de referencia utilizada |
| --- | --- |
| Zamarrito pechinegro, p. 19 | *Eriocnemis nigrivestis*, Alina Martin, Quito; [fotografía y fuente](https://commons.wikimedia.org/wiki/File:Eriocnemis_nigrivestis_-_Alina_Martin_-_611148176.jpeg), CC BY 4.0. |
| Mono chorongo, p. 53 | Imagen de *Lagothrix* de Colonso Chalupas, p. 82; se conserva el nombre común sin añadir una identificación taxonómica no confirmada en el rótulo original. |
| Mantaraya oceánica, pp. 66–68 | *Mobula birostris*, Victor E. Chocho, Ecuador continental; [fotografía](https://www.inaturalist.org/photos/594917798) y [observación identificada](https://www.inaturalist.org/observations/328321068), CC BY 4.0. Sustituye la imagen de Dan Bender, cuyo [registro original](https://www.inaturalist.org/observations/106887997) está identificado como *Mobula yarae*. |
| Achupalla, p. 87 | *Puya hamata* de Pimampiro, p. 47. |
| *Polylepis incana*, pp. 20, 48 y 72 | Eric Schmidt; [fotografía y fuente](https://www.inaturalist.org/photos/505027569), CC BY 4.0. |
| *Polylepis reticulata*, pp. 22 y 91 | Mark Wagner; [fotografía y fuente](https://www.inaturalist.org/photos/56114154), CC BY 4.0. |
| *Polylepis pauta*, p. 27 | Dick Culbert; [fotografía y fuente](https://commons.wikimedia.org/wiki/File:Polylepis_pauta_-_Flickr_-_Dick_Culbert.jpg), CC BY 2.0. |

Las fotografías externas se sirven en WebP, conservando autor, enlace a la fuente, licencia y nota de conversión junto a cada uso. Las cuatro incorporadas en la revisión del 7 de diciembre de 2026 mantienen el encuadre y las dimensiones de las copias descargadas; solo se cambia el formato y la compresión. Las referencias de otra página del Atlas también indican su procedencia. Los créditos colectivos del Atlas (p. 2) se muestran en el apartado Créditos; no se atribuye a un fotógrafo individual una imagen cuyo autor no está identificado. El responsable del proyecto confirmó la autorización de uso del Atlas en BioSIG; esta autorización no equivale a una licencia Creative Commons del conjunto.

El catálogo conserva **546 referencias: 78 portadas y 468 entradas de especies**. Dos imágenes quedan con `status: "withheld"` y no se muestran en las fichas ni en el comparador: la miniatura rotulada *Pleurothallis excelsa* en Machángara–Tomebamba (p. 48) no coincide visualmente con la [fotografía de referencia de EcoMinga](https://ecomingafoundation.wordpress.com/2016/04/29/second-trip-to-our-rio-machay-reserve-orchids-magnolias-insects-and-toxic-trees/); el nombre *Pyrrhura albifrons* de Arenillas (p. 76) no figura como especie aceptada en la [lista IOC 15.2](https://www.worldbirdnames.org/new/ioc-lists/master-list-2/). Sus rótulos se conservan como información de la fuente, con la revisión indicada, sin inventar una identificación ni usar una fotografía de otra especie. Las otras **544 referencias** permanecen disponibles. Las imágenes originales del Atlas se conservan en el archivo para trazabilidad; las nueve sustituciones y sus fuentes quedan documentadas en el catálogo.

**Lectura de los gráficos:** las barras comparan cada superficie con el valor mayor del bloque mostrado. Las cifras originales en hectáreas se conservan; las barras no representan porcentajes de toda el área ni hacen exhaustiva la selección de categorías.

**Enlace directo a una ficha:** `map/index.html?area=HB01002&view=ficha` abre Cotopaxi en la vista ampliada; el mismo patrón funciona con cualquiera de los identificadores válidos. La selección y comparación del mapa conservan sus rutas anteriores.

### Contenidos listos para estudiar y enseñar · 7 de diciembre de 2026

`/#unidades` ofrece dos temas con acceso directo a las lecciones, sus cuatro bloques de contenido y la autoevaluación. Las tarjetas mantienen la división curricular y muestran el contenido de estudio sin pasar por un catálogo de materiales pendientes de publicación.

| Tema | Lección | Contenidos |
| --- | --- | --- |
| Ecuador, país megadiverso | `recursos/ecuador-megadiverso/index.html` | Ambientes; fauna y áreas protegidas; flora, endemismo y agua; extinción y amenazas. |
| Conservación de la biodiversidad en el Ecuador | `recursos/conservacion-biodiversidad/index.html` | Normas y derechos de la naturaleza; SNAP; conservación in situ y ex situ; manejo y comunidades. |

Ambas lecciones incluyen explicaciones, ejemplos del Ecuador continental y su litoral, actividades con retroalimentación, diez preguntas de autoevaluación, orientaciones docentes y una ficha de trabajo imprimible. Conservan la correspondencia con las unidades 2 y 3 del sílabo. Los enlaces de capítulos (`#tema-21` a `#tema-24` y `#tema-31` a `#tema-34`) abren el contenido pertinente; `#autoevaluacion` abre el reto final. La navegación entre estaciones conserva las respuestas de la sesión y permite usar atrás y adelante del navegador.

El contenido principal se sirve como archivos estáticos y no depende del catálogo remoto ni de una cuenta. Los materiales que publique el docente siguen disponibles de manera opcional en `/#materiales/1` y `/#materiales/2`. Los enlaces anteriores `/#unidad/1` y `/#unidad/2` llevan directamente a la lección correspondiente. Las autoevaluaciones son formativas y calculan la retroalimentación en el navegador.

Las pruebas comprueban navegación directa y por historial, conservación de respuestas, formularios incompletos, corrección y reinicio de autoevaluaciones, vínculos a capítulos, recursos locales y separación entre lecciones y materiales complementarios. El servidor y el panel administrativo conservan su funcionamiento.

### Guías del SIG: lectura e impresión

Las guías 2A, 2B, 3A y 3B se abren completas en `map/guias/guia-ID.html`. Las lecciones, el catálogo de guías, los materiales complementarios y los enlaces de MapBiomas utilizan estas mismas páginas. Cada página incluye los pasos, matrices, rúbrica, fuentes y ampliaciones de su guía, un enlace al caso preparado en el SIG y un botón para imprimir ese documento. La ficha de trabajo de una lección es un recurso diferente y se identifica dentro de sus orientaciones docentes.

La fuente del contenido sigue siendo `map/assets/guides/guia-ID.md`. `node scripts/render-study-guides.mjs` regenera las cuatro páginas; `npm run build` ejecuta la misma generación antes de copiar el sitio a `dist`. Para corregir una guía, edita su Markdown y regenera el HTML. La versión editable también se descarga desde la página de la guía.

El caso 2B abre `map/index.html?compare=HB01001`, que prepara Cajas y su historial en el panel de comparación. Los demás casos conservan sus parejas de áreas. Las instrucciones diferencian la comparación de áreas del filtro que determina la descarga de polígonos, y el registro de respuestas se realiza en el cuaderno de trabajo del estudiante.

### Vientos, antecedentes por área y submenú de guías · 7 de diciembre de 2026

El selector **Mapa de fondo** ofrece cuatro opciones: cartografía local, satélite, OpenStreetMap y **Vientos · en línea**. La última conserva la cartografía y los polígonos locales y añade flechas y velocidades de viento modelado a 10 m. `map/wind-map.js` consulta Open-Meteo solo al activar esta vista, moverla o actualizarla; muestra la hora del modelo en `America/Guayaquil`, distingue la dirección de procedencia de la dirección de desplazamiento y mantiene la tarjeta de datos fuera del mapa. Los errores dejan las delimitaciones disponibles y no generan datos de sustitución.

Se consultan como máximo 21 puntos por vista; el proveedor devuelve las coordenadas de las celdas reales, que se deduplican. El zoom local consulta una celda cercana y no aumenta la resolución del modelo. Hay caché de diez minutos para ocho vistas, separación mínima de quince segundos entre solicitudes y cancelación al cambiar de fondo; no hay consultas periódicas ni geolocalización. Los datos se atribuyen a [Open-Meteo](https://open-meteo.com/) y su licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). El acceso gratuito se utiliza para el contenido educativo no comercial según los [términos del proveedor](https://open-meteo.com/en/terms).

La ficha del área ya no incluye el recuadro «Observa y explica». Los antecedentes de flora y fauna se presentan con las fechas documentadas y, cuando no se localizó evidencia suficiente, con un solo mensaje «Información no disponible». El menú «Guías didácticas» se despliega mediante un elemento `details`, con enlaces directos a **Guía 2A**, **Guía 2B**, **Guía 3A** y **Guía 3B**. Escape cierra primero ese submenú y devuelve el foco a su encabezado; un segundo Escape cierra el menú principal.
