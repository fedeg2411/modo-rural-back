# 🛍️ Guía Completa API Tienda - ModoRural

## 📋 Contenido

1. [Descripción General](#descripción-general)
2. [Autenticación](#autenticación)
3. [Paginación y Filtros](#paginación-y-filtros)
4. [Endpoints de Búsqueda y Exploración](#endpoints-de-búsqueda-y-exploración)
5. [Endpoints de Gestión (Propietarios)](#endpoints-de-gestión-propietarios)
6. [Endpoints de Administración](#endpoints-de-administración)
7. [Endpoints de Métricas](#endpoints-de-métricas)
8. [Ejemplos de Uso](#ejemplos-de-uso)
9. [Códigos de Error](#códigos-de-error)
10. [Rate Limiting](#rate-limiting)

---

## Descripción General

Los endpoints de la tienda permiten:

- ✅ **Exploración**: Buscar, filtrar y paginar publicaciones
- ✅ **Descubrimiento**: Recomendaciones y items destacados
- ✅ **Gestión**: Crear, actualizar y eliminar publicaciones (propietarios)
- ✅ **Administración**: Aprobar/desaprobar publicaciones (admins)
- ✅ **Métricas**: Rastrear vistas y clics

**Base URL**: `http://localhost:3000/listings`

---

## Autenticación

### Rutas Públicas
No requieren token JWT:
- `GET /listings` (búsqueda general)
- `GET /listings/top-viewed/last-48h`
- `GET /listings/latest`
- `GET /listings/latest-by-category/:categoryId`
- `GET /listings/:id`
- `POST /listings/:id/view` (rastreo de vistas)
- `POST /listings/:id/click` (rastreo de clics)

### Rutas Protegidas
Requieren token JWT en header `Authorization: Bearer {token}`:
- `POST /listings` (crear)
- `PATCH /listings/:id` (actualizar)
- `DELETE /listings/:id` (eliminar)
- `PATCH /listings/:id/active` (cambiar estado)
- `PATCH /listings/:id/approve` (aprobar - solo admin)

**Header obligatorio para rutas protegidas**:
```
Authorization: Bearer {your_supabase_jwt_token}
Content-Type: application/json
```

---

## Paginación y Filtros

### Parámetros de Paginación

| Parámetro | Tipo | Por Defecto | Máximo | Descripción |
|-----------|------|-------------|--------|-------------|
| `page` | number | 1 | N/A | Número de página (mín: 1) |
| `limit` | number | 20 | 100 | Items por página |

### Parámetros de Filtro

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `companyId` | string | Filtrar por empresa |
| `categoryId` | string | Filtrar por categoría |
| `condition` | string | Estado: `nuevo`, `usado`, `seminuevo`, `refaccionado` |
| `isActive` | boolean | `true` o `false` (publicaciones activas/inactivas) |
| `isApproved` | boolean | `true` o `false` (aprobadas/no aprobadas) |
| `q` | string | Búsqueda por texto (titulo/descripción) |

### Ordenamiento

Por defecto: **Más recientes primero** (`createdAt DESC`)

Disponibles en respuesta:
- Por fecha de creación
- Por número de vistas (en endpoints específicos)

---

## Endpoints de Búsqueda y Exploración

### 1. Buscar y Filtrar Publicaciones

```
GET /listings?page=1&limit=20&categoryId=...&q=...
```

**Parámetros de Query**:
```
page=1              (número de página)
limit=20            (items por página, máx 100)
companyId=xxx       (opcional, filtrar por empresa)
categoryId=xxx      (opcional, filtrar por categoría)
condition=nuevo     (opcional, estado del producto)
isActive=true       (opcional, publicaciones activas)
isApproved=true     (opcional, publicaciones aprobadas)
q=zapatos           (opcional, búsqueda por texto)
```

**Respuesta**:
```json
{
  "items": [
    {
      "id": "uuid-123",
      "title": "Zapatos deportivos Nike",
      "description": "Zapatos nuevos, sin usar",
      "condition": "nuevo",
      "isActive": true,
      "isApproved": true,
      "createdAt": "2025-12-18T10:30:00Z",
      "company": {
        "id": "company-123",
        "name": "Zapatería López"
      },
      "media": [
        {
          "id": "media-123",
          "url": "https://...",
          "type": "image"
        }
      ],
      "prices": [
        {
          "currency": "USD",
          "amount": 89.99
        }
      ],
      "listingCategories": [
        {
          "category": {
            "id": "cat-456",
            "name": "Ropa y Calzado"
          }
        }
      ]
    }
  ],
  "total": 150,
  "page": 1,
  "limit": 20
}
```

**Status**: `200 OK`

---

### 2. Obtener Publicaciones Top Vistas (Últimas 48h)

```
GET /listings/top-viewed/last-48h?limit=8
```

**Parámetros de Query**:
```
limit=8    (opcional, por defecto 8, máximo 100)
```

**Respuesta**: Array de publicaciones más vistas en las últimas 48 horas

```json
{
  "items": [
    {
      "id": "uuid-123",
      "title": "Producto más visto",
      "viewCount": 245,
      "clickCount": 45,
      "...": "resto de campos"
    }
  ]
}
```

**Status**: `200 OK`

---

### 3. Obtener Publicaciones Más Recientes

```
GET /listings/latest?limit=8
```

**Parámetros de Query**:
```
limit=8    (opcional, por defecto 8, máximo 100)
```

**Respuesta**: Array de publicaciones más nuevas

```json
{
  "items": [
    {
      "id": "uuid-123",
      "title": "Nueva publicación",
      "createdAt": "2025-12-18T15:45:00Z",
      "...": "resto de campos"
    }
  ]
}
```

**Status**: `200 OK`

---

### 4. Obtener Publicaciones Recientes de una Categoría

```
GET /listings/latest-by-category/:categoryId?limit=8
```

**Parámetros de Path**:
```
:categoryId    (ID de la categoría)
```

**Parámetros de Query**:
```
limit=8    (opcional, por defecto 8, máximo 100)
```

**Respuesta**: Array de publicaciones recientes de la categoría

```json
{
  "items": [
    {
      "id": "uuid-123",
      "title": "Publicación de la categoría",
      "listingCategories": [
        {
          "category": {
            "id": "cat-456",
            "name": "Ropa y Calzado"
          }
        }
      ],
      "...": "resto de campos"
    }
  ]
}
```

**Status**: `200 OK`

---

### 5. Obtener Detalle Completo de una Publicación

```
GET /listings/:id
```

**Parámetros de Path**:
```
:id    (ID de la publicación)
```

**Respuesta**:
```json
{
  "id": "uuid-123",
  "title": "Producto detallado",
  "description": "Descripción completa...",
  "condition": "nuevo",
  "isActive": true,
  "isApproved": true,
  "userId": "user-123",
  "companyId": "company-123",
  "createdAt": "2025-12-18T10:30:00Z",
  "updatedAt": "2025-12-18T10:30:00Z",
  "company": {
    "id": "company-123",
    "name": "Empresa"
  },
  "media": [
    {
      "id": "media-123",
      "url": "https://...",
      "type": "image",
      "order": 1
    }
  ],
  "prices": [
    {
      "id": "price-123",
      "currency": "USD",
      "amount": 99.99
    }
  ],
  "financing": [
    {
      "id": "fin-123",
      "months": 12,
      "monthlyAmount": 10.00
    }
  ],
  "listingCategories": [
    {
      "category": {
        "id": "cat-456",
        "name": "Categoría"
      }
    }
  ]
}
```

**Status**: `200 OK`
**Error**: `404 Not Found` si no existe

---

### 6. Obtener Número de WhatsApp de una Publicación

```
GET /listings/:id/whatsapp
```

**Parámetros de Path**:
```
:id    (ID de la publicación)
```

**Respuesta**:
```json
{
  "id": "uuid-123",
  "whatsappNumber": "+598912345678",
  "whatsappListeningEnabled": true
}
```

**Status**: `200 OK`
**Error**: `404 Not Found` si no existe

---

## Endpoints de Gestión (Propietarios)

### 1. Crear Nueva Publicación

```
POST /listings
Authorization: Bearer {token}
Content-Type: application/json
```

**Body**:
```json
{
  "title": "Producto nuevo",
  "description": "Descripción del producto",
  "condition": "nuevo",
  "userId": "user-123",
  "companyId": "company-123",
  "whatsappNumber": "+598912345678",
  "isActive": true,
  "prices": [
    {
      "currency": "USD",
      "amount": 99.99
    }
  ],
  "financing": [
    {
      "months": 12,
      "monthlyAmount": 10.00
    }
  ],
  "listingCategories": [
    {
      "categoryId": "cat-456"
    }
  ]
}
```

**Respuesta**:
```json
{
  "id": "uuid-123",
  "title": "Producto nuevo",
  "isApproved": false,
  "createdAt": "2025-12-18T15:45:00Z",
  "...": "resto de campos"
}
```

**Status**: `201 Created`
**Errores**:
- `400 Bad Request` - Datos inválidos
- `401 Unauthorized` - Sin autenticación
- `403 Forbidden` - Usuario no propietario

---

### 2. Actualizar Publicación

```
PATCH /listings/:id
Authorization: Bearer {token}
Content-Type: application/json
```

**Parámetros de Path**:
```
:id    (ID de la publicación)
```

**Body** (campos opcionales):
```json
{
  "title": "Título actualizado",
  "description": "Nueva descripción",
  "condition": "usado",
  "whatsappNumber": "+598987654321",
  "prices": [
    {
      "currency": "USD",
      "amount": 79.99
    }
  ]
}
```

**Respuesta**: Publicación actualizada

**Status**: `200 OK`
**Errores**:
- `400 Bad Request` - Datos inválidos
- `401 Unauthorized` - Sin autenticación
- `403 Forbidden` - No eres propietario
- `404 Not Found` - Publicación no existe

---

### 3. Eliminar Publicación

```
DELETE /listings/:id
Authorization: Bearer {token}
```

**Parámetros de Path**:
```
:id    (ID de la publicación)
```

**Respuesta**:
```json
{
  "message": "Listing deleted successfully"
}
```

**Status**: `200 OK`
**Errores**:
- `401 Unauthorized` - Sin autenticación
- `403 Forbidden` - No eres propietario
- `404 Not Found` - Publicación no existe

---

### 4. Activar/Desactivar Publicación

```
PATCH /listings/:id/active?active=true
Authorization: Bearer {token}
```

**Parámetros de Path**:
```
:id    (ID de la publicación)
```

**Parámetros de Query**:
```
active=true    (true para activar, false para desactivar)
```

**Respuesta**:
```json
{
  "id": "uuid-123",
  "isActive": true,
  "message": "Listing activated successfully"
}
```

**Status**: `200 OK`
**Errores**:
- `401 Unauthorized` - Sin autenticación
- `403 Forbidden` - No eres propietario
- `404 Not Found` - Publicación no existe

---

## Endpoints de Administración

### 1. Aprobar/Desaprobar Publicación

```
PATCH /listings/:id/approve?approved=true
Authorization: Bearer {token}
```

**Requisitos**: Solo para administradores

**Parámetros de Path**:
```
:id    (ID de la publicación)
```

**Parámetros de Query**:
```
approved=true    (true para aprobar, false para desaprobar)
```

**Respuesta**:
```json
{
  "id": "uuid-123",
  "isApproved": true,
  "message": "Listing approved successfully"
}
```

**Status**: `200 OK`
**Errores**:
- `401 Unauthorized` - Sin autenticación
- `403 Forbidden` - No eres administrador
- `404 Not Found` - Publicación no existe

---

## Endpoints de Métricas

### 1. Registrar Vista de Publicación

```
POST /listings/:id/view
```

**Parámetros de Path**:
```
:id    (ID de la publicación)
```

**Respuesta**:
```json
{
  "id": "uuid-123",
  "viewCount": 246,
  "message": "View recorded"
}
```

**Status**: `201 Created`
**Error**: `404 Not Found` si no existe

---

### 2. Registrar Clic en Publicación

```
POST /listings/:id/click
```

**Parámetros de Path**:
```
:id    (ID de la publicación)
```

**Respuesta**:
```json
{
  "id": "uuid-123",
  "clickCount": 46,
  "message": "Click recorded"
}
```

**Status**: `201 Created`
**Error**: `404 Not Found` si no existe

---

## Ejemplos de Uso

### Ejemplo 1: Búsqueda Básica

**Solicitud**:
```bash
curl -X GET "http://localhost:3000/listings?page=1&limit=10&q=zapatos"
```

**Respuesta**:
```json
{
  "items": [
    {
      "id": "uuid-123",
      "title": "Zapatos Nike deportivos",
      "description": "Zapatos nuevos sin usar",
      "condition": "nuevo",
      "company": {
        "name": "Zapatería López"
      }
    }
  ],
  "total": 45,
  "page": 1,
  "limit": 10
}
```

---

### Ejemplo 2: Filtrado Avanzado

**Solicitud**:
```bash
curl -X GET "http://localhost:3000/listings?categoryId=cat-456&condition=nuevo&isApproved=true&page=1&limit=20"
```

---

### Ejemplo 3: Crear Publicación (Autenticado)

**Solicitud**:
```bash
curl -X POST "http://localhost:3000/listings" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Bicicleta Mountain Bike",
    "description": "Bicicleta nueva, sin usar",
    "condition": "nuevo",
    "companyId": "company-123",
    "whatsappNumber": "+598912345678",
    "prices": [
      {
        "currency": "USD",
        "amount": 450.00
      }
    ],
    "listingCategories": [
      {
        "categoryId": "cat-789"
      }
    ]
  }'
```

**Respuesta**:
```json
{
  "id": "new-uuid-456",
  "title": "Bicicleta Mountain Bike",
  "isApproved": false,
  "isActive": true,
  "createdAt": "2025-12-18T16:00:00Z"
}
```

---

### Ejemplo 4: Obtener Top Vistas (Últimas 48h)

**Solicitud**:
```bash
curl -X GET "http://localhost:3000/listings/top-viewed/last-48h?limit=5"
```

---

### Ejemplo 5: Registrar Vista

**Solicitud**:
```bash
curl -X POST "http://localhost:3000/listings/uuid-123/view"
```

**Respuesta**:
```json
{
  "id": "uuid-123",
  "viewCount": 250,
  "message": "View recorded"
}
```

---

## Códigos de Error

| Código | Significado | Descripción |
|--------|-------------|-------------|
| `200` | OK | Solicitud exitosa |
| `201` | Created | Recurso creado exitosamente |
| `400` | Bad Request | Datos inválidos o malformados |
| `401` | Unauthorized | Autenticación requerida o token inválido |
| `403` | Forbidden | No tienes permisos para esta acción |
| `404` | Not Found | Recurso no encontrado |
| `409` | Conflict | Conflicto de datos |
| `422` | Unprocessable Entity | Datos no procesables |
| `500` | Internal Server Error | Error interno del servidor |

---

## Rate Limiting

### Límites por Tipo de Endpoint

| Tipo de Endpoint | Límite | Ventana |
|------------------|--------|--------|
| Lectura (GET) | 1000 | 1 hora |
| Creación (POST) | 100 | 1 hora |
| Actualización (PATCH) | 100 | 1 hora |
| Eliminación (DELETE) | 50 | 1 hora |
| Métricas (view/click) | 500 | 1 hora |

### Headers de Rate Limiting

```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1703002800
```

---

## Integración Frontend

### React Hooks Example

```typescript
// Hook para obtener publicaciones con paginación
const [listings, setListings] = useState([]);
const [page, setPage] = useState(1);
const [loading, setLoading] = useState(false);

const fetchListings = async (pageNum, filters) => {
  setLoading(true);
  try {
    const query = new URLSearchParams({
      page: pageNum,
      limit: 20,
      ...filters
    });
    
    const response = await fetch(
      `http://localhost:3000/listings?${query}`
    );
    const data = await response.json();
    setListings(data.items);
  } finally {
    setLoading(false);
  }
};

// Usar hook
useEffect(() => {
  fetchListings(page, { q: 'zapatos', categoryId: 'cat-456' });
}, [page]);
```

---

## Mejores Prácticas

### ✅ Recomendaciones

1. **Búsqueda**: Limita a 50 caracteres máximo
2. **Paginación**: Usa `limit` entre 10-50 para mejor UX
3. **Filtros**: Combina máximo 3-4 filtros simultáneamente
4. **Caché**: Cachea top-viewed y latest cada 1 hora
5. **Lazy Loading**: Carga detalles completos solo cuando sea necesario
6. **Métricas**: Registra vistas solo cuando el usuario scrollea >50%
7. **Autenticación**: Renueva token cada 24 horas
8. **Errores**: Implementa reintentos exponencial para fallos de red

### ❌ Evitar

1. No hagas búsquedas con términos vacíos
2. No cargues más de 100 items en una sola solicitud
3. No registres múltiples vistas del mismo usuario en <5 segundos
4. No almacenes tokens JWT en localStorage sin encriptación
5. No exposes IDs de usuario en URLs públicas

---

## FAQ

**¿Cómo obtengo el token JWT?**
En el login de Supabase: `POST /auth/v1/token`

**¿Puedo filtrar por múltiples categorías?**
No directamente. Haz múltiples requests o usa búsqueda por texto.

**¿Cuánto tiempo se cachean los resultados?**
- top-viewed/latest: 1 hora
- Búsquedas: No se cachean (tiempo real)

**¿Hay límite de publicaciones activas?**
Depende del plan del usuario. Ver `/role-limits/user/plan`

**¿Dónde reporto publicaciones fraudulentas?**
Contacta a support@modorural.com o usa el endpoint de reportes.

---

## Soporte y Contacto

📧 **Email**: api-support@modorural.com
📱 **WhatsApp**: +598 912 345 678
🐛 **Issues**: https://github.com/kubera-labs/modorural-backend/issues

---

**Versión**: 1.0.0 | **Última Actualización**: 18 Dic 2025
