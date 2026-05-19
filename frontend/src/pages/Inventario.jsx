import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Plus, Filter, Trash2, Edit2, AlertCircle, Monitor, Download, Upload, Eye, X, History } from 'lucide-react';
import InventarioForm from '../components/InventarioForm';
import BulkImportModal from '../components/BulkImportModal';
import HistorialActivoModal from '../components/HistorialActivoModal';
import * as XLSX from 'xlsx';

const Inventario = () => {
  const [inventario, setInventario] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEstado, setFilterEstado] = useState('Todos');
  const [filterCategoria, setFilterCategoria] = useState('Todos');
  const [filterUbicacion, setFilterUbicacion] = useState('Todos');
  const [categorias, setCategorias] = useState([]);
  const [ubicaciones, setUbicaciones] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [activoEditar, setActivoEditar] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [historialActivo, setHistorialActivo] = useState(null);
  
  const loadInventario = async () => {
    try {
      const res = await axios.get('http://localhost:3001/api/inventario');
      setInventario(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadCatalogos = async () => {
    try {
      const [catsRes, ubsRes] = await Promise.all([
        axios.get('http://localhost:3001/api/categorias'),
        axios.get('http://localhost:3001/api/ubicaciones')
      ]);
      setCategorias(catsRes.data);
      setUbicaciones(ubsRes.data);
    } catch (err) {
      console.error("Error cargando catálogos", err);
    }
  };

  useEffect(() => {
    loadInventario();
    loadCatalogos();
  }, []);

  const handleDarDeBaja = async (id, estadoActual) => {
    if (estadoActual === 'Prestado') {
        alert("No se puede dar de baja un equipo que está prestado actualmente.");
        return;
    }
    if(window.confirm('¿Estás seguro de dar de baja este equipo?')) {
        try {
            await axios.delete(`http://localhost:3001/api/inventario/${id}`);
            loadInventario();
        } catch(e) {
            alert('Error al dar de baja');
        }
    }
  };

  const exportToExcel = () => {
    const dataToExport = filteredData.map(item => ({
      'Código': item.codigo,
      'Modelo/Equipo': item.modelo || item.categoria_nombre,
      'Categoría': item.categoria_nombre,
      'Estado': item.estado,
      'Ubicación': item.ubicacion_nombre,
      'Especificaciones': [item.tipo_equipo, item.procesador].filter(Boolean).join(' • ')
    }));
    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Inventario");
    XLSX.writeFile(workbook, "Inventario_Equipos.xlsx");
  };

  const getStatusBadge = (estado) => {
    switch (estado) {
      case 'Disponible': return <span className="badge badge-success">Disponible</span>;
      case 'Prestado': return <span className="badge badge-warning">Prestado</span>;
      default: return <span className="badge badge-danger">{estado}</span>;
    }
  };

  const filteredData = inventario.filter(item => {
    const matchSearch = (item.codigo + item.modelo + (item.categoria_nombre || '')).toLowerCase().includes(searchTerm.toLowerCase());
    const matchEstado = filterEstado === 'Todos' || item.estado === filterEstado;
    const matchCategoria = filterCategoria === 'Todos' || item.id_categoria.toString() === filterCategoria;
    const matchUbicacion = filterUbicacion === 'Todos' || item.id_ubicacion.toString() === filterUbicacion;
    return matchSearch && matchEstado && matchCategoria && matchUbicacion;
  });

  return (
    <div className="container fade-in">
      {/* Header and Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Inventario de Equipos</h1>
          <p className="text-muted" style={{ fontSize: '1.1rem' }}>Control total sobre el activo tecnológico de la empresa.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn" style={{ background: 'white', border: '1px solid #e2e8f0', color: 'var(--text-main)', boxShadow: 'var(--shadow-sm)' }} onClick={() => setIsBulkModalOpen(true)}>
              <Upload size={20} className="text-muted" /> Importar Masivo
            </button>
            <button className="btn" style={{ background: 'white', border: '1px solid #e2e8f0', color: 'var(--text-main)', boxShadow: 'var(--shadow-sm)' }} onClick={exportToExcel}>
              <Download size={20} className="text-muted" /> Exportar Excel
            </button>
            <button className="btn btn-success" onClick={() => { setActivoEditar(null); setIsModalOpen(true); }}>
              <Plus size={20} /> Nuevo Equipo
            </button>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '1.25rem 2rem', marginBottom: '3rem', display: 'flex', gap: '2rem', alignItems: 'center', background: 'white' }}>
        <div style={{ position: 'relative', flexGrow: 1, display: 'flex', alignItems: 'center' }}>
          <Search size={20} className="text-muted" style={{ position: 'absolute', left: '1.25rem', pointerEvents: 'none' }} />
          <input 
            type="text" 
            placeholder="Buscar por código, modelo, categoría..." 
            className="form-control" 
            style={{ paddingLeft: '3rem', border: '1px solid #f1f5f9' }}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '220px' }}>
            <Filter size={20} className="text-muted"/>
            <select className="form-control" style={{ border: '1px solid #f1f5f9' }} value={filterEstado} onChange={e => setFilterEstado(e.target.value)}>
                <option value="Todos">Todos los Estados</option>
                <option value="Disponible">Disponible</option>
                <option value="Prestado">Prestado</option>
                <option value="En Reparación">En Reparación</option>
                <option value="Dado de Baja">Dado de Baja</option>
            </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '220px' }}>
            <select className="form-control" style={{ border: '1px solid #f1f5f9' }} value={filterCategoria} onChange={e => setFilterCategoria(e.target.value)}>
                <option value="Todos">Categorías</option>
                {categorias.map(cat => (
                    <option key={cat.id_categoria} value={cat.id_categoria}>{cat.nombre}</option>
                ))}
            </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '220px' }}>
            <select className="form-control" style={{ border: '1px solid #f1f5f9' }} value={filterUbicacion} onChange={e => setFilterUbicacion(e.target.value)}>
                <option value="Todos">Ubicaciones</option>
                {ubicaciones.map(ub => (
                    <option key={ub.id_ubicacion} value={ub.id_ubicacion}>{ub.nombre}</option>
                ))}
            </select>
        </div>
      </div>

      {/* Lista / Tabla de Inventario */}
      <div className="table-container fade-in">
        <table>
            <thead>
                <tr>
                    <th>Estado</th>
                    <th>Identificación</th>
                    <th>Detalle/Modelo</th>
                    <th>Especificaciones</th>
                    <th style={{ textAlign: 'center' }}>Acciones</th>
                </tr>
            </thead>
            <tbody>
                {filteredData.map(item => (
                    <tr key={item.id_activo}>
                        <td>{getStatusBadge(item.estado)}</td>
                        <td>
                            <div style={{ fontSize: '0.8rem', fontWeight: '800', color: 'var(--accent-color)', background: '#eff6ff', padding: '0.2rem 0.6rem', borderRadius: '6px', display: 'inline-block', marginBottom: '0.25rem' }}>
                                {item.codigo}
                            </div>
                            <div className="text-muted" style={{ fontSize: '0.85rem' }}>{item.categoria_nombre}</div>
                        </td>
                        <td>
                            <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-main)' }}>
                                {item.modelo || 'N/A'}
                            </div>
                            <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                                Ubicación: <strong>{item.ubicacion_nombre}</strong>
                            </div>
                        </td>
                        <td>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                                {item.tipo_equipo && <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', background: '#f1f5f9', borderRadius: '4px', color: '#475569' }}>{item.tipo_equipo}</span>}
                                {item.procesador && <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', background: '#f1f5f9', borderRadius: '4px', color: '#475569' }}>{item.procesador}</span>}
                                {!item.tipo_equipo && !item.procesador && <span className="text-muted" style={{ fontSize: '0.8rem' }}>Sin detalles</span>}
                            </div>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                                {/* Historial de préstamos */}
                                <button
                                    className="btn"
                                    style={{ padding: '0.5rem', fontSize: '0.85rem', background: '#f5f3ff', color: '#7c3aed', border: '1px solid #ddd6fe', borderRadius: '8px' }}
                                    onClick={() => setHistorialActivo(item)}
                                    title="Ver historial de préstamos"
                                >
                                    <History size={16} />
                                </button>
                                {item.imagen_url && (
                                <button 
                                    className="btn" 
                                    style={{ padding: '0.5rem', fontSize: '0.85rem', background: '#eff6ff', color: 'var(--accent-color)', border: '1px solid #bfdbfe', borderRadius: '8px' }}
                                    onClick={() => setImagePreview(`http://localhost:3001${item.imagen_url}`)}
                                    title="Ver Imagen"
                                >
                                    <Eye size={16} />
                                </button>
                                )}
                                <button 
                                    className="btn" 
                                    style={{ padding: '0.5rem', fontSize: '0.85rem', background: '#f8fafc', color: 'var(--text-main)', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                                    onClick={() => { setActivoEditar(item); setIsModalOpen(true); }}
                                    title="Editar"
                                >
                                    <Edit2 size={16} />
                                </button>
                                {item.estado !== 'Dado de Baja' && (
                                <button 
                                    className="btn btn-danger" 
                                    style={{ padding: '0.5rem', borderRadius: '8px' }} 
                                    title="Dar de Baja"
                                    onClick={() => handleDarDeBaja(item.id_activo, item.estado)}
                                >
                                    <Trash2 size={16} />
                                </button>
                                )}
                            </div>
                        </td>
                    </tr>
                ))}
                {filteredData.length === 0 && (
                     <tr>
                        <td colSpan="5" style={{ textAlign: 'center', padding: '6rem' }}>
                            <div style={{ background: '#f8fafc', width: '64px', height: '64px', borderRadius: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                                <Search size={32} style={{ color: '#cbd5e1' }} />
                            </div>
                            <h3 style={{ color: 'var(--text-main)', fontSize: '1.25rem' }}>No se encontraron equipos</h3>
                            <p className="text-muted">Prueba ajustando los filtros o realiza una búsqueda diferente.</p>
                        </td>
                     </tr>
                )}
            </tbody>
        </table>
      </div>

      {isModalOpen && (
        <InventarioForm 
            activoEditar={activoEditar}
            onClose={() => setIsModalOpen(false)}
            onSave={() => { setIsModalOpen(false); loadInventario(); }}
        />
      )}

      {imagePreview && (
        <div className="modal-overlay fade-in" onClick={() => setImagePreview(null)}>
            <div className="modal-content" style={{ maxWidth: '600px', background: 'transparent', boxShadow: 'none', padding: 0 }} onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '1rem' }}>
                    <button className="btn btn-close" onClick={() => setImagePreview(null)} style={{ background: 'white', opacity: 1, borderRadius: '20px', padding: '0.5rem' }}><X size={24} /></button>
                </div>
                <img src={imagePreview} alt="Preview" style={{ width: '100%', borderRadius: '16px', objectFit: 'contain', maxHeight: '70vh', background: 'white' }} />
            </div>
        </div>
      )}

      {isBulkModalOpen && (
        <BulkImportModal 
            onClose={() => setIsBulkModalOpen(false)} 
            onSuccess={() => { setIsBulkModalOpen(false); loadInventario(); }} 
        />
      )}

      {historialActivo && (
        <HistorialActivoModal
            activo={historialActivo}
            onClose={() => setHistorialActivo(null)}
        />
      )}
    </div>
  );
};

export default Inventario;
