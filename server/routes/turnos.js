const express = require('express');
const router  = express.Router();
const db      = require('../db');

router.get('/', (req, res) => {
  try {
    res.json(db.prepare('SELECT * FROM turnos ORDER BY fecha_turno DESC').all());
  } catch (e) {
    res.status(500).json({ error: 'Error al obtener turnos', detalle: e.message });
  }
});

router.get('/:fecha', (req, res) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(req.params.fecha))
    return res.status(400).json({ error: 'Formato de fecha inválido. Usar YYYY-MM-DD' });
  try {
    res.json(db.prepare(`
      SELECT * FROM turnos WHERE date(fecha_turno) = ? ORDER BY fecha_turno ASC
    `).all(req.params.fecha));
  } catch (e) {
    res.status(500).json({ error: 'Error al obtener turnos', detalle: e.message });
  }
});

module.exports = router;
