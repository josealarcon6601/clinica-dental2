const path = require('path');
const fs   = require('fs');

const DB_PATH = path.join(__dirname, '..', 'clinica.db');

let _db = null;

// ─── Statement: emula la API síncrona de better-sqlite3 ──────────────────────
class Stmt {
  constructor(sqlDb, sql, wrapper) {
    this._sql     = sql;
    this._sqlDb   = sqlDb;
    this._wrapper = wrapper;
  }

  _params(args) {
    if (!args.length) return [];
    return args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
  }

  all(...args) {
    const stmt = this._sqlDb.prepare(this._sql);
    const p    = this._params(args);
    if (p.length) stmt.bind(p);
    const rows = [];
    while (stmt.step()) {
      const cols = stmt.getColumnNames();
      const vals = stmt.get();
      const obj  = {};
      cols.forEach((c, i) => { obj[c] = vals[i]; });
      rows.push(obj);
    }
    stmt.free();
    return rows;
  }

  get(...args) {
    return this.all(...args)[0] ?? undefined;
  }

  run(...args) {
    const p = this._params(args);
    this._sqlDb.run(this._sql, p);
    const r  = this._sqlDb.exec('SELECT last_insert_rowid()');
    const id = r[0]?.values[0][0] ?? 0;
    this._wrapper._save();
    return { lastInsertRowid: id };
  }
}

// ─── Wrapper principal ────────────────────────────────────────────────────────
class DB {
  constructor(SQL) {
    this._db = fs.existsSync(DB_PATH)
      ? new SQL.Database(fs.readFileSync(DB_PATH))
      : new SQL.Database();
  }

  _save() {
    fs.writeFileSync(DB_PATH, Buffer.from(this._db.export()));
  }

  pragma() { /* no aplica en sql.js */ }

  exec(sql) {
    this._db.exec(sql);
    this._save();
    return this;
  }

  prepare(sql) {
    return new Stmt(this._db, sql, this);
  }
}

// ─── Proxy: permite require('./db') antes de que init() termine ───────────────
const api = {};
const proxy = new Proxy(api, {
  get(target, prop) {
    if (prop in target) return target[prop];
    if (!_db) throw new Error('[DB] No inicializada — esperá a initDatabase()');
    const v = _db[prop];
    return typeof v === 'function' ? v.bind(_db) : v;
  }
});

// ─── init (async) — llamada desde server/index.js ────────────────────────────
async function initDatabase() {
  const SQL = await require('sql.js')({
    locateFile: f => path.join(__dirname, '..', 'node_modules', 'sql.js', 'dist', f)
  });

  _db = new DB(SQL);

  _db._db.exec(`
    CREATE TABLE IF NOT EXISTS mensajes_whatsapp (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      numero_telefono TEXT NOT NULL,
      contenido_mensaje TEXT NOT NULL,
      remitente TEXT NOT NULL CHECK(remitente IN ('usuario','asistente')),
      tipo_mensaje TEXT NOT NULL DEFAULT 'texto',
      procesado INTEGER DEFAULT 0,
      recibido_en DATETIME DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS turnos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      numero_telefono TEXT NOT NULL,
      nombre_paciente TEXT,
      fecha_turno DATETIME,
      tipo_turno TEXT,
      estado TEXT DEFAULT 'pendiente'
        CHECK(estado IN ('pendiente','confirmado','cancelado','completado')),
      notas TEXT,
      creado_en DATETIME DEFAULT (datetime('now','localtime')),
      actualizado_en DATETIME DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS configuracion_clinica (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre_clinica TEXT DEFAULT 'Clínica Dental Sonrisa',
      direccion TEXT,
      telefono TEXT,
      email TEXT,
      horarios TEXT,
      servicios TEXT,
      sobre_clinica TEXT,
      creado_en DATETIME DEFAULT (datetime('now','localtime')),
      actualizado_en DATETIME DEFAULT (datetime('now','localtime'))
    );

    CREATE TRIGGER IF NOT EXISTS trg_turno_updated
    AFTER UPDATE ON turnos FOR EACH ROW
    BEGIN
      UPDATE turnos SET actualizado_en = datetime('now','localtime') WHERE id = OLD.id;
    END;

    CREATE TRIGGER IF NOT EXISTS trg_config_updated
    AFTER UPDATE ON configuracion_clinica FOR EACH ROW
    BEGIN
      UPDATE configuracion_clinica SET actualizado_en = datetime('now','localtime') WHERE id = OLD.id;
    END;
  `);

  _db._save();

  const existe = proxy.prepare('SELECT id FROM configuracion_clinica LIMIT 1').get();
  if (!existe) {
    proxy.prepare(`
      INSERT INTO configuracion_clinica
        (nombre_clinica, direccion, telefono, email, horarios, servicios, sobre_clinica)
      VALUES (?,?,?,?,?,?,?)
    `).run(
      'Clínica Dental Sonrisa',
      'Av. Libertador 1234, Piso 3, Buenos Aires',
      '+54 11 4567-8901',
      'turnos@clinicasonrisa.com.ar',
      'Lunes a Viernes: 9:00 a 18:00 hs | Sábados: 9:00 a 13:00 hs',
      JSON.stringify(['Limpieza dental','Blanqueamiento','Ortodoncia','Implantes dentales','Extracciones','Endodoncia','Consulta general']),
      'Clínica dental con más de 15 años de experiencia. Profesionales especializados y tecnología de última generación.'
    );
    console.log('[DB] Datos iniciales insertados');
  }

  console.log('[DB] Lista ✓');
  return proxy;
}

api.initDatabase = initDatabase;
module.exports = proxy;
