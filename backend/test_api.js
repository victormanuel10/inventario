require('dotenv').config();
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_key_123';

const token = jwt.sign(
  { id: 1, email: 'admin@empresa.com', rol: 'admin', nombre: 'Admin' },
  JWT_SECRET,
  { expiresIn: '12h' }
);

async function test() {
  try {
    console.log('Testing GET /api/usuarios');
    const resGet = await fetch('http://localhost:3001/api/usuarios', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log('GET STATUS:', resGet.status);
    const dataGet = await resGet.json();
    console.log('GET DATA:', dataGet.length, 'users');

    console.log('Testing POST /api/usuarios');
    const resPost = await fetch('http://localhost:3001/api/usuarios', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: 'Test', email: 'test@test.com', password: '123', rol: 'usuario', activo: true  })
    });
    console.log('POST STATUS:', resPost.status);
    const postData = await resPost.json();
    console.log('POST DATA:', postData);

  } catch(e) {
    console.error(e);
  }
}
test();
