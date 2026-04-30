const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const dbName = process.env.DB_NAME || 'INVENTARIO';

// Create a pool to connect to the default 'postgres' database
const poolPostgres = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: 'template1',
  password: process.env.DB_PASSWORD || '1234',
  port: process.env.DB_PORT || 5432,
});

async function initDB() {
  try {
    console.log(`Comprobando existencia de la base de datos ${dbName}...`);
    const dbRes = await poolPostgres.query(`SELECT datname FROM pg_catalog.pg_database WHERE datname = '${dbName}'`);
    if (dbRes.rowCount === 0) {
      console.log(`Creando base de datos ${dbName}...`);
      await poolPostgres.query(`CREATE DATABASE "${dbName}"`);
      console.log(`Base de datos ${dbName} creada.`);
    } else {
      console.log(`La base de datos ${dbName} ya existe.`);
    }
    await poolPostgres.end();

    console.log('Conectando a la nueva base de datos para correr el schema...');
    const poolApp = new Pool({
      user: process.env.DB_USER || 'postgres',
      host: process.env.DB_HOST || 'localhost',
      database: dbName,
      password: process.env.DB_PASSWORD || '1234',
      port: process.env.DB_PORT || 5432,
    });

    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
    await poolApp.query(schemaSql);
    console.log('Esquema de base de datos aplicado correctamente.');
    await poolApp.end();

    process.exit(0);

  } catch (err) {
    console.error('Error inicializando la base de datos:', err);
    process.exit(1);
  }
}

initDB();
