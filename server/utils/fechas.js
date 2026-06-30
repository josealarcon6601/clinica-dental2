const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];

function formatearFecha(f) {
  if (!f) return 'Sin fecha';
  const d = new Date(f);
  return `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}, ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
}

function formatearHora(f) {
  if (!f) return '';
  const d = new Date(f);
  return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
}

function generarHorariosDelDia() {
  const h = [];
  for (let i = 9; i < 18; i++) {
    h.push(`${String(i).padStart(2,'0')}:00`);
    h.push(`${String(i).padStart(2,'0')}:30`);
  }
  return h;
}

module.exports = { formatearFecha, formatearHora, generarHorariosDelDia, MESES };
