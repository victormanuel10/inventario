const { Pool } = require('pg');
const bcrypt = require('bcrypt');
require('dotenv').config(); // Corre desde backend/

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'inventorydb',
  password: process.env.DB_PASSWORD || '123456',
  port: process.env.DB_PORT || 5432,
});

async function runSeed() {
  try {
    console.log('Iniciando proceso de seeding...');
    
    // Crear el usuario administrador
    const passwordHash = await bcrypt.hash('123456', 10);
    const adminQuery = `
      INSERT INTO usuarios (nombre, email, password_hash, rol)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (email) DO NOTHING
      RETURNING id_usuario;
    `;
    const adminRes = await pool.query(adminQuery, ['Administrador del Sistema', 'admin@empresa.com', passwordHash, 'administrador']);
    if (adminRes.rowCount > 0) {
      console.log('Usuario administrador creado: admin@empresa.com / 123456');
    } else {
      console.log('El usuario administrador ya existe.');
    }

    // Insertar Categorías Genéricas
    const categorias = ['Laptop', 'Tablet', 'Celular', 'Monitor', 'Periféricos', 'Impresora'];
    for (const cat of categorias) {
      await pool.query(
        'INSERT INTO categorias (nombre) VALUES ($1) ON CONFLICT (nombre) DO NOTHING',
        [cat]
      );
    }
    console.log('Categorías genéricas insertadas.');

    // Insertar Ubicaciones Genéricas
    const ubicaciones = [
        { nombre: 'Oficina Principal - Sede Central', descripcion: 'Sede principal en el centro de la ciudad' },
        { nombre: 'Sede Norte - Operaciones', descripcion: 'Sede de operaciones técnicas' },
        { nombre: 'Almacén Principal', descripcion: 'Bodega principal de equipos nuevos y reparaciones' },
        { nombre: 'Trabajo Remoto / Home Office', descripcion: 'Equipos asignados fuera de sede' }
    ];
    for (const ub of ubicaciones) {
       await pool.query(
         'INSERT INTO ubicaciones (nombre, descripcion) SELECT CAST($1 AS VARCHAR), CAST($2 AS TEXT) WHERE NOT EXISTS (SELECT id_ubicacion FROM ubicaciones WHERE nombre = CAST($1 AS VARCHAR))',
         [ub.nombre, ub.descripcion]
       );
    }
    console.log('Ubicaciones genéricas insertadas.');

    console.log('Seeding finalizado correctamente.');
    process.exit(0);
  } catch (err) {
    console.error('Error ejecutando seed:', err);
    process.exit(1);
  }
}

runSeed();
