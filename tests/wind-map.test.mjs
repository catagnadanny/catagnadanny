import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {htmlDocument} from './lesson-dom.mjs';

const source = fs.readFileSync(new URL('../map/wind-map.js', import.meta.url), 'utf8');
const localBounds = {south: -2.86, north: -2.82, west: -79.25, east: -79.21};
const epoch = Date.UTC(2026, 11, 7, 0, 30) / 1000;
const asPlain = value => JSON.parse(JSON.stringify(value));
const tick = () => new Promise(resolve => setImmediate(resolve));

function clockFixture() {
  let now = 1000000, next = 0;
  const timers = new Map();
  return {
    now: () => now,
    setTimeout(fn, delay) { const id = ++next; timers.set(id, {fn, due: now + delay}); return id; },
    clearTimeout(id) { timers.delete(id); },
    advance(ms) {
      const destination = now + ms;
      for (;;) {
        const entry = [...timers].filter(([, timer]) => timer.due <= destination).sort((a, b) => a[1].due - b[1].due)[0];
        if (!entry) break;
        const [id, timer] = entry; timers.delete(id); now = timer.due; timer.fn();
      }
      now = destination;
    },
    timers
  };
}

function record(latitude = -2.84, longitude = -79.23, overrides = {}) {
  return {
    latitude, longitude,
    current_units: {time: 'unixtime', interval: 'seconds', wind_speed_10m: 'km/h', wind_direction_10m: '°'},
    current: {time: epoch, interval: 900, wind_speed_10m: 9.5, wind_direction_10m: 80},
    ...overrides
  };
}

function responseFor(url) {
  const request = new URL(url), lats = request.searchParams.get('latitude').split(',').map(Number), lons = request.searchParams.get('longitude').split(',').map(Number);
  const rows = lats.map((lat, i) => record(lat + .002, lons[i] - .002, {location_id: i}));
  return {ok: true, status: 200, json: async () => rows.length === 1 ? rows[0] : rows};
}

function fixture(fetchOverride, {external = false} = {}) {
  const document = htmlDocument('<main id="map"></main>');
  const container = document.getElementById('map'), layers = new Set(), panes = new Map(), listeners = new Map(), credits = new Set();
  const groups = [], controls = [], calls = [], statuses = [], clock = clockFixture();
  const map = {
    bounds: {...localBounds}, getBounds() { return this.bounds; }, getContainer() { return container; },
    getPane(name) { return panes.get(name); }, createPane(name) { const pane = {style: {}}; panes.set(name, pane); return pane; },
    on(type, fn) { if (!listeners.has(type)) listeners.set(type, new Set()); listeners.get(type).add(fn); },
    off(type, fn) { listeners.get(type)?.delete(fn); },
    fire(type) { for (const fn of listeners.get(type) || []) fn(); },
    hasLayer(layer) { return layers.has(layer); }, removeLayer(layer) { layers.delete(layer); },
    attributionControl: {addAttribution(text) { credits.add(text); }, removeAttribution(text) { credits.delete(text); }}
  };
  const L = {
    layerGroup() { const group = {markers: [], addTo() { layers.add(this); return this; }, clearLayers() { this.markers.length = 0; }}; groups.push(group); return group; },
    marker(latlng, options) { return {latlng, options, addTo(group) { group.markers.push(this); return this; }}; },
    divIcon(options) { return options; },
    control(options) {
      const control = {options, addTo() { this.element = this.onAdd(map); container.appendChild(this.element); return this; }, remove() { container.childNodes = container.childNodes.filter(node => node !== this.element); }};
      controls.push(control); return control;
    },
    DomEvent: {disableClickPropagation() {}, disableScrollPropagation() {}}
  };
  const fetchImpl = (...args) => { calls.push(args); return fetchOverride ? fetchOverride(...args) : Promise.resolve(responseFor(args[0])); };
  const window = {document, fetch: fetchImpl, setTimeout, clearTimeout};
  vm.runInNewContext(source, {window, URL, URLSearchParams, Intl, Date, AbortController, TypeError, Error, console});
  const externalContainer = external ? document.createElement('div') : null;
  if (externalContainer) { externalContainer.setAttribute('id', 'wind-details'); document.appendChild(externalContainer); }
  const wind = window.BioSIGWind.create({L, map, clock, fetchImpl, container: externalContainer, onStatus: (message, detail) => statuses.push({message, ...detail})});
  return {wind, utils: window.BioSIGWind.utils, map, document, container, externalContainer, groups, controls, calls, statuses, credits, panes, layers, listeners, clock};
}

const utils = fixture().utils;

test('Las flechas convierten dirección meteorológica de origen a destino, sin confundir norte y sur', () => {
  assert.deepEqual([0, 90, 180, 270, 360].map(utils.towardBearing), [180, 270, 0, 90, 180]);
  for (const invalid of [null, undefined, NaN, -1, 361, '90']) assert.throws(() => utils.towardBearing(invalid));
});

test('La consulta cubre la vista continental/litoral con un límite de puntos y una celda local al acercar', () => {
  const grid = utils.makeGrid({south: -10, north: 10, west: -100, east: -70});
  assert.ok(grid.length <= 21 && grid.length > 1);
  assert.equal(new Set(grid.map(point => `${point.latitude},${point.longitude}`)).size, grid.length);
  for (const point of grid) {
    assert.ok(point.latitude >= -5.3 && point.latitude <= 1.8);
    assert.ok(point.longitude >= -82 && point.longitude <= -75.1);
  }
  assert.deepEqual(asPlain(utils.makeGrid(localBounds)), [{latitude: -2.84, longitude: -79.23}]);
  assert.equal(utils.makeGrid({south: 5, north: 6, west: 0, east: 1}).length, 0);
  assert.equal(utils.makeGrid({south: 1, north: 0, west: -80, east: -79}).length, 0);
  assert.equal(utils.makeGrid({south: NaN, north: 1, west: -80, east: -79}).length, 0);
  const url = new URL(utils.buildURL(grid));
  assert.equal(url.origin, 'https://api.open-meteo.com');
  assert.equal(url.searchParams.get('current'), 'wind_speed_10m,wind_direction_10m');
  assert.equal(url.searchParams.get('wind_speed_unit'), 'kmh');
  assert.equal(url.searchParams.get('timeformat'), 'unixtime');
  assert.equal(url.searchParams.get('timezone'), 'GMT');
  assert.equal(url.searchParams.get('cell_selection'), 'nearest');
  assert.equal(url.searchParams.has('apikey'), false);
  assert.throws(() => utils.buildURL([]));
  assert.throws(() => utils.buildURL([{latitude: -1, longitude: -91}]));
});

test('El parser conserva la celda real, distingue valores nulos y comunica respuestas parciales', () => {
  const requests = [{latitude: -2.84, longitude: -79.23}, {latitude: -2.9, longitude: -79.2}, {latitude: -2.7, longitude: -79.3}];
  const payload = [record(-2.8321, -79.2278), record(-2.9, -79.2, {location_id: 1, current: {time: epoch, wind_speed_10m: null, wind_direction_10m: 80}}), record(-2.7, -79.3, {location_id: 2, current: {time: epoch, wind_speed_10m: 0, wind_direction_10m: null}})];
  const result = utils.parseWindResponse(payload, requests);
  assert.equal(result.points.length, 2); assert.equal(result.omitted, 1);
  assert.equal(result.points[0].latitude, -2.8321); assert.equal(result.points[0].longitude, -79.2278);
  assert.equal(result.points[0].speed, 9.5); assert.equal(result.points[0].toward, 260);
  assert.equal(result.points[1].speed, 0); assert.equal(result.points[1].toward, null);
  const duplicate = utils.parseWindResponse([record(), record(-2.84, -79.23, {location_id: 1})], requests.slice(0, 2));
  assert.equal(duplicate.points.length, 1); assert.equal(duplicate.duplicateCells, 1); assert.equal(duplicate.omitted, 0);
  const wrongUnit = record(); wrongUnit.current_units.wind_speed_10m = 'm/s';
  assert.throws(() => utils.parseWindResponse(wrongUnit, [requests[0]]), /válidos/);
  assert.throws(() => utils.parseWindResponse(record(0, 0), [requests[0]]), /válidos/);
  assert.throws(() => utils.parseWindResponse({error: true, reason: '<script>bad</script>'}, [requests[0]]), /proveedor/);
  for (const invalid of [null, -2, '9.5', NaN]) {
    const item = record(); item.current.wind_speed_10m = invalid;
    assert.throws(() => utils.parseWindResponse(item, [requests[0]]));
  }
});

test('La hora del modelo se presenta en Ecuador continental, incluso al cruzar el día UTC', () => {
  const time = utils.formatEcuadorTime(epoch);
  assert.match(time, /06\/12\/2026/); assert.match(time, /19:30/);
  assert.equal(utils.formatEcuadorTime(null), 'Hora no disponible');
});

test('Solo activar consulta datos; la capa muestra crédito, resolución y datos accesibles sin interceptar polígonos', async () => {
  const f = fixture();
  assert.equal(f.calls.length, 0); assert.equal(f.controls.length, 0);
  await f.wind.activate();
  assert.equal(f.calls.length, 1); assert.equal(f.groups[0].markers.length, 1);
  const marker = f.groups[0].markers[0];
  assert.equal(marker.latlng[0], -2.838); assert.equal(marker.options.interactive, false); assert.equal(marker.options.keyboard, false);
  assert.match(marker.options.icon.html, /rotate\(260deg\)/);
  assert.equal(f.panes.get('biosig-wind-pane').style.pointerEvents, 'none');
  assert.equal(f.calls[0][1].credentials, 'omit'); assert.equal(f.calls[0][1].referrerPolicy, 'no-referrer');
  assert.equal(f.statuses.at(-1).state, 'ready');
  assert.match(f.container.textContent, /no estaciones/); assert.match(f.container.textContent, /Acercar el mapa no aumenta/);
  assert.match(f.container.textContent, /hacia donde se mueve/); assert.match(f.container.textContent, /UTC−5/);
  assert.ok(f.container.querySelector('a[href="https://creativecommons.org/licenses/by/4.0/"]'));
  assert.equal(f.container.querySelectorAll('tbody tr').length, 1);
  assert.equal(f.container.querySelector('[role="status"]').getAttribute('aria-live'), 'polite');
  assert.equal(f.credits.size, 1);
  f.wind.deactivate();
  assert.equal(f.layers.size, 0); assert.equal(f.credits.size, 0); assert.equal(f.container.querySelector('.biosig-wind-legend'), null);
  assert.equal(f.clock.timers.size, 0);
});

test('El caché evita consultas repetidas y moveend espera el intervalo mínimo sin conexiones periódicas', async () => {
  const f = fixture();
  await f.wind.activate(); f.wind.deactivate(); await f.wind.activate();
  assert.equal(f.calls.length, 1); assert.equal(f.statuses.at(-1).fromCache, true);
  f.map.bounds = {south: -1.1, north: -1, west: -78.5, east: -78.4}; f.map.fire('moveend');
  f.clock.advance(14999); await tick(); assert.equal(f.calls.length, 1);
  f.clock.advance(1); await tick(); assert.equal(f.calls.length, 2); assert.equal(f.statuses.at(-1).state, 'ready');
  f.clock.advance(600000); await tick(); assert.equal(f.calls.length, 2, 'Sin polling aunque el caché caduque');
  f.map.fire('moveend'); f.clock.advance(649); await tick(); assert.equal(f.calls.length, 2);
  f.clock.advance(1); await tick(); assert.equal(f.calls.length, 3);
  f.wind.destroy();
  assert.equal(f.listeners.get('moveend').size, 0); assert.equal(f.clock.timers.size, 0);
  await f.wind.activate(); assert.equal(f.calls.length, 3, 'Un módulo destruido no se reactiva');
});

test('La desactivación aborta y una respuesta atrasada no recupera flechas ni altera el estado del nuevo fondo', async () => {
  let resolveFetch;
  const f = fixture(() => new Promise(resolve => { resolveFetch = resolve; }));
  const activation = f.wind.activate();
  assert.equal(f.calls.length, 1);
  const signal = f.calls[0][1].signal, statusCount = f.statuses.length;
  f.wind.deactivate(); assert.equal(signal.aborted, true);
  resolveFetch(responseFor(f.calls[0][0])); await activation;
  assert.equal(f.groups[0].markers.length, 0); assert.equal(f.layers.size, 0);
  assert.equal(f.statuses.length, statusCount, 'Ningún callback tras cambiar de fondo');
  assert.equal(f.clock.timers.size, 0);
});

test('Una vista posterior gana aunque el proveedor termine la solicitud anterior fuera de orden', async () => {
  const resolvers = [];
  const f = fixture((url) => new Promise(resolve => resolvers.push(() => resolve(responseFor(url)))));
  const first = f.wind.activate();
  f.map.bounds = {south: -.3, north: -.2, west: -78.6, east: -78.5}; f.map.fire('moveend');
  assert.equal(f.calls[0][1].signal.aborted, true);
  f.clock.advance(15000); assert.equal(f.calls.length, 2);
  resolvers[1](); await tick();
  const lastStatus = f.statuses.at(-1), marker = asPlain(f.groups[0].markers[0].latlng);
  resolvers[0](); await first;
  assert.deepEqual(asPlain(f.groups[0].markers[0].latlng), marker);
  assert.equal(f.statuses.at(-1), lastStatus);
  assert.equal(marker[0], -.248);
  f.wind.destroy();
});

test('Los fallos reales y vistas fuera del ámbito quedan explícitos sin sustituir datos por valores simulados', async () => {
  const f = fixture(async () => ({ok: false, status: 429}));
  await f.wind.activate();
  assert.equal(f.statuses.at(-1).state, 'error'); assert.match(f.statuses.at(-1).message, /límite temporal/);
  assert.equal(f.groups[0].markers.length, 0); assert.equal(f.container.querySelector('tbody').children.length, 0);
  f.map.bounds = {south: -1, north: 1, west: -91, east: -89}; f.map.fire('moveend');
  assert.equal(f.statuses.at(-1).state, 'outside'); f.clock.advance(60000); await tick(); assert.equal(f.calls.length, 1);
  f.wind.destroy();
});


test('El contenedor externo muestra la tarjeta fuera del mapa y se vacía al desactivar sin perder atribución', async () => {
  const f = fixture(undefined, {external: true});
  assert.equal(f.externalContainer.hidden, true); assert.equal(f.calls.length, 0);
  await f.wind.activate();
  assert.equal(f.externalContainer.hidden, false); assert.equal(f.controls.length, 0);
  assert.equal(f.container.querySelector('.biosig-wind-legend'), null);
  assert.ok(f.externalContainer.querySelector('.biosig-wind-external'));
  assert.ok(f.externalContainer.querySelector('details .biosig-wind-explanation'));
  assert.match(f.externalContainer.textContent, /Hora del modelo/);
  assert.ok(f.externalContainer.querySelector('a[href="https://open-meteo.com/"]'));
  assert.equal(f.externalContainer.querySelector('details').hasAttribute('open'), false);
  f.externalContainer.querySelector('button').click();
  assert.equal(f.calls.length, 1, 'Actualizar también respeta el intervalo entre consultas');
  f.clock.advance(15000); await tick(); assert.equal(f.calls.length, 2);
  f.wind.deactivate();
  assert.equal(f.externalContainer.hidden, true); assert.equal(f.externalContainer.textContent, '');
  await f.wind.activate();
  assert.equal(f.externalContainer.hidden, false); assert.equal(f.calls.length, 2);
  f.wind.destroy();
});

test('Un tiempo de espera agotado informa el error y no dibuja datos de una respuesta ya abortada', async () => {
  let resolveFetch;
  const f = fixture(() => new Promise(resolve => { resolveFetch = resolve; }));
  const activation = f.wind.activate();
  f.clock.advance(15000);
  assert.equal(f.calls[0][1].signal.aborted, true);
  resolveFetch(responseFor(f.calls[0][0])); await activation;
  assert.equal(f.statuses.at(-1).state, 'error'); assert.match(f.statuses.at(-1).message, /tardó demasiado/);
  assert.equal(f.groups[0].markers.length, 0);
  f.wind.destroy();
});
