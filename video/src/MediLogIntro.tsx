import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import {Escena} from './components/Escena';
import {Grano} from './components/Atmosfera';
import {ESCENAS} from './timeline';
import {C} from './theme';
import {S01Latido} from './scenes/S01Latido';
import {S02Hechos} from './scenes/S02Hechos';
import {S03Titulo} from './scenes/S03Titulo';
import {S04Lia} from './scenes/S04Lia';
import {S05Conocimiento} from './scenes/S05Conocimiento';
import {S06Razonamiento} from './scenes/S06Razonamiento';
import {S07Alarma} from './scenes/S07Alarma';
import {S08Porque} from './scenes/S08Porque';
import {S09Cierre} from './scenes/S09Cierre';
import {S10Remate} from './scenes/S10Remate';

const OSCURA = 0.38;

const PIEZAS: Record<string, {fondo: string; componente: React.FC; deriva?: number; vineta?: number}> = {
  latido: {fondo: C.carbon, componente: S01Latido, vineta: OSCURA},
  hechos: {fondo: C.papel, componente: S02Hechos},
  titulo: {fondo: C.papel, componente: S03Titulo},
  lia: {fondo: C.papel, componente: S04Lia},
  conocimiento: {fondo: C.carbon, componente: S05Conocimiento, deriva: 0.02, vineta: OSCURA},
  razonamiento: {fondo: C.papel, componente: S06Razonamiento, deriva: 0.02},
  alarma: {fondo: C.carbon, componente: S07Alarma, vineta: OSCURA},
  porque: {fondo: C.papel, componente: S08Porque},
  cierre: {fondo: C.papel, componente: S09Cierre},
  remate: {fondo: C.negro, componente: S10Remate, deriva: 0, vineta: 0},
};

export const MediLogIntro: React.FC<{conAudio: boolean}> = ({conAudio}) => (
  <AbsoluteFill style={{backgroundColor: C.negro}}>
    {ESCENAS.map((e) => {
      const p = PIEZAS[e.id];
      const Componente = p.componente;
      return (
        <Escena key={e.id} datos={e} fondo={p.fondo} deriva={p.deriva} vineta={p.vineta}>
          <Componente />
        </Escena>
      );
    })}
    <Grano intensidad={0.06} />
    {conAudio ? <Audio src={staticFile('audio/banda.wav')} /> : null}
  </AbsoluteFill>
);
