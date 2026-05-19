require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'INVENTARIO',
  password: process.env.DB_PASSWORD || 'admin1',
  port: process.env.DB_PORT || 5432,
});

async function fix() {
  const client = await pool.connect();
  try {
    const { rowCount } = await client.query(
      "UPDATE usuarios SET rol = 'admin' WHERE email = 'admin@empresa.com' AND rol = 'administrador'"
    );
    if (rowCount > 0) {
      console.log('✅ Rol del administrador corregido a "admin".');
    } else {
      // Puede que ya esté bien o que no exista
      const { rows } = await client.query("SELECT rol FROM usuarios WHERE email = 'admin@empresa.com'");
      if (rows.length > 0) {
        console.log(`ℹ️  El usuario admin ya tiene rol: "${rows[0].rol}"`);
      } else {
        console.log('⚠️  No se encontró el usuario admin@empresa.com. Ejecuta seed.js primero.');
      }
    }
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    client.release();
    await pool.end();
  }
}

fix();
