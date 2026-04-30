import React, { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Monitor, Lock, Mail } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { setAuthData } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:3001/api/usuarios/login', {
        email,
        password
      });
      setAuthData(response.data);
      navigate('/');
    } catch (err) {
      if (err.response && err.response.data.error) {
        setError(err.response.data.error);
      } else {
        setError('Error conectando al servidor');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: '100vh',
      background: 'radial-gradient(circle at top right, #e0f2fe 0%, #f8fafc 100%)'
    }}>
      <div className="glass-panel fade-in" style={{ 
        width: '100%', 
        maxWidth: '450px', 
        padding: '3.5rem',
        background: 'rgba(255, 255, 255, 0.9)',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.08)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <img 
            src="/logo-Btf30g-Q.jpg" 
            alt="Logo" 
            style={{ 
              width: '80px', 
              height: '80px', 
              borderRadius: '20px', 
              objectFit: 'cover',
              margin: '0 auto 1.5rem',
              display: 'block',
              boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)' 
            }} 
          />
          <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.5rem', color: 'var(--text-main)' }}>Inventario</h1>
          <p className="text-muted" style={{ fontWeight: '500' }}>Inicia sesión para continuar</p>
        </div>

        {error && (
            <div style={{ 
                background: '#fef2f2', 
                color: '#991b1b', 
                padding: '1rem', 
                borderRadius: '12px', 
                marginBottom: '1.5rem', 
                fontSize: '0.875rem', 
                fontWeight: '600',
                textAlign: 'center',
                border: '1px solid #fee2e2'
            }}>
                {error}
            </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Correo Corporativo</label>
            <div style={{ position: 'relative' }}>
              <Mail className="text-muted" size={20} style={{ position: 'absolute', top: '14px', left: '1.25rem', opacity: 0.5 }} />
              <input 
                type="email" 
                className="form-control" 
                placeholder="usuario@empresa.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{ paddingLeft: '3.25rem', background: '#f8fafc' }}
              />
            </div>
          </div>
          
          <div className="form-group" style={{ marginBottom: '2.5rem' }}>
            <label style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Contraseña</label>
            <div style={{ position: 'relative' }}>
              <Lock className="text-muted" size={20} style={{ position: 'absolute', top: '14px', left: '1.25rem', opacity: 0.5 }} />
              <input 
                type="password" 
                className="form-control" 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ paddingLeft: '3.25rem', background: '#f8fafc' }}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1rem', fontSize: '1.1rem' }} disabled={loading}>
            {loading ? 'Validando...' : 'Acceder al Sistema'}
          </button>
        </form>
        
        <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
            <p className="text-muted" style={{ fontSize: '0.85rem' }}>
                ¿Olvidaste tu contraseña? <span style={{ color: 'var(--accent-color)', fontWeight: '700', cursor: 'pointer' }}>Contactar TI</span>
            </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
