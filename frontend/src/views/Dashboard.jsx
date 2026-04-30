import { useState, useEffect } from 'react';
import { Box, CheckCircle, ArrowRightLeft } from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState({ total: 0, prestados: 0, disponibles: 0 });

  useEffect(() => {
    // Aquí cargaríamos datos reales de un endpoint dashboard, simularemos llamando a inventario
    fetch('http://localhost:3001/api/inventario')
      .then(res => res.json())
      .then(data => {
        if(Array.isArray(data)) {
           const prestados = data.filter(i => i.estado === 'Prestado').length;
           setStats({
            total: data.length,
            prestados,
            disponibles: data.length - prestados
           });
        }
      })
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="animate-fade-in">
      <h1>Panel General</h1>
      <p>Resumen del estado actual del inventario</p>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginTop: '2rem' }}>
        
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ padding: '1rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '12px', color: 'var(--primary-color)' }}>
            <Box size={32} />
          </div>
          <div>
            <h3 style={{ margin: 0, color: 'var(--text-secondary)' }}>Total Activos</h3>
            <p style={{ margin: 0, fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{stats.total}</p>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ padding: '1rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '12px', color: 'var(--success-color)' }}>
            <CheckCircle size={32} />
          </div>
          <div>
            <h3 style={{ margin: 0, color: 'var(--text-secondary)' }}>Disponibles</h3>
            <p style={{ margin: 0, fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{stats.disponibles}</p>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ padding: '1rem', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '12px', color: 'var(--warning-color)' }}>
            <ArrowRightLeft size={32} />
          </div>
          <div>
            <h3 style={{ margin: 0, color: 'var(--text-secondary)' }}>En Préstamo</h3>
            <p style={{ margin: 0, fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{stats.prestados}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
