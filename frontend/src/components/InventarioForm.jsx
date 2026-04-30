import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X, Upload } from 'lucide-react';

const InventarioForm = ({ activoEditar, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    codigo: '',
    id_categoria: '',
    id_ubicacion: '',
    modelo: '',
    condicion: 'Nuevo',
    estado: 'Disponible',
    descripcion: '',
    tipo_equipo: '',
    procesador: '',
    memoria_ram: '',
    almacenamiento: ''
  });
  
  const [imagen, setImagen] = useState(null);
  const [categorias, setCategorias] = useState([]);
  const [ubicaciones, setUbicaciones] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Cargar catálogos
    const fetchData = async () => {
      try {
        const [catsRes, ubsRes] = await Promise.all([
          axios.get('http://localhost:3001/api/categorias'),
          axios.get('http://localhost:3001/api/ubicaciones')
        ]);
        setCategorias(catsRes.data);
        setUbicaciones(ubsRes.data);

        if(activoEditar) {
          setFormData({
            codigo: activoEditar.codigo || '',
            id_categoria: activoEditar.id_categoria || '',
            id_ubicacion: activoEditar.id_ubicacion || '',
            modelo: activoEditar.modelo || '',
            condicion: activoEditar.condicion || 'Nuevo',
            estado: activoEditar.estado || 'Disponible',
            descripcion: activoEditar.descripcion || '',
            tipo_equipo: activoEditar.tipo_equipo || '',
            procesador: activoEditar.procesador || '',
            memoria_ram: activoEditar.memoria_ram || '',
            almacenamiento: activoEditar.almacenamiento || ''
          });
        } else if (catsRes.data.length > 0 && ubsRes.data.length > 0) {
            // Default selection
            setFormData(prev => ({...prev, id_categoria: catsRes.data[0].id_categoria, id_ubicacion: ubsRes.data[0].id_ubicacion}));
        }
      } catch (err) {
        console.error("Error al cargar datos", err);
      }
    };
    fetchData();
  }, [activoEditar]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    setImagen(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const data = new FormData();
    for (const key in formData) {
      if(formData[key]) data.append(key, formData[key]);
    }
    if (imagen) {
      data.append('imagen', imagen);
    }

    try {
      if (activoEditar && activoEditar.id_activo) {
        await axios.put(`http://localhost:3001/api/inventario/${activoEditar.id_activo}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await axios.post('http://localhost:3001/api/inventario', data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }
      onSave(); // Refresh data
    } catch (err) {
      alert(err.response?.data?.error || 'Error al guardar el equipo');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content fade-in">
        <div className="modal-header">
          <h2>{activoEditar ? 'Editar Equipo' : 'Registrar Nuevo Equipo'}</h2>
          <button className="btn-close" onClick={onClose}><X size={24} /></button>
        </div>
        
        <form onSubmit={handleSubmit} className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
          {/* Col 1: Datos Básicos */}
          <div>
            <div className="form-group">
                <label>Código Interno / Placa *</label>
                <input required type="text" name="codigo" value={formData.codigo} onChange={handleChange} className="form-control" />
            </div>
            <div className="form-group">
                <label>Categoría *</label>
                <select required name="id_categoria" value={formData.id_categoria} onChange={handleChange} className="form-control">
                  <option value="">Seleccione...</option>
                  {categorias.map(c => <option key={c.id_categoria} value={c.id_categoria}>{c.nombre}</option>)}
                </select>
            </div>
            <div className="form-group">
                <label>Modelo</label>
                <input type="text" name="modelo" value={formData.modelo} onChange={handleChange} className="form-control" />
            </div>
            <div className="form-group">
                <label>Ubicación Física *</label>
                <select required name="id_ubicacion" value={formData.id_ubicacion} onChange={handleChange} className="form-control">
                  <option value="">Seleccione...</option>
                  {ubicaciones.map(u => <option key={u.id_ubicacion} value={u.id_ubicacion}>{u.nombre}</option>)}
                </select>
            </div>
            <div className="grid">
              <div className="form-group">
                  <label>Condición *</label>
                  <select required name="condicion" value={formData.condicion} onChange={handleChange} className="form-control">
                    <option value="Nuevo">Nuevo</option>
                    <option value="Usado">Usado</option>
                    <option value="Reparado">Reparado</option>
                  </select>
              </div>
              <div className="form-group" style={{ display: activoEditar ? 'block' : 'none' }}>
                  <label>Estado</label>
                  <select name="estado" value={formData.estado} onChange={handleChange} className="form-control" disabled={formData.estado === 'Prestado'}>
                    <option value="Disponible">Disponible</option>
                    <option value="Prestado">Prestado</option>
                    <option value="En Reparación">En Reparación</option>
                  </select>
              </div>
            </div>
            <div className="form-group">
                <label>Foto Recomendada</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <label className="btn" style={{ background: 'rgba(255,255,255,0.1)' }}>
                        <Upload size={18} /> Subir Imagen
                        <input type="file" style={{ display: 'none' }} accept="image/*" onChange={handleImageChange} />
                    </label>
                    <span className="text-muted" style={{ fontSize: '14px' }}>
                       {imagen ? imagen.name : (activoEditar?.imagen_url ? 'Imagen actual existente' : 'Ninguna')}
                    </span>
                </div>
            </div>
          </div>
          
          {/* Col 2: Especificaciones y Otros */}
          <div>
            <div className="form-group">
                <label>Tipo de Equipo (Especificación)</label>
                <input type="text" name="tipo_equipo" placeholder="Ej: Laptop, All-in-One..." value={formData.tipo_equipo} onChange={handleChange} className="form-control" />
            </div>
            <div className="form-group">
                <label>Procesador</label>
                <input type="text" name="procesador" value={formData.procesador} onChange={handleChange} className="form-control" />
            </div>
            <div className="grid">
                <div className="form-group">
                    <label>Memoria RAM</label>
                    <input type="text" name="memoria_ram" placeholder="16GB" value={formData.memoria_ram} onChange={handleChange} className="form-control" />
                </div>
                <div className="form-group">
                    <label>Almacenamiento</label>
                    <input type="text" name="almacenamiento" placeholder="512 SSD" value={formData.almacenamiento} onChange={handleChange} className="form-control" />
                </div>
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Observaciones / Descripción</label>
                <textarea rows="4" name="descripcion" value={formData.descripcion} onChange={handleChange} className="form-control"></textarea>
            </div>
            
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
                <button type="button" className="btn" onClick={onClose} style={{ background: 'rgba(255,255,255,0.1)' }}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Guardando...' : 'Guardar Datos'}
                </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default InventarioForm;
