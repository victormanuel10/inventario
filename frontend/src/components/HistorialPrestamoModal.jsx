import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { X, Clock, Package, CornerDownLeft, StickyNote, Image, Send, ZoomIn, ChevronDown } from 'lucide-react';

const ACCION_CONFIG = {
  'Salida Registrada':     { color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', icon: Package },
  'Devolución Registrada': { color: '#10b981', bg: '#f0fdf4', border: '#bbf7d0', icon: CornerDownLeft },
  'Nota Agregada':         { color: '#f59e0b', bg: '#fffbeb', border: '#fde68a', icon: StickyNote },
};

const HistorialPrestamoModal = ({ prestamo, onClose }) => {
  const [historial, setHistorial] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [nota, setNota]           = useState('');
  const [notaImg, setNotaImg]     = useState(null);
  const [notaImgPreview, setNotaImgPreview] = useState(null);
  const [sending, setSending]     = useState(false);
  const [lightbox, setLightbox]   = useState(null);
  const bottomRef = useRef(null);

  const isDevuelto = !!prestamo.fecha_retorno_real;

  const cargarHistorial = async () => {
    try {
      const res = await axios.get(`http://localhost:3001/api/prestamos/${prestamo.id_prestamo}/historial`);
      setHistorial(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargarHistorial(); }, [prestamo.id_prestamo]);

  const handleNotaImgChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setNotaImg(file);
    setNotaImgPreview(URL.createObjectURL(file));
  };

  const handleEnviarNota = async (e) => {
    e.preventDefault();
    if (!nota.trim() && !notaImg) return;
    setSending(true);
    try {
      const fd = new FormData();
      if (nota.trim()) fd.append('detalles', nota.trim());
      if (notaImg) fd.append('imagen', notaImg);

      const res = await axios.post(
        `http://localhost:3001/api/prestamos/${prestamo.id_prestamo}/historial`, fd
      );
      setHistorial(prev => [...prev, res.data]);
      setNota('');
      setNotaImg(null);
      setNotaImgPreview(null);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    } catch (err) {
      alert(err.response?.data?.error || 'Error al agregar nota');
    } finally {
      setSending(false);
    }
  };

  const fmt = (d) => d ? new Date(d).toLocaleString('es-CO', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }) : '—';

  return (
    <>
      {/* Lightbox */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
            zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <img
            src={lightbox} alt="Ampliación"
            style={{ maxWidth: '90vw', maxHeight: '90vh', borderRadius: 12, objectFit: 'contain' }}
          />
          <button
            onClick={() => setLightbox(null)}
            style={{
              position: 'fixed', top: 20, right: 20, background: 'white',
              border: 'none', borderRadius: '50%', width: 40, height: 40,
              display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
            }}
          ><X size={20} /></button>
        </div>
      )}

      <div className="modal-overlay fade-in" onClick={onClose}>
        <div
          className="modal-content fade-in"
          style={{ maxWidth: 640, padding: 0, overflow: 'hidden' }}
          onClick={e => e.stopPropagation()}
        >
          {/* ── Header ── */}
          <div style={{
            background: 'linear-gradient(135deg, #1e40af 0%, #2563eb 100%)',
            padding: '1.75rem 2rem', color: 'white',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em', opacity: 0.8, marginBottom: '0.4rem', textTransform: 'uppercase' }}>
                  Historial del Préstamo #{prestamo.id_prestamo}
                </div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.25rem', color: 'white' }}>
                  {prestamo.equipo_modelo}
                </h2>
                <div style={{ fontSize: '0.85rem', opacity: 0.85 }}>
                  <span style={{ background: 'rgba(255,255,255,0.15)', padding: '0.2rem 0.6rem', borderRadius: 6, marginRight: '0.5rem', fontWeight: 700 }}>
                    {prestamo.equipo_codigo}
                  </span>
                  → <strong>{prestamo.nombre_receptor}</strong> · {prestamo.proyecto}
                </div>
              </div>
              <button className="btn-close" onClick={onClose} style={{ background: 'rgba(255,255,255,0.15)', color: 'white' }}>
                <X size={20} />
              </button>
            </div>

            {/* Fotos de salida/devolución en el header */}
            {(prestamo.imagen_url || prestamo.imagen_devolucion_url) && (
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                {prestamo.imagen_url && (
                  <div
                    style={{ position: 'relative', cursor: 'pointer' }}
                    onClick={() => setLightbox(`http://localhost:3001${prestamo.imagen_url}`)}
                  >
                    <img
                      src={`http://localhost:3001${prestamo.imagen_url}`}
                      alt="Salida"
                      style={{ width: 72, height: 72, borderRadius: 10, objectFit: 'cover', border: '2px solid rgba(255,255,255,0.4)' }}
                    />
                    <div style={{ position: 'absolute', bottom: 2, left: 2, right: 2, background: 'rgba(0,0,0,0.55)', borderRadius: '0 0 8px 8px', fontSize: '0.6rem', color: 'white', textAlign: 'center', padding: '0.1rem 0.2rem', fontWeight: 700 }}>SALIDA</div>
                    <ZoomIn size={12} style={{ position: 'absolute', top: 4, right: 4, color: 'white', background: 'rgba(0,0,0,0.4)', borderRadius: 4, padding: 2 }} />
                  </div>
                )}
                {prestamo.imagen_devolucion_url && (
                  <div
                    style={{ position: 'relative', cursor: 'pointer' }}
                    onClick={() => setLightbox(`http://localhost:3001${prestamo.imagen_devolucion_url}`)}
                  >
                    <img
                      src={`http://localhost:3001${prestamo.imagen_devolucion_url}`}
                      alt="Devolución"
                      style={{ width: 72, height: 72, borderRadius: 10, objectFit: 'cover', border: '2px solid rgba(255,255,255,0.4)' }}
                    />
                    <div style={{ position: 'absolute', bottom: 2, left: 2, right: 2, background: 'rgba(16,185,129,0.75)', borderRadius: '0 0 8px 8px', fontSize: '0.6rem', color: 'white', textAlign: 'center', padding: '0.1rem 0.2rem', fontWeight: 700 }}>RETORNO</div>
                    <ZoomIn size={12} style={{ position: 'absolute', top: 4, right: 4, color: 'white', background: 'rgba(0,0,0,0.4)', borderRadius: 4, padding: 2 }} />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ── Timeline ── */}
          <div style={{ maxHeight: 380, overflowY: 'auto', padding: '1.5rem 2rem' }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                <Clock size={32} style={{ margin: '0 auto 0.75rem', display: 'block' }} />
                Cargando historial...
              </div>
            ) : historial.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                <Clock size={32} style={{ margin: '0 auto 0.75rem', display: 'block' }} />
                Sin registros aún
              </div>
            ) : (
              <div style={{ position: 'relative' }}>
                {/* Línea vertical */}
                <div style={{
                  position: 'absolute', left: 19, top: 0, bottom: 0,
                  width: 2, background: 'linear-gradient(180deg, #bfdbfe, #e2e8f0)',
                  borderRadius: 2,
                }} />

                {historial.map((item, idx) => {
                  const cfg = ACCION_CONFIG[item.accion] || ACCION_CONFIG['Nota Agregada'];
                  const Icon = cfg.icon;
                  return (
                    <div key={item.id_historial} style={{ display: 'flex', gap: '1rem', marginBottom: idx < historial.length - 1 ? '1.5rem' : 0 }}>
                      {/* Dot */}
                      <div style={{
                        flexShrink: 0, width: 40, height: 40, borderRadius: '50%',
                        background: cfg.bg, border: `2px solid ${cfg.border}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        zIndex: 1, position: 'relative',
                      }}>
                        <Icon size={18} color={cfg.color} />
                      </div>

                      {/* Card */}
                      <div style={{
                        flex: 1, background: cfg.bg,
                        border: `1px solid ${cfg.border}`,
                        borderRadius: 12, padding: '0.875rem 1rem',
                        transition: 'box-shadow 0.2s',
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.4rem' }}>
                          <span style={{ fontWeight: 700, fontSize: '0.9rem', color: cfg.color }}>
                            {item.accion}
                          </span>
                          <span style={{ fontSize: '0.75rem', color: '#94a3b8', whiteSpace: 'nowrap', marginLeft: '0.5rem' }}>
                            {fmt(item.fecha)}
                          </span>
                        </div>

                        {item.detalles && (
                          <p style={{ fontSize: '0.875rem', color: '#374151', marginBottom: '0.5rem', lineHeight: 1.5 }}>
                            {item.detalles}
                          </p>
                        )}

                        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                          Por: <strong>{item.operador_nombre}</strong>
                        </div>

                        {item.imagen_url && (
                          <div
                            style={{ marginTop: '0.75rem', position: 'relative', display: 'inline-block', cursor: 'pointer' }}
                            onClick={() => setLightbox(`http://localhost:3001${item.imagen_url}`)}
                          >
                            <img
                              src={`http://localhost:3001${item.imagen_url}`}
                              alt="Adjunto"
                              style={{ maxWidth: 200, maxHeight: 140, borderRadius: 8, objectFit: 'cover', border: `1px solid ${cfg.border}` }}
                            />
                            <div style={{
                              position: 'absolute', inset: 0, borderRadius: 8,
                              background: 'rgba(0,0,0,0)', display: 'flex', alignItems: 'center',
                              justifyContent: 'center', transition: 'background 0.2s',
                            }}
                              onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,0,0,0.25)'}
                              onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,0,0,0)'}
                            >
                              <ZoomIn size={20} color="white" />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>
            )}
          </div>

          {/* ── Agregar nota (solo si no está devuelto) ── */}
          {!isDevuelto && (
            <form onSubmit={handleEnviarNota} style={{
              borderTop: '1px solid #f1f5f9', padding: '1.25rem 2rem',
              background: '#fafafa',
            }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b', marginBottom: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Agregar nota o imagen
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end' }}>
                <div style={{ flex: 1 }}>
                  <textarea
                    rows={2}
                    className="form-control"
                    placeholder="Escribe una observación de seguimiento..."
                    value={nota}
                    onChange={e => setNota(e.target.value)}
                    style={{ resize: 'none', fontSize: '0.9rem', border: '1px solid #e2e8f0' }}
                  />
                  {notaImgPreview && (
                    <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <img src={notaImgPreview} alt="preview" style={{ width: 48, height: 48, borderRadius: 6, objectFit: 'cover', border: '1px solid #e2e8f0' }} />
                      <button type="button" onClick={() => { setNotaImg(null); setNotaImgPreview(null); }} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '0.8rem' }}>Quitar</button>
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    width: 42, height: 42, borderRadius: 10, cursor: 'pointer',
                    background: '#eff6ff', border: '1px solid #bfdbfe', color: '#2563eb',
                  }} title="Adjuntar imagen">
                    <Image size={18} />
                    <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleNotaImgChange} />
                  </label>
                  <button
                    type="submit"
                    disabled={sending || (!nota.trim() && !notaImg)}
                    className="btn btn-primary"
                    style={{ width: 42, height: 42, padding: 0, borderRadius: 10 }}
                    title="Enviar nota"
                  >
                    <Send size={18} />
                  </button>
                </div>
              </div>
            </form>
          )}

          {isDevuelto && (
            <div style={{
              borderTop: '1px solid #f1f5f9', padding: '0.875rem 2rem',
              background: '#f0fdf4', textAlign: 'center',
              fontSize: '0.85rem', color: '#166534', fontWeight: 600,
            }}>
              ✅ Préstamo cerrado · No se pueden agregar más notas
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default HistorialPrestamoModal;
