# Guía Completa API de Anuncios (Ads)

## 📋 Tabla de Contenidos
1. [Descripción General](#descripción-general)
2. [Modelo de Datos](#modelo-de-datos)
3. [Autenticación](#autenticación)
4. [Endpoints Públicos](#endpoints-públicos)
5. [Endpoints de Usuario](#endpoints-de-usuario)
6. [Endpoints de Admin](#endpoints-de-admin)
7. [Códigos de Error](#códigos-de-error)
8. [Ejemplos de Uso](#ejemplos-de-uso)
9. [Sistema de Cuotas](#sistema-de-cuotas)

---

## 🎯 Descripción General

El sistema de anuncios (Ads) de ModoRural utiliza un modelo **de dos capas**:

### Capas del Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                     Ad Slots (Catálogo)                      │
│  Ubicaciones estáticas donde pueden colocarse anuncios      │
│  Ej: home-banner, listing-card, search-featured             │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                 Ad Slot Ads (Anuncios Reales)               │
│  Solicitudes dinámicas de usuarios para mostrar anuncios    │
│  Flujo: pending → accepted/rejected → active/paused         │
└─────────────────────────────────────────────────────────────┘
```

**Base de Datos:**
- `ad_slots`: Tabla de ubicaciones estáticas (~10-20 registros)
- `ad_slot_ads`: Tabla de solicitudes/anuncios dinámicos (crece constantemente)
- `role_limits`: Tabla con límites de cuota por usuario/rol

---

## 📊 Modelo de Datos

### 1. Tabla: `ad_slots`

Almacena las ubicaciones disponibles para anuncios.

```sql
CREATE TABLE ad_slots (
  key text PRIMARY KEY,
  name text NOT NULL,
  description text,
  ad_ubication text NOT NULL DEFAULT 'ad_slot' CHECK (ad_ubication IN ('ad_slot', 'card')),
  duration_ms integer NOT NULL DEFAULT 5000,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
)
```

**Campos:**
| Campo | Tipo | Descripción |
|-------|------|-------------|
| `key` | text (PK) | Identificador único. Ej: `home-banner`, `listing-card` |
| `name` | text | Nombre legible. Ej: "Banner Principal Home" |
| `description` | text | Descripción detallada |
| `ad_ubication` | text | Tipo de ubicación: `ad_slot` (grande) o `card` (pequeño) |
| `duration_ms` | integer | Duración por defecto en milisegundos (ej: 5000 = 5 segundos) |
| `is_active` | boolean | Si la ubicación está activa para recibir anuncios |
| `created_at` | timestamptz | Timestamp de creación |
| `updated_at` | timestamptz | Timestamp de última actualización |

**Ejemplos de slots:**
```json
{
  "key": "home-banner",
  "name": "Banner Principal Home",
  "description": "Banner grande en la página de inicio",
  "ad_ubication": "ad_slot",
  "duration_ms": 5000,
  "is_active": true
}
```

### 2. Tabla: `ad_slot_ads`

Almacena las solicitudes/anuncios reales que los usuarios crean.

```sql
CREATE TABLE ad_slot_ads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slot_key text NOT NULL REFERENCES ad_slots(key) ON DELETE CASCADE,
  requester_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  company_id uuid REFERENCES companies(id) ON DELETE SET NULL,
  listing_id uuid REFERENCES listings(id) ON DELETE SET NULL,
  tabs jsonb NOT NULL DEFAULT '[]'::jsonb,
  duration_ms integer NOT NULL DEFAULT 5000,
  view_probability integer NOT NULL DEFAULT 100,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  is_active boolean NOT NULL DEFAULT true,
  impressions_count bigint NOT NULL DEFAULT 0,
  clicks_count bigint NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
)
```

**Campos:**
| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | uuid (PK) | ID único del anuncio |
| `slot_key` | text (FK) | Referencia a `ad_slots.key` |
| `requester_user_id` | uuid (FK) | Usuario que solicitó el anuncio |
| `company_id` | uuid (FK) | Empresa asociada al anuncio |
| `listing_id` | uuid (FK) | Listado/producto promocionado |
| `tabs` | jsonb | Array de pestañas con imágenes y URLs |
| `duration_ms` | integer | Duración en milisegundos |
| `view_probability` | integer | Probabilidad de visualización (0-100) |
| `status` | text | `pending` → espera aprobación, `accepted` → aprobado, `rejected` → rechazado |
| `is_active` | boolean | Si el anuncio está activo/pausado |
| `impressions_count` | bigint | Contador de impresiones |
| `clicks_count` | bigint | Contador de clics |
| `created_at` | timestamptz | Timestamp de creación |
| `updated_at` | timestamptz | Timestamp de última actualización |

**Estructura del campo `tabs` (JSONB):**
```json
[
  {
    "tab_key": "tab1",
    "image_url": "https://cdn.example.com/img1.jpg",
    "click_url": "https://example.com/product/123"
  },
  {
    "tab_key": "tab2",
    "image_url": "https://cdn.example.com/img2.jpg",
    "click_url": "https://example.com/product/456"
  }
]
```

### 3. Tabla: `role_limits`

Almacena límites de cuota por rol/usuario.

```sql
ALTER TABLE role_limits ADD COLUMN IF NOT EXISTS max_ads_requests integer NOT NULL DEFAULT 3;
ALTER TABLE role_limits ADD COLUMN IF NOT EXISTS max_ads_active integer NOT NULL DEFAULT 5;
```

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `max_ads_requests` | integer | Máximo de solicitudes pendientes permitidas |
| `max_ads_active` | integer | Máximo de anuncios activos simultáneamente |

**Restricciones de cuota:**
- Usuario no puede tener más de `max_ads_requests` anuncios en estado `pending`
- Usuario no puede tener más de `max_ads_active` anuncios en estado `accepted` + `is_active = true`

---

## 🔐 Autenticación

Todos los endpoints excepto `GET /ads/render` requieren autenticación Supabase.

**Headers requeridos:**
```
Authorization: Bearer <JWT_TOKEN_SUPABASE>
```

**Cómo obtener el token:**
1. Usuario hace login con Supabase Auth
2. Supabase devuelve `access_token`
3. Incluir ese token en header `Authorization`

**Errores de autenticación:**
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

---

## 🌐 Endpoints Públicos

### GET /ads/render

Obtiene un anuncio aleatorio para mostrar en una ubicación.

**URL:**
```
GET /ads/render?slotKey=home-banner&tabKey=tab1&type=image
```

**Parámetros Query (requeridos):**
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `slotKey` | string | Clave del slot (ej: `home-banner`) |
| `tabKey` | string | Clave de la pestaña dentro del anuncio |
| `type` | string | Tipo de contenido (ej: `image`, `video`) |

**Respuesta 200 - Anuncio encontrado:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "slot_key": "home-banner",
  "company_id": "6c8e9f5b-c4d2-48f1-9e2a-3d1b7f4a6e8c",
  "listing_id": "7d9f0e6c-d5e3-49g2-af3b-4e2c8g5b7f9d",
  "tabs": [
    {
      "tab_key": "tab1",
      "image_url": "https://cdn.example.com/img1.jpg",
      "click_url": "https://example.com/product/123"
    }
  ],
  "duration_ms": 5000,
  "view_probability": 100
}
```

**Respuesta 404 - No hay anuncios disponibles:**
```json
{
  "statusCode": 404,
  "message": "No ads found for this slot",
  "error": "Not Found"
}
```

---

## 👤 Endpoints de Usuario

### POST /ads/requests

Crea una nueva solicitud de anuncio.

**URL:**
```
POST /ads/requests
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Body (requerido):**
```json
{
  "slotKey": "home-banner",
  "companyId": "6c8e9f5b-c4d2-48f1-9e2a-3d1b7f4a6e8c",
  "listingId": "7d9f0e6c-d5e3-49g2-af3b-4e2c8g5b7f9d",
  "tabs": [
    {
      "tabKey": "tab1",
      "imageUrl": "https://cdn.example.com/img1.jpg",
      "clickUrl": "https://example.com/product/123"
    }
  ],
  "durationMs": 5000,
  "viewProbability": 100
}
```

**Campos:**
| Campo | Tipo | Requerido | Descripción |
|-------|------|-----------|-------------|
| `slotKey` | string | ✅ | Clave del slot donde mostrar el anuncio |
| `companyId` | UUID | ✅ | ID de la empresa propietaria |
| `listingId` | UUID | ❌ | ID del listado/producto |
| `tabs` | Array | ✅ | Array de pestañas del anuncio |
| `tabs[].tabKey` | string | ✅ | ID única de la pestaña |
| `tabs[].imageUrl` | string | ✅ | URL de la imagen |
| `tabs[].clickUrl` | string | ❌ | URL de destino al hacer clic |
| `durationMs` | integer | ❌ | Duración en ms (default: 5000) |
| `viewProbability` | integer | ❌ | Probabilidad 0-100 (default: 100) |

**Respuesta 201 - Anuncio creado:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "slot_key": "home-banner",
  "requester_user_id": "12345678-1234-1234-1234-123456789012",
  "company_id": "6c8e9f5b-c4d2-48f1-9e2a-3d1b7f4a6e8c",
  "listing_id": "7d9f0e6c-d5e3-49g2-af3b-4e2c8g5b7f9d",
  "tabs": [...],
  "status": "pending",
  "is_active": true,
  "impressions_count": 0,
  "clicks_count": 0,
  "created_at": "2025-12-11T10:30:00Z",
  "updated_at": "2025-12-11T10:30:00Z"
}
```

**Respuesta 400 - Cuota excedida:**
```json
{
  "statusCode": 400,
  "message": "User has reached the maximum number of pending ad requests (3)",
  "error": "Bad Request"
}
```

**Respuesta 400 - Slot no existe:**
```json
{
  "statusCode": 400,
  "message": "Slot not found",
  "error": "Bad Request"
}
```

---

### GET /ads/requests/own

Lista los anuncios del usuario autenticado.

**URL:**
```
GET /ads/requests/own
Authorization: Bearer <JWT_TOKEN>
```

**Respuesta 200:**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "slot_key": "home-banner",
    "status": "pending",
    "is_active": true,
    "created_at": "2025-12-11T10:30:00Z",
    "updated_at": "2025-12-11T10:30:00Z",
    ...
  },
  {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "slot_key": "listing-card",
    "status": "accepted",
    "is_active": true,
    "created_at": "2025-12-10T14:15:00Z",
    "updated_at": "2025-12-11T08:45:00Z",
    ...
  }
]
```

---

### PATCH /ads/requests/:id

Actualiza un anuncio del usuario.

**URL:**
```
PATCH /ads/requests/:id
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Parámetros:**
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `id` | UUID | ID del anuncio a actualizar |

**Body (campos opcionales):**
```json
{
  "tabs": [
    {
      "tabKey": "tab1",
      "imageUrl": "https://cdn.example.com/new-img.jpg",
      "clickUrl": "https://example.com/new-url"
    }
  ],
  "durationMs": 3000,
  "viewProbability": 80
}
```

**Respuesta 200:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "tabs": [...],
  "durationMs": 3000,
  "viewProbability": 80,
  "updated_at": "2025-12-11T11:45:00Z",
  ...
}
```

---

### POST /ads/requests/:id/cancel

Cancela un anuncio del usuario.

**URL:**
```
POST /ads/requests/:id/cancel
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Body:**
```json
{
  "reason": "Cambio de planes"
}
```

**Respuesta 200:**
```json
{
  "message": "Ad request cancelled successfully",
  "id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Respuesta 403 - No es el propietario:**
```json
{
  "statusCode": 403,
  "message": "You can only cancel your own ad requests",
  "error": "Forbidden"
}
```

---

## 👨‍💼 Endpoints de Admin

### POST /ads/admin

Crea un anuncio directamente desde el panel admin (sin flujo de solicitud/aprobación).

**URL:**
```
POST /ads/admin
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Body (requerido):**
```json
{
  "slotKey": "home_mid",
  "tabs": [
    {
      "tabKey": "tab1",
      "imageUrl": "https://cdn.example.com/img1.jpg",
      "clickUrl": "https://example.com/product/123"
    },
    {
      "tabKey": "tab2",
      "imageUrl": "https://cdn.example.com/img2.jpg",
      "clickUrl": "https://example.com/product/456"
    }
  ],
  "durationMs": 5000,
  "viewProbability": 50
}
```

**Campos:**
| Campo | Tipo | Requerido | Descripción |
|-------|------|-----------|-------------|
| `slotKey` | string | ✅ | Clave del slot (ej: `home_mid`, `home_bottom`) |
| `tabs` | Array | ✅ | Array de pestañas del anuncio |
| `tabs[].tabKey` | string | ✅ | ID única de la pestaña |
| `tabs[].imageUrl` | string | ✅ | URL pública de la imagen |
| `tabs[].clickUrl` | string | ✅ | URL de destino al hacer clic |
| `durationMs` | integer | ❌ | Duración en ms (default: 5000) |
| `viewProbability` | integer | ❌ | Probabilidad 0-100 (default: 100) |

**Respuesta 201 - Anuncio creado:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "slot_key": "home_mid",
  "requester_user_id": "12345678-1234-1234-1234-123456789012",
  "tabs": [
    {
      "tab_key": "tab1",
      "image_url": "https://cdn.example.com/img1.jpg",
      "click_url": "https://example.com/product/123"
    }
  ],
  "status": "accepted",
  "is_active": true,
  "duration_ms": 5000,
  "view_probability": 50,
  "impressions_count": 0,
  "clicks_count": 0,
  "created_at": "2025-12-11T10:30:00Z",
  "updated_at": "2025-12-11T10:30:00Z"
}
```

**Respuesta 400 - Slot no existe:**
```json
{
  "statusCode": 400,
  "message": "Slot not found",
  "error": "Bad Request"
}
```

**Notas:**
- ✅ El admin es el `requester_user_id` (obtenido del JWT)
- ✅ Estado siempre `accepted` (sin necesidad de revisión)
- ✅ `is_active` siempre `true` (empieza activo inmediatamente)
- ✅ El `view_probability` se almacena como entero 0-100

---

### GET /ads/admin

Lista todos los anuncios creados por el admin.

**URL:**
```
GET /ads/admin?status=accepted&slotKey=home_mid&page=1&limit=50
Authorization: Bearer <JWT_TOKEN>
```

**Parámetros Query (opcionales):**
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `status` | string | Filtrar por estado: `pending`, `accepted`, `rejected` |
| `slotKey` | string | Filtrar por ubicación |
| `page` | integer | Página (default: 1) |
| `limit` | integer | Resultados por página (default: 50) |

**Respuesta 200 - Éxito:**
```json
{
  "items": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "slot_key": "home_mid",
      "requester_user_id": "12345678-1234-1234-1234-123456789012",
      "tabs": [
        {
          "tab_key": "tab1",
          "image_url": "https://cdn.example.com/img1.jpg",
          "click_url": "https://example.com/product/123"
        }
      ],
      "status": "accepted",
      "is_active": true,
      "duration_ms": 5000,
      "view_probability": 50,
      "impressions_count": 0,
      "clicks_count": 0,
      "created_at": "2025-12-11T10:30:00Z",
      "updated_at": "2025-12-11T10:30:00Z"
    }
  ],
  "total": 15,
  "page": 1,
  "limit": 50
}
```

---

### DELETE /ads/admin/:id

Elimina un anuncio creado por el admin.

**URL:**
```
DELETE /ads/admin/:id
Authorization: Bearer <JWT_TOKEN>
```

**Parámetros:**
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `id` | UUID | ID del anuncio a eliminar |

**Respuesta 200 - Éxito:**
```json
{
  "message": "Ad deleted successfully",
  "id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Respuesta 404 - No encontrado:**
```json
{
  "statusCode": 404,
  "message": "Ad not found",
  "error": "Not Found"
}
```

**Respuesta 400 - ID inválido:**
```json
{
  "statusCode": 400,
  "message": "Validation failed (uuid is expected)",
  "error": "Bad Request"
}
```

**Notas:**
- ✅ Solo los admins pueden eliminar anuncios
- ✅ Elimina el registro de `ad_slot_ads`
- ✅ El frontend debe limpiar imágenes de Supabase Storage antes de llamar
- ✅ La operación es idempotente

---

### GET /ads/admin/requests

Lista todas las solicitudes de anuncios (de usuarios).

**URL:**
```
GET /ads/admin/requests?status=pending&slotKey=home-banner
Authorization: Bearer <JWT_TOKEN>
```

**Parámetros Query (opcionales):**
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `status` | string | Filtrar por estado: `pending`, `accepted`, `rejected` |
| `slotKey` | string | Filtrar por ubicación |

**Respuesta 200:**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "slot_key": "home-banner",
    "requester_user_id": "12345678-1234-1234-1234-123456789012",
    "company_id": "6c8e9f5b-c4d2-48f1-9e2a-3d1b7f4a6e8c",
    "status": "pending",
    "is_active": true,
    "impressions_count": 0,
    "clicks_count": 0,
    "created_at": "2025-12-11T10:30:00Z"
  }
]
```

---

### POST /ads/admin/requests/:id/review

Aprueba o rechaza una solicitud de anuncio.

**URL:**
```
POST /ads/admin/requests/:id/review
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Body (requerido):**
```json
{
  "status": "accepted"
}
```

**Valores válidos de `status`:**
- `accepted`: Aprueba el anuncio
- `rejected`: Rechaza el anuncio

**Respuesta 200 - Aprobado:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "slot_key": "home-banner",
  "status": "accepted",
  "is_active": true,
  "updated_at": "2025-12-11T12:00:00Z"
}
```

**Respuesta 200 - Rechazado:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "slot_key": "home-banner",
  "status": "rejected",
  "is_active": false,
  "updated_at": "2025-12-11T12:00:00Z"
}
```

---

### POST /ads/admin/requests/:id/pause

Pausa un anuncio activo.

**URL:**
```
POST /ads/admin/requests/:id/pause
Authorization: Bearer <JWT_TOKEN>
```

**Respuesta 200:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "is_active": false,
  "updated_at": "2025-12-11T12:15:00Z"
}
```

**Respuesta 400 - Ya está pausado:**
```json
{
  "statusCode": 400,
  "message": "Can only pause accepted and active ads",
  "error": "Bad Request"
}
```

---

### POST /ads/admin/requests/:id/resume

Reanuda un anuncio pausado.

**URL:**
```
POST /ads/admin/requests/:id/resume
Authorization: Bearer <JWT_TOKEN>
```

**Respuesta 200:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "is_active": true,
  "updated_at": "2025-12-11T12:20:00Z"
}
```

**Respuesta 400 - Ya está activo:**
```json
{
  "statusCode": 400,
  "message": "Can only resume accepted but inactive ads",
  "error": "Bad Request"
}
```

---

## ⚠️ Códigos de Error

### 400 - Bad Request
```json
{
  "statusCode": 400,
  "message": "Validation failed (uuid is expected)",
  "error": "Bad Request"
}
```
**Causas comunes:**
- Parámetro `:id` no es UUID válido
- Campo requerido faltante
- Formato de datos incorrecto

### 401 - Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```
**Causas comunes:**
- Token JWT inválido o expirado
- Header `Authorization` faltante

### 403 - Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden",
  "error": "Forbidden"
}
```
**Causas comunes:**
- Usuario no tiene permisos (no es admin)
- Usuario intenta acceder a anuncio de otro usuario

### 404 - Not Found
```json
{
  "statusCode": 404,
  "message": "Ad not found",
  "error": "Not Found"
}
```
**Causas comunes:**
- ID de anuncio no existe
- Slot no existe

### 409 - Conflict
```json
{
  "statusCode": 409,
  "message": "User has reached the maximum number of active ads",
  "error": "Conflict"
}
```
**Causas comunes:**
- Cuota de anuncios activos excedida
- Cuota de solicitudes pendientes excedida

### 500 - Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "error": "Internal Server Error"
}
```
**Causas comunes:**
- Error en base de datos
- Error no manejado en el servidor

---

## 💡 Ejemplos de Uso

### Ejemplo 1: Usuario crea un anuncio

```bash
curl -X POST http://localhost:3010/ads/requests \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5..." \
  -H "Content-Type: application/json" \
  -d '{
    "slotKey": "home-banner",
    "companyId": "6c8e9f5b-c4d2-48f1-9e2a-3d1b7f4a6e8c",
    "listingId": "7d9f0e6c-d5e3-49g2-af3b-4e2c8g5b7f9d",
    "tabs": [
      {
        "tabKey": "tab1",
        "imageUrl": "https://cdn.example.com/banner.jpg",
        "clickUrl": "https://example.com/products"
      }
    ],
    "durationMs": 5000
  }'
```

**Respuesta:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "slot_key": "home-banner",
  "status": "pending",
  "is_active": true,
  "created_at": "2025-12-11T10:30:00Z"
}
```

### Ejemplo 2: Admin aprueba el anuncio

```bash
curl -X POST http://localhost:3010/ads/admin/requests/550e8400-e29b-41d4-a716-446655440000/review \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5..." \
  -H "Content-Type: application/json" \
  -d '{
    "status": "accepted"
  }'
```

### Ejemplo 3: Frontend obtiene anuncio para mostrar

```bash
curl -X GET "http://localhost:3010/ads/render?slotKey=home-banner&tabKey=tab1&type=image"
```

**Respuesta:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "slot_key": "home-banner",
  "tabs": [
    {
      "tab_key": "tab1",
      "image_url": "https://cdn.example.com/banner.jpg",
      "click_url": "https://example.com/products"
    }
  ],
  "duration_ms": 5000
}
```

### Ejemplo 4: Frontend en JavaScript

```javascript
// Obtener anuncio
const response = await fetch(
  'http://localhost:3010/ads/render?slotKey=home-banner&tabKey=tab1&type=image'
);
const ad = await response.json();

// Mostrar anuncio en HTML
document.getElementById('ad-container').innerHTML = `
  <img src="${ad.tabs[0].image_url}" alt="Ad" />
`;

// Al hacer clic, ir a la URL
document.querySelector('#ad-container img').onclick = () => {
  window.open(ad.tabs[0].click_url, '_blank');
};
```

---

## 📊 Sistema de Cuotas

### Límites por Rol

```sql
SELECT * FROM role_limits WHERE user_id = 'user-uuid';
```

**Respuesta típica:**
```json
{
  "user_id": "12345678-1234-1234-1234-123456789012",
  "role": "business",
  "max_ads_requests": 5,
  "max_ads_active": 10
}
```

### Reglas de Cuota

1. **Máximo de Solicitudes Pendientes (`max_ads_requests`):**
   - Usuario no puede crear más de `max_ads_requests` anuncios en estado `pending`
   - Una vez aprobado el anuncio, cambia a `accepted` y libera el slot de solicitud

2. **Máximo de Anuncios Activos (`max_ads_active`):**
   - Usuario no puede tener más de `max_ads_active` anuncios simultáneamente activos
   - Se cuenta: estado `accepted` + `is_active = true`

### Verificar Uso de Cuota

Para verificar cuántos anuncios tiene un usuario:

```javascript
// Obtener anuncios propios
const response = await fetch('http://localhost:3010/ads/requests/own', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const ads = await response.json();

// Contar por estado
const pendingCount = ads.filter(a => a.status === 'pending').length;
const activeCount = ads.filter(a => a.status === 'accepted' && a.is_active).length;

console.log(`Pendientes: ${pendingCount}, Activos: ${activeCount}`);
```

---

## 🔄 Flujo de Estados

```
                    Creado por Usuario
                            ↓
                      ┌─────────────┐
                      │   PENDING   │ (esperando revisión admin)
                      └──────┬──────┘
                             ↓
                    Admin revisa anuncio
                             ↓
                  ┌──────────────────────┐
                  ↓                      ↓
            ┌─────────────┐        ┌──────────────┐
            │  ACCEPTED   │        │  REJECTED    │
            └──────┬──────┘        └──────────────┘
                   ↓
        is_active = true/false
                   ↓
        ┌──────────────────────┐
        ↓                      ↓
   ┌────────────┐        ┌──────────┐
   │   ACTIVE   │        │  PAUSED  │
   │(mostrando) │ ←────→ │(pausado) │
   └────────────┘        └──────────┘
```

---

## 📞 Soporte

Para problemas o dudas sobre los endpoints, contacta al equipo de backend.

**Última actualización:** 11 de Diciembre de 2025
**Versión de API:** 1.0
