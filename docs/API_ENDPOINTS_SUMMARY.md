# 📡 API Ads - Resumen de Endpoints

## 🎯 Endpoints Disponibles (Diciembre 2025)

### 🌐 Públicos (Sin Autenticación)

```
GET /ads/render
├─ Parámetros: slotKey, tabKey, type
└─ Retorna: Anuncio aleatorio para mostrar
```

---

### 👤 Usuario (Con Autenticación)

```
POST /ads/requests
├─ Body: slotKey, companyId, listingId, tabs[], durationMs, viewProbability
└─ Retorna: Ad con status = "pending"

GET /ads/requests/own
├─ Parámetros: -
└─ Retorna: Array de anuncios del usuario autenticado

PATCH /ads/requests/:id
├─ Body: tabs[], durationMs, viewProbability
└─ Retorna: Ad actualizado (solo pending ads)

POST /ads/requests/:id/cancel
├─ Body: reason
└─ Retorna: { message, id }
```

---

### 👨‍💼 Admin (Con Autenticación)

```
POST /ads/admin
├─ Body: slotKey, tabs[], durationMs, viewProbability
└─ Retorna: Ad con status = "accepted" (auto-aprobado)
└─ 🆕 NUEVO: Permite creación directa sin revisión

GET /ads/admin
├─ Parámetros: status, slotKey, page, limit
└─ Retorna: { items[], total, page, limit }
└─ 🆕 NUEVO: Listar todos los anuncios admin

PATCH /ads/admin/:id ⭐ NUEVO
├─ Body: slotKey?, tabs[]?, durationMs?, viewProbability?
├─ Características:
│  ├─ Todos los campos OPCIONALES
│  ├─ Elimina automáticamente imágenes antiguas
│  ├─ Preserva métricas (impressions, clicks)
│  └─ Actualiza timestamp automáticamente
└─ Retorna: Ad completamente actualizado

DELETE /ads/admin/:id
├─ Parámetros: id (UUID)
├─ Características:
│  └─ Elimina automáticamente las imágenes del storage
└─ Retorna: { message, id }
```

---

### 📤 Carga de Imágenes (Con Autenticación)

```
POST /ads/upload ⭐ NUEVO
├─ Query: adId (UUID requerido)
├─ Body: multipart/form-data (file)
├─ Validaciones:
│  ├─ Solo imágenes (JPG, PNG, WebP, GIF)
│  └─ Máx 5MB
├─ Características:
│  └─ Almacena en Supabase Storage bucket "ads-slots"
└─ Retorna: { imageUrl, imagePath }
```

---

## 📊 Flujo de Estados

### Anuncios de Usuario:
```
pending (esperando aprobación)
  ↓
  ├→ accepted (aprobado por admin)
  │   ↓
  │   ├→ active (mostrándose)
  │   └→ paused (pausado por admin)
  │
  └→ rejected (rechazado por admin)
```

### Anuncios de Admin:
```
accepted (creación directa, sin revisión)
  ↓
  ├→ active (mostrándose)
  └→ paused (pausado por admin)
```

---

## 🔐 Headers Requeridos

### Autenticación:
```
Authorization: Bearer <JWT_TOKEN_SUPABASE>
```

### Content-Type:
- JSON: `Content-Type: application/json`
- Multipart: `Content-Type: multipart/form-data` (auto)

---

## 📊 Estructura de Datos

### Tab (Pestaña dentro de un anuncio):
```json
{
  "tab_key": "tab1",
  "image_url": "https://...",
  "image_path": "uuid/timestamp-filename.jpg",
  "click_url": "https://..."
}
```

### Ad (Anuncio completo):
```json
{
  "id": "uuid",
  "slot_key": "home-banner",
  "requester_user_id": "uuid or null",
  "company_id": "uuid or null",
  "listing_id": "uuid or null",
  "tabs": [
    {
      "tab_key": "tab1",
      "image_url": "https://...",
      "image_path": "uuid/filename.jpg",
      "click_url": "https://..."
    }
  ],
  "status": "pending|accepted|rejected",
  "is_active": true,
  "duration_ms": 5000,
  "view_probability": 50,
  "impressions_count": 125,
  "clicks_count": 8,
  "created_at": "2025-12-11T10:30:00Z",
  "updated_at": "2025-12-12T11:45:00Z"
}
```

---

## 🎨 Slots Disponibles

Ejemplos (configurables en base de datos):
```
- home-banner          (Banner principal)
- home_top             (Top de página)
- home_mid             (Medio de página)
- home_bottom          (Bottom de página)
- listing-card         (Cards de productos)
- search-featured      (Destacados en búsqueda)
- store_top            (Top de tienda)
```

---

## 🧪 Quick Test

### 1. Crear anuncio:
```bash
POST /ads/admin
{
  "slotKey": "home-banner",
  "tabs": [{
    "tabKey": "tab1",
    "imageUrl": "https://example.com/img.jpg",
    "clickUrl": "https://example.com"
  }]
}
```

### 2. Actualizar anuncio:
```bash
PATCH /ads/admin/{id}
{
  "durationMs": 8000,
  "viewProbability": 0.5
}
```

### 3. Listar anuncios:
```bash
GET /ads/admin?status=accepted&page=1&limit=10
```

### 4. Eliminar anuncio:
```bash
DELETE /ads/admin/{id}
```

---

## 📈 Métricas Rastreadas

| Métrica | Descripción |
|---------|-------------|
| `impressions_count` | Cuántas veces se mostró el anuncio |
| `clicks_count` | Cuántas veces hicieron clic |
| `view_probability` | Probabilidad de mostrado (0-100%) |

---

## ⚠️ Códigos de Error Comunes

| Código | Significado | Causa |
|--------|-------------|-------|
| 400 | Bad Request | Datos inválidos |
| 401 | Unauthorized | Falta token o expirado |
| 403 | Forbidden | Sin permisos |
| 404 | Not Found | Recurso no existe |
| 409 | Conflict | Cuota excedida |

---

## 🔄 Historial de Cambios

### Diciembre 2025:
- ✅ POST /ads/admin (crear directo)
- ✅ GET /ads/admin (listar)
- ✅ DELETE /ads/admin/:id (eliminar)
- ✅ POST /ads/upload (subir imagen)
- ✅ **PATCH /ads/admin/:id (editar)** ⭐ NUEVO

### Diciembre 2024:
- POST /ads/requests (crear solicitud)
- GET /ads/requests/own (mis solicitudes)
- PATCH /ads/requests/:id (actualizar solicitud)
- GET /ads/render (obtener anuncio público)

---

## 🚀 Recomendaciones

1. **Para Crear:** Usa `POST /ads/admin` (más rápido)
2. **Para Editar:** Usa `PATCH /ads/admin/:id` (preserva métricas)
3. **Para Imágenes:** Usa `POST /ads/upload` primero, luego el endpoint
4. **Para Eliminar:** Usa `DELETE /ads/admin/:id` (limpia imágenes automáticamente)

---

## 📞 Documentación Relacionada

- `QUICK_START_PATCH_ENDPOINT.md` - Guía rápida para PATCH
- `FRONTEND_ADS_IMPLEMENTATION.md` - Ejemplos de código
- `PATCH_ADS_TESTING_GUIDE.md` - Casos de prueba
- `ADS_API_GUIDE.md` - Documentación completa detallada

---

**Última actualización:** 12 de Diciembre de 2025
**Versión de API:** 2.1
**Status:** ✅ Producción
