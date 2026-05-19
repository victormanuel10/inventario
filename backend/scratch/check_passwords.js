const { Client } = require('pg');

const passwords = ['admin', 'postgres', '1234', '123456', 'root', '', 'password', '12345', 'admin1'];

async function testPasswords() {
  for (const pwd of passwords) {
    console.log(`Probando contraseña: "${pwd}"...`);
    const client = new Client({
      user: 'postgres',
      host: 'localhost',
      database: 'postgres', // Usamos la DB por defecto 'postgres'
      password: pwd,
      port: 5432,
    });

    try {
      await client.connect();
      console.log(`¡ÉXITO! La contraseña correcta es: "${pwd}"`);
      await client.end();
      return;
    } catch (err) {
      console.log(`Falló: ${err.message}`);
    }
  }
  console.log('Ninguna contraseña común funcionó.');
}

testPasswords();
