/* BioSIG wind overlay. Public data: Open-Meteo, CC BY 4.0.
 * create({L, map, onStatus, container?}) -> activate(), deactivate(), destroy().
 * onStatus(message, {state, ...}) is called only while this overlay is active.
 * The layer owns no basemap or protected-area polygons. No polling or GPS access.
 * Docs: https://open-meteo.com/en/docs | https://open-meteo.com/en/terms
 */
(function (global) {
  'use strict';
  const COVERAGE = Object.freeze({south: -5.3, west: -82, north: 1.8, east: -75.1});
  const CACHE_MS = 10 * 60 * 1000;
  const REQUEST_GAP_MS = 15000;
  const DEBOUNCE_MS = 650;
  const TIMEOUT_MS = 15000;
  const ATTRIBUTION = 'Viento: <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>';
  const finite = value => typeof value === 'number' && Number.isFinite(value);
  const rounded = value => Math.round(value * 10000) / 10000;
  const escape = value => String(value).replace(/[&<>"']/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[ch]));
  const decimal = value => value.toLocaleString('es-EC', {maximumFractionDigits: 1, minimumFractionDigits: 0});

  function towardBearing(from) {
    if (!finite(from) || from < 0 || from > 360) throw new Error('Dirección de viento no válida.');
    return (from + 180) % 360;
  }

  function readBounds(bounds) {
    if (!bounds) return null;
    const result = typeof bounds.getSouth === 'function'
      ? {south: bounds.getSouth(), west: bounds.getWest(), north: bounds.getNorth(), east: bounds.getEast()}
      : bounds;
    if (!['south', 'west', 'north', 'east'].every(key => finite(result[key]))) return null;
    if (result.south >= result.north || result.west >= result.east) return null;
    if (result.south < -90 || result.north > 90 || result.west < -180 || result.east > 180) return null;
    return result;
  }

  function makeGrid(bounds) {
    const box = readBounds(bounds);
    if (!box) return [];
    const south = Math.max(box.south, COVERAGE.south), north = Math.min(box.north, COVERAGE.north);
    const west = Math.max(box.west, COVERAGE.west), east = Math.min(box.east, COVERAGE.east);
    if (south >= north || west >= east) return [];
    const columns = Math.min(5, Math.max(1, Math.ceil((east - west) / .9)));
    const rows = Math.min(4, Math.max(1, Math.ceil((north - south) / .9)));
    const points = [], seen = new Set();
    function add(lat, lon) {
      const point = {latitude: rounded(lat), longitude: rounded(lon)};
      const key = point.latitude + ',' + point.longitude;
      if (!seen.has(key)) { seen.add(key); points.push(point); }
    }
    add((south + north) / 2, (west + east) / 2);
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < columns; col += 1) {
        add(south + (row + .5) * (north - south) / rows, west + (col + .5) * (east - west) / columns);
      }
    }
    return points;
  }

  function buildURL(points) {
    if (!Array.isArray(points) || !points.length || points.length > 21) throw new Error('Vista de viento no válida.');
    for (const point of points) {
      if (!point || !finite(point.latitude) || !finite(point.longitude) || point.latitude < COVERAGE.south || point.latitude > COVERAGE.north || point.longitude < COVERAGE.west || point.longitude > COVERAGE.east) throw new Error('Punto fuera del ámbito continental y costero.');
    }
    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.search = new URLSearchParams({
      latitude: points.map(point => point.latitude).join(','),
      longitude: points.map(point => point.longitude).join(','),
      current: 'wind_speed_10m,wind_direction_10m',
      wind_speed_unit: 'kmh', timeformat: 'unixtime', timezone: 'GMT',
      forecast_days: '1', cell_selection: 'nearest'
    }).toString();
    return url.toString();
  }

  function parseWindResponse(payload, requested) {
    if (!Array.isArray(requested) || !requested.length) throw new Error('Faltan los puntos solicitados.');
    if (payload && payload.error) throw new Error('El proveedor no pudo resolver esta consulta.');
    const records = Array.isArray(payload) ? payload : [payload];
    if (records.length > requested.length) throw new Error('La respuesta no corresponde a esta vista.');
    const points = [], seen = new Set(), locations = new Set();
    let validRecords = 0;
    for (let index = 0; index < records.length; index += 1) {
      const record = records[index];
      if (!record || typeof record !== 'object' || record.error) continue;
      const location = record.location_id === undefined ? index : record.location_id;
      if (!Number.isInteger(location) || location < 0 || location >= requested.length || locations.has(location)) continue;
      locations.add(location);
      const units = record.current_units, current = record.current, request = requested[location];
      if (!units || !current || units.wind_speed_10m !== 'km/h' || units.wind_direction_10m !== '°' || units.time !== 'unixtime') continue;
      const {latitude, longitude} = record, speed = current.wind_speed_10m, from = current.wind_direction_10m, time = current.time;
      if (!finite(latitude) || !finite(longitude) || Math.abs(latitude - request.latitude) > .5 || Math.abs(longitude - request.longitude) > .5) continue;
      if (!finite(speed) || speed < 0 || !finite(time) || time <= 0 || !Number.isFinite(new Date(time * 1000).getTime())) continue;
      if (!(speed === 0 && from === null) && (!finite(from) || from < 0 || from > 360)) continue;
      validRecords += 1;
      const key = rounded(latitude) + ',' + rounded(longitude) + ',' + time;
      if (seen.has(key)) continue;
      seen.add(key);
      points.push({latitude, longitude, speed, from: from === null ? null : from % 360, toward: from === null ? null : towardBearing(from), time, requestIndex: location});
    }
    if (!points.length) throw new Error('No se recibieron valores de viento válidos para esta vista.');
    return {
      points, requestedCount: requested.length, validRecords,
      omitted: requested.length - validRecords, duplicateCells: validRecords - points.length,
      timeMin: Math.min(...points.map(point => point.time)), timeMax: Math.max(...points.map(point => point.time))
    };
  }

  function formatEcuadorTime(seconds) {
    if (!finite(seconds) || !Number.isFinite(new Date(seconds * 1000).getTime())) return 'Hora no disponible';
    return new Intl.DateTimeFormat('es-EC', {
      timeZone: 'America/Guayaquil', day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).format(new Date(seconds * 1000));
  }

  function cardinal(degrees) {
    return ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'][Math.round(degrees / 45) % 8];
  }

  function arrowHTML(point, summary) {
    const calm = point.speed === 0;
    const arrow = calm
      ? '<span class="biosig-wind-calm" aria-hidden="true"></span>'
      : '<svg class="biosig-wind-arrow" viewBox="0 0 32 48" width="24" height="36" aria-hidden="true" focusable="false" style="transform:rotate(' + point.toward + 'deg)"><path d="M16 3 L27 20 L20 18 L20 43 L12 43 L12 18 L5 20 Z"/></svg>';
    return '<span class="biosig-wind-vector' + (summary ? ' biosig-wind-vector-summary' : '') + '">' + arrow + '<span class="biosig-wind-speed">' + escape(decimal(point.speed)) + (summary ? ' km/h' : '') + '</span></span>';
  }

  function describe(point) {
    return decimal(point.speed) + ' km/h. ' + (point.speed === 0 ? 'Calma.' : 'Viene de ' + cardinal(point.from) + ' (' + decimal(point.from) + '°); se mueve hacia ' + cardinal(point.toward) + ' (' + decimal(point.toward) + '°).') + ' Viento modelado a 10 m. ' + formatEcuadorTime(point.time) + ', Ecuador continental.';
  }

  function create(options) {
    const {L, map} = options || {};
    if (!L || !map) throw new Error('El mapa Leaflet es necesario para mostrar el viento.');
    const onStatus = typeof options.onStatus === 'function' ? options.onStatus : function () {};
    const fetchImpl = options.fetchImpl || (global.fetch && global.fetch.bind(global));
    const clock = options.clock || {now: () => Date.now(), setTimeout: global.setTimeout.bind(global), clearTimeout: global.clearTimeout.bind(global)};
    const document = global.document;
    const container = options.container || null;
    if (container && typeof container.appendChild !== 'function') throw new Error('El contenedor de viento no es válido.');
    if (container) container.hidden = true;
    const group = L.layerGroup();
    const cache = new Map();
    let active = false, destroyed = false, revision = 0, pending = null, scheduled = null;
    let lastRequestAt = -Infinity, control = null, ui = null, attributionAdded = false;
    const paneName = 'biosig-wind-pane';

    function report(message, state, detail) {
      if (!active || destroyed) return;
      if (ui) { ui.status.textContent = message; ui.root.setAttribute('data-state', state); }
      onStatus(message, Object.assign({state}, detail || {}));
    }
    function clearTimer() {
      if (scheduled !== null) { clock.clearTimeout(scheduled); scheduled = null; }
    }
    function invalidate() {
      revision += 1;
      clearTimer();
      if (pending) {
        pending.controller.abort();
        clock.clearTimeout(pending.timeout);
        pending = null;
      }
    }
    function clearData() {
      group.clearLayers();
      if (ui) { ui.data.innerHTML = ''; ui.details.hidden = true; ui.rows.innerHTML = ''; }
    }
    function makeControl() {
      const build = function () {
        const root = document.createElement('section');
        root.className = 'biosig-wind-legend' + (container ? ' biosig-wind-external' : '');
        root.setAttribute('aria-label', 'Viento modelado a diez metros');
        root.innerHTML = '<h3>Viento modelado a 10 m</h3><p class="biosig-wind-status" role="status" aria-live="polite"></p><div class="biosig-wind-data"></div><details class="biosig-wind-details"><summary>Cómo leer las flechas y consultar las celdas</summary><p class="biosig-wind-explanation">Las flechas apuntan <strong>hacia donde se mueve</strong> el aire. La dirección meteorológica indica de dónde viene.</p><p>Son celdas de un modelo, no estaciones de medición. Acercar el mapa no aumenta la resolución del modelo. Las flechas se sitúan en las coordenadas de las celdas devueltas; la celda más cercana puede quedar fuera de una vista muy pequeña.</p><div class="biosig-wind-table-wrap" tabindex="0" role="region" aria-label="Valores de viento por celda"><table><caption>Viento a 10 m · coordenadas de las celdas</caption><thead><tr><th scope="col">Lat. / lon.</th><th scope="col">km/h</th><th scope="col">Viene de</th></tr></thead><tbody></tbody></table></div></details><div class="biosig-wind-footer"><button type="button" class="biosig-wind-refresh">Actualizar esta vista</button><p>Datos: <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></p></div>';
        ui = {root, status: root.querySelector('.biosig-wind-status'), data: root.querySelector('.biosig-wind-data'), details: root.querySelector('details'), rows: root.querySelector('tbody'), refresh: root.querySelector('button')};
        ui.details.hidden = true;
        ui.refresh.addEventListener('click', function () { if (active) requestView(true, 0); });
        L.DomEvent.disableClickPropagation(root);
        L.DomEvent.disableScrollPropagation(root);
        return root;
      };
      if (container) {
        container.innerHTML = '';
        container.appendChild(build());
        container.hidden = false;
      } else {
        control = L.control({position: 'bottomright'});
        control.onAdd = build;
        control.addTo(map);
      }
    }
    function show(result, fromCache) {
      if (!active || destroyed) return;
      clearData();
      for (const point of result.points) {
        const icon = L.divIcon({className: 'biosig-wind-marker', html: arrowHTML(point, false), iconSize: [46, 54], iconAnchor: [23, 27]});
        L.marker([point.latitude, point.longitude], {pane: paneName, icon, interactive: false, keyboard: false, title: describe(point)}).addTo(group);
      }
      const central = result.points.find(point => point.requestIndex === 0) || result.points[0];
      const time = formatEcuadorTime(result.timeMin) + (result.timeMin === result.timeMax ? '' : ' – ' + formatEcuadorTime(result.timeMax));
      ui.data.innerHTML = '<div class="biosig-wind-central">' + arrowHTML(central, true) + '<span>' + (central.requestIndex === 0 ? 'Celda cercana al centro' : 'Primera celda disponible') + '<br><span class="biosig-wind-direction">' + (central.speed === 0 ? 'Calma' : 'Viene de ' + cardinal(central.from) + ' (' + decimal(central.from) + '°)') + '</span></span></div><p class="biosig-wind-time">Hora del modelo: <strong>' + escape(time) + '</strong><br>Ecuador continental (UTC−5)</p>';
      ui.details.hidden = false;
      ui.rows.innerHTML = result.points.map(point => '<tr><td>' + point.latitude.toFixed(3) + ' / ' + point.longitude.toFixed(3) + '</td><td>' + escape(decimal(point.speed)) + '</td><td>' + (point.speed === 0 ? 'Calma' : cardinal(point.from) + ' · ' + escape(decimal(point.from)) + '°') + '</td></tr>').join('');
      let message = result.points.length + (result.points.length === 1 ? ' celda del modelo' : ' celdas del modelo') + ' · velocidades en km/h.';
      if (result.omitted) message += ' ' + result.omitted + (result.omitted === 1 ? ' punto sin datos válidos.' : ' puntos sin datos válidos.');
      report(message, result.omitted ? 'partial' : 'ready', {count: result.points.length, requestedCount: result.requestedCount, fromCache, time: result.timeMax});
    }
    async function fetchView(points, key, token) {
      if (!active || destroyed || token !== revision) return;
      if (typeof fetchImpl !== 'function') { report('Este navegador no puede consultar el servicio de viento.', 'error'); return; }
      lastRequestAt = clock.now();
      const controller = new AbortController();
      const request = {controller, timeout: null, timedOut: false};
      pending = request;
      request.timeout = clock.setTimeout(function () { request.timedOut = true; controller.abort(); }, TIMEOUT_MS);
      report('Consultando el viento de esta vista…', 'loading');
      try {
        const response = await fetchImpl(buildURL(points), {signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer', headers: {Accept: 'application/json'}});
        if (!active || destroyed || token !== revision) return;
        if (controller.signal.aborted) throw new Error('Se interrumpió la consulta de viento.');
        if (!response.ok) {
          const error = new Error(response.status === 429 ? 'El servicio alcanzó su límite temporal. Inténtalo de nuevo más tarde.' : 'El servicio de viento no está disponible ahora. Inténtalo de nuevo.');
          throw error;
        }
        const payload = await response.json();
        if (!active || destroyed || token !== revision) return;
        if (controller.signal.aborted) throw new Error('Se interrumpió la consulta de viento.');
        const result = parseWindResponse(payload, points);
        cache.delete(key); cache.set(key, {savedAt: clock.now(), result});
        while (cache.size > 8) cache.delete(cache.keys().next().value);
        show(result, false);
      } catch (error) {
        if (!active || destroyed || token !== revision) return;
        clearData();
        const message = request.timedOut ? 'La consulta de viento tardó demasiado. Puedes volver a intentarlo.' : error.name === 'AbortError' ? 'Se interrumpió la consulta de viento. Puedes volver a intentarlo.' : error instanceof TypeError ? 'No se pudo conectar con Open-Meteo. Revisa tu conexión e inténtalo de nuevo.' : error.message || 'No se pudo obtener el viento de esta vista.';
        report(message, 'error');
      } finally {
        clock.clearTimeout(request.timeout);
        if (pending === request) pending = null;
      }
    }
    function requestView(force, debounce) {
      if (!active || destroyed) return Promise.resolve();
      invalidate();
      const token = revision;
      const points = makeGrid(map.getBounds());
      clearData();
      if (!points.length) { report('Sitúa el mapa sobre el Ecuador continental y su litoral para consultar el viento.', 'outside'); return Promise.resolve(); }
      const key = points.map(point => point.latitude + ',' + point.longitude).join(';');
      const cached = cache.get(key);
      if (!force && cached && clock.now() - cached.savedAt < CACHE_MS) { show(cached.result, true); return Promise.resolve(); }
      const delay = Math.max(debounce || 0, REQUEST_GAP_MS - (clock.now() - lastRequestAt));
      if (delay > 0) {
        report(delay > DEBOUNCE_MS ? 'La vista cambió. La consulta de viento se realizará en unos segundos.' : 'Preparando el viento de esta vista…', 'waiting');
        scheduled = clock.setTimeout(function () { scheduled = null; void fetchView(points, key, token); }, delay);
        return Promise.resolve();
      }
      return fetchView(points, key, token);
    }
    function moved() { if (active) void requestView(false, DEBOUNCE_MS); }
    map.on('moveend', moved);
    function activate() {
      if (destroyed) return Promise.resolve();
      if (!active) {
        active = true;
        const pane = map.getPane(paneName) || map.createPane(paneName);
        pane.style.zIndex = '450'; pane.style.pointerEvents = 'none';
        group.addTo(map); makeControl();
        if (map.attributionControl) { map.attributionControl.addAttribution(ATTRIBUTION); attributionAdded = true; }
      }
      return requestView(false, 0);
    }
    function deactivate() {
      active = false;
      invalidate(); clearData();
      if (map.hasLayer(group)) map.removeLayer(group);
      if (control) { control.remove(); control = null; }
      if (container) { container.innerHTML = ''; container.hidden = true; }
      ui = null;
      if (attributionAdded && map.attributionControl) { map.attributionControl.removeAttribution(ATTRIBUTION); attributionAdded = false; }
    }
    function destroy() {
      deactivate(); destroyed = true; cache.clear(); map.off('moveend', moved);
    }
    return Object.freeze({activate, deactivate, destroy});
  }
  global.BioSIGWind = Object.freeze({create, utils: Object.freeze({COVERAGE, makeGrid, buildURL, parseWindResponse, towardBearing, formatEcuadorTime})});
})(window);
