# 🧪 Guía de Pruebas - Endpoint PATCH /ads/admin/:id

## 📌 Resumen del Endpoint

```
PATCH /ads/admin/:id
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Response (200 OK):**
```json
{
  "id": "uuid",
  "slot_key": "string",
  "tabs": [{ "tab_key", "image_url", "image_path", "click_url" }],
  "status": "accepted",
  "is_active": true,
  "duration_ms": number,
  "view_probability": number,
  "updated_at": "ISO 8601 timestamp"
}
```

---

## 🧪 Casos de Prueba con cURL

### Test 1: Actualizar solo duración

```bash
curl -X PATCH http://localhost:3010/ads/admin/de200089-3929-4802-b072-50843362d2b4 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "durationMs": 8000
  }'
```

**Expected Response (200):**
```json
{
  "id": "de200089-3929-4802-b072-50843362d2b4",
  "duration_ms": 8000,
  "updated_at": "2025-12-12T12:00:00Z",
  ...
}
```

---

### Test 2: Actualizar solo probabilidad

```bash
curl -X PATCH http://localhost:3010/ads/admin/de200089-3929-4802-b072-50843362d2b4 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "viewProbability": 0.5
  }'
```

**Expected Response (200):**
```json
{
  "id": "de200089-3929-4802-b072-50843362d2b4",
  "view_probability": 50,
  "updated_at": "2025-12-12T12:05:00Z",
  ...
}
```

---

### Test 3: Cambiar slot y duración

```bash
curl -X PATCH http://localhost:3010/ads/admin/de200089-3929-4802-b072-50843362d2b4 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "slotKey": "store_top",
    "durationMs": 10000
  }'
```

**Expected Response (200):**
```json
{
  "id": "de200089-3929-4802-b072-50843362d2b4",
  "slot_key": "store_top",
  "duration_ms": 10000,
  "updated_at": "2025-12-12T12:10:00Z",
  ...
}
```

---

### Test 4: Actualizar tabs (reemplazar imágenes)

```bash
curl -X PATCH http://localhost:3010/ads/admin/de200089-3929-4802-b072-50843362d2b4 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "tabs": [
      {
        "tabKey": "full",
        "imageUrl": "https://cdn.example.com/nueva-imagen.jpg",
        "imagePath": "de200089-3929-4802-b072-50843362d2b4/1734002400000-nueva.jpg",
        "clickUrl": "https://kubera.com"
      }
    ]
  }'
```

**Expected Response (200):**
```json
{
  "id": "de200089-3929-4802-b072-50843362d2b4",
  "tabs": [
    {
      "tab_key": "full",
      "image_url": "https://cdn.example.com/nueva-imagen.jpg",
      "image_path": "de200089-3929-4802-b072-50843362d2b4/1734002400000-nueva.jpg",
      "click_url": "https://kubera.com"
    }
  ],
  "updated_at": "2025-12-12T12:15:00Z",
  ...
}
```

⚠️ **Nota:** Las imágenes antiguas se eliminan automáticamente de Supabase Storage

---

### Test 5: Actualizar todo a la vez

```bash
curl -X PATCH http://localhost:3010/ads/admin/de200089-3929-4802-b072-50843362d2b4 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "slotKey": "home_mid",
    "tabs": [
      {
        "tabKey": "tab1",
        "imageUrl": "https://cdn.example.com/image.jpg",
        "imagePath": "de200089-3929-4802-b072-50843362d2b4/1734002400000-image.jpg",
        "clickUrl": "https://ejemplo.com"
      }
    ],
    "durationMs": 5000,
    "viewProbability": 0.8
  }'
```

**Expected Response (200):**
```json
{
  "id": "de200089-3929-4802-b072-50843362d2b4",
  "slot_key": "home_mid",
  "tabs": [...],
  "duration_ms": 5000,
  "view_probability": 80,
  "updated_at": "2025-12-12T12:20:00Z",
  ...
}
```

---

## ❌ Casos de Error

### Error 404: Ad not found

```bash
curl -X PATCH http://localhost:3010/ads/admin/invalid-uuid \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"durationMs": 5000}'
```

**Response (400):**
```json
{
  "statusCode": 400,
  "message": "Validation failed (uuid is expected)",
  "error": "Bad Request"
}
```

---

### Error 404: Non-existent ad

```bash
curl -X PATCH http://localhost:3010/ads/admin/00000000-0000-0000-0000-000000000000 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"durationMs": 5000}'
```

**Response (404):**
```json
{
  "statusCode": 404,
  "message": "Ad not found",
  "error": "Not Found"
}
```

---

### Error 400: Invalid duration

```bash
curl -X PATCH http://localhost:3010/ads/admin/de200089-3929-4802-b072-50843362d2b4 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"durationMs": 50}'
```

**Response (400):**
```json
{
  "statusCode": 400,
  "message": "duration must be >= 100",
  "error": "Bad Request"
}
```

---

### Error 400: Invalid slot

```bash
curl -X PATCH http://localhost:3010/ads/admin/de200089-3929-4802-b072-50843362d2b4 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"slotKey": "invalid_slot"}'
```

**Response (404):**
```json
{
  "statusCode": 404,
  "message": "Slot not found",
  "error": "Not Found"
}
```

---

### Error 401: Missing token

```bash
curl -X PATCH http://localhost:3010/ads/admin/de200089-3929-4802-b072-50843362d2b4 \
  -H "Content-Type: application/json" \
  -d '{"durationMs": 5000}'
```

**Response (401):**
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

---

### Error 400: Rejected ad cannot be edited

```bash
curl -X PATCH http://localhost:3010/ads/admin/rejected-ad-uuid \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"durationMs": 5000}'
```

**Response (400):**
```json
{
  "statusCode": 400,
  "message": "Cannot update rejected ads",
  "error": "Bad Request"
}
```

---

## 📝 Flujo Completo de Prueba (Postman)

### 1. Crear anuncio primero

```
POST /ads/admin
Body:
{
  "slotKey": "home-banner",
  "tabs": [
    {
      "tabKey": "tab1",
      "imageUrl": "https://example.com/img1.jpg",
      "clickUrl": "https://example.com"
    }
  ]
}

Respuesta: { "id": "de200089-3929-4802-b072-50843362d2b4", ... }
```

### 2. Copiar el ID y actualizar

```
PATCH /ads/admin/de200089-3929-4802-b072-50843362d2b4
Body:
{
  "durationMs": 8000,
  "viewProbability": 0.5
}

Respuesta: 200 OK con valores actualizados
```

### 3. Verificar que se actualizó

```
GET /ads/admin?status=accepted&slotKey=home-banner
Respuesta: debe mostrar el anuncio con duration_ms=8000 y view_probability=50
```

### 4. Eliminar

```
DELETE /ads/admin/de200089-3929-4802-b072-50843362d2b4
Respuesta: 200 OK - Ad deleted
```

---

## 🔍 Verificación en Base de Datos (Opcional)

```sql
SELECT id, slot_key, duration_ms, view_probability, updated_at 
FROM ad_slot_ads 
WHERE id = 'de200089-3929-4802-b072-50843362d2b4';
```

Deberías ver los valores actualizados y el `updated_at` reciente.

---

## ✅ Validaciones Implementadas

✅ **Autenticación:** Requiere JWT válido
✅ **Existencia:** Verifica que el ad existe
✅ **Estado:** No permite editar ads rechazados
✅ **Slot:** Valida que el slot existe
✅ **Duración:** Mínimo 100ms
✅ **Probabilidad:** Rango 0-1 o 0-100
✅ **Imágenes:** Elimina automáticamente las antiguas
✅ **Timestamp:** Actualiza `updated_at` automáticamente

---

**Última actualización:** 12 de Diciembre de 2025
