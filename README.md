# 🥭 Caju Task Manager

Sistema de gestión de tareas tipo Trello simplificado para la empresa **Caju**, desarrollado con un stack moderno de Node.js + React.

![Caju Logo](./frontend/src/assets/logo_caju.png)

## 📋 Características

- ✅ **Tablero Kanban** con drag-and-drop para mover tareas entre columnas
- ✅ **Autenticación JWT** con persistencia en localStorage
- ✅ **Gestión de proyectos** (crear, editar, eliminar)
- ✅ **Gestión de miembros** (añadir/remover usuarios a proyectos)
- ✅ **Tareas con prioridades** (Alta, Media, Baja)
- ✅ **Asignación de tareas** a miembros del proyecto
- ✅ **Fechas límite** con indicador de vencimiento
- ✅ **Sistema de permisos** (Owner vs Member)
- ✅ **Diseño responsive** con TailwindCSS

## 🛠️ Stack Tecnológico

### Backend
- **Node.js** + **Express.js**
- **PostgreSQL** con **Sequelize ORM**
- **JWT** para autenticación
- **bcrypt** para hash de contraseñas (12 rounds)
- **express-validator** para validación

### Frontend
- **React 18** + **Vite**
- **React Router v6**
- **TailwindCSS** para estilos
- **@dnd-kit** para drag-and-drop
- **Axios** para peticiones HTTP
- **Context API** para estado global

## 📁 Estructura del Proyecto

```
caju_task_manager/
├── backend/
│   ├── src/
│   │   ├── config/         # Configuración de BD
│   │   ├── controllers/    # Lógica de endpoints
│   │   ├── middleware/     # Auth, validación, errores
│   │   ├── migrations/     # Migraciones Sequelize
│   │   ├── models/         # Modelos de datos
│   │   ├── routes/         # Rutas de la API
│   │   ├── seeders/        # Datos de prueba
│   │   └── utils/          # Helpers
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/            # Axios + endpoints
│   │   ├── components/     # Componentes React
│   │   ├── context/        # AuthContext
│   │   ├── hooks/          # Custom hooks
│   │   ├── pages/          # Páginas
│   │   └── assets/         # Imágenes
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## 🚀 Instalación y Configuración

### Prerrequisitos

- Node.js 18+ 
- PostgreSQL 14+
- npm o yarn

### 1. Clonar/Descargar el proyecto

```bash
cd /home/ubuntu/caju_task_manager
```

### 2. Configurar la Base de Datos

Crear la base de datos en PostgreSQL:

```sql
CREATE DATABASE caju_tasks;
```

### 3. Configurar Variables de Entorno (Backend)

```bash
cd backend
cp .env.example .env
```

Editar `.env` con tus credenciales:

```env
PORT=5000
NODE_ENV=development

# Base de datos PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=caju_tasks
DB_USER=tu_usuario
DB_PASSWORD=tu_contraseña

# JWT
JWT_SECRET=cambiar_por_un_secreto_seguro_en_produccion
JWT_EXPIRE=7d

# Frontend URL (para CORS)
FRONTEND_URL=http://localhost:5173
```

### 4. Instalar Dependencias

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd ../frontend
npm install
```

### 5. Ejecutar Migraciones y Seeders

```bash
cd backend
npm run db:migrate
npm run db:seed
```

Esto creará las tablas y datos de prueba:
- 2 usuarios de prueba
- 2 proyectos
- 6 tareas distribuidas

### 6. Iniciar la Aplicación

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

La aplicación estará disponible en:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000

## 🔐 Credenciales de Prueba

| Email | Contraseña | Rol |
|-------|------------|-----|
| ana@caju.com | password123 | Owner de "Landing Page Cliente ABC" |
| carlos@caju.com | password123 | Owner de "Chatbot WhatsApp XYZ" |

## 📡 API Endpoints

### Auth
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/auth/register` | Registrar usuario |
| POST | `/api/auth/login` | Iniciar sesión |
| GET | `/api/auth/me` | Perfil actual |

### Users (Requiere JWT)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/users` | Listar usuarios |
| GET | `/api/users/:id` | Ver usuario |
| PUT | `/api/users/:id` | Editar perfil |
| DELETE | `/api/users/:id` | Eliminar usuario |

### Projects (Requiere JWT)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/projects` | Listar mis proyectos |
| POST | `/api/projects` | Crear proyecto |
| GET | `/api/projects/:id` | Ver proyecto |
| PUT | `/api/projects/:id` | Editar (solo owner) |
| DELETE | `/api/projects/:id` | Eliminar (solo owner) |
| POST | `/api/projects/:id/members` | Añadir miembro |
| DELETE | `/api/projects/:id/members/:userId` | Quitar miembro |

### Tasks (Requiere JWT + ser miembro)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/projects/:id/tasks` | Listar tareas |
| POST | `/api/projects/:id/tasks` | Crear tarea |
| GET | `/api/projects/:id/tasks/:tid` | Ver tarea |
| PUT | `/api/projects/:id/tasks/:tid` | Editar tarea |
| DELETE | `/api/projects/:id/tasks/:tid` | Eliminar tarea |
| PATCH | `/api/projects/:id/tasks/:tid/status` | Cambiar estado |

## 📦 Formato de Respuestas

Todas las respuestas siguen este formato:

```json
{
  "success": true,
  "data": { ... },
  "message": "Operación exitosa"
}
```

En caso de error:

```json
{
  "success": false,
  "data": null,
  "message": "Descripción del error",
  "errors": [
    { "field": "email", "message": "El email es requerido" }
  ]
}
```

## 🎨 Características del Frontend

### Páginas
- `/login` - Inicio de sesión
- `/register` - Registro de usuario
- `/dashboard` - Lista de proyectos
- `/projects/new` - Crear proyecto
- `/projects/:id` - Tablero Kanban
- `/projects/:id/settings` - Configuración del proyecto (solo owner)

### Componentes Principales
- `Navbar` - Barra de navegación con logo y logout
- `KanbanBoard` - Tablero con columnas drag-and-drop
- `TaskCard` - Tarjeta de tarea arrastrable
- `TaskForm` - Formulario de creación/edición
- `Modal` - Modal reutilizable
- `PrivateRoute` - Protección de rutas

## 🔄 Scripts Disponibles

### Backend
```bash
npm start       # Iniciar en producción
npm run dev     # Iniciar con nodemon
npm run db:migrate    # Ejecutar migraciones
npm run db:seed       # Ejecutar seeders
npm run db:reset      # Reset completo de BD
```

### Frontend
```bash
npm run dev     # Desarrollo con HMR
npm run build   # Build de producción
npm run preview # Preview del build
```

## 📝 Notas de Desarrollo

- Las contraseñas se hashean con bcrypt (12 salt rounds)
- Los tokens JWT expiran en 7 días
- El drag-and-drop actualiza el estado de forma optimista
- CORS configurado para aceptar peticiones del frontend
- Validación de inputs tanto en frontend como backend

---

Desarrollado para **Caju - Agencia de Soluciones Digitales e IA** 🥭
