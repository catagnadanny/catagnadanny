# BioSIG · Repositorio educativo

Versión del 1 de diciembre de 2026. Autor: Danny Israel Catagña Rios. Universidad Nacional de Chimborazo; Facultad de Ciencias de la Educación, Humanas y Tecnologías; carrera de Pedagogía de las Ciencias Experimentales Química y Biología.

## Qué incluye

- Inicio dedicado a la tesis: tema completo, autor, introducción, objetivo general, objetivos específicos y justificación.
- Dos colecciones, identificadas únicamente por su nombre: **Ecuador, país megadiverso** y **Conservación de la biodiversidad en el Ecuador**.
- Espacios para subir OVA mediante el administrador. El catálogo comienza vacío, sin recursos de demostración publicados.
- Mapa con las delimitaciones y fotografías del explorador anterior; búsqueda, filtros, comparación, descarga de observaciones y exportación GeoJSON.
- Bibliografía científica e institucional, créditos académicos y fotográficos.
- Administración con autenticación Supabase, borradores, publicación, retirada, reemplazo de archivos y eliminación confirmada.

Los dos contenidos mantienen su correspondencia con las unidades 2 y 3 del sílabo original, según la aclaración del autor. Esa numeración no se presenta en las tarjetas ni en los nombres de las colecciones.

## Publicar desde GitHub en Vercel

**Esta versión requiere servidor. GitHub Pages por sí solo no ejecuta el visor de OVA.** GitHub almacena el código; Vercel ejecuta la web y el visor; Supabase almacena catálogo, cuentas y archivos. No se ha publicado un nuevo sitio ni sustituido la web anterior.

1. Descomprime el ZIP y abre la carpeta `BioSIG-repositorio`.
2. Crea un repositorio nuevo en GitHub para conservar la versión anterior. Sube el contenido de la carpeta: `package.json`, `pnpm-lock.yaml`, `vercel.json`, `api`, `src`, `map`, `assets`, `vendor`, HTML y demás archivos. No subas `node_modules` ni archivos `.env.local`.
3. En Vercel selecciona **Add New → Project** e importa ese repositorio.
4. Usa **Other** como framework. Mantén la raíz del repositorio como directorio del proyecto. La configuración incluida ejecuta `npm run build` y sirve `dist`; también configura las funciones de `api` y las rutas de los OVA.
5. Usa Node.js 22 o una versión compatible posterior. Conserva el archivo de bloqueo para instalar las versiones fijadas.
6. Publica y abre el enlace que entregue Vercel. Comprueba Inicio, las dos colecciones, Mapa SIG y Administración.
7. En Administración entra con la cuenta que ya tiene permiso en el proyecto **BIOSIG-OVA**. No se creó ni cambió ninguna contraseña.

La URL y clave pública del proyecto verificado ya están incluidas en `src/server-config.js`. Son configuración pública, no claves de administrador. Puedes sustituirlas mediante `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY`; nunca uses `service_role` ni `sb_secret_` en esta configuración. Las reglas de la base de datos controlan quién puede editar.

Referencias oficiales: [integración Git de Vercel](https://vercel.com/docs/git/vercel-for-github), [configuración del proyecto](https://vercel.com/docs/project-configuration), [acceso a Storage](https://supabase.com/docs/guides/storage/security/access-control).

## Subir un OVA

1. Abre Administración e inicia sesión.
2. Pulsa **Añadir OVA** y selecciona el nombre de la colección.
3. Escribe título y propósito de aprendizaje.
4. Selecciona un **HTML autónomo** si contiene todos sus recursos, o una **carpeta completa** si utiliza imágenes, CSS o JavaScript separados.
5. Si recibiste un ZIP, descomprímelo primero. La carga directa de ZIP no está implementada.
6. Selecciona la página inicial, normalmente `index.html`.
7. Guarda como borrador. El contenido debe revisarse localmente antes de publicarlo; los borradores no se abren en el visor público.
8. Pulsa **Publicar** cuando esté listo. Abre el OVA desde el catálogo y comprueba sus actividades e imágenes.

Límites: 200 archivos, 20 MB por archivo y 100 MB en total. Los nombres de carpetas deben usar caracteres compatibles con Storage; si se rechazan tildes u otros caracteres, renombra los archivos y sus referencias dentro del OVA. En una carpeta se preservan las rutas relativas. Un archivo individual puede recibir un nombre normalizado.

Al reemplazar un OVA se conserva su identificador y se suben archivos a una carpeta nueva. La versión anterior se limpia después de actualizar correctamente el catálogo. Si falla esa limpieza, el panel ofrece reintentar. Retirar de publicación conserva el recurso como borrador. Eliminar pide confirmación y borra el registro; el panel procesa los archivos pendientes.

## Supabase ya configurado

Proyecto: `BIOSIG-OVA` (`uyfissxhducptkltydsn`). Migración aplicada: `biosig_repository_resources`.

- Catálogo: `public.biosig_resources`.
- Cola de limpieza: `public.biosig_storage_cleanup`.
- Archivos: bucket **privado** `biosig-ovas`.
- Permisos: administradores existentes en `public.administrators` mediante `public.is_admin()`.
- Visitantes: solo registros publicados y archivos incluidos en el manifiesto de un recurso publicado.

No vuelvas a ejecutar `supabase/setup.sql` en este proyecto: ya se aplicó. Se entrega como registro de la estructura. No modifica las tablas ni los 26 materiales del otro repositorio. Para replicarlo en otro proyecto se deben configurar antes Authentication, la tabla de administradores y su función de permisos; no basta cambiar la URL.

El código no incluye contraseñas ni claves privadas. No hay registro público de administradores. La recuperación de una cuenta se realiza desde Supabase Authentication o mediante el procedimiento del propietario del proyecto.

## Ejecutar localmente

Requiere Node.js 22 o posterior y pnpm compatible con el archivo de bloqueo:

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm start
```

Abre `http://127.0.0.1:4173`. No abras `index.html` mediante doble clic: las funciones y consultas necesitan el servidor. Puedes usar `.env.local` para sustituir configuración; no lo publiques.

## Comprobaciones realizadas

`pnpm run check` ejecuta pruebas de rutas, contenido, imágenes, validación de archivos, visor y permisos con PostgreSQL local (PGlite). Pasaron 16 pruebas. Se verificaron además la consulta real pública a Supabase (200), el rechazo de escritura anónima (401), el rechazo de identificadores inválidos (400) y de OVA no publicados (404). Se revisó en navegador la consulta vacía real, el acceso administrativo, el mapa, su búsqueda y la presentación a 390 y 1366 píxeles.

La primera carga real con una cuenta de administrador y el OVA definitivo sigue pendiente: no se utilizó ni solicitó tu contraseña durante la preparación. Los casos de permisos/publicación y entrega de HTML se probaron con datos controlados. No se han cargado OVA ficticios en tu catálogo.

## Alcance del mapa y de los OVA

El mapa mantiene **58 áreas de una capa histórica**, con geometrías simplificadas, fuente gubernamental y fecha de actualización no informada. Excluye Galápagos e incluye litoral e islas costeras. No se afirma que incluya todas las áreas vigentes: falta una capa oficial actualizada, fechada y verificable para completar ese alcance. [Atlas oficial del SNAP](https://www.ambienteyenergia.gob.ec/atlas-del-sistema-nacional-de-areas-protegidas-del-ecuador/).

Los OVA se entregan con un aislamiento del navegador que permite scripts, formularios y descargas pero impide acceder al origen del administrador. Algunos paquetes que dependen de localStorage, IndexedDB, workers o ventanas emergentes pueden necesitar adaptación. El visor no implementa un LMS ni una API SCORM de calificaciones. Las rutas relativas dentro del paquete son compatibles; las rutas absolutas deben adaptarse al OVA.

La propuesta permite organizar la enseñanza; no constituye validación de eficacia ni evidencia de socialización presencial. Los OVA futuros deben incluir objetivos, actividades, evaluación y bibliografía coherentes con la tesis.

El asesor de seguridad de Supabase no reportó advertencias sobre las nuevas tablas/políticas. Sí informó una configuración preexistente: protección contra contraseñas filtradas desactivada. Puede revisarse en [seguridad de contraseñas](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection); no se modificó la configuración de autenticación existente.
