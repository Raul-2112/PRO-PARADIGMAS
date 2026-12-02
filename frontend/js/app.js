// Máquina de estados de la consulta: cada respuesta del backend es un "paso".
// El navegador solo muestra, habla y escucha: toda decisión médica la toma Prolog.
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const NIVELES = {
  emergencia: 'Emergencia: llama al 123 o ve a urgencias ahora.',
  urgente: 'Urgente: busca atención médica antes de 24 horas.',
  cita_prioritaria: 'Cita prioritaria: pide una cita médica pronto.',
  autocuidado: 'Autocuidado en casa: vigila tus síntomas y consulta si empeoran.',
};
const VALORES = { si: 'Sí', no: 'No', nose: 'No sé' };
const SECCIONES = ['#sec-paciente', '#sec-sintomas', '#sec-pregunta', '#sec-emergencia', '#sec-resultado', '#sec-historial'];

const estado = {
  consultaId: null,
  paciente: null,
  ultimoPaso: null,
  catalogo: [],               // [{id, etiqueta, zona}]
  porId: {},                  // id -> {etiqueta, zona}
  seleccionados: new Set(),
  zonasVisibles: ['general'],
  seccionPrevia: null,
  estadoPrevioVisible: false,
  ocupado: false,
  modoVoz: false,
  generacion: 0,              // invalida diálogos de voz de una consulta anterior
};

// =================================================================== Avatar y mapa corporal
let avatar = null;
let mapa = null;
let prefAvatar = localStorage.getItem('medilog.avatar') === '2d' ? '2d' : '3d';
let prefEstilo = localStorage.getItem('medilog.estilo') === 'clay' ? 'clay' : 'voxel';

function montarAvatar() {
  const escena = $('#escena');
  const estadoActual = $('#panel-avatar').dataset.estado || 'saludo';
  if (avatar) avatar.destruir();
  avatar = null;
  if (prefAvatar === '3d') {
    const impl3d = prefEstilo === 'voxel'
      ? window.Avatar3DVoxel
      : (window.Avatar3DClay || window.Avatar3D);
    if (impl3d) {
      try { avatar = impl3d.montar(escena); } catch (e) { console.warn('Avatar 3D no disponible:', e); }
    }
  }
  if (!avatar) {
    const impl2d = prefEstilo === 'voxel' && window.Avatar2DPixel
      ? window.Avatar2DPixel
      : (window.Avatar2DSvg || Avatar2D);
    avatar = impl2d.montar(escena);
  }
  avatar.setEstado(estadoActual);
  pintarControles();
}

function alElegirZona(zonas, titulo) {
  estado.zonasVisibles = zonas;
  $('#titulo-zona').textContent = titulo;
  $('#buscar-sintoma').value = '';
  pintarChips();
}

function montarMapa() {
  const cont = $('#mapa-cuerpo');
  if (mapa && typeof mapa.destruir === 'function') mapa.destruir();
  mapa = null;
  if (prefAvatar === '3d') {
    const impl3d = prefEstilo === 'voxel'
      ? window.MapaCuerpo3DVoxel
      : (window.MapaCuerpo3DClay || window.MapaCuerpo3D);
    if (impl3d) {
      try { mapa = impl3d.montar(cont, alElegirZona); } catch (e) { console.warn('Mapa 3D no disponible:', e); }
    }
  }
  if (!mapa) mapa = MapaCuerpo.montar(cont, alElegirZona);
  if (typeof mapa.activarZona === 'function') mapa.activarZona(estado.zonasVisibles);
  mapa.marcar([...estado.seleccionados].map((id) => estado.porId[id]?.zona));
}

window.addEventListener('avatar3d-listo', () => { if (prefAvatar === '3d' && prefEstilo === 'clay') montarAvatar(); });
window.addEventListener('avatar3dvoxel-listo', () => { if (prefAvatar === '3d' && prefEstilo === 'voxel') montarAvatar(); });
window.addEventListener('mapa3d-listo', () => { if (prefAvatar === '3d' && prefEstilo === 'clay') montarMapa(); });
window.addEventListener('mapa3dvoxel-listo', () => { if (prefAvatar === '3d' && prefEstilo === 'voxel') montarMapa(); });
Voz.alEventos({ boca: (a) => avatar && avatar.boca(a) });

function ponerEstado(e) {
  $('#panel-avatar').dataset.estado = e;
  if (avatar) avatar.setEstado(e);
}

// Dice un texto con subtítulo; el estado de la cara depende del momento de la consulta.
async function decir(texto, cara = 'hablando') {
  $('#subtitulo').textContent = texto;
  ponerEstado(cara);
  if (cara === 'emergencia') Voz.sonido('alarma');
  else if (cara === 'preocupada') Voz.sonido('aviso');
  else if (cara === 'saludo') Voz.sonido('saludo');
  else if (cara === 'despedida') Voz.sonido('despedida');
  await Voz.hablar(texto);
}

function pensando(activo) {
  $('#ind-pensando').classList.toggle('oculto', !activo);
  if (activo) { ponerEstado('pensando'); Voz.sonido('pensando'); }
}

// ================================================================ Utilidades
function mostrar(...ids) {
  for (const s of SECCIONES) $(s).classList.toggle('oculto', !ids.includes(s));
}

async function conCarga(fn) {
  if (estado.ocupado) return;
  estado.ocupado = true;
  pensando(true);
  $$('main button').forEach((b) => (b.disabled = true));
  try { return await fn(); }
  finally {
    estado.ocupado = false;
    pensando(false);
    $$('main button').forEach((b) => (b.disabled = false));
  }
}

function avisoVoz(msg) {
  const p = $('#aviso-voz');
  p.textContent = msg || '';
  p.classList.toggle('oculto', !msg);
}

// ================================================================ Inicio
async function iniciar() {
  estado.generacion++;
  Voz.detenerEscucha();
  Voz.callar();
  estado.consultaId = (await Api.nuevaConsulta()).id;
  estado.paciente = null;
  estado.ultimoPaso = null;
  estado.seleccionados = new Set();
  estado.zonasVisibles = ['general'];
  estado.seccionPrevia = null;
  estado.estadoPrevioVisible = false;
  $('#form-paciente').reset();
  $('#texto-sintomas').value = '';
  $('#texto-respuesta').value = '';
  $('#buscar-sintoma').value = '';
  $('#titulo-zona').textContent = 'Síntomas generales';
  $('#explicacion').innerHTML = '';
  $('#porque').textContent = '';
  $('#msg-sintomas').textContent = '';
  $('#sec-estado').classList.add('oculto');
  actualizarEmbarazo();
  if (!estado.catalogo.length) await cargarCatalogo();
  if (mapa && typeof mapa.activarZona === 'function') mapa.activarZona(estado.zonasVisibles);
  pintarChips();
  mostrar('#sec-paciente');
  if (estado.modoVoz) dialogoPaciente(estado.generacion);
  else decir('Hola, soy la Dra. Lia. Te haré algunas preguntas para orientarte. Primero, cuéntame un poco sobre ti.', 'saludo');
}

// ================================================================ 1. Paciente
function actualizarEmbarazo() {
  const f = $('#form-paciente');
  const edad = Number(f.edad.value);
  const posible = f.sexo.value === 'f' && (!f.edad.value || (edad >= 10 && edad <= 55));
  $('#lbl-embarazo').classList.toggle('oculto', !posible);
  if (!posible) f.embarazo.checked = false;
}
$('#form-paciente').sexo.addEventListener('change', actualizarEmbarazo);
$('#form-paciente').edad.addEventListener('input', actualizarEmbarazo);

function datosFormulario() {
  const f = $('#form-paciente');
  const marcados = (n) => [...f.querySelectorAll(`input[name="${n}"]:checked`)].map((x) => x.value);
  return {
    edad: Number(f.edad.value),
    sexo: f.sexo.value,
    embarazo: f.embarazo.checked,
    duracion: Number(f.duracion.value),
    antecedentes: marcados('antecedentes'),
    viajes: marcados('viajes'),
  };
}

async function enviarPaciente(datos) {
  await conCarga(async () => {
    estado.paciente = datos;
    await Api.paciente(estado.consultaId, datos);
  });
  mostrar('#sec-sintomas');
}

$('#form-paciente').onsubmit = async (e) => {
  e.preventDefault();
  await enviarPaciente(datosFormulario());
  decir('Gracias. Ahora dime qué sientes, con tus palabras o tocando las partes del cuerpo.', 'escuchando');
};

// ================================================================ 2. Síntomas
async function cargarCatalogo() {
  estado.catalogo = await Api.catalogo();
  estado.catalogo.sort((a, b) => a.etiqueta.localeCompare(b.etiqueta, 'es'));
  for (const s of estado.catalogo) estado.porId[s.id] = s;
}

function sinTildes(t) { return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }

function pintarChips() {
  const filtro = sinTildes($('#buscar-sintoma').value.trim());
  const cont = $('#chips');
  cont.innerHTML = '';
  const lista = estado.catalogo.filter((s) =>
    filtro ? sinTildes(s.etiqueta).includes(filtro)
           : !estado.zonasVisibles || estado.zonasVisibles.includes(s.zona));
  for (const s of lista) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip' + (estado.seleccionados.has(s.id) ? ' activo' : '');
    b.textContent = s.etiqueta;
    b.setAttribute('aria-pressed', estado.seleccionados.has(s.id));
    b.onclick = () => {
      estado.seleccionados.has(s.id) ? estado.seleccionados.delete(s.id) : estado.seleccionados.add(s.id);
      pintarChips();
    };
    cont.appendChild(b);
  }
  if (!lista.length) cont.innerHTML = '<span class="ayuda">Sin coincidencias.</span>';
  const sel = [...estado.seleccionados].map((id) => estado.porId[id]?.etiqueta || id);
  $('#seleccionados').textContent = sel.join(', ') || 'ninguno';
  if (mapa) mapa.marcar([...estado.seleccionados].map((id) => estado.porId[id]?.zona));
}
$('#buscar-sintoma').addEventListener('input', () => {
  estado.zonasVisibles = null;
  if (!$('#buscar-sintoma').value.trim()) {
    $('#titulo-zona').textContent = 'Todos los síntomas';
    if (mapa && typeof mapa.activarZona === 'function') mapa.activarZona(null);
  }
  pintarChips();
});

async function enviarSintomas(ids, texto) {
  const paso = await conCarga(() => Api.sintomas(estado.consultaId, ids, texto || null));
  if (!paso) return null;
  if (paso.tipo === 'inicio') {
    $('#msg-sintomas').textContent = 'No reconocí ningún síntoma. Intenta con otras palabras o selecciónalos en el mapa.';
    return paso;
  }
  $('#msg-sintomas').textContent = '';
  await renderPaso(paso);
  return paso;
}

$('#btn-sintomas').onclick = async () => {
  const paso = await enviarSintomas([...estado.seleccionados], $('#texto-sintomas').value.trim());
  if (paso && paso.tipo === 'inicio') decir('No reconocí ningún síntoma. ¿Me lo dices con otras palabras?', 'escuchando');
};

$('#btn-dictar').onclick = async () => {
  try {
    const t = await escucharConIndicador();
    if (t) $('#texto-sintomas').value = ($('#texto-sintomas').value + ' ' + t).trim();
  } catch (e) { avisoVoz(e.message); }
};

// ================================================================ 3. Preguntas
async function responder(valor) {
  const sintoma = $('#sec-pregunta').dataset.sintoma;
  $('#porque').textContent = '';
  $('#texto-respuesta').value = '';
  const paso = await conCarga(() => Api.responder(estado.consultaId, sintoma, valor));
  if (paso) await renderPaso(paso);
}
$$('#sec-pregunta [data-valor]').forEach((b) => { b.onclick = () => responder(b.dataset.valor); });

// Respuesta libre por texto: el backend la interpreta como sí / no / no sé.
async function responderTextoLibre(texto) {
  if (!texto) return false;
  const r = await Api.interpretar(estado.consultaId, texto);
  if (!r.valor) return false;
  await responder(r.valor);
  return true;
}
$('#texto-respuesta').addEventListener('keydown', async (e) => {
  if (e.key !== 'Enter') return;
  const ok = await responderTextoLibre($('#texto-respuesta').value.trim());
  if (!ok) $('#porque').textContent = 'No te entendí. Responde «sí», «no» o «no sé».';
});
$('#btn-responder-voz').onclick = async () => {
  try {
    const t = await escucharConIndicador();
    $('#texto-respuesta').value = t;
    if (!(await responderTextoLibre(t))) $('#porque').textContent = 'No te entendí. Responde «sí», «no» o «no sé».';
  } catch (e) { avisoVoz(e.message); }
};

async function explicarPorque() {
  const r = await Api.porque(estado.consultaId);
  $('#porque').textContent = r.texto;
  return r.texto;
}
$('#btn-porque').onclick = async () => { decir(await explicarPorque()); };

// ================================================================ Render de pasos
async function renderPaso(p) {
  estado.ultimoPaso = p;
  await renderEstado(p);
  if (p.tipo === 'inicio') {
    // Al corregir, ya no queda ningún síntoma presente: volver a preguntar qué siente.
    mostrar('#sec-sintomas');
    await decir('Ya no tengo ningún síntoma registrado. Cuéntame qué sientes.', 'escuchando');
  } else if (p.tipo === 'emergencia') {
    mostrar('#sec-emergencia');
    $('#msg-emergencia').textContent = p.alarma.mensaje;
    pintarResultado(p);
    await decir(p.alarma.mensaje, 'emergencia');
  } else if (p.tipo === 'pregunta') {
    mostrar('#sec-pregunta');
    $('#sec-pregunta').dataset.sintoma = p.pregunta.sintoma;
    $('#texto-pregunta').textContent = p.pregunta.texto;
    $('#contador').textContent = `Pregunta ${p.num_pregunta + 1} de máximo 20`;
    $('#progreso').style.width = `${Math.min(100, ((p.num_pregunta + 1) / 20) * 100)}%`;
    if (estado.modoVoz) dialogoPregunta(estado.generacion);
    else decir(p.pregunta.texto, 'hablando');
  } else if (p.tipo === 'resultado') {
    mostrar('#sec-resultado');
    pintarResultado(p);
    const resumen = resumenHablado(p);
    if (estado.modoVoz) dialogoResultado(estado.generacion, resumen);
    else decir(resumen, p.estado_avatar);
  }
}

function resumenHablado(p) {
  if (!p.hipotesis.length) return 'Terminé. No encontré una causa probable. Consulta a tu médico si los síntomas continúan.';
  const top = p.hipotesis.slice(0, 3).map((h) => `${h.sospecha ? 'sospecha de ' : ''}${h.nombre}, ${Math.round(h.cf * 100)} %`);
  return `Terminé. Lo más probable es ${top[0]}` +
         (top.length > 1 ? `. También podría ser ${top.slice(1).join(', o ')}` : '') +
         `. ${NIVELES[p.triage]} Recuerda que esto es una orientación y no reemplaza al médico.`;
}

function pintarResultado(p) {
  $('#triage').textContent = NIVELES[p.triage];
  $('#triage').className = 'triage ' + p.triage;
  const ol = $('#lista-resultado');
  ol.innerHTML = '';
  for (const h of p.hipotesis) {
    const li = document.createElement('li');
    li.innerHTML = `<div class="enc"><strong></strong><span class="pct"></span></div>
      <div class="barra"><span></span></div>
      <small class="ex"></small><small class="esp"></small><small class="rec"></small>`;
    li.querySelector('strong').textContent = `${h.sospecha ? 'Sospecha de ' : 'Posible '}${h.nombre} (${h.cie10})`;
    li.querySelector('.pct').textContent = `${Math.round(h.cf * 100)} %`;
    li.querySelector('.barra > span').style.width = `${Math.round(h.cf * 100)}%`;
    li.querySelector('.ex').textContent = 'Exámenes sugeridos: ' + h.examenes.join('; ');
    li.querySelector('.esp').textContent = 'Especialista: ' + h.especialista;
    li.querySelector('.rec').textContent = h.recomendaciones.join(' ');
    if (h.gravedad === 'critica' || h.gravedad === 'alta') li.classList.add('grave');
    ol.appendChild(li);
  }
  if (!p.hipotesis.length) ol.innerHTML = '<li>No encontré una causa probable. Consulta a tu médico si los síntomas continúan.</li>';
}

// Hipótesis en vivo y respuestas editables (RF10: corregir sin reiniciar).
async function renderEstado(p) {
  $('#sec-estado').classList.remove('oculto');
  const ul = $('#hipotesis');
  ul.innerHTML = '';
  for (const h of p.hipotesis) {
    const li = document.createElement('li');
    li.innerHTML = '<span></span><div class="barra"><span></span></div>';
    li.querySelector('span').textContent = `${h.nombre}: ${Math.round(h.cf * 100)} %`;
    li.querySelector('.barra > span').style.width = `${Math.round(h.cf * 100)}%`;
    ul.appendChild(li);
  }
  const exp = await Api.explicacion(estado.consultaId);
  const ur = $('#respuestas');
  ur.innerHTML = '';
  for (const r of exp.respuestas) {
    const li = document.createElement('li');
    const sel = document.createElement('select');
    sel.setAttribute('aria-label', 'Corregir ' + r.etiqueta);
    for (const [k, t] of Object.entries(VALORES)) sel.add(new Option(t, k, false, k === r.valor));
    sel.onchange = async () => {
      estado.generacion++;          // corta el diálogo de voz en curso
      Voz.detenerEscucha();
      const paso = await conCarga(() => Api.corregir(estado.consultaId, r.sintoma, sel.value));
      if (paso) await renderPaso(paso);
    };
    li.append(document.createTextNode(r.etiqueta), sel);
    ur.appendChild(li);
  }
}

// ================================================================ Explicación y PDF
async function pintarExplicacion() {
  const r = await Api.explicacion(estado.consultaId);
  const cont = $('#explicacion');
  cont.innerHTML = '<p class="ayuda">Cada síntoma presente suma certeza (MB) y cada síntoma ausente la resta (MD). CF = MB − MD.</p>';
  for (const e of r.enfermedades) {
    const d = document.createElement('div');
    d.className = 'exp-item';
    d.innerHTML = '<h4></h4><p class="favor"></p><p class="contra"></p><p class="ctx"></p>';
    d.querySelector('h4').textContent = `${e.nombre}: ${Math.round(e.cf * 100)} % (MB ${e.mb} − MD ${e.md})`;
    d.querySelector('.favor').textContent = 'A favor: ' + (e.a_favor.map((x) => `${x.etiqueta} (+${x.peso})`).join(', ') || 'ninguno');
    d.querySelector('.contra').textContent = 'En contra: ' + (e.en_contra.map((x) => `${x.etiqueta} (−${x.peso})`).join(', ') || 'ninguno');
    if (e.contexto.length) d.querySelector('.ctx').textContent = 'Contexto: ' + e.contexto.map((x) => `${x.condicion} (+${x.peso})`).join(', ');
    cont.appendChild(d);
  }
  return r;
}
$('#btn-explicacion').onclick = pintarExplicacion;

$$('.btn-pdf').forEach((b) => {
  b.onclick = async () => {
    const explicacion = await Api.explicacion(estado.consultaId);
    Reporte.descargar({ paciente: estado.paciente, paso: estado.ultimoPaso, explicacion });
  };
});

$('#btn-ver-resultado-emergencia').onclick = () => {
  $('#sec-resultado').classList.remove('oculto');
  $('#sec-resultado').scrollIntoView({ behavior: 'smooth' });
};

// ================================================================ Historial (RF12)
$('#btn-guardar').onclick = () => {
  $('#msg-guardar').textContent = '';
  $('#dlg-guardar').showModal();
};
$('#form-guardar').addEventListener('submit', async (e) => {
  if (e.submitter && e.submitter.value === 'cancelar') return;
  e.preventDefault();
  const f = e.target;
  try {
    await Api.guardarHistorial(estado.consultaId, f.alias.value.trim());
    localStorage.setItem('medilog.alias', f.alias.value.trim());
    $('#dlg-guardar').close();
    decir('Listo, guardé la consulta en tu historial.', 'despedida');
  } catch (err) { $('#msg-guardar').textContent = err.message; }
});

$('#btn-ver-historial').onclick = () => {
  estado.generacion++;
  Voz.detenerEscucha();
  Voz.callar();
  const visibles = SECCIONES.filter((s) => s !== '#sec-historial' && !$(s).classList.contains('oculto'));
  if (visibles.length) {
    estado.seccionPrevia = visibles;
    estado.estadoPrevioVisible = !$('#sec-estado').classList.contains('oculto');
  }
  $('#sec-estado').classList.add('oculto');
  mostrar('#sec-historial');
  const alias = localStorage.getItem('medilog.alias');
  if (alias) { $('#form-historial').alias.value = alias; buscarHistorial(alias); }
};
$('#btn-cerrar-historial').onclick = () => {
  if (estado.consultaId && estado.seccionPrevia && estado.seccionPrevia.length) {
    mostrar(...estado.seccionPrevia);
    if (estado.estadoPrevioVisible) $('#sec-estado').classList.remove('oculto');
    estado.seccionPrevia = null;
    estado.estadoPrevioVisible = false;
  } else {
    iniciar();
  }
};
$('#form-historial').onsubmit = (e) => { e.preventDefault(); buscarHistorial(e.target.alias.value.trim()); };

async function buscarHistorial(alias) {
  const ul = $('#lista-historial');
  $('#detalle-historial').innerHTML = '';
  try {
    const lista = await Api.historial(alias);
    ul.innerHTML = lista.length ? '' : '<li class="ayuda">No hay consultas guardadas con ese alias.</li>';
    for (const c of lista) {
      const li = document.createElement('li');
      li.innerHTML = '<button class="enlace ver"></button><span class="triage-mini"></span><button class="enlace borrar">Borrar</button>';
      li.querySelector('.ver').textContent = `${new Date(c.fecha * 1000).toLocaleString('es-CO')} · ${c.principal || 'sin causa probable'}`;
      li.querySelector('.triage-mini').textContent = c.triage.replace('_', ' ');
      li.querySelector('.triage-mini').classList.add(c.triage);
      li.querySelector('.ver').onclick = () => verDetalle(c.id);
      li.querySelector('.borrar').onclick = async () => {
        if (!confirm('¿Borrar esta consulta del historial? No se puede deshacer.')) return;
        await Api.borrarHistorial(c.id);
        buscarHistorial(alias);
      };
      ul.appendChild(li);
    }
  } catch (err) {
    ul.innerHTML = '';
    const li = document.createElement('li');
    li.className = 'ayuda';
    li.textContent = err.message;
    ul.appendChild(li);
  }
}

async function verDetalle(id) {
  const d = await Api.detalleHistorial(id);
  const r = d.resumen;
  const cont = $('#detalle-historial');
  cont.innerHTML = '<h3></h3><p class="triage"></p><ol class="resultado"></ol><p class="ayuda resp"></p>';
  cont.querySelector('h3').textContent = 'Consulta del ' + new Date(d.fecha * 1000).toLocaleString('es-CO');
  cont.querySelector('.triage').textContent = NIVELES[r.triage];
  cont.querySelector('.triage').classList.add(r.triage);
  for (const h of r.hipotesis) {
    const li = document.createElement('li');
    li.textContent = `${h.nombre} (${h.cie10}): ${Math.round(h.cf * 100)} %`;
    cont.querySelector('ol').appendChild(li);
  }
  cont.querySelector('.resp').textContent = 'Respuestas: ' +
    r.respuestas.map((x) => `${x.etiqueta}: ${VALORES[x.valor] || x.valor}`).join(' · ');
}

// ================================================================ Controles de voz y avatar
function pintarControles() {
  const c = Voz.cfg;
  const es3d = avatar ? avatar.tipo === '3d' : prefAvatar === '3d';
  const esVoxel = prefEstilo === 'voxel';
  $('#btn-silencio').textContent = c.silencio ? '🔇 Sin voz' : '🔊 Voz';
  $('#btn-silencio').setAttribute('aria-pressed', c.silencio);
  $('#btn-modo-voz').setAttribute('aria-pressed', estado.modoVoz);
  $('#btn-modo-voz').classList.toggle('activo', estado.modoVoz);
  $('#btn-avatar').textContent = es3d ? 'Vista: 3D' : 'Vista: 2D';
  $('#btn-avatar').setAttribute('aria-pressed', es3d);
  $('#btn-avatar').classList.toggle('activo', es3d);
  $('#btn-estilo').textContent = esVoxel ? 'Estilo: Voxel' : 'Estilo: Clay';
  $('#btn-estilo').setAttribute('aria-pressed', esVoxel);
  $('#btn-estilo').classList.toggle('activo', esVoxel);
  $('#voz-velocidad').value = c.velocidad;
  $('#voz-tono').value = c.tono;
}
function pintarVoces() {
  const sel = $('#voz-lista');
  sel.innerHTML = '';
  sel.add(new Option('Automática', ''));
  for (const v of Voz.voces) sel.add(new Option(`${v.name} (${v.lang})`, v.name, false, v.name === Voz.cfg.vozNombre));
}
Voz.onVoces = pintarVoces;

$('#btn-silencio').onclick = () => { Voz.configurar({ silencio: !Voz.cfg.silencio }); pintarControles(); };
$('#voz-velocidad').oninput = (e) => Voz.configurar({ velocidad: Number(e.target.value) });
$('#voz-tono').oninput = (e) => Voz.configurar({ tono: Number(e.target.value) });
$('#voz-lista').onchange = (e) => { Voz.configurar({ vozNombre: e.target.value }); Voz.hablar('Hola, así sueno ahora.'); };
$('#btn-avatar').onclick = () => {
  prefAvatar = avatar && avatar.tipo === '3d' ? '2d' : '3d';
  localStorage.setItem('medilog.avatar', prefAvatar);
  montarAvatar();
  montarMapa();
  if (prefAvatar === '3d' && avatar.tipo !== '3d') avisoVoz('Tu navegador no puede mostrar la vista 3D; uso la 2D.');
};
$('#btn-estilo').onclick = () => {
  prefEstilo = prefEstilo === 'voxel' ? 'clay' : 'voxel';
  localStorage.setItem('medilog.estilo', prefEstilo);
  montarAvatar();
  montarMapa();
};
$('#btn-modo-voz').onclick = () => {
  if (!estado.modoVoz && !Voz.puedeEscuchar) {
    avisoVoz('El modo voz necesita Chrome o Edge con micrófono. Puedes seguir con los botones y el texto.');
    return;
  }
  estado.modoVoz = !estado.modoVoz;
  avisoVoz(estado.modoVoz ? 'Modo voz activo: responde en voz alta cuando veas «Escuchando…». Di «por qué» para saber por qué pregunto, o «repite».' : '');
  pintarControles();
  estado.generacion++;
  Voz.detenerEscucha();
  if (estado.modoVoz) reanudarDialogo(estado.generacion);
};
$('#btn-reiniciar').onclick = iniciar;

// ================================================================ Modo voz (consulta completa por voz)
async function escucharConIndicador() {
  ponerEstado('escuchando');
  return Voz.escuchar({
    alAbrir: () => $('#ind-mic').classList.remove('oculto'),
    alCerrar: () => $('#ind-mic').classList.add('oculto'),
  });
}

// Pregunta por voz y escucha; reintenta si no entiende. Devuelve null si se canceló el diálogo.
async function preguntarVoz(gen, texto, interpretar, intentos = 3) {
  let frase = texto;
  for (let i = 0; i < intentos; i++) {
    if (gen !== estado.generacion) return null;
    await decir(frase, 'hablando');
    if (gen !== estado.generacion) return null;
    let oido;
    try { oido = await escucharConIndicador(); } catch (e) { salirModoVoz(e.message); return null; }
    if (gen !== estado.generacion) return null;
    const r = await interpretar(oido || '');
    if (r !== undefined && r !== null) return r;
    frase = 'Perdona, no te entendí. ' + texto;
  }
  salirModoVoz('No logré entenderte por voz; sigamos con los botones.');
  return null;
}

function salirModoVoz(msg) {
  estado.modoVoz = false;
  pintarControles();
  avisoVoz(msg);
  ponerEstado('hablando');
}

const PALABRAS_NUM = { un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9,
  diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18,
  diecinueve: 19, veinte: 20, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90, cien: 100 };
function numeroDe(t) {
  const m = t.match(/\d+/);
  if (m) return Number(m[0]);
  let total = null;
  for (const p of sinTildes(t).split(/\s+/)) {
    if (p.startsWith('veinti') && PALABRAS_NUM[p.slice(6)]) total = (total || 0) + 20 + PALABRAS_NUM[p.slice(6)];
    else if (PALABRAS_NUM[p] !== undefined) total = (total || 0) + PALABRAS_NUM[p];
  }
  return total;
}
async function siNo(texto) {
  const r = await Api.interpretar(estado.consultaId, texto);
  return r.valor;
}

async function dialogoPaciente(gen) {
  await decir('Hola, soy la Dra. Lia. Vamos a hacer la consulta por voz. Responde cuando veas que te escucho.', 'saludo');
  const edad = await preguntarVoz(gen, '¿Cuántos años tienes?', (t) => {
    const n = numeroDe(t); return n !== null && n >= 0 && n <= 120 ? n : null;
  });
  if (edad === null) return;
  const sexo = await preguntarVoz(gen, '¿Eres hombre o mujer?', (t) => {
    const s = sinTildes(t);
    if (/mujer|femenin|chica|nina|senora/.test(s)) return 'f';
    if (/hombre|masculin|chico|nino|senor|varon/.test(s)) return 'm';
    return null;
  });
  if (sexo === null) return;
  let embarazo = false;
  if (sexo === 'f' && edad >= 10 && edad <= 55) {
    const v = await preguntarVoz(gen, '¿Estás embarazada?', siNo);
    if (v === null) return;
    embarazo = v === 'si';
  }
  const dias = await preguntarVoz(gen, '¿Hace cuántos días empezaron los síntomas?', (t) => {
    const s = sinTildes(t);
    if (/hoy|ayer|anoche/.test(s)) return 1;
    let n = numeroDe(t);
    if (n === null && /una semana|la semana/.test(s)) n = 7;
    if (n === null && /un mes/.test(s)) n = 30;
    if (n === null) return null;
    if (/semana/.test(s)) n *= 7;
    else if (/mes/.test(s)) n *= 30;
    return n;
  });
  if (dias === null) return;
  const f = $('#form-paciente');
  f.edad.value = edad; f.sexo.value = sexo; f.embarazo.checked = embarazo;
  f.duracion.value = [1, 3, 7, 14, 30, 90].reduce((a, b) => (Math.abs(b - dias) < Math.abs(a - dias) ? b : a));
  await enviarPaciente({ ...datosFormulario(), duracion: dias });
  if (gen === estado.generacion) dialogoSintomas(gen);
}

async function dialogoSintomas(gen) {
  const paso = await preguntarVoz(gen, 'Cuéntame qué sientes.', async (t) => {
    if (!t) return null;
    $('#texto-sintomas').value = t;
    const p = await enviarSintomas([...estado.seleccionados], t);
    return p && p.tipo !== 'inicio' ? p : null;
  });
  return paso;
}

async function dialogoPregunta(gen) {
  const p = estado.ultimoPaso;
  let texto = p.pregunta.texto;
  for (let i = 0; i < 4; i++) {
    if (gen !== estado.generacion) return;
    await decir(texto, 'hablando');
    if (gen !== estado.generacion) return;
    let oido;
    try { oido = await escucharConIndicador(); } catch (e) { salirModoVoz(e.message); return; }
    if (gen !== estado.generacion) return;
    const s = sinTildes(oido || '');
    if (/por que|porque/.test(s) && !/^(si|no)\b/.test(s)) {
      await decir(await explicarPorque(), 'hablando');
      texto = p.pregunta.texto;
      continue;
    }
    if (/repite|otra vez|no escuche/.test(s)) { texto = p.pregunta.texto; continue; }
    const r = oido ? await Api.interpretar(estado.consultaId, oido) : { valor: null };
    if (r.valor) { await responder(r.valor); return; }
    texto = 'No te entendí. Responde sí, no o no sé. ' + p.pregunta.texto;
  }
  salirModoVoz('No logré entenderte por voz; responde con los botones.');
}

async function dialogoResultado(gen, resumen) {
  await decir(resumen, estado.ultimoPaso.estado_avatar);
  if (gen !== estado.generacion) return;
  const v = await preguntarVoz(gen, '¿Quieres que te explique cómo llegué a este resultado?', siNo, 2);
  if (v === 'si') {
    const r = await pintarExplicacion();
    const e = r.enfermedades[0];
    if (e) {
      const fav = e.a_favor.map((x) => x.etiqueta).join(', ');
      const con = e.en_contra.map((x) => x.etiqueta).join(', ');
      await decir(`Para ${e.nombre} tuve en cuenta a favor: ${fav || 'ningún síntoma'}` +
                  (con ? `; y en contra, que no tienes: ${con}` : '') +
                  '. Puedes ver el detalle en pantalla y descargar el reporte en PDF.', 'hablando');
    }
  }
  if (gen === estado.generacion) await decir('Cuídate mucho. Si empeoras, consulta de inmediato.', 'despedida');
}

// Al activar el modo voz a mitad de la consulta, retoma donde va.
function reanudarDialogo(gen) {
  const visible = SECCIONES.find((s) => !$(s).classList.contains('oculto'));
  if (visible === '#sec-paciente') dialogoPaciente(gen);
  else if (visible === '#sec-sintomas') dialogoSintomas(gen);
  else if (visible === '#sec-pregunta') dialogoPregunta(gen);
}

// ================================================================ Arranque
window.addEventListener('unhandledrejection', (e) => {
  const msg = e.reason && e.reason.message ? e.reason.message : String(e.reason);
  $('#subtitulo').textContent = 'Ocurrió un problema de conexión con el servidor: ' + msg;
  ponerEstado('preocupada');
});

montarAvatar();
montarMapa();
pintarControles();
pintarVoces();
if (!Voz.puedeHablar) avisoVoz('Tu navegador no tiene voz sintetizada: verás los subtítulos.');
iniciar();
