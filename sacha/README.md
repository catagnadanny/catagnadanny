# Sacha · experimento independiente de BioSIG

Rama: `experiment/sacha-tutor`. Base revisada: `4af988450b58ac9e1aa685f028e28c98058eb877`.

Sacha es un oso de anteojos original dibujado en SVG, con reposo, saludo, habla y escucha por escritura. Tiene respuestas educativas locales sobre biodiversidad, conservación, mapa, MapBiomas y guías 2A/2B. No es un modelo de IA y no evalúa trabajos.

## Probar sin tocar BioSIG

Desde la raíz del repositorio, con Node 22 o superior:

```sh
node sacha/serve.mjs
```

Abre `http://127.0.0.1:4185`. El servidor escucha exclusivamente en loopback y permite solo `index.html`, `app.js`, `content.js` y `styles.css`. No sirve el repositorio, `.env`, APIs ni archivos administrativos. Detener: Ctrl+C.

La página principal, build.mjs y vercel.json no se modifican. El build normal NO copia Sacha a dist. No hay integración, inyección, iframe, service worker ni activación automática en BioSIG. La entrada es la URL independiente. Los enlaces educativos abren las secciones públicas existentes en otra pestaña con noopener/noreferrer; no controlan la aplicación principal.

## Voz, privacidad y límites

- Texto funcional por defecto; enlaces y explicación básica disponibles sin JavaScript.
- Selector de voces locales en español y estilos Alegre (predeterminado), Suave y Natural. Botón Probar voz con saludo breve, siempre sujeto al consentimiento. Cambiar voz o estilo detiene el audio; la selección no se guarda.
- Voz opcional con permiso explícito mediante casilla, no persistente. Solo voces de síntesis que el navegador identifica con `localService=true` y lengua española. Si no están disponibles, se mantiene el texto.
- La síntesis pertenece al navegador/sistema; no se incluye servicio externo de voz ni API de pago. La disponibilidad y calidad dependen del equipo.
- No hay reconocimiento de voz ni permiso de micrófono. «Te leo» es el estado de escritura, no captura de audio.
- Cerrar/desactivar revoca el consentimiento y detiene audio; minimizar, ocultar pestaña o salir detienen audio. Escape cierra.
- Solo se guarda la preferencia `biosig.sacha.disabled.v1` en localStorage, en el origen independiente. No se guardan preguntas, respuestas, identidad ni grabaciones. Si el almacenamiento falla, se informa que la desactivación no persistirá.
- No hay acceso programado al código principal, credenciales, cookies, backend, herramientas o ejecución arbitraria. El JavaScript público del propio tutor es visible como en cualquier página web.
- CSP sin conexiones de red, objetos ni formularios externos; servidor con permisos de cámara/micrófono/geolocalización desactivados y sin embebido. Entradas se comparan con vocabulario fijo, salida con textContent y destinos cerrados en lista permitida.
- Mantener un origen separado si se aloja posteriormente. No importar scripts de BioSIG ni compartir credenciales. No servir la raíz del repositorio como preview.

## Pruebas

```sh
node --test tests/sacha.test.mjs
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
```

La suite de Sacha cubre respuestas/fallback, enlaces reales, consentimiento, voces locales y ausencia de voz, eventos tardíos tras cierre, persistencia/bloqueo de almacenamiento, minimizar/Escape, entrada como texto, CSP y aislamiento HTTP. La prueba HTTP necesita permiso para abrir un puerto loopback.

La CI existente descubre `tests/sacha.test.mjs`. No se añaden dependencias ni se modifica el lockfile. Consulta VALIDATION.md para los resultados del experimento y las limitaciones conocidas de la suite original.

## Reversión y eliminación

1. Para dejar de usarlo: pulsa Cerrar. Para recordar la decisión: Desactivar Sacha en este navegador. El botón Volver a activar revierte esa preferencia.
2. Para detener el preview local: Ctrl+C en su servidor. No afecta BioSIG.
3. Para descartar el experimento: cierra el PR sin fusionarlo y elimina la rama experimental. Main y producción nunca incorporaron estos archivos.
4. Para retirar el módulo de una copia de la rama: elimina `sacha/` y `tests/sacha.test.mjs`. Son las únicas adiciones. No hay cambios que revertir en la aplicación principal ni migraciones de datos.
5. Si alguien lo aloja después por separado, elimina solo ese proyecto de preview, nunca el proyecto de producción BioSIG. En el navegador puedes borrar los datos del origen del preview para eliminar su única preferencia local.

No fusionar ni desplegar en producción sin autorización posterior. No se ha configurado un proyecto Vercel independiente; el preview comprobado es local.
