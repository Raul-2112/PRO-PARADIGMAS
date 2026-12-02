// ============================================================================
// Mapa Corporal 3D Voxel Contiguo - Design System "Superr"
// Motor: Three.js r160 (../vendor/three.module.js) - 100% procedural y offline.
//
// Contrato compatible con app.js:
//   window.MapaCuerpo3DVoxel.montar(el, alElegir) -> { tipo, marcar, activarZona, destruir }
//   Evento: 'mapa3dvoxel-listo'
// ============================================================================
import * as THREE from '../vendor/three.module.js';

const REGIONES = {
  cabeza:       { zonas: ['cabeza', 'ojos', 'oidos', 'nariz', 'garganta'], titulo: 'Cabeza, ojos, oídos, nariz y garganta', etiqueta: 'Cabeza' },
  cuello:       { zonas: ['cuello'], titulo: 'Cuello', etiqueta: 'Cuello' },
  pecho:        { zonas: ['pecho'], titulo: 'Pecho y respiración', etiqueta: 'Pecho' },
  abdomen:      { zonas: ['abdomen'], titulo: 'Abdomen y digestión', etiqueta: 'Abdomen' },
  pelvis:       { zonas: ['pelvis'], titulo: 'Orina y zona genital', etiqueta: 'Pelvis' },
  extremidades: { zonas: ['extremidades'], titulo: 'Brazos, piernas y articulaciones', etiqueta: 'Extremidades' },
};

const BOTONES_EXTRA = [
  ['general',      ['general'],      'General (fiebre, cansancio…)'],
  ['piel',         ['piel'],         'Piel'],
  ['espalda',      ['espalda'],      'Espalda'],
  ['mente',        ['mente'],        'Ánimo y sueño'],
  ['antecedentes', ['antecedentes'], 'Exposiciones'],
  ['todos',        null,             'Todos'],
];

const COLORES = {
  base:        new THREE.Color(0xe5e7eb),
  hover:       new THREE.Color(0xffd7be),
  conSintomas: new THREE.Color(0xf6b084),
  activa:      new THREE.Color(0xff6f1e),
};

function construirRegionVoxel(coords, v, geom) {
  const set = new Set(coords.map(([x, y, z]) => `${x},${y},${z}`));
  const visibles = [];
  for (const [x, y, z] of coords) {
    if (
      set.has(`${x + 1},${y},${z}`) && set.has(`${x - 1},${y},${z}`) &&
      set.has(`${x},${y + 1},${z}`) && set.has(`${x},${y - 1},${z}`) &&
      set.has(`${x},${y},${z + 1}`) && set.has(`${x},${y},${z - 1}`)
    ) continue;
    let occ = 0;
    for (const [dx, dy, dz] of [[1, 1, 0], [-1, 1, 0], [0, 1, 1], [0, 1, -1], [1, 0, 1], [-1, 0, 1]]) {
      if (set.has(`${x + dx},${y + dy},${z + dz}`)) occ++;
    }
    visibles.push({ x, y, z, ao: 1.015 - occ * 0.012 });
  }

  const mat = new THREE.MeshStandardMaterial({
    color: COLORES.base.clone(),
    roughness: 0.72,
    metalness: 0.02,
  });
  const mesh = new THREE.InstancedMesh(geom, mat, Math.max(1, visibles.length));
  const dummy = new THREE.Object3D();
  const c = new THREE.Color();
  for (let i = 0; i < visibles.length; i++) {
    const it = visibles[i];
    dummy.position.set(it.x * v, it.y * v, it.z * v);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    c.setRGB(it.ao, it.ao, it.ao);
    mesh.setColorAt(i, c);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
  return mesh;
}

function coordsElipsoide(cx, cy, cz, rx, ry, rz) {
  const out = [];
  for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry, dz = (z - cz) / rz;
        if (dx * dx + dy * dy + dz * dz <= 1) out.push([x, y, z]);
      }
  return out;
}

function coordsCilindro(cx, y0, y1, cz, rx, rz) {
  const out = [];
  for (let y = y0; y <= y1; y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
      for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
        const dx = (x - cx) / rx, dz = (z - cz) / rz;
        if (dx * dx + dz * dz <= 1) out.push([x, y, z]);
      }
  return out;
}

function construirManiquiVoxel(v, geom) {
  const grupo = new THREE.Group();
  const porRegion = {};
  const interactivos = [];

  const defs = {
    cabeza:  coordsElipsoide(0, 22, 0, 4.2, 4.8, 4.2),
    cuello:  coordsCilindro(0, 15, 17, 0, 1.8, 1.8),
    pecho:   coordsCilindro(0, 8, 14, 0, 5.2, 3.2),
    abdomen: coordsCilindro(0, 2, 7, 0, 4.4, 2.9),
    pelvis:  coordsCilindro(0, -3, 1, 0, 4.5, 3.0),
    extremidades: [
      ...coordsCilindro(-7, 2, 13, 0, 1.6, 1.6),
      ...coordsCilindro( 7, 2, 13, 0, 1.6, 1.6),
      ...coordsElipsoide(-7, 0.5, 0, 1.5, 1.5, 1.3),
      ...coordsElipsoide( 7, 0.5, 0, 1.5, 1.5, 1.3),
      ...coordsCilindro(-2.5, -18, -4, 0, 1.9, 1.9),
      ...coordsCilindro( 2.5, -18, -4, 0, 1.9, 1.9),
      ...coordsCilindro(-2.5, -18, -17, 1.8, 1.8, 2.2),
      ...coordsCilindro( 2.5, -18, -17, 1.8, 1.8, 2.2),
    ],
  };

  for (const [nombre, coords] of Object.entries(defs)) {
    const mesh = construirRegionVoxel(coords, v, geom);
    mesh.userData.region = nombre;
    porRegion[nombre] = mesh;
    interactivos.push(mesh);
    grupo.add(mesh);
  }

  const pedestalCoords = coordsCilindro(0, -20, -19, 0, 8.2, 8.2);
  const pedestal = construirRegionVoxel(pedestalCoords, v, geom);
  pedestal.material.color.setHex(0x22252a);
  grupo.add(pedestal);

  return { grupo, porRegion, interactivos };
}

function montar(el, alElegir) {
  el.innerHTML =
    '<div class="mapa3d-canvas" aria-label="Mapa corporal 3D voxel interactivo">' +
      '<div class="mapa3d-sr" role="group" aria-label="Regiones del cuerpo"></div>' +
    '</div>' +
    '<p class="mapa3d-pista" aria-hidden="true">Arrastra para girar · Toca una zona</p>' +
    '<div class="zonas-extra"></div>';
  const canvasBox = el.querySelector('.mapa3d-canvas');
  const srBox = el.querySelector('.mapa3d-sr');
  const extra = el.querySelector('.zonas-extra');

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  if (!renderer.getContext()) throw new Error('WebGL no disponible para mapa voxel 3D');
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  canvasBox.insertBefore(renderer.domElement, srBox);

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(28, 1, 0.1, 30);
  camara.position.set(0, 0.28, 5.8);
  camara.lookAt(0, 0.12, 0);

  escena.add(new THREE.HemisphereLight(0xfafbfc, 0x9aa3af, 1.25));
  const key = new THREE.DirectionalLight(0xfff8f0, 2.0);
  key.position.set(2.5, 3.8, 4.2);
  escena.add(key);
  const rim = new THREE.DirectionalLight(0xe6ecf4, 1.15);
  rim.position.set(-2.8, 1.5, -3.0);
  escena.add(rim);

  const v = 0.056;
  // Factor 1.002: cubos contiguos sin grietas visibles entre capas
  const geom = new THREE.BoxGeometry(v * 1.002, v * 1.002, v * 1.002);
  const { grupo, porRegion, interactivos } = construirManiquiVoxel(v, geom);
  escena.add(grupo);

  function ajustar() {
    const w = canvasBox.clientWidth || 200;
    const h = canvasBox.clientHeight || 290;
    renderer.setSize(w, h, false);
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
  }
  ajustar();
  const ro = new ResizeObserver(ajustar);
  ro.observe(canvasBox);

  let regionActiva = null;
  let regionHover = null;
  let zonasMarcadas = new Set();

  function actualizarColores() {
    for (const [nombre, mesh] of Object.entries(porRegion)) {
      const tieneSint = REGIONES[nombre].zonas.some((z) => zonasMarcadas.has(z));
      let obj = COLORES.base;
      if (regionActiva === nombre) obj = COLORES.activa;
      else if (regionHover === nombre) obj = COLORES.hover;
      else if (tieneSint) obj = COLORES.conSintomas;
      mesh.material.color.copy(obj);
    }
  }

  function activarBotonExtra(id) {
    extra.querySelectorAll('.chip.zona').forEach((b) => b.classList.toggle('activa', b.dataset.region === id));
  }

  function seleccionarRegion(reg) {
    const def = REGIONES[reg];
    if (!def) return;
    regionActiva = reg;
    activarBotonExtra(null);
    actualizarColores();
    alElegir(def.zonas, def.titulo);
  }

  for (const [id, def] of Object.entries(REGIONES)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = def.etiqueta;
    b.setAttribute('aria-label', def.titulo);
    b.addEventListener('focus', () => { regionHover = id; actualizarColores(); });
    b.addEventListener('blur', () => { if (regionHover === id) { regionHover = null; actualizarColores(); } });
    b.addEventListener('click', () => seleccionarRegion(id));
    srBox.appendChild(b);
  }

  for (const [id, zonas, titulo] of BOTONES_EXTRA) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip zona';
    b.dataset.region = id;
    b.textContent = titulo;
    b.onclick = () => {
      regionActiva = null;
      activarBotonExtra(id);
      actualizarColores();
      alElegir(zonas, titulo);
    };
    extra.appendChild(b);
  }
  activarBotonExtra('general');

  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let arrastrando = false, movio = false, xInicio = 0, rotObj = 0;

  function hitTest(ev) {
    const rect = renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    mouse.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse, camara);
    const hits = raycaster.intersectObjects(interactivos, false);
    return hits.length ? hits[0].object.userData.region : null;
  }

  const dom = renderer.domElement;
  dom.style.cursor = 'pointer';
  const onPointerUp = () => { arrastrando = false; };
  dom.addEventListener('pointerdown', (e) => { arrastrando = true; movio = false; xInicio = e.clientX; });
  window.addEventListener('pointerup', onPointerUp);
  dom.addEventListener('pointermove', (e) => {
    if (arrastrando) {
      const dx = e.clientX - xInicio;
      if (Math.abs(dx) > 4) movio = true;
      rotObj += dx * 0.012;
      xInicio = e.clientX;
      return;
    }
    const h = hitTest(e);
    if (h !== regionHover) {
      regionHover = h;
      dom.style.cursor = h ? 'pointer' : 'grab';
      actualizarColores();
    }
  });
  dom.addEventListener('pointerleave', () => { regionHover = null; actualizarColores(); });
  dom.addEventListener('click', (e) => {
    if (movio) return;
    const reg = hitTest(e);
    if (reg) seleccionarRegion(reg);
  });

  let vivo = true, rafId = 0;
  function animar() {
    if (!vivo) return;
    rafId = requestAnimationFrame(animar);
    if (document.hidden || canvasBox.clientWidth === 0) return;
    grupo.rotation.y += (rotObj - grupo.rotation.y) * 0.12;
    renderer.render(escena, camara);
  }
  animar();

  return {
    tipo: '3d',
    marcar(zonasConSeleccion) {
      zonasMarcadas = new Set(zonasConSeleccion);
      actualizarColores();
      for (const b of extra.querySelectorAll('[data-region]')) {
        const def = BOTONES_EXTRA.find((x) => x[0] === b.dataset.region);
        b.classList.toggle('con-sintomas', !!def && !!def[1] && def[1].some((x) => zonasMarcadas.has(x)));
      }
    },
    activarZona(zonas) {
      if (!zonas) {
        regionActiva = null;
        activarBotonExtra('todos');
        actualizarColores();
        return;
      }
      const extraBtn = BOTONES_EXTRA.find((x) => x[1] && x[1].length === zonas.length && x[1].every((z, i) => z === zonas[i]));
      if (extraBtn) {
        regionActiva = null;
        activarBotonExtra(extraBtn[0]);
        actualizarColores();
        return;
      }
      const regEntry = Object.entries(REGIONES).find(([, def]) => def.zonas.some((z) => zonas.includes(z)));
      regionActiva = regEntry ? regEntry[0] : null;
      activarBotonExtra(null);
      actualizarColores();
    },
    destruir() {
      vivo = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointerup', onPointerUp);
      ro.disconnect();
      escena.traverse((n) => {
        if (n.isInstancedMesh && typeof n.dispose === 'function') n.dispose();
        if (n.geometry) n.geometry.dispose();
        if (n.material) n.material.dispose();
      });
      renderer.dispose();
      el.innerHTML = '';
    },
  };
}

window.MapaCuerpo3DVoxel = { montar };
if (!window.MapaCuerpo3D) window.MapaCuerpo3D = window.MapaCuerpo3DVoxel;
window.dispatchEvent(new Event('mapa3dvoxel-listo'));
