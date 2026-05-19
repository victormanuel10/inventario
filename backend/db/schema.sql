-- 1. ESTRUCTURA DE SOPORTE (TABLAS MAESTRAS)
-- ======================================================

CREATE TABLE IF NOT EXISTS categorias (
    id_categoria SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS ubicaciones (
    id_ubicacion SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT
);

-- ======================================================
-- 2. SISTEMA DE AUTENTICACIÓN (OPERADORES)
-- ======================================================

CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    rol VARCHAR(20) DEFAULT 'usuario',
    activo BOOLEAN DEFAULT TRUE,
    ultimo_login TIMESTAMP,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ======================================================
-- 3. GESTIÓN DE INVENTARIO (ACTIVOS)
-- ======================================================

CREATE TABLE IF NOT EXISTS inventario (
    id_activo SERIAL PRIMARY KEY,
    codigo VARCHAR(50) UNIQUE NOT NULL, -- Placa de inventario o código de barras
    id_categoria INT NOT NULL REFERENCES categorias(id_categoria),
    id_ubicacion INT NOT NULL REFERENCES ubicaciones(id_ubicacion),
    modelo VARCHAR(100),
    condicion VARCHAR(50) NOT NULL,     -- Nuevo, Usado, Reparado
    estado VARCHAR(20) DEFAULT 'Disponible', 
    descripcion TEXT,
    imagen_url TEXT,                    -- URL de la foto en el servidor/nube
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS especificaciones_tecnicas (
    id_especificacion SERIAL PRIMARY KEY,
    id_activo INT UNIQUE NOT NULL REFERENCES inventario(id_activo) ON DELETE CASCADE,
    tipo_equipo VARCHAR(50),            -- Laptop, Tablet, Celular
    almacenamiento VARCHAR(50),
    memoria_ram VARCHAR(50),
    tamano_pantalla VARCHAR(50),
    procesador VARCHAR(100)
);

-- ======================================================
-- 4. CONTROL DE PRÉSTAMOS (TRANSACCIONAL)
-- ======================================================

CREATE TABLE IF NOT EXISTS prestamos (
    id_prestamo SERIAL PRIMARY KEY,
    id_activo INT NOT NULL REFERENCES inventario(id_activo),
    id_operador INT NOT NULL REFERENCES usuarios(id_usuario), -- Quién registra
    nombre_receptor VARCHAR(150) NOT NULL, 
    cedula_receptor VARCHAR(20) NOT NULL,
    proyecto TEXT, -- Nombre del proyecto o centro de costos
    fecha_salida TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_retorno_estimada TIMESTAMP,
    fecha_retorno_real TIMESTAMP,
    observaciones_entrega TEXT,
    observaciones_devolucion TEXT,
    imagen_url TEXT,
    imagen_devolucion_url TEXT
);

CREATE TABLE IF NOT EXISTS historial_prestamos (
    id_historial SERIAL PRIMARY KEY,
    id_prestamo INT NOT NULL REFERENCES prestamos(id_prestamo) ON DELETE CASCADE,
    id_operador INT NOT NULL REFERENCES usuarios(id_usuario),
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    accion VARCHAR(100) NOT NULL, -- 'Salida Registrada', 'Devolución Registrada', 'Nota Agregada'
    detalles TEXT,
    imagen_url TEXT
);

-- Asegurar que las columnas existan en la tabla prestamos (en caso de que ya estuviera creada)
ALTER TABLE prestamos ADD COLUMN IF NOT EXISTS imagen_url TEXT;
ALTER TABLE prestamos ADD COLUMN IF NOT EXISTS imagen_devolucion_url TEXT;

-- Migración de datos existentes al historial
INSERT INTO historial_prestamos (id_prestamo, id_operador, fecha, accion, detalles, imagen_url)
SELECT id_prestamo, id_operador, fecha_salida, 'Salida Registrada', observaciones_entrega, imagen_url
FROM prestamos p
WHERE NOT EXISTS (
    SELECT 1 FROM historial_prestamos h 
    WHERE h.id_prestamo = p.id_prestamo AND h.accion = 'Salida Registrada'
);

INSERT INTO historial_prestamos (id_prestamo, id_operador, fecha, accion, detalles, imagen_url)
SELECT id_prestamo, id_operador, fecha_retorno_real, 'Devolución Registrada', observaciones_devolucion, imagen_devolucion_url
FROM prestamos p
WHERE fecha_retorno_real IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM historial_prestamos h 
    WHERE h.id_prestamo = p.id_prestamo AND h.accion = 'Devolución Registrada'
);
