const express = require('express');
const router  = express.Router();
const db      = require('../db');

router.get('/', (req, res) => {
  try {
    const cfg = db.prepare('SELECT * FROM configuracion_clinica LIMIT 1').get();
    if (!cfg) return res.status(404).json({ error: 'No encontrada' });
    try { cfg.servicios = JSON.parse(cfg.servicios || '[]'); } catch { cfg.servicios = []; }
    res.json(cfg);
  } catch (e) {
    res.status(500).json({ error: 'Error', detalle: e.message });
  }
});

router.put('/', (req, res) => {
  const { nombre_clinica, direccion, telefono, email, horarios, servicios, sobre_clinica } = req.body;
  let serviciosJSON = null;
  if (servicios !== undefined) {
    serviciosJSON = Array.isArray(servicios)
      ? JSON.stringify(servicios)
      : JSON.stringify(servicios.split(',').map(s => s.trim()).filter(Boolean));
  }
  try {
    db.prepare(`
      UPDATE configuracion_clinica SET
        nombre_clinica = COALESCE(?, nombre_clinica),
        direccion      = COALESCE(?, direccion),
        telefono       = COALESCE(?, telefono),
        email          = COALESCE(?, email),
        horarios       = COALESCE(?, horarios),
        servicios      = COALESCE(?, servicios),
        sobre_clinica  = COALESCE(?, sobre_clinica)
      WHERE id = 1
    `).run(nombre_clinica||null, direccion||null, telefono||null, email||null, horarios||null, serviciosJSON, sobre_clinica||null);

    const cfg = db.prepare('SELECT * FROM configuracion_clinica LIMIT 1').get();
    try { cfg.servicios = JSON.parse(cfg.servicios || '[]'); } catch { cfg.servicios = []; }
    res.json({ mensaje: 'Guardado exitosamente', config: cfg });
  } catch (e) {
    res.status(500).json({ error: 'Error al guardar', detalle: e.message });
  }
});

module.exports = router;
