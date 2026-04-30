import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Box, Tags, ArrowRightLeft, Settings } from 'lucide-react';

const Sidebar = () => {
  return (
    <aside style={{
      width: '260px',
      backgroundColor: 'var(--surface-color)',
      padding: '2rem 1rem',
      display: 'flex',
      flexDirection: 'column',
      borderRight: '1px solid rgba(255,255,255,0.05)',
      height: '100vh',
      position: 'sticky',
      top: 0
    }}>
      <div style={{ marginBottom: '3rem', paddingLeft: '1rem' }}>
        <h2 style={{ color: 'var(--primary-color)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Box size={24} />
          InventApp
        </h2>
        <p style={{ fontSize: '0.8rem', marginTop: '0.2rem' }}>Gestión Premium</p>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <NavLink to="/" className={({isActive}) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={20} /> Dashboard
        </NavLink>
        <NavLink to="/inventario" className={({isActive}) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Box size={20} /> Equipos y Enseres
        </NavLink>
        <NavLink to="/categorias" className={({isActive}) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Tags size={20} /> Categorías
        </NavLink>
        <NavLink to="/prestamos" className={({isActive}) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <ArrowRightLeft size={20} /> Préstamos
        </NavLink>
      </nav>

      <style>{`
        .sidebar-link {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 1rem;
          color: var(--text-secondary);
          text-decoration: none;
          border-radius: 8px;
          transition: var(--transition);
          font-weight: 500;
        }
        .sidebar-link:hover {
          background-color: var(--surface-hover);
          color: var(--text-primary);
        }
        .sidebar-link.active {
          background-color: rgba(59, 130, 246, 0.15);
          color: var(--primary-color);
          border-left: 3px solid var(--primary-color);
        }
      `}</style>
    </aside>
  );
};

export default Sidebar;
