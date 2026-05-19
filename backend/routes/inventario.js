const express = require('express');
const router = express.Router();
const db = require('../db/connection');
const multer = require('multer');
const path = require('path');
const xlsx = require('xlsx');
const { authenticateToken } = require('../middleware/auth');

// Configuración de multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); // Asegurarse de que exista la carpeta
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// Obtener todo el inventario
router.get('/', async (req, res) => {
  try {
    const query = `
      SELECT i.*, 
             c.nombre AS categoria_nombre, 
             u.nombre AS ubicacion_nombre,
             et.tipo_equipo, et.almacenamiento, et.memoria_ram, et.tamano_pantalla, et.procesador
      FROM inventario i
      LEFT JOIN categorias c ON i.id_categoria = c.id_categoria
      LEFT JOIN ubicaciones u ON i.id_ubicacion = u.id_ubicacion
      LEFT JOIN especificaciones_tecnicas et ON i.id_activo = et.id_activo
      ORDER BY i.id_activo DESC
    `;
    const { rows } = await db.query(query);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Registrar un nuevo activo
router.post('/', authenticateToken, upload.single('imagen'), async (req, res) => {
  const { 
    codigo, id_categoria, id_ubicacion, modelo, condicion, estado, descripcion,
    tipo_equipo, almacenamiento, memoria_ram, tamano_pantalla, procesador 
  } = req.body;

  const imagen_url = req.file ? `/uploads/${req.file.filename}` : null;

  if (!codigo) {
    return res.status(400).json({ error: 'El código del activo es requerido.' });
  }

  try {
    await db.query('BEGIN');

    const inventarioQuery = `
      INSERT INTO inventario (codigo, id_categoria, id_ubicacion, modelo, condicion, estado, descripcion, imagen_url)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;
    const inventarioValues = [codigo, id_categoria, id_ubicacion, modelo, condicion, estado || 'Disponible', descripcion, imagen_url];
    const { rows } = await db.query(inventarioQuery, inventarioValues);
    const nuevoActivo = rows[0];

    if (tipo_equipo || procesador || memoria_ram) {
      const especQuery = `
        INSERT INTO especificaciones_tecnicas (id_activo, tipo_equipo, almacenamiento, memoria_ram, tamano_pantalla, procesador)
        VALUES ($1, $2, $3, $4, $5, $6)
      `;
      await db.query(especQuery, [nuevoActivo.id_activo, tipo_equipo, almacenamiento, memoria_ram, tamano_pantalla, procesador]);
    }

    await db.query('COMMIT');
    res.status(201).json(nuevoActivo);
  } catch (err) {
    await db.query('ROLLBACK');
    if (err.code === '23505') { // Unique violation
        return res.status(400).json({ error: 'El código de inventario ya existe.' });
    }
    res.status(500).json({ error: err.message });
  }
});

// Carga Masiva
router.post('/bulk', authenticateToken, upload.fields([{ name: 'excel', maxCount: 1 }, { name: 'imagenes' }]), async (req, res) => {
  try {
    if (!req.files || !req.files.excel || req.files.excel.length === 0) {
      return res.status(400).json({ error: 'El archivo Excel es requerido.' });
    }

    const excelFile = req.files.excel[0];
    const imagenes = req.files.imagenes || [];
    
    // Leer el excel
    const workbook = xlsx.readFile(excelFile.path);
    const sheetName = workbook.SheetNames[0];
    const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

    if (data.length === 0) {
      return res.status(400).json({ error: 'El archivo Excel está vacío.' });
    }

    // Obtener catalogos para mapear
    const { rows: categorias } = await db.query('SELECT * FROM categorias');
    const { rows: ubicaciones } = await db.query('SELECT * FROM ubicaciones');

    await db.query('BEGIN');
    let procesados = 0;

    for (const item of data) {
      // Validaciones básicas
      if (!item.codigo || !item.categoria_nombre || !item.ubicacion_nombre) {
        throw new Error(`Faltan campos obligatorios para el registro: ${JSON.stringify(item)}`);
      }

      // Buscar IDs
      const cat = categorias.find(c => c.nombre.toLowerCase() === item.categoria_nombre.toLowerCase().trim());
      if (!cat) throw new Error(`Categoría no encontrada: ${item.categoria_nombre}`);

      const ubi = ubicaciones.find(u => u.nombre.toLowerCase() === item.ubicacion_nombre.toLowerCase().trim());
      if (!ubi) throw new Error(`Ubicación no encontrada: ${item.ubicacion_nombre}`);

      // Buscar imagen si viene el nombre
      let imagen_url = null;
      if (item.nombre_imagen) {
        const matchingImage = imagenes.find(img => img.originalname === item.nombre_imagen.toString().trim());
        if (matchingImage) {
          imagen_url = `/uploads/${matchingImage.filename}`;
        }
      }

      const inventarioQuery = `
        INSERT INTO inventario (codigo, id_categoria, id_ubicacion, modelo, condicion, estado, descripcion, imagen_url)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *
      `;
      const inventarioValues = [
        item.codigo.toString(), 
        cat.id_categoria, 
        ubi.id_ubicacion, 
        item.modelo ? item.modelo.toString() : null, 
        item.condicion ? item.condicion.toString() : 'Nuevo', 
        item.estado ? item.estado.toString() : 'Disponible', 
        item.descripcion ? item.descripcion.toString() : null, 
        imagen_url
      ];

      const { rows } = await db.query(inventarioQuery, inventarioValues);
      const nuevoActivo = rows[0];

      if (item.tipo_equipo || item.procesador || item.memoria_ram || item.almacenamiento) {
        const especQuery = `
          INSERT INTO especificaciones_tecnicas (id_activo, tipo_equipo, almacenamiento, memoria_ram, procesador)
          VALUES ($1, $2, $3, $4, $5)
        `;
        await db.query(especQuery, [
          nuevoActivo.id_activo, 
          item.tipo_equipo ? item.tipo_equipo.toString() : null, 
          item.almacenamiento ? item.almacenamiento.toString() : null, 
          item.memoria_ram ? item.memoria_ram.toString() : null, 
          item.procesador ? item.procesador.toString() : null
        ]);
      }
      procesados++;
    }

    await db.query('COMMIT');
    res.status(201).json({ message: `Carga masiva completada. ${procesados} equipos registrados.` });
  } catch (err) {
    await db.query('ROLLBACK');
    if (err.code === '23505') {
      return res.status(400).json({ error: 'Uno o más códigos de inventario ya existen en la base de datos.' });
    }
    res.status(500).json({ error: err.message });
  }
});

// Editar un activo
router.put('/:id', authenticateToken, upload.single('imagen'), async (req, res) => {
    const { id } = req.params;
    const { 
        codigo, id_categoria, id_ubicacion, modelo, condicion, estado, descripcion,
        tipo_equipo, almacenamiento, memoria_ram, tamano_pantalla, procesador 
    } = req.body;
    
    // Si se subió imagen nueva, la actualizamos. Si no, no incluimos el campo
    const imagenUrlUpdate = req.file ? `imagen_url = '/uploads/${req.file.filename}',` : '';

    try {
        await db.query('BEGIN');
        
        const updateInvQuery = `
            UPDATE inventario 
            SET codigo = $1, id_categoria = $2, id_ubicacion = $3, modelo = $4, 
                condicion = $5, estado = $6, descripcion = $7, 
                ${imagenUrlUpdate ? imagenUrlUpdate : ''}
                id_activo = id_activo -- dummy col update to allow trailing comma handling
            WHERE id_activo = $8
            RETURNING *;
        `;
        let fixedQuery = updateInvQuery.replace(",\n                id_activo = id_activo", ""); // clean up
        
        await db.query(
            `UPDATE inventario SET codigo=$1, id_categoria=$2, id_ubicacion=$3, modelo=$4, condicion=$5, estado=$6, descripcion=$7 ${req.file ? `, imagen_url='/uploads/${req.file.filename}'` : ''} WHERE id_activo=$8`,
            [codigo, id_categoria, id_ubicacion, modelo, condicion, estado, descripcion, id]
        );

        // Actualizar especificaciones
        await db.query(
          `INSERT INTO especificaciones_tecnicas (id_activo, tipo_equipo, almacenamiento, memoria_ram, tamano_pantalla, procesador)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (id_activo) DO UPDATE 
           SET tipo_equipo=$2, almacenamiento=$3, memoria_ram=$4, tamano_pantalla=$5, procesador=$6`,
          [id, tipo_equipo, almacenamiento, memoria_ram, tamano_pantalla, procesador]
        );

        await db.query('COMMIT');
        res.json({ message: 'Activo actualizado correctamente.' });
    } catch (err) {
        await db.query('ROLLBACK');
        res.status(500).json({ error: err.message });
    }
});

// Historial de préstamos de un activo
router.get('/:id/prestamos', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const { rows } = await db.query(
      `SELECT p.*,
              u.nombre AS operador_nombre
       FROM prestamos p
       JOIN usuarios u ON p.id_operador = u.id_usuario
       WHERE p.id_activo = $1
       ORDER BY p.fecha_salida DESC`,
      [id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Dar de baja (Soft Delete)
router.delete('/:id', authenticateToken, async (req, res) => {
    const { id } = req.params;
    try {
        const { rowCount } = await db.query("UPDATE inventario SET estado = 'Dado de Baja' WHERE id_activo = $1", [id]);
        if (rowCount === 0) return res.status(404).json({ error: 'Activo no encontrado.' });
        res.json({ message: 'Equipo dado de baja correctamente.' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
