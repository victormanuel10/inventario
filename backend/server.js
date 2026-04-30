const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/categorias', require('./routes/categorias'));
app.use('/api/ubicaciones', require('./routes/ubicaciones'));
app.use('/api/usuarios', require('./routes/usuarios'));
app.use('/api/inventario', require('./routes/inventario'));
app.use('/api/prestamos', require('./routes/prestamos'));

app.get('/', (req, res) => {
  res.send('API de Inventario y Préstamos funcionando correctamente.');
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});
