import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  X, Package, CornerDownLeft, Clock, User, Briefcase,
  CalendarDays, ImageIcon, ZoomIn, AlertCircle, History,
} from 'lucide-react';

const HistorialActivoModal = ({ activo, onClose }) => {
  const [prestamos, setPrestamos] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [lightbox, setLightbox]   = useState(null);

  useEffect(() => {
    const fetchPrestamos = async () => {
      try {
        const res = await axios.get(
          `http://localhost:3001/api/inventario/${activo.id_activo}/prestamos`
        );
        setPrestamos(res.data);
      } catch (err) {
        console.error('Error al cargar historial del activo:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPrestamos();
  }, [activo.id_activo]);

  const fmt = (d) =>
    d
      ? new Date(d).toLocaleDateString('es-CO', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : '—';

  const totalPrestamos  = prestamos.length;
  const activos         = prestamos.filter((p) => !p.fecha_retorno_real).length;
  const devueltos       = prestamos.filter((p) => p.fecha_retorno_real).length;

  return (
    <>
      {/* Lightbox */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.88)',
            zIndex: 3000,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <img
            src={lightbox}
            alt="Foto"
            style={{ maxWidth: '88vw', maxHeight: '88vh', borderRadius: 14, objectFit: 'contain' }}
          />
          <button
            onClick={() => setLightbox(null)}
            style={{
              position: 'fixed', top: 18, right: 18, background: 'white',
              border: 'none', borderRadius: '50%', width: 38, height: 38,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
            }}
          >
            <X size={18} />
          </button>
        </div>
      )}

      <div className="modal-overlay fade-in" onClick={onClose}>
        <div
          className="modal-content fade-in"
          style={{ maxWidth: 700, padding: 0, overflow: 'hidden' }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* ── Header ── */}
          <div
            style={{
              background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
              padding: '1.75rem 2rem',
              color: 'white',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.12em',
                    opacity: 0.6, marginBottom: '0.35rem', textTransform: 'uppercase',
                  }}
                >
                  Historial de Préstamos del Equipo
                </div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.3rem', color: 'white' }}>
                  {activo.modelo || 'Sin modelo'}
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <span
                    style={{
                      background: 'rgba(37,99,235,0.35)', border: '1px solid rgba(59,130,246,0.5)',
                      padding: '0.2rem 0.65rem', borderRadius: 6,
                      fontSize: '0.8rem', fontWeight: 700, color: '#93c5fd',
                    }}
                  >
                    {activo.codigo}
                  </span>
                  <span style={{ fontSize: '0.82rem', opacity: 0.7 }}>
                    {activo.categoria_nombre}
                  </span>
                </div>
              </div>
              <button
                className="btn-close"
                onClick={onClose}
                style={{ background: 'rgba(255,255,255,0.1)', color: 'white', flexShrink: 0 }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Stats */}
            <div
              style={{
                display: 'grid', gridTemplateColumns: 'repeat(3,1fr)',
                gap: '0.75rem', marginTop: '1.25rem',
              }}
            >
              {[
                { label: 'Total Préstamos', value: totalPrestamos, color: '#93c5fd', bg: 'rgba(37,99,235,0.2)' },
                { label: 'Activos',          value: activos,        color: '#fde68a', bg: 'rgba(245,158,11,0.2)' },
                { label: 'Devueltos',        value: devueltos,      color: '#6ee7b7', bg: 'rgba(16,185,129,0.2)' },
              ].map(({ label, value, color, bg }) => (
                <div
                  key={label}
                  style={{
                    background: bg, borderRadius: 10, padding: '0.65rem 1rem',
                    border: `1px solid ${color}33`,
                  }}
                >
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
                  <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.6)', marginTop: '0.2rem' }}>{label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Lista de préstamos ── */}
          <div style={{ maxHeight: 440, overflowY: 'auto', padding: '1.5rem 2rem' }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                <Clock size={32} style={{ margin: '0 auto 0.75rem', display: 'block' }} />
                Cargando historial...
              </div>
            ) : prestamos.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                <div
                  style={{
                    width: 64, height: 64, borderRadius: 32, background: '#f8fafc',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 1rem',
                  }}
                >
                  <AlertCircle size={30} style={{ color: '#cbd5e1' }} />
                </div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.4rem', color: '#374151' }}>Sin préstamos registrados</h3>
                <p style={{ fontSize: '0.875rem' }}>Este equipo nunca ha sido prestado.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {prestamos.map((p, idx) => {
                  const devuelto = !!p.fecha_retorno_real;
                  return (
                    <div
                      key={p.id_prestamo}
                      style={{
                        border: `1px solid ${devuelto ? '#bbf7d0' : '#fde68a'}`,
                        borderRadius: 14,
                        background: devuelto ? '#f0fdf4' : '#fffbeb',
                        overflow: 'hidden',
                        transition: 'box-shadow 0.2s',
                      }}
                    >
                      {/* Card header */}
                      <div
                        style={{
                          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                          padding: '0.875rem 1.25rem',
                          borderBottom: `1px solid ${devuelto ? '#bbf7d0' : '#fde68a'}`,
                          background: devuelto ? 'rgba(16,185,129,0.07)' : 'rgba(245,158,11,0.07)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          {devuelto
                            ? <CornerDownLeft size={16} color="#059669" />
                            : <Package size={16} color="#d97706" />}
                          <span
                            style={{
                              fontWeight: 700, fontSize: '0.85rem',
                              color: devuelto ? '#065f46' : '#92400e',
                            }}
                          >
                            Préstamo #{p.id_prestamo}
                          </span>
                          {devuelto
                            ? <span className="badge badge-success" style={{ fontSize: '0.68rem' }}>Devuelto</span>
                            : <span className="badge badge-warning" style={{ fontSize: '0.68rem' }}>Activo</span>}
                        </div>
                        <span style={{ fontSize: '0.78rem', color: '#6b7280' }}>
                          Operador: <strong>{p.operador_nombre}</strong>
                        </span>
                      </div>

                      {/* Card body */}
                      <div style={{ padding: '0.875rem 1.25rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                        {/* Info columns */}
                        <div style={{ flex: 1, minWidth: 200 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.45rem' }}>
                            <User size={14} color="#6b7280" />
                            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#111827' }}>
                              {p.nombre_receptor}
                            </span>
                            <span style={{ fontSize: '0.78rem', color: '#6b7280' }}>· {p.cedula_receptor}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.45rem' }}>
                            <Briefcase size={14} color="#6b7280" />
                            <span style={{ fontSize: '0.82rem', color: '#374151' }}>{p.proyecto}</span>
                          </div>
                          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
                            <div style={{ fontSize: '0.78rem', color: '#6b7280' }}>
                              <CalendarDays size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 3 }} />
                              Salida: <strong style={{ color: '#111827' }}>{fmt(p.fecha_salida)}</strong>
                            </div>
                            {p.fecha_retorno_estimada && !devuelto && (
                              <div style={{ fontSize: '0.78rem', color: '#92400e' }}>
                                Estim: <strong>{fmt(p.fecha_retorno_estimada)}</strong>
                              </div>
                            )}
                            {devuelto && (
                              <div style={{ fontSize: '0.78rem', color: '#065f46' }}>
                                Retorno: <strong>{fmt(p.fecha_retorno_real)}</strong>
                              </div>
                            )}
                          </div>
                          {(p.observaciones_entrega || p.observaciones_devolucion) && (
                            <div style={{ marginTop: '0.5rem', fontSize: '0.78rem', color: '#374151', lineHeight: 1.5 }}>
                              {p.observaciones_entrega && (
                                <div>📋 Entrega: <em>{p.observaciones_entrega}</em></div>
                              )}
                              {p.observaciones_devolucion && (
                                <div>📋 Devolución: <em>{p.observaciones_devolucion}</em></div>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Fotos */}
                        {(p.imagen_url || p.imagen_devolucion_url) && (
                          <div style={{ display: 'flex', gap: '0.5rem', alignSelf: 'flex-start' }}>
                            {p.imagen_url && (
                              <div
                                style={{ position: 'relative', cursor: 'pointer' }}
                                onClick={() => setLightbox(`http://localhost:3001${p.imagen_url}`)}
                                title="Foto de entrega"
                              >
                                <img
                                  src={`http://localhost:3001${p.imagen_url}`}
                                  alt="Entrega"
                                  style={{ width: 64, height: 64, borderRadius: 8, objectFit: 'cover', border: '2px solid #bfdbfe' }}
                                />
                                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(37,99,235,0.7)', fontSize: '0.55rem', color: 'white', textAlign: 'center', borderRadius: '0 0 6px 6px', padding: '1px 0', fontWeight: 700 }}>SALIDA</div>
                                <ZoomIn size={11} style={{ position: 'absolute', top: 3, right: 3, color: 'white', background: 'rgba(0,0,0,0.4)', borderRadius: 3, padding: 1 }} />
                              </div>
                            )}
                            {p.imagen_devolucion_url && (
                              <div
                                style={{ position: 'relative', cursor: 'pointer' }}
                                onClick={() => setLightbox(`http://localhost:3001${p.imagen_devolucion_url}`)}
                                title="Foto de devolución"
                              >
                                <img
                                  src={`http://localhost:3001${p.imagen_devolucion_url}`}
                                  alt="Devolución"
                                  style={{ width: 64, height: 64, borderRadius: 8, objectFit: 'cover', border: '2px solid #bbf7d0' }}
                                />
                                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(16,185,129,0.75)', fontSize: '0.55rem', color: 'white', textAlign: 'center', borderRadius: '0 0 6px 6px', padding: '1px 0', fontWeight: 700 }}>RETORNO</div>
                                <ZoomIn size={11} style={{ position: 'absolute', top: 3, right: 3, color: 'white', background: 'rgba(0,0,0,0.4)', borderRadius: 3, padding: 1 }} />
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ── Footer ── */}
          <div
            style={{
              borderTop: '1px solid #f1f5f9', padding: '1rem 2rem',
              background: '#fafafa', display: 'flex', justifyContent: 'flex-end',
            }}
          >
            <button className="btn" onClick={onClose} style={{ background: '#f1f5f9', color: '#374151' }}>
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default HistorialActivoModal;
