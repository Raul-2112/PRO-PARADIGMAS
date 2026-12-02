// Avatar 2D en SVG de la Dra. Lia (respaldo garantizado del avatar 3D).
// Estados: saludo, escuchando, pensando, hablando, preocupada, emergencia, despedida.
// Interfaz común con avatar3d.js:  const a = Avatar2D.montar(el); a.setEstado(e); a.boca(abierta); a.destruir();
// Las animaciones (parpadeo, saludo con la mano, inclinar la cabeza, asentir)
// están en css/estilos.css bajo .av2d[data-estado=...].
const Avatar2D = (() => {
  // Formas de cejas y boca por expresión.
  const CEJAS = {
    normal:    ['M70 92 Q84 84 98 90', 'M122 90 Q136 84 150 92'],
    alegre:    ['M70 88 Q84 78 98 86', 'M122 86 Q136 78 150 88'],
    arriba:    ['M70 84 Q84 74 98 82', 'M122 82 Q136 74 150 84'],
    fruncidas: ['M70 86 Q84 90 98 96', 'M122 96 Q136 90 150 86'],
    serias:    ['M70 90 Q84 92 98 96', 'M122 96 Q136 92 150 90'],
  };
  const BOCAS = {
    sonrisa:  'M90 148 Q110 166 130 148 Q110 158 90 148 Z',
    neutra:   'M94 152 Q110 156 126 152 Q110 154 94 152 Z',
    preocupa: 'M94 156 Q110 148 126 156 Q110 152 94 156 Z',
    seria:    'M96 154 L124 154 Q110 155 96 154 Z',
    abierta:  'M94 148 Q110 172 126 148 Q110 154 94 148 Z',
  };
  const EXPRESION = {
    saludo:     ['alegre', 'sonrisa'],
    escuchando: ['arriba', 'neutra'],
    pensando:   ['arriba', 'neutra'],
    hablando:   ['normal', 'neutra'],
    preocupada: ['fruncidas', 'preocupa'],
    emergencia: ['serias', 'seria'],
    despedida:  ['alegre', 'sonrisa'],
  };

  const SVG = `
<svg class="av2d" viewBox="0 0 220 260" role="img" aria-label="Dra. Lia, avatar de la asistente">
  <defs>
    <radialGradient id="av-fondo" cx="50%" cy="40%" r="60%">
      <stop offset="0%" class="fondo-1"/><stop offset="100%" class="fondo-2"/>
    </radialGradient>
  </defs>
  <circle cx="110" cy="120" r="108" fill="url(#av-fondo)" stroke="#171717" stroke-width="2" class="halo"/>
  <!-- cuerpo: bata, solapas, gafete, bolsillo y estetoscopio -->
  <path d="M30 260 Q34 200 80 188 L140 188 Q186 200 190 260 Z" fill="#fbfbfc" stroke="#171717" stroke-width="2"/>
  <path d="M96 188 L110 220 L124 188 Z" fill="#ce500a"/>
  <path d="M96 188 L104 226 L110 220 Z" fill="#dfe3ea" stroke="#c9cfd8" stroke-width="1"/>
  <path d="M124 188 L116 226 L110 220 Z" fill="#dfe3ea" stroke="#c9cfd8" stroke-width="1"/>
  <path d="M99 188 L110 202 L121 188 Z" fill="#f1c7a6"/>
  <!-- gafete izquierdo -->
  <rect x="52" y="218" width="28" height="16" rx="2" fill="#fbfbfc" stroke="#171717" stroke-width="1.5"/>
  <rect x="52" y="218" width="28" height="5" rx="1" fill="#ff6f1e" stroke="#171717" stroke-width="1.2"/>
  <line x1="56" y1="229" x2="74" y2="229" stroke="#171717" stroke-width="2" stroke-linecap="round"/>
  <!-- bolsillo derecho + boligrafo -->
  <rect x="142" y="220" width="22" height="22" rx="2" fill="#dfe3ea" stroke="#c9cfd8" stroke-width="1.2"/>
  <rect x="150" y="207" width="4" height="15" rx="2" fill="#ff6f1e" stroke="#171717" stroke-width="1"/>
  <!-- estetoscopio -->
  <path d="M86 192 Q80 230 104 236" fill="none" stroke="#171717" stroke-width="4" stroke-linecap="round"/>
  <path d="M134 192 Q138 220 132 232" fill="none" stroke="#171717" stroke-width="4" stroke-linecap="round"/>
  <circle cx="132" cy="233" r="3.5" fill="#bfc5ce" stroke="#171717" stroke-width="1.5"/>
  <circle cx="106" cy="236" r="6.5" fill="#bfc5ce" stroke="#171717" stroke-width="2"/>
  <circle cx="106" cy="236" r="2.5" fill="#ff6f1e"/>
  <!-- mano que saluda -->
  <g class="mano">
    <path d="M178 250 L184 196" stroke="#171717" stroke-width="23" stroke-linecap="round"/>
    <path d="M178 250 L184 196" stroke="#fbfbfc" stroke-width="19" stroke-linecap="round"/>
    <circle cx="186" cy="182" r="13" fill="#e8b896" stroke="#171717" stroke-width="2"/>
  </g>
  <g class="cabeza">
    <!-- cabello de atrás + moño y liga -->
    <path d="M52 120 Q46 40 110 34 Q174 40 168 120 L168 150 Q150 110 110 108 Q70 110 52 150 Z" fill="#2b1a07"/>
    <circle cx="110" cy="30" r="18" fill="#2b1a07"/>
    <rect x="97" y="42" width="26" height="5" rx="2.5" fill="#ff6f1e" stroke="#171717" stroke-width="1"/>
    <!-- cara + orejas + aretes -->
    <ellipse cx="110" cy="122" rx="54" ry="62" fill="#f1c7a6"/>
    <ellipse cx="57" cy="126" rx="8" ry="12" fill="#e8b896"/>
    <ellipse cx="163" cy="126" rx="8" ry="12" fill="#e8b896"/>
    <circle cx="57" cy="136" r="3" fill="#e0b35a"/>
    <circle cx="163" cy="136" r="3" fill="#e0b35a"/>
    <!-- flequillo y brillo capilar -->
    <path d="M58 104 Q70 56 116 60 Q150 62 162 100 Q140 80 112 82 Q84 82 58 104 Z" fill="#2b1a07"/>
    <path d="M82 68 Q110 60 136 69" fill="none" stroke="#5c3921" stroke-width="2.5" stroke-linecap="round"/>
    <!-- cejas -->
    <path class="ceja ceja-i" d="${CEJAS.normal[0]}" fill="none" stroke="#2b1a07" stroke-width="4" stroke-linecap="round"/>
    <path class="ceja ceja-d" d="${CEJAS.normal[1]}" fill="none" stroke="#2b1a07" stroke-width="4" stroke-linecap="round"/>
    <!-- ojos -->
    <g class="ojos">
      <ellipse cx="84" cy="112" rx="9" ry="9" fill="#fbfbfc"/>
      <ellipse cx="136" cy="112" rx="9" ry="9" fill="#fbfbfc"/>
      <ellipse class="ojo" cx="84" cy="112" rx="6.5" ry="7.5" fill="#4a2b17"/>
      <ellipse class="ojo" cx="136" cy="112" rx="6.5" ry="7.5" fill="#4a2b17"/>
      <circle cx="84" cy="112" r="3.2" fill="#171717"/>
      <circle cx="136" cy="112" r="3.2" fill="#171717"/>
      <circle cx="86" cy="109" r="2.2" fill="#fff"/><circle cx="138" cy="109" r="2.2" fill="#fff"/>
    </g>
    <!-- gafas -->
    <g fill="none" stroke="#2b1a07" stroke-width="2.6">
      <rect x="68" y="100" width="32" height="24" rx="9"/><rect x="120" y="100" width="32" height="24" rx="9"/>
      <path d="M100 110 Q110 104 120 110"/>
    </g>
    <path d="M73 105 L78 102 M125 105 L130 102" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity=".65"/>
    <path d="M110 118 Q106 134 112 138" fill="none" stroke="#d9a586" stroke-width="2.5" stroke-linecap="round"/>
    <ellipse cx="76" cy="140" rx="8" ry="4.5" fill="#eba389" opacity=".38"/>
    <ellipse cx="144" cy="140" rx="8" ry="4.5" fill="#eba389" opacity=".38"/>
    <!-- boca -->
    <path class="boca" d="${BOCAS.neutra}" fill="#b5524c" stroke="#9c3f3a" stroke-width="2" stroke-linejoin="round"/>
  </g>
  <!-- iconos de estado -->
  <g class="icono-oreja"><path d="M188 104 q10 10 0 20 M196 98 q16 16 0 32" fill="none" stroke="#22c55e" stroke-width="3" stroke-linecap="round"/></g>
  <g class="icono-pensando"><circle cx="176" cy="58" r="5"/><circle cx="190" cy="40" r="7"/><circle cx="204" cy="18" r="9"/></g>
</svg>`;

  function montar(contenedor) {
    contenedor.innerHTML = SVG;
    const svg = contenedor.querySelector('svg');
    const cejaI = svg.querySelector('.ceja-i');
    const cejaD = svg.querySelector('.ceja-d');
    const boca = svg.querySelector('.boca');
    let estado = 'saludo';
    let bocaBase = BOCAS.sonrisa;

    function setEstado(e) {
      estado = EXPRESION[e] ? e : 'hablando';
      const [c, b] = EXPRESION[estado];
      cejaI.setAttribute('d', CEJAS[c][0]);
      cejaD.setAttribute('d', CEJAS[c][1]);
      bocaBase = BOCAS[b];
      boca.setAttribute('d', bocaBase);
      svg.dataset.estado = estado;
    }
    function bocaAbierta(abierta) {
      boca.setAttribute('d', abierta ? BOCAS.abierta : bocaBase);
    }
    setEstado('saludo');
    return {
      tipo: '2d',
      setEstado,
      boca: bocaAbierta,
      destruir() { contenedor.innerHTML = ''; },
    };
  }

  return { montar };
})();
window.Avatar2DSvg = Avatar2D;
