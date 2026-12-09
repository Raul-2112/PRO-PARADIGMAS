import * as THREE from 'three';

/*  Dra. Lia en micro-voxels: port de frontend/js/avatar3d_voxel.js.
    Los constructores (torso, cabeza, ojos, cejas, bocas, brazo, indicadores)
    son los mismos de la app. Lo que cambia es la animación: en la app la
    mueve requestAnimationFrame con un reloj real; aquí la pose se calcula a
    partir del número de frame, para que cada frame del video sea determinista.
*/

export const PAL = {
  piel: 0xf4c8a6,
  pielLuz: 0xfad9be,
  pielSombra: 0xdf9f7b,
  rubor: 0xebb298,
  labio: 0xc86153,
  labioInt: 0x4a1a1d,
  diente: 0xfbfbfc,
  pelo: 0x2b1a07,
  peloBrillo: 0x543418,
  iris: 0x5a351d,
  pupila: 0x171717,
  esclera: 0xfbfbfc,
  bata: 0xfbfbfc,
  bataSombra: 0xe2e5eb,
  scrub: 0xce500a,
  scrubOsc: 0xa63e06,
  acento: 0xff6f1e,
  tinta: 0x171717,
  montura: 0x2b1a07,
  metal: 0xc4c9d0,
  oro: 0xd9a85c,
  sprout: 0x22c55e,
  sky: 0x3b82f6,
  alerta: 0xb42318,
};

export type NombreEstado =
  | 'saludo'
  | 'escuchando'
  | 'pensando'
  | 'hablando'
  | 'preocupada'
  | 'emergencia'
  | 'despedida';

export type Estado = {
  cejaY: number;
  cejaRot: number;
  boca: 'sonrisa' | 'neutra' | 'preocupa' | 'seria';
  parpado: number;
  inclina: number;
  giroY: number;
  miraY: number;
  saluda: boolean;
  asiente: boolean;
  escucha: boolean;
  piensa: boolean;
  alerta: boolean;
  halo: number;
  anillo: number;
};

export const ESTADOS: Record<NombreEstado, Estado> = {
  saludo: {cejaY: 0.03, cejaRot: 0.12, boca: 'sonrisa', parpado: 0.0, inclina: 0.06, giroY: 0.04, miraY: 0.0, saluda: true, asiente: false, escucha: false, piensa: false, alerta: false, halo: 0xecedf0, anillo: 0xff6f1e},
  escuchando: {cejaY: 0.025, cejaRot: 0.06, boca: 'neutra', parpado: 0.0, inclina: 0.14, giroY: -0.05, miraY: 0.02, saluda: false, asiente: false, escucha: true, piensa: false, alerta: false, halo: 0xecedf0, anillo: 0x22c55e},
  pensando: {cejaY: 0.035, cejaRot: 0.14, boca: 'neutra', parpado: 0.15, inclina: -0.09, giroY: 0.11, miraY: 0.18, saluda: false, asiente: false, escucha: false, piensa: true, alerta: false, halo: 0xe4e8ef, anillo: 0x3b82f6},
  hablando: {cejaY: 0.012, cejaRot: 0.05, boca: 'sonrisa', parpado: 0.0, inclina: 0.0, giroY: 0.0, miraY: 0.0, saluda: false, asiente: false, escucha: false, piensa: false, alerta: false, halo: 0xecedf0, anillo: 0x171717},
  preocupada: {cejaY: 0.01, cejaRot: -0.26, boca: 'preocupa', parpado: 0.25, inclina: 0.08, giroY: 0.0, miraY: -0.06, saluda: false, asiente: false, escucha: false, piensa: false, alerta: false, halo: 0xf4ece2, anillo: 0xce500a},
  emergencia: {cejaY: -0.014, cejaRot: -0.36, boca: 'seria', parpado: 0.0, inclina: 0.0, giroY: 0.0, miraY: 0.0, saluda: false, asiente: false, escucha: false, piensa: false, alerta: true, halo: 0xf6dcdc, anillo: 0xb42318},
  despedida: {cejaY: 0.028, cejaRot: 0.1, boca: 'sonrisa', parpado: 0.22, inclina: 0.05, giroY: 0.0, miraY: 0.0, saluda: true, asiente: true, escucha: false, piensa: false, alerta: false, halo: 0xecedf0, anillo: 0xff6f1e},
};

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

type Celda = {x: number; y: number; z: number; color: number; aoBoost: number};

class VoxelGrid {
  v: number;
  map = new Map<string, Celda>();
  constructor(voxelSize = 0.042) {
    this.v = voxelSize;
  }
  key(x: number, y: number, z: number) {
    return `${x},${y},${z}`;
  }
  set(x: number, y: number, z: number, color: number, aoBoost = 1.0) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    this.map.set(this.key(ix, iy, iz), {x: ix, y: iy, z: iz, color, aoBoost});
  }
  has(x: number, y: number, z: number) {
    return this.map.has(this.key(x, y, z));
  }
  box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, color: number) {
    for (let x = x0; x <= x1; x++)
      for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) this.set(x, y, z, color);
  }
  ellipsoid(
    cx: number,
    cy: number,
    cz: number,
    rx: number,
    ry: number,
    rz: number,
    color: number,
    fnColor: ((x: number, y: number, z: number) => number | null) | null = null,
  ) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
          const dx = (x - cx) / rx;
          const dy = (y - cy) / ry;
          const dz = (z - cz) / rz;
          if (dx * dx + dy * dy + dz * dz <= 1.0) {
            const c = fnColor ? fnColor(x, y, z) : color;
            if (c !== null) this.set(x, y, z, c);
          }
        }
      }
    }
  }

  toInstancedMesh(material: THREE.Material, geom: THREE.BufferGeometry) {
    const visibles: Array<{x: number; y: number; z: number; color: number; ao: number}> = [];
    const muestras = [
      [1, 1, 0], [-1, 1, 0], [0, 1, 1], [0, 1, -1],
      [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1],
      [1, -1, 0], [-1, -1, 0], [0, -1, 1], [0, -1, -1],
    ];
    for (const cell of this.map.values()) {
      const {x, y, z} = cell;
      if (
        this.has(x + 1, y, z) && this.has(x - 1, y, z) &&
        this.has(x, y + 1, z) && this.has(x, y - 1, z) &&
        this.has(x, y, z + 1) && this.has(x, y, z - 1)
      )
        continue;
      let occ = 0;
      for (const [dx, dy, dz] of muestras) if (this.has(x + dx, y + dy, z + dz)) occ++;
      const ao = clamp((1.015 - occ * 0.011) * cell.aoBoost, 0.86, 1.03);
      visibles.push({x, y, z, color: cell.color, ao});
    }
    const mesh = new THREE.InstancedMesh(geom, material, Math.max(1, visibles.length));
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    const base = new Float32Array(visibles.length * 3);
    visibles.forEach((it, i) => {
      dummy.position.set(it.x * this.v, it.y * this.v, it.z * this.v);
      // Igual que en la app: todas las rejillas comparten un cubo de 0.042,
      // también las de los ojos y la boca (más densas, con cubos solapados).
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      col.setHex(it.color).multiplyScalar(it.ao);
      mesh.setColorAt(i, col);
      base[i * 3] = it.x * this.v;
      base[i * 3 + 1] = it.y * this.v;
      base[i * 3 + 2] = it.z * this.v;
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.userData.base = base;
    mesh.userData.escala = 1;
    mesh.frustumCulled = false;
    return mesh;
  }
}

// ------------------------------------------------------------------ Torso
function construirTorso(v: number, mat: THREE.Material, geom: THREE.BufferGeometry) {
  const g = new VoxelGrid(v);
  for (let y = -19; y <= -12; y++) {
    const r = y < -16 ? 4.4 : 3.9;
    for (let x = -5; x <= 5; x++)
      for (let z = -4; z <= 4; z++)
        if (x * x + z * z <= r * r) g.set(x, y, z, y <= -13 && y >= -15 ? PAL.pielSombra : PAL.piel);
  }
  for (let y = -40; y <= -18; y++) {
    const t = clamp((-18 - y) / 10, 0, 1);
    const rx = 5.2 + 12.6 * Math.sin(t * Math.PI * 0.5) + (y < -28 ? 0.8 : 0);
    const rz = 4.2 + 5.6 * Math.sin(t * Math.PI * 0.5);
    for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) {
      for (let z = Math.floor(-rz); z <= Math.ceil(rz); z++) {
        const d = (x * x) / (rx * rx) + (z * z) / (rz * rz);
        if (d > 1.0) continue;
        const aperturaBata = Math.max(1.5, 4.6 - (-18 - y) * 0.16);
        const esFrente = z > 0;
        let col = PAL.bata;
        if (esFrente && Math.abs(x) <= aperturaBata) {
          const profundidadEscote = 2.6 - Math.abs(x) * 0.9;
          if (y > -20 - profundidadEscote && Math.abs(x) <= 2.6) col = PAL.piel;
          else col = Math.abs(x) < 1 && y < -24 ? PAL.scrubOsc : PAL.scrub;
        } else if (esFrente && Math.abs(Math.abs(x) - aperturaBata) <= 1.2 && y <= -19 && y >= -33) {
          col = PAL.bataSombra;
          g.set(x, y, z + 1, PAL.bataSombra);
        }
        g.set(x, y, z, col);
      }
    }
  }
  const gx0 = -11, gx1 = -5, gy0 = -30, gy1 = -26;
  for (let x = gx0; x <= gx1; x++)
    for (let y = gy0; y <= gy1; y++) {
      const esBorde = x === gx0 || x === gx1 || y === gy0 || y === gy1;
      g.set(x, y, 9, esBorde ? PAL.tinta : y === gy1 - 1 ? PAL.acento : PAL.bata);
    }
  g.box(6, -34, 9, 11, -30, 9, PAL.bataSombra);
  g.box(8, -31, 10, 8, -27, 10, PAL.acento);
  g.set(8, -27, 11, PAL.tinta);
  g.set(3, -34, 10, PAL.metal);
  g.set(3, -38, 10, PAL.metal);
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

// ------------------------------------------------------------------ Cabeza
function construirCabeza(v: number, mat: THREE.Material, geom: THREE.BufferGeometry) {
  const g = new VoxelGrid(v);
  for (let y = -12; y <= 13; y++) {
    const t = y / 12.5;
    let rx = 10.6;
    let rz = 10.8;
    if (t < 0) {
      rx *= 1 - 0.22 * Math.abs(t * t * t) - 0.06 * t * t;
      rz *= 1 - 0.1 * t * t;
    }
    for (let x = -12; x <= 12; x++)
      for (let z = -12; z <= 12; z++) {
        const zAdj = z < 0 ? z / 0.93 : z;
        const d = (x * x) / (rx * rx) + (y * y) / (12.8 * 12.8) + (zAdj * zAdj) / (rz * rz);
        if (d <= 1.0) {
          const esRubor = z > 7 && y >= -5 && y <= -2 && Math.abs(Math.abs(x) - 6.5) <= 1.5;
          g.set(x, y, z, esRubor ? PAL.rubor : PAL.piel);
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
    for (let z = 0; z <= 12; z++) g.set(9 * lado, 2, z, PAL.montura);
  }
  g.box(-1, 2, 13, 1, 2, 13, PAL.montura);
  g.ellipsoid(0, 3.5, -1.5, 11.8, 12.0, 11.6, PAL.pelo, (x, y, z) => {
    if (z > 2 && y < 7.5) return null;
    if (z > 6 && y < 9.5 && Math.abs(x) < 6) return null;
    return (x + y + z) % 7 === 0 && y > 4 ? PAL.peloBrillo : PAL.pelo;
  });
  g.ellipsoid(2.5, 9.5, 7.5, 8.2, 3.2, 4.2, PAL.pelo);
  g.ellipsoid(-6.2, 8.2, 6.8, 5.2, 3.4, 4.2, PAL.pelo);
  for (const lado of [-1, 1]) {
    g.ellipsoid(10.8 * lado, -2.5, 1.5, 2.2, 8.5, 3.2, PAL.pelo);
    g.ellipsoid(11.2 * lado, -10.5, 2.0, 2.3, 2.6, 2.8, PAL.pelo);
  }
  g.ellipsoid(0, -5.0, -7.2, 11.4, 9.5, 4.6, PAL.pelo);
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

function construirOjo(lado: number, v: number, mat: THREE.Material, geom: THREE.BufferGeometry) {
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
  return {ojo, mirada, parpado};
}

function construirCeja(lado: number, v: number, mat: THREE.Material, geom: THREE.BufferGeometry) {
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

type NombreBoca = 'sonrisa' | 'neutra' | 'preocupa' | 'seria' | 'habla1' | 'habla2';

function construirBocas(v: number, mat: THREE.Material, geom: THREE.BufferGeometry) {
  const grupo = new THREE.Group();
  grupo.position.set(0, -6.2 * v, 10.7 * v);
  const construir = (coords: Array<[number, number, number, number]>) => {
    const g = new VoxelGrid(v * 0.68);
    for (const [x, y, z, col] of coords) g.set(x, y, z, col);
    const m = g.toInstancedMesh(mat, geom);
    m.visible = false;
    grupo.add(m);
    return m;
  };
  const L = PAL.labio, D = PAL.diente, I = PAL.labioInt, S = PAL.pielSombra;
  const formas: Record<NombreBoca, THREE.InstancedMesh> = {
    sonrisa: construir([[-3, 1, 0, L], [-2, 0, 0, L], [-1, 0, 0, L], [0, 0, 0, L], [1, 0, 0, L], [2, 0, 0, L], [3, 1, 0, L], [-1, 1, 0, D], [0, 1, 0, D], [1, 1, 0, D]]),
    neutra: construir([[-2, 0, 0, L], [-1, 0, 0, L], [0, 0, 0, L], [1, 0, 0, L], [2, 0, 0, L]]),
    preocupa: construir([[-3, -1, 0, L], [-2, 0, 0, L], [-1, 0, 0, L], [0, 0, 0, L], [1, 0, 0, L], [2, 0, 0, L], [3, -1, 0, L]]),
    seria: construir([[-2, 0, 0, L], [-1, 0, 0, L], [0, 0, 0, L], [1, 0, 0, L], [2, 0, 0, L], [-2, -1, 0, S], [2, -1, 0, S]]),
    habla1: construir([[-2, 1, 0, L], [-1, 1, 0, L], [0, 1, 0, L], [1, 1, 0, L], [2, 1, 0, L], [-1, 0, 0, I], [0, 0, 0, I], [1, 0, 0, I], [-2, -1, 0, L], [-1, -1, 0, L], [0, -1, 0, L], [1, -1, 0, L], [2, -1, 0, L]]),
    habla2: construir([[-2, 1, 0, L], [-1, 1, 0, D], [0, 1, 0, D], [1, 1, 0, D], [2, 1, 0, L], [-2, 0, 0, L], [-1, 0, 0, I], [0, 0, 0, I], [1, 0, 0, I], [2, 0, 0, L], [-1, -1, 0, I], [0, -1, 0, I], [1, -1, 0, I], [-2, -2, 0, L], [-1, -2, 0, L], [0, -2, 0, L], [1, -2, 0, L], [2, -2, 0, L]]),
  };
  const mostrar = (nombre: NombreBoca) => {
    for (const [k, m] of Object.entries(formas)) m.visible = k === nombre;
  };
  return {grupo, mostrar};
}

function construirBrazo(v: number, mat: THREE.Material, geom: THREE.BufferGeometry) {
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
  return {brazo, mano};
}

function construirIndicadores(v: number, mat: THREE.Material, geom: THREE.BufferGeometry) {
  const cont = new THREE.Group();
  const ondas = new THREE.Group();
  ondas.position.set(17 * v, 1 * v, 2 * v);
  const arcos: THREE.InstancedMesh[] = [];
  for (let i = 0; i < 3; i++) {
    const g = new VoxelGrid(v * 0.8);
    const h = i + 1;
    for (let y = -h; y <= h; y++) g.set(i * 3, y, 0, PAL.sprout);
    const m = g.toInstancedMesh(mat, geom);
    ondas.add(m);
    arcos.push(m);
  }
  ondas.visible = false;
  cont.add(ondas);
  const pensamiento = new THREE.Group();
  pensamiento.position.set(15 * v, 10 * v, 3 * v);
  const burbujas: THREE.InstancedMesh[] = [];
  ([[0, 0, 1, PAL.bata], [3, 3, 1, PAL.bata], [6, 7, 2, PAL.acento]] as const).forEach(([bx, by, r, c]) => {
    const g = new VoxelGrid(v * 0.85);
    g.box(-r, -r, -1, r, r, 1, c);
    const m = g.toInstancedMesh(mat, geom);
    m.position.set(bx * v, by * v, 0);
    pensamiento.add(m);
    burbujas.push(m);
  });
  pensamiento.visible = false;
  cont.add(pensamiento);
  return {cont, ondas, arcos, pensamiento, burbujas};
}

// ======================================================================
//  Escena armada y pose por frame
// ======================================================================

export type Lia = ReturnType<typeof construirLia>;

export function construirLia() {
  const v = 0.042;
  const mat = new THREE.MeshStandardMaterial({color: 0xffffff, roughness: 0.72, metalness: 0.02});
  const geom = new THREE.BoxGeometry(0.042 * 1.002, 0.042 * 1.002, 0.042 * 1.002);

  const raiz = new THREE.Group();
  const torso = construirTorso(v, mat, geom);
  raiz.add(torso);

  const cabeza = new THREE.Group();
  cabeza.position.y = -0.18;
  const craneo = construirCabeza(v, mat, geom);
  cabeza.add(craneo);
  const ojos = [construirOjo(-1, v, mat, geom), construirOjo(1, v, mat, geom)];
  for (const o of ojos) cabeza.add(o.ojo);
  const cejas = [construirCeja(-1, v, mat, geom), construirCeja(1, v, mat, geom)];
  for (const c of cejas) cabeza.add(c);
  const bocas = construirBocas(v, mat, geom);
  cabeza.add(bocas.grupo);
  raiz.add(cabeza);

  const {brazo, mano} = construirBrazo(v, mat, geom);
  raiz.add(brazo);
  const indicadores = construirIndicadores(v, mat, geom);
  raiz.add(indicadores.cont);

  // Halo: medallón de fondo y anillo, como en la app.
  const haloFondo = new THREE.Mesh(
    new THREE.CircleGeometry(1.48, 128),
    new THREE.MeshBasicMaterial({color: ESTADOS.saludo.halo, depthWrite: false, depthTest: false}),
  );
  haloFondo.position.set(0, -0.48, -1.4);
  haloFondo.renderOrder = -2;
  const anillo = new THREE.Mesh(
    new THREE.RingGeometry(1.475, 1.515, 128),
    new THREE.MeshBasicMaterial({color: ESTADOS.saludo.anillo, side: THREE.DoubleSide, depthWrite: false, depthTest: false}),
  );
  anillo.position.set(0, -0.48, -1.38);
  anillo.renderOrder = -1;

  const escena = new THREE.Group();
  escena.add(haloFondo, anillo, raiz);

  // Para la construcción voxel a voxel: posiciones base de los dos cuerpos grandes.
  const construibles = [
    {mesh: torso, desplazY: 0},
    {mesh: craneo, desplazY: -0.18},
  ];

  return {escena, raiz, cabeza, ojos, cejas, bocas, brazo, mano, indicadores, haloFondo, anillo, construibles, v};
}

export type Pose = {
  t: number; // frame
  fps: number;
  desde: NombreEstado;
  hacia: NombreEstado;
  mezcla: number; // 0..1 entre desde y hacia
  tCambio: number; // frame en que empezó el estado actual
  habla: boolean;
  construccion: number; // 0..1 (1 = completa)
  halo: number; // escala del halo 0..1
};

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const tmp = new THREE.Object3D();
const colA = new THREE.Color();
const colB = new THREE.Color();

// Parpadeos fijos: cada ~3 s con variación, siempre los mismos frames.
const PARPADEOS = [34, 121, 205, 298, 377, 468, 552, 641, 730];
const parpadea = (t: number) => PARPADEOS.some((p) => t >= p && t < p + 4);

export function aplicarPose(l: Lia, p: Pose) {
  const s = p.t / p.fps;
  const A = ESTADOS[p.desde];
  const B = ESTADOS[p.hacia];
  const k = p.mezcla;
  const e = {
    cejaY: lerp(A.cejaY, B.cejaY, k),
    cejaRot: lerp(A.cejaRot, B.cejaRot, k),
    parpado: lerp(A.parpado, B.parpado, k),
    inclina: lerp(A.inclina, B.inclina, k),
    giroY: lerp(A.giroY, B.giroY, k),
    miraY: lerp(A.miraY, B.miraY, k),
  };
  const v = l.v;

  l.raiz.position.y = Math.sin(s * 1.5) * 0.014;
  l.raiz.rotation.y = Math.sin(s * 0.36) * 0.05;

  const asentir = B.asiente ? Math.sin(s * 5.2) * 0.09 * k : 0;
  l.cabeza.rotation.z = e.inclina;
  l.cabeza.rotation.x = -e.miraY + asentir;
  l.cabeza.rotation.y = e.giroY + Math.sin(s * 0.55) * 0.05;

  const cierre = parpadea(p.t) ? 0 : lerp(1.6 * v, 0.5 * v, e.parpado);
  for (const o of l.ojos) {
    o.mirada.position.y = e.miraY * 0.04;
    o.parpado.position.y = cierre;
  }
  l.cejas.forEach((c, i) => {
    const lado = i === 0 ? -1 : 1;
    c.position.y = 5.2 * v + e.cejaY;
    c.rotation.z = -e.cejaRot * lado;
  });

  if (p.habla) l.bocas.mostrar(Math.floor(p.t / 3) % 2 === 0 ? 'habla2' : 'habla1');
  else l.bocas.mostrar(k > 0.5 ? B.boca : A.boca);

  // Saludo: el brazo sube con un resorte y la mano se agita ~3 s.
  const tSal = (p.t - p.tCambio) / p.fps;
  if (B.saluda && tSal >= 0 && tSal < 3.0) {
    const sube = 1 - Math.exp(-tSal * 7);
    const baja = tSal > 2.5 ? (tSal - 2.5) / 0.5 : 0;
    const r = lerp(-1.95, 0.14, sube * (1 - baja));
    l.brazo.rotation.z = r;
    l.mano.rotation.z = Math.sin(tSal * 9.0 * 1.4) * 0.32 * (1 - baja);
  } else {
    l.brazo.rotation.z = -1.95;
    l.mano.rotation.z = 0;
  }
  // En reposo el brazo queda debajo del encuadre de la app; aquí el lienzo es
  // más alto y asomaría como una placa gris, así que solo se ve al saludar.
  l.brazo.visible = B.saluda && tSal >= 0 && tSal < 3.0;

  l.indicadores.ondas.visible = B.escucha && k > 0.5;
  l.indicadores.arcos.forEach((a, idx) => a.scale.setScalar(0.88 + 0.18 * Math.sin(s * 4.5 - idx * 0.9)));
  l.indicadores.pensamiento.visible = B.piensa && k > 0.5;
  l.indicadores.burbujas.forEach((b, idx) => {
    b.position.y = (idx === 0 ? 0 : idx === 1 ? 3 : 7) * v + Math.sin(s * 3.5 - idx * 0.8) * 0.02;
  });

  colA.setHex(A.halo);
  colB.setHex(B.halo);
  (l.haloFondo.material as THREE.MeshBasicMaterial).color.copy(colA.lerp(colB, k));
  colA.setHex(A.anillo);
  colB.setHex(B.anillo);
  (l.anillo.material as THREE.MeshBasicMaterial).color.copy(colA.lerp(colB, k));
  const pulso = B.alerta ? 1 + Math.sin(s * 5.2 * 1.5) * 0.03 : 1;
  l.haloFondo.scale.setScalar(Math.max(0.0001, p.halo));
  l.anillo.scale.setScalar(Math.max(0.0001, p.halo * pulso));

  aplicarConstruccion(l, p.construccion);
}

/*  Construcción de abajo hacia arriba: un nivel sube por el cuerpo; cada voxel
    por debajo del nivel cae a su sitio desde un poco más arriba y crece.
    El jitter por voxel rompe la línea recta del barrido. */
function aplicarConstruccion(l: Lia, c: number) {
  const completo = c >= 1;
  const yMin = -1.75;
  const yMax = 0.55;
  const banda = 0.28;
  const nivel = lerp(yMin - banda, yMax + banda, c);
  for (const {mesh, desplazY} of l.construibles) {
    if (completo && mesh.userData.completo) continue;
    const base = mesh.userData.base as Float32Array;
    const escalaBase = mesh.userData.escala as number;
    const n = base.length / 3;
    for (let i = 0; i < n; i++) {
      const x = base[i * 3];
      const y = base[i * 3 + 1];
      const z = base[i * 3 + 2];
      let k = 1;
      if (!completo) {
        const jitter = (((i * 2654435761) >>> 0) % 1000) / 1000;
        k = clamp((nivel - (y + desplazY) - jitter * banda * 0.6) / banda, 0, 1);
        k = 1 - Math.pow(1 - k, 3);
      }
      tmp.position.set(x, y + (1 - k) * 0.22, z);
      tmp.scale.setScalar(escalaBase * k);
      tmp.updateMatrix();
      mesh.setMatrixAt(i, tmp.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.userData.completo = completo;
  }
  // Ojos, cejas, boca y brazo aparecen cuando la cabeza ya está armada.
  const rostro = clamp((c - 0.82) / 0.12, 0, 1);
  for (const o of l.ojos) o.ojo.scale.setScalar(Math.max(0.0001, rostro));
  for (const ce of l.cejas) ce.scale.setScalar(Math.max(0.0001, rostro));
  l.bocas.grupo.scale.setScalar(Math.max(0.0001, rostro));
  const brazo = clamp((c - 0.3) / 0.2, 0, 1);
  l.brazo.scale.setScalar(Math.max(0.0001, brazo));
}
