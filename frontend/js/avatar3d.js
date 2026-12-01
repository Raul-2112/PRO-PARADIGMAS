// Avatar 3D de la Dra. Lia con Three.js (vendor/three.module.js).
// Personaje estilizado hecho con geometría propia (sin modelos externos):
// cabeza esculpida deformando una esfera, ojos con iris, párpados y pestañas,
// cejas curvas, boca con labios y dientes que se regeneran para la
// sincronización de labios, peinado por capas, gafas, bata, gafete y estetoscopio.
// Misma interfaz que avatar2d.js:  const a = Avatar3D.montar(el); a.setEstado(e); a.boca(abierta); a.destruir();
// Si WebGL no está disponible, montar() lanza un error y app.js usa el avatar 2D.
import * as THREE from '../vendor/three.module.js';

// ---------------------------------------------------------------- paleta
const C = {
  piel: 0xf3c9a8, pielSombra: 0xe2a986, labio: 0xc4645c, bocaInt: 0x5b1e22,
  pelo: 0x3a2418, peloBrillo: 0x5a3626, iris: 0x6b4226, blanco: 0xfbfbfb,
  bata: 0xf7f9fb, scrub: 0x2f8f9d, montura: 0x6e3f2e, metal: 0xb9c4cc, tubo: 0x2d3a46,
};

// Objetivos por estado.
//   cejaY/cejaRot: altura e inclinación de las cejas (rot > 0 = alegres, < 0 = preocupadas)
//   sonrisa: -1..1   parpado: giro del párpado superior en radianes (-0.8 muy abierto .. 0 entrecerrado .. 1.55 cerrado)
//   inclina: inclinación lateral de la cabeza   mira: mirada vertical (+ arriba)
const ESTADOS = {
  saludo:     { cejaY: 0.03,  cejaRot: 0.10,  sonrisa: 1.0,  parpado: -0.42, inclina: 0.06, mira: 0,     saluda: true,  asiente: false, halo: 0xd9f0f3 },
  escuchando: { cejaY: 0.025, cejaRot: 0.05,  sonrisa: 0.45, parpado: -0.66, inclina: 0.16, mira: 0,     saluda: false, asiente: false, halo: 0xd9f0f3 },
  pensando:   { cejaY: 0.035, cejaRot: 0.12,  sonrisa: 0.15, parpado: -0.55, inclina: -0.07,mira: 0.3,   saluda: false, asiente: false, halo: 0xe4ecf5 },
  hablando:   { cejaY: 0.01,  cejaRot: 0.04,  sonrisa: 0.5,  parpado: -0.58, inclina: 0,    mira: 0,     saluda: false, asiente: false, halo: 0xd9f0f3 },
  preocupada: { cejaY: 0.015, cejaRot: -0.28, sonrisa: -0.55,parpado: -0.3, inclina: 0.08, mira: -0.08, saluda: false, asiente: false, halo: 0xfbe3bd },
  emergencia: { cejaY: -0.015,cejaRot: -0.4,  sonrisa: -0.6, parpado: -0.78, inclina: 0,    mira: 0,     saluda: false, asiente: false, halo: 0xf6c4bd },
  despedida:  { cejaY: 0.03,  cejaRot: 0.10,  sonrisa: 1.0,  parpado: -0.12, inclina: 0.05, mira: 0,     saluda: false, asiente: true,  halo: 0xd9f0f3 },
};

// ---------------------------------------------------------------- utilidades
const lerp = (a, b, k) => a + (b - a) * k;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

function piel(extra = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: C.piel, roughness: 0.62, metalness: 0,
    sheen: 0.35, sheenColor: new THREE.Color(0xff9a7a), sheenRoughness: 0.6, ...extra,
  });
}
function mate(color, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0, ...extra });
}

function texturaCanvas(w, h, dibujar) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  dibujar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function degradadoRadial(colorCentro, alfaCentro = 1) {
  return texturaCanvas(128, 128, (g, w, h) => {
    const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    r.addColorStop(0, colorCentro.replace('A', alfaCentro));
    r.addColorStop(1, colorCentro.replace('A', 0));
    g.fillStyle = r; g.fillRect(0, 0, w, h);
  });
}

// ---------------------------------------------------------------- cabeza
// Esfera deformada: mandíbula y mentón más estrechos, nuca aplanada.
function geometriaCabeza() {
  const g = new THREE.SphereGeometry(0.6, 72, 56);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const t = y / 0.6;
    let sx = 0.9, sz = 1;
    if (t < 0) { sx *= 1 - 0.2 * t * t * t * -1 - 0.06 * t * t; sz *= 1 - 0.1 * t * t; }   // mandíbula
    if (t < -0.55) z += (t + 0.55) * -0.05;                          // mentón adelante
    if (t > -0.1 && t < 0.25) sx *= 1.02;                            // pómulos
    if (z < 0) z *= 0.94;                                            // nuca
    p.setXYZ(i, x * sx, y * 1.05, z * sz);
  }
  g.computeVertexNormals();
  return g;
}

function crearOjo(lado) {
  const ojo = new THREE.Group();
  ojo.position.set(0.2 * lado, 0.035, 0.455);
  ojo.rotation.y = 0.2 * lado;

  const esclera = new THREE.Mesh(new THREE.SphereGeometry(0.108, 32, 24), mate(C.blanco, { roughness: 0.25 }));
  ojo.add(esclera);

  // iris y pupila en un pivote que gira (mirada)
  const mirada = new THREE.Group();
  ojo.add(mirada);
  const texIris = texturaCanvas(128, 128, (g, w) => {
    const c = w / 2;
    const r = g.createRadialGradient(c, c, 4, c, c, c);
    r.addColorStop(0, '#2a160c'); r.addColorStop(0.42, '#3b2414');
    r.addColorStop(0.45, '#8a5a35'); r.addColorStop(0.85, '#6b4226'); r.addColorStop(1, '#2b1a10');
    g.fillStyle = r; g.beginPath(); g.arc(c, c, c, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(255,220,170,.18)'; g.lineWidth = 2;
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 14) {
      g.beginPath(); g.moveTo(c + Math.cos(a) * 26, c + Math.sin(a) * 26);
      g.lineTo(c + Math.cos(a) * 54, c + Math.sin(a) * 54); g.stroke();
    }
  });
  const iris = new THREE.Mesh(new THREE.CircleGeometry(0.072, 40),
    new THREE.MeshStandardMaterial({ map: texIris, roughness: 0.25 }));
  iris.position.z = 0.1065;
  mirada.add(iris);
  const brillo = new THREE.Mesh(new THREE.CircleGeometry(0.019, 16), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  brillo.position.set(0.026, 0.028, 0.1085);
  mirada.add(brillo);
  const brillo2 = new THREE.Mesh(new THREE.CircleGeometry(0.007, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  brillo2.position.set(-0.022, -0.024, 0.1085);
  mirada.add(brillo2);

  // párpado superior: casquete que rota sobre el ojo; lleva las pestañas
  const parpadoSup = new THREE.Group();
  parpadoSup.rotation.x = -0.5;   // abierto: el borde queda sobre el iris
  ojo.add(parpadoSup);
  const casquete = new THREE.Mesh(new THREE.SphereGeometry(0.114, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    piel({ color: C.pielSombra, side: THREE.DoubleSide }));
  parpadoSup.add(casquete);
  const pestanas = new THREE.Mesh(new THREE.TorusGeometry(0.116, 0.01, 6, 28, Math.PI), mate(0x1d120c));
  pestanas.rotation.x = Math.PI / 2;
  parpadoSup.add(pestanas);
  // rabillo de las pestañas
  const rabillo = new THREE.Mesh(new THREE.ConeGeometry(0.009, 0.05, 6), mate(0x1d120c));
  rabillo.position.set(0.11 * lado, 0.012, 0.0);
  rabillo.rotation.z = -1.2 * lado;
  parpadoSup.add(rabillo);

  // párpado inferior
  const parpadoInf = new THREE.Mesh(new THREE.SphereGeometry(0.112, 32, 12, 0, Math.PI * 2, Math.PI * 0.68, Math.PI * 0.32),
    piel({ color: C.pielSombra, side: THREE.DoubleSide }));
  ojo.add(parpadoInf);

  return { ojo, mirada, parpadoSup };
}

function crearCeja(lado) {
  const curva = new THREE.CatmullRomCurve3([v3(-0.085, -0.008, 0), v3(-0.03, 0.018, 0.01), v3(0.03, 0.02, 0.008), v3(0.09, -0.004, -0.01)]);
  const ceja = new THREE.Mesh(new THREE.TubeGeometry(curva, 24, 0.0165, 8, false), mate(C.pelo, { roughness: 0.8 }));
  const pivote = new THREE.Group();
  pivote.position.set(0.205 * lado, 0.205, 0.535);
  pivote.rotation.y = 0.28 * lado;
  ceja.scale.x = lado;            // espejo: la cola de la ceja hacia afuera
  pivote.add(ceja);
  return pivote;
}

// ---------------------------------------------------------------- boca
// Se regenera según sonrisa (-1..1) y apertura (0..1).
function crearBoca() {
  const grupo = new THREE.Group();
  grupo.position.set(0, -0.285, 0.505);
  grupo.rotation.x = -0.22;
  const matLabio = piel({ color: C.labio, roughness: 0.45, sheen: 0.5 });
  const matInt = mate(C.bocaInt, { side: THREE.DoubleSide });
  const matDientes = mate(0xffffff, { roughness: 0.3 });
  let sup = null, inf = null, interior = null, dientes = null;
  let ultimo = { s: 99, a: 99 };

  function curvas(s, a) {
    const w = 0.105 - a * 0.012;
    const esquina = 0.03 * s - 0.004;
    const supC = 0.012 + a * 0.012 - Math.max(0, s) * 0.004;
    const infC = -0.012 - a * 0.085 - Math.max(0, s) * 0.022 + Math.max(0, -s) * 0.012;
    const arriba = new THREE.CatmullRomCurve3([
      v3(-w, esquina, -0.01), v3(-w * 0.5, supC + 0.004 + s * 0.006, 0.006), v3(0, supC, 0.012),
      v3(w * 0.5, supC + 0.004 + s * 0.006, 0.006), v3(w, esquina, -0.01)]);
    const abajo = new THREE.CatmullRomCurve3([
      v3(-w, esquina, -0.01), v3(-w * 0.5, infC * 0.78 + esquina * 0.25, 0.008), v3(0, infC, 0.014),
      v3(w * 0.5, infC * 0.78 + esquina * 0.25, 0.008), v3(w, esquina, -0.01)]);
    return { arriba, abajo, w, supC, infC };
  }

  function actualizar(s, a) {
    if (Math.abs(s - ultimo.s) < 0.01 && Math.abs(a - ultimo.a) < 0.01) return;
    ultimo = { s, a };
    const { arriba, abajo, supC, infC } = curvas(s, a);
    for (const m of [sup, inf, interior, dientes]) if (m) { grupo.remove(m); m.geometry.dispose(); }
    sup = new THREE.Mesh(new THREE.TubeGeometry(arriba, 32, 0.014, 8, false), matLabio);
    inf = new THREE.Mesh(new THREE.TubeGeometry(abajo, 32, 0.019, 8, false), matLabio);
    // interior: contorno cerrado entre los dos labios
    const forma = new THREE.Shape();
    const pa = arriba.getPoints(24), pb = abajo.getPoints(24).reverse();
    forma.moveTo(pa[0].x, pa[0].y);
    for (const p of pa) forma.lineTo(p.x, p.y);
    for (const p of pb) forma.lineTo(p.x, p.y);
    interior = new THREE.Mesh(new THREE.ShapeGeometry(forma), matInt);
    interior.position.z = -0.004;
    // dientes superiores, visibles al abrir
    const altoD = Math.min(0.03, Math.max(0, (supC - infC) * 0.45));
    const fd = new THREE.Shape();
    const wd = 0.062;
    fd.moveTo(-wd, supC); fd.lineTo(wd, supC);
    fd.quadraticCurveTo(wd, supC - altoD, wd - 0.01, supC - altoD);
    fd.lineTo(-wd + 0.01, supC - altoD);
    fd.quadraticCurveTo(-wd, supC - altoD, -wd, supC);
    dientes = new THREE.Mesh(new THREE.ShapeGeometry(fd), matDientes);
    dientes.position.z = 0.002;
    dientes.visible = a > 0.12;
    grupo.add(interior, dientes, sup, inf);
  }
  actualizar(0.5, 0);
  return { grupo, actualizar };
}

// ---------------------------------------------------------------- personaje
function construir() {
  const raiz = new THREE.Group();
  const matPelo = new THREE.MeshPhysicalMaterial({ color: C.pelo, roughness: 0.62, sheen: 0.25, sheenColor: new THREE.Color(C.peloBrillo), sheenRoughness: 0.35 });

  // ----- cuerpo: bata abierta en V sobre un uniforme verde azulado
  const perfil = [
    [0.0, -0.86], [0.21, -0.86], [0.26, -0.93], [0.42, -1.02], [0.66, -1.1], [0.84, -1.22],
    [0.93, -1.4], [0.97, -1.7], [0.99, -2.3],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const scrub = new THREE.Mesh(new THREE.LatheGeometry(perfil.map((p) => new THREE.Vector2(p.x * 0.97, p.y)), 64), mate(C.scrub, { roughness: 0.85 }));
  scrub.scale.z = 0.62;
  raiz.add(scrub);
  const bata = new THREE.Mesh(new THREE.LatheGeometry(perfil.slice(2), 72, 0.42, Math.PI * 2 - 0.84),
    mate(C.bata, { roughness: 0.75, side: THREE.DoubleSide }));
  bata.scale.set(1.015, 1, 0.65);
  raiz.add(bata);
  // solapas
  for (const lado of [-1, 1]) {
    const f = new THREE.Shape();
    f.moveTo(0, 0); f.lineTo(0.2, -0.04); f.lineTo(0.12, -0.5); f.lineTo(0.02, -0.62); f.lineTo(-0.02, -0.3);
    const solapa = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: 0.015, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 }),
      mate(0xffffff, { roughness: 0.7 }));
    solapa.position.set(0.13 * lado, -1.0, 0.43);
    solapa.scale.x = lado;
    solapa.rotation.set(-0.35, 0.45 * lado, 0.12 * lado);
    raiz.add(solapa);
  }
  // cuello del uniforme (V) en piel
  const v = new THREE.Shape();
  v.moveTo(-0.13, 0); v.lineTo(0.13, 0); v.lineTo(0, -0.2); v.lineTo(-0.13, 0);
  const escote = new THREE.Mesh(new THREE.ShapeGeometry(v), piel());
  escote.position.set(0, -0.93, 0.3); escote.rotation.x = -0.45;
  raiz.add(escote);
  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.25, 0.42, 32), piel());
  cuello.position.y = -0.74;
  const sombraCuello = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.215, 0.06, 32), piel({ color: C.pielSombra }));
  sombraCuello.position.y = -0.77;
  raiz.add(sombraCuello);
  raiz.add(cuello);

  // gafete
  const texGafete = texturaCanvas(256, 96, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1f7a8c'; g.fillRect(0, 0, w, 24);
    g.fillStyle = '#ffffff'; g.font = 'bold 16px sans-serif'; g.fillText('MediLog', 10, 18);
    g.fillStyle = '#1d2733'; g.font = 'bold 30px sans-serif'; g.fillText('Dra. Lia', 12, 60);
    g.fillStyle = '#5b6b7c'; g.font = '17px sans-serif'; g.fillText('Medicina general', 12, 85);
  });
  const gafete = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.113), new THREE.MeshStandardMaterial({ map: texGafete, roughness: 0.4 }));
  gafete.position.set(-0.43, -1.3, 0.52);
  gafete.rotation.y = -0.42;
  raiz.add(gafete);
  // bolígrafo en el bolsillo
  const boli = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.12, 4, 8), mate(0x1f7a8c, { roughness: 0.3 }));
  boli.position.set(0.42, -1.4, 0.53); boli.rotation.z = 0.08;
  raiz.add(boli);

  // estetoscopio alrededor del cuello
  const matTubo = mate(C.tubo, { roughness: 0.4 });
  const ladoIzq = new THREE.CatmullRomCurve3([v3(0, -0.9, -0.2), v3(-0.24, -0.95, -0.05), v3(-0.33, -1.06, 0.2), v3(-0.3, -1.3, 0.42), v3(-0.18, -1.58, 0.5)]);
  const ladoDer = new THREE.CatmullRomCurve3([v3(0, -0.9, -0.2), v3(0.24, -0.95, -0.05), v3(0.33, -1.06, 0.2), v3(0.31, -1.28, 0.44), v3(0.26, -1.42, 0.47)]);
  raiz.add(new THREE.Mesh(new THREE.TubeGeometry(ladoIzq, 40, 0.019, 8, false), matTubo));
  raiz.add(new THREE.Mesh(new THREE.TubeGeometry(ladoDer, 40, 0.019, 8, false), matTubo));
  const campana = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.035, 32), mate(C.metal, { metalness: 0.85, roughness: 0.25 }));
  campana.position.set(-0.17, -1.63, 0.51); campana.rotation.set(Math.PI / 2 - 0.3, 0, 0);
  raiz.add(campana);
  const olivas = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), mate(C.metal, { metalness: 0.85, roughness: 0.25 }));
  olivas.position.set(0.26, -1.44, 0.48);
  raiz.add(olivas);

  // mano que saluda (sube desde abajo a la derecha)
  const brazo = new THREE.Group();
  brazo.position.set(1.05, -2.25, 0.35);
  const manga = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.75, 6, 16), mate(C.bata));
  manga.position.y = 0.4;
  const puño = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 8, 24), mate(0xe9eef2));
  puño.rotation.x = Math.PI / 2; puño.position.y = 0.8;
  const mano = new THREE.Group();
  mano.position.y = 1.0;
  const palma = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 18), piel());
  palma.scale.set(1, 1.05, 0.5);
  mano.add(palma);
  [-0.075, -0.025, 0.025, 0.075].forEach((x, i) => {
    const dedo = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.1 + (i === 1 || i === 2 ? 0.02 : 0), 4, 10), piel());
    dedo.position.set(x, 0.15 + (i === 1 || i === 2 ? 0.01 : 0), 0);
    dedo.rotation.z = -x * 1.2;
    mano.add(dedo);
  });
  const pulgar = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.08, 4, 10), piel());
  pulgar.position.set(-0.12, 0.02, 0.02); pulgar.rotation.z = 0.9;
  mano.add(pulgar);
  brazo.add(manga, puño, mano);
  brazo.rotation.z = -1.3;   // en reposo, fuera del cuadro a la derecha
  raiz.add(brazo);

  // ----- cabeza
  const cabeza = new THREE.Group();
  cabeza.position.y = -0.22;
  raiz.add(cabeza);
  cabeza.add(new THREE.Mesh(geometriaCabeza(), piel()));

  for (const lado of [-1, 1]) {
    const oreja = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 16), piel());
    oreja.scale.set(0.45, 1, 0.75); oreja.position.set(0.535 * lado, -0.02, -0.02);
    cabeza.add(oreja);
    const arete = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), mate(0xd4af6a, { metalness: 0.9, roughness: 0.2 }));
    arete.position.set(0.55 * lado, -0.1, 0.0);
    cabeza.add(arete);
  }

  const nariz = new THREE.Mesh(new THREE.SphereGeometry(0.05, 24, 18), piel());
  nariz.scale.set(0.95, 0.9, 1.05); nariz.position.set(0, -0.11, 0.57);
  cabeza.add(nariz);
  const puente = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.12, 4, 12), piel());
  puente.position.set(0, -0.04, 0.56); puente.rotation.x = 0.25;
  cabeza.add(puente);

  // rubor
  const texRubor = degradadoRadial('rgba(240,120,110,A)', 0.55);
  for (const lado of [-1, 1]) {
    const rubor = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.13), new THREE.MeshBasicMaterial({ map: texRubor, transparent: true, depthWrite: false }));
    rubor.position.set(0.29 * lado, -0.13, 0.5); rubor.rotation.y = 0.5 * lado;
    cabeza.add(rubor);
  }

  const ojos = [crearOjo(-1), crearOjo(1)];
  for (const o of ojos) cabeza.add(o.ojo);
  const cejas = [crearCeja(-1), crearCeja(1)];
  for (const c of cejas) cabeza.add(c);
  const boca = crearBoca();
  cabeza.add(boca.grupo);

  // gafas de montura redondeada
  const matMontura = new THREE.MeshPhysicalMaterial({ color: C.montura, roughness: 0.3, clearcoat: 0.8 });
  const matLente = new THREE.MeshPhysicalMaterial({ color: 0xdff3ff, roughness: 0.05, transmission: 0, transparent: true, opacity: 0.12, depthWrite: false });
  function rectRedondo(w, h, r) {
    const s = new THREE.Shape();
    s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r);
    s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h);
    s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
    return s;
  }
  for (const lado of [-1, 1]) {
    const marco = rectRedondo(0.125, 0.092, 0.06);
    marco.holes.push(rectRedondo(0.105, 0.074, 0.05));
    const aro = new THREE.Mesh(new THREE.ExtrudeGeometry(marco, { depth: 0.012, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 16 }), matMontura);
    aro.position.set(0.205 * lado, 0.04, 0.585); aro.rotation.y = 0.16 * lado;
    cabeza.add(aro);
    const lente = new THREE.Mesh(new THREE.ShapeGeometry(rectRedondo(0.106, 0.075, 0.05)), matLente);
    lente.position.set(0.205 * lado, 0.04, 0.59); lente.rotation.y = 0.16 * lado;
    cabeza.add(lente);
    const patilla = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.014, 0.52), matMontura);
    patilla.position.set(0.335 * lado, 0.06, 0.31); patilla.rotation.y = 0.1 * lado;
    cabeza.add(patilla);
  }
  const puenteGafas = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(-0.08, 0.06, 0.6), v3(0, 0.085, 0.615), v3(0.08, 0.06, 0.6)]), 12, 0.008, 6), matMontura);
  cabeza.add(puenteGafas);

  // ----- cabello por capas
  const casco = new THREE.Mesh(new THREE.SphereGeometry(0.645, 64, 40, 0, Math.PI * 2, 0, Math.PI * 0.6), matPelo);
  casco.scale.set(0.95, 1.13, 1.0);
  casco.position.set(0, 0.05, -0.04);
  casco.rotation.x = -0.5;
  cabeza.add(casco);
  // flequillo de lado: dos mechones grandes
  const mechon1 = new THREE.Mesh(new THREE.SphereGeometry(0.4, 40, 28), matPelo);
  mechon1.scale.set(1.02, 0.36, 0.55);
  mechon1.position.set(0.12, 0.47, 0.33); mechon1.rotation.set(0.5, 0.15, -0.32);
  cabeza.add(mechon1);
  const mechon2 = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 24), matPelo);
  mechon2.scale.set(0.95, 0.42, 0.55);
  mechon2.position.set(-0.3, 0.42, 0.3); mechon2.rotation.set(0.55, -0.35, 0.55);
  cabeza.add(mechon2);
  // melena que cae por detrás hasta los hombros
  const melena = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 0.55, 12, 32), matPelo);
  melena.scale.set(1.18, 1, 0.62);
  melena.position.set(0, -0.2, -0.24);
  cabeza.add(melena);
  // mechones laterales que enmarcan la cara y caen hasta la mandíbula
  for (const lado of [-1, 1]) {
    const lateral = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.62, 8, 16), matPelo);
    lateral.position.set(0.53 * lado, -0.12, 0.1); lateral.rotation.set(0.12, 0, -0.1 * lado);
    lateral.scale.set(0.85, 1, 1.25);
    cabeza.add(lateral);
    const punta = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 16), matPelo);
    punta.scale.set(0.9, 0.7, 1.2);
    punta.position.set(0.56 * lado, -0.48, 0.12);
    cabeza.add(punta);
  }
  // moño alto con liga
  const mono = new THREE.Mesh(new THREE.SphereGeometry(0.25, 40, 30), matPelo);
  mono.position.set(0, 0.6, -0.36); mono.scale.set(1, 0.92, 0.95);
  cabeza.add(mono);
  const liga = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 10, 30), mate(C.scrub, { roughness: 0.5 }));
  liga.position.set(0, 0.5, -0.27); liga.rotation.x = 1.0;
  cabeza.add(liga);

  return { raiz, cabeza, brazo, mano, ojos, cejas, boca };
}

// ---------------------------------------------------------------- montaje
function montar(contenedor) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  if (!renderer.getContext()) throw new Error('WebGL no disponible');
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  contenedor.innerHTML = '';
  contenedor.appendChild(renderer.domElement);

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
  camara.position.set(0, -0.36, 6.0);
  camara.lookAt(0, -0.58, 0);

  // iluminación de estudio: principal cálida, relleno frío y contraluz
  escena.add(new THREE.HemisphereLight(0xfffaf2, 0x8fa3b3, 1.1));
  const principal = new THREE.DirectionalLight(0xfff1e2, 2.4);
  principal.position.set(2.5, 3, 4);
  escena.add(principal);
  const relleno = new THREE.DirectionalLight(0xd8ecff, 0.9);
  relleno.position.set(-3.5, 0.5, 2.5);
  escena.add(relleno);
  const contraluz = new THREE.DirectionalLight(0xffffff, 1.6);
  contraluz.position.set(0, 2.5, -4);
  escena.add(contraluz);

  // halo de fondo que cambia de color con el estado
  const halo = new THREE.Mesh(new THREE.CircleGeometry(1.75, 64),
    new THREE.MeshBasicMaterial({ map: degradadoRadial('rgba(255,255,255,A)', 1), color: ESTADOS.saludo.halo, transparent: true, depthWrite: false }));
  halo.position.set(0, -0.45, -1.2);
  escena.add(halo);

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
  let abierta = 0, abiertaObj = 0, sonrisa = 1, parpado = -0.42;
  let parpadeo = 0, proximoParpadeo = 1.5;
  let sacada = { x: 0, y: 0 }, proximaSacada = 1;
  let tSaludo = 0;
  const colorHalo = new THREE.Color(ESTADOS.saludo.halo);
  const reloj = new THREE.Clock();
  let vivo = true;

  function animar() {
    if (!vivo) return;
    requestAnimationFrame(animar);
    const dt = Math.min(reloj.getDelta(), 0.05);
    const t = reloj.elapsedTime;
    const k = 1 - Math.pow(0.002, dt);   // suavizado independiente del framerate

    // respiración y balanceo leve
    m.raiz.position.y = Math.sin(t * 1.5) * 0.012;
    m.raiz.rotation.y = Math.sin(t * 0.37) * 0.035;
    // cabeza
    const asentir = objetivo.asiente ? Math.sin(t * 5.5) * 0.1 : 0;
    const habla = abiertaObj > 0 ? Math.sin(t * 7) * 0.015 : 0;
    m.cabeza.rotation.z = lerp(m.cabeza.rotation.z, objetivo.inclina, k * 0.6);
    m.cabeza.rotation.x = lerp(m.cabeza.rotation.x, -objetivo.mira * 0.45 + asentir + habla, k * 0.7);
    m.cabeza.rotation.y = lerp(m.cabeza.rotation.y, Math.sin(t * 0.6) * 0.07 + sacada.x * 0.3, k * 0.3);

    // mirada con movimientos sacádicos
    proximaSacada -= dt;
    if (proximaSacada <= 0) {
      sacada = { x: (Math.random() - 0.5) * 0.25, y: (Math.random() - 0.5) * 0.12 };
      proximaSacada = 1.2 + Math.random() * 2.2;
    }
    for (const o of m.ojos) {
      o.mirada.rotation.y = lerp(o.mirada.rotation.y, sacada.x, 0.35);
      o.mirada.rotation.x = lerp(o.mirada.rotation.x, -(objetivo.mira * 0.9 + sacada.y), k);
    }
    // párpados: apertura por estado + parpadeo
    proximoParpadeo -= dt;
    if (proximoParpadeo <= 0) { parpadeo = 0.14; proximoParpadeo = 2.2 + Math.random() * 3.2; }
    parpadeo = Math.max(0, parpadeo - dt);
    parpado = lerp(parpado, objetivo.parpado - Math.max(0, objetivo.mira) * 0.4, k);
    const cierre = parpadeo > 0 ? 1.55 : parpado;
    for (const o of m.ojos) o.parpadoSup.rotation.x = lerp(o.parpadoSup.rotation.x, cierre, parpadeo > 0 ? 0.7 : k);

    // cejas
    m.cejas.forEach((c, i) => {
      const lado = i === 0 ? -1 : 1;
      c.position.y = lerp(c.position.y, 0.205 + objetivo.cejaY, k);
      c.rotation.z = lerp(c.rotation.z, -objetivo.cejaRot * lado, k);
    });

    // boca: sonrisa + apertura (sincronización de labios)
    sonrisa = lerp(sonrisa, objetivo.sonrisa, k);
    abierta = lerp(abierta, abiertaObj, 0.4);
    m.boca.actualizar(sonrisa, abierta);

    // saludo con la mano
    if (objetivo.saluda && tSaludo < 3.2) {
      tSaludo += dt;
      m.brazo.rotation.z = lerp(m.brazo.rotation.z, 0.12, k * 1.5);
      m.mano.rotation.z = Math.sin(t * 9) * 0.35;
    } else {
      m.brazo.rotation.z = lerp(m.brazo.rotation.z, -1.3, k * 0.8);
      m.mano.rotation.z = lerp(m.mano.rotation.z, 0, k);
    }

    // halo
    colorHalo.set(objetivo.halo);
    halo.material.color.lerp(colorHalo, k * 0.5);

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
    // apertura variable para que el habla no se vea mecánica
    boca(a) { abiertaObj = a ? 0.55 + Math.random() * 0.45 : 0; },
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
