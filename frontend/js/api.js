// Cliente de la API JSON de MediLog (contrato en docs/api.md).
const Api = (() => {
  async function llamar(metodo, ruta, cuerpo) {
    const opciones = { method: metodo, headers: {} };
    if (cuerpo !== undefined) {
      opciones.headers['Content-Type'] = 'application/json; charset=utf-8';
      opciones.body = JSON.stringify(cuerpo);
    }
    const r = await fetch('/api/' + ruta, opciones);
    let datos;
    try { datos = await r.json(); } catch { datos = {}; }
    if (!r.ok) throw new Error(datos.error || ('Error ' + r.status));
    return datos;
  }
  const c = encodeURIComponent;
  return {
    llamar,
    nuevaConsulta: () => llamar('POST', 'consulta', {}),
    estado: (id) => llamar('GET', `consulta/${id}`),
    paciente: (id, d) => llamar('POST', `consulta/${id}/paciente`, d),
    sintomas: (id, ids, texto) => llamar('POST', `consulta/${id}/sintomas`, { ids, texto }),
    responder: (id, sintoma, valor) => llamar('POST', `consulta/${id}/respuesta`, { sintoma, valor }),
    corregir: (id, sintoma, valor) => llamar('PUT', `consulta/${id}/respuesta`, { sintoma, valor }),
    interpretar: (id, texto) => llamar('POST', `consulta/${id}/texto`, { texto }),
    porque: (id) => llamar('GET', `consulta/${id}/porque`),
    explicacion: (id) => llamar('GET', `consulta/${id}/explicacion`),
    catalogo: () => llamar('GET', 'sintomas'),
    guardarHistorial: (consulta, alias) =>
      llamar('POST', 'historial', { consulta, alias, consentimiento: true }),
    historial: (alias) => llamar('GET', `historial?alias=${c(alias)}`),
    detalleHistorial: (id) => llamar('GET', `historial/${c(id)}`),
    borrarHistorial: (id) => llamar('DELETE', `historial/${c(id)}`),
    admin: {
      resumen: () => llamar('GET', 'admin/resumen'),
      enfermedades: () => llamar('GET', 'admin/enfermedades'),
      enfermedad: (id) => llamar('GET', `admin/enfermedades/${c(id)}`),
      crearEnfermedad: (d) => llamar('POST', 'admin/enfermedades', d),
      borrarEnfermedad: (id) => llamar('DELETE', `admin/enfermedades/${c(id)}`),
      sintomas: () => llamar('GET', 'admin/sintomas'),
      crearSintoma: (d) => llamar('POST', 'admin/sintomas', d),
      borrarSintoma: (id) => llamar('DELETE', `admin/sintomas/${c(id)}`),
    },
  };
})();
