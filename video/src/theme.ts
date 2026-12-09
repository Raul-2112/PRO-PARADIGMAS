// Tokens del sistema de diseño de MediLog ("Superr"), copiados de
// frontend/css/estilos.css para que el video y la app se vean como lo mismo.

export const C = {
  papel: '#fbfbfc',
  rocio: '#eceef2',
  carbon: '#171717',
  tinta: '#1f2228',
  negro: '#0b0b0c',
  naranja: '#ff6f1e',
  siena: '#ce500a',
  cielo: '#3b82f6',
  brote: '#22c55e',
  niebla: '#b8bcc4',
  apagado: '#525760',
  emergencia: '#b42318',
  emergenciaVivo: '#e5483a',
  crema: '#f3efe9',
  linea: 'rgba(23, 23, 23, 0.18)',
  lineaClara: 'rgba(251, 251, 252, 0.16)',
} as const;

export const F = {
  serif: "'Fraunces', Georgia, serif",
  sans: "'Geist', 'Inter', system-ui, sans-serif",
  mono: "'Geist Mono', ui-monospace, monospace",
} as const;

// Colores del halo de la Dra. Lia por estado (frontend/js/avatar3d_voxel.js).
export const ANILLO = {
  saludo: C.naranja,
  escuchando: C.brote,
  pensando: C.cielo,
  hablando: C.carbon,
  preocupada: C.siena,
  emergencia: C.emergencia,
  despedida: C.naranja,
} as const;
