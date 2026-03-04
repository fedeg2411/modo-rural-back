# 🏢 COMPANIES API

> **Versión:** 1.0  
> **Última Actualización:** 15 de Diciembre de 2025  
> **Estado:** ✅ PRODUCCIÓN

---

## 📋 Descripción

API para gestionar **empresas y su información** en la plataforma. Incluye operaciones para crear, leer, actualizar empresas, y operaciones de usuarios (verificar membresía, actualizar datos).

---

## 🏗️ Entity: Company

```typescript
{
  id: string (UUID);                    // ID único de la empresa
  name: string;                         // Nombre de la empresa
  taxId?: string;                       // RUT/ID fiscal
  website?: string;                     // Sitio web
  phone?: string;                       // Teléfono de contacto
  logoUrl?: string;                     // URL del logo en Supabase Storage
  bannerUrl?: string;                   // URL del banner en modo-banners bucket
  description?: string;                 // Descripción larga de la empresa
  city?: string;                        // Ciudad donde opera
  direction?: string;                   // Dirección física
  createdAt: Date (ISO 8601);           // Fecha de creación
  updatedAt: Date (ISO 8601);           // Última actualización
  listings: Listing[];                  // Relación: publicaciones de la empresa
  users: User[];                        // Relación: usuarios que pertenecen
}
```

---

## 📡 Endpoints

### 1️⃣ GET /companies
**Obtiene listado paginado de todas las empresas**

```http
GET /companies?page=1&limit=20
```

**Response:**
```json
{
  "items": [
    {
      "id": "company-uuid-1",
      "name": "Empresa A",
      "description": "Somos una empresa dedicada a la venta...",
      "city": "Montevideo",
      "direction": "Calle 123",
      "phone": "+598 2 1234 5678",
      "website": "https://empresa-a.com",
      "logoUrl": "https://...",
      "bannerUrl": "https://..."
    }
  ],
  "total": 45,
  "page": 1,
  "limit": 20
}
```

---

### 2️⃣ GET /companies/me
**Obtiene la empresa del usuario autenticado**

```http
GET /companies/me
Authorization: Bearer TOKEN
```

**Response:**
```json
{
  "id": "company-uuid",
  "name": "Mi Empresa",
  "description": "Descripción de mi empresa",
  "city": "Montevideo",
  "direction": "Avenida Principal 456",
  "phone": "+598 9 1111 2222",
  "website": "https://miempresa.com",
  "logoUrl": "https://...",
  "bannerUrl": "https://...",
  "createdAt": "2025-01-01T10:00:00Z",
  "updatedAt": "2025-12-15T14:30:00Z"
}
```

**Nota:** Devuelve `null` si el usuario no tiene empresa asociada.

---

### 3️⃣ GET /companies/:id
**Obtiene información pública de una empresa específica**

```http
GET /companies/company-uuid-123
```

**Response:** (estructura igual al anterior)

---

### 4️⃣ PUT /companies/me
**Crea o actualiza la empresa del usuario autenticado (upsert)**

```http
PUT /companies/me
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "name": "Nueva Empresa",
  "phone": "+598 9 2222 3333"
}
```

**Comportamiento:**
- Si el usuario **no tiene** empresa → **crea** una nueva y la asocia automáticamente
- Si ya **tiene** empresa → **actualiza** la existente

**Response:** Entidad Company completa

---

### 5️⃣ PATCH /companies/me ⭐ **NUEVO**
**Actualiza datos de la empresa del usuario autenticado**

```http
PATCH /companies/me
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "description": "Empresa dedicada a maquinaria agrícola",
  "city": "Salto",
  "direction": "Boulevard de los Españoles 789",
  "website": "https://empresa-nueva.com"
}
```

**Campos actualizables:**
- `name`, `taxId`, `website`, `phone`, `logoUrl`
- `description`, `city`, `direction`

**Response:** Entidad Company completa actualizada

**Errores:**
- `404` - El usuario no tiene empresa asociada

---

### 6️⃣ GET /companies/:companyId/verify ⭐ **NUEVO**
**Verifica si el usuario autenticado pertenece a una empresa**

```http
GET /companies/company-uuid-123/verify
Authorization: Bearer TOKEN
```

**Response:**
```json
{
  "isMember": true
}
```

**Casos:**
- `{ "isMember": true }` - Usuario pertenece a la empresa
- `{ "isMember": false }` - Usuario NO pertenece a la empresa

**Uso:**
- Verificar permisos antes de permitir edición
- Validar acceso a panel de administrador de empresa
- Proteger recursos privados

---

### 7️⃣ GET /companies/:id/users
**Obtiene usuarios que pertenecen a una empresa**

```http
GET /companies/company-uuid/users
```

**Response:**
```json
[
  {
    "auth_user_id": "user-uuid-1",
    "email": "admin@empresa.com",
    "name": "Juan",
    "phone": "+598 9 1111 1111",
    "role": "usuario_plus",
    "created_at": "2025-11-01T10:00:00Z"
  },
  {
    "auth_user_id": "user-uuid-2",
    "email": "vendedor@empresa.com",
    "name": "María",
    "phone": null,
    "role": "usuario",
    "created_at": "2025-12-01T15:30:00Z"
  }
]
```

---

### 8️⃣ GET /companies/:id/listings
**Obtiene publicaciones enriquecidas de una empresa**

```http
GET /companies/company-uuid/listings
```

**Response:**
```json
[
  {
    "id": "listing-uuid",
    "title": "Tractor John Deere",
    "description": "Tractor en perfecto estado...",
    "price": 45000,
    "currency": "USD",
    "discountPercent": "5.00",
    "imageUrl": "https://...",
    "views": 250,
    "clicks": 45,
    "isActive": true,
    "isVerified": true,
    "categories": [
      { "id": "cat-1", "name": "Tractores" },
      { "id": "cat-2", "name": "Maquinaria" }
    ]
  }
]
```

---

### 9️⃣ GET /companies/:id/listings/category/:categoryId
**Obtiene publicaciones filtradas por categoría**

```http
GET /companies/company-uuid/listings/category/cat-uuid-123
```

**Response:** (misma estructura que listings sin filtro)

---

### 🔟 GET /companies/:id/listings-by-category
**Obtiene conteo de publicaciones por categoría (para sidebar)**

```http
GET /companies/company-uuid/listings-by-category
```

**Response:**
```json
[
  { "id": "cat-1", "name": "Tractores", "count": 5 },
  { "id": "cat-2", "name": "Maquinaria", "count": 3 },
  { "id": "cat-3", "name": "Cosecha", "count": 2 }
]
```

---

### 1️⃣1️⃣ POST /companies/:id/logo
**Sube o reemplaza el logo de la empresa**

```http
POST /companies/company-uuid/logo
Authorization: Bearer TOKEN
Content-Type: multipart/form-data

[file: imagen.png]
```

**Response:**
```json
{
  "id": "company-uuid",
  "logoUrl": "https://supabase.../companies/company-uuid/logo_1702648123456_789123.png"
}
```

---

### 1️⃣2️⃣ PUT /companies/:id/banner
**Sube o reemplaza el banner de la empresa**

```http
PUT /companies/company-uuid/banner
Authorization: Bearer TOKEN
Content-Type: multipart/form-data

[file: banner.jpg]
```

**Response:**
```json
{
  "bannerUrl": "https://modo-banners.supabase.../companies-banners/company-uuid/banner.jpg",
  "path": "companies-banners/company-uuid/banner.jpg",
  "bucket": "modo-banners"
}
```

---

### 1️⃣3️⃣ PATCH /companies/:id
**Actualiza datos de empresa específica (sin autenticación)**

```http
PATCH /companies/company-uuid
Content-Type: application/json

{
  "name": "Nombre actualizado",
  "website": "https://nuevo.com"
}
```

**Response:** Entidad Company completa

---

## 🔐 Autenticación

| Endpoint | Auth Requerido | Notas |
|----------|---|---|
| `GET /companies` | ❌ | Público |
| `GET /companies/:id` | ❌ | Público |
| `GET /companies/me` | ✅ | Solo usuario autenticado |
| `PUT /companies/me` | ✅ | Crear/actualizar propia empresa |
| `PATCH /companies/me` | ✅ | Actualizar propia empresa |
| `GET /companies/:id/verify` | ✅ | Verificar membresía |
| `GET /companies/:id/users` | ❌ | Público (información de usuarios) |
| `GET /companies/:id/listings` | ❌ | Público |
| `POST /companies/:id/logo` | ✅ | Requiere pertenencia a empresa |
| `PUT /companies/:id/banner` | ✅ | Requiere pertenencia a empresa |
| `PATCH /companies/:id` | ❌ | Público (sin protección) |

---

## 💡 Ejemplo de Flujo Completo

### 1. Usuario crea su empresa (upsert)
```bash
PUT /companies/me
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "name": "Empresa ACME",
  "phone": "+598 9 1111 2222"
}
```

### 2. Usuario actualiza información
```bash
PATCH /companies/me
Authorization: Bearer TOKEN

{
  "description": "Nos especializamos en maquinaria agrícola",
  "city": "Salto",
  "direction": "Calle Principal 123"
}
```

### 3. Usuario sube logo
```bash
POST /companies/company-uuid/logo
Authorization: Bearer TOKEN
Content-Type: multipart/form-data

[file: logo.png]
```

### 4. Otro usuario verifica membresía
```bash
GET /companies/company-uuid/verify
Authorization: Bearer TOKEN_USER_2

Response: { "isMember": false }
```

### 5. Ver publicaciones de la empresa (público)
```bash
GET /companies/company-uuid/listings

Response: [array de publicaciones enriquecidas]
```

---

## ✅ Checklist Rápido

- [ ] Token JWT válido en header (`Authorization: Bearer TOKEN`)
- [ ] Para operaciones de escritura, usuario debe ser miembro de la empresa
- [ ] Campos de empresa: name, taxId, website, phone, logoUrl, bannerUrl, description, city, direction
- [ ] Imágenes se suben a Supabase Storage (buckets: company-logos, modo-banners)
- [ ] Verificar membresía antes de actualizar (usar `/verify`)
- [ ] Publicaciones incluyen: title, description, price, currency, imageUrl, categories

---

## 🚀 Notas Importantes

1. **Cada usuario puede tener solo 1 empresa** - Enforced a nivel de base de datos
2. **PUT /companies/me es upsert** - Crea si no existe, actualiza si existe
3. **PATCH /companies/me es seguro** - Solo funciona si el usuario pertenece a la empresa
4. **GET /companies/:id/verify** - Devuelve `true` o `false`, útil para validar permisos en frontend
5. **Las imágenes (logo, banner)** - Se almacenan en Supabase Storage y no en la base de datos

---

**¡Listo para usar!** 🎉
