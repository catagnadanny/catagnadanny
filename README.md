# BioSIG · Áreas protegidas y conservación de la biodiversidad del Ecuador

Versión del 4 de diciembre de 2026. Autor: Danny Israel Catagña Rios. Universidad Nacional de Chimborazo; Facultad de Ciencias de la Educación, Humanas y Tecnologías; carrera de Pedagogía de las Ciencias Experimentales Química y Biología.

## Estado de esta versión

**La web publicada en [catagnadanny.vercel.app](https://catagnadanny.vercel.app/) está conectada al proyecto nuevo `xqfzzbqwhfgwycvsthxe`.** Se actualizaron las dos variables de entorno en Vercel y se volvió a desplegar. El endpoint público `/api/config` devuelve la URL y la clave pública correctas del proyecto nuevo.

La instalación de la base está completada: existen `biosig_resources`, `biosig_storage_cleanup` y `administrators`, con RLS activo en las tres tablas, y el almacenamiento privado `biosig-ovas`. El usuario **`catagna.danny23@gmail.com`** está creado, tiene el correo confirmado y está autorizado como administrador. El catálogo ya muestra **«Un pequeño país. Un mundo de vida.»**; se verificó su apertura, el apartado Guía SIG y las cuatro imágenes iniciales. La comprobación de permisos sin iniciar sesión devuelve `false`, como corresponde a un visitante.

**Producción y esta entrega no contienen todavía la misma versión del código.** La web publicada y el repositorio de GitHub conservan el código anterior: se cambió su conexión mediante variables y un nuevo despliegue. Esta copia local incluye las mejoras del panel administrativo —comprobar el catálogo antes de anunciar una conexión correcta— y elimina la conexión alternativa al proyecto antiguo. Para publicar también estas mejoras, actualiza GitHub con esta entrega y vuelve a desplegar, conservando las variables del nuevo proyecto.

El inicio, el mapa, la bibliografía y los créditos conservan su contenido. No se han borrado datos ni archivos del proyecto anterior. **Se verificó la lectura y visualización del recurso publicado. No se inició sesión con la contraseña del usuario ni se realizó su carga durante esta comprobación.**

## Contenido

- Inicio con el título completo de la tesis, autor, introducción, objetivo general, objetivos específicos y justificación.
- Apartado **Recursos de aprendizaje**, con el encabezado **Áreas protegidas y conservación de la biodiversidad del Ecuador**.
- Dos temas: **Ecuador, país megadiverso** y **Conservación de la biodiversidad en el Ecuador**. Se mantiene su correspondencia con las unidades 2 y 3 del sílabo; la numeración no se muestra en las tarjetas.
- Mapa con delimitaciones, fotografías, búsqueda, filtros, comparación y descarga de cartografía.
- Bibliografía y créditos académicos y fotográficos.
- Panel para subir recursos interactivos, guardar borradores, publicar, editar y retirar contenidos con el nuevo Supabase.

## Configuración activa

El despliegue de producción está en estado **READY**: `3WU5VmY464ZpEXPv8cmY8734LozP`, commit `3b3c6aa7e118688d73396998f77c664e01a7081b`. La dirección estable es [catagnadanny.vercel.app](https://catagnadanny.vercel.app/).

Las variables de **Production** en Vercel ya apuntan al proyecto nuevo:

| Variable | Valor |
| --- | --- |
| `SUPABASE_URL` | `https://xqfzzbqwhfgwycvsthxe.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | El valor completo de `.env.example` que comienza por `sb_publishable_` |

Conserva ambas al actualizar el código o volver a desplegar. No uses claves privadas. La copia local lee las dos variables y, si faltan, no conecta a ningún proyecto; además separa las sesiones del navegador por proyecto. El código anterior que todavía está en GitHub conserva una alternativa al proyecto antiguo si faltan variables: esta entrega elimina ese comportamiento.

La base utiliza `public.biosig_resources`, `public.biosig_storage_cleanup`, `public.administrators` y el bucket privado `biosig-ovas`. Los nombres internos conservan compatibilidad con el código; las etiquetas visibles utilizan «temas» y «recursos». Los visitantes solo consultan contenido publicado; únicamente los administradores pueden modificarlo. Los usuarios, contraseñas y archivos del proyecto anterior no se copiaron.

## Reinstalar en otro proyecto vacío

**Esta sección es únicamente para una instalación futura en otro proyecto nuevo y vacío. No vuelvas a ejecutar `supabase/setup.sql` en el proyecto activo `xqfzzbqwhfgwycvsthxe`: ya está instalado.**

1. Abre SQL Editor del otro proyecto y comprueba que no contiene una instalación de BioSIG.
2. Copia el contenido completo de `supabase/setup.sql` en una consulta nueva y pulsa **Run** una sola vez. El archivo crea el catálogo, los permisos, la tabla de administradores y el almacenamiento privado. El resultado esperado es **Success** sin errores.
3. En **Authentication → Users → Add user → Create new user**, crea el usuario administrador con su contraseña y confirma el correo. Tener una cuenta en el panel de Supabase no crea automáticamente un usuario dentro de cada proyecto. Gestiona la contraseña directamente en Supabase.
4. Ejecuta `supabase/activate-admin.sql` en ese mismo proyecto. Está preparado para `catagna.danny23@gmail.com`; si corresponde a otra persona, cambia el correo tanto en la activación como en la consulta de comprobación. El usuario debe existir antes de ejecutar el archivo.
5. Configura la URL y clave pública de ese otro proyecto en `.env.local` para uso local, o en las variables del alojamiento para publicarlo. Actualiza ambos valores juntos.
6. Reinicia el servidor o vuelve a desplegar. Comprueba el catálogo, el acceso administrativo y una carga/publicación real.

Referencia: [claves públicas de Supabase](https://supabase.com/docs/guides/getting-started/api-keys), [permisos de Storage](https://supabase.com/docs/guides/storage/security/access-control).

## Actualizar GitHub y la web publicada en Vercel

**Esta versión requiere servidor: GitHub Pages por sí solo no ejecuta el visor de recursos.**

1. Descomprime el ZIP y sube el contenido de `BioSIG-repositorio` a tu repositorio de GitHub, incluyendo `api`, `src`, `supabase`, `assets`, `map`, `vendor`, HTML, `package.json`, `pnpm-lock.yaml` y `vercel.json`. No subas `node_modules`, `dist` ni `.env.local`.
2. Para la web actual, usa su proyecto existente en Vercel. Solo si publicas una copia independiente, importa el repositorio y selecciona **Other** como framework. Usa Node.js 22 o posterior compatible.
3. Conserva `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY` del nuevo proyecto, ya configuradas en **Production**. Para una copia independiente o un entorno Preview, configura también ambas variables en ese destino. Subir `.env.example` a GitHub no configura las variables de Vercel.
4. La configuración incluida ejecuta `npm run build`, sirve `dist` y configura las funciones de `api`.
5. Vuelve a desplegar y verifica Inicio, Recursos de aprendizaje, Mapa SIG, Bibliografía, Créditos y Administración. Comprueba que `/api/config` sigue indicando `xqfzzbqwhfgwycvsthxe`.

Actualizar el código no requiere reinstalar la base ni volver a crear el administrador. Mantén las dos variables para conservar la conexión activa.

## Ejecutar localmente

Requiere Node.js 22 o posterior y pnpm compatible con el archivo de bloqueo:

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm start
```

Abre `http://127.0.0.1:4173`. No abras `index.html` mediante doble clic: las consultas y el visor necesitan el servidor.

Antes de ejecutar la copia descargada, copia `.env.example` como `.env.local`: los dos valores ya están completos. Después inicia o reinicia `pnpm start`. `.env.local` está excluido de Git y del paquete de entrega. La copia de trabajo en este equipo ya incluye ese archivo. No es necesario cambiar el código ni añadir claves privadas.

## Subir un recurso

1. Abre [Administración](https://catagnadanny.vercel.app/admin) e inicia sesión con `catagna.danny23@gmail.com` y la contraseña que elegiste al crear el usuario.
2. Pulsa **Añadir recurso**, selecciona el tema y escribe el título y propósito de aprendizaje.
3. Selecciona un **HTML autónomo**, o una **carpeta completa del recurso** cuando incluya imágenes, CSS o JavaScript separados.
4. Si recibiste un ZIP, descomprímelo primero. La carga directa de ZIP no está implementada.
5. Elige la página inicial, normalmente `index.html`, y guarda como borrador. Revisa el contenido localmente; el visor público no abre borradores.
6. Publica cuando esté listo. Abre el recurso desde el catálogo y verifica actividades, enlaces e imágenes.

Límites: 200 archivos, 20 MB por archivo y 100 MB en total. Las carpetas conservan sus rutas relativas; los nombres deben ser compatibles con Storage. Si renombras un archivo, actualiza también sus referencias en HTML, CSS o JavaScript.

Reemplazar un recurso conserva su identificador, carga una versión nueva y limpia la anterior después de actualizar el catálogo. Retirar de publicación lo conserva como borrador. Eliminar solicita confirmación. Si falla la limpieza, el panel permite reintentarla.

## Verificación y límites

`pnpm run check` comprueba rutas, contenidos, imágenes, archivos, aislamiento del visor y permisos con PostgreSQL local (PGlite). También comprueba que no se cree una conexión remota sin configuración y que cada proyecto tenga su propia sesión de navegador. El esquema de instalación se prueba desde cero, sin depender de la tabla de administradores anterior.

Se verificó la conexión de producción: `/api/config` respondió HTTP 200 con los datos del proyecto nuevo. La consulta inicial del catálogo devolvió `[]`; una comprobación posterior ya encontró el recurso **«Un pequeño país. Un mundo de vida.»**, con identificador `04904c95-aac9-4ace-b94e-2a5396ea1adc`. Se verificó [su apertura pública](https://catagnadanny.vercel.app/ova/04904c95-aac9-4ace-b94e-2a5396ea1adc/index.html), el funcionamiento del apartado Guía SIG y la carga completa de las cuatro imágenes iniciales. La función `is_admin()` devolvió `false` para un visitante.

La consulta de la base confirmó RLS activo en las tres tablas, el bucket `biosig-ovas` privado y el administrador con correo confirmado. **Esta comprobación fue de lectura y visualización: no se inició sesión con la contraseña del usuario ni se cargó, publicó o retiró el recurso durante la revisión.** No se han cargado recursos ficticios. La verificación completa de las operaciones del panel administrativo queda pendiente.

El mapa incluye **78 áreas continentales y marino-costeras**, seleccionadas de los 81 registros de la capa SNAP de [IDE Ambiente](http://ide.ambiente.gob.ec/mapainteractivo/). Excluye Galápagos y Hermandad e incluye las islas costeras del litoral. Fuente: `v_fa210_snap_dPolygon.shp`, aportada el 6 de diciembre de 2026; fecha de edición no confirmada. Geometrías reproyectadas de EPSG:32717 a EPSG:4326, simplificadas a 20 m y redondeadas a 5 decimales para consulta educativa. No utilizar para deslindes. La capa histórica de 58 áreas queda preservada en `map/assets/archive/protected-areas-58.geojson`. [Atlas oficial del SNAP](https://www.ambienteyenergia.gob.ec/atlas-del-sistema-nacional-de-areas-protegidas-del-ecuador/).

Los recursos se abren con aislamiento del navegador: permiten scripts, formularios y descargas, pero no acceso al origen del administrador. Contenidos que dependen de localStorage, IndexedDB, workers o ventanas emergentes pueden necesitar adaptación. El visor no implementa una API SCORM ni registra calificaciones. Las rutas absolutas de los materiales deben adaptarse al visor.

La plataforma apoya la propuesta de enseñanza; no acredita por sí sola su eficacia pedagógica. Cada recurso debe incorporar objetivos, actividades, evaluación y bibliografía coherentes con la tesis.

### Comparación ecológica y temporal

Las 78 áreas mantienen sus atributos SNAP. Las fichas de Podocarpus, Yacuri, Yasuní y Cajas incorporan referencias fechadas en `map/assets/area-ecology.js`; las restantes indican que falta evidencia específica. La ampliación de Podocarpus del 30/10/2026 se informa por separado, sin alterar el polígono. La guía 3A en Markdown contiene una actividad de contraste temporal, enlazada desde el visor y la colección de conservación. El cuaderno DOCX anterior no se ha modificado.

### Atlas SNAP 2026: 78 fichas documentales

Las fichas del visor incorporan descripciones basadas en el **Atlas del Sistema Nacional de Áreas Protegidas del Ecuador: información geográfica y estadística**, Ministerio de Ambiente y Energía (2026), proporcionado como PDF de 100 páginas. El archivo `map/assets/atlas-profiles.js` enlaza **78 perfiles** por código SNAP a las páginas 19–98 y cita la página correspondiente en cada ficha. Se excluyen **Parque Nacional Galápagos (p. 18)**, **Reserva Marina Galápagos (p. 63)** y **Reserva Marina Hermandad (p. 70)**.

Se añadieron únicamente datos descriptivos, sin reemplazar polígonos, categorías, superficies ni fichas científicas anteriores. **Diferencias de fecha:** la geometría del visor procede de IDE Ambiente; no debe asumirse que refleja todas las ampliaciones descritas en fuentes posteriores (por ejemplo, Podocarpus 2026). **Control editorial:** la introducción de El Cóndor en la p. 79 parece referirse por error al Chocó y a la laguna de Cube, por lo que no se reproduce ese párrafo.

Fuente: https://www.ambienteyenergia.gob.ec/atlas-del-sistema-nacional-de-areas-protegidas-del-ecuador/

### Cuatro guías y antecedentes quinquenales 2000–2025

El comparador cuenta ahora con un centro de cuatro guías: **2A y 2B de la Unidad 2; 3A y 3B de la Unidad 3**. Cada tarjeta prepara el caso directamente en el SIG y permite descargar el documento completo en Markdown. Las páginas de recursos de ambas unidades también enlazan las guías. Se ha eliminado el formulario «Mi observación geográfica» por redundante; se conserva la exportación de polígonos a QGIS.

La sección **Antecedentes de flora y fauna · 2000–2025** ofrece cortes 2000, 2005, 2010, 2015, 2020 y 2025, siempre con alcance y fecha de fuente. `map/assets/bio-history.js` contiene únicamente eventos o información biológica documentada (p. ej., WCS 2005–2025 en un sector de Yasuní), sin inventar series para las otras áreas. Los años sin evidencia muestran una advertencia explícita. El estudio de Yasuní permite analizar tendencias locales de fauna, pero no informa todos los valores individuales por quinquenio ni equivale a una serie de flora de todo el parque. Los reconocimientos de corredores y ampliaciones son eventos de gestión, **no datos de abundancia biológica**.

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

**Integridad del Atlas en el comparador:** `map/assets/atlas-profiles.js` ya contenía 78 descripciones con las páginas 19–98 de la edición del Atlas SNAP 2026 (fuente de las fichas originales, exceptuando páginas que no corresponden al ámbito). La versión anterior mostraba «Sin evidencia específica verificada» en columnas que solo consultaban `AREA_ECOLOGY`, una base de investigación externa más profunda para cuatro áreas. Ahora el comparador utiliza **el Atlas como fuente principal para las 78 áreas**: cada comparación conserva la descripción íntegra de la síntesis por área, página correspondiente, atributos de IDE Ambiente y advertencias de fuente. La investigación adicional de las cuatro áreas se ofrece en un panel complementario, sin convertir su ausencia en un «vacío del Atlas». La línea quinquenal 2000–2025 también se consulta por separado; la falta de registros fechados de años intermedios sigue sin sustituirse por datos inventados.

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

**Correcciones fotográficas documentadas:** se sustituyen seis imágenes incongruentes del PDF sin cambiar los rótulos ni atribuir las fotografías de referencia al área consultada:

| Recuadro original | Imagen de referencia utilizada |
| --- | --- |
| Zamarrito pechinegro, p. 19 | *Eriocnemis nigrivestis*, Alina Martin, Quito; [fotografía y fuente](https://commons.wikimedia.org/wiki/File:Eriocnemis_nigrivestis_-_Alina_Martin_-_611148176.jpeg), CC BY 4.0. |
| Mono chorongo, p. 53 | Imagen de *Lagothrix* de Colonso Chalupas, p. 82; se conserva el nombre común sin añadir una identificación taxonómica no confirmada en el rótulo original. |
| Mantaraya oceánica, pp. 66–68 | *Mobula birostris*, Dan Bender, Bonaire; [fotografía y fuente](https://commons.wikimedia.org/wiki/File:Mobula_birostris_179661601.jpg), CC BY 4.0. |
| Achupalla, p. 87 | *Puya hamata* de Pimampiro, p. 47. |

Las dos fotografías externas se redimensionan y comprimen a WebP, conservando autor, enlace a la fuente y [licencia CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) junto a cada uso. Las referencias de otra página del Atlas también indican su procedencia. El conjunto final contiene 542 archivos WebP que cubren las 78 portadas y 468 entradas ilustradas; las referencias compartidas se reutilizan.

**Lectura de los gráficos:** las barras comparan cada superficie con el valor mayor del bloque mostrado. Las cifras originales en hectáreas se conservan; las barras no representan porcentajes de toda el área ni hacen exhaustiva la selección de categorías.

**Enlace directo a una ficha:** `map/index.html?area=HB01002&view=ficha` abre Cotopaxi en la vista ampliada; el mismo patrón funciona con cualquiera de los identificadores válidos. La selección y comparación del mapa conservan sus rutas anteriores.
