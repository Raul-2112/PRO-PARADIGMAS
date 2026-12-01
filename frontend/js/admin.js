// Panel de administración de la base de conocimiento (RF13).
// CRUD contra /api/admin/enfermedades y /api/admin/sintomas.
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const NOMBRE_SISTEMA = {
  infecciosas: 'Infecciosas y tropicales', respiratorio: 'Respiratorio', digestivo: 'Digestivo', piel: 'Piel',
  cardiovascular: 'Cardiovascular', neurologico: 'Neurológico', endocrino: 'Endocrino y metabólico',
  musculoesqueletico: 'Musculoesquelético', orl_ojos: 'Ojos, oídos, nariz y garganta', urinario: 'Urinario y renal',
  mujer: 'Salud de la mujer', pediatria: 'Pediatría', salud_mental: 'Salud mental', alergias_intox: 'Alergias e intoxicaciones',
};

let enfermedades = [];
let sintomas = [];

function el(tag, props = {}, ...hijos) {
  const e = document.createElement(tag);
  Object.assign(e, props);
  for (const h of hijos) e.append(h);
  return e;
}
function mensaje(nodo, texto, ok) {
  nodo.textContent = texto;
  nodo.className = ok ? 'msg-ok' : 'msg-error';
}

// ------------------------------------------------------------------ pestañas
$$('[role="tab"]').forEach((b) => {
  b.onclick = () => {
    $$('[role="tab"]').forEach((x) => x.setAttribute('aria-selected', x === b));
    $$('.tab').forEach((t) => t.classList.toggle('oculto', t.id !== b.dataset.tab));
  };
});

// ------------------------------------------------------------------ carga
async function cargar() {
  const [res, enfs, sints] = await Promise.all([Api.admin.resumen(), Api.admin.enfermedades(), Api.admin.sintomas()]);
  enfermedades = enfs.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  sintomas = sints.sort((a, b) => a.etiqueta.localeCompare(b.etiqueta, 'es'));
  pintarResumen(res);
  llenarSelects(res);
  pintarEnfermedades();
  pintarSintomas();
}

function pintarResumen(r) {
  const cont = $('#resumen');
  cont.innerHTML = '';
  const datos = [
    ['Enfermedades', r.enfermedades, `${r.enfermedades_custom} agregadas en el panel`],
    ['Síntomas', r.sintomas, `${r.sintomas_custom} agregados en el panel`],
    ['Señales de alarma', r.alarmas, 'reglas de emergencia'],
    ['Sistemas', r.por_sistema.length, 'del cuerpo'],
  ];
  for (const [t, n, sub] of datos) {
    cont.append(el('div', { className: 'dato' }, el('b', { textContent: n }), t, el('div', { className: 'ayuda', textContent: sub })));
  }
}

function llenarSelects(r) {
  const fs = $('#f-sistema'), ss = $('#sel-sistema'), fz = $('#f-zona'), sz = $('#sel-zona');
  if (ss.options.length) return;
  for (const s of r.sistemas) {
    const n = r.por_sistema.find((x) => x.sistema === s)?.enfermedades ?? 0;
    fs.add(new Option(`${NOMBRE_SISTEMA[s] || s} (${n})`, s));
    ss.add(new Option(NOMBRE_SISTEMA[s] || s, s));
  }
  for (const z of r.zonas) { fz.add(new Option(z, z)); sz.add(new Option(z, z)); }
}

// ------------------------------------------------------------------ enfermedades
function sinTildes(t) { return t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

function pintarEnfermedades() {
  const q = sinTildes($('#f-texto').value);
  const sis = $('#f-sistema').value, grav = $('#f-gravedad').value;
  const lista = enfermedades.filter((e) =>
    (!sis || e.sistema === sis) && (!grav || e.gravedad === grav) &&
    (!q || sinTildes(`${e.nombre} ${e.id} ${e.cie10}`).includes(q)));
  const tb = $('#tbody-enf');
  tb.innerHTML = '';
  for (const e of lista) {
    const tr = el('tr');
    const nombre = el('td', {}, el('button', { className: 'enlace', textContent: e.nombre, onclick: () => verEnfermedad(e, tr) }));
    if (e.custom) nombre.append(' ', el('span', { className: 'etiqueta custom', textContent: 'panel' }));
    const acc = el('td');
    if (e.custom) acc.append(el('button', { className: 'enlace', textContent: 'Borrar', onclick: () => borrarEnfermedad(e) }));
    tr.append(nombre, el('td', { textContent: e.cie10 }), el('td', { textContent: NOMBRE_SISTEMA[e.sistema] || e.sistema }),
      el('td', { textContent: e.gravedad }), el('td', { textContent: e.prevalencia }),
      el('td', { textContent: e.sintomas.length }), acc);
    tb.append(tr);
  }
  $('#conteo-enf').textContent = `${lista.length} de ${enfermedades.length} enfermedades.`;
}
['#f-texto', '#f-sistema', '#f-gravedad'].forEach((s) => $(s).addEventListener('input', pintarEnfermedades));

function verEnfermedad(e, tr) {
  $$('#tbody-enf tr').forEach((x) => x.classList.remove('sel'));
  tr.classList.add('sel');
  const d = $('#detalle-enf');
  d.innerHTML = '';
  d.append(el('h3', { textContent: `${e.nombre} (${e.cie10})` }));
  const t = el('table', { className: 'tabla' });
  t.append(el('tr', {}, el('th', { textContent: 'Síntoma' }), el('th', { textContent: 'MB (presente)' }), el('th', { textContent: 'MD (ausente)' })));
  for (const s of [...e.sintomas].sort((a, b) => b.mb - a.mb)) {
    t.append(el('tr', {}, el('td', { textContent: s.etiqueta }), el('td', { textContent: s.mb }), el('td', { textContent: s.md })));
  }
  d.append(t);
  const lista = (titulo, items) => {
    if (!items.length) return;
    d.append(el('h4', { textContent: titulo }));
    const ul = el('ul');
    for (const i of items) ul.append(el('li', { textContent: i }));
    d.append(ul);
  };
  lista('Contexto del paciente', e.contexto.map((c) => `${c.condicion} → ${c.efecto}`));
  lista('Exámenes', e.examenes);
  lista('Especialista', [e.especialista]);
  lista('Recomendaciones', e.recomendaciones);
  lista('Fuentes', e.fuentes);
  d.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

async function borrarEnfermedad(e) {
  if (!confirm(`¿Borrar "${e.nombre}"? No se puede deshacer.`)) return;
  try { await Api.admin.borrarEnfermedad(e.id); await cargar(); $('#detalle-enf').innerHTML = ''; }
  catch (err) { alert(err.message); }
}

// ------------------------------------------------------------------ síntomas
function pintarSintomas() {
  const q = sinTildes($('#f-sint').value), z = $('#f-zona').value;
  const tb = $('#tbody-sint');
  tb.innerHTML = '';
  for (const s of sintomas.filter((s) => (!z || s.zona === z) && (!q || sinTildes(`${s.etiqueta} ${s.id}`).includes(q)))) {
    const acc = el('td');
    if (s.custom) acc.append(el('button', { className: 'enlace', textContent: 'Borrar', onclick: () => borrarSintoma(s) }));
    const id = el('td', { textContent: s.id });
    if (s.custom) id.append(' ', el('span', { className: 'etiqueta custom', textContent: 'panel' }));
    tb.append(el('tr', {}, id, el('td', { textContent: s.etiqueta }), el('td', { textContent: s.pregunta }),
      el('td', { textContent: s.zona }), el('td', { textContent: s.usos }), acc));
  }
  const dl = $('#lista-sintomas');
  dl.innerHTML = '';
  for (const s of sintomas) dl.append(el('option', { value: s.id, label: s.etiqueta }));
}
['#f-sint', '#f-zona'].forEach((s) => $(s).addEventListener('input', pintarSintomas));

async function borrarSintoma(s) {
  if (!confirm(`¿Borrar el síntoma "${s.etiqueta}"?`)) return;
  try { await Api.admin.borrarSintoma(s.id); await cargar(); }
  catch (err) { alert(err.message); }
}

// ------------------------------------------------------------------ formularios
function filaSintoma() {
  const fila = el('div', { className: 'fila-sintoma' },
    el('input', { placeholder: 'id del síntoma (ej.: fiebre)', required: true, className: 's-id' }),
    el('input', { type: 'number', min: 0, max: 1, step: 0.05, value: 0.4, required: true, className: 's-mb', title: 'MB' }),
    el('input', { type: 'number', min: 0, max: 1, step: 0.05, value: 0.1, required: true, className: 's-md', title: 'MD' }),
    el('button', { type: 'button', className: 'secundario', textContent: '✕', title: 'Quitar', onclick: () => fila.remove() }));
  fila.querySelector('.s-id').setAttribute('list', 'lista-sintomas');
  $('#filas-sintomas').append(fila);
}
$('#btn-mas-sintoma').onclick = filaSintoma;
for (let i = 0; i < 4; i++) filaSintoma();

const lineas = (t) => t.split('\n').map((x) => x.trim()).filter(Boolean);

$('#form-enf').onsubmit = async (ev) => {
  ev.preventDefault();
  const f = ev.target;
  const d = {
    id: f.elements['id'].value.trim(), cie10: f.cie10.value.trim(), nombre: f.nombre.value.trim(),
    sistema: f.sistema.value, gravedad: f.gravedad.value, prevalencia: f.prevalencia.value,
    sintomas: [...$$('#filas-sintomas .fila-sintoma')].map((r) => ({
      id: r.querySelector('.s-id').value.trim(),
      mb: Number(r.querySelector('.s-mb').value),
      md: Number(r.querySelector('.s-md').value),
    })),
    examenes: lineas(f.examenes.value), especialista: f.especialista.value.trim(),
    recomendaciones: lineas(f.recomendaciones.value), fuente: f.fuente.value.trim(),
  };
  try {
    await Api.admin.crearEnfermedad(d);
    mensaje($('#msg-enf'), `Enfermedad "${d.nombre}" guardada. Ya la usa el motor en las nuevas consultas.`, true);
    f.reset();
    $('#filas-sintomas').innerHTML = '';
    for (let i = 0; i < 4; i++) filaSintoma();
    await cargar();
  } catch (err) { mensaje($('#msg-enf'), err.message, false); }
};

$('#form-sint').onsubmit = async (ev) => {
  ev.preventDefault();
  const f = ev.target;
  const d = {
    id: f.elements['id'].value.trim(), etiqueta: f.etiqueta.value.trim(), pregunta: f.pregunta.value.trim(),
    zona: f.zona.value, sinonimos: f.sinonimos.value.split(',').map((x) => x.trim()).filter(Boolean),
  };
  try {
    await Api.admin.crearSintoma(d);
    mensaje($('#msg-sint'), `Síntoma "${d.etiqueta}" guardado.`, true);
    f.reset();
    await cargar();
  } catch (err) { mensaje($('#msg-sint'), err.message, false); }
};

cargar().catch((e) => { $('#resumen').textContent = 'No pude conectar con el servidor: ' + e.message; });
