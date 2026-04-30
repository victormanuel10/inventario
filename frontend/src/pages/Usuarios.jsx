import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Plus, Filter, Users, Edit2, ShieldAlert } from 'lucide-react';
import UsuarioForm from '../components/UsuarioForm';

const Usuarios = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRol, setFilterRol] = useState('Todos');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [usuarioEditar, setUsuarioEditar] = useState(null);
  
  const loadUsuarios = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:3001/api/usuarios', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsuarios(res.data);
    } catch (err) {
      console.error("Error al cargar usuarios:", err);
    }
  };

  useEffect(() => {
    loadUsuarios();
  }, []);

  const filteredData = usuarios.filter(item => {
    const matchSearch = (item.nombre + item.email).toLowerCase().includes(searchTerm.toLowerCase());
    const matchRol = filterRol === 'Todos' || item.rol === filterRol;
    return matchSearch && matchRol;
  });

  return (
    <div className="container fade-in">
      {/* Header and Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Administración de Usuarios</h1>
          <p className="text-muted" style={{ fontSize: '1.1rem' }}>Gestiona los niveles de acceso y habilitación del personal.</p>
        </div>
        <button className="btn btn-success" onClick={() => { setUsuarioEditar(null); setIsModalOpen(true); }}>
          <Plus size={20} /> Registrar Cuenta
        </button>
      </div>

      <div className="glass-panel" style={{ padding: '1.25rem 2rem', marginBottom: '3rem', display: 'flex', gap: '2rem', alignItems: 'center', background: 'white' }}>
        <div style={{ position: 'relative', flexGrow: 1, display: 'flex', alignItems: 'center' }}>
          <Search size={20} className="text-muted" style={{ position: 'absolute', left: '1.25rem', pointerEvents: 'none' }} />
          <input 
            type="text" 
            placeholder="Buscar por nombre o correo corporativo..." 
            className="form-control" 
            style={{ paddingLeft: '3rem', border: '1px solid #f1f5f9' }}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '280px' }}>
            <Filter size={20} className="text-muted"/>
            <select className="form-control" style={{ border: '1px solid #f1f5f9' }} value={filterRol} onChange={e => setFilterRol(e.target.value)}>
                <option value="Todos">Todos los Accesos</option>
                <option value="admin">Administradores</option>
                <option value="usuario">Usuarios Estándar</option>
            </select>
        </div>
      </div>

      {/* Lista / Tabla de Usuarios */}
      <div className="table-container fade-in">
        <table>
            <thead>
                <tr>
                    <th>Estado</th>
                    <th>Personal Autorizado</th>
                    <th>Nivel de Acceso</th>
                    <th>Fecha Ingreso</th>
                    <th style={{ textAlign: 'center' }}>Acciones</th>
                </tr>
            </thead>
            <tbody>
                {filteredData.map(u => (
                    <tr key={u.id_usuario} style={{ opacity: u.activo ? 1 : 0.6 }}>
                        <td>
                            {u.activo 
                                ? <span className="badge badge-success">Activa</span> 
                                : <span className="badge badge-danger">Inactiva</span>}
                        </td>
                        <td>
                            <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-main)' }}>{u.nombre}</div>
                            <div className="text-muted" style={{ fontSize: '0.85rem' }}>{u.email}</div>
                        </td>
                        <td>
                            {u.rol === 'admin' 
                                ? <span style={{ fontSize: '0.8rem', background: '#eff6ff', color: 'var(--accent-color)', padding: '0.2rem 0.6rem', borderRadius: '6px', fontWeight: '800' }}>ADMINISTRADOR</span>
                                : <span style={{ fontSize: '0.8rem', background: '#f8fafc', color: 'var(--text-muted)', padding: '0.2rem 0.6rem', borderRadius: '6px', fontWeight: '600' }}>ESTÁNDAR</span>
                            }
                        </td>
                        <td>
                            <div className="text-muted" style={{ fontSize: '0.85rem' }}>
                                Creado: {new Date(u.fecha_creacion).toLocaleDateString()}
                            </div>
                            <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>
                                Último Login: {u.ultimo_login ? new Date(u.ultimo_login).toLocaleDateString() : 'Nunca'}
                            </div>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                            <button 
                                className="btn" 
                                style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', background: '#f8fafc', color: 'var(--text-main)', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                                onClick={() => { setUsuarioEditar(u); setIsModalOpen(true); }}
                                title="Ajustar Permisos"
                            >
                                <Edit2 size={16} /> Ajustes
                            </button>
                        </td>
                    </tr>
                ))}
                {filteredData.length === 0 && (
                     <tr>
                        <td colSpan="5" style={{ textAlign: 'center', padding: '6rem' }}>
                            <div style={{ background: '#fef2f2', width: '64px', height: '64px', borderRadius: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                                <ShieldAlert size={32} style={{ color: '#ef4444' }} />
                            </div>
                            <h3 style={{ color: 'var(--text-main)', fontSize: '1.25rem' }}>Ningún Usuario Coincide</h3>
                            <p className="text-muted">Ajusta los filtros o asegúrate de que el personal existe.</p>
                        </td>
                     </tr>
                )}
            </tbody>
        </table>
      </div>

      {isModalOpen && (
        <UsuarioForm 
            usuarioEditar={usuarioEditar}
            onClose={() => setIsModalOpen(false)}
            onSave={() => { setIsModalOpen(false); loadUsuarios(); }}
        />
      )}
    </div>
  );
};

export default Usuarios;
