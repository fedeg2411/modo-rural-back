# ModoRural API - Marketplace Agropecuario

API REST desarrollada con **NestJS** + **TypeORM** + **PostgreSQL (Supabase)** para un marketplace agropecuario de maquinaria, productos y servicios rurales.

---

## 📋 Tabla de Contenidos

- [Tecnologías](#-tecnologías)
- [Instalación y Configuración](#-instalación-y-configuración)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Endpoints Disponibles](#-endpoints-disponibles)
  - [Health Check](#health-check)
  - [Categories (Categorías)](#categories-categorías)
  - [Listings (Publicaciones)](#listings-publicaciones)
- [Modelos de Datos](#-modelos-de-datos)
- [Características Implementadas](#-características-implementadas)
- [Próximos Pasos](#-próximos-pasos)

---

## 🛠️ Tecnologías

- **NestJS** 10.x - Framework Node.js progresivo para aplicaciones empresariales
- **TypeORM** 0.3.x - ORM para TypeScript y JavaScript (ES7+)
- **PostgreSQL** 17.x (Supabase) - Base de datos relacional
- **class-validator** + **class-transformer** - Validación de DTOs
- **TypeScript** 5.x

---

## 🚀 Instalación y Configuración

### 1. Clonar el repositorio e instalar dependencias

```bash
npm install
```

### 2. Configurar variables de entorno

Crear archivo `.env` en la raíz del proyecto:

```env
# Supabase project (modorural)
SUPABASE_PROJECT_ID=cemnuzzjjfamidcovttz
SUPABASE_URL=https://cemnuzzjjfamidcovttz.supabase.co

# Public anon key (anon, used for client-side/public requests)
SUPABASE_ANON_KEY=<tu-anon-key>

# Service role key (keep secret; server-side only)
SUPABASE_SERVICE_ROLE_KEY=<tu-service-role-key>

# Legacy JWT secret (base64)
SUPABASE_JWT_SECRET=<tu-jwt-secret>

# Database credentials
DB_USER=postgres
DB_PASSWORD=<tu-password>
DB_HOST=db.cemnuzzjjfamidcovttz.supabase.co
DB_PORT=5432
DB_NAME=postgres

# Standard DATABASE_URL for TypeORM
DATABASE_URL=postgres://${DB_USER}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}

# Node environment
NODE_ENV=development
```

### 3. Iniciar el servidor en modo desarrollo

```bash
npm run start:dev
```

El servidor estará disponible en `http://localhost:3010`

### 4. Build para producción

```bash
npm run build
npm run start:prod
```

---

## 📁 Estructura del Proyecto

```
src/
├── entities/               # Entidades TypeORM (mapean tablas de Supabase)
│   ├── user.entity.ts
│   ├── company.entity.ts
│   ├── category.entity.ts
│   ├── listing.entity.ts
│   ├── listing-category.entity.ts
│   ├── listing-media.entity.ts
│   ├── listing-price.entity.ts
│   ├── listing-financing.entity.ts
│   ├── favorite.entity.ts
│   ├── lead.entity.ts
│   └── index.ts
│
├── categories/             # Módulo de Categorías
│   ├── dto/
│   │   ├── create-category.dto.ts
│   │   └── update-category.dto.ts
│   ├── categories.controller.ts
│   ├── categories.service.ts
│   └── categories.module.ts
│
├── listings/               # Módulo de Publicaciones
│   ├── dto/
│   │   ├── create-listing.dto.ts
│   │   └── update-listing.dto.ts
│   ├── listings.controller.ts
│   ├── listings.service.ts
│   └── listings.module.ts
│
├── app.module.ts           # Módulo principal
├── app.controller.ts       # Controlador raíz
├── app.service.ts          # Servicio raíz
└── main.ts                 # Punto de entrada
```

---

## 🌐 Endpoints Disponibles

### Health Check

#### `GET /`
- **Descripción**: Endpoint de prueba básico
- **Respuesta**: `"Hello World!"`

#### `GET /health/db`
- **Descripción**: Verifica la conexión a la base de datos de Supabase
- **Respuesta**:
```json
{
  "connected": true,
  "now": "2025-10-12T19:30:31.608Z",
  "publicTables": 10
}
```

---

### Categories (Categorías)

#### `GET /categories`
- **Descripción**: Listar categorías con paginación y filtros
- **Query params**:
  - `page` (opcional): Número de página (default: 1)
  - `limit` (opcional): Items por página (default: 20, max: 100)
  - `parentId` (opcional): Filtrar por categoría padre
  - `q` (opcional): Búsqueda por nombre o slug
- **Respuesta**:
```json
{
  "items": [
    {
      "id": "uuid",
      "parentId": null,
      "slug": "maquinaria",
      "name": "Maquinaria Agrícola",
      "depth": 0
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 20
}
```

#### `GET /categories/:id`
- **Descripción**: Obtener detalle de una categoría
- **Respuesta**: Objeto `Category`

#### `POST /categories`
- **Descripción**: Crear nueva categoría
- **Body**:
```json
{
  "parentId": "uuid-opcional",
  "slug": "tractores",
  "name": "Tractores",
  "depth": 1
}
```
- **Validaciones**:
  - `slug`: string, 1-128 caracteres, requerido
  - `name`: string, 1-128 caracteres, requerido
  - `parentId`: UUID válido, opcional
  - `depth`: número opcional

#### `PATCH /categories/:id`
- **Descripción**: Actualizar categoría existente
- **Body**: Campos parciales de `CreateCategoryDto`

#### `DELETE /categories/:id`
- **Descripción**: Eliminar categoría
- **Respuesta**: `{ "id": "uuid" }`

---

### Listings (Publicaciones)

#### `GET /listings`
- **Descripción**: Listar publicaciones con paginación y filtros
- **Query params**:
  - `page` (opcional): Número de página (default: 1)
  - `limit` (opcional): Items por página (default: 20, max: 100)
  - `companyId` (opcional): Filtrar por empresa
  - `categoryId` (opcional): Filtrar por categoría
  - `condition` (opcional): Filtrar por condición ('Nuevo', 'Usado')
  - `isActive` (opcional): Filtrar activas/inactivas (true/false)
  - `q` (opcional): Búsqueda por título o descripción
- **Respuesta**:
```json
{
  "items": [
    {
      "id": "uuid",
      "companyId": "uuid",
      "title": "Tractor John Deere 5075E",
      "description": "...",
      "year": 2023,
      "hours": 150,
      "condition": "Usado",
      "locationCity": "Montevideo",
      "isActive": true,
      "company": { ... },
      "media": [ ... ],
      "prices": [ ... ],
      "financing": { ... }
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 20
}
```

#### `GET /listings/:id`
- **Descripción**: Obtener detalle completo de una publicación
- **Incluye**: company, media, prices, financing, categories

#### `POST /listings`
- **Descripción**: Crear nueva publicación
- **Body**:
```json
{
  "companyId": "uuid",
  "userId": "uuid-opcional",
  "title": "Tractor John Deere 5075E",
  "description": "Tractor en excelente estado...",
  "year": 2023,
  "hours": 150,
  "condition": "Usado",
  "locationCity": "Montevideo",
  "locationProvince": "Montevideo",
  "locationCountryCode": "UY",
  "isVerified": false,
  "isActive": true
}
```
- **Validaciones**:
  - `companyId`: UUID válido, requerido
  - `title`: string, 3-255 caracteres, requerido
  - `description`: string opcional
  - `year`, `hours`: números opcionales
  - `condition`: string opcional
  - Todos los campos de ubicación: strings opcionales
  - `isVerified`, `isActive`: booleanos opcionales

#### `PATCH /listings/:id`
- **Descripción**: Actualizar publicación existente
- **Body**: Campos parciales de `CreateListingDto`

#### `DELETE /listings/:id`
- **Descripción**: Eliminar publicación
- **Respuesta**: `{ "id": "uuid" }`

---

## 📊 Modelos de Datos

### Entidades Principales

#### User
- `id` (UUID, PK)
- `email` (unique)
- `passwordHash`
- `name`, `phone`
- `role`: 'nolog' | 'usuario' | 'compania' | 'administrador'
- `createdAt`

#### Company
- `id` (UUID, PK)
- `name`, `taxId`, `website`, `phone`
- `logoUrl`
- `createdAt`

#### Category
- `id` (UUID, PK)
- `parentId` (self-reference, nullable)
- `slug`, `name`, `depth`

#### Listing
- `id` (UUID, PK)
- `companyId`, `userId`
- `title`, `description`
- `year`, `hours`, `condition`
- `locationCity`, `locationProvince`, `locationCountryCode`
- `isVerified`, `isActive`
- `createdAt`, `updatedAt`

#### ListingMedia
- `id` (UUID, PK)
- `listingId` (FK)
- `url`, `kind` ('image'|'video'), `sortOrder`

#### ListingPrice
- `id` (UUID, PK)
- `listingId` (FK)
- `currency` ('USD'|'ARS'|'UYU')
- `amount`, `includesTax`, `discountPercent`
- `createdAt` (histórico de precios)

#### ListingFinancing
- `listingId` (PK, FK)
- `financingMonths`, `downPaymentPercent`
- `acceptTradeIn`, `immediateDelivery`
- `shippingIncludedNationwide`, `shippingIncludedKm`

#### Favorite
- `userId`, `listingId` (PK compuesta)
- `createdAt`

#### Lead
- `id` (UUID, PK)
- `listingId`, `fromUserId`
- `name`, `email`, `phone`, `message`
- `createdAt`

---

## ✨ Características Implementadas

### 🔐 Seguridad y Validación
- ✅ **ValidationPipe global** con `class-validator`
  - `whitelist: true` - elimina propiedades no declaradas
  - `forbidNonWhitelisted: true` - rechaza requests con campos extra
  - `transform: true` - convierte tipos automáticamente (query strings a números)
- ✅ **DTOs tipados** para todos los endpoints
- ✅ **SSL habilitado** para conexión a Supabase

### 📦 Base de Datos
- ✅ **TypeORM** configurado con PostgreSQL de Supabase
- ✅ **Entidades mapeadas** a las 10 tablas del esquema
- ✅ **Relaciones configuradas**: OneToMany, ManyToOne, OneToOne
- ✅ **Logging básico** de TypeORM (errores, schema, warnings)
- ✅ **synchronize: false** - protege esquema de producción

### 🔍 Consultas
- ✅ **Paginación** en todos los listados
- ✅ **Filtros múltiples** en Categories y Listings
- ✅ **Búsqueda por texto** (ILIKE en PostgreSQL)
- ✅ **Query Builder** para consultas complejas
- ✅ **Eager loading** de relaciones en detalle

### 🏗️ Arquitectura
- ✅ **Estructura modular** (Categories, Listings)
- ✅ **Separación de responsabilidades** (Controller → Service → Repository)
- ✅ **DTOs reutilizables** con `PartialType` de `@nestjs/mapped-types`
- ✅ **Exports de módulos** para composición

### 📝 Logging y Monitoreo
- ✅ **Log de conexión** a Supabase en arranque
  - Muestra host, database, timestamp y versión de PostgreSQL
- ✅ **Health check endpoint** (`/health/db`)
- ✅ **Logs automáticos** de NestJS (routing, módulos, errores)

---

## 🚧 Próximos Pasos

### Corto Plazo
- [ ] **Autenticación**
  - Integrar Supabase Auth (email/password, magic links)
  - JWT guards para proteger endpoints
  - Sincronizar tabla `users` con auth.users de Supabase
- [ ] **Módulos faltantes**
  - Companies (CRUD de empresas)
  - Users (gestión de usuarios)
  - Favorites (añadir/quitar favoritos)
  - Leads (gestión de consultas)
- [ ] **Media upload**
  - Integrar Supabase Storage para imágenes/videos
  - Endpoints para subir archivos de listings
- [ ] **Precio vigente**
  - Helper para obtener último precio de un listing
  - Endpoint `/listings/:id/current-price`

### Mediano Plazo
- [ ] **Búsqueda avanzada**
  - Full-text search con PostgreSQL
  - Filtros por rango de precio, año, ubicación
  - Ordenamiento múltiple
- [ ] **Roles y permisos**
  - RBAC (Role-Based Access Control)
  - Políticas RLS en Supabase
  - Guards personalizados por rol
- [ ] **Testing**
  - Unit tests (services)
  - E2E tests (endpoints)
  - Coverage > 80%
- [ ] **Documentación API**
  - Swagger/OpenAPI
  - Postman collection

### Largo Plazo
- [ ] **Performance**
  - Caché con Redis
  - Índices optimizados en BD
  - Lazy loading de relaciones grandes
- [ ] **Notificaciones**
  - Emails transaccionales
  - Push notifications
  - Webhooks
- [ ] **Analytics**
  - Tracking de vistas de listings
  - Métricas de conversión
  - Dashboard de administración

---

## 📞 Soporte

Para preguntas o issues, contactar al equipo de desarrollo.

---

## 📄 Licencia

UNLICENSED - Uso privado
