import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X, Image, ZoomIn } from 'lucide-react';

const PrestamoForm = ({ tipo, prestamoSeleccionado, onClose, onSave }) => {
  // tipo: 'salida' | 'devolucion'
  const [formData, setFormData] = useState({
    id_activo: '',
    nombre_receptor: '',
    cedula_receptor: '',
    proyecto: '',
    fecha_retorno_estimada: '',
    observaciones_entrega: '',
    observaciones_devolucion: '',
    estado_equipo: 'Disponible',
  });
  const [imagen, setImagen]           = useState(null);
  const [imagenPreview, setImagenPreview] = useState(null);
  const [inventarioDisponible, setInventarioDisponible] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (tipo === 'salida') {
      axios.get('http://localhost:3001/api/inventario')
        .then(res => setInventarioDisponible(res.data.filter(i => i.estado === 'Disponible')))
        .catch(err => console.error('Error cargando inventario', err));
    }
  }, [tipo]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImagenChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImagen(file);
    setImagenPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const fd = new FormData();
      if (imagen) fd.append('imagen', imagen);

      if (tipo === 'salida') {
        fd.append('id_activo',              formData.id_activo);
        fd.append('nombre_receptor',         formData.nombre_receptor);
        fd.append('cedula_receptor',         formData.cedula_receptor);
        fd.append('proyecto',                formData.proyecto);
        fd.append('observaciones_entrega',   formData.observaciones_entrega);
        if (formData.fecha_retorno_estimada)
          fd.append('fecha_retorno_estimada', formData.fecha_retorno_estimada);

        await axios.post('http://localhost:3001/api/prestamos', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        fd.append('observaciones_devolucion', formData.observaciones_devolucion);
        fd.append('estado_equipo',            formData.estado_equipo);

        await axios.put(
          `http://localhost:3001/api/prestamos/${prestamoSeleccionado.id_prestamo}/devolucion`,
          fd, { headers: { 'Content-Type': 'multipart/form-data' } }
        );
      }
      onSave();
    } catch (err) {
      alert(err.response?.data?.error || 'Error al procesar la operación');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content fade-in" style={{ maxWidth: 520 }}>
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
                    <option key={i.id_activo} value={i.id_activo}>
                      {i.codigo} — {i.categoria_nombre} {i.modelo}
                    </option>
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
                <textarea rows="2" name="observaciones_entrega" value={formData.observaciones_entrega} onChange={handleChange} className="form-control" />
              </div>
            </>
          ) : (
            <>
              <p style={{ marginBottom: '1.5rem', lineHeight: 1.6 }}>
                Registrando devolución del equipo:<br />
                <strong>{prestamoSeleccionado.equipo_codigo} — {prestamoSeleccionado.equipo_modelo}</strong><br />
                <span className="text-muted">Prestado a: {prestamoSeleccionado.nombre_receptor}</span>
              </p>
              <div className="form-group">
                <label>Estado en que se recibe el equipo *</label>
                <select required name="estado_equipo" value={formData.estado_equipo} onChange={handleChange} className="form-control">
                  <option value="Disponible">Buen Estado (Disponible)</option>
                  <option value="En Reparación">Dañado (En Reparación)</option>
                  <option value="Dado de Baja">Pérdida / Totalmente Dañado (Baja)</option>
                </select>
              </div>
              <div className="form-group">
                <label>Observaciones de Devolución</label>
                <textarea rows="3" name="observaciones_devolucion" value={formData.observaciones_devolucion} onChange={handleChange} className="form-control" placeholder="Indique si hay rayones, golpes, etc." />
              </div>
            </>
          )}

          {/* ── Adjuntar imagen ── */}
          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Image size={16} /> {tipo === 'salida' ? 'Foto de entrega' : 'Foto del estado de recepción'} <span className="text-muted" style={{ fontWeight: 400 }}>(opcional)</span>
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImagenChange}
              className="form-control"
              style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}
            />
            {imagenPreview && (
              <div style={{ marginTop: '0.75rem', position: 'relative', display: 'inline-block' }}>
                <img
                  src={imagenPreview}
                  alt="Preview"
                  style={{ maxWidth: 220, maxHeight: 150, borderRadius: 10, objectFit: 'cover', border: '1px solid #e2e8f0' }}
                />
                <button
                  type="button"
                  onClick={() => { setImagen(null); setImagenPreview(null); }}
                  style={{ position: 'absolute', top: 4, right: 4, background: 'rgba(239,68,68,0.9)', border: 'none', borderRadius: '50%', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
            <button type="button" className="btn" onClick={onClose} style={{ background: '#f1f5f9' }}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Procesando...' : 'Confirmar Transacción'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PrestamoForm;
