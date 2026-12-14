# Sacha · conversación experimental e independiente de BioSIG

Todo vive en `experiment/sacha-tutor` (PR borrador #1). No se modifica la web principal, su build, configuración de Vercel o producción. El build normal **no publica Sacha**.

## Probar

Node 22 o superior, desde la raíz del repositorio:

```sh
node sacha/serve.mjs
```

Abre `http://127.0.0.1:4185`. Sin configuración, funcionan los temas educativos y la voz opcional; no se hacen llamadas a Groq. Detener: Ctrl+C. El servidor solo escucha en loopback; no está preparado para exposición pública ni múltiples procesos.

## Activar conversación con una cuenta gratuita de Groq

1. Crear una cuenta **Free**, sin habilitar un plan de pago, en https://console.groq.com. Crear una clave en https://console.groq.com/keys y comprobar los límites de la cuenta. No pegar la clave en chats, navegador, archivos públicos ni GitHub.
2. Copiar `sacha/.env.example` a `sacha/.env.local` y editarlo localmente. Este archivo está excluido de Git y el servidor nunca lo sirve. Establecer `SACHA_GROQ_API_KEY` a la clave, `SACHA_AI_ENABLED=1` y, únicamente tras comprobar que la cuenta usa Free, `SACHA_FREE_PLAN_CONFIRMED=1`.
3. Detener el servidor anterior y arrancar:

```sh
node --env-file=sacha/.env.local sacha/serve.mjs
```

4. Recargar el preview. La conversación en línea queda seleccionada al cargar; basta escribir y enviar una pregunta, por ejemplo: «¿Cómo elijo dos áreas para la guía 2A?»; después «¿Qué evidencia debería comparar?».

La bandera de confirmación es una declaración del administrador, **no una comprobación automática de facturación**. No se crean cuentas, se compran créditos ni se habilita pago. Groq documenta un nivel gratuito; sus modelos, cuotas y condiciones pueden cambiar. Si se usa una clave de un plan de pago, el código no puede garantizar coste cero. No configurar esa clave.

Proveedor fijo: `https://api.groq.com/openai/v1/chat/completions`. Modelo: `openai/gpt-oss-120b`. Se comprobó la documentación el 13/12/2026:

- [Cuotas Free](https://console.groq.com/docs/rate-limits).
- [API](https://console.groq.com/docs/api-reference).
- [Modelos](https://console.groq.com/docs/models).
- [Control de razonamiento](https://console.groq.com/docs/reasoning): `include_reasoning:false`; solo se entrega el texto final.
- [Tratamiento de datos](https://console.groq.com/docs/your-data).

## Voz expresiva con ElevenLabs Free

La voz en línea es opcional y requiere activar **Escuchar a Sacha** en Ajustes. No hay audio automático al abrir. La voz predeterminada del preview local es **Will**, con modelo multilingüe en español y estilo Alegre; Suave y Natural siguen disponibles. La preferencia de voz local se respeta y cambiar de proveedor retira el permiso de audio.

1. Usar una cuenta ElevenLabs **Free** y una voz predeterminada o propia habilitada para ese plan. La biblioteca comunitaria no está disponible en la API gratuita. El plan gratuito requiere atribución y es para uso no comercial; comprobar las condiciones antes de publicar.
2. Copiar `sacha/.env.eleven.example` a `sacha/.env.eleven.local`, rellenar la clave y el ID de voz, activar `SACHA_ELEVEN_ENABLED=1` y confirmar el plan gratuito con `SACHA_ELEVEN_FREE_CONFIRMED=1`. Guardar con permisos 0600. No incluir claves en Git, chats ni el navegador.
3. Reiniciar el preview independiente:

```sh
node --env-file=sacha/.env.local --env-file=sacha/.env.eleven.local sacha/serve.mjs
```

4. En Ajustes, seleccionar ElevenLabs, activar Escuchar a Sacha y pulsar Probar voz. Si falla o se agota la cuota, el texto permanece y puede elegirse voz local. No se cambia automáticamente a otro proveedor.

Solo el servidor envía el texto que Sacha va a leer al endpoint fijo de ElevenLabs. No envía la clave al cliente, ni preguntas o materiales adicionales para generar voz. Las respuestas pueden contener fragmentos de la conversación; evitar datos personales. Sin micrófono ni clonación de voces.

El adaptador permite una generación simultánea, una nueva cada diez segundos, máximo 2.400 caracteres por audio, 3.000 por día y 8.000 por mes UTC. El contador privado `.voice-usage.json` persiste al reiniciar y no guarda texto ni claves. Reserva caracteres antes del envío, incluso si hay error o cancelación. El caché en memoria reutiliza hasta 30 audios/12 MB; se borra al reiniciar. Estos límites corresponden a un solo proceso, no contabilizan otros usos de la cuenta y no sustituyen las cuotas del proveedor ni garantizan facturación si se cambia a un plan de pago. La bandera Free es una declaración del administrador.

Sin reintentos, compras, ampliación de cuota ni fallback de pago. Timeout de 20 segundos; cerrar, minimizar, ocultar la pestaña o detener cancela petición y reproducción. Un envío ya procesado puede consumir cuota aun cancelado. La atribución a ElevenLabs está en Ajustes.

Documentación revisada el 13/12/2026: [plan/API](https://elevenlabs.io/pricing/api), [condiciones de voz gratuita](https://elevenlabs.io/text-to-speech), [generación de audio](https://elevenlabs.io/docs/api-reference/text-to-speech/convert).

## Interfaz minimalista

Sacha se presenta en texto y saluda de cuerpo completo. Las manos, brazos, cabeza, torso y piernas tienen animaciones SVG/CSS para saludo, reposo, escucha y habla; se respeta movimiento reducido. No hay audio automático.

La pantalla principal contiene el personaje, sugerencias en nubes pequeñas, la respuesta y la barra de preguntas. Voz, modo local/en línea, historial, borrado y desactivación se reúnen en Ajustes. Las sugerencias locales no gastan cuota y dejan contexto para preguntas posteriores. Cerrar elimina el historial; reabrir recupera el modo preferido de la sesión, pero nunca el permiso de voz.

## Qué puede consultar

`materials/corpus.json` contiene una copia de **siete documentos públicos**: guías 2A, 2B, 3A, 3B, fichas de trabajo de Ecuador megadiverso y conservación, y notas de MapBiomas. Cada documento conserva su ruta, enlace público y hash SHA-256. No incluye trabajos de estudiantes, secretos ni código ejecutable.

La recuperación local elige hasta tres fragmentos por coincidencia de palabras con la pregunta y los últimos turnos. Si se nombra una guía concreta, limita la búsqueda a esa guía; una nueva guía explícita cambia el ámbito. Es búsqueda textual, no embeddings. Se envían esos fragmentos y hasta tres intercambios anteriores al modelo. Los enlaces de «Materiales consultados» proceden de la lista de documentos, no de URLs generadas por la IA; indican contexto utilizado, no una garantía de que cada afirmación esté respaldada.

El modelo recibe indicaciones para orientar, formular preguntas, distinguir evidencia/hipótesis y no inventar datos. No ve el mapa del alumno ni toda la biblioteca de BioSIG. No hay navegación, herramientas, ejecución de código ni acceso del modelo a archivos o credenciales. Las respuestas incluyen de una a tres citas internas que deben coincidir literalmente con los fragmentos. Se rechazan citas inexistentes, cifras de dos o más dígitos ausentes del contexto/pregunta y respuestas de más de 180 palabras. Esto verifica procedencia parcial, no toda la inferencia: una cita correcta no garantiza que cada afirmación se derive de ella. La revisión con el modelo real se documenta en VALIDATION.md.

Actualizar manualmente la copia, tras revisar cambios en los materiales:

```sh
python3 sacha/materials/export.py
node --test tests/sacha-chat.test.mjs
```

El exportador solo lee siete rutas fijas; no se ejecuta al atender consultas. El servidor lee exclusivamente el corpus ya exportado y sus propios archivos. Para aislar físicamente el runtime, puede copiarse solo `sacha/` a un directorio independiente (sin el exportador ni `.env.local` si no se desea); `node serve.mjs` funciona allí. No hace falta copiar BioSIG.

## Privacidad, límites y controles

- Conversación en línea seleccionada al cargar si el servidor está configurado, por petición del usuario. No se envían preguntas automáticamente: la acción Enviar inicia la consulta, con una nota visible de envío a Groq junto a la barra. En Ajustes puede cambiarse a temas locales; esa elección se respeta durante la sesión. La voz sigue requiriendo activación explícita separada. El estado de disponibilidad se consulta al servidor local.
- Historial solo en memoria del navegador, máximo tres intercambios enviados y cuatro visibles. Borrar, retirar consentimiento, cerrar/desactivar Sacha o salir de la página elimina ese historial. Borrar localmente no elimina datos ya tratados por el proveedor.
- Groq procesa las preguntas y los fragmentos educativos. Su política contempla excepciones de retención por fiabilidad/abuso y un ajuste Zero Data Retention. Revisar esos controles en la cuenta; no afirmar que un proveedor externo nunca almacena datos.
- No hay logs de preguntas, respuestas o claves en el servidor. La clave se usa solo en la cabecera de autorización del servidor, nunca en el prompt ni en el cliente.
- 500 caracteres por pregunta, tres intercambios, 14 KB de solicitud HTTP, tres fragmentos de hasta 1.400 caracteres, 1.400 tokens máximos de salida y 2.400 caracteres visibles. Respuestas truncadas, erróneas, enlaces generados o llamadas a herramientas provocan fallback.
- Una consulta simultánea, dos por minuto y 25 por 24 horas por proceso; sin reintentos. Los contadores se reinician al reiniciar el servidor y no son un límite de facturación. Las cuotas del proveedor también aplican; 429 activa una pausa local de un minuto.
- Timeout del proveedor de 15 segundos; la interfaz permite detener. Cerrar/minimizar/ocultar la pestaña cancela la petición y descarta respuestas tardías. Una consulta ya enviada puede haber consumido cuota aunque se cancele.
- HTTP exige Host loopback, Origin exacto, JSON y cabecera propia; no hay CORS. Solo se sirven seis archivos públicos y cuatro endpoints acotados. Bloqueados corpus, módulos del servidor, `.env`, Git y APIs de BioSIG.
- CSP solo permite conexiones al mismo origen. Renderizado con textContent, sin HTML del modelo. No eval, comandos, navegación autónoma ni herramientas del modelo.
- Se conserva la voz del navegador con selector y estilos Alegre/Suave/Natural; solo voces locales españolas y permiso explícito. ElevenLabs es una opción separada con consentimiento; no hay micrófono.

## Pruebas

```sh
node --test tests/sacha*.test.mjs
pnpm run check
pnpm run build
```

Prueba opcional de navegador (Playwright instalado por el entorno de pruebas):

```sh
node tests/sacha-browser.mjs
```

Acepta `SACHA_PLAYWRIGHT_MODULE` como ruta de módulo y `SACHA_BROWSER_EXECUTABLE` para un navegador ya instalado. Arranca su propio servidor con proveedor simulado, sin clave real y sin tráfico a Groq. La CI existente descubre automáticamente los archivos `.test.mjs`. Consultar `VALIDATION.md` para resultados y límites.

## Reversión

- Desactivar solo ElevenLabs: `SACHA_ELEVEN_ENABLED=0` y reiniciar; se conserva texto y voz local. Para eliminar su configuración, borrar `.env.eleven.local`, revocar la clave en ElevenLabs y retirar `.voice-usage.json` / `.voice-usage.tmp` una vez desactivado.
- Desactivar solo la IA: `SACHA_AI_ENABLED=0` y reiniciar; permanecen los temas locales. También puede borrarse la clave de `.env.local` y revocarla en Groq.
- Desactivar en el navegador: botón Desactivar Sacha; su preferencia local se puede revertir con Volver a activar.
- Detener el preview: Ctrl+C.
- Descartar todo: cerrar el PR sin fusionar y borrar la rama experimental.
- Eliminar de una copia: retirar `sacha/`, `tests/sacha.test.mjs`, `tests/sacha-chat.test.mjs`, `tests/sacha-voice.test.mjs` y `tests/sacha-browser.mjs`. No hay migraciones ni archivos existentes de BioSIG que revertir.

No se ha creado un hosting público de conversación. No reutilizar credenciales ni configuración de Vercel de producción. El preview automático del repositorio no incorpora Sacha.
