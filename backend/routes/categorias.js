const express = require('express');
const router = express.Router();
const db = require('../db/connection');

// Obtener todas las categorías
router.get('/', async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM categorias ORDER BY id_categoria');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Crear categoría
router.post('/', async (req, res) => {
  const { nombre } = req.body;
  try {
    const { rows } = await db.query(
      'INSERT INTO categorias (nombre) VALUES ($1) RETURNING *',
      [nombre]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
