// ============================================================================
// Avatar 3D Voxel de la Dra. Lia (V2 - Voxels mas grandes y legibles)
// Design System "Superr" - Three.js r160 (../vendor/three.module.js)
//
// Mejoras V2:
//   - Tamano de voxel incrementado de 0.042 a 0.082 (~2x por arista) con
//     separacion sutil (0.955) para que cada cubo se distinga claramente.
//   - Proporciones re-esculpidas para la nueva grilla (cabeza ~13x14x13,
//     torso ~20x16x11), conservando AO horneado, InstancedMesh, 6 bocas
//     preconstruidas sin GC, gafas separadas de parpados, brazo oculto en
//     reposo (-1.95), pausa por visibilitychange y liberacion WebGL completa.
//
// Contrato publico compatible con app.js:
//   window.Avatar3DVoxel.montar(contenedor) -> { tipo, setEstado, boca, destruir }
//   Evento: 'avatar3dvoxel-listo'
// ============================================================================
import * as THREE from '../vendor/three.module.js';

const PAL = {
  piel:        0xf4c8a6,
  pielLuz:     0xfad9be,
  pielSombra:  0xdf9f7b,
  rubor:       0xebb298,
  labio:       0xc86153,
  labioInt:    0x4a1a1d,
  diente:      0xfbfbfc,
  pelo:        0x2b1a07,
  peloBrillo:  0x5a381b,
  iris:        0x5a351d,
  pupila:      0x171717,
  esclera:     0xfbfbfc,
  bata:        0xfbfbfc,
  bataSombra:  0xe0e3e9,
  scrub:       0xce500a,
  scrubOsc:    0xa63e06,
  acento:      0xff6f1e,
  tinta:       0x171717,
  montura:     0x2b1a07,
  metal:       0xc4c9d0,
  oro:         0xd9a85c,
  sprout:      0x22c55e,
  sky:         0x3b82f6,
  alerta:      0xb42318,
};

const ESTADOS = {
  saludo:     { cejaY:  0.032, cejaRot:  0.12, boca: 'sonrisa',  parpado: 0.0,  inclina:  0.06, giroY:  0.04, miraY:  0.0,  saluda: true,  asiente: false, escucha: false, piensa: false, alerta: false, halo: 0xecedf0, anillo: 0xff6f1e },
  escuchando: { cejaY:  0.026, cejaRot:  0.06, boca: 'neutra',   parpado: 0.0,  inclina:  0.14, giroY: -0.05, miraY:  0.02, saluda: false, asiente: false, escucha: true,  piensa: false, alerta: false, halo: 0xecedf0, anillo: 0x22c55e },
  pensando:   { cejaY:  0.036, cejaRot:  0.14, boca: 'neutra',   parpado: 0.15, inclina: -0.09, giroY:  0.11, miraY:  0.18, saluda: false, asiente: false, escucha: false, piensa: true,  alerta: false, halo: 0xe4e8ef, anillo: 0x3b82f6 },
  hablando:   { cejaY:  0.012, cejaRot:  0.05, boca: 'sonrisa',  parpado: 0.0,  inclina:  0.0,  giroY:  0.0,  miraY:  0.0,  saluda: false, asiente: false, escucha: false, piensa: false, alerta: false, halo: 0xecedf0, anillo: 0x171717 },
  preocupada: { cejaY:  0.010, cejaRot: -0.26, boca: 'preocupa', parpado: 0.25, inclina:  0.08, giroY:  0.0,  miraY: -0.06, saluda: false, asiente: false, escucha: false, piensa: false, alerta: false, halo: 0xf4ece2, anillo: 0xce500a },
  emergencia: { cejaY: -0.016, cejaRot: -0.36, boca: 'seria',    parpado: 0.0,  inclina:  0.0,  giroY:  0.0,  miraY:  0.0,  saluda: false, asiente: false, escucha: false, piensa: false, alerta: true,  halo: 0xf6dcdc, anillo: 0xb42318 },
  despedida:  { cejaY:  0.030, cejaRot:  0.10, boca: 'sonrisa',  parpado: 0.22, inclina:  0.05, giroY:  0.0,  miraY:  0.0,  saluda: true,  asiente: true,  escucha: false, piensa: false, alerta: false, halo: 0xecedf0, anillo: 0xff6f1e },
};

const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

class VoxelGrid {
  constructor(voxelSize = 0.082) {
    this.v = voxelSize;
    this.map = new Map();
  }
  key(x, y, z) { return `${x},${y},${z}`; }
  set(x, y, z, color, aoBoost = 1.0) {
    const ix = Math.round(x), iy = Math.round(y), iz = Math.round(z);
    this.map.set(this.key(ix, iy, iz), { x: ix, y: iy, z: iz, color, aoBoost });
  }
  has(x, y, z) { return this.map.has(this.key(x, y, z)); }

  box(x0, y0, z0, x1, y1, z1, color) {
    for (let x = x0; x <= x1; x++)
      for (let y = y0; y <= y1; y++)
        for (let z = z0; z <= z1; z++)
          this.set(x, y, z, color);
  }

  ellipsoid(cx, cy, cz, rx, ry, rz, color, fnColor = null) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    const z0 = Math.floor(cz - rz), z1 = Math.ceil(cz + rz);
    for (let x = x0; x <= x1; x++) {
      for (let y = y0; y <= y1; y++) {
        for (let z = z0; z <= z1; z++) {
          const dx = (x - cx) / rx, dy = (y - cy) / ry, dz = (z - cz) / rz;
          if (dx * dx + dy * dy + dz * dz <= 1.0) {
            const c = fnColor ? fnColor(x, y, z, dx, dy, dz) : color;
            if (c !== null) this.set(x, y, z, c);
          }
        }
      }
    }
  }

  toInstancedMesh(material, sharedBoxGeom) {
    const visibles = [];
    for (const cell of this.map.values()) {
      const { x, y, z } = cell;
      if (
        this.has(x + 1, y, z) && this.has(x - 1, y, z) &&
        this.has(x, y + 1, z) && this.has(x, y - 1, z) &&
        this.has(x, y, z + 1) && this.has(x, y, z - 1)
      ) continue;

      let occ = 0;
      const muestras = [
        [1, 1, 0], [-1, 1, 0], [0, 1, 1], [0, 1, -1],
        [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1],
        [1, -1, 0], [-1, -1, 0], [0, -1, 1], [0, -1, -1],
      ];
      for (const [dx, dy, dz] of muestras) {
        if (this.has(x + dx, y + dy, z + dz)) occ++;
      }
      const ao = clamp((1.04 - occ * 0.020) * cell.aoBoost, 0.76, 1.06);
      visibles.push({ x, y, z, color: cell.color, ao });
    }

    const mesh = new THREE.InstancedMesh(sharedBoxGeom, material, Math.max(1, visibles.length));
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    const v = this.v;

    if (visibles.length === 0) {
      dummy.scale.setScalar(0);
      dummy.updateMatrix();
      mesh.setMatrixAt(0, dummy.matrix);
    } else {
      for (let i = 0; i < visibles.length; i++) {
        const it = visibles[i];
        dummy.position.set(it.x * v, it.y * v, it.z * v);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        col.setHex(it.color).multiplyScalar(it.ao);
        mesh.setColorAt(i, col);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    return mesh;
  }
}

// ------------------------------------------------------------------ Torso chunky voxel
function construirTorso(v, mat, geom) {
  const g = new VoxelGrid(v);

  // Cuello
  for (let y = -10; y <= -7; y++) {
    for (let x = -2; x <= 2; x++) {
      for (let z = -2; z <= 2; z++) {
        if (x * x + z * z <= 4.6) {
          g.set(x, y, z, y === -7 ? PAL.pielSombra : PAL.piel);
        }
      }
    }
  }

  // Hombros, scrub Burnt Sienna y bata Cream Paper
  for (let y = -22; y <= -10; y++) {
    const t = clamp((-10 - y) / 5.5, 0, 1);
    const rx = 2.8 + 6.6 * Math.sin(t * Math.PI * 0.5);
    const rz = 2.3 + 2.9 * Math.sin(t * Math.PI * 0.5);
    for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) {
      for (let z = Math.floor(-rz); z <= Math.ceil(rz); z++) {
        const d = (x * x) / (rx * rx) + (z * z) / (rz * rz);
        if (d > 1.0) continue;

        const apertura = Math.max(0.8, 2.5 - ((-10 - y) * 0.16));
        const esFrente = z > 0;
        let col = PAL.bata;

        if (esFrente && Math.abs(x) <= apertura) {
          if (y >= -11 && Math.abs(x) <= 1.2) col = PAL.piel;
          else col = (x === 0 && y < -13) ? PAL.scrubOsc : PAL.scrub;
        } else if (esFrente && Math.abs(Math.abs(x) - apertura) <= 0.9 && y <= -10 && y >= -17) {
          col = PAL.bataSombra;
          g.set(x, y, z + 1, PAL.bataSombra);
        }
        g.set(x, y, z, col);
      }
    }
  }

  // Gafete "Name Label Sticker" izquierdo
  g.box(-6, -16, 5, -3, -14, 5, PAL.tinta);
  g.box(-5, -14, 6, -4, -14, 6, PAL.acento);
  g.box(-5, -15, 6, -4, -15, 6, PAL.bata);

  // Bolsillo derecho con boligrafo Marker Orange y botones de bata
  g.box(3, -18, 5, 6, -16, 5, PAL.bataSombra);
  g.box(4, -16, 6, 4, -14, 6, PAL.acento);
  g.set(4, -14, 6, PAL.tinta);
  g.set(2, -18, 6, PAL.metal);
  g.set(2, -21, 6, PAL.metal);

  // Estetoscopio Charcoal + campana metalica + aro naranja
  const esteto = [
    [-2, -10, 2], [-3, -11, 3], [-3, -13, 4], [-3, -15, 5], [-2, -17, 5],
    [2, -10, 2], [3, -11, 3], [3, -13, 4], [3, -15, 5],
    [-2, -10, -2], [-1, -10, -2], [0, -10, -2], [1, -10, -2], [2, -10, -2],
  ];
  for (const [x, y, z] of esteto) g.set(x, y, z, PAL.tinta);
  g.box(-2, -18, 5, -1, -17, 5, PAL.metal);
  g.set(-2, -18, 6, PAL.acento);
  g.set(3, -16, 5, PAL.metal);

  return g.toInstancedMesh(mat, geom);
}

// ------------------------------------------------------------------ Cabeza chunky voxel
function construirCabeza(v, mat, geom) {
  const g = new VoxelGrid(v);

  for (let y = -6; y <= 7; y++) {
    const t = y / 6.5;
    let rx = 5.6;
    let rz = 5.6;
    if (t < 0) {
      rx *= 1 - 0.22 * Math.abs(t * t * t) - 0.05 * t * t;
      rz *= 1 - 0.10 * t * t;
    }
    for (let x = -6; x <= 6; x++) {
      for (let z = -6; z <= 6; z++) {
        const zAdj = z < 0 ? z / 0.94 : z;
        const d = (x * x) / (rx * rx) + (y * y) / (6.7 * 6.7) + (zAdj * zAdj) / (rz * rz);
        if (d <= 1.0) {
          const esRubor = z >= 4 && y >= -2 && y <= -1 && Math.abs(Math.abs(x) - 3.5) <= 0.8;
          g.set(x, y, z, esRubor ? PAL.rubor : PAL.piel);
        }
      }
    }
  }

  // Nariz
  g.set(0, -1, 6, PAL.pielLuz);

  // Orejas + aretes dorados
  for (const lado of [-1, 1]) {
    g.box(6 * lado, -1, -1, 6 * lado, 1, 0, PAL.piel);
    g.set(6 * lado, -2, 0, PAL.oro);
  }

  // Gafas Cocoa Ink separadas a z = 7 para evitar solapamiento con parpados
  for (const lado of [-1, 1]) {
    const cx = 3 * lado;
    for (let dx = -2; dx <= 2; dx++) {
      g.set(cx + dx, 2, 7, PAL.montura);
      g.set(cx + dx, -1, 7, PAL.montura);
    }
    g.set(cx - 2, 0, 7, PAL.montura);
    g.set(cx - 2, 1, 7, PAL.montura);
    g.set(cx + 2, 0, 7, PAL.montura);
    g.set(cx + 2, 1, 7, PAL.montura);
    for (let z = 0; z <= 5; z++) g.set(5 * lado, 1, z, PAL.montura);
    g.set(5 * lado, 1, 6, PAL.metal);
  }
  g.set(0, 1, 7, PAL.montura);

  // Cabello en capas (Cocoa Ink)
  g.ellipsoid(0, 1.8, -0.8, 6.2, 6.3, 6.2, PAL.pelo, (x, y, z) => {
    if (z > 1 && y < 4.0) return null;
    if (z > 3 && y < 5.0 && Math.abs(x) < 4) return null;
    return ((x + y + z) % 5 === 0 && y > 2) ? PAL.peloBrillo : PAL.pelo;
  });

  // Flequillo asimetrico
  g.ellipsoid(1.5, 4.9, 3.8, 4.4, 1.8, 2.3, PAL.pelo);
  g.ellipsoid(-3.2, 4.3, 3.5, 2.8, 1.8, 2.2, PAL.pelo);

  // Mechones laterales
  for (const lado of [-1, 1]) {
    g.box(6 * lado, -5, 0, 6 * lado, 2, 2, PAL.pelo);
    g.box(6 * lado, -6, 1, 6 * lado, -5, 2, PAL.pelo);
  }

  // Melena posterior
  g.ellipsoid(0, -2.5, -4.0, 5.8, 4.8, 2.5, PAL.pelo);

  // Mono alto + scrunchie Marker Orange
  g.ellipsoid(0, 7.6, -3.5, 2.8, 2.5, 2.5, PAL.pelo);
  g.box(-2, 6, -5, 2, 6, -2, PAL.acento);

  return g.toInstancedMesh(mat, geom);
}

function construirOjoVoxel(lado, v, mat, geom) {
  const ojo = new THREE.Group();
  ojo.position.set(2.8 * lado * v, 0.5 * v, 5.45 * v);

  const gEsc = new VoxelGrid(v * 0.65);
  gEsc.box(-1, -1, 0, 1, 1, 0, PAL.esclera);
  ojo.add(gEsc.toInstancedMesh(mat, geom));

  const mirada = new THREE.Group();
  const gIr = new VoxelGrid(v * 0.65);
  gIr.set(0, 0, 1, PAL.pupila);
  gIr.set(0, -1, 1, PAL.iris);
  gIr.set(1, 1, 1, PAL.esclera, 1.15);
  mirada.add(gIr.toInstancedMesh(mat, geom));
  ojo.add(mirada);

  const parpado = new THREE.Group();
  const gParp = new VoxelGrid(v * 0.65);
  gParp.box(-1, 1, 1, 1, 1, 1, PAL.pielSombra);
  gParp.box(-1, 0, 1, 1, 0, 1, PAL.tinta);
  parpado.add(gParp.toInstancedMesh(mat, geom));
  parpado.position.y = 1.2 * v;
  ojo.add(parpado);

  return { ojo, mirada, parpado };
}

function construirCejaVoxel(lado, v, mat, geom) {
  const pivote = new THREE.Group();
  pivote.position.set(2.8 * lado * v, 2.9 * v, 5.95 * v);
  const g = new VoxelGrid(v * 0.65);
  g.set(-1 * lado, 0, 0, PAL.pelo);
  g.set(0, 0, 0, PAL.pelo);
  g.set(1 * lado, 0, 0, PAL.pelo);
  pivote.add(g.toInstancedMesh(mat, geom));
  return pivote;
}

function construirBocasVoxel(v, mat, geom) {
  const grupo = new THREE.Group();
  grupo.position.set(0, -3.2 * v, 5.65 * v);

  const construir = (coords) => {
    const g = new VoxelGrid(v * 0.56);
    for (const [x, y, z, col] of coords) g.set(x, y, z, col);
    const m = g.toInstancedMesh(mat, geom);
    m.visible = false;
    grupo.add(m);
    return m;
  };

  const frames = {
    sonrisa: construir([
      [-2, 1, 0, PAL.labio], [-1, 0, 0, PAL.labio], [0, 0, 0, PAL.labio], [1, 0, 0, PAL.labio], [2, 1, 0, PAL.labio],
      [-1, 1, 0, PAL.diente], [0, 1, 0, PAL.diente], [1, 1, 0, PAL.diente],
    ]),
    neutra: construir([
      [-2, 0, 0, PAL.labio], [-1, 0, 0, PAL.labio], [0, 0, 0, PAL.labio], [1, 0, 0, PAL.labio], [2, 0, 0, PAL.labio],
    ]),
    preocupa: construir([
      [-2, -1, 0, PAL.labio], [-1, 0, 0, PAL.labio], [0, 0, 0, PAL.labio], [1, 0, 0, PAL.labio], [2, -1, 0, PAL.labio],
    ]),
    seria: construir([
      [-2, 0, 0, PAL.labio], [-1, 0, 0, PAL.labio], [0, 0, 0, PAL.labio], [1, 0, 0, PAL.labio], [2, 0, 0, PAL.labio],
    ]),
    habla1: construir([
      [-1, 1, 0, PAL.labio], [0, 1, 0, PAL.labio], [1, 1, 0, PAL.labio],
      [-1, 0, 0, PAL.labioInt], [0, 0, 0, PAL.labioInt], [1, 0, 0, PAL.labioInt],
      [-1, -1, 0, PAL.labio], [0, -1, 0, PAL.labio], [1, -1, 0, PAL.labio],
    ]),
    habla2: construir([
      [-2, 1, 0, PAL.labio], [-1, 1, 0, PAL.diente], [0, 1, 0, PAL.diente], [1, 1, 0, PAL.diente], [2, 1, 0, PAL.labio],
      [-1, 0, 0, PAL.labioInt], [0, 0, 0, PAL.labioInt], [1, 0, 0, PAL.labioInt],
      [-1, -1, 0, PAL.labioInt], [0, -1, 0, PAL.labioInt], [1, -1, 0, PAL.labioInt],
      [-1, -2, 0, PAL.labio], [0, -2, 0, PAL.labio], [1, -2, 0, PAL.labio],
    ]),
  };

  let actual = 'sonrisa';
  frames.sonrisa.visible = true;
  function mostrar(nombre) {
    if (nombre === actual || !frames[nombre]) return;
    frames[actual].visible = false;
    frames[nombre].visible = true;
    actual = nombre;
  }
  return { grupo, mostrar };
}

function construirBrazoVoxel(v, mat, geom) {
  const brazo = new THREE.Group();
  brazo.position.set(10.5 * v, -25.5 * v, 3.2 * v);

  const gManga = new VoxelGrid(v);
  gManga.box(-1, 0, -1, 1, 7, 1, PAL.bata);
  gManga.box(-1, 8, -1, 1, 8, 1, PAL.bataSombra);
  brazo.add(gManga.toInstancedMesh(mat, geom));

  const mano = new THREE.Group();
  mano.position.set(0, 9.5 * v, 0);
  const gMano = new VoxelGrid(v);
  gMano.box(-1, 0, 0, 1, 2, 1, PAL.piel);
  gMano.set(-2, 1, 0, PAL.piel);
  gMano.box(-1, 3, 0, 1, 3, 0, PAL.piel);
  mano.add(gMano.toInstancedMesh(mat, geom));
  brazo.add(mano);
  brazo.rotation.z = -1.95;
  return { brazo, mano };
}

function construirIndicadoresVoxel(v, mat, geom) {
  const cont = new THREE.Group();

  const ondas = new THREE.Group();
  ondas.position.set(9.2 * v, 0.5 * v, 1.5 * v);
  const arcos = [];
  for (let i = 0; i < 3; i++) {
    const g = new VoxelGrid(v * 0.72);
    for (let y = -i; y <= i; y++) g.set(i * 2, y, 0, PAL.sprout);
    const m = g.toInstancedMesh(mat, geom);
    ondas.add(m);
    arcos.push(m);
  }
  ondas.visible = false;
  cont.add(ondas);

  const pensamiento = new THREE.Group();
  pensamiento.position.set(8.2 * v, 5.2 * v, 1.5 * v);
  const burbujas = [];
  [[0, 0, 0, PAL.bata], [2, 2, 0, PAL.bata], [4, 4, 1, PAL.acento]].forEach(([bx, by, r, c]) => {
    const g = new VoxelGrid(v * 0.78);
    g.box(-r, -r, 0, r, r, 1, c);
    const m = g.toInstancedMesh(mat, geom);
    m.position.set(bx * v, by * v, 0);
    pensamiento.add(m);
    burbujas.push(m);
  });
  pensamiento.visible = false;
  cont.add(pensamiento);

  return { cont, ondas, arcos, pensamiento, burbujas };
}

function liberarEscena(objeto) {
  objeto.traverse((n) => {
    if (n.isInstancedMesh && typeof n.dispose === 'function') n.dispose();
    if (n.geometry) n.geometry.dispose();
    if (n.material) {
      const mats = Array.isArray(n.material) ? n.material : [n.material];
      for (const m of mats) m.dispose();
    }
  });
}

function montar(contenedor) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  if (!renderer.getContext()) throw new Error('WebGL no disponible');
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;

  contenedor.innerHTML = '';
  contenedor.appendChild(renderer.domElement);

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
  camara.position.set(0, -0.35, 6.2);
  camara.lookAt(0, -0.58, 0);

  escena.add(new THREE.HemisphereLight(0xfafbfc, 0x9aa3af, 1.24));
  const key = new THREE.DirectionalLight(0xfff8f0, 2.2);
  key.position.set(2.8, 3.8, 4.4);
  escena.add(key);
  const fill = new THREE.DirectionalLight(0xeaf0f6, 0.9);
  fill.position.set(-3.5, 0.8, 2.2);
  escena.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 1.4);
  rim.position.set(0, 2.5, -4.0);
  escena.add(rim);

  const haloFondo = new THREE.Mesh(
    new THREE.CircleGeometry(1.54, 64),
    new THREE.MeshBasicMaterial({ color: ESTADOS.saludo.halo }),
  );
  haloFondo.position.set(0, -0.48, -1.35);
  escena.add(haloFondo);

  const anilloBorde = new THREE.Mesh(
    new THREE.RingGeometry(1.535, 1.57, 72),
    new THREE.MeshBasicMaterial({ color: ESTADOS.saludo.anillo, side: THREE.DoubleSide }),
  );
  anilloBorde.position.set(0, -0.48, -1.33);
  escena.add(anilloBorde);

  const v = 0.082;
  const matVoxel = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.76,
    metalness: 0.02,
  });
  // Separacion sutil (0.955) para que cada cubo voxel sea claramente legible
  const geomVoxel = new THREE.BoxGeometry(v * 0.955, v * 0.955, v * 0.955);

  const raiz = new THREE.Group();
  raiz.add(construirTorso(v, matVoxel, geomVoxel));

  const cabeza = new THREE.Group();
  cabeza.position.y = -0.18;
  cabeza.add(construirCabeza(v, matVoxel, geomVoxel));
  const ojos = [construirOjoVoxel(-1, v, matVoxel, geomVoxel), construirOjoVoxel(1, v, matVoxel, geomVoxel)];
  for (const o of ojos) cabeza.add(o.ojo);
  const cejas = [construirCejaVoxel(-1, v, matVoxel, geomVoxel), construirCejaVoxel(1, v, matVoxel, geomVoxel)];
  for (const c of cejas) cabeza.add(c);
  const bocas = construirBocasVoxel(v, matVoxel, geomVoxel);
  cabeza.add(bocas.grupo);
  raiz.add(cabeza);

  const { brazo, mano } = construirBrazoVoxel(v, matVoxel, geomVoxel);
  raiz.add(brazo);

  const indicadores = construirIndicadoresVoxel(v, matVoxel, geomVoxel);
  raiz.add(indicadores.cont);

  escena.add(raiz);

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

  let objetivo = ESTADOS.saludo;
  let bocaAbierta = false;
  let alternaHabla = 0;
  let parpadeo = 0;
  let proximoParpadeo = 1.8;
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

    raiz.position.y = Math.sin(t * 1.5) * 0.015;
    raiz.rotation.y = Math.sin(t * 0.36) * 0.04;

    const asentir = objetivo.asiente ? Math.sin(t * 5.2) * 0.09 : 0;
    const lookX = puntero.activo ? puntero.x * 0.16 : 0;
    const lookY = puntero.activo ? puntero.y * 0.08 : 0;
    cabeza.rotation.z = lerp(cabeza.rotation.z, objetivo.inclina, k * 0.6);
    cabeza.rotation.x = lerp(cabeza.rotation.x, -(objetivo.miraY + lookY) + asentir, k * 0.7);
    cabeza.rotation.y = lerp(cabeza.rotation.y, objetivo.giroY + Math.sin(t * 0.55) * 0.05 + lookX, k * 0.35);

    proximoParpadeo -= dt;
    if (proximoParpadeo <= 0) {
      parpadeo = 0.13;
      proximoParpadeo = 2.3 + Math.random() * 3.1;
    }
    parpadeo = Math.max(0, parpadeo - dt);
    const cierreY = parpadeo > 0 ? 0.0 : lerp(1.2 * v, 0.4 * v, objetivo.parpado);
    for (const o of ojos) {
      o.mirada.position.x = lerp(o.mirada.position.x, (puntero.activo ? puntero.x * 0.025 : 0), k);
      o.mirada.position.y = lerp(o.mirada.position.y, (puntero.activo ? puntero.y * 0.018 : objetivo.miraY * 0.04), k);
      o.parpado.position.y = lerp(o.parpado.position.y, cierreY, parpadeo > 0 ? 0.8 : k);
    }

    cejas.forEach((c, i) => {
      const lado = i === 0 ? -1 : 1;
      c.position.y = lerp(c.position.y, 2.9 * v + objetivo.cejaY, k);
      c.rotation.z = lerp(c.rotation.z, -objetivo.cejaRot * lado, k);
    });

    if (bocaAbierta) {
      alternaHabla += dt;
      bocas.mostrar(Math.floor(alternaHabla * 10) % 2 === 0 ? 'habla2' : 'habla1');
    } else {
      bocas.mostrar(objetivo.boca);
    }

    if (objetivo.saluda && tSaludo < 3.2) {
      tSaludo += dt;
      brazo.rotation.z = lerp(brazo.rotation.z, 0.14, k * 1.4);
      mano.rotation.z = Math.sin(t * 9.0) * 0.32;
    } else {
      brazo.rotation.z = lerp(brazo.rotation.z, -1.95, k * 0.8);
      mano.rotation.z = lerp(mano.rotation.z, 0, k);
    }

    indicadores.ondas.visible = objetivo.escucha;
    if (objetivo.escucha) {
      indicadores.arcos.forEach((a, idx) => a.scale.setScalar(0.88 + 0.18 * Math.sin(t * 4.5 - idx * 0.9)));
    }
    indicadores.pensamiento.visible = objetivo.piensa;
    if (objetivo.piensa) {
      indicadores.burbujas.forEach((b, idx) => {
        b.position.y = (idx === 0 ? 0 : idx === 1 ? 2 : 4) * v + Math.sin(t * 3.5 - idx * 0.8) * 0.025;
      });
    }

    colorHalo.set(objetivo.halo);
    colorAnillo.set(objetivo.anillo);
    haloFondo.material.color.lerp(colorHalo, k * 0.5);
    anilloBorde.material.color.lerp(colorAnillo, k * 0.5);
    const pulso = objetivo.alerta ? 1 + Math.sin(t * 5.2) * 0.025 : 1;
    anilloBorde.scale.setScalar(lerp(anilloBorde.scale.x, pulso, k));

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
    boca(a) { bocaAbierta = !!a; },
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

window.Avatar3DVoxel = { montar };
if (!window.Avatar3D) window.Avatar3D = window.Avatar3DVoxel;
window.dispatchEvent(new Event('avatar3dvoxel-listo'));
