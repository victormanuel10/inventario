import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X } from 'lucide-react';

const UsuarioForm = ({ usuarioEditar, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: '',
    rol: 'usuario',
    activo: true
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (usuarioEditar) {
      setFormData({
        nombre: usuarioEditar.nombre,
        email: usuarioEditar.email,
        password: '',
        rol: usuarioEditar.rol,
        activo: usuarioEditar.activo
      });
    }
  }, [usuarioEditar]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      if (usuarioEditar) {
        await axios.put(`http://localhost:3001/api/usuarios/${usuarioEditar.id_usuario}`, {
           rol: formData.rol,
           activo: formData.activo
        }, config);
      } else {
        await axios.post('http://localhost:3001/api/usuarios', formData, config);
      }
      onSave();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || 'Error al guardar el usuario');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay fade-in">
      <div className="modal-content">
        <div className="modal-header">
          <h2 style={{ fontSize: '1.5rem', marginBottom: 0 }}>{usuarioEditar ? 'Ajustes de Usuario' : 'Nuevo Usuario'}</h2>
          <button className="btn btn-close" onClick={onClose}><X size={24} /></button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nombre Completo</label>
            <input 
                type="text" 
                className="form-control" 
                value={formData.nombre}
                onChange={e => setFormData({...formData, nombre: e.target.value})}
                disabled={!!usuarioEditar}
                style={{ background: usuarioEditar ? '#f1f5f9' : 'white' }}
                required 
            />
          </div>

          <div className="form-group">
            <label>Correo Electrónico</label>
            <input 
                type="email" 
                className="form-control" 
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
                disabled={!!usuarioEditar}
                style={{ background: usuarioEditar ? '#f1f5f9' : 'white' }}
                required 
            />
          </div>

          {!usuarioEditar && (
            <div className="form-group">
                <label>Contraseña Temporal</label>
                <input 
                    type="password" 
                    className="form-control" 
                    value={formData.password}
                    onChange={e => setFormData({...formData, password: e.target.value})}
                    required 
                />
            </div>
          )}

          <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem' }}>
              <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                <label>Nivel de Acceso (Rol)</label>
                <select 
                    className="form-control" 
                    value={formData.rol}
                    onChange={e => setFormData({...formData, rol: e.target.value})}
                >
                    <option value="usuario">Usuario Estándar</option>
                    <option value="admin">Administrador</option>
                </select>
              </div>

              {usuarioEditar && (
              <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                <label>Estado de Cuenta</label>
                <select 
                    className="form-control" 
                    value={formData.activo}
                    onChange={e => setFormData({...formData, activo: e.target.value === 'true'})}
                    style={{ border: formData.activo ? '1px solid #10b981' : '1px solid #ef4444' }}
                >
                    <option value="true">Activa / Habilitada</option>
                    <option value="false">Deshabilitada</option>
                </select>
              </div>
              )}
          </div>

          {!usuarioEditar && (
              <p className="text-muted" style={{ fontSize: '0.85rem', marginBottom: '1.5rem', background: '#eff6ff', padding: '1rem', borderRadius: '8px' }}>
                  El nuevo usuario podrá acceder al sistema de inmediato utilizando la contraseña temporal asignada en este momento.
              </p>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1rem' }} disabled={loading}>
            {loading ? 'Procesando...' : (usuarioEditar ? 'Aplicar Cambios' : 'Registrar Cuenta')}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UsuarioForm;
