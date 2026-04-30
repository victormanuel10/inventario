require('dotenv').config();
const { Client } = require('pg');

const client = new Client({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'INVENTARIO',
  password: process.env.DB_PASSWORD || 'admin',
  port: process.env.DB_PORT || 5432,
});

client.connect().then(() => {
  return client.query("UPDATE usuarios SET rol = 'admin' RETURNING *");
}).then((res) => {
  console.log('Update Complete:', res.rows);
  client.end();
}).catch(e => {
  console.error('Error:', e);
  client.end();
});
