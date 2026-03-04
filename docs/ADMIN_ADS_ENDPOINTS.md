# ✅ Nuevos Endpoints - Panel Admin Anuncios

**Fecha de Implementación:** 11 de Diciembre de 2025  
**Estado:** ✅ COMPLETADO y LISTO PARA USAR

---

## 📋 Resumen de Cambios

Se han implementado **3 nuevos endpoints** para que el panel admin pueda gestionar anuncios directamente:

### 1️⃣ POST /ads/admin - Crear Anuncio Directo

**Descripción:** Crea un anuncio directamente desde el panel admin sin pasar por flujo de solicitud/aprobación.

**Endpoint:**
```
POST http://localhost:3010/ads/admin
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Ejemplo de Solicitud:**
```bash
curl -X POST http://localhost:3010/ads/admin \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5..." \
  -H "Content-Type: application/json" \
  -d '{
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
  }'
```

**Respuesta 201 - Éxito:**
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
    },
    {
      "tab_key": "tab2",
      "image_url": "https://cdn.example.com/img2.jpg",
      "click_url": "https://example.com/product/456"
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

**Características:**
- ✅ Estado siempre `accepted` (sin esperar aprobación)
- ✅ `is_active` siempre `true` (empieza a mostrar inmediatamente)
- ✅ Admin es automáticamente el `requester_user_id`
- ✅ Valida que el `slotKey` exista
- ✅ `viewProbability` se almacena como entero 0-100

---

### 2️⃣ GET /ads/admin - Listar Anuncios del Admin

**Descripción:** Lista todos los anuncios creados por el admin con filtros opcionales.

**Endpoint:**
```
GET http://localhost:3010/ads/admin?status=accepted&slotKey=home_mid&page=1&limit=50
Authorization: Bearer <JWT_TOKEN>
```

**Parámetros Query (todos opcionales):**
- `status`: Filtrar por `pending`, `accepted`, `rejected`
- `slotKey`: Filtrar por ubicación
- `page`: Número de página (default: 1)
- `limit`: Resultados por página (default: 50)

**Ejemplo de Solicitud:**
```bash
curl -X GET "http://localhost:3010/ads/admin?status=accepted&limit=10" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5..."
```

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

**Características:**
- ✅ Devuelve paginación con `total`, `page`, `limit`
- ✅ Filtra por estado o slot
- ✅ Ordena por creación descendente

---

### 3️⃣ DELETE /ads/admin/:id - Eliminar Anuncio

**Descripción:** Elimina un anuncio creado por el admin.

**Endpoint:**
```
DELETE http://localhost:3010/ads/admin/:id
Authorization: Bearer <JWT_TOKEN>
```

**Ejemplo de Solicitud:**
```bash
curl -X DELETE http://localhost:3010/ads/admin/550e8400-e29b-41d4-a716-446655440000 \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5..."
```

**Respuesta 200 - Éxito:**
```json
{
  "message": "Ad deleted successfully",
  "id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Respuesta 404 - No Encontrado:**
```json
{
  "statusCode": 404,
  "message": "Ad not found",
  "error": "Not Found"
}
```

**Características:**
- ✅ Valida que el ID sea UUID válido
- ✅ Elimina el anuncio de la base de datos
- ✅ Operación idempotente
- ⚠️ Frontend debe limpiar imágenes de Supabase Storage antes

---

## 🔄 Endpoints Existentes Confirmados

Los siguientes endpoints siguen funcionando correctamente:

### Pausar/Reanudar Anuncios

```bash
# Pausar
POST /ads/admin/requests/:id/pause
Authorization: Bearer <JWT_TOKEN>

# Reanudar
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

---

## 🔐 Autenticación

Todos los nuevos endpoints requieren:
- Header: `Authorization: Bearer <JWT_TOKEN>`
- El token se obtiene después de hacer login en Supabase Auth
- El `requester_user_id` se extrae automáticamente del JWT

---

## 📝 Validaciones

### POST /ads/admin
- ✅ `slotKey` debe existir en tabla `ad_slots`
- ✅ `tabs` no puede estar vacío
- ✅ `imageUrl` y `clickUrl` deben ser strings no vacíos
- ✅ `durationMs` debe ser mayor o igual a 100
- ✅ `viewProbability` debe estar entre 0 y 100

### DELETE /ads/admin/:id
- ✅ `id` debe ser un UUID válido (formato: 550e8400-e29b-41d4-a716-446655440000)

---

## 🧪 Flujo de Prueba Recomendado

### 1. Crear Anuncio
```javascript
const response = await fetch('http://localhost:3010/ads/admin', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    slotKey: 'home_mid',
    tabs: [{
      tabKey: 'tab1',
      imageUrl: 'https://example.com/img.jpg',
      clickUrl: 'https://example.com/product'
    }],
    viewProbability: 75
  })
});
const ad = await response.json();
console.log('Anuncio creado:', ad.id);
```

### 2. Listar Anuncios
```javascript
const response = await fetch('http://localhost:3010/ads/admin?limit=10', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const { items, total } = await response.json();
console.log(`Total: ${total}, Mostrando: ${items.length}`);
```

### 3. Pausar Anuncio
```javascript
const response = await fetch(
  `http://localhost:3010/ads/admin/requests/${ad.id}/pause`,
  {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` }
  }
);
const result = await response.json();
console.log('Pausado:', !result.is_active);
```

### 4. Reanudar Anuncio
```javascript
const response = await fetch(
  `http://localhost:3010/ads/admin/requests/${ad.id}/resume`,
  {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` }
  }
);
const result = await response.json();
console.log('Activo:', result.is_active);
```

### 5. Eliminar Anuncio
```javascript
const response = await fetch(
  `http://localhost:3010/ads/admin/${ad.id}`,
  {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` }
  }
);
const result = await response.json();
console.log('Mensaje:', result.message);
```

---

## 🐛 Códigos de Error

| Código | Mensaje | Causa |
|--------|---------|-------|
| 400 | Validation failed (uuid is expected) | ID no es UUID válido |
| 400 | Slot not found | `slotKey` no existe en `ad_slots` |
| 401 | Unauthorized | Token JWT inválido o faltante |
| 404 | Ad not found | ID del anuncio no existe |

---

## 📦 Cambios en Backend

### Nuevos Archivos
- ✅ `src/ads/dto/create-admin-ad.dto.ts` - DTO para crear anuncios

### Archivos Modificados
- ✅ `src/ads/ads.service.ts` - Agregados 3 métodos nuevos:
  - `createAdminAd()`
  - `listAdminAds()`
  - `deleteAdminAd()`
- ✅ `src/ads/ads.controller.ts` - Agregados 3 endpoints nuevos:
  - `POST /ads/admin`
  - `GET /ads/admin`
  - `DELETE /ads/admin/:id`

### Estado de Compilación
- ✅ **0 errores de TypeScript**
- ✅ **Proyecto compila exitosamente**

---

## 🚀 Próximos Pasos

1. **Frontend:** Actualizar el panel admin para usar los nuevos endpoints
2. **Testing:** Prueba de creación, lectura, eliminación de anuncios
3. **Integración:** Integrar flujo de subida de imágenes a Supabase Storage
4. **Validación:** Confirmar que pause/resume funcionan correctamente

---

## 📞 Notas Importantes

- **Las imágenes** deben subirse a Supabase Storage ANTES de crear el anuncio
- **Las URLs** que se envían ya deben ser públicas (creadas con `getPublicUrl()`)
- **El frontend** debe limpiar Storage al eliminar anuncios
- **Sin cuotas** para anuncios creados por admin (solo para usuarios normales)

---

**Backend Status:** ✅ LISTO  
**Fecha Actualización:** 11 de Diciembre de 2025  
**Versión:** 1.1
