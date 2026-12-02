// Mapa del cuerpo para elegir los síntomas iniciales (RF02).
// Usa el campo 'zona' de GET /api/sintomas. Cada región del dibujo agrupa
// una o más zonas; los botones de abajo cubren lo que no se ve en una silueta.
//   MapaCuerpo.montar(el, alElegir)  ->  { marcar(zonasConSeleccion) }
//   alElegir(zonas: string[], titulo: string)
const MapaCuerpo = (() => {
  const REGIONES = {
    cabeza:       { zonas: ['cabeza', 'ojos', 'oidos', 'nariz', 'garganta'], titulo: 'Cabeza, ojos, oídos, nariz y garganta' },
    cuello:       { zonas: ['cuello'], titulo: 'Cuello' },
    pecho:        { zonas: ['pecho'], titulo: 'Pecho y respiración' },
    abdomen:      { zonas: ['abdomen'], titulo: 'Abdomen y digestión' },
    pelvis:       { zonas: ['pelvis'], titulo: 'Orina y zona genital' },
    extremidades: { zonas: ['extremidades'], titulo: 'Brazos, piernas y articulaciones' },
  };
  const BOTONES = [
    ['general', ['general'], 'General (fiebre, cansancio…)'],
    ['piel', ['piel'], 'Piel'],
    ['espalda', ['espalda'], 'Espalda'],
    ['mente', ['mente'], 'Ánimo y sueño'],
    ['antecedentes', ['antecedentes'], 'Exposiciones (viajes, comida, picaduras)'],
    ['todos', null, 'Todos'],
  ];

  const SVG = `
<svg viewBox="0 0 160 300" class="silueta" role="group" aria-label="Mapa del cuerpo">
  <g class="region" data-region="extremidades" tabindex="0" role="button" aria-label="Brazos y piernas">
    <path d="M44 82 Q30 86 26 110 L18 168 Q16 178 24 178 L30 176 L40 118 L46 100 Z"/>
    <path d="M116 82 Q130 86 134 110 L142 168 Q144 178 136 178 L130 176 L120 118 L114 100 Z"/>
    <path d="M56 186 L52 286 Q52 294 62 294 L72 294 L78 196 Z"/>
    <path d="M104 186 L108 286 Q108 294 98 294 L88 294 L82 196 Z"/>
  </g>
  <g class="region" data-region="cabeza" tabindex="0" role="button" aria-label="Cabeza">
    <ellipse cx="80" cy="30" rx="22" ry="26"/>
  </g>
  <g class="region" data-region="cuello" tabindex="0" role="button" aria-label="Cuello">
    <rect x="70" y="54" width="20" height="16" rx="4"/>
  </g>
  <g class="region" data-region="pecho" tabindex="0" role="button" aria-label="Pecho">
    <path d="M46 78 Q80 66 114 78 L116 122 L44 122 Z"/>
  </g>
  <g class="region" data-region="abdomen" tabindex="0" role="button" aria-label="Abdomen">
    <path d="M44 124 L116 124 L114 162 L46 162 Z"/>
  </g>
  <g class="region" data-region="pelvis" tabindex="0" role="button" aria-label="Pelvis">
    <path d="M46 164 L114 164 L110 196 Q80 206 50 196 Z"/>
  </g>
</svg>`;

  function montar(el, alElegir) {
    el.innerHTML = SVG + '<div class="zonas-extra"></div>';
    const extra = el.querySelector('.zonas-extra');
    const todas = el.querySelectorAll('.region');

    function activar(nodo) {
      el.querySelectorAll('.activa').forEach((n) => n.classList.remove('activa'));
      if (nodo) nodo.classList.add('activa');
    }
    for (const g of todas) {
      const r = REGIONES[g.dataset.region];
      const elegir = () => { activar(g); alElegir(r.zonas, r.titulo); };
      g.addEventListener('click', elegir);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); elegir(); } });
    }
    for (const [id, zonas, titulo] of BOTONES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip zona';
      b.dataset.region = id;
      b.textContent = titulo;
      b.onclick = () => { activar(b); alElegir(zonas, titulo); };
      extra.appendChild(b);
    }
    activar(extra.querySelector('[data-region="general"]'));

    return {
      tipo: '2d',
      // Resalta las regiones que tienen síntomas seleccionados.
      marcar(zonasConSeleccion) {
        const z = new Set(zonasConSeleccion);
        for (const g of todas) {
          const r = REGIONES[g.dataset.region];
          g.classList.toggle('con-sintomas', r.zonas.some((x) => z.has(x)));
        }
        for (const b of extra.querySelectorAll('[data-region]')) {
          const def = BOTONES.find((x) => x[0] === b.dataset.region);
          b.classList.toggle('con-sintomas', !!def[1] && def[1].some((x) => z.has(x)));
        }
      },
      activarZona(zonas) {
        if (!zonas) { activar(extra.querySelector('[data-region="todos"]')); return; }
        const b = BOTONES.find((x) => x[1] && x[1].length === zonas.length && x[1].every((z, i) => z === zonas[i]));
        if (b) { activar(extra.querySelector(`[data-region="${b[0]}"]`)); return; }
        const reg = Object.entries(REGIONES).find(([, r]) => r.zonas.some((z) => zonas.includes(z)));
        activar(reg ? el.querySelector(`.region[data-region="${reg[0]}"]`) : null);
      },
      destruir() { el.innerHTML = ''; },
    };
  }

  return { montar };
})();
