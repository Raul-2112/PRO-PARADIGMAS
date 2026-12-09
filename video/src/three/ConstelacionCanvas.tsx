import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import kb from '../data/kb.json';
import {azar} from '../motion';

/*  La base de conocimiento real como constelación: cada enfermedad y cada
    síntoma de backend/kb es un nodo y cada regla sintoma_de/4 una arista
    (datos exportados por scripts/exportar.pl). Las enfermedades se agrupan
    por sistema del cuerpo; cada síntoma se ubica cerca de las enfermedades
    a las que apunta.
*/

type Datos = {
  posE: THREE.Vector3[];
  posS: THREE.Vector3[];
  aristas: Array<[number, number, number]>;
  sistemaDe: number[];
};

const calcular = (): Datos => {
  const r = azar(115);
  const sistemas = kb.nombres_sistemas as string[];
  const n = sistemas.length;
  const centros = sistemas.map((_, i) => {
    // Esfera de Fibonacci: centros repartidos de forma pareja.
    const y = 1 - (i / (n - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const th = Math.PI * (3 - Math.sqrt(5)) * i;
    return new THREE.Vector3(Math.cos(th) * rad, y, Math.sin(th) * rad).multiplyScalar(2.1);
  });
  const sistemaDe = (kb.enfermedades_lista as Array<{sistema: string}>).map((e) => sistemas.indexOf(e.sistema));
  const posE = sistemaDe.map((s) => {
    const off = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(1.05);
    return centros[Math.max(0, s)].clone().add(off);
  });
  const aristas = kb.aristas as Array<[number, number, number]>;
  const vecinos: number[][] = (kb.sintomas_lista as string[]).map(() => []);
  for (const [e, s] of aristas) vecinos[s].push(e);
  const posS = vecinos.map((vs) => {
    if (vs.length === 0) {
      const d = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
      return d.multiplyScalar(3.1);
    }
    const m = new THREE.Vector3();
    for (const e of vs) m.add(posE[e]);
    m.divideScalar(vs.length);
    const jitter = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.55);
    return m.multiplyScalar(1.28).add(jitter);
  });
  return {posE, posS, aristas, sistemaDe};
};

const Camara: React.FC<{z: number; y: number}> = ({z, y}) => {
  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    camera.position.set(0, y, z);
    camera.lookAt(0, 0, 0);
  }, [camera, z, y]);
  return null;
};

const tmp = new THREE.Object3D();

export const ConstelacionCanvas: React.FC<{
  t: number;
  ancho: number;
  alto: number;
  nodos: number; // 0..1 nodos visibles
  aristas: number; // 0..1 aristas dibujadas
  giro: number; // radianes
  camaraZ: number;
  brillo?: number; // 0..1 intensidad de las aristas
  style?: React.CSSProperties;
}> = ({t, ancho, alto, nodos, aristas, giro, camaraZ, brillo = 1, style}) => {
  const datos = useMemo(calcular, []);

  const escena = useMemo(() => {
    const grupo = new THREE.Group();
    const geoE = new THREE.IcosahedronGeometry(0.05, 2);
    const geoS = new THREE.IcosahedronGeometry(0.026, 1);
    const enf = new THREE.InstancedMesh(geoE, new THREE.MeshBasicMaterial({color: 0xff6f1e}), datos.posE.length);
    const sin = new THREE.InstancedMesh(geoS, new THREE.MeshBasicMaterial({color: 0xd9dce2}), datos.posS.length);
    enf.frustumCulled = false;
    sin.frustumCulled = false;

    const pos = new Float32Array(datos.aristas.length * 6);
    const col = new Float32Array(datos.aristas.length * 6);
    const naranja = new THREE.Color(0xff6f1e);
    const gris = new THREE.Color(0x8a8f98);
    // Orden de dibujo: por enfermedad, así las líneas "brotan" de cada nodo.
    const orden = datos.aristas.map((a, i) => ({a, i})).sort((x, y) => x.a[0] - y.a[0]);
    orden.forEach(({a: [e, s, w]}, k) => {
      const pe = datos.posE[e];
      const ps = datos.posS[s];
      pos.set([pe.x, pe.y, pe.z, ps.x, ps.y, ps.z], k * 6);
      const c = gris.clone().lerp(naranja, Math.min(1, w * 1.1));
      const cs = gris.clone().multiplyScalar(0.6);
      col.set([c.r, c.g, c.b, cs.r, cs.g, cs.b], k * 6);
    });
    const geoL = new THREE.BufferGeometry();
    geoL.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geoL.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const matL = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const lineas = new THREE.LineSegments(geoL, matL);
    lineas.frustumCulled = false;
    grupo.add(lineas, sin, enf);
    return {grupo, enf, sin, lineas, matL};
  }, [datos]);

  // Nodos: aparecen escalonados con un pequeño "pop" exponencial.
  const ponerNodos = (mesh: THREE.InstancedMesh, ps: THREE.Vector3[], umbral: number, desfase: number) => {
    ps.forEach((p, i) => {
      const orden = ((i * 2654435761) >>> 0) % 1000 / 1000;
      const k = Math.max(0, Math.min(1, (umbral * 1.25 - orden * 1.0 - desfase) * 6));
      const e = 1 - Math.pow(1 - k, 3);
      const latido = 1 + Math.sin(t * 0.12 + i) * 0.08;
      tmp.position.copy(p);
      tmp.scale.setScalar(Math.max(0.0001, e * latido));
      tmp.updateMatrix();
      mesh.setMatrixAt(i, tmp.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
  ponerNodos(escena.enf, datos.posE, nodos, 0);
  ponerNodos(escena.sin, datos.posS, nodos, 0.15);
  escena.lineas.geometry.setDrawRange(0, Math.floor(datos.aristas.length * Math.max(0, Math.min(1, aristas))) * 2);
  escena.matL.opacity = 0.32 * brillo;
  escena.grupo.rotation.set(0.32, giro, 0.08);

  return (
    <ThreeCanvas width={ancho} height={alto} style={style} gl={{antialias: true, alpha: true}} camera={{fov: 40, position: [0, 0.4, camaraZ]}}>
      <Camara z={camaraZ} y={0.4} />
      <primitive object={escena.grupo} />
    </ThreeCanvas>
  );
};
