# BioSIG · Áreas protegidas y conservación de la biodiversidad del Ecuador

Versión del 4 de diciembre de 2026. Autor: Danny Israel Catagña Rios. Universidad Nacional de Chimborazo; Facultad de Ciencias de la Educación, Humanas y Tecnologías; carrera de Pedagogía de las Ciencias Experimentales Química y Biología.

## Estado de esta versión

**Configuración preparada para el proyecto nuevo `xqfzzbqwhfgwycvsthxe`.** Su URL y clave pública están incluidas en `.env.example`; la copia de trabajo local también tiene `.env.local` configurado. La consulta remota confirmó que el proyecto acepta la clave, pero todavía no existe la tabla `biosig_resources` (respuesta `PGRST205`). La instalación remota, la creación del usuario y su autorización están pendientes. No se han borrado datos ni archivos del proyecto anterior. Sustituye las versiones descargadas anteriormente por esta entrega.

El inicio, el mapa, la bibliografía y los créditos conservan su contenido. El panel administrativo comprueba el catálogo antes de anunciar una conexión correcta e indica si falta instalar la base. No se han publicado estos cambios en un alojamiento externo.

## Contenido

- Inicio con el título completo de la tesis, autor, introducción, objetivo general, objetivos específicos y justificación.
- Apartado **Recursos de aprendizaje**, con el encabezado **Áreas protegidas y conservación de la biodiversidad del Ecuador**.
- Dos temas: **Ecuador, país megadiverso** y **Conservación de la biodiversidad en el Ecuador**. Se mantiene su correspondencia con las unidades 2 y 3 del sílabo; la numeración no se muestra en las tarjetas.
- Mapa con delimitaciones, fotografías, búsqueda, filtros, comparación y descarga de cartografía.
- Bibliografía y créditos académicos y fotográficos.
- Panel para subir recursos interactivos, guardar borradores, publicar, editar y retirar contenidos después de conectar Supabase.

## Conectar un proyecto nuevo

1. Abre [SQL Editor del proyecto nuevo](https://supabase.com/dashboard/project/xqfzzbqwhfgwycvsthxe/sql/new). Comprueba que estás dentro de `xqfzzbqwhfgwycvsthxe`.
2. Copia el contenido completo de `supabase/setup.sql` en una consulta nueva y pulsa **Run** una sola vez. El archivo crea el catálogo, los permisos, la tabla de administradores y el almacenamiento privado. Está preparado para un proyecto vacío; no lo ejecutes sobre una instalación existente. El resultado esperado es **Success** sin errores.
3. En **Authentication → Users → Add user → Create new user**, crea `catagna.danny23@gmail.com` con una contraseña elegida por ti y confirma el correo si aparece esa opción. Esta es la cuenta para entrar a BioSIG: tener una cuenta en el panel de Supabase no crea automáticamente un usuario dentro del proyecto. No compartas la contraseña en el chat ni la pongas en el código.
4. En una consulta nueva de SQL Editor, pega y ejecuta `supabase/activate-admin.sql`. El correo ya está escrito; no tienes que cambiarlo. Debe devolver `catagna.danny23@gmail.com` como administrador. Esto autoriza solamente a ese usuario; los demás usuarios no se convierten automáticamente en administradores.
5. Copia las dos variables de `.env.example` a tu alojamiento:

   | Variable | Valor |
   | --- | --- |
   | `SUPABASE_URL` | `https://xqfzzbqwhfgwycvsthxe.supabase.co` |
   | `SUPABASE_PUBLISHABLE_KEY` | El valor completo de `.env.example` que comienza por `sb_publishable_` |

6. Vuelve a desplegar o reinicia el servidor. Entra en Administración con el usuario del nuevo proyecto y prueba una carga, publicación y retirada.

El servidor lee las dos variables de entorno; sin ellas no conecta a ningún proyecto. La configuración nueva no reutiliza sesiones del anterior. El esquema comienza sin materiales y la activación del administrador se realiza en el paso 4. Los usuarios, contraseñas y archivos anteriores no se copian.

La base utiliza `public.biosig_resources`, `public.biosig_storage_cleanup`, `public.administrators` y el bucket privado `biosig-ovas`. Los nombres internos conservan compatibilidad con el código; las etiquetas visibles utilizan «temas» y «recursos». Los visitantes solo consultan contenido publicado; únicamente los administradores pueden modificarlo.

Referencia: [claves públicas de Supabase](https://supabase.com/docs/guides/getting-started/api-keys), [permisos de Storage](https://supabase.com/docs/guides/storage/security/access-control).

## Publicar desde GitHub en Vercel

**Esta versión requiere servidor: GitHub Pages por sí solo no ejecuta el visor de recursos.**

1. Descomprime el ZIP y sube el contenido de `BioSIG-repositorio` a tu repositorio de GitHub, incluyendo `api`, `src`, `supabase`, `assets`, `map`, `vendor`, HTML, `package.json`, `pnpm-lock.yaml` y `vercel.json`. No subas `node_modules`, `dist` ni `.env.local`.
2. En Vercel, importa el repositorio y selecciona **Other** como framework. Usa Node.js 22 o posterior compatible.
3. Añade `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY` del nuevo proyecto a las variables del entorno que vas a publicar. Si actualizas un despliegue anterior, reemplaza sus valores viejos: quitar los valores del código no borra los del alojamiento.
4. La configuración incluida ejecuta `npm run build`, sirve `dist` y configura las funciones de `api`.
5. Publica y verifica Inicio, Recursos de aprendizaje, Mapa SIG, Bibliografía, Créditos y Administración.

Puedes publicar la web sin las dos variables para mostrar el contenido y el mapa; la carga y consulta de materiales permanecerán pendientes de conexión.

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

1. Abre Administración e inicia sesión después de configurar el nuevo proyecto.
2. Pulsa **Añadir recurso**, selecciona el tema y escribe el título y propósito de aprendizaje.
3. Selecciona un **HTML autónomo**, o una **carpeta completa del recurso** cuando incluya imágenes, CSS o JavaScript separados.
4. Si recibiste un ZIP, descomprímelo primero. La carga directa de ZIP no está implementada.
5. Elige la página inicial, normalmente `index.html`, y guarda como borrador. Revisa el contenido localmente; el visor público no abre borradores.
6. Publica cuando esté listo. Abre el recurso desde el catálogo y verifica actividades, enlaces e imágenes.

Límites: 200 archivos, 20 MB por archivo y 100 MB en total. Las carpetas conservan sus rutas relativas; los nombres deben ser compatibles con Storage. Si renombras un archivo, actualiza también sus referencias en HTML, CSS o JavaScript.

Reemplazar un recurso conserva su identificador, carga una versión nueva y limpia la anterior después de actualizar el catálogo. Retirar de publicación lo conserva como borrador. Eliminar solicita confirmación. Si falla la limpieza, el panel permite reintentarla.

## Verificación y límites

`pnpm run check` comprueba rutas, contenidos, imágenes, archivos, aislamiento del visor y permisos con PostgreSQL local (PGlite). También comprueba que no se cree una conexión remota sin configuración y que cada proyecto tenga su propia sesión de navegador. El esquema de instalación se prueba desde cero, sin depender de la tabla de administradores anterior.

La URL y la clave pública se verificaron mediante una consulta real de lectura. La respuesta indicó que la tabla del catálogo todavía no existe. El acceso administrativo, la carga y la publicación real quedan pendientes de ejecutar los pasos de instalación en la cuenta nueva, a la que la conexión de administración disponible no tiene acceso. No se han cargado recursos ficticios ni se ha probado una contraseña del usuario.

El mapa mantiene **58 áreas de una capa histórica** con geometrías simplificadas y fecha de actualización no informada. Excluye Galápagos e incluye litoral e islas costeras. No representa todas las áreas vigentes: hace falta una capa oficial actualizada para ampliar esa cobertura. [Atlas oficial del SNAP](https://www.ambienteyenergia.gob.ec/atlas-del-sistema-nacional-de-areas-protegidas-del-ecuador/).

Los recursos se abren con aislamiento del navegador: permiten scripts, formularios y descargas, pero no acceso al origen del administrador. Contenidos que dependen de localStorage, IndexedDB, workers o ventanas emergentes pueden necesitar adaptación. El visor no implementa una API SCORM ni registra calificaciones. Las rutas absolutas de los materiales deben adaptarse al visor.

La plataforma apoya la propuesta de enseñanza; no acredita por sí sola su eficacia pedagógica. Cada recurso debe incorporar objetivos, actividades, evaluación y bibliografía coherentes con la tesis.
