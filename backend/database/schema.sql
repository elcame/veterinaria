-- Crear base de datos SQLite para Veterinaria

CREATE TABLE tipos_animales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE razas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tipo_animal_id INTEGER NOT NULL,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tipo_animal_id) REFERENCES tipos_animales(id) ON DELETE CASCADE
);

CREATE TABLE clientes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    apellido TEXT NOT NULL,
    email TEXT,
    telefono TEXT,
    direccion TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE mascotas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    cliente_id INTEGER NOT NULL,
    raza_id INTEGER NOT NULL,
    fecha_nacimiento DATE,
    peso REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE,
    FOREIGN KEY (raza_id) REFERENCES razas(id)
);

CREATE TABLE productos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    precio REAL NOT NULL,
    peso_kg REAL,
    categoria TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE servicios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    precio REAL NOT NULL,
    duracion_minutos INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE historial_clinico (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    mascota_id INTEGER NOT NULL,
    fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
    diagnostico TEXT,
    tratamiento TEXT,
    observaciones TEXT,
    veterinario TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (mascota_id) REFERENCES mascotas(id) ON DELETE CASCADE
);

CREATE TABLE historial_medicamentos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    historial_id INTEGER NOT NULL,
    producto_id INTEGER NOT NULL,
    cantidad INTEGER NOT NULL,
    dosis TEXT,
    frecuencia TEXT,
    duracion_dias INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (historial_id) REFERENCES historial_clinico(id) ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES productos(id)
);

CREATE TABLE alimentacion (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    mascota_id INTEGER NOT NULL,
    producto_id INTEGER NOT NULL,
    cantidad_diaria_gramos INTEGER NOT NULL,
    fecha_inicio_bolsa DATE,
    fecha_estimada_fin DATE,
    alerta_dias_previos INTEGER DEFAULT 3,
    telefono_contacto TEXT,
    notas TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (mascota_id) REFERENCES mascotas(id) ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES productos(id)
);

CREATE TABLE facturas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente_id INTEGER NOT NULL,
    fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
    total REAL NOT NULL,
    estado TEXT DEFAULT 'pendiente',
    metodo_pago TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);

CREATE TABLE detalle_factura (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    factura_id INTEGER NOT NULL,
    tipo_item TEXT NOT NULL,
    item_id INTEGER NOT NULL,
    cantidad INTEGER NOT NULL,
    precio_unitario REAL NOT NULL,
    subtotal REAL NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (factura_id) REFERENCES facturas(id) ON DELETE CASCADE
);

CREATE TABLE cotizaciones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente_id INTEGER NOT NULL,
    fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
    total REAL NOT NULL DEFAULT 0,
    estado TEXT DEFAULT 'borrador',
    notas TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);

CREATE TABLE detalle_cotizacion (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cotizacion_id INTEGER NOT NULL,
    tipo_item TEXT NOT NULL,
    item_id INTEGER NOT NULL,
    cantidad INTEGER NOT NULL,
    precio_unitario REAL NOT NULL,
    subtotal REAL NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cotizacion_id) REFERENCES cotizaciones(id) ON DELETE CASCADE
);

-- Insertar datos de ejemplo
INSERT INTO tipos_animales (nombre, descripcion) VALUES
('Perro', 'Caninos domésticos'),
('Gato', 'Felinos domésticos'),
('Ave', 'Aves de compañía'),
('Conejo', 'Conejos domésticos'),
('Hamster', 'Roedores pequeños');

INSERT INTO razas (tipo_animal_id, nombre, descripcion) VALUES
(1, 'Golden Retriever', 'Perro mediano-grande, amigable'),
(1, 'Pastor Alemán', 'Perro grande, protector'),
(1, 'Bulldog', 'Perro mediano, tranquilo'),
(1, 'Labrador', 'Perro grande, juguetón'),
(2, 'Persa', 'Gato de pelo largo'),
(2, 'Siamés', 'Gato elegante, vocal'),
(2, 'Maine Coon', 'Gato grande, peludo'),
(2, 'Angora', 'Gato de pelo largo y sedoso');

INSERT INTO clientes (nombre, apellido, email, telefono, direccion) VALUES
('Juan', 'Pérez', 'juan@email.com', '555-0101', 'Calle 123'),
('María', 'García', 'maria@email.com', '555-0202', 'Av. Principal 456'),
('Carlos', 'López', 'carlos@email.com', '555-0303', 'Carrera 789');

INSERT INTO mascotas (nombre, cliente_id, raza_id, fecha_nacimiento, peso) VALUES
('Firulais', 1, 1, '2020-05-15', 25.5),
('Michi', 2, 5, '2021-03-10', 4.2),
('Rex', 3, 2, '2019-08-20', 32.0);

INSERT INTO productos (nombre, descripcion, precio, peso_kg, categoria) VALUES
('Croquetas Premium', 'Alimento balanceado para perros', 350.00, 15, 'Alimentos'),
('Alimento Gato Adulto', 'Alimento para gatos', 280.00, 10, 'Alimentos'),
('Shampoo Antipulgas', 'Shampoo medicado', 120.00, 0.5, 'Higiene'),
('Vacuna Rabia', 'Vacuna anual contra rabia', 200.00, NULL, 'Medicamentos'),
('Antiparasitario', 'Desparasitante interno', 150.00, 0.1, 'Medicamentos'),
('Juguete Hueso', 'Hueso de goma resistente', 85.00, 0.3, 'Accesorios');

INSERT INTO servicios (nombre, descripcion, precio, duracion_minutos) VALUES
('Consulta General', 'Revisión médica completa', 200.00, 30),
('Vacunación', 'Aplicación de vacunas', 150.00, 15),
('Desparasitación', 'Desparasitación interna/externa', 100.00, 20),
('Corte de pelo', 'Estética canina/felina', 180.00, 45),
('Cirugía menor', 'Procedimientos quirúrgicos menores', 800.00, 60);
