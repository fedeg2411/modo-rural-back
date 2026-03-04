# 📡 ADS ADMIN API - Endpoints para Panel de Control

> **Versión:** 1.0  
> **Última Actualización:** 14 de Diciembre de 2025  
> **Estado:** ✅ PRODUCCIÓN

---

## 🎯 Propósito

Endpoints para administrar anuncios (ads) desde el panel de control. Permite crear, editar, actualizar estado y buscar opciones en dropdowns con paginación.

---

## 📋 Endpoints Rápido

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| **POST** | `/ads/admin` | Crear anuncio | ✅ |
| **PATCH** | `/ads/admin/:id` | Editar anuncio | ✅ |
| **GET** | `/ads/admin` | Listar anuncios | ✅ |
| **DELETE** | `/ads/admin/:id` | Borrar anuncio | ✅ |
| **GET** | `/ads/lookups/users` | Dropdown usuarios | ✅ |
| **GET** | `/ads/lookups/companies` | Dropdown empresas | ✅ |
| **GET** | `/ads/lookups/listings` | Dropdown publicaciones | ✅ |

---

## 🔧 Crear Anuncio

### Request
```http
POST /ads/admin
Content-Type: application/json
Authorization: Bearer TOKEN

{
  "slotKey": "home_mid",
  "tabs": [
    {
      "tabKey": "full",
      "imageUrl": "https://...",
      "clickUrl": "https://..."
    }
  ],
  "durationMs": 5000,
  "viewProbability": 0.7,
  "companyId": "uuid-opcional",
  "listingId": "uuid-opcional",
  "isActive": true
}
```

### Response
```json
{
  "id": "ad-uuid",
  "slotKey": "home_mid",
  "durationMs": 5000,
  "viewProbability": 70,
  "status": "accepted",
  "isActive": true,
  "createdAt": "2025-12-14T10:30:00Z"
}
```

### Valores
- **slotKey**: `home_mid`, `home_top`, etc. (definido en ad_slots)
- **tabKey**: nombre de pestaña (ej: `full`, `col1`, `col2`)
- **imageUrl**: URL válida de imagen
- **clickUrl**: URL válida del destino
- **durationMs**: 500-60000 (milisegundos)
- **viewProbability**: 0-1 (ej: 0.7 = 70%)
- **companyId**: UUID de empresa (opcional)
- **listingId**: UUID de publicación (opcional)
- **isActive**: true/false (opcional, default true)

---

## ✏️ Editar Anuncio

### Request
```http
PATCH /ads/admin/ad-uuid
Content-Type: application/json
Authorization: Bearer TOKEN

{
  "durationMs": 6000,
  "viewProbability": 0.8,
  "isActive": true,
  "companyId": "uuid-opcional",
  "listingId": "uuid-opcional",
  "tabs": [
    {
      "tabKey": "full",
      "imageUrl": "https://...",
      "clickUrl": "https://..."
    }
  ]
}
```

### Response
```json
{
  "id": "ad-uuid",
  "slotKey": "home_mid",
  "durationMs": 6000,
  "viewProbability": 80,
  "isActive": true,
  "status": "accepted",
  "updatedAt": "2025-12-14T10:35:00Z"
}
```

### Notas
- Solo envía los campos que quieres cambiar
- `isActive: false` pausa el anuncio
- `isActive: true` reactiva el anuncio

---

## 📊 Listar Anuncios

### Request
```http
GET /ads/admin?status=accepted&slotKey=home_mid&page=1&limit=10
Authorization: Bearer TOKEN
```

### Response
```json
{
  "items": [
    {
      "id": "ad-uuid",
      "slotKey": "home_mid",
      "durationMs": 5000,
      "viewProbability": 70,
      "status": "accepted",
      "isActive": true,
      "companyId": "company-uuid",
      "listingId": "listing-uuid",
      "createdAt": "2025-12-14T10:30:00Z",
      "updatedAt": "2025-12-14T10:35:00Z"
    }
  ],
  "total": 25,
  "page": 1,
  "limit": 10
}
```

### Query Params
- **status**: `pending`, `accepted`, `rejected` (opcional)
- **slotKey**: Filtro por slot (opcional)
- **page**: Número de página (default 1)
- **limit**: Items por página (default 50, máx 50)

---

## 🗑️ Borrar Anuncio

### Request
```http
DELETE /ads/admin/ad-uuid
Authorization: Bearer TOKEN
```

### Response
```json
{
  "message": "Ad deleted successfully",
  "id": "ad-uuid"
}
```

---

## 🔍 Dropdown: Usuarios

### Request
```http
GET /ads/lookups/users?search=juan&page=1&limit=20
Authorization: Bearer TOKEN
```

### Response
```json
{
  "items": [
    {
      "id": "user-uuid",
      "email": "juan@ejemplo.com",
      "name": "Juan",
      "lastName": "Pérez",
      "role": "usuario",
      "location": "Buenos Aires"
    }
  ],
  "total": 5,
  "page": 1,
  "limit": 20
}
```

### Query Params
- **search**: Busca en email, nombre, apellido (opcional)
- **page**: Número de página (default 1)
- **limit**: Items por página (default 10, máx 50)

---

## 🏢 Dropdown: Empresas

### Request
```http
GET /ads/lookups/companies?search=kubera&page=1&limit=20
Authorization: Bearer TOKEN
```

### Response
```json
{
  "items": [
    {
      "id": "company-uuid",
      "name": "Kubera Labs",
      "taxId": "12345678",
      "phone": "+598 2 1234 5678",
      "website": "https://kuberalabs.com"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 20
}
```

### Query Params
- **search**: Busca en nombre, tax id, teléfono, website (opcional)
- **page**: Número de página (default 1)
- **limit**: Items por página (default 10, máx 50)

---

## 📑 Dropdown: Publicaciones

### Request
```http
GET /ads/lookups/listings?search=tractor&companyId=uuid&userId=uuid&page=1&limit=20
Authorization: Bearer TOKEN
```

### Response
```json
{
  "items": [
    {
      "id": "listing-uuid",
      "title": "Tractor Massey Ferguson 290",
      "description": "Tractor en perfecto estado",
      "price": 45000,
      "currency": "USD",
      "imageUrl": "https://...",
      "location": "Montevideo, Uruguay",
      "isActive": true
    }
  ],
  "total": 5,
  "page": 1,
  "limit": 20
}
```

### Query Params
- **search**: Busca en título y descripción (opcional)
- **companyId**: Filtro por empresa (opcional)
- **userId**: Filtro por usuario (opcional)
- **page**: Número de página (default 1)
- **limit**: Items por página (default 10, máx 50)

---

## 💡 Uso en Frontend

### Cargar dropdown de usuarios
```javascript
const loadUsers = async (search = '') => {
  const response = await fetch(
    `/ads/lookups/users?search=${search}&page=1&limit=20`,
    { headers: { 'Authorization': `Bearer ${token}` } }
  );
  const data = await response.json();
  return data.items;
};
```

### Crear anuncio
```javascript
const createAd = async (payload) => {
  const response = await fetch('/ads/admin', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });
  return response.json();
};
```

### Cambiar estado (isActive)
```javascript
const toggleAdStatus = async (adId, isActive) => {
  const response = await fetch(`/ads/admin/${adId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ isActive })
  });
  return response.json();
};
```

---

## ⚠️ Errores Comunes

### 400 - Property should not exist
**Problema:** Enviando `isActive` pero el DTO no lo valida  
**Solución:** ✅ Actualizado - ahora acepta `isActive`

### 404 - Company/Listing not found
**Problema:** El companyId o listingId no existe  
**Solución:** Verifica el UUID antes de enviar

### 400 - Duration must be at least 100ms
**Problema:** durationMs < 100  
**Solución:** Usa un valor entre 500-60000 ms

### 400 - Invalid URL
**Problema:** imageUrl o clickUrl no es válida  
**Solución:** Asegúrate que sean URLs válidas (http:// o https://)

---

## 📊 Estado (status)

Un anuncio creado por admin tiene status `accepted` (aprobado automáticamente).

- **pending**: En espera de revisión
- **accepted**: Aprobado y activo
- **rejected**: Rechazado

---

## 🔒 Autenticación

Todos los endpoints requieren JWT token en header:
```
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## 📈 Conversiones de Valores

| Frontend | Backend | Descripción |
|----------|---------|-------------|
| 0.7 | 70 | viewProbability en 0-1 se convierte a 0-100 |
| 6000 | 6000 | durationMs se usa tal cual |
| true/false | true/false | isActive se usa tal cual |

---

## ✅ Checklist Rápido

- [ ] Token JWT válido en header
- [ ] slotKey existe en ad_slots
- [ ] imageUrl y clickUrl son URLs válidas
- [ ] durationMs entre 500-60000
- [ ] viewProbability entre 0-1
- [ ] companyId y listingId existen (si se envían)

---

## 🚀 Info Técnica

- **Base URL:** `http://localhost:3010`
- **Autenticación:** Bearer Token (Supabase Auth)
- **Formato:** JSON
- **Paginación:** page + limit
- **Búsqueda:** LIKE case-insensitive

---

**¡Listo para usar!** 🎉

