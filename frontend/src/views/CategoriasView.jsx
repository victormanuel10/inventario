import { useState, useEffect } from 'react';

const CategoriasView = () => {
  const [categorias, setCategorias] = useState([]);
  
  useEffect(() => {
    fetch('http://localhost:3001/api/categorias')
      .then(res => res.json())
      .then(data => setCategorias(data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="animate-fade-in">
      <h1>Categorías</h1>
      <p>Administra las categorías y tipos de equipos del inventario.</p>

      <div className="glass-panel" style={{ padding: '2rem', marginTop: '2rem' }}>
        {categorias.length === 0 ? <p>No hay categorías registradas.</p> : (
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {categorias.map(cat => (
              <li key={cat.id_categoria} style={{ padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                {cat.id_categoria} - {cat.nombre}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default CategoriasView;
