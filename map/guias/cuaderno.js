'use strict';

(async function abrirCuaderno() {
  const guide = document.querySelector('[data-guide-id]');
  const id = guide?.dataset.guideId;
  if (!['2A', '2B', '3A', '3B'].includes(id)) return;
  const content = document.querySelector('#guide-content');
  const element = (tag, text = '') => Object.assign(document.createElement(tag), {textContent: text});
  const panel = element('section');
  panel.className = 'draft-panel';
  const status = element('p', 'Abriendo el borrador…');
  status.setAttribute('role', 'status');
  const save = element('button', 'Guardar borrador');
  save.type = 'button';
  panel.append(element('h2', 'Tu borrador'), element('p',
    'Escribe las respuestas en esta página. Puedes pegar referencias en los campos de fuentes y enlaces. Al guardar, las respuestas y los adjuntos quedan en este navegador y dispositivo. En un equipo compartido, otras personas que usen este perfil podrán abrirlos.'), save, status);
  content.prepend(panel);
  let db;
  let values = {};
  let files = new Map();
  let storedKeys = new Set();
  let revision = 0;
  let savedRevision = 0;
  let saving = false;
  let version = 0;
  let restoreFailed = false;
  function changed() {
    revision++;
    status.textContent = restoreFailed ? 'Edición disponible. El guardado está deshabilitado en este navegador.' : 'Tienes cambios pendientes de guardar.';
  }
  window.addEventListener('beforeunload', event => {
    if (revision !== savedRevision) { event.preventDefault(); event.returnValue = ''; }
  });
  function result(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  save.disabled = true;
  try {
    const open = indexedDB.open('biosig-cuadernos', 1);
    open.onupgradeneeded = () => {
      open.result.createObjectStore('guides');
      open.result.createObjectStore('files');
    };
    db = await result(open);
    const draft = await result(db.transaction('guides').objectStore('guides').get(id));
    values = draft?.values || {};
    version = draft?.version || 0;
    if (draft?.attachments?.length) {
      const store = db.transaction('files').objectStore('files');
      files = new Map(await Promise.all(draft.attachments.map(async key => [key, await result(store.get(key))])));
      storedKeys = new Set(files.keys());
    }
    status.textContent = draft ? 'Borrador recuperado de este navegador.' : 'Puedes comenzar tu guía.';
    save.disabled = false;
  } catch {
    restoreFailed = true;
    status.textContent = 'El almacenamiento local no está disponible. Puedes completar e imprimir la guía.';
  }
  const activeKeys = new Set();
  function field(container, key, label, sources = false, rows = 3) {
    activeKeys.add(key);
    const input = element('textarea');
    input.dataset.field = key;
    input.rows = rows;
    input.setAttribute('aria-label', label);
    input.value = values[key] || '';
    input.placeholder = sources ? 'Fuente o enlace' : 'Escribe aquí';
    const printed = element('span', input.value);
    printed.className = 'draft-print';
    if (!sources) {
      function block(event) {
        event.preventDefault();
        status.textContent = 'Escribe la respuesta directamente. Puedes pegar referencias en los campos de fuentes.';
        input.setCustomValidity('');
      }
      input.addEventListener('paste', block);
      input.addEventListener('drop', block);
      input.addEventListener('beforeinput', event => {
        if (/^insertFrom(Paste|Drop)/.test(event.inputType)) block(event);
      });
    }
    input.addEventListener('input', () => {
      values[key] = input.value;
      printed.textContent = input.value;
      changed();
    });
    container.append(input, printed);
  }
  for (const paragraph of content.querySelectorAll('p')) {
    if (paragraph.textContent.trim() === '[Completar]') {
      const heading = paragraph.previousElementSibling;
      paragraph.replaceChildren();
      field(paragraph, heading.id, heading.textContent, heading.id.startsWith('fuentes'), 5);
    } else if (/^Respuesta (inicial|final): _/.test(paragraph.textContent)) {
      const label = paragraph.textContent.split(':')[0];
      paragraph.textContent = label;
      field(paragraph, label, label);
    }
  }
  const questions = content.querySelector('#preguntas-de-analisis-espacial').nextElementSibling;
  [...questions.querySelectorAll('li')].forEach((li, i) => field(li, 'pregunta-'+i, li.textContent));
  const exit = content.querySelector('#pregunta-de-salida')?.nextElementSibling;
  if (exit) field(exit, 'salida', exit.textContent);
  let matrixIndex = 0;
  for (const table of content.querySelectorAll('table')) {
    const body = table.tBodies[0];
    if (!body || ![...body.querySelectorAll('td')].some(cell => /^(Completar)?$/.test(cell.textContent.trim()))) continue;
    // Keep the original identifiers when a guide moves a matrix to another step.
    const firstHeader = table.tHead.rows[0].cells[0].textContent;
    const stableKeys = {
      'Área/código': 'matriz-1', 'Documento/emisor/fecha': 'matriz-2',
      'Variable': 'matriz-0', 'Área y estrategia': 'matriz-3',
      'Área y cobertura': 'mapbiomas-comparacion',
      'Actor y sector': 'participacion', 'Acción': 'matriz-3'
    };
    const original = 'matriz-'+matrixIndex++;
    const key = ['3A','3B'].includes(id) ? stableKeys[firstHeader] || original : original;
    const headers = [...table.tHead.rows[0].cells].map(cell => cell.textContent);
    const template = body.rows[0].cloneNode(true);
    function activate(row, index) {
      [...row.cells].forEach((cell, col) => {
        if (!/^(Completar)?$/.test(cell.textContent.trim())) return;
        const label = headers[col];
        cell.replaceChildren();
        field(cell, key+'-'+index+'-'+col, label+' · fila '+(index+1), /fuente|referencia|enlace|documento\/emisor/i.test(label), 2);
      });
    }
    function addRow() {
      const row = template.cloneNode(true);
      for (const cell of row.cells) cell.textContent = '';
      body.append(row);
      activate(row, body.rows.length-1);
    }
    [...body.rows].forEach(activate);
    const countKey = key+'-filas';
    while (body.rows.length < (values[countKey] || 0)) addRow();
    const add = element('button', 'Añadir fila');
    add.className = 'draft-action'; add.type = 'button';
    add.onclick = () => { addRow(); values[countKey] = body.rows.length; changed(); body.lastElementChild.querySelector('textarea')?.focus(); };
    table.parentElement.after(add);
  }
  // Keep retired free-text responses accessible to students resuming older drafts.
  const oldEntries = Object.entries(values).filter(([key,value]) =>
    !activeKeys.has(key) && typeof value === 'string' && value.trim());
  if (oldEntries.length) {
    const previous = element('details');
    previous.append(element('summary','Respuestas de tu guía anterior'));
    for (const [key] of oldEntries) {
      const label = key.replaceAll('-', ' ');
      const item = element('label', label);
      field(item, key, label);
      previous.append(item);
    }
    content.append(previous);
  }
  function revealOptional() {
    const target = document.getElementById(location.hash.slice(1));
    const section = target?.closest('details.guide-optional');
    if (section) section.open = true;
  }
  revealOptional();
  window.addEventListener('hashchange', revealOptional);
  let closedForPrint = [];
  window.addEventListener('beforeprint', () => {
    closedForPrint = [...content.querySelectorAll('details:not([open])')];
    for (const section of closedForPrint) section.open = true;
  });
  window.addEventListener('afterprint', () => {
    for (const section of closedForPrint) section.open = false;
  });
  const attachments = element('section');
  const label = element('label', 'Adjuntar evidencias');
  const picker = element('input');
  picker.type = 'file'; picker.multiple = true;
  label.append(picker);
  const list = element('ul');
  attachments.append(label, list);
  content.querySelector('#fuentes-y-archivos-de-evidencia').nextElementSibling.after(attachments);
  function showFiles() {
    list.replaceChildren();
    for (const [key, file] of files) {
      const item = element('li');
      const download = element('button', 'Descargar');
      download.onclick = () => {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(file); link.download = file.name; link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      };
      const remove = element('button', 'Quitar');
      remove.onclick = () => { files.delete(key); changed(); showFiles(); };
      item.append(element('span', file.name+' '), download, remove);
      list.append(item);
    }
  }
  picker.onchange = () => {
    for (const file of picker.files) files.set(id+'-'+crypto.randomUUID(), file);
    picker.value = ''; changed(); showFiles();
  };
  showFiles();
  const saveBottom = save.cloneNode(true);
  const bottomStatus = element('span');
  bottomStatus.setAttribute('role','status');
  attachments.append(saveBottom, bottomStatus);
  async function persist() {
    if (!db || saving || restoreFailed) return;
    saving = true; save.disabled = saveBottom.disabled = true;
    const snapshot = revision;
    const nextKeys = new Set(files.keys());
    let conflict = false;
    try {
      const tx = db.transaction(['guides','files'], 'readwrite');
      const guides = tx.objectStore('guides'), blobs = tx.objectStore('files');
      const current = guides.get(id);
      const payload = {version:version+1, values:{...values}, attachments:[...nextKeys]};
      const pending = new Map(files);
      current.onsuccess = () => {
        if ((current.result?.version || 0) !== version) { conflict = true; tx.abort(); return; }
        for (const key of storedKeys) if (!nextKeys.has(key)) blobs.delete(key);
        for (const [key,file] of pending) if (!storedKeys.has(key)) blobs.put(file,key);
        guides.put(payload,id);
      };
      await new Promise((resolve,reject) => { tx.oncomplete=resolve; tx.onabort=()=>reject(tx.error); });
      storedKeys = nextKeys; version++; savedRevision = snapshot;
      status.textContent = revision === snapshot ? 'Borrador y evidencias guardados en este navegador.' : 'Hay cambios posteriores pendientes de guardar.';
    } catch {
      status.textContent = conflict ? 'Otra pestaña guardó una versión más reciente. Conserva tus cambios mediante impresión antes de recargar.' : 'No se pudo guardar. Comprueba el espacio disponible o reduce los adjuntos y vuelve a intentarlo.';
    } finally {
      bottomStatus.textContent = status.textContent;
      saving = false; save.disabled = saveBottom.disabled = false;
    }
  }
  save.onclick = saveBottom.onclick = persist;
  const wordButton=document.getElementById('download-workbook');
  const wordStatus=document.getElementById('word-status');
  wordButton.disabled=false;
  wordButton.onclick=async () => {
    wordButton.disabled=true;
    wordStatus.textContent='Preparando tu cuaderno…';
    try {
      await downloadWorkbook(id,captureGuide(content),[...files.values()]);
      wordStatus.textContent='Cuaderno listo para descargar.';
    } catch {
      wordStatus.textContent='No se pudo preparar el Word. Tus respuestas siguen aquí. Vuelve a intentarlo.';
    } finally {
      wordButton.disabled=false;
    }
  };
})();
