import { useState, useEffect } from 'react';

const PrestamosView = () => {
  const [prestamos, setPrestamos] = useState([]);

  useEffect(() => {
    fetch('http://localhost:3001/api/prestamos')
      .then(res => res.json())
      .then(data => setPrestamos(data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="animate-fade-in">
      <h1>Registro de Préstamos</h1>
      <p>Historial y gestión de asignación de equipos a usuarios.</p>

      <div className="glass-panel" style={{ padding: '2rem', marginTop: '2rem' }}>
        {prestamos.length === 0 ? <p>No hay préstamos activos o en historial.</p> : (
           <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
           <thead>
             <tr style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}>
               <th style={{ padding: '1rem' }}>ID Préstamo</th>
               <th style={{ padding: '1rem' }}>Equipo</th>
               <th style={{ padding: '1rem' }}>Usuario</th>
               <th style={{ padding: '1rem' }}>Fecha Salida</th>
               <th style={{ padding: '1rem' }}>Devuelto</th>
             </tr>
           </thead>
           <tbody>
             {prestamos.map(p => (
               <tr key={p.id_prestamo} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                 <td style={{ padding: '1rem' }}>#{p.id_prestamo}</td>
                 <td style={{ padding: '1rem' }}>{p.modelo || 'Equipo'} ({p.activo_estado})</td>
                 <td style={{ padding: '1rem' }}>{p.usuario_nombre}</td>
                 <td style={{ padding: '1rem' }}>{new Date(p.fecha_salida).toLocaleDateString()}</td>
                 <td style={{ padding: '1rem' }}>
                    {p.fecha_retorno_real ? 
                      <span style={{ color: 'var(--success-color)' }}>Sí</span> : 
                      <span style={{ color: 'var(--warning-color)' }}>Pendiente</span>
                    }
                 </td>
               </tr>
             ))}
           </tbody>
         </table>
        )}
      </div>
    </div>
  );
};

export default PrestamosView;
