const express = require('express');
const router = express.Router();
const db = require('../db/connection');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { authenticateToken, requireRole, JWT_SECRET } = require('../middleware/auth');

// Obtener usuarios (protegido solo admin)
router.get('/', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { rows } = await db.query('SELECT id_usuario, nombre, email, rol, activo, ultimo_login, fecha_creacion FROM usuarios ORDER BY id_usuario');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Registrar nuevo usuario (solo admin)
router.post('/', authenticateToken, requireRole('admin'), async (req, res) => {
  const { nombre, email, password, rol } = req.body;
  
  if (!nombre || !email || !password) {
    return res.status(400).json({ error: 'Nombre, email y contraseña son obligatorios.' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const { rows } = await db.query(
      'INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES ($1, $2, $3, $4) RETURNING id_usuario, nombre, email, rol',
      [nombre, email, passwordHash, rol || 'usuario']
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') { // unique violation
      return res.status(400).json({ error: 'El email ya está registrado.' });
    }
    res.status(500).json({ error: err.message });
  }
});

// Inicio de sesión
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    // Buscar usuario
    const { rows } = await db.query('SELECT * FROM usuarios WHERE email = $1', [email]);
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Credenciales inválidas.' });
    }

    const usuario = rows[0];

    // Verificar si está activo
    if (!usuario.activo) {
      return res.status(403).json({ error: 'Cuenta deshabilitada.' });
    }

    // Verificar contraseña
    const isValid = await bcrypt.compare(password, usuario.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Credenciales inválidas.' });
    }

    // Actualizar último login
    await db.query('UPDATE usuarios SET ultimo_login = CURRENT_TIMESTAMP WHERE id_usuario = $1', [usuario.id_usuario]);

    // Generar Token
    const token = jwt.sign(
      { id: usuario.id_usuario, email: usuario.email, rol: usuario.rol, nombre: usuario.nombre },
      JWT_SECRET,
      { expiresIn: '12h' }
    );

    res.json({ token, usuario: { id: usuario.id_usuario, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Actualizar usuario (rol y estado activo, solo admin)
router.put('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const { rol, activo } = req.body;
  
  try {
    const { rows } = await db.query(
      'UPDATE usuarios SET rol = $1, activo = $2 WHERE id_usuario = $3 RETURNING id_usuario, nombre, email, rol, activo',
      [rol, activo !== undefined ? activo : true, id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
