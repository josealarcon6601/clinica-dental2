const OpenAI = require('openai');
const db = require('../db');
const { generarHorariosDelDia, formatearFecha } = require('../utils/fechas');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const tools = [
  {
    type: 'function',
    function: {
      name: 'consultar_disponibilidad',
      description: 'Consulta horarios libres y ocupados para una fecha',
      parameters: {
        type: 'object',
        properties: { fecha: { type: 'string', description: 'Fecha en formato YYYY-MM-DD' } },
        required: ['fecha']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'ver_turnos_paciente',
      description: 'Lista los turnos activos de un paciente',
      parameters: {
        type: 'object',
        properties: { numero_telefono: { type: 'string' } },
        required: ['numero_telefono']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'agendar_turno',
      description: 'Agenda un nuevo turno confirmado',
      parameters: {
        type: 'object',
        properties: {
          numero_telefono: { type: 'string' },
          nombre_paciente:  { type: 'string' },
          fecha_turno:      { type: 'string', description: 'ISO: YYYY-MM-DDTHH:MM:SS' },
          tipo_turno:       { type: 'string' },
          notas:            { type: 'string' }
        },
        required: ['numero_telefono','nombre_paciente','fecha_turno','tipo_turno']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'cancelar_turno',
      description: 'Cancela un turno por su ID',
      parameters: {
        type: 'object',
        properties: { id_turno: { type: 'integer' } },
        required: ['id_turno']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'reprogramar_turno',
      description: 'Mueve un turno a una nueva fecha/hora',
      parameters: {
        type: 'object',
        properties: {
          id_turno:    { type: 'integer' },
          nueva_fecha: { type: 'string', description: 'ISO: YYYY-MM-DDTHH:MM:SS' }
        },
        required: ['id_turno','nueva_fecha']
      }
    }
  }
];

function ejecutarTool(nombre, args) {
  console.log(`[IA] Tool: ${nombre}`, JSON.stringify(args));
  switch (nombre) {
    case 'consultar_disponibilidad': {
      const ocupados = db.prepare(`
        SELECT strftime('%H:%M', fecha_turno) as hora FROM turnos
        WHERE date(fecha_turno) = ? AND estado IN ('pendiente','confirmado')
      `).all(args.fecha).map(r => r.hora);
      const libres = generarHorariosDelDia().filter(h => !ocupados.includes(h));
      return { fecha: args.fecha, ocupados, libres, total_libres: libres.length };
    }
    case 'ver_turnos_paciente': {
      const turnos = db.prepare(`
        SELECT id, nombre_paciente, fecha_turno, tipo_turno, estado, notas FROM turnos
        WHERE numero_telefono = ? AND estado != 'cancelado' ORDER BY fecha_turno ASC
      `).all(args.numero_telefono);
      return { turnos: turnos.map(t => ({ ...t, fecha_formateada: formatearFecha(t.fecha_turno) })) };
    }
    case 'agendar_turno': {
      const conflicto = db.prepare(`
        SELECT id FROM turnos WHERE fecha_turno = ? AND estado IN ('pendiente','confirmado')
      `).get(args.fecha_turno);
      if (conflicto) return { exito: false, error: 'Ese horario ya está ocupado.' };
      const r = db.prepare(`
        INSERT INTO turnos (numero_telefono, nombre_paciente, fecha_turno, tipo_turno, estado, notas)
        VALUES (?,?,?,?,'confirmado',?)
      `).run(args.numero_telefono, args.nombre_paciente, args.fecha_turno, args.tipo_turno, args.notas || null);
      return { exito: true, id_turno: r.lastInsertRowid, mensaje: `Turno confirmado para ${args.nombre_paciente} el ${formatearFecha(args.fecha_turno)}` };
    }
    case 'cancelar_turno': {
      const t = db.prepare('SELECT nombre_paciente, fecha_turno FROM turnos WHERE id = ?').get(args.id_turno);
      if (!t) return { exito: false, error: 'Turno no encontrado.' };
      db.prepare("UPDATE turnos SET estado = 'cancelado' WHERE id = ?").run(args.id_turno);
      return { exito: true, mensaje: `Turno de ${t.nombre_paciente} cancelado.` };
    }
    case 'reprogramar_turno': {
      const t = db.prepare("SELECT nombre_paciente FROM turnos WHERE id = ? AND estado != 'cancelado'").get(args.id_turno);
      if (!t) return { exito: false, error: 'Turno no encontrado o ya cancelado.' };
      const conflicto = db.prepare(`
        SELECT id FROM turnos WHERE fecha_turno = ? AND estado IN ('pendiente','confirmado') AND id != ?
      `).get(args.nueva_fecha, args.id_turno);
      if (conflicto) return { exito: false, error: 'Nuevo horario ocupado.' };
      db.prepare('UPDATE turnos SET fecha_turno = ? WHERE id = ?').run(args.nueva_fecha, args.id_turno);
      return { exito: true, mensaje: `Turno de ${t.nombre_paciente} movido al ${formatearFecha(args.nueva_fecha)}` };
    }
    default: return { error: `Tool desconocida: ${nombre}` };
  }
}

async function procesarMensajeConIA(mensaje, telefono, config, historial) {
  const servicios = (() => { try { return JSON.parse(config.servicios || '[]').join(', '); } catch { return config.servicios || ''; } })();

  const system = `Sos Sarah, la recepcionista virtual de ${config.nombre_clinica}. Sos amable, profesional y eficiente.

Tu rol: responder preguntas sobre la clínica, ayudar a agendar/cancelar/reprogramar turnos.
Usá español rioplatense (vos, no usted). Usá emojis con moderación.

Clínica: ${config.nombre_clinica}
Dirección: ${config.direccion || 'No especificada'}
Teléfono: ${config.telefono || 'No especificado'}
Email: ${config.email || 'No especificado'}
Horarios: ${config.horarios || 'Lunes a Viernes 9:00–18:00'}
Servicios: ${servicios}
Sobre nosotros: ${config.sobre_clinica || ''}

Reglas: siempre pedí nombre completo, fecha/hora y tipo de consulta para agendar. Nunca inventés info.
Hoy es ${new Date().toLocaleDateString('es-AR', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}.`;

  const mensajes = [{ role: 'system', content: system }];
  historial.forEach(m => mensajes.push({ role: m.remitente === 'usuario' ? 'user' : 'assistant', content: m.contenido_mensaje }));
  mensajes.push({ role: 'user', content: mensaje });

  let resp = await openai.chat.completions.create({ model: 'gpt-4o', messages: mensajes, tools, tool_choice: 'auto', temperature: 0.7, max_tokens: 800 });
  let msg  = resp.choices[0].message;

  while (msg.tool_calls?.length) {
    mensajes.push(msg);
    for (const tc of msg.tool_calls) {
      mensajes.push({ role: 'tool', tool_call_id: tc.id, content: JSON.stringify(ejecutarTool(tc.function.name, JSON.parse(tc.function.arguments))) });
    }
    resp = await openai.chat.completions.create({ model: 'gpt-4o', messages: mensajes, tools, tool_choice: 'auto', temperature: 0.7, max_tokens: 800 });
    msg  = resp.choices[0].message;
  }

  return msg.content || 'Disculpá, hubo un problema. Intentá de nuevo.';
}

module.exports = { procesarMensajeConIA };
