// ============================================================================
// Mapa Corporal 3D interactivo - Estilo Editorial Clay / Design System "Superr"
// Motor: Three.js r160 (../vendor/three.module.js) - 100% procedural y offline.
//
// Misma interfaz que MapaCuerpo (mapa_cuerpo.js):
//   const m = MapaCuerpo3DClay.montar(el, alElegir);
//   m.marcar(zonasConSeleccion);
//   m.activarZona(zonas);
//   m.destruir();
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
  base:        new THREE.Color(0xe5e7eb), // gris mate neutro
  hover:       new THREE.Color(0xffd7be), // naranja pastel
  conSintomas: new THREE.Color(0xf6b084), // melocotón marcado
  activa:      new THREE.Color(0xff6f1e), // Marker Orange
  pedestal:    0x22252a,                  // gris oscuro neutro
  anillo:      0x171717,                  // Charcoal
};

function matRegion() {
  return new THREE.MeshPhysicalMaterial({
    color: COLORES.base.clone(),
    roughness: 0.62,
    metalness: 0.0,
    sheen: 0.30,
    sheenColor: new THREE.Color(0xfff6ee),
    sheenRoughness: 0.7,
  });
}

function construirManiqui() {
  const maniqui = new THREE.Group();
  const porRegion = {};
  const meshesInteractivos = [];

  function registrar(region, mesh) {
    mesh.userData.region = region;
    if (!porRegion[region]) porRegion[region] = [];
    porRegion[region].push(mesh);
    meshesInteractivos.push(mesh);
    maniqui.add(mesh);
  }

  const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 24), matRegion());
  cabeza.scale.set(0.92, 1.08, 0.96);
  cabeza.position.set(0, 1.48, 0);
  registrar('cabeza', cabeza);

  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 0.18, 24), matRegion());
  cuello.position.set(0, 1.18, 0);
  registrar('cuello', cuello);

  const pecho = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.24, 0.44, 32), matRegion());
  pecho.scale.set(1.08, 1.0, 0.66);
  pecho.position.set(0, 0.87, 0);
  registrar('pecho', pecho);

  const abdomen = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.225, 0.34, 32), matRegion());
  abdomen.scale.set(1.04, 1.0, 0.64);
  abdomen.position.set(0, 0.47, 0);
  registrar('abdomen', abdomen);

  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.19, 0.28, 32), matRegion());
  pelvis.scale.set(1.06, 1.0, 0.66);
  pelvis.position.set(0, 0.15, 0);
  registrar('pelvis', pelvis);

  const matExt = matRegion();
  for (const lado of [-1, 1]) {
    const hombro = new THREE.Mesh(new THREE.SphereGeometry(0.105, 20, 16), matExt);
    hombro.position.set(0.39 * lado, 1.01, 0);
    registrar('extremidades', hombro);

    const brazo = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.56, 8, 16), matExt);
    brazo.position.set(0.45 * lado, 0.64, 0);
    brazo.rotation.z = 0.10 * lado;
    registrar('extremidades', brazo);

    const pierna = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.82, 8, 18), matExt);
    pierna.position.set(0.145 * lado, -0.45, 0);
    registrar('extremidades', pierna);

    const mano = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 14), matExt);
    mano.scale.set(0.85, 1.15, 0.7);
    mano.position.set(0.49 * lado, 0.25, 0.02);
    registrar('extremidades', mano);

    const pie = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.075, 0.24), matExt);
    pie.position.set(0.145 * lado, -0.94, 0.05);
    registrar('extremidades', pie);
  }

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.54, 0.58, 0.07, 40),
    new THREE.MeshStandardMaterial({ color: COLORES.pedestal, roughness: 0.75 }),
  );
  base.position.set(0, -1.03, 0);
  maniqui.add(base);

  const aro = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.012, 8, 48),
    new THREE.MeshBasicMaterial({ color: COLORES.anillo }),
  );
  aro.rotation.x = Math.PI / 2;
  aro.position.set(0, -0.995, 0);
  maniqui.add(aro);

  return { maniqui, porRegion, meshesInteractivos };
}

function montar(el, alElegir) {
  el.innerHTML =
    '<div class="mapa3d-canvas" aria-label="Mapa corporal 3D interactivo">' +
      '<div class="mapa3d-sr" role="group" aria-label="Regiones del cuerpo"></div>' +
    '</div>' +
    '<p class="mapa3d-pista" aria-hidden="true">Arrastra para girar · Toca una zona</p>' +
    '<div class="zonas-extra"></div>';
  const canvasBox = el.querySelector('.mapa3d-canvas');
  const srBox = el.querySelector('.mapa3d-sr');
  const extra = el.querySelector('.zonas-extra');

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  if (!renderer.getContext()) throw new Error('WebGL no disponible para mapa corporal 3D');
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  canvasBox.insertBefore(renderer.domElement, srBox);

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(28, 1, 0.1, 30);
  camara.position.set(0, 0.35, 6.2);
  camara.lookAt(0, 0.25, 0);

  escena.add(new THREE.HemisphereLight(0xfafbfc, 0x9aa3af, 1.25));
  const key = new THREE.DirectionalLight(0xfff8f0, 2.0);
  key.position.set(2.5, 3.5, 4.0);
  escena.add(key);
  const rim = new THREE.DirectionalLight(0xe6ecf4, 1.15);
  rim.position.set(-2.8, 1.5, -3.0);
  escena.add(rim);

  const { maniqui, porRegion, meshesInteractivos } = construirManiqui();
  escena.add(maniqui);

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
    for (const [nombre, meshes] of Object.entries(porRegion)) {
      const def = REGIONES[nombre];
      const tieneSint = def.zonas.some((z) => zonasMarcadas.has(z));
      let objetivo = COLORES.base;
      if (regionActiva === nombre) objetivo = COLORES.activa;
      else if (regionHover === nombre) objetivo = COLORES.hover;
      else if (tieneSint) objetivo = COLORES.conSintomas;
      for (const m of meshes) m.material.color.copy(objetivo);
    }
  }

  function activarBotonExtra(id) {
    extra.querySelectorAll('.chip.zona').forEach((b) => {
      b.classList.toggle('activa', b.dataset.region === id);
    });
  }

  function seleccionarRegion(reg) {
    const def = REGIONES[reg];
    if (!def) return;
    regionActiva = reg;
    activarBotonExtra(null);
    actualizarColores();
    alElegir(def.zonas, def.titulo);
  }

  // Botones accesibles por teclado para las 6 regiones 3D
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
  let arrastrando = false;
  let movio = false;
  let xInicio = 0;
  let rotObj = 0;

  function hitTest(ev) {
    const rect = renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    mouse.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse, camara);
    const hits = raycaster.intersectObjects(meshesInteractivos, false);
    return hits.length ? hits[0].object.userData.region : null;
  }

  const dom = renderer.domElement;
  dom.style.cursor = 'pointer';
  const onPointerUp = () => { arrastrando = false; };
  dom.addEventListener('pointerdown', (e) => {
    arrastrando = true;
    movio = false;
    xInicio = e.clientX;
  });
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
  dom.addEventListener('pointerleave', () => {
    regionHover = null;
    actualizarColores();
  });
  dom.addEventListener('click', (e) => {
    if (movio) return;
    const reg = hitTest(e);
    if (reg) seleccionarRegion(reg);
  });

  let vivo = true;
  let rafId = 0;
  function animar() {
    if (!vivo) return;
    rafId = requestAnimationFrame(animar);
    if (document.hidden || canvasBox.clientWidth === 0) return;
    maniqui.rotation.y += (rotObj - maniqui.rotation.y) * 0.12;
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
        if (n.geometry) n.geometry.dispose();
        if (n.material) {
          const mats = Array.isArray(n.material) ? n.material : [n.material];
          for (const m of mats) m.dispose();
        }
      });
      renderer.dispose();
      el.innerHTML = '';
    },
  };
}

window.MapaCuerpo3DClay = { montar };
window.MapaCuerpo3D = window.MapaCuerpo3DClay;
window.dispatchEvent(new Event('mapa3d-listo'));
