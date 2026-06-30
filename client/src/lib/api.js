const BASE = '/api'

async function handle(res) {
  if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.error || `Error ${res.status}`) }
  return res.json()
}

export const obtenerMensajes       = () => fetch(`${BASE}/mensajes`).then(handle)
export const obtenerTurnos         = () => fetch(`${BASE}/turnos`).then(handle)
export const obtenerTurnosPorFecha = f  => fetch(`${BASE}/turnos/${f}`).then(handle)
export const obtenerConfiguracion  = () => fetch(`${BASE}/configuracion`).then(handle)
export const guardarConfiguracion  = d  => fetch(`${BASE}/configuracion`, {
  method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d)
}).then(handle)
