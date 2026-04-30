import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LogOut, Monitor, RefreshCcw } from 'lucide-react';

// Import Pages (a crear luego)
import Login from './pages/Login';
import Inventario from './pages/Inventario';
import Prestamos from './pages/Prestamos';
import Usuarios from './pages/Usuarios';

// Componente Layout para Navbar
const Layout = ({ children }) => {
  const { logout, user } = React.useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <nav className="navbar">
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.75rem', 
          fontWeight: '800', 
          fontSize: '1.5rem',
          color: 'var(--text-main)',
          letterSpacing: '-0.025em'
        }}>
          <img 
            src="/logo-Btf30g-Q.jpg" 
            alt="Logo" 
            style={{ 
              width: '40px', 
              height: '40px', 
              borderRadius: '12px', 
              objectFit: 'cover',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)' 
            }} 
          />
          Inventario
        </div>
        
        <div className="nav-links">
          <Link to="/" className={location.pathname === '/' ? 'active' : ''}>Inventario</Link>
          <Link to="/prestamos" className={location.pathname === '/prestamos' ? 'active' : ''}>Préstamos</Link>
          {user?.rol === 'admin' && (
            <Link to="/usuarios" className={location.pathname === '/usuarios' ? 'active' : ''}>Usuarios</Link>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ textAlign: 'right', display: 'none', md: 'block' }}>
            <p style={{ fontSize: '0.875rem', fontWeight: '700', color: 'var(--text-main)', margin: 0 }}>{user?.nombre}</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0, textTransform: 'capitalize' }}>{user?.rol || 'Usuario'}</p>
          </div>
          <button onClick={handleLogout} className="btn-close" title="Cerrar Sesión" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <LogOut size={18} />
          </button>
        </div>
      </nav>
      <main style={{ flex: 1 }}>
        {children}
      </main>
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          {/* Rutas Protegidas */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Layout><Inventario /></Layout>} />
            <Route path="/prestamos" element={<Layout><Prestamos /></Layout>} />
            <Route path="/usuarios" element={<Layout><Usuarios /></Layout>} />
          </Route>
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
