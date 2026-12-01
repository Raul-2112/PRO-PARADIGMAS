// Voz de la Dra. Lia (RF09).
// - Hablar: speechSynthesis con una voz es-* (velocidad y tono configurables).
// - Escuchar: SpeechRecognition / webkitSpeechRecognition (Chrome y Edge), lang 'es-CO'.
// - Eventos 'boundary' de la voz -> sincronización de labios del avatar.
// - Sonidos cortos con Web Audio (sin archivos): saludo, micrófono, pensando, aviso, alarma.
// - Si no hay voz o micrófono, todo sigue funcionando con botones y texto.
const Voz = (() => {
  const synth = window.speechSynthesis || null;
  const Reconocimiento = window.SpeechRecognition || window.webkitSpeechRecognition || null;

  const cfg = {
    silencio: localStorage.getItem('medilog.silencio') === '1',
    velocidad: Number(localStorage.getItem('medilog.velocidad') || 1),
    tono: Number(localStorage.getItem('medilog.tono') || 1.1),
    vozNombre: localStorage.getItem('medilog.voz') || '',
  };
  let voces = [];
  let oyentes = { boca: () => {}, inicio: () => {}, fin: () => {} };
  let reconocedor = null;

  // ---------------------------------------------------------------- voces
  function cargarVoces() {
    if (!synth) return [];
    voces = synth.getVoices().filter((v) => v.lang && v.lang.toLowerCase().startsWith('es'));
    return voces;
  }
  if (synth) {
    cargarVoces();
    synth.onvoiceschanged = () => { cargarVoces(); Voz.onVoces && Voz.onVoces(voces); };
  }

  // Preferencia: la elegida > es-CO > es-US/es-MX (latinas) > cualquier es-*; femenina si se nota.
  function elegirVoz() {
    if (!voces.length) cargarVoces();
    if (cfg.vozNombre) {
      const v = voces.find((x) => x.name === cfg.vozNombre);
      if (v) return v;
    }
    const pref = ['es-CO', 'es-US', 'es-MX', 'es-419', 'es-ES'];
    const femenina = (v) => /sabina|paulina|helena|elvira|salome|dalia|laura|monica|google español de estados unidos|female|mujer/i.test(v.name);
    for (const p of pref) {
      const cands = voces.filter((v) => v.lang.replace('_', '-') === p);
      if (cands.length) return cands.find(femenina) || cands[0];
    }
    return voces[0] || null;
  }

  // ---------------------------------------------------------------- hablar
  // Devuelve una promesa que se resuelve al terminar (o de inmediato si está en silencio).
  function hablar(texto) {
    return new Promise((resolver) => {
      if (!synth || cfg.silencio || !texto) {
        simularBoca(texto, resolver);
        return;
      }
      synth.cancel();
      const u = new SpeechSynthesisUtterance(limpiar(texto));
      const v = elegirVoz();
      if (v) u.voice = v;
      u.lang = v ? v.lang : 'es-CO';
      u.rate = cfg.velocidad;
      u.pitch = cfg.tono;
      let cerrarBoca = null;
      u.onstart = () => oyentes.inicio();
      // Sincronización de labios: en cada palabra la boca se abre y se cierra.
      u.onboundary = (e) => {
        if (e.name && e.name !== 'word') return;
        oyentes.boca(true);
        clearTimeout(cerrarBoca);
        cerrarBoca = setTimeout(() => oyentes.boca(false), 140 / cfg.velocidad);
      };
      const terminar = () => { clearTimeout(cerrarBoca); oyentes.boca(false); oyentes.fin(); resolver(); };
      u.onend = terminar;
      u.onerror = terminar;
      synth.speak(u);
      // Algunas voces no emiten 'boundary': animación de respaldo.
      setTimeout(() => { if (synth.speaking && !cerrarBoca) simularBoca(texto, () => {}, () => synth.speaking); }, 400);
    });
  }

  // Animación de boca sin audio (modo silencio o voces sin eventos de palabra).
  // Con 'seguir' (respaldo mientras habla la voz real) no emite inicio/fin.
  function simularBoca(texto, alTerminar, seguir) {
    const palabras = (texto || '').split(/\s+/).filter(Boolean).length;
    if (!palabras) { alTerminar(); return; }
    let i = 0;
    if (!seguir) oyentes.inicio();
    const limite = seguir ? Infinity : palabras * 2;
    const paso = () => {
      if (i >= limite || (seguir && !seguir())) {
        oyentes.boca(false);
        if (!seguir) oyentes.fin();
        alTerminar();
        return;
      }
      oyentes.boca(i % 2 === 0);
      i++;
      setTimeout(paso, 120);
    };
    paso();
  }

  function limpiar(t) {
    return t.replace(/\(([A-Z]\d{2}(\.\d+)?)\)/g, '') // códigos CIE-10
            .replace(/%/g, ' por ciento')
            .replace(/\s+/g, ' ');
  }

  function callar() { if (synth) synth.cancel(); oyentes.boca(false); }

  // ---------------------------------------------------------------- escuchar
  // Escucha una frase y devuelve el texto (o '' si no entendió).
  function escuchar({ alAbrir, alCerrar } = {}) {
    return new Promise((resolver, rechazar) => {
      if (!Reconocimiento) { rechazar(new Error('Tu navegador no tiene reconocimiento de voz. Usa Chrome o Edge, o responde con los botones.')); return; }
      detenerEscucha();
      callar();
      const r = new Reconocimiento();
      reconocedor = r;
      r.lang = 'es-CO';
      r.interimResults = false;
      r.maxAlternatives = 1;
      let texto = '';
      let error = null;
      r.onstart = () => { sonido('mic'); alAbrir && alAbrir(); };
      r.onresult = (e) => { texto = e.results[0][0].transcript; };
      r.onerror = (e) => { if (e.error !== 'no-speech' && e.error !== 'aborted') error = e.error; };
      r.onend = () => {
        reconocedor = null;
        alCerrar && alCerrar();
        if (error === 'not-allowed' || error === 'service-not-allowed') {
          rechazar(new Error('No tengo permiso para usar el micrófono. Revisa los permisos del navegador.'));
        } else if (error) {
          rechazar(new Error('No pude escucharte (' + error + ').'));
        } else resolver(texto.trim());
      };
      try { r.start(); } catch (e) { rechazar(e); }
    });
  }

  function detenerEscucha() {
    if (reconocedor) { try { reconocedor.abort(); } catch { /* ya estaba cerrado */ } reconocedor = null; }
  }

  // ---------------------------------------------------------------- sonidos
  let ctx = null;
  function tono(frecuencias, dur = 0.12, tipo = 'sine', volumen = 0.06) {
    if (cfg.silencio) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      let t = ctx.currentTime;
      for (const f of frecuencias) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = tipo;
        o.frequency.value = f;
        g.gain.setValueAtTime(volumen, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g).connect(ctx.destination);
        o.start(t);
        o.stop(t + dur);
        t += dur * 0.9;
      }
    } catch { /* sin audio: no pasa nada */ }
  }
  const SONIDOS = {
    saludo:   () => tono([523, 659, 784], 0.14),
    mic:      () => tono([880], 0.09),
    pensando: () => tono([440, 494], 0.08, 'sine', 0.03),
    aviso:    () => tono([587, 466], 0.18, 'triangle', 0.07),
    alarma:   () => tono([880, 660, 880, 660], 0.2, 'square', 0.05),
    despedida:() => tono([784, 659, 523], 0.14),
  };
  function sonido(nombre) { (SONIDOS[nombre] || (() => {}))(); }

  // ---------------------------------------------------------------- config
  function configurar(c) {
    Object.assign(cfg, c);
    localStorage.setItem('medilog.silencio', cfg.silencio ? '1' : '0');
    localStorage.setItem('medilog.velocidad', String(cfg.velocidad));
    localStorage.setItem('medilog.tono', String(cfg.tono));
    localStorage.setItem('medilog.voz', cfg.vozNombre || '');
    if (cfg.silencio) callar();
  }

  return {
    hablar, callar, escuchar, detenerEscucha, sonido, configurar,
    get cfg() { return { ...cfg }; },
    get voces() { return voces.length ? voces : cargarVoces(); },
    puedeHablar: !!synth,
    puedeEscuchar: !!Reconocimiento,
    alEventos(o) { oyentes = { ...oyentes, ...o }; },
    onVoces: null,
  };
})();
