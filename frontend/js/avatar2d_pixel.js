// ============================================================================
// Avatar 2D Pixel Art Detallado de la Dra. Lia (64x72) - Design System "Superr"
// Render: HTML5 Canvas 64x72 escalado entero con image-rendering: pixelated.
//
// Contrato publico:
//   const a = Avatar2DPixel.montar(contenedor);
//   a.setEstado('saludo' | 'escuchando' | 'pensando' | 'hablando' |
//               'preocupada' | 'emergencia' | 'despedida');
//   a.boca(true | false);
//   a.destruir();
// ============================================================================
window.Avatar2DPixel = (() => {
  const W = 64;
  const H = 72;

  const PAL = {
    tinta:      '#171717',
    pelo:       '#2b1a07',
    peloMedio:  '#432912',
    peloBrillo: '#6a4322',
    piel:       '#f3caa8',
    pielLuz:    '#fae0c8',
    pielSombra: '#dc9f7a',
    rubor:      '#eba389',
    labio:      '#c86153',
    labioOsc:   '#9e433a',
    bocaInt:    '#4a1a1d',
    blanco:     '#fbfbfc',
    bataSombra: '#dfe3ea',
    bataBorde:  '#c9cfd8',
    lente:      'rgba(255, 255, 255, 0.55)',
    halo:       '#eaedf1',
    haloLuz:    '#f3f5f8',
    pensarBg:   '#e3e7ee',
    preocBg:    '#f3eadf',
    alertaBg:   '#f5d9d9',
    scrub:      '#ce500a',
    scrubOsc:   '#9e3b05',
    naranja:    '#ff6f1e',
    metal:      '#bfc5ce',
    metalLuz:   '#edf0f4',
    oro:        '#e0b35a',
    iris:       '#5a351d',
    sprout:     '#22c55e',
    sky:        '#3b82f6',
    alerta:     '#b42318',
  };

  const ESTADOS = {
    saludo:     { ceja: 'alegre',    boca: 'sonrisa',  halo: PAL.halo,     anillo: PAL.naranja, saluda: true,  asiente: false, escucha: false, piensa: false, alerta: false },
    escuchando: { ceja: 'arriba',    boca: 'neutra',   halo: PAL.halo,     anillo: PAL.sprout,  saluda: false, asiente: false, escucha: true,  piensa: false, alerta: false },
    pensando:   { ceja: 'arriba',    boca: 'neutra',   halo: PAL.pensarBg, anillo: PAL.sky,     saluda: false, asiente: false, escucha: false, piensa: true,  alerta: false },
    hablando:   { ceja: 'normal',    boca: 'sonrisa',  halo: PAL.halo,     anillo: PAL.tinta,   saluda: false, asiente: false, escucha: false, piensa: false, alerta: false },
    preocupada: { ceja: 'fruncidas', boca: 'preocupa', halo: PAL.preocBg,  anillo: PAL.scrub,   saluda: false, asiente: false, escucha: false, piensa: false, alerta: false },
    emergencia: { ceja: 'serias',    boca: 'seria',    halo: PAL.alertaBg, anillo: PAL.alerta,  saluda: false, asiente: false, escucha: false, piensa: false, alerta: true  },
    despedida:  { ceja: 'alegre',    boca: 'sonrisa',  halo: PAL.halo,     anillo: PAL.naranja, saluda: true,  asiente: true,  escucha: false, piensa: false, alerta: false },
  };

  function px(g, x, y, col, w = 1, h = 1) {
    g.fillStyle = col;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  }

  function circuloPixel(g, cx, cy, r, fill, stroke, t, pulsar) {
    for (let y = cy - r; y <= cy + r; y++) {
      for (let x = cx - r; x <= cx + r; x++) {
        const d2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
        if (d2 <= r * r) {
          const esBorde = stroke && d2 >= (r - 1.35) * (r - 1.35);
          if (esBorde) {
            const cBorde = (pulsar && Math.sin(t * 6) > 0.3) ? '#e03e32' : stroke;
            px(g, x, y, cBorde);
          } else {
            const esLuz = y < cy - 10 && d2 < (r - 3) * (r - 3) && fill === PAL.halo;
            px(g, x, y, esLuz ? PAL.haloLuz : fill);
          }
        }
      }
    }
  }

  function dibujarEscena(g, st, t, bocaAbierta, parpadeando) {
    g.clearRect(0, 0, W, H);
    const cfg = ESTADOS[st] || ESTADOS.hablando;

    // 1. Medallon grisaceo con borde de estado Superr
    circuloPixel(g, 32, 34, 28, cfg.halo, cfg.anillo, t, cfg.alerta);

    const dyResp = Math.round(Math.sin(t * 2.2) * 0.6);
    const dyCabeza = dyResp + (cfg.asiente ? Math.round(Math.sin(t * 7) * 1.1) : 0);
    const dxCabeza = st === 'escuchando' ? -1 : (st === 'pensando' ? 1 : 0);

    // 2. Cuerpo: bata medica detallada, uniforme Burnt Sienna y estetoscopio
    const by = 43 + dyResp;

    // Contorno exterior y hombros redondeados
    px(g, 11, by + 4, PAL.tinta, 42, 20);
    px(g, 13, by + 2, PAL.tinta, 38, 3);
    px(g, 16, by,     PAL.tinta, 32, 2);

    // Relleno de bata y sombreado de pliegues
    px(g, 12, by + 4, PAL.blanco, 40, 20);
    px(g, 14, by + 2, PAL.blanco, 36, 4);
    px(g, 17, by + 1, PAL.blanco, 30, 2);
    px(g, 12, by + 12, PAL.bataSombra, 3, 12);
    px(g, 49, by + 12, PAL.bataSombra, 3, 12);
    px(g, 16, by + 15, PAL.bataBorde,  1, 9);
    px(g, 47, by + 15, PAL.bataBorde,  1, 9);

    // Uniforme Burnt Sienna en V + sombra del escote
    px(g, 26, by + 1, PAL.scrub, 12, 23);
    px(g, 28, by + 5, PAL.scrubOsc, 8, 1);
    px(g, 30, by + 10, PAL.scrubOsc, 4, 14);
    px(g, 27, by,     PAL.piel,  10, 3);
    px(g, 28, by + 3, PAL.piel,   8, 2);
    px(g, 29, by + 5, PAL.piel,   6, 1);

    // Solapas de la bata con doble tono
    px(g, 23, by + 2, PAL.bataSombra, 3, 15);
    px(g, 24, by + 4, PAL.bataBorde,  1, 13);
    px(g, 38, by + 2, PAL.bataSombra, 3, 15);
    px(g, 39, by + 4, PAL.bataBorde,  1, 13);
    px(g, 25, by + 17, PAL.bataSombra, 2, 7);
    px(g, 37, by + 17, PAL.bataSombra, 2, 7);

    // Boton de bata
    px(g, 34, by + 19, PAL.metal, 2, 2);
    px(g, 34, by + 19, PAL.metalLuz, 1, 1);

    // Cuello con sombra del menton
    px(g, 27, by - 6, PAL.tinta, 10, 7);
    px(g, 28, by - 6, PAL.piel,   8, 7);
    px(g, 28, by - 5, PAL.pielSombra, 8, 2);

    // Gafete izquierdo "Name Label Sticker"
    px(g, 15, by + 8,  PAL.tinta,   9, 6);
    px(g, 16, by + 9,  PAL.naranja, 7, 2);
    px(g, 16, by + 11, PAL.blanco,  7, 2);
    px(g, 17, by + 12, PAL.tinta,   4, 1);

    // Bolsillo derecho con boligrafo Marker Orange y clip metalico
    px(g, 41, by + 10, PAL.bataBorde,  8, 1);
    px(g, 41, by + 11, PAL.bataSombra, 8, 6);
    px(g, 44, by + 7,  PAL.naranja,    2, 5);
    px(g, 44, by + 6,  PAL.tinta,      2, 1);
    px(g, 45, by + 8,  PAL.metalLuz,   1, 3);

    // Estetoscopio detallado
    px(g, 24, by + 1,  PAL.tinta, 2, 11);
    px(g, 26, by + 11, PAL.tinta, 2, 2);
    px(g, 38, by + 1,  PAL.tinta, 2, 10);
    px(g, 24, by + 3,  PAL.metal, 1, 5); // brillo en tubo
    // Diafragma / campana metalica + aro naranja
    px(g, 26, by + 12, PAL.tinta,    5, 5);
    px(g, 27, by + 13, PAL.metal,    3, 3);
    px(g, 28, by + 14, PAL.naranja,  1, 1);
    px(g, 27, by + 13, PAL.metalLuz, 1, 1);
    // Oliva derecha
    px(g, 38, by + 11, PAL.metal,    2, 2);
    px(g, 38, by + 11, PAL.metalLuz, 1, 1);

    // 3. Cabeza pixel art detallada (cx=32+dxCabeza, cy=24+dyCabeza)
    const cx = 32 + dxCabeza;
    const cy = 24 + dyCabeza;

    // Mono alto + scrunchie Marker Orange
    px(g, cx - 6, cy - 22, PAL.tinta,      12, 8);
    px(g, cx - 5, cy - 21, PAL.pelo,       10, 6);
    px(g, cx - 4, cy - 20, PAL.peloMedio,   5, 3);
    px(g, cx - 3, cy - 20, PAL.peloBrillo,  3, 1);
    px(g, cx - 5, cy - 15, PAL.tinta,      10, 3);
    px(g, cx - 4, cy - 15, PAL.naranja,     8, 2);

    // Melena trasera y contorno del cabello
    px(g, cx - 15, cy - 12, PAL.tinta, 30, 27);
    px(g, cx - 14, cy - 14, PAL.tinta, 28, 3);
    px(g, cx - 12, cy - 15, PAL.tinta, 24, 2);
    px(g, cx - 14, cy - 12, PAL.pelo,  28, 26);
    px(g, cx - 13, cy - 13, PAL.pelo,  26, 2);
    px(g, cx - 10, cy - 12, PAL.peloMedio, 16, 2);
    px(g, cx - 8,  cy - 11, PAL.peloBrillo, 7, 1);

    // Orejas + detalle interno + aretes dorados
    px(g, cx - 14, cy - 1, PAL.tinta, 3, 7);
    px(g, cx + 11, cy - 1, PAL.tinta, 3, 7);
    px(g, cx - 13, cy,     PAL.piel,  2, 5);
    px(g, cx + 11, cy,     PAL.piel,  2, 5);
    px(g, cx - 12, cy + 1, PAL.pielSombra, 1, 2);
    px(g, cx + 11, cy + 1, PAL.pielSombra, 1, 2);
    px(g, cx - 13, cy + 5, PAL.oro, 2, 2);
    px(g, cx + 11, cy + 5, PAL.oro, 2, 2);

    // Rostro con sombreado de contorno suave
    px(g, cx - 11, cy - 7,  PAL.piel, 22, 20);
    px(g, cx - 10, cy + 13, PAL.piel, 20, 2);
    px(g, cx - 8,  cy + 15, PAL.piel, 16, 2);
    px(g, cx - 5,  cy + 17, PAL.piel, 10, 1);
    px(g, cx - 7,  cy + 15, PAL.pielSombra, 14, 1);
    px(g, cx - 5,  cy + 16, PAL.pielSombra, 10, 1);
    // Luces sutiles en frente y pomulos
    px(g, cx - 4, cy - 5, PAL.pielLuz, 6, 2);
    px(g, cx - 9, cy + 5, PAL.pielLuz, 2, 1);
    px(g, cx + 7, cy + 5, PAL.pielLuz, 2, 1);

    // Flequillo asimetrico en capas y mechones laterales
    px(g, cx - 12, cy - 12, PAL.pelo, 24, 5);
    px(g, cx - 11, cy - 7,  PAL.pelo, 7, 3);
    px(g, cx + 1,  cy - 7,  PAL.pelo, 11, 3);
    px(g, cx + 6,  cy - 4,  PAL.pelo, 6, 3);
    px(g, cx - 12, cy - 6,  PAL.pelo, 2, 17); // mechon izq
    px(g, cx + 10, cy - 4,  PAL.pelo, 2, 15); // mechon der
    px(g, cx + 2,  cy - 9,  PAL.peloMedio, 6, 1);

    // Rubor calido sutil
    px(g, cx - 9, cy + 7, PAL.rubor, 3, 2);
    px(g, cx + 6, cy + 7, PAL.rubor, 3, 2);

    // Nariz con luz y sombra
    px(g, cx,     cy + 3, PAL.pielLuz,    1, 2);
    px(g, cx - 1, cy + 5, PAL.pielSombra, 2, 1);

    // Ojos detallados (esclera 5x4, iris 3x4, pupila, catchlight y parpado)
    const dyOjo = st === 'pensando' ? -1 : 0;
    if (parpadeando) {
      px(g, cx - 9, cy + 2, PAL.tinta, 6, 1);
      px(g, cx + 3, cy + 2, PAL.tinta, 6, 1);
      px(g, cx - 10, cy + 1, PAL.tinta, 1, 1);
      px(g, cx + 9,  cy + 1, PAL.tinta, 1, 1);
    } else {
      px(g, cx - 9, cy, PAL.blanco, 5, 4);
      px(g, cx + 4, cy, PAL.blanco, 5, 4);
      // Iris
      px(g, cx - 7, cy + dyOjo, PAL.iris, 3, 4);
      px(g, cx + 5, cy + dyOjo, PAL.iris, 3, 4);
      // Pupila
      px(g, cx - 7, cy + 1 + dyOjo, PAL.tinta, 2, 2);
      px(g, cx + 5, cy + 1 + dyOjo, PAL.tinta, 2, 2);
      // Catchlights
      px(g, cx - 6, cy + dyOjo, PAL.blanco, 1, 1);
      px(g, cx + 6, cy + dyOjo, PAL.blanco, 1, 1);
      // Pestana superior
      px(g, cx - 9, cy - 1, PAL.tinta, 5, 1);
      px(g, cx + 4, cy - 1, PAL.tinta, 5, 1);
    }

    // Gafas en Cocoa Ink + bisagras metalicas + brillo en lente
    // Lente izquierdo
    px(g, cx - 10, cy - 2, PAL.pelo, 8, 1);
    px(g, cx - 10, cy + 4, PAL.pelo, 8, 1);
    px(g, cx - 10, cy - 1, PAL.pelo, 1, 5);
    px(g, cx - 3,  cy - 1, PAL.pelo, 1, 5);
    // Lente derecho
    px(g, cx + 2,  cy - 2, PAL.pelo, 8, 1);
    px(g, cx + 2,  cy + 4, PAL.pelo, 8, 1);
    px(g, cx + 2,  cy - 1, PAL.pelo, 1, 5);
    px(g, cx + 9,  cy - 1, PAL.pelo, 1, 5);
    // Puente y patillas con bisagra
    px(g, cx - 2,  cy,     PAL.pelo, 4, 1);
    px(g, cx - 11, cy,     PAL.metal, 1, 1);
    px(g, cx + 10, cy,     PAL.metal, 1, 1);
    // Reflejo diagonal sutil sobre lente
    if (!parpadeando) {
      px(g, cx - 9, cy - 1, PAL.lente, 1, 1);
      px(g, cx - 8, cy,     PAL.lente, 1, 1);
      px(g, cx + 3, cy - 1, PAL.lente, 1, 1);
      px(g, cx + 4, cy,     PAL.lente, 1, 1);
    }

    // Cejas expresivas
    if (cfg.ceja === 'alegre' || cfg.ceja === 'arriba') {
      const yC = cfg.ceja === 'arriba' ? cy - 5 : cy - 4;
      px(g, cx - 9, yC,     PAL.pelo, 2, 1);
      px(g, cx - 7, yC - 1, PAL.pelo, 4, 1);
      px(g, cx + 3, yC - 1, PAL.pelo, 4, 1);
      px(g, cx + 7, yC,     PAL.pelo, 2, 1);
    } else if (cfg.ceja === 'fruncidas' || cfg.ceja === 'serias') {
      px(g, cx - 9, cy - 4, PAL.pelo, 3, 1);
      px(g, cx - 6, cy - 3, PAL.pelo, 3, 1);
      px(g, cx + 3, cy - 3, PAL.pelo, 3, 1);
      px(g, cx + 6, cy - 4, PAL.pelo, 3, 1);
    } else {
      px(g, cx - 9, cy - 3, PAL.pelo, 6, 1);
      px(g, cx + 3, cy - 3, PAL.pelo, 6, 1);
    }

    // Boca detallada (lip-sync o expresion)
    if (bocaAbierta) {
      px(g, cx - 3, cy + 9,  PAL.labio,    6, 1);
      px(g, cx - 3, cy + 10, PAL.bocaInt,  6, 3);
      px(g, cx - 2, cy + 10, PAL.blanco,   4, 1);
      px(g, cx - 3, cy + 13, PAL.labioOsc, 6, 1);
    } else if (cfg.boca === 'sonrisa') {
      px(g, cx - 4, cy + 9,  PAL.labio,    1, 1);
      px(g, cx - 3, cy + 10, PAL.blanco,   6, 1);
      px(g, cx - 3, cy + 11, PAL.labio,    6, 1);
      px(g, cx + 3, cy + 9,  PAL.labio,    1, 1);
    } else if (cfg.boca === 'preocupa') {
      px(g, cx - 4, cy + 11, PAL.labioOsc, 2, 1);
      px(g, cx - 2, cy + 10, PAL.labio,    4, 1);
      px(g, cx + 2, cy + 11, PAL.labioOsc, 2, 1);
    } else {
      px(g, cx - 3, cy + 10, PAL.labio,    6, 1);
      px(g, cx - 2, cy + 11, PAL.labioOsc, 4, 1);
    }

    // 4. Mano saludando (en saludo / despedida)
    if (cfg.saluda) {
      const wave = Math.round(Math.sin(t * 8) * 1.8);
      const mx = 50 + wave;
      const my = 36 + dyResp;
      px(g, mx - 1, my,     PAL.tinta,      8, 9);
      px(g, mx,     my + 1, PAL.piel,       6, 7);
      px(g, mx - 1, my + 3, PAL.piel,       2, 3); // pulgar
      px(g, mx + 1, my,     PAL.pielLuz,    1, 2); // dedos
      px(g, mx + 3, my,     PAL.pielLuz,    1, 2);
      px(g, mx,     my + 8, PAL.bataSombra, 6, 2); // puno
      px(g, mx,     my + 10, PAL.blanco,    6, 9); // manga
    }

    // 5. Indicadores pixel art diegeticos
    if (cfg.escucha) {
      const fase = Math.floor(t * 4) % 3;
      if (fase >= 0) px(g, 54, 22, PAL.sprout, 2, 6);
      if (fase >= 1) px(g, 57, 19, PAL.sprout, 2, 12);
      if (fase >= 2) px(g, 60, 16, PAL.sprout, 2, 18);
    }
    if (cfg.piensa) {
      const dyP = Math.round(Math.sin(t * 3.5));
      px(g, 50, 15 + dyP, PAL.tinta,   4, 4); px(g, 51, 16 + dyP, PAL.blanco,  2, 2);
      px(g, 54, 8 - dyP,  PAL.tinta,   7, 7); px(g, 55, 9 - dyP,  PAL.naranja, 5, 5);
      px(g, 56, 10 - dyP, PAL.blanco,  2, 2);
    }
  }

  function montar(contenedor) {
    contenedor.innerHTML = '';
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    canvas.className = 'av2d-pixel';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Dra. Lia, avatar pixel art');
    canvas.style.imageRendering = 'pixelated';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.objectFit = 'contain';
    contenedor.appendChild(canvas);

    const g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;

    let estado = 'saludo';
    let boca = false;
    let vivo = true;
    let pausado = document.hidden;
    let rafId = 0;
    const t0 = performance.now();
    let ultimo = t0;
    let proxParpadeo = 2.0;
    let parpadeo = 0;

    const onVisibility = () => {
      pausado = document.hidden;
      if (!pausado && vivo) {
        ultimo = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    function loop(ahora) {
      if (!vivo || pausado) return;
      rafId = requestAnimationFrame(loop);
      const dt = Math.min(Math.max((ahora - ultimo) / 1000, 0), 0.05);
      ultimo = ahora;
      const t = (ahora - t0) / 1000;
      proxParpadeo -= dt;
      if (proxParpadeo <= 0) {
        parpadeo = 0.14;
        proxParpadeo = 2.4 + Math.random() * 2.8;
      }
      parpadeo = Math.max(0, parpadeo - dt);
      dibujarEscena(g, estado, t, boca, parpadeo > 0);
    }
    rafId = requestAnimationFrame(loop);

    return {
      tipo: '2d',
      setEstado(e) { estado = ESTADOS[e] ? e : 'hablando'; },
      boca(abierta) { boca = !!abierta; },
      destruir() {
        vivo = false;
        cancelAnimationFrame(rafId);
        document.removeEventListener('visibilitychange', onVisibility);
        contenedor.innerHTML = '';
      },
    };
  }

  return { montar };
})();
