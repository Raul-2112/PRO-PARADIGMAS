// ============================================================================
// Avatar 3D Micro-Voxel Contiguo de la Dra. Lia - Design System "Superr"
// Motor: Three.js r160 (../vendor/three.module.js) - 100% procedural y offline.
//
// Arquitectura tecnica:
//   - Micro-voxels contiguos (v = 0.042, BoxGeometry 1.002x sin grietas) con
//     InstancedMesh y Ambient Occlusion suave horneado por voxel.
//   - Boca multi-frame preconstruida sin GC, gafas separadas de parpados,
//     brazo oculto en reposo (-1.95), pausa por visibilitychange y
//     liberacion WebGL completa.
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
  peloBrillo:  0x543418,
  iris:        0x5a351d,
  pupila:      0x171717,
  esclera:     0xfbfbfc,
  bata:        0xfbfbfc,
  bataSombra:  0xe2e5eb,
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
  saludo:     { cejaY:  0.030, cejaRot:  0.12, boca: 'sonrisa',  parpado: 0.0,  inclina:  0.06, giroY:  0.04, miraY:  0.0,  saluda: true,  asiente: false, escucha: false, piensa: false, alerta: false, halo: 0xecedf0, anillo: 0xff6f1e },
  escuchando: { cejaY:  0.025, cejaRot:  0.06, boca: 'neutra',   parpado: 0.0,  inclina:  0.14, giroY: -0.05, miraY:  0.02, saluda: false, asiente: false, escucha: true,  piensa: false, alerta: false, halo: 0xecedf0, anillo: 0x22c55e },
  pensando:   { cejaY:  0.035, cejaRot:  0.14, boca: 'neutra',   parpado: 0.15, inclina: -0.09, giroY:  0.11, miraY:  0.18, saluda: false, asiente: false, escucha: false, piensa: true,  alerta: false, halo: 0xe4e8ef, anillo: 0x3b82f6 },
  hablando:   { cejaY:  0.012, cejaRot:  0.05, boca: 'sonrisa',  parpado: 0.0,  inclina:  0.0,  giroY:  0.0,  miraY:  0.0,  saluda: false, asiente: false, escucha: false, piensa: false, alerta: false, halo: 0xecedf0, anillo: 0x171717 },
  preocupada: { cejaY:  0.010, cejaRot: -0.26, boca: 'preocupa', parpado: 0.25, inclina:  0.08, giroY:  0.0,  miraY: -0.06, saluda: false, asiente: false, escucha: false, piensa: false, alerta: false, halo: 0xf4ece2, anillo: 0xce500a },
  emergencia: { cejaY: -0.014, cejaRot: -0.36, boca: 'seria',    parpado: 0.0,  inclina:  0.0,  giroY:  0.0,  miraY:  0.0,  saluda: false, asiente: false, escucha: false, piensa: false, alerta: true,  halo: 0xf6dcdc, anillo: 0xb42318 },
  despedida:  { cejaY:  0.028, cejaRot:  0.10, boca: 'sonrisa',  parpado: 0.22, inclina:  0.05, giroY:  0.0,  miraY:  0.0,  saluda: true,  asiente: true,  escucha: false, piensa: false, alerta: false, halo: 0xecedf0, anillo: 0xff6f1e },
};

const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

class VoxelGrid {
  constructor(voxelSize = 0.042) {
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
      // AO suave para superficies continuas sin contraste de cuadricula brusco
      const ao = clamp((1.015 - occ * 0.011) * cell.aoBoost, 0.86, 1.03);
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

// ------------------------------------------------------------------ Torso micro-voxel contiguo
function construirTorso(v, mat, geom) {
  const g = new VoxelGrid(v);

  // Cuello
  for (let y = -19; y <= -12; y++) {
    const r = y < -16 ? 4.4 : 3.9;
    for (let x = -5; x <= 5; x++) {
      for (let z = -4; z <= 4; z++) {
        if (x * x + z * z <= r * r) {
          g.set(x, y, z, y <= -13 && y >= -15 ? PAL.pielSombra : PAL.piel);
        }
      }
    }
  }

  // Hombros, scrub Burnt Sienna y bata abierta en V
  for (let y = -40; y <= -18; y++) {
    const t = clamp((-18 - y) / 10, 0, 1);
    const rx = 5.2 + 12.6 * Math.sin(t * Math.PI * 0.5) + (y < -28 ? 0.8 : 0);
    const rz = 4.2 + 5.6 * Math.sin(t * Math.PI * 0.5);
    for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) {
      for (let z = Math.floor(-rz); z <= Math.ceil(rz); z++) {
        const d = (x * x) / (rx * rx) + (z * z) / (rz * rz);
        if (d > 1.0) continue;

        const aperturaBata = Math.max(1.5, 4.6 - ((-18 - y) * 0.16));
        const esFrente = z > 0;
        let col = PAL.bata;

        if (esFrente && Math.abs(x) <= aperturaBata) {
          const profundidadEscote = 2.6 - Math.abs(x) * 0.9;
          if (y > -20 - profundidadEscote && Math.abs(x) <= 2.6) {
            col = PAL.piel;
          } else {
            col = (Math.abs(x) < 1 && y < -24) ? PAL.scrubOsc : PAL.scrub;
          }
        } else if (esFrente && Math.abs(Math.abs(x) - aperturaBata) <= 1.2 && y <= -19 && y >= -33) {
          col = PAL.bataSombra;
          g.set(x, y, z + 1, PAL.bataSombra);
        }
        g.set(x, y, z, col);
      }
    }
  }

  // Gafete "Name Label Sticker" izquierdo
  const gx0 = -11, gx1 = -5, gy0 = -30, gy1 = -26;
  for (let x = gx0; x <= gx1; x++) {
    for (let y = gy0; y <= gy1; y++) {
      const zFrente = 9;
      const esBorde = x === gx0 || x === gx1 || y === gy0 || y === gy1;
      const c = esBorde ? PAL.tinta : (y === gy1 - 1 ? PAL.acento : PAL.bata);
      g.set(x, y, zFrente, c);
    }
  }

  // Bolsillo derecho con boligrafo Marker Orange y botones
  g.box(6, -34, 9, 11, -30, 9, PAL.bataSombra);
  g.box(8, -31, 10, 8, -27, 10, PAL.acento);
  g.set(8, -27, 11, PAL.tinta);
  g.set(3, -34, 10, PAL.metal);
  g.set(3, -38, 10, PAL.metal);

  // Estetoscopio Charcoal + campana metalica + aro naranja
  const puntosEsteto = [
    [-4, -19, 3], [-5, -20, 5], [-6, -22, 7], [-6, -24, 8], [-5, -27, 9], [-4, -30, 10], [-3, -33, 10],
    [4, -19, 3], [5, -20, 5], [6, -22, 7], [6, -24, 8], [6, -27, 9], [5, -30, 10],
    [-3, -18, -3], [-1, -18, -4], [0, -18, -4], [1, -18, -4], [3, -18, -3],
  ];
  for (const [x, y, z] of puntosEsteto) g.set(x, y, z, PAL.tinta);
  g.box(-4, -35, 10, -2, -33, 11, PAL.metal);
  g.set(-3, -34, 12, PAL.acento);
  g.set(5, -31, 10, PAL.metal);

  return g.toInstancedMesh(mat, geom);
}

// ------------------------------------------------------------------ Cabeza micro-voxel contigua
function construirCabeza(v, mat, geom) {
  const g = new VoxelGrid(v);

  for (let y = -12; y <= 13; y++) {
    const t = y / 12.5;
    let rx = 10.6;
    let rz = 10.8;
    if (t < 0) {
      rx *= 1 - 0.22 * Math.abs(t * t * t) - 0.06 * t * t;
      rz *= 1 - 0.10 * t * t;
    }
    for (let x = -12; x <= 12; x++) {
      for (let z = -12; z <= 12; z++) {
        const zAdj = z < 0 ? z / 0.93 : z;
        const d = (x * x) / (rx * rx) + (y * y) / (12.8 * 12.8) + (zAdj * zAdj) / (rz * rz);
        if (d <= 1.0) {
          const esRubor = z > 7 && y >= -5 && y <= -2 && Math.abs(Math.abs(x) - 6.5) <= 1.5;
          g.set(x, y, z, esRubor ? PAL.rubor : PAL.piel);
        }
      }
    }
  }

  g.box(-1, -3, 11, 1, -2, 11, PAL.pielLuz);
  g.set(0, -1, 11, PAL.piel);

  for (const lado of [-1, 1]) {
    g.box(11 * lado, -2, -1, 11 * lado, 1, 1, PAL.piel);
    g.set(12 * lado, -1, 0, PAL.pielSombra);
    g.set(11 * lado, -3, 0, PAL.oro);
  }

  // Gafas en Cocoa Ink separadas a z=13 con bisagra plateada
  for (const lado of [-1, 1]) {
    const cx = 5 * lado;
    for (let dx = -3; dx <= 3; dx++) {
      g.set(cx + dx, 4, 13, PAL.montura);
      g.set(cx + dx, -1, 13, PAL.montura);
    }
    for (let dy = 0; dy <= 3; dy++) {
      g.set(cx - 3, dy, 13, PAL.montura);
      g.set(cx + 3, dy, 13, PAL.montura);
    }
    g.set(9 * lado, 2, 13, PAL.metal);
    for (let z = 0; z <= 12; z++) {
      g.set(9 * lado, 2, z, PAL.montura);
    }
  }
  g.box(-1, 2, 13, 1, 2, 13, PAL.montura);

  // Cabello en capas
  g.ellipsoid(0, 3.5, -1.5, 11.8, 12.0, 11.6, PAL.pelo, (x, y, z) => {
    if (z > 2 && y < 7.5) return null;
    if (z > 6 && y < 9.5 && Math.abs(x) < 6) return null;
    return ((x + y + z) % 7 === 0 && y > 4) ? PAL.peloBrillo : PAL.pelo;
  });

  g.ellipsoid(2.5, 9.5, 7.5, 8.2, 3.2, 4.2, PAL.pelo);
  g.ellipsoid(-6.2, 8.2, 6.8, 5.2, 3.4, 4.2, PAL.pelo);

  for (const lado of [-1, 1]) {
    g.ellipsoid(10.8 * lado, -2.5, 1.5, 2.2, 8.5, 3.2, PAL.pelo);
    g.ellipsoid(11.2 * lado, -10.5, 2.0, 2.3, 2.6, 2.8, PAL.pelo);
  }

  g.ellipsoid(0, -5.0, -7.2, 11.4, 9.5, 4.6, PAL.pelo);

  // Mono alto con scrunchie Marker Orange
  g.ellipsoid(0, 14.5, -6.5, 5.2, 4.8, 4.8, PAL.pelo);
  for (let a = 0; a < 24; a++) {
    const ang = (a / 24) * Math.PI * 2;
    const lx = Math.round(Math.cos(ang) * 3.6);
    const lz = Math.round(-5.5 + Math.sin(ang) * 3.4);
    g.set(lx, 11, lz, PAL.acento);
    g.set(lx, 12, lz, PAL.acento);
  }

  return g.toInstancedMesh(mat, geom);
}

function construirOjoVoxel(lado, v, mat, geom) {
  const ojo = new THREE.Group();
  ojo.position.set(5 * lado * v, 1.5 * v, 10.6 * v);

  const gEsc = new VoxelGrid(v * 0.72);
  gEsc.box(-2, -1, 0, 2, 1, 0, PAL.esclera);
  ojo.add(gEsc.toInstancedMesh(mat, geom));

  const mirada = new THREE.Group();
  const gIr = new VoxelGrid(v * 0.72);
  gIr.box(-1, -1, 1, 1, 1, 1, PAL.iris);
  gIr.set(0, 0, 1, PAL.pupila);
  gIr.set(1, 1, 1, PAL.esclera, 1.12);
  mirada.add(gIr.toInstancedMesh(mat, geom));
  ojo.add(mirada);

  const parpado = new THREE.Group();
  const gParp = new VoxelGrid(v * 0.72);
  gParp.box(-2, 1, 2, 2, 2, 2, PAL.pielSombra);
  gParp.box(-2, 0, 2, 2, 0, 2, PAL.tinta);
  parpado.add(gParp.toInstancedMesh(mat, geom));
  parpado.position.y = 1.6 * v;
  ojo.add(parpado);

  return { ojo, mirada, parpado };
}

function construirCejaVoxel(lado, v, mat, geom) {
  const pivote = new THREE.Group();
  pivote.position.set(5 * lado * v, 5.2 * v, 11.4 * v);
  const g = new VoxelGrid(v * 0.78);
  g.set(-2 * lado, 0, 0, PAL.pelo);
  g.set(-1 * lado, 1, 0, PAL.pelo);
  g.set(0, 1, 0, PAL.pelo);
  g.set(1 * lado, 1, 0, PAL.pelo);
  g.set(2 * lado, 0, 0, PAL.pelo);
  pivote.add(g.toInstancedMesh(mat, geom));
  return pivote;
}

function construirBocasVoxel(v, mat, geom) {
  const grupo = new THREE.Group();
  grupo.position.set(0, -6.2 * v, 10.7 * v);

  const construir = (coords) => {
    const g = new VoxelGrid(v * 0.68);
    for (const [x, y, z, col] of coords) g.set(x, y, z, col);
    const m = g.toInstancedMesh(mat, geom);
    m.visible = false;
    grupo.add(m);
    return m;
  };

  const frames = {
    sonrisa: construir([
      [-3, 1, 0, PAL.labio], [-2, 0, 0, PAL.labio], [-1, 0, 0, PAL.labio],
      [0, 0, 0, PAL.labio], [1, 0, 0, PAL.labio], [2, 0, 0, PAL.labio], [3, 1, 0, PAL.labio],
      [-1, 1, 0, PAL.diente], [0, 1, 0, PAL.diente], [1, 1, 0, PAL.diente],
    ]),
    neutra: construir([
      [-2, 0, 0, PAL.labio], [-1, 0, 0, PAL.labio], [0, 0, 0, PAL.labio], [1, 0, 0, PAL.labio], [2, 0, 0, PAL.labio],
    ]),
    preocupa: construir([
      [-3, -1, 0, PAL.labio], [-2, 0, 0, PAL.labio], [-1, 0, 0, PAL.labio],
      [0, 0, 0, PAL.labio], [1, 0, 0, PAL.labio], [2, 0, 0, PAL.labio], [3, -1, 0, PAL.labio],
    ]),
    seria: construir([
      [-2, 0, 0, PAL.labio], [-1, 0, 0, PAL.labio], [0, 0, 0, PAL.labio], [1, 0, 0, PAL.labio], [2, 0, 0, PAL.labio],
      [-2, -1, 0, PAL.pielSombra], [2, -1, 0, PAL.pielSombra],
    ]),
    habla1: construir([
      [-2, 1, 0, PAL.labio], [-1, 1, 0, PAL.labio], [0, 1, 0, PAL.labio], [1, 1, 0, PAL.labio], [2, 1, 0, PAL.labio],
      [-1, 0, 0, PAL.labioInt], [0, 0, 0, PAL.labioInt], [1, 0, 0, PAL.labioInt],
      [-2, -1, 0, PAL.labio], [-1, -1, 0, PAL.labio], [0, -1, 0, PAL.labio], [1, -1, 0, PAL.labio], [2, -1, 0, PAL.labio],
    ]),
    habla2: construir([
      [-2, 1, 0, PAL.labio], [-1, 1, 0, PAL.diente], [0, 1, 0, PAL.diente], [1, 1, 0, PAL.diente], [2, 1, 0, PAL.labio],
      [-2, 0, 0, PAL.labio], [-1, 0, 0, PAL.labioInt], [0, 0, 0, PAL.labioInt], [1, 0, 0, PAL.labioInt], [2, 0, 0, PAL.labio],
      [-1, -1, 0, PAL.labioInt], [0, -1, 0, PAL.labioInt], [1, -1, 0, PAL.labioInt],
      [-2, -2, 0, PAL.labio], [-1, -2, 0, PAL.labio], [0, -2, 0, PAL.labio], [1, -2, 0, PAL.labio], [2, -2, 0, PAL.labio],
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
  brazo.position.set(22 * v, -52 * v, 6 * v);

  const gManga = new VoxelGrid(v);
  gManga.box(-2, 0, -2, 2, 14, 2, PAL.bata);
  gManga.box(-2, 15, -2, 2, 16, 2, PAL.bataSombra);
  brazo.add(gManga.toInstancedMesh(mat, geom));

  const mano = new THREE.Group();
  mano.position.set(0, 18 * v, 0);
  const gMano = new VoxelGrid(v);
  gMano.box(-2, 0, -1, 2, 3, 1, PAL.piel);
  for (const fx of [-2, -1, 0, 1, 2]) {
    if (fx === -2) gMano.box(-3, 1, 0, -3, 3, 0, PAL.piel);
    gMano.box(fx, 4, 0, fx, fx === 0 || fx === 1 ? 6 : 5, 0, PAL.piel);
  }
  mano.add(gMano.toInstancedMesh(mat, geom));
  brazo.add(mano);
  brazo.rotation.z = -1.95;
  return { brazo, mano };
}

function construirIndicadoresVoxel(v, mat, geom) {
  const cont = new THREE.Group();

  const ondas = new THREE.Group();
  ondas.position.set(17 * v, 1 * v, 2 * v);
  const arcos = [];
  for (let i = 0; i < 3; i++) {
    const g = new VoxelGrid(v * 0.8);
    const x = i * 3;
    const h = i + 1;
    for (let y = -h; y <= h; y++) g.set(x, y, 0, PAL.sprout);
    const m = g.toInstancedMesh(mat, geom);
    ondas.add(m);
    arcos.push(m);
  }
  ondas.visible = false;
  cont.add(ondas);

  const pensamiento = new THREE.Group();
  pensamiento.position.set(15 * v, 10 * v, 3 * v);
  const burbujas = [];
  [[0, 0, 1, PAL.bata], [3, 3, 1, PAL.bata], [6, 7, 2, PAL.acento]].forEach(([bx, by, r, c]) => {
    const g = new VoxelGrid(v * 0.85);
    g.box(-r, -r, -1, r, r, 1, c);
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

  // Medallon fondo + anillo separados sin z-fighting (renderOrder negativo)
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

  const v = 0.042;
  const matVoxel = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.72,
    metalness: 0.02,
  });
  // Factor 1.002: cubos perfectamente contiguos sin grietas oscuras entre caras
  const geomVoxel = new THREE.BoxGeometry(v * 1.002, v * 1.002, v * 1.002);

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

    raiz.position.y = Math.sin(t * 1.5) * 0.014;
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
    const cierreY = parpadeo > 0 ? 0.0 : lerp(1.6 * v, 0.5 * v, objetivo.parpado);
    for (const o of ojos) {
      o.mirada.position.x = lerp(o.mirada.position.x, (puntero.activo ? puntero.x * 0.022 : 0), k);
      o.mirada.position.y = lerp(o.mirada.position.y, (puntero.activo ? puntero.y * 0.015 : objetivo.miraY * 0.04), k);
      o.parpado.position.y = lerp(o.parpado.position.y, cierreY, parpadeo > 0 ? 0.8 : k);
    }

    cejas.forEach((c, i) => {
      const lado = i === 0 ? -1 : 1;
      c.position.y = lerp(c.position.y, 5.2 * v + objetivo.cejaY, k);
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
        b.position.y = (idx === 0 ? 0 : idx === 1 ? 3 : 7) * v + Math.sin(t * 3.5 - idx * 0.8) * 0.02;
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
