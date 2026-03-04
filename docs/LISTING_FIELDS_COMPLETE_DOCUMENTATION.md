# Documentación de Campos de Listing - Tabla Completa

## Tabla `listings` - Todos los Campos

### 1. Estructura Completa de la Entidad Listing

```typescript
{
  // INFORMACIÓN BÁSICA
  id: string;                          // UUID - Identificador único
  title: string;                       // Título de la publicación
  description: string;                 // Descripción detallada
  
  // INFORMACIÓN TÉCNICA DEL BIEN
  year: number;                        // Año de fabricación/modelo
  hours: number;                       // Horas de uso (maquinaria)
  condition: string;                   // 'Nuevo' | 'Usado' | otro
  
  // LOCALIZACIÓN
  locationCity: string;                // Ciudad
  locationProvince: string;            // Provincia/Departamento
  locationCountryCode: string;         // Código país (ej: "ES", "UY")
  
  // ESTADO Y VALIDACIÓN
  isVerified: boolean;                 // ¿Está verificado?
  isActive: boolean;                   // ¿Está activo/visible?
  isApproved: boolean;                 // ¿Está aprobado por admin?
  
  // CONTACTO
  whatsappNumber: string;              // Número de WhatsApp
  
  // MÉTRICAS
  views: number;                       // Cantidad de vistas
  clicks: number;                      // Cantidad de clics
  
  // RELACIONES (Datos adicionales)
  company: Company;                    // Empresa si aplica
  user: User;                          // Usuario propietario
  media: ListingMedia[];               // Imágenes/Videos
  prices: ListingPrice[];              // Información de precio
  financing: ListingFinancing;         // Información de financiamiento
  listingCategories: ListingCategory[]; // Categorías asociadas
  
  // TIMESTAMPS
  createdAt: Date;                     // Fecha de creación
  updatedAt: Date;                     // Última actualización
}
```

---

## Campos por Tabla Relacionada

### ListingMedia (Imágenes y Videos)
```typescript
{
  id: string;
  listingId: string;
  kind: 'image' | 'video';            // Tipo de medio
  url: string;                         // URL del archivo
  sortOrder: number;                   // Orden de visualización
  createdAt: Date;
}
```

### ListingPrice (Información de Precio)
```typescript
{
  id: string;
  listingId: string;
  amount: number;                      // Monto del precio
  currency: string;                    // Moneda (EUR, USD, etc)
  discountPercent?: number;            // Porcentaje de descuento
  createdAt: Date;
  updatedAt: Date;
}
```

### ListingFinancing (Información de Financiamiento)
```typescript
{
  id: string;
  listingId: string;
  monthlyPayment?: number;             // Cuota mensual
  interestRate?: number;               // Tasa de interés
  term?: number;                       // Plazo en meses
  downPayment?: number;                // Enganche/Cuota inicial
  createdAt: Date;
  updatedAt: Date;
}
```

### ListingCategory (Categorías)
```typescript
{
  id: string;
  listingId: string;
  categoryId: string;
  category: {
    id: string;
    name: string;                      // Nombre de la categoría
  }
}
```

---

## Endpoints y Sus Campos Retornados

### 1. GET `/listings` (Listar todas las publicaciones)

**Parámetros de Query:**
```
GET /listings?page=1&limit=20&categoryId=...&condition=...&isActive=true&isApproved=true&q=...&minPrice=...&maxPrice=...&sortBy=...&order=ASC
```

**Campos Retornados en `items`:**
```json
{
  "items": [
    {
      "id": "uuid",
      "title": "Tractor John Deere",
      "description": "Descripción...",
      "year": 2020,
      "hours": 1500,
      "condition": "Excelente",
      "locationCity": "Madrid",
      "locationProvince": "Madrid",
      "locationCountryCode": "ES",
      "isVerified": true,
      "isActive": true,
      "isApproved": true,
      "whatsappNumber": "+34612345678",
      "views": 245,
      "clicks": 12,
      "createdAt": "2025-01-10T09:00:00Z",
      "updatedAt": "2025-01-15T10:30:00Z",
      "company": {
        "id": "company-uuid",
        "name": "Empresa X",
        "email": "empresa@example.com"
      },
      "media": [
        {
          "id": "media-uuid-1",
          "listingId": "uuid",
          "kind": "image",
          "url": "https://cdn.example.com/image.jpg",
          "sortOrder": 0
        }
      ],
      "prices": [
        {
          "id": "price-uuid",
          "listingId": "uuid",
          "amount": 45000,
          "currency": "EUR",
          "discountPercent": 5,
          "createdAt": "2025-01-15T10:30:00Z"
        }
      ],
      "financing": {
        "id": "financing-uuid",
        "listingId": "uuid",
        "monthlyPayment": 1500,
        "interestRate": 5.5,
        "term": 24,
        "downPayment": 10000,
        "createdAt": "2025-01-15T10:30:00Z"
      },
      "listingCategories": [
        {
          "id": "lc-uuid",
          "category": {
            "id": "cat-uuid",
            "name": "Tractores"
          }
        }
      ]
    }
  ],
  "total": 150,
  "page": 1,
  "limit": 20,
  "totalPages": 8,
  "hasNextPage": true,
  "hasPreviousPage": false
}
```

**Filtros disponibles:**
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `companyId` | string | Filtrar por empresa |
| `categoryId` | string | Filtrar por categoría |
| `condition` | string | Filtrar por estado (Nuevo/Usado) |
| `isActive` | boolean | true/false - Solo activas |
| `isApproved` | boolean | true/false - Solo aprobadas |
| `q` | string | Búsqueda en título y descripción |
| `minPrice` | number | Precio mínimo |
| `maxPrice` | number | Precio máximo |
| `sortBy` | string | createdAt, price, year, title |
| `order` | string | ASC o DESC |
| `page` | number | Número de página |
| `limit` | number | Items por página (máx 100) |

---

### 2. GET `/listings/:id` (Obtener una publicación específica)

**Endpoint:**
```
GET /listings/uuid-listing-1234
```

**Campos Retornados (COMPLETOS):**
```json
{
  "id": "uuid-listing-1234",
  "title": "Tractor John Deere 8R 330",
  "description": "Tractor en excelente estado con apenas 1500 horas de uso. Incluye cabina de aire acondicionado, GPS integrado y últimas revisiones realizadas.",
  "year": 2020,
  "hours": 1500,
  "condition": "Excelente",
  "locationCity": "Madrid",
  "locationProvince": "Madrid",
  "locationCountryCode": "ES",
  "isVerified": true,
  "isActive": true,
  "isApproved": true,
  "whatsappNumber": "+34612345678",
  "views": 245,
  "clicks": 12,
  "createdAt": "2025-01-10T09:00:00Z",
  "updatedAt": "2025-01-15T10:30:00Z",
  "company": {
    "id": "company-uuid",
    "name": "Maquinaria García S.L.",
    "email": "contacto@maquinaria.es",
    "phone": "+34987654321",
    "location": "Madrid"
  },
  "media": [
    {
      "id": "media-uuid-1",
      "listingId": "uuid-listing-1234",
      "kind": "image",
      "url": "https://cdn.example.com/listings/uuid-listing-1234/image1.jpg",
      "sortOrder": 0,
      "createdAt": "2025-01-10T09:00:00Z"
    },
    {
      "id": "media-uuid-2",
      "listingId": "uuid-listing-1234",
      "kind": "image",
      "url": "https://cdn.example.com/listings/uuid-listing-1234/image2.jpg",
      "sortOrder": 1,
      "createdAt": "2025-01-10T09:05:00Z"
    },
    {
      "id": "media-uuid-3",
      "listingId": "uuid-listing-1234",
      "kind": "video",
      "url": "https://cdn.example.com/listings/uuid-listing-1234/video.mp4",
      "sortOrder": 2,
      "createdAt": "2025-01-10T09:10:00Z"
    }
  ],
  "prices": [
    {
      "id": "price-uuid",
      "listingId": "uuid-listing-1234",
      "amount": 45000,
      "currency": "EUR",
      "discountPercent": 5,
      "createdAt": "2025-01-15T10:30:00Z"
    }
  ],
  "financing": {
    "id": "financing-uuid",
    "listingId": "uuid-listing-1234",
    "monthlyPayment": 1500,
    "interestRate": 5.5,
    "term": 24,
    "downPayment": 10000,
    "createdAt": "2025-01-15T10:30:00Z",
    "updatedAt": "2025-01-15T10:30:00Z"
  },
  "listingCategories": [
    {
      "id": "lc-uuid-1",
      "listingId": "uuid-listing-1234",
      "categoryId": "cat-uuid-1",
      "category": {
        "id": "cat-uuid-1",
        "name": "Tractores"
      }
    },
    {
      "id": "lc-uuid-2",
      "listingId": "uuid-listing-1234",
      "categoryId": "cat-uuid-2",
      "category": {
        "id": "cat-uuid-2",
        "name": "Maquinaria Agrícola"
      }
    }
  ]
}
```

---

### 3. GET `/listings/top-viewed/last-48h` (Top vistas últimas 48h)

**Endpoint:**
```
GET /listings/top-viewed/last-48h?page=1&limit=8
```

**Campos Retornados:**
Mismos que el endpoint `/listings` (GET general) pero filtrados por:
- `isActive = true`
- `isApproved = true`
- Vistas en últimas 48 horas
- Ordenado por vistas descendentes

```json
{
  "items": [
    {
      "id": "uuid",
      "title": "...",
      "description": "...",
      "year": 2020,
      "hours": 1500,
      "condition": "Excelente",
      "locationCity": "Madrid",
      "locationProvince": "Madrid",
      "locationCountryCode": "ES",
      "isVerified": true,
      "isActive": true,
      "isApproved": true,
      "whatsappNumber": "+34612345678",
      "views": 245,
      "clicks": 12,
      "createdAt": "2025-01-10T09:00:00Z",
      "updatedAt": "2025-01-15T10:30:00Z",
      "company": {...},
      "media": [...],
      "prices": [...],
      "financing": {...},
      "listingCategories": [...]
    }
  ],
  "total": 50,
  "page": 1,
  "limit": 8,
  "totalPages": 7,
  "hasNextPage": true,
  "hasPreviousPage": false
}
```

---

### 4. GET `/listings/latest` (Últimas publicaciones)

**Endpoint:**
```
GET /listings/latest?page=1&limit=8
```

**Campos Retornados:**
Mismos que el endpoint `/listings` (GET general) pero:
- `isActive = true`
- `isApproved = true`
- Ordenado por `createdAt DESC` (más nuevas primero)

---

### 5. GET `/listings/latest-by-category/:categoryId` (Últimas por categoría)

**Endpoint:**
```
GET /listings/latest-by-category/cat-uuid-1?page=1&limit=8
```

**Campos Retornados:**
Mismos que el endpoint `/listings` (GET general) pero:
- Filtradas por `categoryId`
- `isActive = true`
- `isApproved = true`
- Ordenado por `createdAt DESC`

---

### 6. GET `/listings/:id/media` (Solo medios/imágenes)

**Endpoint:**
```
GET /listings/uuid-listing-1234/media
```

**Campos Retornados:**
```json
[
  {
    "id": "media-uuid-1",
    "listingId": "uuid-listing-1234",
    "kind": "image",
    "url": "https://cdn.example.com/listings/uuid-listing-1234/image1.jpg",
    "sortOrder": 0,
    "createdAt": "2025-01-10T09:00:00Z"
  },
  {
    "id": "media-uuid-2",
    "listingId": "uuid-listing-1234",
    "kind": "image",
    "url": "https://cdn.example.com/listings/uuid-listing-1234/image2.jpg",
    "sortOrder": 1,
    "createdAt": "2025-01-10T09:05:00Z"
  },
  {
    "id": "media-uuid-3",
    "listingId": "uuid-listing-1234",
    "kind": "video",
    "url": "https://cdn.example.com/listings/uuid-listing-1234/video.mp4",
    "sortOrder": 2,
    "createdAt": "2025-01-10T09:10:00Z"
  }
]
```

---

### 7. GET `/listings/:id/price` (Solo precio)

**Endpoint:**
```
GET /listings/uuid-listing-1234/price
```

**Campos Retornados:**
```json
{
  "id": "price-uuid",
  "listingId": "uuid-listing-1234",
  "amount": 45000,
  "currency": "EUR",
  "discountPercent": 5,
  "createdAt": "2025-01-15T10:30:00Z",
  "updatedAt": "2025-01-15T10:30:00Z"
}
```

---

### 8. GET `/listings/:id/financing` (Solo financiamiento)

**Endpoint:**
```
GET /listings/uuid-listing-1234/financing
```

**Campos Retornados:**
```json
{
  "id": "financing-uuid",
  "listingId": "uuid-listing-1234",
  "monthlyPayment": 1500,
  "interestRate": 5.5,
  "term": 24,
  "downPayment": 10000,
  "createdAt": "2025-01-15T10:30:00Z",
  "updatedAt": "2025-01-15T10:30:00Z"
}
```

---

### 9. GET `/listings/:id/categories` (Solo categorías)

**Endpoint:**
```
GET /listings/uuid-listing-1234/categories
```

**Campos Retornados:**
```json
[
  {
    "id": "cat-uuid-1",
    "name": "Tractores"
  },
  {
    "id": "cat-uuid-2",
    "name": "Maquinaria Agrícola"
  }
]
```

---

### 10. GET `/listings/:id/whatsapp` (Solo WhatsApp)

**Endpoint:**
```
GET /listings/uuid-listing-1234/whatsapp
```

**Campos Retornados:**
```json
{
  "listingId": "uuid-listing-1234",
  "whatsappNumber": "+34612345678",
  "whatsappListeningEnabled": true
}
```

---

### 11. POST `/listings/:id/view` (Registrar vista)

**Endpoint:**
```
POST /listings/uuid-listing-1234/view
```

**Campos Retornados:**
```json
{
  "id": "uuid-listing-1234",
  "viewCount": 246,
  "message": "View recorded"
}
```

---

### 12. POST `/listings/:id/click` (Registrar clic)

**Endpoint:**
```
POST /listings/uuid-listing-1234/click
```

**Campos Retornados:**
```json
{
  "id": "uuid-listing-1234",
  "clickCount": 13,
  "message": "Click recorded"
}
```

---

### 13. POST `/listings/:id/clicks` (Registrar clic - alias)

**Endpoint:**
```
POST /listings/uuid-listing-1234/clicks
```

**Campos Retornados:**
Mismo que endpoint anterior

---

### 14. POST `/listings` (Crear publicación)

**Endpoint:**
```
POST /listings
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

**Body Enviado (Que campos el cliente envia):**
```json
{
  "title": "Tractor John Deere 8R 330",
  "description": "Tractor en excelente estado con apenas 1500 horas de uso",
  "year": 2020,
  "hours": 1500,
  "condition": "Excelente",
  "locationCity": "Madrid",
  "locationProvince": "Madrid",
  "locationCountryCode": "ES",
  "whatsappNumber": "+34612345678",
  "userId": "uuid-user-1234",
  "companyId": null
}
```

**Campos Retornados (Respuesta):**
```json
{
  "id": "uuid-listing-nuevo",
  "title": "Tractor John Deere 8R 330",
  "description": "Tractor en excelente estado con apenas 1500 horas de uso",
  "year": 2020,
  "hours": 1500,
  "condition": "Excelente",
  "locationCity": "Madrid",
  "locationProvince": "Madrid",
  "locationCountryCode": "ES",
  "isVerified": false,
  "isActive": true,
  "isApproved": true,  // Si el usuario tiene canVerifyListings
  "whatsappNumber": "+34612345678",
  "views": 0,
  "clicks": 0,
  "createdAt": "2025-01-15T15:30:00Z",
  "updatedAt": "2025-01-15T15:30:00Z",
  "userId": "uuid-user-1234",
  "companyId": null
}
```

---

### 15. PATCH `/listings/:id` (Actualizar publicación)

**Endpoint:**
```
PATCH /listings/uuid-listing-1234
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

**Body Enviado (Campos opcionales a actualizar):**
```json
{
  "title": "Tractor John Deere 8R 330 - Precio Reducido",
  "description": "Tractor actualizado...",
  "year": 2020,
  "hours": 1500,
  "condition": "Excelente",
  "locationCity": "Barcelona",
  "locationProvince": "Barcelona",
  "locationCountryCode": "ES",
  "whatsappNumber": "+34612345679"
}
```

**Campos Retornados:**
Objeto listing completo actualizado

---

### 16. PATCH `/listings/:id/active` (Cambiar estado activo)

**Endpoint:**
```
PATCH /listings/uuid-listing-1234/active?active=false
Authorization: Bearer {jwt_token}
```

**Campos Retornados:**
```json
{
  "id": "uuid-listing-1234",
  "isActive": false,
  "updatedAt": "2025-01-15T15:35:00Z"
}
```

---

### 17. PATCH `/listings/:id/approve` (Aprobar/Desaprobar - Admin)

**Endpoint:**
```
PATCH /listings/uuid-listing-1234/approve?approved=true
Authorization: Bearer {jwt_token_admin}
```

**Campos Retornados:**
```json
{
  "id": "uuid-listing-1234",
  "isApproved": true,
  "updatedAt": "2025-01-15T15:40:00Z"
}
```

---

### 18. DELETE `/listings/:id` (Eliminar publicación)

**Endpoint:**
```
DELETE /listings/uuid-listing-1234
Authorization: Bearer {jwt_token}
```

**Campos Retornados:**
```json
{
  "id": "uuid-listing-1234"
}
```

---

## Resumen de Campos por Endpoint

| Endpoint | Campos Principales Retornados |
|----------|-------------------------------|
| GET `/listings` | listing (completo con relaciones), media, prices, financing, listingCategories, company |
| GET `/listings/:id` | listing (completo con relaciones) |
| GET `/listings/top-viewed/last-48h` | Mismo que GET `/listings` |
| GET `/listings/latest` | Mismo que GET `/listings` |
| GET `/listings/latest-by-category/:id` | Mismo que GET `/listings` |
| GET `/listings/:id/media` | Solo ListingMedia[] |
| GET `/listings/:id/price` | Solo ListingPrice |
| GET `/listings/:id/financing` | Solo ListingFinancing |
| GET `/listings/:id/categories` | Solo Category[] |
| GET `/listings/:id/whatsapp` | listingId, whatsappNumber, whatsappListeningEnabled |
| POST `/listings/:id/view` | id, viewCount, message |
| POST `/listings/:id/click` | id, clickCount, message |
| POST `/listings` | listing completo nuevo |
| PATCH `/listings/:id` | listing actualizado |
| PATCH `/listings/:id/active` | id, isActive, updatedAt |
| PATCH `/listings/:id/approve` | id, isApproved, updatedAt |
| DELETE `/listings/:id` | id |

---

## Campos de Listing Explicados

| Campo | Tipo | Descripción | Ejemplo |
|-------|------|-------------|---------|
| `id` | UUID | Identificador único | `550e8400-e29b-41d4-a716-446655440000` |
| `title` | string | Título de la publicación | `"Tractor John Deere 8R 330"` |
| `description` | string | Descripción detallada | `"Tractor en excelente estado..."` |
| `year` | number | Año de fabricación | `2020` |
| `hours` | number | Horas de uso | `1500` |
| `condition` | string | Estado del bien | `"Nuevo"`, `"Usado"`, `"Excelente"` |
| `locationCity` | string | Ciudad | `"Madrid"` |
| `locationProvince` | string | Provincia/Departamento | `"Madrid"` |
| `locationCountryCode` | string | Código país ISO | `"ES"`, `"UY"` |
| `isVerified` | boolean | ¿Verificado? | `true`, `false` |
| `isActive` | boolean | ¿Visible? | `true`, `false` |
| `isApproved` | boolean | ¿Aprobado por admin? | `true`, `false` |
| `whatsappNumber` | string | Número WhatsApp | `"+34612345678"` |
| `views` | number | Cantidad de vistas | `245` |
| `clicks` | number | Cantidad de clics | `12` |
| `createdAt` | ISO 8601 | Fecha de creación | `"2025-01-15T10:30:00Z"` |
| `updatedAt` | ISO 8601 | Última actualización | `"2025-01-15T10:30:00Z"` |

---

## Notas Importantes

1. **Relaciones automáticas**: Los endpoints `/listings` y `/listings/:id` retornan todas las relaciones (media, prices, financing, categories, company) automáticamente
2. **Filtros comunes**: Casi todos los endpoints GET aplican filtros de `isActive=true` y `isApproved=true` por defecto (excepto para el propietario)
3. **Paginación**: Los endpoints con lista retornan `totalPages`, `hasNextPage`, `hasPreviousPage`
4. **Autenticación**: Los endpoints POST, PATCH, DELETE requieren JWT válido
5. **Autorización**: Solo el propietario puede modificar/eliminar su publicación, admins pueden hacer cualquier cosa
6. **Auto-aprobación**: Las publicaciones se aprueban automáticamente si el usuario tiene rol con `canVerifyListings=true`
7. **Timestamps**: Todos en formato ISO 8601 UTC

