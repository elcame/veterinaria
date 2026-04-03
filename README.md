# Sistema de Veterinaria - PHP + React

Sistema full-stack para gestión de veterinaria con:
- **Backend**: PHP con SQLite (API REST)
- **Frontend**: React con Tailwind CSS

## Estructura del Proyecto

```
veterinaria/
├── backend/              # API PHP
│   ├── api/             # Endpoints REST
│   ├── config/          # Configuración DB
│   └── database/        # SQLite + schema
├── frontend/            # React App
│   ├── src/
│   │   ├── components/  # Componentes UI
│   │   ├── pages/       # Páginas
│   │   └── services/    # API calls
│   └── package.json
└── README.md
```

## Entidades del Sistema

1. **Tipos de Animales** - Categorías (Perro, Gato, etc.)
2. **Razas** - Subcategorías vinculadas a tipos
3. **Clientes** - Dueños de mascotas
4. **Mascotas** - Animales con historial
5. **Productos** - Inventario (alimentos, medicamentos)
6. **Servicios** - Servicios veterinarios
7. **Historial Clínico** - Consultas con medicamentos
8. **Cotizaciones** - Listas de productos/servicios pendientes
9. **Facturas** - Ventas y pagos
10. **Alimentación** - Control de comida con alertas

## Iniciar el Sistema

### 1. Iniciar Backend (PHP)

```bash
# En una terminal, desde la carpeta veterinaria:
cd backend
php -S localhost:8000
```

O simplemente ejecuta: `start-backend.bat`

### 2. Inicializar Base de Datos

Abre en navegador: http://localhost:8000/database/init.php

### 3. Iniciar Frontend (React)

```bash
# En otra terminal, desde la carpeta veterinaria:
cd frontend
npm run dev
```

### 4. Abrir Aplicación

Navega a: http://localhost:5173

## Endpoints API

| Endpoint | Descripción |
|----------|-------------|
| `GET/POST/PUT/DELETE /api/clientes.php` | CRUD Clientes |
| `GET/POST/PUT/DELETE /api/mascotas.php` | CRUD Mascotas |
| `GET/POST/PUT/DELETE /api/productos.php` | CRUD Productos |
| `GET/POST/PUT/DELETE /api/servicios.php` | CRUD Servicios |
| `GET/POST/PUT/DELETE /api/facturas.php` | CRUD Facturas |
| `GET/POST/PUT/DELETE /api/historial.php` | CRUD Historial Clínico |
| `GET/POST/PUT/DELETE /api/alimentacion.php` | CRUD Alimentación |
| `GET/POST/PUT/DELETE /api/tipos_animales.php` | CRUD Tipos de Animales |
| `GET/POST/PUT/DELETE /api/razas.php` | CRUD Razas |

## Funcionalidades

- ✅ Gestión de clientes y mascotas
- ✅ Control de historial clínico con medicamentos
- ✅ Inventario de productos y servicios
- ✅ Facturación completa
- ✅ Alertas de alimentación (cálculo automático de días restantes)
- ✅ Tipos de animales y razas
