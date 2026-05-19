import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Plus, Filter, CornerDownLeft, AlertCircle, Clock, Download, History, ImageIcon } from 'lucide-react';
import PrestamoForm from '../components/PrestamoForm';
import HistorialPrestamoModal from '../components/HistorialPrestamoModal';
import * as XLSX from 'xlsx';

const Prestamos = () => {
  const [prestamos, setPrestamos]   = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEstado, setFilterEstado] = useState('Activos');
  const [modalConfig, setModalConfig]   = useState({ isOpen: false, tipo: 'salida', prestamoSeleccionado: null });
  const [historialPrestamo, setHistorialPrestamo] = useState(null); // préstamo cuyo historial se muestra

  const loadPrestamos = async () => {
    try {
      const res = await axios.get('http://localhost:3001/api/prestamos');
      setPrestamos(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { loadPrestamos(); }, []);

  const openDevolucionModal = (prestamo) =>
    setModalConfig({ isOpen: true, tipo: 'devolucion', prestamoSeleccionado: prestamo });

  const exportToExcel = () => {
    const dataToExport = filteredData.map(p => ({
      'Estado':           p.fecha_retorno_real ? 'Devuelto' : 'En Préstamo',
      'Código Equipo':    p.equipo_codigo,
      'Modelo Equipo':    p.equipo_modelo,
      'Receptor':         p.nombre_receptor,
      'Cédula':           p.cedula_receptor,
      'Proyecto':         p.proyecto,
      'Fecha Salida':     p.fecha_salida            ? new Date(p.fecha_salida).toLocaleDateString()            : '',
      'Retorno Estimado': p.fecha_retorno_estimada   ? new Date(p.fecha_retorno_estimada).toLocaleDateString() : '',
      'Retorno Real':     p.fecha_retorno_real       ? new Date(p.fecha_retorno_real).toLocaleDateString()      : '',
      'Operador':         p.operador_nombre,
      'Observaciones':    p.observaciones_entrega || '',
    }));
    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook  = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Préstamos');
    XLSX.writeFile(workbook, 'Historial_Prestamos.xlsx');
  };

  const filteredData = prestamos.filter(item => {
    const term = searchTerm.toLowerCase();
    const matchSearch = (item.equipo_codigo + item.equipo_modelo + item.nombre_receptor + item.proyecto)
      .toLowerCase().includes(term);
    const isActivo = item.fecha_retorno_real === null;
    let matchEstado = true;
    if (filterEstado === 'Activos')    matchEstado = isActivo;
    if (filterEstado === 'Devueltos')  matchEstado = !isActivo;
    return matchSearch && matchEstado;
  });

  return (
    <div className="container fade-in">
      {/* ── Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Gestión de Préstamos</h1>
          <p className="text-muted" style={{ fontSize: '1.1rem' }}>Seguimiento en tiempo real de equipos asignados a proyectos.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            className="btn"
            style={{ background: 'white', border: '1px solid #e2e8f0', color: 'var(--text-main)', boxShadow: 'var(--shadow-sm)' }}
            onClick={exportToExcel}
          >
            <Download size={20} className="text-muted" /> Exportar Excel
          </button>
          <button
            className="btn btn-primary"
            onClick={() => setModalConfig({ isOpen: true, tipo: 'salida', prestamoSeleccionado: null })}
          >
            <Plus size={20} /> Registrar Préstamo
          </button>
        </div>
      </div>

      {/* ── Filtros ── */}
      <div className="glass-panel" style={{ padding: '1.25rem 2rem', marginBottom: '3rem', display: 'flex', gap: '2rem', alignItems: 'center', background: 'white' }}>
        <div style={{ position: 'relative', flexGrow: 1, display: 'flex', alignItems: 'center' }}>
          <Search size={20} className="text-muted" style={{ position: 'absolute', left: '1.25rem', pointerEvents: 'none' }} />
          <input
            type="text"
            placeholder="Buscar por equipo, receptor, proyecto..."
            className="form-control"
            style={{ paddingLeft: '3rem', border: '1px solid #f1f5f9' }}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: 280 }}>
          <Filter size={20} className="text-muted" />
          <select className="form-control" style={{ border: '1px solid #f1f5f9' }} value={filterEstado} onChange={e => setFilterEstado(e.target.value)}>
            <option value="Todos">Todos los Registros</option>
            <option value="Activos">Préstamos Activos</option>
            <option value="Devueltos">Equipos Devueltos</option>
          </select>
        </div>
      </div>

      {/* ── Tabla ── */}
      <div className="table-container fade-in">
        <table>
          <thead>
            <tr>
              <th>Estado</th>
              <th>Equipo</th>
              <th>Receptor y Proyecto</th>
              <th>Cronología</th>
              <th>Operador</th>
              <th style={{ textAlign: 'center' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.map(p => {
              const isDevuelto = p.fecha_retorno_real !== null;
              const tieneImagen = p.imagen_url || p.imagen_devolucion_url;
              return (
                <tr key={p.id_prestamo}>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                      {isDevuelto
                        ? <span className="badge badge-success">Devuelto</span>
                        : <span className="badge badge-warning">Activo</span>}
                      {tieneImagen && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.7rem', color: '#2563eb', background: '#eff6ff', padding: '0.15rem 0.5rem', borderRadius: 6, fontWeight: 600 }}>
                          <ImageIcon size={10} /> Foto
                        </span>
                      )}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-main)' }}>{p.equipo_modelo}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--accent-color)', fontWeight: 800 }}>{p.equipo_codigo}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{p.nombre_receptor}</div>
                    <div className="text-muted" style={{ fontSize: '0.85rem' }}>Proyecto: <span style={{ color: 'var(--text-main)', fontWeight: 500 }}>{p.proyecto}</span></div>
                  </td>
                  <td style={{ fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <span className="text-muted" style={{ minWidth: 45 }}>Salida:</span>
                      <span style={{ fontWeight: 600 }}>{new Date(p.fecha_salida).toLocaleDateString()}</span>
                    </div>
                    {p.fecha_retorno_estimada && !isDevuelto && (
                      <div style={{ display: 'flex', gap: '0.5rem', color: '#854d0e' }}>
                        <span style={{ minWidth: 45 }}>Estim:</span>
                        <span style={{ fontWeight: 600 }}>{new Date(p.fecha_retorno_estimada).toLocaleDateString()}</span>
                      </div>
                    )}
                    {isDevuelto && (
                      <div style={{ display: 'flex', gap: '0.5rem', color: '#166534' }}>
                        <span style={{ minWidth: 45 }}>Retor:</span>
                        <span style={{ fontWeight: 600 }}>{new Date(p.fecha_retorno_real).toLocaleDateString()}</span>
                      </div>
                    )}
                  </td>
                  <td>
                    <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>{p.operador_nombre}</div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                      {/* Botón Historial */}
                      <button
                        className="btn"
                        style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem', borderRadius: 8, background: '#f5f3ff', color: '#7c3aed', border: '1px solid #ddd6fe', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                        onClick={() => setHistorialPrestamo(p)}
                        title="Ver historial"
                      >
                        <History size={15} /> Historial
                      </button>

                      {/* Botón Devolver */}
                      {!isDevuelto ? (
                        <button
                          className="btn btn-primary"
                          style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem', borderRadius: 8 }}
                          onClick={() => openDevolucionModal(p)}
                        >
                          <CornerDownLeft size={15} /> Devolver
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: '#94a3b8', background: '#f8fafc', padding: '0.25rem 0.75rem', borderRadius: 6 }}>
                          <Clock size={14} /> Finalizado
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}

            {filteredData.length === 0 && (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '6rem' }}>
                  <div style={{ background: '#f8fafc', width: 64, height: 64, borderRadius: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                    <AlertCircle size={32} style={{ color: '#cbd5e1' }} />
                  </div>
                  <h3 style={{ color: 'var(--text-main)', fontSize: '1.25rem' }}>No hay registros que coincidan</h3>
                  <p className="text-muted">Ajusta los filtros para ver más resultados.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ── Modales ── */}
      {modalConfig.isOpen && (
        <PrestamoForm
          tipo={modalConfig.tipo}
          prestamoSeleccionado={modalConfig.prestamoSeleccionado}
          onClose={() => setModalConfig({ ...modalConfig, isOpen: false })}
          onSave={() => { setModalConfig({ ...modalConfig, isOpen: false }); loadPrestamos(); }}
        />
      )}

      {historialPrestamo && (
        <HistorialPrestamoModal
          prestamo={historialPrestamo}
          onClose={() => setHistorialPrestamo(null)}
        />
      )}
    </div>
  );
};

export default Prestamos;
