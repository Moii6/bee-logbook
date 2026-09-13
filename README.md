# Bee Logbook — Bitácora de Eventos

Aplicación web para registrar y gestionar eventos personales con soporte de categorías, calendario, búsqueda y estadísticas. Incluye autenticación de usuarios con JWT.

> **Nombre interno:** `Bee Logbook` (título de la pestaña del navegador).  
> **Stack de deploy:** Backend en [Render](https://render.com) · Frontend en [Vercel](https://vercel.com).

---

## Tabla de contenidos

- [Descripción general](#descripción-general)
- [Arquitectura](#arquitectura)
- [Stack tecnológico](#stack-tecnológico)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Instalación y configuración](#instalación-y-configuración)
- [Variables de entorno](#variables-de-entorno)
- [Cómo ejecutar](#cómo-ejecutar)
- [Deploy en producción](#deploy-en-producción)
- [API REST](#api-rest)
- [Modelos de datos](#modelos-de-datos)
- [Componentes del frontend](#componentes-del-frontend)
- [Categorías disponibles](#categorías-disponibles)

---

## Descripción general

Bitácora de Eventos permite a cada usuario autenticado:

- Crear, editar y eliminar registros de eventos con nombre, descripción, fechas de inicio/fin y categoría.
- Explorar eventos en un calendario mensual.
- Buscar registros por texto.
- Ver estadísticas: gráfica de actividad de los últimos 7 días y distribución por categoría.
- Alternar entre modo claro y modo oscuro.

---

## Arquitectura

```
┌─────────────────────┐        HTTP / JSON        ┌──────────────────────┐
│   Frontend          │ ─────────────────────────► │   Backend            │
│   React + Vite      │ ◄───────────────────────── │   Express + Node.js  │
│   Puerto 5173       │     (proxy /api → :3001)   │   Puerto 3001        │
└─────────────────────┘                            └──────────┬───────────┘
                                                              │  Mongoose
                                                              ▼
                                                   ┌──────────────────────┐
                                                   │   MongoDB Atlas      │
                                                   └──────────────────────┘
```

- **Desarrollo:** el frontend usa el proxy de Vite (`/api → localhost:3001`), CORS sin restricciones.
- **Producción:** el frontend apunta a `VITE_API_URL` (URL de Render); el backend restringe CORS al dominio de Vercel mediante `CORS_ORIGIN`.
- La autenticación usa JWT almacenado en `localStorage` y enviado como `Bearer token` en cada petición.
- Cada usuario solo puede ver y modificar sus propios eventos (aislamiento por `userId`).

---

## Stack tecnológico

### Backend
| Paquete | Versión | Uso |
|---|---|---|
| Express | ^4.19 | Framework HTTP |
| Mongoose | ^8.5 | ODM para MongoDB |
| jsonwebtoken | ^9.0 | Autenticación JWT |
| bcryptjs | ^3.0 | Hash de contraseñas |
| dotenv | ^16.4 | Variables de entorno |
| cors | ^2.8 | Habilitar CORS |
| nodemon | ^3.1 | Recarga automática en desarrollo |

### Frontend
| Paquete | Versión | Uso |
|---|---|---|
| React | ^18.3 | Biblioteca de UI |
| Vite | ^5.4 | Bundler y servidor de desarrollo |
| Axios | ^1.20 | Cliente HTTP |
| Recharts | ^3.10 | Gráficas de estadísticas |
| Lucide React | ^1.45 | Iconos |

---

## Estructura del proyecto

```
proyecto_bitacora/
├── .gitignore
├── README.md
├── backend/
│   ├── .env                     # Variables de entorno (NO incluir en git)
│   ├── .env.example             # Plantilla de variables de entorno
│   ├── package.json
│   └── src/
│       ├── middleware/
│       │   └── auth.js          # Middleware de autenticación JWT
│       ├── models/
│       │   ├── Event.js         # Modelo de evento (Mongoose)
│       │   └── User.js          # Modelo de usuario (Mongoose)
│       ├── routes/
│       │   ├── auth.js          # Rutas: registro e inicio de sesión
│       │   └── events.js        # Rutas CRUD de eventos (protegidas)
│       └── server.js            # Punto de entrada del servidor
│
└── frontend/
    ├── .env                     # Variables de entorno (NO incluir en git)
    ├── .env.example             # Plantilla de variables de entorno
    ├── index.html               # HTML raíz (título: "Bee Logbook")
    ├── package.json
    ├── vite.config.js
    ├── public/
    │   └── icon.png             # Favicon de la aplicación
    └── src/
        ├── api/
        │   ├── auth.js          # Llamadas HTTP de autenticación
        │   └── events.js        # Llamadas HTTP de eventos (usa VITE_API_URL)
        ├── components/
        │   ├── AuthScreen.jsx   # Pantalla de login/registro
        │   ├── BottomNav.jsx    # Barra de navegación inferior
        │   ├── Calendar.jsx     # Calendario mensual
        │   ├── EventCard.jsx    # Tarjeta individual de evento
        │   ├── EventForm.jsx    # Formulario crear/editar evento
        │   └── SearchPanel.jsx  # Panel de búsqueda
        ├── utils/
        │   └── tags.js          # Definición de categorías y colores
        ├── App.jsx              # Componente raíz y lógica principal
        ├── App.css              # Estilos globales de la app
        ├── index.css            # Reset / estilos base globales
        └── main.jsx             # Punto de entrada de React
```

---

## Instalación y configuración

### Requisitos previos

- Node.js >= 18
- npm >= 9
- Cuenta en [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (o instancia local de MongoDB)

### 1. Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd proyecto_bitacora
```

### 2. Configurar variables de entorno

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend (solo necesario para producción; en desarrollo Vite usa proxy)
cp frontend/.env.example frontend/.env
```

Edita `backend/.env` con tus credenciales reales (ver sección [Variables de entorno](#variables-de-entorno)).

### 3. Instalar dependencias del backend

```bash
cd backend
npm install
```

### 4. Instalar dependencias del frontend

```bash
cd ../frontend
npm install
```

---

## Variables de entorno

Los archivos `.env.example` incluidos sirven de plantilla. Cópialos y rellena los valores reales.

### `backend/.env`

```env
PORT=3001
MONGO_URI=mongodb+srv://<usuario>:<password>@cluster0.xxxxxx.mongodb.net/?appName=Cluster0
JWT_SECRET=cambia_esto_por_una_clave_secreta_larga
CORS_ORIGIN=                # Dejar vacío en desarrollo; en producción: https://tu-app.vercel.app
```

| Variable | Requerida | Descripción |
|---|---|---|
| `PORT` | Sí | Puerto del servidor Express (Render lo asigna automáticamente) |
| `MONGO_URI` | Sí | Cadena de conexión a MongoDB Atlas |
| `JWT_SECRET` | Sí | Clave secreta para firmar tokens JWT (validez: 30 días) |
| `CORS_ORIGIN` | No | Dominio del frontend permitido en producción. Si está vacío, CORS sin restricciones (desarrollo) |

### `frontend/.env`

```env
VITE_API_URL=               # Dejar vacío en desarrollo (Vite hace proxy a localhost:3001)
                            # En producción: https://tu-backend.onrender.com
```

| Variable | Requerida | Descripción |
|---|---|---|
| `VITE_API_URL` | No | URL base del backend. Si está vacía, las llamadas a `/api/*` van al proxy de Vite |

> **Importante:** los archivos `.env` están incluidos en `.gitignore` y nunca deben subirse al repositorio.

---

## Cómo ejecutar

### Desarrollo (ambos servidores simultáneos)

Terminal 1 — Backend:
```bash
cd backend
npm run dev       # nodemon, recarga automática
```

Terminal 2 — Frontend:
```bash
cd frontend
npm run dev       # Vite en http://localhost:5173
```

### Producción (previsualización local)

```bash
# Backend
cd backend
npm start

# Frontend — generar build estático
cd frontend
npm run build     # Genera /frontend/dist/
npm run preview   # Previsualizar el build en local
```

---

## Deploy en producción

El proyecto está preparado para desplegar backend en **Render** y frontend en **Vercel**.

### Backend → Render

1. Crea un nuevo **Web Service** en Render apuntando al directorio `backend/`.
2. Configura el comando de arranque: `npm start`
3. Agrega las variables de entorno en el panel de Render:
   - `MONGO_URI` → tu cadena de Atlas
   - `JWT_SECRET` → clave secreta
   - `CORS_ORIGIN` → `https://tu-app.vercel.app`
4. Render asigna `PORT` automáticamente; no es necesario definirlo.

### Frontend → Vercel

1. Importa el repositorio en Vercel y selecciona `frontend/` como **Root Directory**.
2. Vercel detecta Vite automáticamente (`npm run build`, output `dist/`).
3. Agrega la variable de entorno:
   - `VITE_API_URL` → `https://tu-backend.onrender.com`

> En producción no existe el proxy de Vite: el frontend llama directamente a la URL de Render usando `VITE_API_URL`.

---

## API REST

Base URL: `http://localhost:3001/api`

### Autenticación

No requieren token.

#### `POST /auth/register` — Registrar usuario

**Body:**
```json
{
  "name": "string",
  "email": "string",
  "password": "string (mín. 6 caracteres)"
}
```

**Respuesta 201:**
```json
{
  "token": "jwt_token",
  "user": { "id": "...", "name": "...", "email": "..." }
}
```

| Código | Significado |
|---|---|
| 201 | Usuario creado correctamente |
| 400 | Campos faltantes o email ya registrado |

---

#### `POST /auth/login` — Iniciar sesión

**Body:**
```json
{
  "email": "string",
  "password": "string"
}
```

**Respuesta 200:**
```json
{
  "token": "jwt_token",
  "user": { "id": "...", "name": "...", "email": "..." }
}
```

| Código | Significado |
|---|---|
| 200 | Login exitoso |
| 400 | Campos faltantes |
| 401 | Email o contraseña incorrectos |

---

### Eventos

Todas las rutas de eventos requieren el header:

```
Authorization: Bearer <jwt_token>
```

#### `GET /events` — Listar todos los eventos del usuario

**Respuesta 200:** array de objetos `Event` ordenados por `startDate` ascendente.

---

#### `GET /events/:id` — Obtener un evento por ID

**Respuesta 200:** objeto `Event`.

| Código | Significado |
|---|---|
| 200 | Evento encontrado |
| 404 | Evento no existe o no pertenece al usuario |

---

#### `POST /events` — Crear evento

**Body:**
```json
{
  "name": "string (requerido)",
  "description": "string (opcional)",
  "startDate": "ISO 8601 date (requerido)",
  "endDate": "ISO 8601 date (requerido, >= startDate)",
  "tag": "trabajo | personal | salud | finanzas | eventos | null"
}
```

**Respuesta 201:** objeto `Event` creado.

| Código | Significado |
|---|---|
| 201 | Evento creado |
| 400 | Validación fallida |
| 401 | Token ausente o inválido |

---

#### `PUT /events/:id` — Actualizar evento

**Body:** mismos campos que `POST /events`.

**Respuesta 200:** objeto `Event` actualizado.

| Código | Significado |
|---|---|
| 200 | Evento actualizado |
| 400 | Validación fallida |
| 404 | Evento no existe o no pertenece al usuario |

---

#### `DELETE /events/:id` — Eliminar evento

**Respuesta 200:**
```json
{ "message": "Registro eliminado" }
```

| Código | Significado |
|---|---|
| 200 | Eliminado correctamente |
| 404 | Evento no existe o no pertenece al usuario |

---

#### `GET /health` — Health check

```json
{ "status": "ok" }
```

---

## Modelos de datos

### User

| Campo | Tipo | Requerido | Descripción |
|---|---|---|---|
| `name` | String | Sí | Nombre del usuario |
| `email` | String | Sí | Email único (índice) |
| `password` | String | Sí | Hash bcrypt (salt rounds: 12) |
| `createdAt` | Date | Auto | Timestamp de creación |
| `updatedAt` | Date | Auto | Timestamp de modificación |

> La contraseña se hashea automáticamente antes de guardar mediante un hook `pre('save')`.

---

### Event

| Campo | Tipo | Requerido | Descripción |
|---|---|---|---|
| `name` | String | Sí | Nombre del evento |
| `description` | String | No | Descripción (default: `""`) |
| `startDate` | Date | Sí | Fecha de inicio |
| `endDate` | Date | Sí | Fecha de fin (debe ser >= `startDate`) |
| `tag` | String (enum) | No | Categoría del evento (default: `null`) |
| `userId` | ObjectId (ref User) | Sí | Propietario del evento |
| `createdAt` | Date | Auto | Timestamp de creación |
| `updatedAt` | Date | Auto | Timestamp de modificación |

---

## Componentes del frontend

| Componente | Archivo | Descripción |
|---|---|---|
| `App` | `App.jsx` | Raíz de la app. Maneja estado global, rutas de vistas y modales |
| `AuthScreen` | `AuthScreen.jsx` | Pantalla de login y registro de usuarios |
| `BitacoraView` | `App.jsx` | Vista principal con lista de eventos recientes |
| `ExplorarView` | `App.jsx` | Vista de calendario para navegar por fechas |
| `EstadisticasView` | `App.jsx` | Vista con gráficas de actividad y distribución por categoría |
| `AjustesView` | `App.jsx` | Vista de configuración de cuenta y apariencia |
| `EventCard` | `EventCard.jsx` | Tarjeta de evento con opciones de editar/eliminar |
| `EventForm` | `EventForm.jsx` | Formulario para crear o editar un evento |
| `Calendar` | `Calendar.jsx` | Calendario mensual con marcadores de eventos |
| `SearchPanel` | `SearchPanel.jsx` | Panel deslizable de búsqueda por texto |
| `BottomNav` | `BottomNav.jsx` | Barra de navegación inferior entre las 4 vistas |

### Estado global (`App`)

| Estado | Tipo | Descripción |
|---|---|---|
| `user` | Object / null | Usuario autenticado (persiste en `localStorage`) |
| `events` | Array | Lista de eventos del usuario |
| `loading` | Boolean | Indicador de carga inicial |
| `apiError` | String | Mensaje de error de API mostrado al usuario |
| `activeTab` | String | Vista activa: `bitacora`, `explorar`, `estadisticas`, `ajustes` |
| `showForm` | Boolean | Controla visibilidad del modal de nuevo evento |
| `editingEvent` | Object / null | Evento en edición (activa el modal en modo edición) |
| `showSearch` | Boolean | Controla visibilidad del panel de búsqueda |
| `darkMode` | Boolean | Modo oscuro (persiste en `localStorage`) |

---

## Categorías disponibles

| ID | Etiqueta | Color |
|---|---|---|
| `trabajo` | Trabajo | `#ef4444` (rojo) |
| `personal` | Personal | `#3b82f6` (azul) |
| `salud` | Salud | `#8b5cf6` (violeta) |
| `finanzas` | Finanzas | `#22c55e` (verde) |
| `eventos` | Eventos | `#f97316` (naranja) |
| `null` | Sin categoría | — |