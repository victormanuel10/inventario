const express = require('express');
const router = express.Router();
const db = require('../db/connection');
const multer = require('multer');
const path = require('path');
const { authenticateToken } = require('../middleware/auth');

// ─── Configuración Multer para imágenes de préstamos ───────────────────────
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'prestamo-' + uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// ─── GET / → Obtener todos los préstamos ───────────────────────────────────
router.get('/', authenticateToken, async (req, res) => {
  try {
    const query = `
      SELECT p.*,
             i.codigo  AS equipo_codigo,
             i.modelo  AS equipo_modelo,
             u.nombre  AS operador_nombre
      FROM prestamos p
      JOIN inventario i ON p.id_activo  = i.id_activo
      JOIN usuarios   u ON p.id_operador = u.id_usuario
      ORDER BY p.fecha_salida DESC
    `;
    const { rows } = await db.query(query);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST / → Registrar préstamo (con imagen opcional) ─────────────────────
router.post('/', authenticateToken, upload.single('imagen'), async (req, res) => {
  const {
    id_activo, nombre_receptor, cedula_receptor,
    proyecto, fecha_retorno_estimada, observaciones_entrega,
  } = req.body;
  const id_operador = req.user.id;
  const imagen_url = req.file ? `/uploads/${req.file.filename}` : null;

  if (!id_activo || !nombre_receptor || !cedula_receptor || !proyecto) {
    return res.status(400).json({ error: 'Faltan campos obligatorios para el préstamo.' });
  }

  try {
    await db.query('BEGIN');

    // Verificar disponibilidad
    const check = await db.query(
      'SELECT estado FROM inventario WHERE id_activo = $1 FOR UPDATE', [id_activo]
    );
    if (check.rows.length === 0) { await db.query('ROLLBACK'); return res.status(404).json({ error: 'Equipo no encontrado.' }); }
    if (check.rows[0].estado === 'Prestado')    { await db.query('ROLLBACK'); return res.status(400).json({ error: 'El equipo ya se encuentra prestado.' }); }
    if (check.rows[0].estado === 'Dado de Baja') { await db.query('ROLLBACK'); return res.status(400).json({ error: 'El equipo está dado de baja.' }); }

    // Insertar préstamo
    const { rows } = await db.query(
      `INSERT INTO prestamos
         (id_activo, id_operador, nombre_receptor, cedula_receptor, proyecto,
          fecha_retorno_estimada, observaciones_entrega, imagen_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [id_activo, id_operador, nombre_receptor, cedula_receptor, proyecto,
       fecha_retorno_estimada || null, observaciones_entrega, imagen_url]
    );
    const prestamo = rows[0];

    // Actualizar estado inventario
    await db.query("UPDATE inventario SET estado = 'Prestado' WHERE id_activo = $1", [id_activo]);

    // Registrar en historial
    await db.query(
      `INSERT INTO historial_prestamos (id_prestamo, id_operador, accion, detalles, imagen_url)
       VALUES ($1,$2,'Salida Registrada',$3,$4)`,
      [prestamo.id_prestamo, id_operador, observaciones_entrega || null, imagen_url]
    );

    await db.query('COMMIT');
    res.status(201).json(prestamo);
  } catch (err) {
    await db.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  }
});

// ─── PUT /:id/devolucion → Registrar devolución (con imagen opcional) ───────
router.put('/:id/devolucion', authenticateToken, upload.single('imagen'), async (req, res) => {
  const { id } = req.params;
  const { observaciones_devolucion, estado_equipo } = req.body;
  const id_operador = req.user.id;
  const imagen_devolucion_url = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    await db.query('BEGIN');

    const prestamoRes = await db.query(
      'SELECT id_activo, fecha_retorno_real FROM prestamos WHERE id_prestamo = $1 FOR UPDATE', [id]
    );
    if (prestamoRes.rows.length === 0) { await db.query('ROLLBACK'); return res.status(404).json({ error: 'Registro de préstamo no encontrado.' }); }
    if (prestamoRes.rows[0].fecha_retorno_real) { await db.query('ROLLBACK'); return res.status(400).json({ error: 'Este préstamo ya fue devuelto.' }); }

    const id_activo = prestamoRes.rows[0].id_activo;

    // Actualizar préstamo
    await db.query(
      `UPDATE prestamos
       SET fecha_retorno_real = CURRENT_TIMESTAMP,
           observaciones_devolucion = $1,
           imagen_devolucion_url = $2
       WHERE id_prestamo = $3`,
      [observaciones_devolucion, imagen_devolucion_url, id]
    );

    // Actualizar inventario
    const nuevoEstado = estado_equipo || 'Disponible';
    await db.query('UPDATE inventario SET estado = $1 WHERE id_activo = $2', [nuevoEstado, id_activo]);

    // Registrar en historial
    await db.query(
      `INSERT INTO historial_prestamos (id_prestamo, id_operador, accion, detalles, imagen_url)
       VALUES ($1,$2,'Devolución Registrada',$3,$4)`,
      [id, id_operador, observaciones_devolucion || null, imagen_devolucion_url]
    );

    await db.query('COMMIT');
    res.json({ message: 'Devolución registrada correctamente.' });
  } catch (err) {
    await db.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /:id/historial → Obtener historial de un préstamo ─────────────────
router.get('/:id/historial', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const { rows } = await db.query(
      `SELECT h.*, u.nombre AS operador_nombre
       FROM historial_prestamos h
       JOIN usuarios u ON h.id_operador = u.id_usuario
       WHERE h.id_prestamo = $1
       ORDER BY h.fecha ASC`,
      [id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /:id/historial → Agregar nota al historial ───────────────────────
router.post('/:id/historial', authenticateToken, upload.single('imagen'), async (req, res) => {
  const { id } = req.params;
  const { detalles } = req.body;
  const id_operador = req.user.id;
  const imagen_url = req.file ? `/uploads/${req.file.filename}` : null;

  if (!detalles && !imagen_url) {
    return res.status(400).json({ error: 'Debes escribir una nota o adjuntar una imagen.' });
  }

  try {
    // Verificar que el préstamo existe
    const check = await db.query('SELECT id_prestamo FROM prestamos WHERE id_prestamo = $1', [id]);
    if (check.rows.length === 0) return res.status(404).json({ error: 'Préstamo no encontrado.' });

    const { rows } = await db.query(
      `INSERT INTO historial_prestamos (id_prestamo, id_operador, accion, detalles, imagen_url)
       VALUES ($1,$2,'Nota Agregada',$3,$4) RETURNING *`,
      [id, id_operador, detalles || null, imagen_url]
    );

    // Obtener el nombre del operador para la respuesta
    const { rows: full } = await db.query(
      `SELECT h.*, u.nombre AS operador_nombre
       FROM historial_prestamos h
       JOIN usuarios u ON h.id_operador = u.id_usuario
       WHERE h.id_historial = $1`, [rows[0].id_historial]
    );
    res.status(201).json(full[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
