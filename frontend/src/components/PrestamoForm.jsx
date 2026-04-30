import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X } from 'lucide-react';

const PrestamoForm = ({ tipo, prestamoSeleccionado, onClose, onSave }) => {
  // tipo puede ser 'salida' o 'devolucion'
  const [formData, setFormData] = useState({
    id_activo: '',
    nombre_receptor: '',
    cedula_receptor: '',
    proyecto: '',
    fecha_retorno_estimada: '',
    observaciones_entrega: '',
    // campos para devolucion
    observaciones_devolucion: '',
    estado_equipo: 'Disponible'
  });
  
  const [inventarioDisponible, setInventarioDisponible] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (tipo === 'salida') {
        const fetchInventario = async () => {
            try {
                const res = await axios.get('http://localhost:3001/api/inventario');
                setInventarioDisponible(res.data.filter(i => i.estado === 'Disponible'));
            } catch (err) {
                console.error("Error cargando inventario", err);
            }
        };
        fetchInventario();
    }
  }, [tipo]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (tipo === 'salida') {
        await axios.post('http://localhost:3001/api/prestamos', {
            id_activo: formData.id_activo,
            nombre_receptor: formData.nombre_receptor,
            cedula_receptor: formData.cedula_receptor,
            proyecto: formData.proyecto,
            fecha_retorno_estimada: formData.fecha_retorno_estimada || null,
            observaciones_entrega: formData.observaciones_entrega
        });
      } else {
        // Devolución
        await axios.put(`http://localhost:3001/api/prestamos/${prestamoSeleccionado.id_prestamo}/devolucion`, {
            observaciones_devolucion: formData.observaciones_devolucion,
            estado_equipo: formData.estado_equipo
        });
      }
      onSave();
    } catch (err) {
      alert(err.response?.data?.error || 'Error al procesar la operación');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content fade-in" style={{ maxWidth: '500px' }}>
        <div className="modal-header">
          <h2>{tipo === 'salida' ? 'Registrar Salida de Equipo' : 'Registrar Devolución'}</h2>
          <button className="btn-close" onClick={onClose}><X size={24} /></button>
        </div>
        
        <form onSubmit={handleSubmit}>
          {tipo === 'salida' ? (
              <>
                 <div className="form-group">
                    <label>Equipo a Prestar *</label>
                    <select required name="id_activo" value={formData.id_activo} onChange={handleChange} className="form-control">
                        <option value="">Seleccione inventario disponible...</option>
                        {inventarioDisponible.map(i => (
                            <option key={i.id_activo} value={i.id_activo}>{i.codigo} - {i.categoria_nombre} {i.modelo}</option>
                        ))}
                    </select>
                 </div>
                 <div className="form-group">
                    <label>Nombre del Receptor *</label>
                    <input required type="text" name="nombre_receptor" value={formData.nombre_receptor} onChange={handleChange} className="form-control" />
                 </div>
                 <div className="grid">
                     <div className="form-group">
                        <label>Cédula *</label>
                        <input required type="text" name="cedula_receptor" value={formData.cedula_receptor} onChange={handleChange} className="form-control" />
                     </div>
                     <div className="form-group">
                        <label>Proyecto / C.C. *</label>
                        <input required type="text" name="proyecto" value={formData.proyecto} onChange={handleChange} className="form-control" />
                     </div>
                 </div>
                 <div className="form-group">
                    <label>Fecha Estimada de Retorno</label>
                    <input type="date" name="fecha_retorno_estimada" value={formData.fecha_retorno_estimada} onChange={handleChange} className="form-control" />
                 </div>
                 <div className="form-group">
                    <label>Observaciones de Entrega</label>
                    <textarea rows="3" name="observaciones_entrega" value={formData.observaciones_entrega} onChange={handleChange} className="form-control"></textarea>
                 </div>
              </>
          ) : (
              <>
                 <p style={{ marginBottom: '1.5rem' }}>
                    Registrando devolución del equipo: <br/>
                    <strong>{prestamoSeleccionado.equipo_codigo} - {prestamoSeleccionado.equipo_modelo}</strong><br/>
                    <span className="text-muted">Prestado a: {prestamoSeleccionado.nombre_receptor}</span>
                 </p>

                 <div className="form-group">
                    <label>Estado en que se recibe el equipo *</label>
                    <select required name="estado_equipo" value={formData.estado_equipo} onChange={handleChange} className="form-control">
                        <option value="Disponible">Buen Estado (Disponible)</option>
                        <option value="En Reparación">Dañado (En Reparación)</option>
                        <option value="Dado de Baja">Pérdida/Totalmente Dañado (Baja)</option>
                    </select>
                 </div>

                 <div className="form-group">
                    <label>Observaciones de Devolución</label>
                    <textarea rows="4" name="observaciones_devolucion" value={formData.observaciones_devolucion} onChange={handleChange} className="form-control" placeholder="Indique si hay rayones, golpes, etc."></textarea>
                 </div>
              </>
          )}
          
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
              <button type="button" className="btn" onClick={onClose} style={{ background: 'rgba(255,255,255,0.1)' }}>Cancelar</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Procesando...' : 'Confirmar Transacción'}
              </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PrestamoForm;
