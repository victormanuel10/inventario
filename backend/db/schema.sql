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
    observaciones_devolucion TEXT
);
