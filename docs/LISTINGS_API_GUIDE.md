# 📋 Guía Completa de Endpoints de Listings (Publicaciones)

## Introducción

Este documento describe todos los endpoints disponibles para gestionar publicaciones (listings) en la API de modorural. Incluye ejemplos de uso, parámetros de filtrado, paginación y casos de uso comunes.

---

## 📑 Tabla de Contenidos

1. [Búsqueda y Listado](#búsqueda-y-listado)
2. [Creación y Gestión](#creación-y-gestión)
3. [Métricas y Tracking](#métricas-y-tracking)
4. [Endpoints Especiales](#endpoints-especiales)
5. [Parámetros de Filtrado](#parámetros-de-filtrado)
6. [Ejemplos Completos](#ejemplos-completos)

---

## 🔍 Búsqueda y Listado

### GET `/listings` - Listado General con Filtros y Paginación

Obtiene un listado paginado de publicaciones con soporte para búsqueda, filtros por empresa, categoría, condición y estado.

#### **Endpoint**
```
GET /listings
```

#### **Parámetros Query**

| Parámetro | Tipo | Requerido | Descripción | Ejemplo |
|-----------|------|-----------|-------------|---------|
| `q` | string | No | Búsqueda de texto (título o descripción) | `?q=tractor` |
| `companyId` | string (UUID) | No | Filtrar por empresa | `?companyId=550e8400-e29b-41d4-a716-446655440000` |
| `categoryId` | string | No | Filtrar por categoría | `?categoryId=maquinaria` |
| `condition` | string | No | Filtrar por condición (ej: "nuevo", "usado") | `?condition=usado` |
| `isActive` | boolean | No | Filtrar por estado activo/inactivo | `?isActive=true` |
| `isApproved` | boolean | No | Filtrar por aprobación (solo admin) | `?isApproved=true` |
| `page` | number | No | Número de página (default: 1, min: 1) | `?page=2` |
| `limit` | number | No | Items por página (default: 20, max: 100) | `?limit=50` |

#### **Respuesta Exitosa (200)**
```json
{
  "items": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "userId": "user-123",
      "title": "Tractor John Deere 2020",
      "description": "Excelente estado...",
      "categoryId": "maquinaria",
      "subcategoryId": "tractores",
      "companyId": "company-456",
      "year": 2020,
      "hours": 1500,
      "condition": "usado",
      "locationCity": "Montevideo",
      "locationProvince": "Montevideo",
      "locationCountryCode": "UY",
      "isVerified": true,
      "isActive": true,
      "isApproved": true,
      "whatsappNumber": "+598912345678",
      "views": 245,
      "clicks": 18,
      "createdAt": "2025-12-20T10:30:00Z",
      "updatedAt": "2025-12-27T15:45:00Z"
    }
    // ... más items
  ],
  "total": 256,
  "page": 1,
  "limit": 20
}
```

#### **Errores Comunes**

- `400 Bad Request`: Parámetros inválidos (page < 1, limit > 100)
- `404 Not Found`: Categoría o empresa no existe

---

### GET `/listings/:id` - Obtener Detalle de una Publicación

Obtiene todos los detalles de una publicación específica.

#### **Endpoint**
```
GET /listings/:id
```

#### **Parámetros**

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `id` | string (UUID) | ID único de la publicación |

#### **Ejemplo**
```
GET /listings/550e8400-e29b-41d4-a716-446655440000
```

#### **Respuesta Exitosa (200)**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "userId": "user-123",
  "title": "Tractor John Deere 2020",
  "description": "En excelente estado...",
  "categoryId": "maquinaria",
  "subcategoryId": "tractores",
  "companyId": "company-456",
  "year": 2020,
  "hours": 1500,
  "condition": "usado",
  "locationCity": "Montevideo",
  "locationProvince": "Montevideo",
  "locationCountryCode": "UY",
  "isVerified": true,
  "isActive": true,
  "isApproved": true,
  "whatsappNumber": "+598912345678",
  "views": 245,
  "clicks": 18,
  "createdAt": "2025-12-20T10:30:00Z",
  "updatedAt": "2025-12-27T15:45:00Z"
}
```

---

### GET `/listings/top-viewed/last-48h` - Top Publicaciones por Vistas

Obtiene las publicaciones más vistas en las últimas 48 horas. Útil para mostrar trending en el home.

#### **Endpoint**
```
GET /listings/top-viewed/last-48h
```

#### **Parámetros Query**

| Parámetro | Tipo | Default | Máx | Descripción |
|-----------|------|---------|-----|-------------|
| `limit` | number | 8 | 100 | Cantidad de resultados |

#### **Ejemplo**
```
GET /listings/top-viewed/last-48h?limit=10
```

#### **Respuesta Exitosa (200)**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Tractor John Deere 2020",
    "views": 512,
    "clicks": 42,
    // ... otros campos
  },
  // ... más items ordenados por views DESC
]
```

---

### GET `/listings/latest` - Últimas Publicaciones

Obtiene las publicaciones más recientemente creadas. Ideal para mostrar "Novedades" en el home.

#### **Endpoint**
```
GET /listings/latest
```

#### **Parámetros Query**

| Parámetro | Tipo | Default | Máx | Descripción |
|-----------|------|---------|-----|-------------|
| `limit` | number | 8 | 100 | Cantidad de resultados |

#### **Ejemplo**
```
GET /listings/latest?limit=12
```

#### **Respuesta Exitosa (200)**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "title": "Cosechadora 2024 Nueva",
    "createdAt": "2025-12-27T15:45:00Z",
    // ... otros campos
  },
  // ... más items ordenados por createdAt DESC
]
```

---

### GET `/listings/latest-by-category/:categoryId` - Últimas por Categoría

Obtiene las publicaciones más recientes de una categoría específica.

#### **Endpoint**
```
GET /listings/latest-by-category/:categoryId
```

#### **Parámetros**

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `categoryId` | string | Slug o ID de la categoría |
| `limit` | number (query) | Cantidad de resultados (default: 8, max: 100) |

#### **Ejemplo**
```
GET /listings/latest-by-category/maquinaria?limit=6
```

#### **Respuesta Exitosa (200)**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440002",
    "title": "Sembradora Justo 2023",
    "categoryId": "maquinaria",
    "createdAt": "2025-12-27T14:30:00Z",
    // ... otros campos
  },
  // ... más items
]
```

---

## ➕ Creación y Gestión

### POST `/listings` - Crear Nueva Publicación

Crea una nueva publicación. Requiere autenticación.

#### **Endpoint**
```
POST /listings
Headers:
  Authorization: Bearer {access_token}
  Content-Type: application/json
```

#### **Body (CreateListingDto)**

```json
{
  "title": "Tractor John Deere 2020",
  "description": "En excelente estado, poco uso",
  "userId": "user-123",
  "categoryId": "maquinaria",
  "subcategoryId": "tractores",
  "companyId": "company-456",
  "whatsappNumber": "+598912345678"
}
```

#### **Campos Requeridos**
- `title` (string, max 255)
- `userId` (string UUID, se usa automáticamente si no se envía)

#### **Campos Opcionales**
- `description` (string, max 5000)
- `categoryId` (string)
- `subcategoryId` (string)
- `companyId` (string UUID)
- `whatsappNumber` (string, formato: +598XXXXXXXXX)

#### **Respuesta Exitosa (201)**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440003",
  "userId": "user-123",
  "title": "Tractor John Deere 2020",
  "description": "En excelente estado, poco uso",
  "categoryId": "maquinaria",
  "subcategoryId": "tractores",
  "companyId": "company-456",
  "isActive": true,
  "isApproved": false,
  "isVerified": false,
  "views": 0,
  "clicks": 0,
  "createdAt": "2025-12-27T16:00:00Z",
  "updatedAt": "2025-12-27T16:00:00Z"
}
```

#### **Errores**

- `400 Bad Request`: Campos faltantes o inválidos
- `401 Unauthorized`: Token no válido o expirado
- `404 Not Found`: Usuario, categoría o empresa no existe

---

### PATCH `/listings/:id` - Actualizar Publicación

Actualiza los campos de una publicación existente. Solo el propietario o admin puede actualizar.

#### **Endpoint**
```
PATCH /listings/:id
Headers:
  Authorization: Bearer {access_token}
  Content-Type: application/json
```

#### **Body (UpdateListingDto)**

Todos los campos son opcionales:

```json
{
  "title": "Tractor John Deere 2020 - OFERTA",
  "description": "Actualización de descripción...",
  "categoryId": "maquinaria",
  "subcategoryId": "tractores",
  "whatsappNumber": "+598912345678",
  "isActive": true,
  "isVerified": true
}
```

#### **Respuesta Exitosa (200)**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440003",
  "title": "Tractor John Deere 2020 - OFERTA",
  "description": "Actualización de descripción...",
  // ... campos actualizados
  "updatedAt": "2025-12-27T16:30:00Z"
}
```

#### **Errores**

- `400 Bad Request`: Datos inválidos
- `401 Unauthorized`: No autenticado
- `403 Forbidden`: No es propietario
- `404 Not Found`: Publicación no existe

---

### DELETE `/listings/:id` - Eliminar Publicación

Elimina una publicación. Solo el propietario o admin puede eliminar.

#### **Endpoint**
```
DELETE /listings/:id
Headers:
  Authorization: Bearer {access_token}
```

#### **Respuesta Exitosa (200 o 204)**
```json
{
  "success": true
}
```

#### **Errores**

- `401 Unauthorized`: No autenticado
- `403 Forbidden`: No es propietario
- `404 Not Found`: Publicación no existe

---

### PATCH `/listings/:id/active` - Activar/Desactivar Publicación

Cambia el estado activo/inactivo de una publicación. Solo el propietario puede cambiar.

#### **Endpoint**
```
PATCH /listings/:id/active?active=true
Headers:
  Authorization: Bearer {access_token}
```

#### **Parámetros Query**

| Parámetro | Tipo | Default | Descripción |
|-----------|------|---------|-------------|
| `active` | boolean | false | true = activa, false = inactiva |

#### **Ejemplo**
```
PATCH /listings/550e8400-e29b-41d4-a716-446655440003/active?active=false
```

#### **Respuesta Exitosa (200)**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440003",
  "isActive": false,
  "updatedAt": "2025-12-27T16:45:00Z"
}
```

---

### PATCH `/listings/:id/approve` - Aprobar/Rechazar Publicación

Aprueba o rechaza una publicación. **Solo administradores pueden usar este endpoint.**

#### **Endpoint**
```
PATCH /listings/:id/approve?approved=true
Headers:
  Authorization: Bearer {admin_token}
```

#### **Parámetros Query**

| Parámetro | Tipo | Default | Descripción |
|-----------|------|---------|-------------|
| `approved` | boolean | false | true = aprobada, false = rechazada |

#### **Ejemplo**
```
PATCH /listings/550e8400-e29b-41d4-a716-446655440003/approve?approved=true
```

#### **Respuesta Exitosa (200)**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440003",
  "isApproved": true,
  "updatedAt": "2025-12-27T17:00:00Z"
}
```

#### **Errores**

- `401 Unauthorized`: No autenticado
- `403 Forbidden`: No es administrador
- `404 Not Found`: Publicación no existe

---

## 📊 Métricas y Tracking

### POST `/listings/:id/view` - Registrar Vista

Incrementa el contador de vistas de una publicación. Puede ser llamado públicamente (sin autenticación).

#### **Endpoint**
```
POST /listings/:id/view
```

#### **Parámetros**

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `id` | string (UUID) | ID de la publicación |

#### **Body (Opcional)**

```json
{
  "source": "home",
  "ref": "trending"
}
```

#### **Respuesta Exitosa (200)**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440003",
  "views": 246
}
```

#### **Respuesta Alternativa (204)**
Si no hay body de respuesta, el status es 204 (No Content).

---

### POST `/listings/:id/click` - Registrar Click

Incrementa el contador de clicks (contactos) de una publicación. Puede ser llamado públicamente.

#### **Endpoint**
```
POST /listings/:id/click
```

#### **Parámetros**

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `id` | string (UUID) | ID de la publicación |

#### **Body (Opcional)**

```json
{
  "action": "contact",
  "source": "listing-detail"
}
```

#### **Respuesta Exitosa (200)**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440003",
  "clicks": 19
}
```

---

## 🔗 Endpoints Especiales

### GET `/listings/:id/whatsapp` - Obtener Número de WhatsApp

Obtiene el número de WhatsApp configurado para una publicación, útil para integración con botones de contacto.

#### **Endpoint**
```
GET /listings/:id/whatsapp
```

#### **Respuesta Exitosa (200)**
```json
{
  "listingId": "550e8400-e29b-41d4-a716-446655440003",
  "whatsappNumber": "+598912345678",
  "whatsappListeningEnabled": true
}
```

---

## 🎯 Parámetros de Filtrado

### Búsqueda de Texto (`q`)

Realiza búsqueda full-text en los títulos y descripciones de las publicaciones.

```
GET /listings?q=tractor john deere
```

**Características:**
- Case-insensitive (no importa mayúsculas/minúsculas)
- Busca en título y descripción
- Soporta búsquedas parciales

---

### Filtro por Empresa (`companyId`)

Filtra publicaciones de una empresa específica.

```
GET /listings?companyId=550e8400-e29b-41d4-a716-446655440000
```

**Notas:**
- `companyId` debe ser un UUID válido
- Devuelve solo publicaciones activas de esa empresa

---

### Filtro por Categoría (`categoryId`)

Filtra publicaciones por categoría.

```
GET /listings?categoryId=maquinaria
```

**Valores Comunes:**
- `maquinaria` - Maquinaria agrícola
- `herramientas` - Herramientas
- `repuestos` - Repuestos
- `servicios` - Servicios

---

### Filtro por Condición (`condition`)

Filtra publicaciones por condición del producto.

```
GET /listings?condition=usado
```

**Valores Comunes:**
- `nuevo` - Nuevo/sin usar
- `usado` - Usado
- `reacondicionado` - Reacondicionado
- `dañado` - Dañado/para reparar

---

### Filtro por Estado Activo (`isActive`)

Filtra publicaciones activas o inactivas.

```
GET /listings?isActive=true
```

**Valores:**
- `true` - Solo publicaciones activas
- `false` - Solo publicaciones inactivas
- No especificado - Todas las publicaciones

---

### Filtro por Aprobación (`isApproved`)

Filtra publicaciones aprobadas o pendientes (solo para admin).

```
GET /listings?isApproved=true
```

**Valores:**
- `true` - Solo aprobadas
- `false` - Solo rechazadas/pendientes
- No especificado - Solo aprobadas (público)

---

## 📄 Ejemplos Completos

### Caso 1: Buscar Tractores Usados en Montevideo

```bash
curl -X GET "http://localhost:3010/listings?q=tractor&condition=usado&categoryId=maquinaria&isActive=true&limit=20&page=1"
```

**Response:**
```json
{
  "items": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Tractor John Deere 2020",
      "condition": "usado",
      "categoryId": "maquinaria",
      "isActive": true,
      "views": 245,
      "clicks": 18,
      // ... más campos
    }
    // ... más resultados
  ],
  "total": 127,
  "page": 1,
  "limit": 20
}
```

---

### Caso 2: Obtener Publicaciones Trending

```bash
curl -X GET "http://localhost:3010/listings/top-viewed/last-48h?limit=6"
```

**Response:**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "title": "Cosechadora 2024",
    "views": 512,
    "clicks": 42
  },
  {
    "id": "550e8400-e29b-41d4-a716-446655440002",
    "title": "Tractor Massey Ferguson",
    "views": 489,
    "clicks": 38
  }
  // ... más resultados ordenados por vistas
]
```

---

### Caso 3: Crear Nueva Publicación

```bash
curl -X POST "http://localhost:3010/listings" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Tractor John Deere 2020",
    "description": "En excelente estado, poco uso",
    "categoryId": "maquinaria",
    "subcategoryId": "tractores",
    "whatsappNumber": "+598912345678"
  }'
```

**Response (201):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440003",
  "title": "Tractor John Deere 2020",
  "isActive": true,
  "isApproved": false,
  "createdAt": "2025-12-27T16:00:00Z"
}
```

---

### Caso 4: Paginación - Segunda Página

```bash
curl -X GET "http://localhost:3010/listings?q=maquinaria&page=2&limit=20"
```

**Notas de Paginación:**
- `page` comienza en 1
- El máximo de `limit` es 100
- Si hay resultados, `total` indica el número total de coincidencias

---

### Caso 5: Filtrar Publicaciones de una Empresa

```bash
curl -X GET "http://localhost:3010/listings?companyId=550e8400-e29b-41d4-a716-446655440000&isActive=true&limit=50"
```

---

### Caso 6: Registrar Vista y Click

```bash
# Registrar vista
curl -X POST "http://localhost:3010/listings/550e8400-e29b-41d4-a716-446655440003/view" \
  -H "Content-Type: application/json" \
  -d '{
    "source": "search",
    "ref": "home"
  }'

# Registrar click
curl -X POST "http://localhost:3010/listings/550e8400-e29b-41d4-a716-446655440003/click" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "contact",
    "source": "listing-detail"
  }'
```

---

## 📋 Resumen de Endpoints

| Método | Endpoint | Descripción | Requiere Auth |
|--------|----------|-------------|---------------|
| GET | `/listings` | Listado general con filtros | No |
| GET | `/listings/:id` | Detalle de publicación | No |
| GET | `/listings/top-viewed/last-48h` | Top por vistas | No |
| GET | `/listings/latest` | Últimas publicaciones | No |
| GET | `/listings/latest-by-category/:id` | Últimas por categoría | No |
| GET | `/listings/:id/whatsapp` | Número de WhatsApp | No |
| POST | `/listings` | Crear publicación | **Sí** |
| PATCH | `/listings/:id` | Actualizar publicación | **Sí** |
| DELETE | `/listings/:id` | Eliminar publicación | **Sí** |
| PATCH | `/listings/:id/active` | Cambiar estado | **Sí** |
| PATCH | `/listings/:id/approve` | Aprobar (admin) | **Sí** |
| POST | `/listings/:id/view` | Registrar vista | No |
| POST | `/listings/:id/click` | Registrar click | No |

---

## ⚙️ Consideraciones Técnicas

### Validación de Paginación
```
- Página mínima: 1
- Límite mínimo: 1
- Límite máximo: 100
- Si se envían valores fuera de rango, se normalizan automáticamente
```

### Estructura de Respuesta
Todas las respuestas usan HTTP status codes estándar:
- `200 OK` - Operación exitosa
- `201 Created` - Recurso creado
- `204 No Content` - Exitoso sin contenido
- `400 Bad Request` - Parámetros inválidos
- `401 Unauthorized` - Falta autenticación
- `403 Forbidden` - Permisos insuficientes
- `404 Not Found` - Recurso no existe

### Rate Limiting
Consulta los headers de respuesta para información de rate limiting:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1703686800
```

---

## 🔐 Seguridad

- **Autenticación**: Usa JWT tokens de Supabase en header `Authorization: Bearer {token}`
- **Validación**: Todos los parámetros son validados en el backend
- **Filtrado**: Los usuarios comunes no pueden ver campos sensibles de otros usuarios
- **Rate Limiting**: Se aplica límite de solicitudes por usuario/IP

---

## 📞 Soporte y Contacto

Para dudas o reportar errores con los endpoints, contacta al equipo de desarrollo en Slack o abre un issue en el repositorio.

