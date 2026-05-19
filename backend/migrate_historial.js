require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'INVENTARIO',
  password: process.env.DB_PASSWORD || 'admin1',
  port: process.env.DB_PORT || 5432,
});

async function migrate() {
  const client = await pool.connect();
  try {
    console.log('Conectado. Ejecutando migración...');

    // 1. Agregar columnas de imagen a prestamos
    await client.query(`ALTER TABLE prestamos ADD COLUMN IF NOT EXISTS imagen_url TEXT`);
    console.log('✓ Columna imagen_url en prestamos');

    await client.query(`ALTER TABLE prestamos ADD COLUMN IF NOT EXISTS imagen_devolucion_url TEXT`);
    console.log('✓ Columna imagen_devolucion_url en prestamos');

    // 2. Crear tabla de historial
    await client.query(`
      CREATE TABLE IF NOT EXISTS historial_prestamos (
        id_historial SERIAL PRIMARY KEY,
        id_prestamo INT NOT NULL REFERENCES prestamos(id_prestamo) ON DELETE CASCADE,
        id_operador INT NOT NULL REFERENCES usuarios(id_usuario),
        fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        accion VARCHAR(100) NOT NULL,
        detalles TEXT,
        imagen_url TEXT
      )
    `);
    console.log('✓ Tabla historial_prestamos creada');

    // 3. Migrar salidas existentes
    const { rowCount: salidas } = await client.query(`
      INSERT INTO historial_prestamos (id_prestamo, id_operador, fecha, accion, detalles, imagen_url)
      SELECT id_prestamo, id_operador, fecha_salida, 'Salida Registrada', observaciones_entrega, imagen_url
      FROM prestamos p
      WHERE NOT EXISTS (
        SELECT 1 FROM historial_prestamos h
        WHERE h.id_prestamo = p.id_prestamo AND h.accion = 'Salida Registrada'
      )
    `);
    console.log(`✓ ${salidas} entradas de salida migradas al historial`);

    // 4. Migrar devoluciones existentes
    const { rowCount: devs } = await client.query(`
      INSERT INTO historial_prestamos (id_prestamo, id_operador, fecha, accion, detalles, imagen_url)
      SELECT id_prestamo, id_operador, fecha_retorno_real, 'Devolución Registrada', observaciones_devolucion, imagen_devolucion_url
      FROM prestamos p
      WHERE fecha_retorno_real IS NOT NULL
        AND NOT EXISTS (
          SELECT 1 FROM historial_prestamos h
          WHERE h.id_prestamo = p.id_prestamo AND h.accion = 'Devolución Registrada'
        )
    `);
    console.log(`✓ ${devs} entradas de devolución migradas al historial`);

    console.log('\n✅ Migración completada con éxito.');
  } catch (err) {
    console.error('❌ Error en migración:', err.message);
  } finally {
    client.release();
    await pool.end();
  }
}

migrate();
