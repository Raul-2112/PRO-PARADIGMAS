import React from 'react';
import {Composition} from 'remotion';
import {MediLogIntro} from './MediLogIntro';
import {cargarFuentes} from './fonts';
import {ALTO, ANCHO, DURACION, FPS} from './timeline';

cargarFuentes();

export const RemotionRoot: React.FC = () => (
  <Composition
    id="MediLogIntro"
    component={MediLogIntro}
    durationInFrames={DURACION}
    fps={FPS}
    width={ANCHO}
    height={ALTO}
    defaultProps={{conAudio: true}}
  />
);
