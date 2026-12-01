// Avatar 3D de la Dra. Lia con Three.js (vendor/three.module.js).
// Geometría propia (cabeza, ojos, cejas, boca, gafas, bata y brazo como mallas)
// para controlar las expresiones y la sincronización de labios sin modelos externos.
// Misma interfaz que avatar2d.js:  const a = Avatar3D.montar(el); a.setEstado(e); a.boca(abierta); a.destruir();
// Si WebGL no está disponible, montar() lanza un error y app.js usa el avatar 2D.
import * as THREE from '../vendor/three.module.js';

const PIEL = 0xf1c7a6, PELO = 0x3a2a22, BATA = 0xffffff, LABIO = 0xb5524c;

// Objetivos por estado: cejas (altura, inclinación), boca (curva: + sonrisa, - preocupación),
// cabeza (inclinación lateral, mirada vertical), brazo (saludo), asentir, color de fondo.
const ESTADOS = {
  saludo:     { cejaY: 0.04, cejaRot: 0.12, curva: 1,    inclina: 0,    mira: 0,     saluda: true,  asiente: false },
  escuchando: { cejaY: 0.05, cejaRot: 0.05, curva: 0.3,  inclina: 0.18, mira: 0,     saluda: false, asiente: false },
  pensando:   { cejaY: 0.06, cejaRot: 0.1,  curva: 0,    inclina: -0.08,mira: 0.22,  saluda: false, asiente: false },
  hablando:   { cejaY: 0.02, cejaRot: 0.05, curva: 0.35, inclina: 0,    mira: 0,     saluda: false, asiente: false },
  preocupada: { cejaY: 0.0,  cejaRot: -0.25,curva: -0.7, inclina: 0.06, mira: -0.05, saluda: false, asiente: false },
  emergencia: { cejaY: -0.02,cejaRot: -0.32,curva: -0.3, inclina: 0,    mira: 0,     saluda: false, asiente: false },
  despedida:  { cejaY: 0.04, cejaRot: 0.12, curva: 1,    inclina: 0,    mira: 0,     saluda: false, asiente: true  },
};

function mat(color, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.0, ...extra });
}

function construir() {
  const raiz = new THREE.Group();

  // ---------------------------------------------------------------- cuerpo
  const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.95, 1.3, 32), mat(BATA));
  cuerpo.position.y = -1.55;
  raiz.add(cuerpo);
  const camisa = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 3), mat(0x7cc4cf));
  camisa.rotation.z = Math.PI; camisa.position.set(0, -1.05, 0.5);
  raiz.add(camisa);
  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.4, 20), mat(PIEL));
  cuello.position.y = -0.85;
  raiz.add(cuello);
  // estetoscopio
  const esteto = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.025, 8, 40, Math.PI), mat(0x3b4a5a));
  esteto.rotation.set(Math.PI * 0.55, 0, Math.PI);
  esteto.position.set(0, -1.05, 0.25);
  raiz.add(esteto);
  const campana = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 20), mat(0x9aa7b4, { metalness: 0.6, roughness: 0.3 }));
  campana.rotation.x = Math.PI / 2; campana.position.set(-0.32, -1.45, 0.62);
  raiz.add(campana);

  // brazo para saludar (pivote en el hombro)
  const brazo = new THREE.Group();
  brazo.position.set(0.78, -1.15, 0.1);
  const manga = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.9, 16), mat(BATA));
  manga.position.y = 0.45;
  const mano = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 16), mat(PIEL));
  mano.position.y = 0.98;
  brazo.add(manga, mano);
  brazo.rotation.z = -2.95; // abajo, junto al cuerpo
  raiz.add(brazo);

  // ---------------------------------------------------------------- cabeza
  const cabeza = new THREE.Group();
  raiz.add(cabeza);
  const cara = new THREE.Mesh(new THREE.SphereGeometry(0.62, 48, 40), mat(PIEL));
  cara.scale.set(0.9, 1.08, 0.92);
  cabeza.add(cara);
  for (const s of [-1, 1]) {
    const oreja = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), mat(0xe8b896));
    oreja.scale.set(0.6, 1, 0.6); oreja.position.set(0.56 * s, 0, -0.02);
    cabeza.add(oreja);
  }
  // cabello: casco posterior + flequillo + moño
  const pelo = new THREE.Mesh(new THREE.SphereGeometry(0.66, 40, 30, 0, Math.PI * 2, 0, Math.PI * 0.58), mat(PELO));
  pelo.scale.set(0.95, 1.1, 1.0); pelo.position.set(0, 0.03, -0.06); pelo.rotation.x = -0.35;
  cabeza.add(pelo);
  const flequillo = new THREE.Mesh(new THREE.SphereGeometry(0.64, 40, 20, Math.PI * 0.15, Math.PI * 0.7, 0, Math.PI * 0.3), mat(PELO));
  flequillo.scale.set(0.92, 1.1, 0.96); flequillo.position.y = 0.04;
  cabeza.add(flequillo);
  const mono = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 20), mat(PELO));
  mono.position.set(0, 0.62, -0.32);
  cabeza.add(mono);
  const nariz = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), mat(0xe8b896));
  nariz.scale.set(0.9, 1.1, 1.1); nariz.position.set(0, -0.05, 0.58);
  cabeza.add(nariz);
  for (const s of [-1, 1]) {
    const mejilla = new THREE.Mesh(new THREE.CircleGeometry(0.08, 20), mat(0xf3a7a0, { transparent: true, opacity: 0.45 }));
    mejilla.position.set(0.27 * s, -0.12, 0.54); mejilla.rotation.y = 0.45 * s;
    cabeza.add(mejilla);
  }

  // ojos (con párpados que parpadean escalando en Y)
  const ojos = [];
  for (const s of [-1, 1]) {
    const g = new THREE.Group();
    g.position.set(0.2 * s, 0.1, 0.5);
    const blanco = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 16), mat(0xffffff, { roughness: 0.3 }));
    blanco.scale.z = 0.5;
    const pupila = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), mat(0x2b2b33, { roughness: 0.2 }));
    pupila.position.z = 0.04;
    const brillo = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    brillo.position.set(0.018, 0.018, 0.085);
    g.add(blanco, pupila, brillo);
    cabeza.add(g);
    ojos.push({ g, pupila });
    // gafas
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.014, 8, 32), mat(0x6b5b53, { metalness: 0.3 }));
    aro.scale.set(1.15, 0.85, 1); aro.position.set(0.2 * s, 0.1, 0.56);
    cabeza.add(aro);
  }
  const puente = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.13, 8), mat(0x6b5b53));
  puente.rotation.z = Math.PI / 2; puente.position.set(0, 0.12, 0.6);
  cabeza.add(puente);

  // cejas
  const cejas = [-1, 1].map((s) => {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.03, 0.03), mat(PELO));
    c.position.set(0.2 * s, 0.27, 0.55);
    cabeza.add(c);
    return { c, s };
  });

  // boca: arco (labio) + interior que se abre al hablar
  const boca = new THREE.Group();
  boca.position.set(0, -0.3, 0.53);
  cabeza.add(boca);
  const labio = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 10, 30, Math.PI), mat(LABIO));
  labio.rotation.z = Math.PI; // arco hacia abajo = sonrisa
  boca.add(labio);
  const interior = new THREE.Mesh(new THREE.CircleGeometry(0.1, 30), mat(0x5a1f1d));
  interior.scale.set(1, 0.05, 1); interior.position.z = -0.005;
  boca.add(interior);

  return { raiz, cabeza, brazo, ojos, cejas, labio, interior, cuerpo };
}

function montar(contenedor) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  if (!renderer.getContext()) throw new Error('WebGL no disponible');
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  contenedor.innerHTML = '';
  contenedor.appendChild(renderer.domElement);

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camara.position.set(0, -0.35, 5.2);
  camara.lookAt(0, -0.45, 0);
  escena.add(new THREE.HemisphereLight(0xffffff, 0xb0c4d0, 1.6));
  const luz = new THREE.DirectionalLight(0xffffff, 1.6);
  luz.position.set(2, 3, 4);
  escena.add(luz);

  const m = construir();
  escena.add(m.raiz);

  function ajustar() {
    const w = contenedor.clientWidth || 260, h = contenedor.clientHeight || 260;
    renderer.setSize(w, h, false);
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
  }
  ajustar();
  const ro = new ResizeObserver(ajustar);
  ro.observe(contenedor);

  let objetivo = ESTADOS.saludo;
  let abierta = 0, abiertaObj = 0, curva = 1;
  let parpadeo = 0, proximoParpadeo = 2;
  let tSaludo = 0;
  const reloj = new THREE.Clock();
  let vivo = true;
  const lerp = (a, b, k) => a + (b - a) * k;

  function animar() {
    if (!vivo) return;
    requestAnimationFrame(animar);
    const dt = Math.min(reloj.getDelta(), 0.05);
    const t = reloj.elapsedTime;
    const k = 1 - Math.pow(0.001, dt); // suavizado independiente del framerate

    // respiración
    m.raiz.position.y = Math.sin(t * 1.6) * 0.015;
    // cabeza: inclinación, mirada y asentir
    const asentir = objetivo.asiente ? Math.sin(t * 6) * 0.12 : 0;
    m.cabeza.rotation.z = lerp(m.cabeza.rotation.z, objetivo.inclina, k * 0.5);
    m.cabeza.rotation.x = lerp(m.cabeza.rotation.x, -objetivo.mira + asentir, k * 0.6);
    m.cabeza.rotation.y = Math.sin(t * 0.5) * 0.06;
    // pupilas hacia arriba al pensar
    for (const o of m.ojos) o.pupila.position.y = lerp(o.pupila.position.y, objetivo.mira * 0.15, k);
    // parpadeo
    proximoParpadeo -= dt;
    if (proximoParpadeo <= 0) { parpadeo = 0.15; proximoParpadeo = 2.5 + Math.random() * 3; }
    parpadeo = Math.max(0, parpadeo - dt);
    const sy = parpadeo > 0 ? 0.1 : 1;
    for (const o of m.ojos) o.g.scale.y = lerp(o.g.scale.y, sy, 0.6);
    // cejas
    for (const { c, s } of m.cejas) {
      c.position.y = lerp(c.position.y, 0.27 + objetivo.cejaY, k);
      c.rotation.z = lerp(c.rotation.z, objetivo.cejaRot * s, k);
    }
    // boca: curva (sonrisa/preocupación) y apertura (lip-sync)
    curva = lerp(curva, objetivo.curva, k);
    m.labio.rotation.z = curva >= 0 ? Math.PI : 0;
    m.labio.scale.y = Math.max(0.15, Math.abs(curva)) * (curva >= 0 ? 1 : 1);
    m.labio.position.y = curva >= 0 ? 0.02 : -0.03;
    abierta = lerp(abierta, abiertaObj, 0.45);
    m.interior.scale.y = 0.05 + abierta * 0.6;
    m.interior.position.y = -0.02 - abierta * 0.03;
    // brazo: saluda moviendo la mano
    if (objetivo.saluda && tSaludo < 3) {
      tSaludo += dt;
      m.brazo.rotation.z = lerp(m.brazo.rotation.z, -0.35 + Math.sin(t * 9) * 0.3, k * 2);
    } else {
      m.brazo.rotation.z = lerp(m.brazo.rotation.z, -2.95, k * 0.6);
    }
    renderer.render(escena, camara);
  }
  animar();

  return {
    tipo: '3d',
    setEstado(e) {
      const nuevo = ESTADOS[e] || ESTADOS.hablando;
      if (nuevo.saluda && objetivo !== nuevo) tSaludo = 0;
      objetivo = nuevo;
    },
    boca(a) { abiertaObj = a ? 1 : 0; },
    destruir() {
      vivo = false;
      ro.disconnect();
      renderer.dispose();
      contenedor.innerHTML = '';
    },
  };
}

window.Avatar3D = { montar };
window.dispatchEvent(new Event('avatar3d-listo'));
