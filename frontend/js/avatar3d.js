// ============================================================================
// Avatar 3D de la Dra. Lia - Edición Editorial 3D / Design System "Superr"
// Motor: Three.js r160 (../vendor/three.module.js) - 100% procedural y offline.
//
// Estética:
//   - Estilo "Editorial Clay / Tactile 3D Toy" armonizado con Superr:
//     superficies mates aterciopeladas (MeshPhysicalMaterial con sheen),
//     paleta cálida (Cream Paper #fdfbf9, Dew Drop #f7efe9, Cocoa Ink #2b1a07,
//     Charcoal #171717, Marker Orange #ff6f1e, Burnt Sienna #ce500a),
//     iluminación cálida de estudio de tarde y pedestal/etiqueta estilo
//     "Name Label Sticker".
//
// Mejoras técnicas respecto a la versión anterior:
//   1. Cero fugas de GC en lip-sync: boca persistente con deformación in-place
//      de vértices/transformaciones (en lugar de destruir y recrear 4 meshes
//      en cada frame).
//   2. Limpieza completa de memoria WebGL en destruir() (geometrías, materiales
//      y CanvasTextures).
//   3. Pausa automática cuando la pestaña está oculta (visibilitychange) para
//      ahorrar CPU/GPU.
//   4. Escultura facial y capilar refinada: órbitas suaves, puente nasal,
//      orejas con concha, pestañas esculpidas, iris HD (256x256) con anillo
//      limbal y córnea brillante, gafas en Cocoa Ink, estetoscopio completo
//      con binaurales y campana satinada, gafete "Name Label Sticker" de Superr,
//      e indicadores 3D diegéticos (ondas de escucha, burbujas de pensamiento,
//      halo cálido de estado).
//   5. Seguimiento sutil de mirada hacia el puntero + micro-sacadas naturales.
//
// Contrato público idéntico a avatar2d.js:
//   const a = window.Avatar3D.montar(contenedor);
//   a.setEstado('saludo' | 'escuchando' | 'pensando' | 'hablando' |
//               'preocupada' | 'emergencia' | 'despedida');
//   a.boca(true | false);
//   a.destruir();
// ============================================================================
import * as THREE from '../vendor/three.module.js';

// ------------------------------------------------------------------ Paleta Superr 3D
const PALETA = {
  piel:        0xf4c8a6,
  pielSombra:  0xe1a682,
  pielRubor:   'rgba(235, 165, 130, A)', // rubor calido suave
  labio:       0xc86153,
  labioInt:    0x4a1a1d,
  diente:      0xfbfbfc,
  pelo:        0x2b1a07, // Cocoa Ink
  peloBrillo:  0x5c3921,
  iris:        0x5b371e,
  esclera:     0xfbfbfc,
  bata:        0xfbfbfc, // papel blanco neutro
  bataSombra:  0xe0e3e9, // sombra grisacea neutra para solapas/punos
  scrub:       0xce500a, // Burnt Sienna
  acento:      0xff6f1e, // Marker Orange
  tinta:       0x171717, // Charcoal
  montura:     0x2b1a07, // Cocoa Ink
  metal:       0xc4c9d0, // metal cepillado neutro
  oro:         0xd9a85c, // aretes sutiles
  sprout:      0x22c55e, // indicador positivo/listo
  sky:         0x3b82f6, // indicador pensando
};

// ------------------------------------------------------------------ Estados emocionales
const ESTADOS = {
  saludo: {
    cejaY: 0.032, cejaRot: 0.12, sonrisa: 0.95, parpado: -0.44,
    inclina: 0.07, giroY: 0.04, miraY: 0.0,
    saluda: true, asiente: false, escucha: false, piensa: false, alerta: false,
    halo: 0xecedf0, anillo: 0xff6f1e,
  },
  escuchando: {
    cejaY: 0.028, cejaRot: 0.06, sonrisa: 0.45, parpado: -0.68,
    inclina: 0.15, giroY: -0.05, miraY: 0.02,
    saluda: false, asiente: false, escucha: true, piensa: false, alerta: false,
    halo: 0xecedf0, anillo: 0x22c55e,
  },
  pensando: {
    cejaY: 0.038, cejaRot: 0.14, sonrisa: 0.12, parpado: -0.52,
    inclina: -0.09, giroY: 0.12, miraY: 0.28,
    saluda: false, asiente: false, escucha: false, piensa: true, alerta: false,
    halo: 0xe4e8ef, anillo: 0x3b82f6,
  },
  hablando: {
    cejaY: 0.014, cejaRot: 0.05, sonrisa: 0.48, parpado: -0.58,
    inclina: 0.0, giroY: 0.0, miraY: 0.0,
    saluda: false, asiente: false, escucha: false, piensa: false, alerta: false,
    halo: 0xecedf0, anillo: 0x171717,
  },
  preocupada: {
    cejaY: 0.016, cejaRot: -0.28, sonrisa: -0.52, parpado: -0.34,
    inclina: 0.09, giroY: 0.0, miraY: -0.06,
    saluda: false, asiente: false, escucha: false, piensa: false, alerta: false,
    halo: 0xf4ece2, anillo: 0xce500a,
  },
  emergencia: {
    cejaY: -0.016, cejaRot: -0.42, sonrisa: -0.62, parpado: -0.80,
    inclina: 0.0, giroY: 0.0, miraY: 0.0,
    saluda: false, asiente: false, escucha: false, piensa: false, alerta: true,
    halo: 0xf6dcdc, anillo: 0xc0392b,
  },
  despedida: {
    cejaY: 0.030, cejaRot: 0.11, sonrisa: 1.0, parpado: -0.18,
    inclina: 0.05, giroY: 0.0, miraY: 0.0,
    saluda: true, asiente: true, escucha: false, piensa: false, alerta: false,
    halo: 0xecedf0, anillo: 0xff6f1e,
  },
};

// ------------------------------------------------------------------ Utilidades
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

function matClay(color, extra = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.72,
    metalness: 0.0,
    sheen: 0.28,
    sheenColor: new THREE.Color(0xfff1e6),
    sheenRoughness: 0.75,
    ...extra,
  });
}

function matPiel(extra = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: PALETA.piel,
    roughness: 0.58,
    metalness: 0.0,
    sheen: 0.42,
    sheenColor: new THREE.Color(0xff9c78),
    sheenRoughness: 0.62,
    clearcoat: 0.06,
    clearcoatRoughness: 0.85,
    ...extra,
  });
}

function matMate(color, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.78,
    metalness: 0.0,
    ...extra,
  });
}

function crearTexturaCanvas(w, h, dibujar) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  dibujar(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function crearDegradadoRadial(colorPlantilla, alfaCentro = 1) {
  return crearTexturaCanvas(128, 128, (g, w, h) => {
    const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    r.addColorStop(0, colorPlantilla.replace('A', alfaCentro));
    r.addColorStop(0.65, colorPlantilla.replace('A', (alfaCentro * 0.35).toFixed(3)));
    r.addColorStop(1, colorPlantilla.replace('A', 0));
    g.fillStyle = r;
    g.fillRect(0, 0, w, h);
  });
}

// ------------------------------------------------------------------ Escultura de cabeza
function geometriaCabeza() {
  const g = new THREE.SphereGeometry(0.6, 72, 56);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i);
    let y = p.getY(i);
    let z = p.getZ(i);
    const t = y / 0.6;
    let sx = 0.91;
    let sz = 1.0;

    // Mandíbula estilizada y suave (estilo clay editorial)
    if (t < 0) {
      sx *= 1 - 0.19 * Math.abs(t * t * t) - 0.05 * t * t;
      sz *= 1 - 0.09 * t * t;
    }
    // Mentón sutilmente proyectado
    if (t < -0.55) z += (t + 0.55) * -0.052;
    // Pómulos cálidos y redondeados
    if (t > -0.14 && t < 0.24 && z > 0) {
      const kPomulo = Math.cos(((t - 0.05) / 0.19) * (Math.PI / 2));
      sx *= 1 + 0.035 * Math.max(0, kPomulo);
      z += 0.014 * Math.max(0, kPomulo) * Math.min(1, Math.abs(x) / 0.28);
    }
    // Cuenca ocular muy sutil para que los ojos asienten naturalmente
    if (z > 0.35 && y > -0.06 && y < 0.15) {
      const dxL = x + 0.2;
      const dxR = x - 0.2;
      const dy = y - 0.035;
      const d = Math.min(Math.hypot(dxL, dy), Math.hypot(dxR, dy));
      if (d < 0.15) {
        z -= (1 - d / 0.15) * 0.022;
      }
    }
    // Nuca ligeramente aplanada
    if (z < 0) z *= 0.93;

    p.setXYZ(i, x * sx, y * 1.055, z * sz);
  }
  g.computeVertexNormals();
  return g;
}

// ------------------------------------------------------------------ Ojos expresivos
function crearOjo(lado, texIris) {
  const ojo = new THREE.Group();
  ojo.position.set(0.202 * lado, 0.036, 0.452);
  ojo.rotation.y = 0.19 * lado;

  // Esclera con ligero brillo húmedo
  const esclera = new THREE.Mesh(
    new THREE.SphereGeometry(0.109, 32, 24),
    new THREE.MeshPhysicalMaterial({
      color: PALETA.esclera, roughness: 0.2, metalness: 0,
      clearcoat: 0.65, clearcoatRoughness: 0.12,
    }),
  );
  ojo.add(esclera);

  // Pivote de mirada (iris + pupila + catchlights)
  const mirada = new THREE.Group();
  ojo.add(mirada);

  const iris = new THREE.Mesh(
    new THREE.CircleGeometry(0.074, 40),
    new THREE.MeshPhysicalMaterial({
      map: texIris, roughness: 0.16, clearcoat: 0.9, clearcoatRoughness: 0.08,
    }),
  );
  iris.position.z = 0.1075;
  mirada.add(iris);

  const brillo1 = new THREE.Mesh(
    new THREE.CircleGeometry(0.02, 16),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
  );
  brillo1.position.set(0.027, 0.029, 0.1098);
  mirada.add(brillo1);

  const brillo2 = new THREE.Mesh(
    new THREE.CircleGeometry(0.008, 12),
    new THREE.MeshBasicMaterial({ color: 0xfff3e0 }),
  );
  brillo2.position.set(-0.024, -0.022, 0.1098);
  mirada.add(brillo2);

  // Párpado superior articulado + pestañas esculpidas
  const parpadoSup = new THREE.Group();
  parpadoSup.rotation.x = -0.5;
  ojo.add(parpadoSup);

  const casquete = new THREE.Mesh(
    new THREE.SphereGeometry(0.115, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    matPiel({ color: PALETA.pielSombra, side: THREE.DoubleSide }),
  );
  parpadoSup.add(casquete);

  const lineaPestanas = new THREE.Mesh(
    new THREE.TorusGeometry(0.117, 0.0105, 8, 28, Math.PI),
    matMate(PALETA.tinta, { roughness: 0.65 }),
  );
  lineaPestanas.rotation.x = Math.PI / 2;
  parpadoSup.add(lineaPestanas);

  const rabillo = new THREE.Mesh(
    new THREE.ConeGeometry(0.01, 0.052, 8),
    matMate(PALETA.tinta, { roughness: 0.65 }),
  );
  rabillo.position.set(0.112 * lado, 0.012, 0.002);
  rabillo.rotation.z = -1.18 * lado;
  parpadoSup.add(rabillo);

  // Párpado inferior suave
  const parpadoInf = new THREE.Mesh(
    new THREE.SphereGeometry(0.113, 32, 12, 0, Math.PI * 2, Math.PI * 0.67, Math.PI * 0.33),
    matPiel({ color: PALETA.pielSombra, side: THREE.DoubleSide }),
  );
  ojo.add(parpadoInf);

  return { ojo, mirada, parpadoSup };
}

function crearTexturaIris() {
  return crearTexturaCanvas(256, 256, (g, w) => {
    const c = w / 2;
    const r = g.createRadialGradient(c, c, 8, c, c, c);
    r.addColorStop(0.0,  '#17100b');
    r.addColorStop(0.38, '#23150d');
    r.addColorStop(0.41, '#7c4e2a');
    r.addColorStop(0.74, '#5a351d');
    r.addColorStop(0.90, '#2b1a07');
    r.addColorStop(1.0,  '#171717');
    g.fillStyle = r;
    g.beginPath();
    g.arc(c, c, c, 0, Math.PI * 2);
    g.fill();

    // Fibras cálidas del iris
    g.strokeStyle = 'rgba(255, 215, 165, 0.20)';
    g.lineWidth = 2.4;
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 18) {
      g.beginPath();
      g.moveTo(c + Math.cos(a) * 52, c + Math.sin(a) * 52);
      g.lineTo(c + Math.cos(a) * 106, c + Math.sin(a) * 106);
      g.stroke();
    }
    // Halo dorado interior sutil
    g.strokeStyle = 'rgba(255, 180, 110, 0.25)';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(c, c, 54, 0, Math.PI * 2);
    g.stroke();
  });
}

// ------------------------------------------------------------------ Cejas
function crearCeja(lado) {
  const curva = new THREE.CatmullRomCurve3([
    v3(-0.088, -0.008, 0.0),
    v3(-0.028,  0.020, 0.012),
    v3( 0.034,  0.021, 0.008),
    v3( 0.092, -0.005, -0.012),
  ]);
  const mesh = new THREE.Mesh(
    new THREE.TubeGeometry(curva, 24, 0.0175, 10, false),
    matClay(PALETA.pelo, { roughness: 0.8 }),
  );
  const pivote = new THREE.Group();
  pivote.position.set(0.205 * lado, 0.208, 0.532);
  pivote.rotation.y = 0.27 * lado;
  mesh.scale.x = lado;
  pivote.add(mesh);
  return pivote;
}

// ------------------------------------------------------------------ Boca SIN GC churn
// Geometrías persistentes actualizadas in-place (sin allocs por frame).
function crearBocaPersistente() {
  const grupo = new THREE.Group();
  grupo.position.set(0, -0.285, 0.506);
  grupo.rotation.x = -0.22;

  const matLabio = matPiel({ color: PALETA.labio, roughness: 0.44, sheen: 0.52 });
  const matInt = matMate(PALETA.labioInt, { roughness: 0.95, side: THREE.DoubleSide });
  const matDientes = matMate(PALETA.diente, { roughness: 0.28 });

  const SEGS = 24;
  const RAD_SEGS = 8;

  // Malla tubular parametrizada (anillos) para labio superior e inferior
  function crearTuboDinamico(radio) {
    const geom = new THREE.BufferGeometry();
    const vertCount = (SEGS + 1) * (RAD_SEGS + 1);
    const positions = new Float32Array(vertCount * 3);
    const indices = [];
    for (let i = 0; i < SEGS; i++) {
      for (let j = 0; j < RAD_SEGS; j++) {
        const a = i * (RAD_SEGS + 1) + j;
        const b = (i + 1) * (RAD_SEGS + 1) + j;
        const c = (i + 1) * (RAD_SEGS + 1) + (j + 1);
        const d = i * (RAD_SEGS + 1) + (j + 1);
        indices.push(a, b, d, b, c, d);
      }
    }
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setIndex(indices);
    const mesh = new THREE.Mesh(geom, matLabio);
    return { geom, mesh, radio };
  }

  const labioSup = crearTuboDinamico(0.0135);
  const labioInf = crearTuboDinamico(0.0185);

  // Interior de la boca: cinta dinámica entre puntos de labio superior e inferior
  const intGeom = new THREE.BufferGeometry();
  const intPos = new Float32Array((SEGS + 1) * 2 * 3);
  const intIdx = [];
  for (let i = 0; i < SEGS; i++) {
    const a = i * 2;
    const b = i * 2 + 1;
    const c = (i + 1) * 2;
    const d = (i + 1) * 2 + 1;
    intIdx.push(a, b, c, b, d, c);
  }
  intGeom.setAttribute('position', new THREE.BufferAttribute(intPos, 3));
  intGeom.setIndex(intIdx);
  const interior = new THREE.Mesh(intGeom, matInt);
  interior.position.z = -0.005;

  // Dientes superiores (persistente, se escala/posiciona)
  const dientesShape = new THREE.Shape();
  dientesShape.moveTo(-0.06, 0);
  dientesShape.lineTo(0.06, 0);
  dientesShape.quadraticCurveTo(0.06, -0.028, 0.048, -0.028);
  dientesShape.lineTo(-0.048, -0.028);
  dientesShape.quadraticCurveTo(-0.06, -0.028, -0.06, 0);
  const dientes = new THREE.Mesh(new THREE.ShapeGeometry(dientesShape), matDientes);
  dientes.position.set(0, 0.012, 0.002);

  grupo.add(interior, dientes, labioSup.mesh, labioInf.mesh);

  // Buffers temporales reutilizables (0 allocations por frame)
  const ptsSup = Array.from({ length: SEGS + 1 }, () => new THREE.Vector3());
  const ptsInf = Array.from({ length: SEGS + 1 }, () => new THREE.Vector3());
  const tang = new THREE.Vector3();
  const up = new THREE.Vector3(0, 0, 1);
  const norm = new THREE.Vector3();
  const binorm = new THREE.Vector3();

  function escribirTubo(tubo, pts) {
    const pos = tubo.geom.attributes.position;
    let idx = 0;
    for (let i = 0; i <= SEGS; i++) {
      const p = pts[i];
      if (i === 0) tang.subVectors(pts[1], pts[0]);
      else if (i === SEGS) tang.subVectors(pts[SEGS], pts[SEGS - 1]);
      else tang.subVectors(pts[i + 1], pts[i - 1]);
      tang.normalize();

      // Adelgazar suavemente en las comisuras
      const u = i / SEGS;
      const taper = 0.55 + 0.45 * Math.sin(u * Math.PI);
      const r = tubo.radio * taper;

      binorm.crossVectors(tang, up).normalize();
      norm.crossVectors(binorm, tang).normalize();

      for (let j = 0; j <= RAD_SEGS; j++) {
        const ang = (j / RAD_SEGS) * Math.PI * 2;
        const cs = Math.cos(ang) * r;
        const sn = Math.sin(ang) * r;
        pos.setXYZ(
          idx++,
          p.x + binorm.x * cs + norm.x * sn,
          p.y + binorm.y * cs + norm.y * sn,
          p.z + binorm.z * cs + norm.z * sn,
        );
      }
    }
    pos.needsUpdate = true;
    tubo.geom.computeVertexNormals();
  }

  let ultimoS = 99;
  let ultimoA = 99;

  function actualizar(s, a) {
    if (Math.abs(s - ultimoS) < 0.004 && Math.abs(a - ultimoA) < 0.004) return;
    ultimoS = s;
    ultimoA = a;

    const w = 0.106 - a * 0.014;
    const esquina = 0.030 * s - 0.004;
    const supC = 0.012 + a * 0.012 - Math.max(0, s) * 0.004;
    const infC = -0.012 - a * 0.086 - Math.max(0, s) * 0.020 + Math.max(0, -s) * 0.012;

    for (let i = 0; i <= SEGS; i++) {
      const u = (i / SEGS) * 2 - 1; // -1 .. 1
      const c = 1 - u * u;          // parábola 0 en comisuras, 1 en centro
      const arcoCupido = Math.exp(-Math.pow(u * 4.5, 2)) * -0.0045;
      const x = u * w;
      const ySup = esquina + (supC - esquina) * Math.pow(c, 0.72) + arcoCupido + Math.max(0, s) * 0.004 * c;
      const yInf = esquina + (infC - esquina) * Math.pow(c, 0.80);
      const z = -0.010 + 0.022 * c;

      ptsSup[i].set(x, ySup, z);
      ptsInf[i].set(x, yInf, z + 0.002);

      intPos[(i * 2) * 3]     = x;
      intPos[(i * 2) * 3 + 1] = ySup;
      intPos[(i * 2) * 3 + 2] = z;
      intPos[(i * 2 + 1) * 3]     = x;
      intPos[(i * 2 + 1) * 3 + 1] = yInf;
      intPos[(i * 2 + 1) * 3 + 2] = z;
    }

    escribirTubo(labioSup, ptsSup);
    escribirTubo(labioInf, ptsInf);
    intGeom.attributes.position.needsUpdate = true;
    intGeom.computeVertexNormals();

    dientes.visible = a > 0.12 || s > 0.65;
    dientes.position.y = supC - 0.002;
    const altoD = clamp((supC - infC) * 0.45 / 0.028, 0.15, 1.0);
    dientes.scale.set(1, altoD, 1);
  }

  actualizar(0.5, 0);
  return { grupo, actualizar };
}

// ------------------------------------------------------------------ Indicadores 3D diegéticos
function crearIndicadores3D() {
  const cont = new THREE.Group();

  // 1. Ondas de escucha (3 arcos cálidos a la derecha)
  const ondas = new THREE.Group();
  ondas.position.set(0.84, 0.04, 0.1);
  const matOnda = matClay(PALETA.sprout, { roughness: 0.45 });
  const arcos = [];
  for (let i = 0; i < 3; i++) {
    const arco = new THREE.Mesh(
      new THREE.TorusGeometry(0.11 + i * 0.075, 0.014, 10, 24, Math.PI * 0.72),
      matOnda,
    );
    arco.rotation.z = -Math.PI * 0.36;
    ondas.add(arco);
    arcos.push(arco);
  }
  ondas.visible = false;
  cont.add(ondas);

  // 2. Burbujas de pensamiento (3 esferas clay escalonadas estilo sticker)
  const pensamiento = new THREE.Group();
  pensamiento.position.set(0.72, 0.48, 0.12);
  const burbujas = [];
  [0.042, 0.062, 0.088].forEach((rad, i) => {
    const b = new THREE.Mesh(
      new THREE.SphereGeometry(rad, 20, 16),
      matClay(i === 2 ? PALETA.acento : PALETA.bata, { roughness: 0.45 }),
    );
    b.position.set(i * 0.11, i * 0.13, 0);
    // Anillo contorno Charcoal estilo sticker 3D
    const borde = new THREE.Mesh(
      new THREE.TorusGeometry(rad * 1.01, 0.007, 8, 24),
      matMate(PALETA.tinta),
    );
    b.add(borde);
    pensamiento.add(b);
    burbujas.push(b);
  });
  pensamiento.visible = false;
  cont.add(pensamiento);

  return { cont, ondas, arcos, pensamiento, burbujas };
}

// ------------------------------------------------------------------ Personaje completo
function construirPersonaje() {
  const raiz = new THREE.Group();
  const matPelo = new THREE.MeshPhysicalMaterial({
    color: PALETA.pelo,
    roughness: 0.56,
    metalness: 0.0,
    sheen: 0.32,
    sheenColor: new THREE.Color(PALETA.peloBrillo),
    sheenRoughness: 0.38,
  });

  // ----- Cuerpo: uniforme Burnt Sienna + bata Cream Paper abierta en V
  const perfil = [
    [0.0, -0.86], [0.21, -0.86], [0.26, -0.93], [0.43, -1.02], [0.67, -1.10],
    [0.85, -1.23], [0.94, -1.42], [0.98, -1.72], [1.0, -2.35],
  ].map(([r, y]) => new THREE.Vector2(r, y));

  const scrub = new THREE.Mesh(
    new THREE.LatheGeometry(perfil.map((p) => new THREE.Vector2(p.x * 0.97, p.y)), 64),
    matClay(PALETA.scrub, { roughness: 0.84 }),
  );
  scrub.scale.z = 0.62;
  raiz.add(scrub);

  const bata = new THREE.Mesh(
    new THREE.LatheGeometry(perfil.slice(2), 72, 0.42, Math.PI * 2 - 0.84),
    matClay(PALETA.bata, { roughness: 0.72, side: THREE.DoubleSide }),
  );
  bata.scale.set(1.018, 1, 0.65);
  raiz.add(bata);

  // Solapas esculpidas con relieve táctil
  for (const lado of [-1, 1]) {
    const f = new THREE.Shape();
    f.moveTo(0, 0);
    f.lineTo(0.21, -0.04);
    f.lineTo(0.12, -0.52);
    f.lineTo(0.02, -0.64);
    f.lineTo(-0.02, -0.30);
    const solapa = new THREE.Mesh(
      new THREE.ExtrudeGeometry(f, {
        depth: 0.018, bevelEnabled: true, bevelSize: 0.012,
        bevelThickness: 0.012, bevelSegments: 3,
      }),
      matClay(PALETA.bataSombra, { roughness: 0.72 }),
    );
    solapa.position.set(0.13 * lado, -1.0, 0.43);
    solapa.scale.x = lado;
    solapa.rotation.set(-0.35, 0.45 * lado, 0.12 * lado);
    raiz.add(solapa);
  }

  // Escote en V + cuello con oclusión suave
  const escoteShape = new THREE.Shape();
  escoteShape.moveTo(-0.13, 0);
  escoteShape.lineTo(0.13, 0);
  escoteShape.lineTo(0, -0.21);
  escoteShape.closePath();
  const escote = new THREE.Mesh(new THREE.ShapeGeometry(escoteShape), matPiel());
  escote.position.set(0, -0.93, 0.305);
  escote.rotation.x = -0.45;
  raiz.add(escote);

  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.248, 0.42, 32), matPiel());
  cuello.position.y = -0.74;
  raiz.add(cuello);

  const sombraCuello = new THREE.Mesh(
    new THREE.CylinderGeometry(0.212, 0.212, 0.065, 32),
    matPiel({ color: PALETA.pielSombra }),
  );
  sombraCuello.position.y = -0.765;
  raiz.add(sombraCuello);

  // Gafete estilo "Superr Name Label Sticker" (papel crema + borde Charcoal + banda Marker Orange)
  const texGafete = crearTexturaCanvas(320, 128, (g, w, h) => {
    g.fillStyle = '#fdfbf9';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#ff6f1e';
    g.fillRect(0, 0, w, 30);
    g.strokeStyle = '#171717';
    g.lineWidth = 6;
    g.strokeRect(3, 3, w - 6, h - 6);
    g.beginPath();
    g.moveTo(0, 30);
    g.lineTo(w, 30);
    g.stroke();

    g.fillStyle = '#171717';
    g.font = 'bold 18px Georgia, serif';
    g.fillText('medilog · ficha', 14, 21);

    g.fillStyle = '#2b1a07';
    g.font = 'bold 36px Georgia, serif';
    g.fillText('dra. lia', 16, 76);

    g.fillStyle = '#5c4b3c';
    g.font = '18px sans-serif';
    g.fillText('orientación clínica', 16, 108);
  });
  const gafete = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.128, 0.012),
    [
      matMate(PALETA.tinta), matMate(PALETA.tinta),
      matMate(PALETA.tinta), matMate(PALETA.tinta),
      new THREE.MeshStandardMaterial({ map: texGafete, roughness: 0.45 }),
      matMate(PALETA.bataSombra),
    ],
  );
  gafete.position.set(-0.43, -1.29, 0.525);
  gafete.rotation.set(-0.08, -0.40, 0.04);
  raiz.add(gafete);

  // Bolsillo derecho con borde, boligrafo Marker Orange y botones de bata
  const bolsillo = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.21, 0.025),
    matClay(PALETA.bataSombra, { roughness: 0.72 }),
  );
  bolsillo.position.set(0.41, -1.52, 0.545);
  bolsillo.rotation.set(-0.08, 0.38, 0);
  raiz.add(bolsillo);

  for (const by of [-1.45, -1.72]) {
    const boton = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, 0.012, 20),
      matMate(PALETA.metal, { roughness: 0.4 }),
    );
    boton.rotation.x = Math.PI / 2;
    boton.position.set(0.16, by, 0.565);
    raiz.add(boton);
  }

  const boli = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.014, 0.125, 6, 10),
    matClay(PALETA.acento, { roughness: 0.32, clearcoat: 0.4 }),
  );
  boli.position.set(0.42, -1.39, 0.535);
  boli.rotation.z = 0.09;
  raiz.add(boli);
  const clipBoli = new THREE.Mesh(
    new THREE.BoxGeometry(0.008, 0.075, 0.012),
    matMate(PALETA.tinta),
  );
  clipBoli.position.set(0.415, -1.365, 0.548);
  clipBoli.rotation.z = 0.09;
  raiz.add(clipBoli);

  // Estetoscopio Charcoal con campana metálica cepillada y detalle Marker Orange
  const matTubo = new THREE.MeshPhysicalMaterial({
    color: PALETA.tinta, roughness: 0.38, metalness: 0.05, clearcoat: 0.25,
  });
  const matMetal = new THREE.MeshStandardMaterial({
    color: PALETA.metal, metalness: 0.85, roughness: 0.24,
  });
  const tuboIzq = new THREE.CatmullRomCurve3([
    v3(0, -0.90, -0.20), v3(-0.24, -0.95, -0.05), v3(-0.34, -1.07, 0.20),
    v3(-0.31, -1.31, 0.43), v3(-0.18, -1.58, 0.505),
  ]);
  const tuboDer = new THREE.CatmullRomCurve3([
    v3(0, -0.90, -0.20), v3(0.24, -0.95, -0.05), v3(0.34, -1.07, 0.20),
    v3(0.31, -1.29, 0.44), v3(0.26, -1.43, 0.48),
  ]);
  raiz.add(new THREE.Mesh(new THREE.TubeGeometry(tuboIzq, 44, 0.02, 10, false), matTubo));
  raiz.add(new THREE.Mesh(new THREE.TubeGeometry(tuboDer, 44, 0.02, 10, false), matTubo));

  const campana = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.034, 32), matMetal);
  campana.position.set(-0.17, -1.63, 0.515);
  campana.rotation.set(Math.PI / 2 - 0.3, 0, 0);
  raiz.add(campana);

  const anilloCampana = new THREE.Mesh(
    new THREE.TorusGeometry(0.076, 0.011, 8, 28),
    matClay(PALETA.acento, { roughness: 0.4 }),
  );
  anilloCampana.position.set(-0.17, -1.63, 0.53);
  anilloCampana.rotation.set(-0.3, 0, 0);
  raiz.add(anilloCampana);

  const oliva = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 12), matMetal);
  oliva.position.set(0.26, -1.45, 0.488);
  raiz.add(oliva);

  // Brazo y mano que saluda (articulada)
  const brazo = new THREE.Group();
  brazo.position.set(1.06, -2.25, 0.35);
  const manga = new THREE.Mesh(new THREE.CapsuleGeometry(0.155, 0.75, 8, 16), matClay(PALETA.bata));
  manga.position.y = 0.4;
  const puno = new THREE.Mesh(new THREE.TorusGeometry(0.154, 0.032, 10, 24), matClay(PALETA.bataSombra));
  puno.rotation.x = Math.PI / 2;
  puno.position.y = 0.8;

  const mano = new THREE.Group();
  mano.position.y = 1.0;
  const palma = new THREE.Mesh(new THREE.SphereGeometry(0.122, 24, 18), matPiel());
  palma.scale.set(1.0, 1.06, 0.5);
  mano.add(palma);

  [-0.075, -0.025, 0.025, 0.075].forEach((x, i) => {
    const largo = 0.10 + (i === 1 || i === 2 ? 0.022 : 0);
    const dedo = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, largo, 6, 10), matPiel());
    dedo.position.set(x, 0.15 + (i === 1 || i === 2 ? 0.012 : 0), 0);
    dedo.rotation.z = -x * 1.25;
    mano.add(dedo);
  });
  const pulgar = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.082, 6, 10), matPiel());
  pulgar.position.set(-0.122, 0.022, 0.02);
  pulgar.rotation.z = 0.92;
  mano.add(pulgar);

  brazo.add(manga, puno, mano);
  brazo.rotation.z = -1.32;
  raiz.add(brazo);

  // ----- Cabeza
  const cabeza = new THREE.Group();
  cabeza.position.y = -0.22;
  raiz.add(cabeza);
  cabeza.add(new THREE.Mesh(geometriaCabeza(), matPiel()));

  // Orejas + aretes dorados cálidos
  for (const lado of [-1, 1]) {
    const oreja = new THREE.Mesh(new THREE.SphereGeometry(0.088, 20, 16), matPiel());
    oreja.scale.set(0.45, 1.02, 0.76);
    oreja.position.set(0.538 * lado, -0.02, -0.02);
    cabeza.add(oreja);

    const arete = new THREE.Mesh(
      new THREE.SphereGeometry(0.02, 14, 12),
      new THREE.MeshStandardMaterial({ color: PALETA.oro, metalness: 0.85, roughness: 0.22 }),
    );
    arete.position.set(0.552 * lado, -0.105, 0.004);
    cabeza.add(arete);
  }

  // Nariz estilizada
  const nariz = new THREE.Mesh(new THREE.SphereGeometry(0.049, 24, 18), matPiel());
  nariz.scale.set(0.95, 0.88, 1.08);
  nariz.position.set(0, -0.112, 0.574);
  cabeza.add(nariz);

  const puente = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.115, 6, 12), matPiel());
  puente.position.set(0, -0.042, 0.562);
  puente.rotation.x = 0.26;
  cabeza.add(puente);

  // Rubor cálido editorial
  const texRubor = crearDegradadoRadial(PALETA.pielRubor, 0.34);
  for (const lado of [-1, 1]) {
    const rubor = new THREE.Mesh(
      new THREE.PlaneGeometry(0.22, 0.14),
      new THREE.MeshBasicMaterial({ map: texRubor, transparent: true, depthWrite: false }),
    );
    rubor.position.set(0.295 * lado, -0.132, 0.502);
    rubor.rotation.y = 0.5 * lado;
    cabeza.add(rubor);
  }

  // Ojos, cejas y boca persistente
  const texIris = crearTexturaIris();
  const ojos = [crearOjo(-1, texIris), crearOjo(1, texIris)];
  for (const o of ojos) cabeza.add(o.ojo);

  const cejas = [crearCeja(-1), crearCeja(1)];
  for (const c of cejas) cabeza.add(c);

  const boca = crearBocaPersistente();
  cabeza.add(boca.grupo);

  // Gafas redondeadas estilo editorial (Cocoa Ink + reflejo cristal suave)
  const matMontura = new THREE.MeshPhysicalMaterial({
    color: PALETA.montura, roughness: 0.28, metalness: 0.05, clearcoat: 0.75,
  });
  const matLente = new THREE.MeshPhysicalMaterial({
    color: 0xfff8f0, roughness: 0.06, transparent: true, opacity: 0.14, depthWrite: false,
  });
  function rectRedondo(w, h, r) {
    const s = new THREE.Shape();
    s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r);
    s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h);
    s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
    return s;
  }
  for (const lado of [-1, 1]) {
    const marco = rectRedondo(0.128, 0.095, 0.065);
    marco.holes.push(rectRedondo(0.106, 0.075, 0.052));
    const aro = new THREE.Mesh(
      new THREE.ExtrudeGeometry(marco, {
        depth: 0.014, bevelEnabled: true, bevelSize: 0.0045,
        bevelThickness: 0.0045, bevelSegments: 3, curveSegments: 20,
      }),
      matMontura,
    );
    aro.position.set(0.205 * lado, 0.04, 0.585);
    aro.rotation.y = 0.16 * lado;
    cabeza.add(aro);

    const lente = new THREE.Mesh(new THREE.ShapeGeometry(rectRedondo(0.107, 0.076, 0.052)), matLente);
    lente.position.set(0.205 * lado, 0.04, 0.591);
    lente.rotation.y = 0.16 * lado;
    cabeza.add(lente);

    const patilla = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.015, 0.52), matMontura);
    patilla.position.set(0.336 * lado, 0.06, 0.31);
    patilla.rotation.y = 0.1 * lado;
    cabeza.add(patilla);

    const bisagra = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.022, 0.022), matMate(PALETA.metal, { roughness: 0.3 }));
    bisagra.position.set(0.328 * lado, 0.058, 0.56);
    cabeza.add(bisagra);
  }
  const puenteGafas = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([v3(-0.082, 0.06, 0.60), v3(0, 0.088, 0.616), v3(0.082, 0.06, 0.60)]),
      14, 0.009, 8,
    ),
    matMontura,
  );
  cabeza.add(puenteGafas);

  // ----- Cabello esculpido en capas (Cocoa Ink)
  const casco = new THREE.Mesh(
    new THREE.SphereGeometry(0.648, 64, 40, 0, Math.PI * 2, 0, Math.PI * 0.61),
    matPelo,
  );
  casco.scale.set(0.955, 1.135, 1.01);
  casco.position.set(0, 0.052, -0.042);
  casco.rotation.x = -0.5;
  cabeza.add(casco);

  // Flequillo asimétrico voluminoso
  const mechon1 = new THREE.Mesh(new THREE.SphereGeometry(0.405, 40, 28), matPelo);
  mechon1.scale.set(1.03, 0.36, 0.56);
  mechon1.position.set(0.12, 0.472, 0.33);
  mechon1.rotation.set(0.5, 0.15, -0.32);
  cabeza.add(mechon1);

  const mechon2 = new THREE.Mesh(new THREE.SphereGeometry(0.305, 32, 24), matPelo);
  mechon2.scale.set(0.95, 0.42, 0.56);
  mechon2.position.set(-0.30, 0.422, 0.30);
  mechon2.rotation.set(0.55, -0.35, 0.55);
  cabeza.add(mechon2);

  // Mechón suelto estilizado sobre la sien derecha
  const curvaMechon = new THREE.CatmullRomCurve3([
    v3(0.28, 0.42, 0.46), v3(0.44, 0.24, 0.44), v3(0.50, 0.02, 0.36), v3(0.48, -0.18, 0.28),
  ]);
  cabeza.add(new THREE.Mesh(new THREE.TubeGeometry(curvaMechon, 20, 0.032, 10, false), matPelo));

  // Melena posterior
  const melena = new THREE.Mesh(new THREE.CapsuleGeometry(0.505, 0.56, 12, 32), matPelo);
  melena.scale.set(1.18, 1, 0.62);
  melena.position.set(0, -0.2, -0.24);
  cabeza.add(melena);

  // Mechones laterales
  for (const lado of [-1, 1]) {
    const lateral = new THREE.Mesh(new THREE.CapsuleGeometry(0.092, 0.63, 8, 16), matPelo);
    lateral.position.set(0.532 * lado, -0.12, 0.1);
    lateral.rotation.set(0.12, 0, -0.1 * lado);
    lateral.scale.set(0.85, 1, 1.25);
    cabeza.add(lateral);

    const punta = new THREE.Mesh(new THREE.SphereGeometry(0.102, 20, 16), matPelo);
    punta.scale.set(0.9, 0.7, 1.2);
    punta.position.set(0.562 * lado, -0.485, 0.12);
    cabeza.add(punta);
  }

  // Moño alto con scrunchie Marker Orange (#ff6f1e)
  const mono = new THREE.Mesh(new THREE.SphereGeometry(0.255, 40, 30), matPelo);
  mono.position.set(0, 0.605, -0.36);
  mono.scale.set(1, 0.92, 0.95);
  cabeza.add(mono);

  const liga = new THREE.Mesh(
    new THREE.TorusGeometry(0.145, 0.036, 12, 32),
    matClay(PALETA.acento, { roughness: 0.55 }),
  );
  liga.position.set(0, 0.502, -0.27);
  liga.rotation.x = 1.0;
  cabeza.add(liga);

  const indicadores = crearIndicadores3D();
  raiz.add(indicadores.cont);

  return { raiz, cabeza, brazo, mano, ojos, cejas, boca, indicadores };
}

// ------------------------------------------------------------------ Liberación de recursos WebGL
function liberarEscena(objeto) {
  objeto.traverse((nodo) => {
    if (nodo.geometry) nodo.geometry.dispose();
    if (nodo.material) {
      const mats = Array.isArray(nodo.material) ? nodo.material : [nodo.material];
      for (const m of mats) {
        for (const k of Object.keys(m)) {
          if (m[k] && m[k].isTexture) m[k].dispose();
        }
        m.dispose();
      }
    }
  });
}

// ------------------------------------------------------------------ Montaje público
function montar(contenedor) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  if (!renderer.getContext()) throw new Error('WebGL no disponible');
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  contenedor.innerHTML = '';
  contenedor.appendChild(renderer.domElement);

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(25, 1, 0.1, 50);
  camara.position.set(0, -0.34, 6.05);
  camara.lookAt(0, -0.56, 0);

  // Iluminacion neutra de estudio (sin tinte rosado)
  escena.add(new THREE.HemisphereLight(0xfafbfc, 0x9aa3af, 1.18));

  const luzPrincipal = new THREE.DirectionalLight(0xfff8f0, 2.28);
  luzPrincipal.position.set(2.6, 3.2, 4.2);
  escena.add(luzPrincipal);

  const luzRelleno = new THREE.DirectionalLight(0xeaf0f6, 0.9);
  luzRelleno.position.set(-3.4, 0.6, 2.4);
  escena.add(luzRelleno);

  const luzContraluz = new THREE.DirectionalLight(0xf7f9fc, 1.55);
  luzContraluz.position.set(0.2, 2.4, -4.0);
  escena.add(luzContraluz);

  // Medallon fondo + anillo separados sin z-fighting
  const haloFondo = new THREE.Mesh(
    new THREE.CircleGeometry(1.48, 96),
    new THREE.MeshBasicMaterial({ color: ESTADOS.saludo.halo, depthWrite: false, depthTest: false }),
  );
  haloFondo.position.set(0, -0.48, -1.40);
  haloFondo.renderOrder = -2;
  escena.add(haloFondo);

  const anilloBorde = new THREE.Mesh(
    new THREE.RingGeometry(1.475, 1.515, 96),
    new THREE.MeshBasicMaterial({ color: ESTADOS.saludo.anillo, side: THREE.DoubleSide, depthWrite: false, depthTest: false }),
  );
  anilloBorde.position.set(0, -0.48, -1.38);
  anilloBorde.renderOrder = -1;
  escena.add(anilloBorde);

  const m = construirPersonaje();
  escena.add(m.raiz);

  function ajustar() {
    const w = contenedor.clientWidth || 280;
    const h = contenedor.clientHeight || 280;
    renderer.setSize(w, h, false);
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
  }
  ajustar();
  const ro = new ResizeObserver(ajustar);
  ro.observe(contenedor);

  // Seguimiento sutil del puntero
  const puntero = { x: 0, y: 0, activo: false };
  const onMove = (ev) => {
    const r = contenedor.getBoundingClientRect();
    if (!r.width || !r.height) return;
    puntero.x = clamp(((ev.clientX - r.left) / r.width) * 2 - 1, -1, 1);
    puntero.y = clamp(-(((ev.clientY - r.top) / r.height) * 2 - 1), -1, 1);
    puntero.activo = true;
  };
  const onLeave = () => { puntero.activo = false; };
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerleave', onLeave, { passive: true });

  // Estado de animación
  let objetivo = ESTADOS.saludo;
  let abierta = 0;
  let abiertaObj = 0;
  let sonrisa = ESTADOS.saludo.sonrisa;
  let parpado = ESTADOS.saludo.parpado;
  let parpadeo = 0;
  let proximoParpadeo = 1.6;
  let sacada = { x: 0, y: 0 };
  let proximaSacada = 1.1;
  let tSaludo = 0;

  const colorHalo = new THREE.Color(ESTADOS.saludo.halo);
  const colorAnillo = new THREE.Color(ESTADOS.saludo.anillo);
  const reloj = new THREE.Clock();
  let vivo = true;
  let pausado = document.hidden;
  let rafId = 0;

  const onVisibility = () => {
    pausado = document.hidden;
    if (!pausado && vivo) {
      reloj.getDelta();
      rafId = requestAnimationFrame(animar);
    }
  };
  document.addEventListener('visibilitychange', onVisibility);

  function animar() {
    if (!vivo || pausado) return;
    rafId = requestAnimationFrame(animar);

    const dt = Math.min(reloj.getDelta(), 0.05);
    const t = reloj.elapsedTime;
    const k = 1 - Math.pow(0.002, dt);

    // Respiración y flotación serena
    m.raiz.position.y = Math.sin(t * 1.45) * 0.013;
    m.raiz.rotation.y = Math.sin(t * 0.38) * 0.032;

    // Cabeza
    const asentir = objetivo.asiente ? Math.sin(t * 5.2) * 0.095 : 0;
    const hablaCabeza = abiertaObj > 0 ? Math.sin(t * 6.8) * 0.016 : 0;
    const lookX = puntero.activo ? puntero.x * 0.14 : sacada.x * 0.28;
    const lookY = puntero.activo ? puntero.y * 0.08 : 0;

    m.cabeza.rotation.z = lerp(m.cabeza.rotation.z, objetivo.inclina, k * 0.6);
    m.cabeza.rotation.x = lerp(m.cabeza.rotation.x, -(objetivo.miraY * 0.42 + lookY) + asentir + hablaCabeza, k * 0.7);
    m.cabeza.rotation.y = lerp(m.cabeza.rotation.y, objetivo.giroY + Math.sin(t * 0.55) * 0.055 + lookX, k * 0.35);

    // Mirada (puntero + micro-sacadas)
    proximaSacada -= dt;
    if (proximaSacada <= 0) {
      sacada = { x: (Math.random() - 0.5) * 0.22, y: (Math.random() - 0.5) * 0.10 };
      proximaSacada = 1.4 + Math.random() * 2.4;
    }
    const ojoX = puntero.activo ? puntero.x * 0.18 + sacada.x * 0.25 : sacada.x;
    const ojoY = -(objetivo.miraY * 0.85 + (puntero.activo ? puntero.y * 0.12 : sacada.y));
    for (const o of m.ojos) {
      o.mirada.rotation.y = lerp(o.mirada.rotation.y, ojoX, 0.32);
      o.mirada.rotation.x = lerp(o.mirada.rotation.x, ojoY, k);
    }

    // Parpadeo natural
    proximoParpadeo -= dt;
    if (proximoParpadeo <= 0) {
      parpadeo = 0.14;
      proximoParpadeo = 2.4 + Math.random() * 3.4;
    }
    parpadeo = Math.max(0, parpadeo - dt);
    parpado = lerp(parpado, objetivo.parpado - Math.max(0, objetivo.miraY) * 0.38, k);
    const cierre = parpadeo > 0 ? 1.55 : parpado;
    for (const o of m.ojos) {
      o.parpadoSup.rotation.x = lerp(o.parpadoSup.rotation.x, cierre, parpadeo > 0 ? 0.72 : k);
    }

    // Cejas
    m.cejas.forEach((c, i) => {
      const lado = i === 0 ? -1 : 1;
      c.position.y = lerp(c.position.y, 0.208 + objetivo.cejaY, k);
      c.rotation.z = lerp(c.rotation.z, -objetivo.cejaRot * lado, k);
    });

    // Boca persistente (0 allocations)
    sonrisa = lerp(sonrisa, objetivo.sonrisa, k);
    abierta = lerp(abierta, abiertaObj, 0.38);
    m.boca.actualizar(sonrisa, abierta);

    // Saludo con mano
    if (objetivo.saluda && tSaludo < 3.2) {
      tSaludo += dt;
      m.brazo.rotation.z = lerp(m.brazo.rotation.z, 0.12, k * 1.4);
      m.mano.rotation.z = Math.sin(t * 8.8) * 0.34;
    } else {
      m.brazo.rotation.z = lerp(m.brazo.rotation.z, -1.32, k * 0.8);
      m.mano.rotation.z = lerp(m.mano.rotation.z, 0, k);
    }

    // Indicadores 3D diegéticos
    m.indicadores.ondas.visible = objetivo.escucha;
    if (objetivo.escucha) {
      m.indicadores.arcos.forEach((arco, idx) => {
        const s = 0.9 + 0.16 * Math.sin(t * 4.5 - idx * 0.9);
        arco.scale.setScalar(s);
      });
    }
    m.indicadores.pensamiento.visible = objetivo.piensa;
    if (objetivo.piensa) {
      m.indicadores.burbujas.forEach((b, idx) => {
        b.position.y = idx * 0.13 + Math.sin(t * 3.4 - idx * 0.8) * 0.022;
      });
    }

    // Medallón y anillo de borde (pulso sobrio en emergencia)
    colorHalo.set(objetivo.halo);
    colorAnillo.set(objetivo.anillo);
    haloFondo.material.color.lerp(colorHalo, k * 0.5);
    anilloBorde.material.color.lerp(colorAnillo, k * 0.5);
    const pulsoAnillo = objetivo.alerta ? 1 + Math.sin(t * 5.2) * 0.025 : 1;
    anilloBorde.scale.setScalar(lerp(anilloBorde.scale.x, pulsoAnillo, k));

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
    boca(a) {
      abiertaObj = a ? 0.52 + Math.random() * 0.44 : 0;
    },
    destruir() {
      vivo = false;
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
      ro.disconnect();
      liberarEscena(escena);
      renderer.dispose();
      contenedor.innerHTML = '';
    },
  };
}

window.Avatar3DClay = { montar };
window.Avatar3D = window.Avatar3DClay;
window.dispatchEvent(new Event('avatar3d-listo'));
