// Reporte PDF de la consulta con jsPDF (vendor/jspdf.umd.min.js) (RF11).
// Incluye: datos del paciente, respuestas, top 5 con CF, triage, explicación y el aviso legal.
//   Reporte.descargar({ paciente, paso, explicacion })
const Reporte = (() => {
  const NIVELES = {
    emergencia: 'EMERGENCIA: llama al 123 o ve a urgencias ahora.',
    urgente: 'URGENTE: busca atención médica antes de 24 horas.',
    cita_prioritaria: 'CITA PRIORITARIA: pide una cita médica pronto.',
    autocuidado: 'AUTOCUIDADO: cuidados en casa; consulta si empeoras.',
  };
  const COLOR_NIVEL = {
    emergencia: [180, 35, 24], urgente: [206, 80, 10],
    cita_prioritaria: [176, 125, 20], autocuidado: [22, 101, 52],
  };
  const VALOR = { si: 'Sí', no: 'No', nose: 'No sé' };
  const ANTECEDENTES = {
    diabetes: 'diabetes', hipertension: 'hipertensión', asma: 'asma', cardiopatia: 'enfermedad del corazón',
    tabaquismo: 'fuma', obesidad: 'obesidad', alergias: 'alergias', inmunosupresion: 'defensas bajas',
  };
  const VIAJES = { zona_endemica: 'zona cálida con dengue o malaria', zona_rural: 'zona rural o selva' };

  function descargar({ paciente, paso, explicacion }) {
    if (!window.jspdf) { alert('No se pudo cargar jsPDF (frontend/vendor).'); return; }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const M = 16, ANCHO = 210 - 2 * M;
    let y = 18;

    const salto = (h) => { if (y + h > 280) { pie(); doc.addPage(); y = 18; } };
    const texto = (t, { tam = 10, negrita = false, color = [23, 23, 23], sangria = 0 } = {}) => {
      doc.setFont('helvetica', negrita ? 'bold' : 'normal');
      doc.setFontSize(tam);
      doc.setTextColor(...color);
      const lineas = doc.splitTextToSize(String(t), ANCHO - sangria);
      for (const l of lineas) { salto(tam * 0.5); doc.text(l, M + sangria, y); y += tam * 0.45; }
      y += 1;
    };
    const titulo = (t) => { y += 3; salto(10); texto(t, { tam: 13, negrita: true, color: [31, 34, 40] }); };
    function pie() {
      doc.setFontSize(8); doc.setTextColor(82, 87, 96);
      doc.text('MediLog es una orientación y no reemplaza la valoración de un profesional de la salud. Emergencias: 123.', M, 290);
    }

    // Encabezado estilo Superr
    doc.setFillColor(255, 111, 30);
    doc.rect(0, 0, 210, 12, 'F');
    doc.setDrawColor(23, 23, 23);
    doc.setLineWidth(0.4);
    doc.line(0, 12, 210, 12);
    doc.setTextColor(23, 23, 23); doc.setFont('helvetica', 'bold'); doc.setFontSize(12);
    doc.text('MediLog · Reporte de orientación de la Dra. Lia', M, 8);
    y = 20;
    texto('Fecha: ' + new Date().toLocaleString('es-CO'), { tam: 9, color: [82, 87, 96] });

    // Triage
    const nivel = paso.triage;
    salto(14);
    doc.setFillColor(...COLOR_NIVEL[nivel]);
    doc.roundedRect(M, y, ANCHO, 11, 2, 2, 'F');
    doc.setTextColor(251, 251, 252); doc.setFont('helvetica', 'bold'); doc.setFontSize(11);
    doc.text(NIVELES[nivel], M + 3, y + 7);
    y += 15;
    if (paso.alarma) texto('Señal de alarma: ' + paso.alarma.mensaje, { negrita: true, color: [180, 35, 24] });

    // Paciente
    titulo('Datos del paciente');
    const p = paciente || {};
    const ant = (p.antecedentes || []).map((a) => ANTECEDENTES[a] || a).join(', ') || 'ninguno';
    const via = (p.viajes || []).map((v) => VIAJES[v] || v).join(', ') || 'ninguno';
    texto(`Edad: ${p.edad ?? '-'} años · Sexo: ${p.sexo === 'f' ? 'femenino' : p.sexo === 'm' ? 'masculino' : '-'}` +
          `${p.embarazo ? ' · Embarazo' : ''} · Duración de los síntomas: ${p.duracion ?? '-'} días`);
    texto(`Antecedentes: ${ant}. Viajes o lugar: ${via}.`);

    // Diagnóstico diferencial
    titulo('Posibles causas (diagnóstico diferencial)');
    if (!paso.hipotesis.length) texto('No se encontró una causa probable.');
    paso.hipotesis.forEach((h, i) => {
      salto(20);
      const pct = Math.round(h.cf * 100);
      texto(`${i + 1}. ${h.sospecha ? 'Sospecha de ' : ''}${h.nombre} (CIE-10 ${h.cie10}) - ${pct} %`, { negrita: true, tam: 11 });
      doc.setFillColor(236, 238, 242); doc.rect(M, y - 2.5, ANCHO, 2.4, 'F');
      doc.setFillColor(255, 111, 30); doc.rect(M, y - 2.5, ANCHO * h.cf, 2.4, 'F');
      y += 3.5;
      texto('Exámenes sugeridos: ' + h.examenes.join('; '), { tam: 9, sangria: 4 });
      texto('Especialista: ' + h.especialista, { tam: 9, sangria: 4 });
      if (h.recomendaciones.length) texto('Cuidados generales: ' + h.recomendaciones.join(' '), { tam: 9, sangria: 4 });
    });

    // Explicación
    if (explicacion) {
      titulo('¿Cómo se llegó a este resultado?');
      texto('Factores de certeza estilo MYCIN: cada síntoma presente suma certeza (MB) y cada síntoma ausente la resta (MD); CF = MB - MD.', { tam: 9, color: [90, 100, 110] });
      for (const e of explicacion.enfermedades) {
        const fav = e.a_favor.map((x) => `${x.etiqueta} (+${x.peso})`).join(', ') || 'ninguno';
        const con = e.en_contra.map((x) => `${x.etiqueta} (-${x.peso})`).join(', ') || 'ninguno';
        const ctx = e.contexto.map((x) => `${x.condicion} (+${x.peso})`).join(', ');
        texto(`${e.nombre}: CF ${Math.round(e.cf * 100)} % (MB ${e.mb} - MD ${e.md})`, { negrita: true, tam: 10 });
        texto(`A favor: ${fav}. En contra: ${con}.${ctx ? ' Contexto: ' + ctx + '.' : ''}`, { tam: 9, sangria: 4 });
      }
      titulo('Respuestas de la consulta');
      const filas = explicacion.respuestas.map((r) => `${r.etiqueta}: ${VALOR[r.valor] || r.valor}`);
      texto(filas.join(' · ') || 'Sin respuestas.', { tam: 9 });
    }

    titulo('Aviso');
    texto('Este reporte es una orientación generada por un sistema experto académico. No es un diagnóstico médico ni ' +
          'una fórmula. Los porcentajes son estimaciones del modelo, no probabilidades clínicas. Consulta a un profesional ' +
          'de la salud. En una emergencia llama al 123.', { tam: 9 });
    pie();
    doc.save(`medilog-reporte-${new Date().toISOString().slice(0, 10)}.pdf`);
  }

  return { descargar };
})();
