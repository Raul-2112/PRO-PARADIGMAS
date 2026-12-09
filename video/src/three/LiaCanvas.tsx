import React, {useLayoutEffect, useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {useVideoConfig} from 'remotion';
import {aplicarPose, construirLia, type NombreEstado} from './liaVoxel';

export type Guion = Array<{t: number; estado: NombreEstado; habla?: [number, number]}>;

const MEZCLA = 12; // frames para pasar de un estado al siguiente

/** Estado de Lia en el frame t según un guion de cambios. */
const estadoEn = (guion: Guion, t: number) => {
  let i = 0;
  for (let j = 0; j < guion.length; j++) if (t >= guion[j].t) i = j;
  const actual = guion[i];
  const previo = guion[Math.max(0, i - 1)];
  const k = i === 0 ? 1 : Math.min(1, Math.max(0, (t - actual.t) / MEZCLA));
  const kSuave = k * k * (3 - 2 * k);
  const habla = guion.some((g) => g.habla && t >= g.habla[0] && t < g.habla[1]);
  return {desde: previo.estado, hacia: actual.estado, mezcla: kSuave, tCambio: actual.t, habla};
};

const Camara: React.FC<{y: number; z: number; mira: number; x: number}> = ({x, y, z, mira}) => {
  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    camera.position.set(x, y, z);
    camera.lookAt(x * 0.4, mira, 0);
    camera.updateProjectionMatrix();
  }, [camera, x, y, z, mira]);
  return null;
};

// Lienzo cuadrado con la misma cámara de la app (frontend/js/avatar3d_voxel.js):
// el busto, el halo y el brazo que saluda quedan encuadrados igual.
export const LiaCanvas: React.FC<{
  t: number;
  lado: number;
  guion: Guion;
  construccion?: number;
  halo?: number;
  style?: React.CSSProperties;
}> = ({t, lado, guion, construccion = 1, halo = 1, style}) => {
  const camaraZ = 6.2;
  const camaraX = 0;
  const {fps} = useVideoConfig();
  const lia = useMemo(() => construirLia(), []);
  const e = estadoEn(guion, t);
  aplicarPose(lia, {t, fps, ...e, construccion, halo});

  return (
    <ThreeCanvas
      width={lado}
      height={lado}
      style={style}
      gl={{antialias: true, alpha: true}}
      camera={{fov: 26, near: 0.1, far: 50, position: [0, -0.35, camaraZ]}}
    >
      <Camara x={camaraX} y={-0.35} z={camaraZ} mira={-0.58} />
      <hemisphereLight args={[0xfafbfc, 0x9aa3af, 1.24]} />
      <directionalLight color={0xfff8f0} intensity={2.2} position={[2.8, 3.8, 4.4]} />
      <directionalLight color={0xeaf0f6} intensity={0.9} position={[-3.5, 0.8, 2.2]} />
      <directionalLight color={0xffffff} intensity={1.4} position={[0, 2.5, -4.0]} />
      <primitive object={lia.escena} />
    </ThreeCanvas>
  );
};
