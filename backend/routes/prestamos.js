const express = require('express');
const router = express.Router();
const db = require('../db/connection');
const { authenticateToken } = require('../middleware/auth');

// Obtener todos los préstamos
router.get('/', authenticateToken, async (req, res) => {
  try {
    const query = `
      SELECT p.*, 
             i.codigo as equipo_codigo, i.modelo as equipo_modelo,
             u.nombre as operador_nombre
      FROM prestamos p
      JOIN inventario i ON p.id_activo = i.id_activo
      JOIN usuarios u ON p.id_operador = u.id_usuario
      ORDER BY p.fecha_salida DESC
    `;
    const { rows } = await db.query(query);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Registrar un préstamo
router.post('/', authenticateToken, async (req, res) => {
  const { id_activo, nombre_receptor, cedula_receptor, proyecto, fecha_retorno_estimada, observaciones_entrega } = req.body;
  const id_operador = req.user.id; // Extraido del token JWT

  if (!id_activo || !nombre_receptor || !cedula_receptor || !proyecto) {
      return res.status(400).json({ error: 'Faltan campos obligatorios para el préstamo.' });
  }

  try {
    await db.query('BEGIN');

    // 1. Verificar disponibilidad
    const checkQuery = await db.query('SELECT estado FROM inventario WHERE id_activo = $1 FOR UPDATE', [id_activo]);
    if (checkQuery.rows.length === 0) {
        await db.query('ROLLBACK');
        return res.status(404).json({ error: 'Equipo no encontrado.' });
    }
    if (checkQuery.rows[0].estado === 'Prestado') {
        await db.query('ROLLBACK');
        return res.status(400).json({ error: 'El equipo ya se encuentra prestado.' });
    }
    if (checkQuery.rows[0].estado === 'Dado de Baja') {
        await db.query('ROLLBACK');
        return res.status(400).json({ error: 'El equipo está dado de baja y no puede ser prestado.' });
    }

    // 2. Registrar el préstamo
    const prestamoQuery = `
      INSERT INTO prestamos (id_activo, id_operador, nombre_receptor, cedula_receptor, proyecto, fecha_retorno_estimada, observaciones_entrega)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    const prestamoValues = [id_activo, id_operador, nombre_receptor, cedula_receptor, proyecto, fecha_retorno_estimada, observaciones_entrega];
    const { rows } = await db.query(prestamoQuery, prestamoValues);

    // 3. Actualizar estado del inventario
    await db.query("UPDATE inventario SET estado = 'Prestado' WHERE id_activo = $1", [id_activo]);

    await db.query('COMMIT');
    res.status(201).json(rows[0]);
  } catch (err) {
    await db.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  }
});

// Registrar devolución
router.put('/:id/devolucion', authenticateToken, async (req, res) => {
    const { id } = req.params; // ID del préstamo
    const { observaciones_devolucion, estado_equipo } = req.body;

    try {
        await db.query('BEGIN');

        // Obtener el préstamo para saber qué activo es
        const prestamoRes = await db.query('SELECT id_activo, fecha_retorno_real FROM prestamos WHERE id_prestamo = $1 FOR UPDATE', [id]);
        if (prestamoRes.rows.length === 0) {
            await db.query('ROLLBACK');
            return res.status(404).json({ error: 'Registro de préstamo no encontrado.' });
        }
        if (prestamoRes.rows[0].fecha_retorno_real) {
             await db.query('ROLLBACK');
             return res.status(400).json({ error: 'Este préstamo ya fue devuelto.' });
        }

        const id_activo = prestamoRes.rows[0].id_activo;

        // Actualizar préstamo
        await db.query(
            'UPDATE prestamos SET fecha_retorno_real = CURRENT_TIMESTAMP, observaciones_devolucion = $1 WHERE id_prestamo = $2',
            [observaciones_devolucion, id]
        );

        // Actualizar inventario (Devolver a 'Disponible', o 'En Reparación' según se indique, asumimos 'Disponible' salvo especificado)
        const nuevoEstado = estado_equipo || 'Disponible';
        await db.query('UPDATE inventario SET estado = $1 WHERE id_activo = $2', [nuevoEstado, id_activo]);

        await db.query('COMMIT');
        res.json({ message: 'Devolución registrada correctamente.' });

    } catch (err) {
        await db.query('ROLLBACK');
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
