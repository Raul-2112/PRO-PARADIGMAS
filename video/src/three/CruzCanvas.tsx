import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {azar} from '../motion';

/*  La cruz de frontend/favicon.svg en voxels: cuerpo naranja con un canto
    oscuro, como el trazo del ícono. Cada voxel llega volando desde una
    posición aleatoria (con semilla) y se encaja con un retraso que crece
    desde el centro hacia las puntas.
*/

const NARANJA = 0xff6f1e;
const SIENA = 0xce500a;
const CARBON = 0x171717;
const V = 0.11;

type Voxel = {x: number; y: number; z: number; color: number; desde: THREE.Vector3; giro: THREE.Euler; retraso: number};

const dentro = (x: number, y: number) => {
  // Brazos de 7 x 19 voxels, esquinas redondeadas como el rx=4 del SVG.
  const enV = Math.abs(x) <= 3 && Math.abs(y) <= 9;
  const enH = Math.abs(y) <= 3 && Math.abs(x) <= 9;
  if (!enV && !enH) return false;
  const esquina = (a: number, b: number) => (Math.abs(a) === 3 && Math.abs(b) === 9) || (Math.abs(a) === 9 && Math.abs(b) === 3);
  return !esquina(x, y);
};

const construirVoxels = (): Voxel[] => {
  const r = azar(2026);
  const out: Voxel[] = [];
  for (let x = -9; x <= 9; x++)
    for (let y = -9; y <= 9; y++) {
      if (!dentro(x, y)) continue;
      const borde = !dentro(x + 1, y) || !dentro(x - 1, y) || !dentro(x, y + 1) || !dentro(x, y - 1);
      for (let z = -1; z <= 1; z++) {
        const color = borde ? CARBON : z === 1 ? NARANJA : SIENA;
        const dir = new THREE.Vector3(r() - 0.5, r() - 0.5, r() * 0.6 + 0.2).normalize();
        const dist = 6 + r() * 9;
        out.push({
          x: x * V,
          y: y * V,
          z: z * V,
          color,
          desde: dir.multiplyScalar(dist),
          giro: new THREE.Euler(r() * 6, r() * 6, r() * 6),
          retraso: Math.hypot(x, y) * 1.3 + r() * 10,
        });
      }
    }
  return out;
};

const Camara: React.FC = () => {
  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    camera.position.set(0, 0, 9);
    camera.lookAt(0, 0, 0);
  }, [camera]);
  return null;
};

const tmp = new THREE.Object3D();
const q = new THREE.Quaternion();
const qId = new THREE.Quaternion();

/**
 * progreso(t) del vuelo: t es el frame local; cada voxel tarda `vuelo` frames.
 * giroY: rotación del conjunto (radianes). escala: escala global.
 */
export const CruzCanvas: React.FC<{
  t: number;
  ancho: number;
  alto: number;
  inicio?: number;
  vuelo?: number;
  giroY?: number;
  giroX?: number;
  escala?: number;
  style?: React.CSSProperties;
}> = ({t, ancho, alto, inicio = 0, vuelo = 26, giroY = 0, giroX = 0, escala = 1, style}) => {
  const voxels = useMemo(construirVoxels, []);
  const {mesh, grupo} = useMemo(() => {
    const geom = new THREE.BoxGeometry(V * 1.002, V * 1.002, V * 1.002);
    const mat = new THREE.MeshStandardMaterial({color: 0xffffff, roughness: 0.55, metalness: 0.02});
    const m = new THREE.InstancedMesh(geom, mat, voxels.length);
    const c = new THREE.Color();
    voxels.forEach((vx, i) => m.setColorAt(i, c.setHex(vx.color)));
    m.frustumCulled = false;
    const g = new THREE.Group();
    g.add(m);
    return {mesh: m, grupo: g};
  }, [voxels]);

  voxels.forEach((vx, i) => {
    const local = (t - inicio - vx.retraso) / vuelo;
    const k = Math.max(0, Math.min(1, local));
    const e = 1 - Math.pow(1 - k, 4); // llegada exponencial
    tmp.position.set(
      vx.x + vx.desde.x * (1 - e),
      vx.y + vx.desde.y * (1 - e),
      vx.z + vx.desde.z * (1 - e),
    );
    q.setFromEuler(vx.giro);
    tmp.quaternion.copy(q).slerp(qId, e);
    tmp.scale.setScalar(k <= 0 ? 0.0001 : 0.35 + 0.65 * e);
    tmp.updateMatrix();
    mesh.setMatrixAt(i, tmp.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  grupo.rotation.set(giroX, giroY, 0);
  grupo.scale.setScalar(escala);

  return (
    <ThreeCanvas width={ancho} height={alto} style={style} gl={{antialias: true, alpha: true}} camera={{fov: 30, position: [0, 0, 9]}}>
      <Camara />
      <hemisphereLight args={[0xfafbfc, 0x9aa3af, 1.1]} />
      <directionalLight color={0xfff8f0} intensity={2.4} position={[3, 4, 5]} />
      <directionalLight color={0xeaf0f6} intensity={0.8} position={[-4, 1, 2]} />
      <directionalLight color={0xffffff} intensity={1.2} position={[0, 3, -5]} />
      <primitive object={grupo} />
    </ThreeCanvas>
  );
};
