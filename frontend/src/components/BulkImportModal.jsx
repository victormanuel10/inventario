import React, { useState } from 'react';
import axios from 'axios';
import { X, UploadCloud, Download, Image as ImageIcon } from 'lucide-react';
import * as XLSX from 'xlsx';

const BulkImportModal = ({ onClose, onSuccess }) => {
  const [excelFile, setExcelFile] = useState(null);
  const [imagenes, setImagenes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const downloadTemplate = () => {
    const templateData = [
      {
        codigo: 'PC-001',
        categoria_nombre: 'Laptops',
        ubicacion_nombre: 'Oficina Principal - Sede Central',
        modelo: 'Dell Latitude 5420',
        condicion: 'Nuevo',
        estado: 'Disponible',
        descripcion: 'Asignado a ventas',
        tipo_equipo: 'Laptop',
        procesador: 'Intel Core i5',
        memoria_ram: '16GB',
        almacenamiento: '512GB SSD',
        nombre_imagen: 'pc001.jpg'
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Plantilla");
    XLSX.writeFile(workbook, "Plantilla_Importacion.xlsx");
  };

  const handleExcelChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setExcelFile(e.target.files[0]);
    }
  };

  const handleImagesChange = (e) => {
    if (e.target.files) {
      setImagenes(Array.from(e.target.files));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!excelFile) {
      setError('Por favor, selecciona un archivo Excel.');
      return;
    }
    
    setError('');
    setLoading(true);

    const formData = new FormData();
    formData.append('excel', excelFile);
    
    // Add images
    imagenes.forEach(img => {
      formData.append('imagenes', img);
    });

    try {
      const response = await axios.post('http://localhost:3001/api/inventario/bulk', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      alert(response.data.message || 'Carga exitosa');
      onSuccess();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Sucedió un error al realizar la importación masiva. Revisa los datos.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay fade-in">
      <div className="modal-content" style={{ maxWidth: '600px' }}>
        <div className="modal-header">
          <h2>Carga Masiva de Equipos</h2>
          <button className="btn-close" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        {error && (
            <div style={{
                background: '#fef2f2', 
                color: '#991b1b', 
                padding: '1rem', 
                borderRadius: '8px', 
                marginBottom: '1.5rem', 
                fontSize: '0.875rem', 
                border: '1px solid #fee2e2'
            }}>
                {error}
            </div>
        )}

        <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '1rem', borderRadius: '8px' }}>
            <div>
                <p style={{ fontWeight: '600', marginBottom: '0.25rem' }}>Paso 1: Descargar Plantilla</p>
                <p className="text-muted" style={{ fontSize: '0.85rem' }}>Usa este formato Excel para registrar tus equipos.</p>
            </div>
            <button type="button" className="btn" style={{ background: 'white', border: '1px solid #cbd5e1' }} onClick={downloadTemplate}>
                <Download size={18} className="text-muted" style={{ marginRight: '0.5rem' }} /> Obtener Plantilla
            </button>
        </div>

        <form onSubmit={handleSubmit}>
            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label style={{ fontWeight: '600' }}>Paso 2: Subir Archivo Excel *</label>
                <div style={{ border: '2px dashed #cbd5e1', padding: '2rem', textAlign: 'center', borderRadius: '8px', background: '#f8fafc', cursor: 'pointer', position: 'relative' }}>
                    <UploadCloud size={32} className="text-muted" style={{ marginBottom: '0.5rem' }} />
                    <p style={{ margin: 0, fontWeight: '500' }}>{excelFile ? excelFile.name : 'Haz clic o arrastra tu archivo .xlsx'}</p>
                    <input type="file" accept=".xlsx, .xls" onChange={handleExcelChange} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }} />
                </div>
            </div>

            <div className="form-group">
                <label style={{ fontWeight: '600' }}>Paso 3: Subir Fotos (Opcional)</label>
                <p className="text-muted" style={{ fontSize: '0.8rem', marginBottom: '0.5rem' }}>
                    Asegúrate de que los nombres de los archivos coincidan exactamente con la columna "nombre_imagen" de tu Excel.
                </p>
                <div style={{ border: '2px dashed #cbd5e1', padding: '1.5rem', textAlign: 'center', borderRadius: '8px', background: '#f8fafc', position: 'relative', cursor: 'pointer' }}>
                    <ImageIcon size={24} className="text-muted" style={{ marginBottom: '0.5rem' }} />
                    <p style={{ margin: 0, fontSize: '0.9rem' }}>{imagenes.length > 0 ? `${imagenes.length} imágenes seleccionadas` : 'Haz clic para seleccionar imágenes'}</p>
                    <input type="file" multiple accept="image/*" onChange={handleImagesChange} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }} />
                </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
                <button type="button" className="btn" onClick={onClose} style={{ background: 'rgba(255,255,255,0.1)' }}>
                    Cancelar
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Procesando...' : 'Iniciar Importación'}
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default BulkImportModal;
