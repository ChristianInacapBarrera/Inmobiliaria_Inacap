-- ============================================
-- Base de Datos: InmobiliariaV2
-- ============================================

CREATE DATABASE IF NOT EXISTS inmobiliaria;
USE inmobiliaria;

-- ============================================
-- Eliminar tablas existentes (si existen)
-- ============================================
DROP TABLE IF EXISTS fotografias;
DROP TABLE IF EXISTS propiedades;
DROP TABLE IF EXISTS usuarios;

-- ============================================
-- Tabla: usuarios
-- ============================================
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    rol ENUM('admin', 'propietario') NOT NULL DEFAULT 'propietario',
    telefono VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================
-- Tabla: propiedades
-- ============================================
CREATE TABLE propiedades (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    descripcion TEXT,
    precio DECIMAL(12, 2) NOT NULL,
    tipo ENUM('casa', 'departamento', 'terreno') NOT NULL,
    estado ENUM('publicada', 'desactivada', 'vendida', 'arrendada') DEFAULT 'publicada',
    comuna VARCHAR(100) NOT NULL,
    sector VARCHAR(100),
    direccion VARCHAR(255) NOT NULL,
    superficie DECIMAL(10, 2),
    superficie_construida DECIMAL(10, 2),
    dormitorios INT DEFAULT 0,
    baños INT DEFAULT 0,
    estacionamientos INT DEFAULT 0,
    usuario_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- ============================================
-- Tabla: fotografias
-- ============================================
CREATE TABLE fotografias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    propiedad_id INT NOT NULL,
    url VARCHAR(500) NOT NULL,
    es_principal BOOLEAN DEFAULT FALSE,
    estado ENUM('activa', 'inactiva') DEFAULT 'activa',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (propiedad_id) REFERENCES propiedades(id) ON DELETE CASCADE
);

-- ============================================
-- Índices para optimizar búsquedas
-- ============================================
CREATE INDEX idx_propiedades_tipo ON propiedades(tipo);
CREATE INDEX idx_propiedades_comuna ON propiedades(comuna);
CREATE INDEX idx_propiedades_sector ON propiedades(sector);
CREATE INDEX idx_propiedades_estado ON propiedades(estado);
CREATE INDEX idx_propiedades_usuario ON propiedades(usuario_id);
CREATE INDEX idx_fotografias_propiedad ON fotografias(propiedad_id);

-- ============================================
-- Datos de prueba
-- ============================================
INSERT INTO usuarios (nombre, email, password, rol, telefono) VALUES
('Admin', 'admin@inmobiliaria.cl', '$2a$10$utLC3P2sUA8mBRpDZRMyKeKDEXrCKxK2tnyq.zFgmwHTtac5h0DJW', 'admin', '+56912345678'),
('Juan Pérez', 'juan@correo.cl', '$2a$10$utLC3P2sUA8mBRpDZRMyKeKDEXrCKxK2tnyq.zFgmwHTtac5h0DJW', 'propietario', '+56987654321'),
('María García', 'maria@correo.cl', '$2a$10$utLC3P2sUA8mBRpDZRMyKeKDEXrCKxK2tnyq.zFgmwHTtac5h0DJW', 'propietario', '+56911223344');
