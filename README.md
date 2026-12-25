# Silva Industrias — Turismo con alma en La Paz

Aplicación web completa de turismo enfocada en el departamento de La Paz, Bolivia: catálogo de atractivos paceños, disponibilidad por fechas, reservas en bolivianos (Bs), reseñas y panel de administración. Frontend en React 19 + Vite y API en Node/Express 5 con PostgreSQL real vía Prisma.

---

## Stack

| Capa | Tecnología |
| --- | --- |
| Frontend | React 19, Vite 8, React Router 7, TanStack Query 5 |
| Estilos | Tailwind CSS 4, Framer Motion (`motion`), Lucide |
| Formularios | react-hook-form + Zod (`@turismo/shared`) |
| Backend | Node 20+, Express 5, TypeScript ESM, Pino |
| Base de datos | PostgreSQL 16 + Prisma 6 |
| Seguridad | argon2id, JWT en cookies HttpOnly, refresh token rotation, Helmet, CORS estricto, rate limit, CSRF por `Origin` |
| Monorepo | npm workspaces: raíz (frontend), `server/`, `shared/` |

---

## Requisitos

- Node.js 20 o superior y npm 10+.
- PostgreSQL 16 (Docker o instalación local).
- Puerto libre `5432` (PostgreSQL), `4000` (API) y `5173` (frontend).

---

## Puesta en marcha

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar variables de entorno

```bash
cp server/.env.example server/.env
```

Edita `server/.env` y cambia al menos los dos secretos JWT (mínimo 32 caracteres). El resto de valores por defecto funciona en local:

```env
NODE_ENV=development
PORT=4000
DATABASE_URL="postgresql://turismo:turismo_dev_pass@localhost:5432/turismo?schema=public"
CORS_ORIGIN=http://localhost:5173
COOKIE_SECURE=false
JWT_ACCESS_SECRET=...
JWT_REFRESH_SECRET=...
TAX_RATE=0.13
```

El frontend no necesita `.env` para desarrollo: Vite hace proxy de `/api` y `/uploads` a `http://localhost:4000`. Si quieres apuntar a otra API, copia `.env.example` a `.env` y ajusta `VITE_API_URL` (por defecto `/api/v1`).

### 3. Levantar PostgreSQL

**Opción A — Docker (recomendada en equipos con virtualización):**

```bash
npm run db:up
```

Esto arranca PostgreSQL 16 con usuario `turismo`, contraseña `turismo_dev_pass` y base `turismo`. Adminer opcional:

```bash
docker compose --profile tools up -d
# http://localhost:8080
```

**Opción B — PostgreSQL local ya instalado:**

```sql
CREATE ROLE turismo WITH LOGIN PASSWORD 'turismo_dev_pass';
CREATE DATABASE turismo OWNER turismo;
```

Comprueba que escucha en `localhost:5432` y que la `DATABASE_URL` del `.env` coincide.

### 4. Migrar y sembrar la base de datos

```bash
npm run db:migrate
npm run db:seed
```

El seed es idempotente en lo esencial: crea 8 categorías, 12 destinos del departamento de La Paz con galería, 3 usuarios, reseñas y reservas de demostración. También elimina destinos y categorías de versiones anteriores para no mezclar catálogos.

### 5. Arrancar la aplicación

```bash
npm run dev:all
```

- Frontend: http://localhost:5173
- API: http://localhost:4000
- Health check: http://localhost:4000/api/health

También puedes arrancar cada parte por separado con `npm run dev` y `npm run dev:server`.

### 6. Encender y apagar todo (Windows)

En la raíz del proyecto hay dos scripts de PowerShell pensados para este entorno local con PostgreSQL portable:

```powershell
# Encender PostgreSQL + API + Frontend
.\iniciar.ps1

# Apagar API + Frontend + PostgreSQL
.\apagar.ps1          # pide confirmación
.\apagar.ps1 -Force   # sin preguntar
```

Si PowerShell bloquea la ejecución de scripts:

```powershell
powershell -ExecutionPolicy Bypass -File .\iniciar.ps1
powershell -ExecutionPolicy Bypass -File .\apagar.ps1
```

`iniciar.ps1` arranca PostgreSQL si no está activo y luego ejecuta `npm run dev:all` en primer plano: detén web + API con `Ctrl+C` y PostgreSQL seguirá activo hasta que ejecutes `apagar.ps1`.

---

## Credenciales de demostración

| Rol | Email | Contraseña |
| --- | --- | --- |
| Administrador | `admin@silvaindustrias.app` | `Admin12345!` |
| Viajero | `viajero@silvaindustrias.app` | `Viajero123!` |
| Viajera | `lucia@silvaindustrias.app` | `Lucia12345!` |

En la pantalla de login hay botones para rellenar las credenciales automáticamente.

---

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Frontend Vite en `5173` |
| `npm run dev:server` | API con `tsx watch` en `4000` |
| `npm run dev:all` | Frontend + API en paralelo |
| `npm run build` | Compila `shared`, `server` y frontend |
| `npm run build:web` | Typecheck + build solo del frontend |
| `npm run build:shared` | Compila el paquete compartido |
| `npm run typecheck -w server` | Typecheck del backend |
| `npm run db:migrate` | Crea/aplica migraciones Prisma en desarrollo |
| `npm run db:deploy` | Aplica migraciones en producción |
| `npm run db:seed` | Ejecuta el seed de demo |
| `npm run db:studio` | Abre Prisma Studio |
| `npm run db:up` / `npm run db:down` | Arranca/para PostgreSQL con Docker |
| `npm run lint` | ESLint |

---

## Funcionalidades

### Público

- Portada con hero de La Paz, categorías y destinos destacados.
- Catálogo con filtros por categoría, precio en bolivianos, ubicación, búsqueda y ordenación; estado en la URL y paginación.
- Detalle con galería, características, precios, valoraciones y destinos relacionados.
- Disponibilidad real por rango de fechas y número de viajeros.
- Reseñas con media y distribución de puntuaciones.

### Usuario autenticado

- Registro e inicio de sesión con validación Zod.
- Reserva con desglose de precio (subtotal + IVA 13 %), clave de idempotencia y prevención de sobreventa.
- “Mis reservas” con próximos viajes, historial y cancelación.
- Reseña habilitada solo tras un viaje completado.

### Administración (`/admin`)

- Métricas: ingresos, reservas por estado, usuarios, destinos y ranking por ingresos.
- CRUD de destinos con publicación/ocultación, galería y subida de imágenes.
- Gestión de reservas con cambio de estado.
- Gestión de usuarios: rol `USER`/`ADMIN` y activación/desactivación, con protección del último administrador.

---

## API

Base: `/api/v1`. Respuestas con envoltorio `{ data }` y errores `{ error: { code, message, details? } }`.

| Método | Ruta | Acceso |
| --- | --- | --- |
| `GET` | `/health` (en `/api`) | Público |
| `POST` | `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout` | Público |
| `GET` | `/auth/me` | Autenticado |
| `GET` | `/categories` | Público |
| `GET` | `/destinations` | Público |
| `GET` | `/destinations/:slug` | Público |
| `GET` | `/destinations/:slug/availability` | Público |
| `GET` | `/destinations/:slug/reviews` | Público |
| `POST` | `/destinations/:slug/reviews` | Autenticado con viaje completado |
| `GET` | `/bookings/me` | Autenticado |
| `POST` | `/bookings` | Autenticado (`Idempotency-Key`) |
| `POST` | `/bookings/:id/cancel` | Propietario o admin |
| `GET` | `/admin/stats` | Admin |
| `GET/POST/PATCH/DELETE` | `/admin/destinations/*` | Admin |
| `GET/PATCH` | `/admin/bookings/*` | Admin |
| `GET/PATCH` | `/admin/users/*` | Admin |
| `POST` | `/admin/uploads` | Admin |

### Reglas de negocio

- Moneda `BOB` (símbolo `Bs`), locale `es-BO`, IVA boliviano del 13 % configurable con `TAX_RATE`.
- El catálogo cubre exclusivamente el departamento de La Paz: Titicaca, Tiwanaku, Cordillera Real, Yungas, Madidi y la ciudad de La Paz.
- El precio se calcula siempre en backend; el frontend solo lo muestra.
- La disponibilidad se valida con bloqueo `SELECT ... FOR UPDATE`, de modo que dos reservas simultáneas no pueden sobrepasar el aforo diario.
- El campo `idempotency_key` (único por usuario) evita duplicar reservas al reintentar.
- Un usuario no puede resenar un destino sin una reserva `COMPLETED`.
- No se puede degradar ni desactivar al último administrador activo.

---

## Seguridad

- Contraseñas con **argon2id** (`@node-rs/argon2`).
- Access token JWT de 15 minutos y refresh token de 7 días, ambos en cookies `HttpOnly`, `SameSite=Strict` y `Secure` en producción. Nunca se guardan en `localStorage`.
- **Rotación de refresh token** en cada uso; si se reutiliza un token rotado se revoca toda la familia de sesiones.
- Validación estricta con Zod en body, query y params.
- Helmet, CORS limitado a `CORS_ORIGIN`, rate limit en autenticación y comprobación CSRF por cabecera `Origin` en métodos mutables.
- RBAC en middleware (`USER` / `ADMIN`) y comprobación de propiedad en reservas.
- Subida de imágenes limitada por tipo MIME y tamaño (5 MB).

---

## Estructura

```
.
├── src/                  # Frontend React
│   ├── components/       # UI, layout, destinos, reservas, reseñas
│   ├── pages/            # Páginas públicas, privadas y admin
│   ├── lib/              # Cliente API, formato, endpoints, query client
│   └── providers/        # AuthProvider
├── server/
│   ├── prisma/           # schema.prisma, migraciones y seed
│   └── src/
│       ├── modules/      # auth, destinations, bookings, reviews, admin
│       ├── middleware/   # auth, rbac, validate, csrf, rate limit, errores
│       ├── lib/          # jwt, password, serializers, apiError
│       └── config/       # env, cookies, logger
├── shared/               # Tipos, esquemas Zod y constantes compartidas
└── docker-compose.yml    # PostgreSQL 16 + Adminer
```

---

## Build de producción

```bash
npm run build            # shared + server + frontend
npm run db:deploy        # migraciones en la base de producción
npm run start -w server  # API compilada
npm run preview          # sirve dist/ del frontend
```

En producción configura `NODE_ENV=production`, `COOKIE_SECURE=true`, secretos JWT fuertes, `CORS_ORIGIN` con el dominio real y una `DATABASE_URL` gestionada. El frontend puede servirse desde cualquier CDN/estático; recuerda mantener el proxy de `/api` y `/uploads` hacia la API.

---

## Notas

- **Sin pasarela de pago real**: el MVP confirma reservas sin cobro. El texto de la interfaz lo indica.
- **Imágenes**: las fotografías del catálogo proceden de Wikimedia Commons y se sirven por URL. En producción conviene alojarlas en un almacenamiento propio para no depender de terceros.
- **Subidas locales**: las imágenes subidas desde el panel se guardan en `server/uploads` y se sirven en `/uploads`. En producción conviene sustituirlo por almacenamiento de objetos.
- **Docker en esta máquina**: la virtualización está deshabilitada en el firmware, por lo que Docker Desktop no arranca. Se validó todo con PostgreSQL 16 portable local. En un equipo con virtualización activa, `npm run db:up` es suficiente.
- **Sin correo transaccional**: no se envían emails de confirmación en el MVP.
- El proyecto no incluye repositorio git inicializado; todos los archivos están listos para versionar.
