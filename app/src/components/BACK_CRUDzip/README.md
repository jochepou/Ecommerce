# API REST - Proyecto Universitario

API REST desarrollada con Express.js y Sequelize ORM, implementando buenas prácticas de desarrollo y arquitectura MVC.

## 🚀 Características

- **Arquitectura MVC** con separación clara de responsabilidades
- **Versionado de API** (v1 y v2)
- **Validación de datos** con express-validator
- **Manejo centralizado de errores**
- **Middleware de seguridad** con Helmet
- **Paginación** en endpoints de listado
- **Soft delete** para productos
- **Variables de entorno** para configuración segura
- **Scripts de utilidad** para base de datos

## 📋 Requisitos

- Node.js >= 16
- MySQL >= 8.0
- npm o yarn

## 🛠️ Instalación

1. **Clonar el repositorio**
```bash
git clone <url-del-repositorio>
cd api
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**
```bash
cp .env.example .env
# Editar .env con tus credenciales de base de datos
```

4. **Configurar base de datos**
```bash
# Crear la base de datos 'test' en MySQL
# Sincronizar modelos
npm run db:sync
```

5. **Poblar base de datos (opcional)**
```bash
npm run db:seed
```

## 🏃‍♂️ Uso

### Desarrollo
```bash
npm run dev
```

### Producción
```bash
npm start
```

### Otros comandos
```bash
npm test              # Ejecutar tests
npm run db:sync       # Sincronizar modelos de DB
npm run db:seed       # Poblar DB con datos de ejemplo
```

## 📚 Endpoints de la API

### Salud de la API
- `GET /health` - Estado de la API

### V1 - Productos
- `GET /api/v1/productos` - Listar productos (con paginación)
- `GET /api/v1/productos/:id` - Obtener producto por ID
- `POST /api/v1/productos` - Crear producto
- `PUT /api/v1/productos/:id` - Actualizar producto
- `DELETE /api/v1/productos/:id` - Eliminar producto (soft delete)

### V1 - Usuarios
- `GET /api/v1/usuarios` - Listar usuarios (con paginación)
- `GET /api/v1/usuarios/:id` - Obtener usuario por ID
- `POST /api/v1/usuarios` - Crear usuario
- `PUT /api/v1/usuarios/:id` - Actualizar usuario
- `DELETE /api/v1/usuarios/:id` - Eliminar usuario

### V1 - Roles
- `GET /api/v1/roles` - Listar roles
- `GET /api/v1/roles/:id` - Obtener rol por ID
- `POST /api/v1/roles` - Crear rol

### V2
- `GET /api/v2/info` - Información de la versión
- Todos los endpoints de v1 disponibles en v2

## 📊 Modelos de Datos

### Producto
```javascript
{
  id: INTEGER (PK),
  nombre: STRING(100),
  descripcion: TEXT,
  precio: DECIMAL(10,2),
  stock: INTEGER,
  categoria: STRING(50),
  activo: BOOLEAN,
  createdAt: DATE,
  updatedAt: DATE
}
```

### Usuario
```javascript
{
  id: INTEGER (PK),
  nombre: STRING(50),
  email: STRING(100),
  rolId: INTEGER (FK),
  createdAt: DATE,
  updatedAt: DATE
}
```

### Rol
```javascript
{
  id: INTEGER (PK),
  codigo: STRING(10),
  descripcion: STRING(100),
  createdAt: DATE,
  updatedAt: DATE
}
```

## 🔧 Configuración

### Variables de Entorno (.env)
```env
# Servidor
PORT=3000
NODE_ENV=development

# Base de datos
DB_NAME=test
DB_USER=root
DB_PASSWORD=tu_password
DB_HOST=localhost
DB_PORT=3306
DB_DIALECT=mysql

# JWT (para futuras implementaciones)
JWT_SECRET=tu_clave_secreta_super_segura_aqui
JWT_EXPIRES_IN=24h
```

## 🏗️ Estructura del Proyecto

```
api/
├── config/
│   └── database.js          # Configuración de Sequelize
├── controllers/
│   └── v1/
│       ├── productos.controller.js
│       ├── usuarios.controller.js
│       └── roles.controller.js
├── middleware/
│   ├── validation.js        # Validaciones con express-validator
│   └── errorHandler.js      # Manejo centralizado de errores
├── models/
│   ├── index.model.js       # Exportación de modelos
│   ├── producto.model.js
│   ├── usuario.model.js
│   └── rol.model.js
├── routes/
│   ├── v1/
│   │   ├── index.routes.js
│   │   ├── productos.routes.js
│   │   ├── usuarios.routes.js
│   │   └── roles.routes.js
│   └── v2/
│       └── indexv2.routes.js
├── scripts/
│   ├── syncDB.js           # Script para sincronizar DB
│   └── seedDB.js           # Script para poblar DB
├── .env                    # Variables de entorno
├── index.js               # Archivo principal
└── package.json
```

## 🛡️ Seguridad

- **Helmet.js** para headers de seguridad
- **CORS** configurado apropiadamente
- **Validación de entrada** en todos los endpoints
- **Variables de entorno** para datos sensibles
- **Manejo de errores** sin exposición de información sensible

## 📝 Buenas Prácticas Implementadas

- ✅ **Separación de responsabilidades** (MVC)
- ✅ **Validación de datos** de entrada
- ✅ **Manejo de errores** centralizado
- ✅ **Configuración por entorno**
- ✅ **Logging** estructurado
- ✅ **Paginación** en listados
- ✅ **Soft delete** donde corresponde
- ✅ **Relaciones de base de datos** bien definidas
- ✅ **Middleware de seguridad**
- ✅ **Documentación** completa

## 🧪 Testing

Para ejecutar los tests (cuando se implementen):
```bash
npm test
npm run test:watch
```

## 🤝 Contribución

Este proyecto está diseñado para fines educativos. Los estudiantes pueden:

1. Estudiar la estructura y patrones implementados
2. Agregar nuevos endpoints siguiendo los patrones existentes
3. Implementar autenticación JWT
4. Agregar tests unitarios e integración
5. Implementar más validaciones de negocio

## 📞 Soporte

Para dudas sobre la implementación, revisar:
- Comentarios en el código
- Estructura de carpetas
- Patrones de validación y manejo de errores
