import React from 'react';
import {C} from '../theme';

/** La cruz de frontend/favicon.svg (sin el marco), en vector. */
export const Cruz: React.FC<{tam: number; style?: React.CSSProperties}> = ({tam, style}) => (
  <svg width={tam} height={tam} viewBox="13 13 38 38" style={style}>
    <rect x="25" y="15" width="14" height="34" rx="4" fill={C.naranja} stroke={C.carbon} strokeWidth="2.5" />
    <rect x="15" y="25" width="34" height="14" rx="4" fill={C.naranja} stroke={C.carbon} strokeWidth="2.5" />
  </svg>
);
