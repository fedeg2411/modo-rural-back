# 📱 Sistema de Anuncios - Guía Completa para Frontend

> **Última actualización:** 12 de Diciembre de 2025
> **Status:** ✅ PRODUCCIÓN LISTA
> **Compilación:** ✅ 0 ERRORES

---

## 📖 Tabla de Contenidos

1. [Resumen Ejecutivo (1 min)](#-resumen-ejecutivo)
2. [Endpoints Disponibles](#-endpoints-disponibles)
3. [Guía Rápida (5 min)](#-guía-rápida)
4. [Ejemplos de Código](#-ejemplos-de-código)
5. [Flujo Completo](#-flujo-completo-de-creación-y-edición)
6. [Ejemplo en React](#-ejemplo-completo-en-react)
7. [Testing](#-testing--validación)
8. [FAQ](#-faq)

---

## 🎯 Resumen Ejecutivo

### ✨ Lo Nuevo: Endpoint PATCH para Editar Anuncios

Ahora puedes **editar anuncios sin perder métricas**. Antes tenías que eliminar y crear nuevo (pérdida total). Ahora con PATCH puedes actualizar cualquier campo mientras preservas impresiones y clics.

### Endpoint Nuevo:
```
PATCH /ads/admin/:id
```

### Casos de Uso:
- ✅ Cambiar imagen
- ✅ Cambiar URL de destino
- ✅ Cambiar duración
- ✅ Cambiar probabilidad
- ✅ Cambiar ubicación (slot)

### Lo Mejor:
- ✅ Todos los campos son **OPCIONALES**
- ✅ Puedes editar 1 campo o todos
- ✅ Las imágenes antiguas se borran **AUTOMÁTICAMENTE**
- ✅ Las métricas se preservan **AUTOMÁTICAMENTE**
- ✅ El `updated_at` se actualiza **AUTOMÁTICAMENTE**

---

## 📡 Endpoints Disponibles

### 🌐 Públicos (Sin Autenticación)

#### GET /ads/render
Obtiene un anuncio aleatorio para mostrar.

```
GET /ads/render?slotKey=home-banner&tabKey=tab1&type=image
```

**Parámetros:**
- `slotKey` - Ubicación del anuncio (ej: home-banner)
- `tabKey` - Pestaña específica (ej: tab1)
- `type` - Tipo de contenido (ej: image)

**Respuesta 200:**
```json
{
  "id": "uuid",
  "slot_key": "home-banner",
  "tabs": [
    {
      "tab_key": "tab1",
      "image_url": "https://...",
      "click_url": "https://..."
    }
  ],
  "duration_ms": 5000
}
```

---

### 👤 Usuario (Con Autenticación)

#### POST /ads/requests
Crear solicitud de anuncio.

```
POST /ads/requests
Authorization: Bearer <JWT>
Content-Type: application/json

{
  "slotKey": "home-banner",
  "companyId": "uuid",
  "listingId": "uuid",
  "tabs": [{
    "tabKey": "tab1",
    "imageUrl": "https://...",
    "clickUrl": "https://..."
  }],
  "durationMs": 5000,
  "viewProbability": 100
}
```

#### GET /ads/requests/own
Mis solicitudes de anuncios.

```
GET /ads/requests/own
Authorization: Bearer <JWT>
```

#### PATCH /ads/requests/:id
Actualizar mi solicitud pendiente.

```
PATCH /ads/requests/:id
Authorization: Bearer <JWT>
Content-Type: application/json

{
  "tabs": [{ "tabKey": "...", "imageUrl": "...", "clickUrl": "..." }],
  "durationMs": 5000
}
```

#### POST /ads/requests/:id/cancel
Cancelar mi solicitud.

```
POST /ads/requests/:id/cancel
Authorization: Bearer <JWT>
Content-Type: application/json

{ "reason": "Cambio de planes" }
```

---

### 👨‍💼 Admin (Con Autenticación)

#### POST /ads/admin
**🆕 CREAR ANUNCIO DIRECTO**

Crear anuncio directamente sin flujo de aprobación.

```
POST /ads/admin
Authorization: Bearer <JWT>
Content-Type: application/json

{
  "slotKey": "home_mid",
  "tabs": [{
    "tabKey": "tab1",
    "imageUrl": "https://...",
    "clickUrl": "https://..."
  }],
  "durationMs": 5000,
  "viewProbability": 100
}
```

**Respuesta 201:**
```json
{
  "id": "uuid",
  "slot_key": "home_mid",
  "tabs": [...],
  "status": "accepted",
  "is_active": true,
  "duration_ms": 5000,
  "view_probability": 100,
  "impressions_count": 0,
  "clicks_count": 0,
  "created_at": "2025-12-11T...",
  "updated_at": "2025-12-11T..."
}
```

---

#### GET /ads/admin
**🆕 LISTAR ANUNCIOS**

Listar todos los anuncios creados.

```
GET /ads/admin?status=accepted&slotKey=home_mid&page=1&limit=50
Authorization: Bearer <JWT>
```

**Parámetros opcionales:**
- `status` - Filtrar por: pending, accepted, rejected
- `slotKey` - Filtrar por ubicación
- `page` - Número de página (default: 1)
- `limit` - Resultados por página (default: 50)

**Respuesta 200:**
```json
{
  "items": [
    {
      "id": "uuid",
      "slot_key": "home_mid",
      "tabs": [...],
      "status": "accepted",
      "is_active": true,
      "duration_ms": 5000,
      "view_probability": 100,
      "impressions_count": 125,
      "clicks_count": 8,
      "created_at": "2025-12-11T...",
      "updated_at": "2025-12-11T..."
    }
  ],
  "total": 15,
  "page": 1,
  "limit": 50
}
```

---

#### PATCH /ads/admin/:id
**⭐ NUEVO - EDITAR ANUNCIO**

Actualizar anuncio existente sin perder métricas.

```
PATCH /ads/admin/:id
Authorization: Bearer <JWT>
Content-Type: application/json

{
  "slotKey": "home_mid",
  "tabs": [{
    "tabKey": "tab1",
    "imageUrl": "https://...",
    "imagePath": "uuid/file.jpg",
    "clickUrl": "https://..."
  }],
  "durationMs": 5000,
  "viewProbability": 0.5
}
```

**Campos (TODOS OPCIONALES):**
- `slotKey` - Nueva ubicación
- `tabs` - Nuevas pestañas con imágenes
- `durationMs` - Nueva duración en ms (mín: 100)
- `viewProbability` - Nueva probabilidad (0-1)

**Respuesta 200:**
```json
{
  "id": "uuid",
  "slot_key": "home_mid",
  "tabs": [...],
  "status": "accepted",
  "is_active": true,
  "duration_ms": 5000,
  "view_probability": 50,
  "impressions_count": 125,
  "clicks_count": 8,
  "created_at": "2025-12-11T...",
  "updated_at": "2025-12-12T12:00:00Z"
}
```

**⚠️ IMPORTANTE:**
- Si actualizas `tabs`, las imágenes antiguas se borran automáticamente
- Las métricas (impressions_count, clicks_count) se preservan
- No puedes editar: id, requester_user_id, company_id, listing_id, created_at
- Solo puedes editar si status ≠ 'rejected'

---

#### DELETE /ads/admin/:id
**ELIMINAR ANUNCIO**

Elimina el anuncio y sus imágenes del storage automáticamente.

```
DELETE /ads/admin/:id
Authorization: Bearer <JWT>
```

**Respuesta 200:**
```json
{
  "message": "Ad deleted successfully",
  "id": "uuid"
}
```

---

#### POST /ads/upload
**🆕 SUBIR IMAGEN**

Sube imagen a Supabase Storage y retorna URL pública.

```
POST /ads/upload?adId=<UUID>
Authorization: Bearer <JWT>
Content-Type: multipart/form-data

file: <imagen>
```

**Query Parameters:**
- `adId` - UUID del anuncio (requerido)

**Body:**
- `file` - Archivo de imagen
  - Tipos: JPG, PNG, WebP, GIF
  - Tamaño máximo: 5MB

**Respuesta 200:**
```json
{
  "imageUrl": "https://[supabase].supabase.co/storage/v1/object/public/ads-slots/uuid/timestamp-filename.jpg",
  "imagePath": "uuid/timestamp-filename.jpg"
}
```

**Errores:**
```json
// 400 - Sin archivo
{ "statusCode": 400, "message": "No file provided" }

// 400 - No es imagen
{ "statusCode": 400, "message": "File must be an image" }

// 400 - Archivo muy grande
{ "statusCode": 400, "message": "File size must be less than 5MB" }

// 401 - Sin autenticación
{ "statusCode": 401, "message": "Unauthorized" }
```

---

## ⚡ Guía Rápida

### 1️⃣ Subir Imagen

```javascript
const formData = new FormData();
formData.append('file', fileInputElement.files[0]);

const response = await fetch(
  `/ads/upload?adId=${adId}`,
  {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  }
);

const { imageUrl, imagePath } = await response.json();
```

---

### 2️⃣ Crear Anuncio

```javascript
const response = await fetch('/ads/admin', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    slotKey: 'home-banner',
    tabs: [
      {
        tabKey: 'tab1',
        imageUrl: imageUrl,
        clickUrl: 'https://ejemplo.com'
      }
    ],
    durationMs: 5000,
    viewProbability: 100
  })
});

const ad = await response.json();
```

---

### 3️⃣ Listar Anuncios

```javascript
const response = await fetch(
  '/ads/admin?status=accepted&page=1&limit=10',
  {
    headers: { 'Authorization': `Bearer ${token}` }
  }
);

const { items, total, page, limit } = await response.json();
```

---

### 4️⃣ Actualizar Anuncio (NUEVO)

```javascript
const response = await fetch(`/ads/admin/${adId}`, {
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    durationMs: 8000,
    viewProbability: 0.5
  })
});

const updated = await response.json();
```

---

### 5️⃣ Eliminar Anuncio

```javascript
const response = await fetch(`/ads/admin/${adId}`, {
  method: 'DELETE',
  headers: { 'Authorization': `Bearer ${token}` }
});

const result = await response.json();
```

---

## 🔄 Flujo Completo de Creación y Edición

### Paso 1: Subir Imagen
```javascript
const file = document.getElementById('imageInput').files[0];
const adId = crypto.randomUUID();

const uploadForm = new FormData();
uploadForm.append('file', file);

const uploadRes = await fetch(`/ads/upload?adId=${adId}`, {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` },
  body: uploadForm
});

const { imageUrl, imagePath } = await uploadRes.json();
```

### Paso 2: Crear Anuncio con la Imagen
```javascript
const adRes = await fetch('/ads/admin', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    slotKey: 'home-banner',
    tabs: [
      {
        tabKey: 'tab1',
        imageUrl: imageUrl,
        imagePath: imagePath,
        clickUrl: 'https://ejemplo.com'
      }
    ]
  })
});

const ad = await adRes.json();
console.log('Anuncio creado:', ad.id);
```

### Paso 3: Listar Anuncios
```javascript
const listRes = await fetch('/ads/admin?status=accepted', {
  headers: { 'Authorization': `Bearer ${token}` }
});

const { items } = await listRes.json();
items.forEach(ad => {
  console.log(`${ad.slot_key}: ${ad.tabs[0].image_url}`);
});
```

### Paso 4: Actualizar Anuncio Existente
```javascript
// Opción A: Solo cambiar algunos campos
const updateRes = await fetch(`/ads/admin/${adId}`, {
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    durationMs: 8000,
    viewProbability: 0.8
  })
});

// Opción B: Cambiar imagen también
const newImageRes = await fetch(`/ads/upload?adId=${adId}`, {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` },
  body: uploadFormData
});

const { imageUrl: newImageUrl, imagePath: newImagePath } = await newImageRes.json();

const updateRes = await fetch(`/ads/admin/${adId}`, {
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    tabs: [
      {
        tabKey: 'tab1',
        imageUrl: newImageUrl,
        imagePath: newImagePath,
        clickUrl: 'https://nuevo-link.com'
      }
    ],
    durationMs: 8000
  })
});

console.log('Anuncio actualizado');
// Las imágenes antiguas se borran automáticamente ✅
```

### Paso 5: Eliminar Anuncio
```javascript
const deleteRes = await fetch(`/ads/admin/${adId}`, {
  method: 'DELETE',
  headers: { 'Authorization': `Bearer ${token}` }
});

// La imagen se borra automáticamente
console.log('Anuncio eliminado');
```

---

## 🎨 Ejemplo Completo en React

```jsx
import React, { useState } from 'react';

export function AdsManager({ token }) {
  const [file, setFile] = useState(null);
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState(null);

  // Paso 1: Subir imagen
  const handleUpload = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const adId = crypto.randomUUID();
      const res = await fetch(`/ads/upload?adId=${adId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      const { imageUrl, imagePath } = await res.json();

      // Paso 2: Crear anuncio
      const adRes = await fetch('/ads/admin', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          slotKey: 'home-banner',
          tabs: [{
            tabKey: 'tab1',
            imageUrl,
            imagePath,
            clickUrl: 'https://ejemplo.com'
          }]
        })
      });

      const ad = await adRes.json();
      setAds([...ads, ad]);
      setFile(null);
      alert('Anuncio creado exitosamente');
    } catch (error) {
      alert('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Listar anuncios
  const loadAds = async () => {
    const res = await fetch('/ads/admin?status=accepted', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const { items } = await res.json();
    setAds(items);
  };

  // Editar anuncio
  const startEdit = (ad) => {
    setEditingId(ad.id);
    setEditData({
      ...ad,
      newFile: null
    });
  };

  const handleEditSubmit = async () => {
    if (!editData) return;

    try {
      let imageUrl = editData.tabs[0].image_url;
      let imagePath = editData.tabs[0].image_path;

      // Si hay nuevo archivo, subirlo
      if (editData.newFile) {
        const uploadForm = new FormData();
        uploadForm.append('file', editData.newFile);

        const uploadRes = await fetch(`/ads/upload?adId=${editingId}`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` },
          body: uploadForm
        });

        const uploadData = await uploadRes.json();
        imageUrl = uploadData.imageUrl;
        imagePath = uploadData.imagePath;
      }

      // Actualizar anuncio
      const updateRes = await fetch(`/ads/admin/${editingId}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          slotKey: editData.slot_key,
          tabs: [{
            tabKey: editData.tabs[0].tab_key,
            imageUrl: imageUrl,
            imagePath: imagePath,
            clickUrl: editData.tabs[0].click_url
          }],
          durationMs: editData.duration_ms,
          viewProbability: editData.view_probability / 100
        })
      });

      const updated = await updateRes.json();
      setAds(ads.map(a => a.id === editingId ? updated : a));
      setEditingId(null);
      setEditData(null);
      alert('Anuncio actualizado');
    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  // Eliminar anuncio
  const deleteAd = async (id) => {
    if (!confirm('¿Eliminar anuncio?')) return;

    await fetch(`/ads/admin/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });

    setAds(ads.filter(a => a.id !== id));
    alert('Anuncio eliminado');
  };

  if (editingId && editData) {
    return (
      <div style={{ padding: '20px' }}>
        <h2>Editar Anuncio</h2>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setEditData({ ...editData, newFile: e.target.files[0] })}
          placeholder="Nueva imagen (opcional)"
        />
        <input
          type="text"
          value={editData.tabs[0].click_url}
          onChange={(e) => setEditData({
            ...editData,
            tabs: [{
              ...editData.tabs[0],
              click_url: e.target.value
            }]
          })}
          placeholder="URL de destino"
        />
        <input
          type="number"
          value={editData.duration_ms}
          onChange={(e) => setEditData({ ...editData, duration_ms: parseInt(e.target.value) })}
          placeholder="Duración en ms"
        />
        <button onClick={handleEditSubmit}>Guardar</button>
        <button onClick={() => setEditingId(null)}>Cancelar</button>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px' }}>
      <h2>Gestor de Anuncios</h2>

      <form onSubmit={handleUpload}>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files[0])}
          required
        />
        <button type="submit" disabled={!file || loading}>
          {loading ? 'Subiendo...' : 'Crear Anuncio'}
        </button>
      </form>

      <button onClick={loadAds}>Cargar Anuncios</button>

      <ul>
        {ads.map(ad => (
          <li key={ad.id} style={{ marginBottom: '20px', border: '1px solid #ccc', padding: '10px' }}>
            <img src={ad.tabs[0].image_url} alt="ad" width="200" />
            <p><strong>{ad.slot_key}</strong></p>
            <p>Impresiones: {ad.impressions_count} | Clics: {ad.clicks_count}</p>
            <button onClick={() => startEdit(ad)}>Editar</button>
            <button onClick={() => deleteAd(ad.id)}>Eliminar</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

---

## 🧪 Testing & Validación

### Casos de Prueba

#### Test 1: Actualizar solo duración
```bash
curl -X PATCH http://localhost:3010/ads/admin/de200089-3929-4802-b072-50843362d2b4 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"durationMs": 8000}'
```

#### Test 2: Actualizar solo probabilidad
```bash
curl -X PATCH http://localhost:3010/ads/admin/de200089-3929-4802-b072-50843362d2b4 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"viewProbability": 0.5}'
```

#### Test 3: Cambiar imagen completamente
```bash
curl -X PATCH http://localhost:3010/ads/admin/de200089-3929-4802-b072-50843362d2b4 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "tabs": [{
      "tabKey": "full",
      "imageUrl": "https://cdn.example.com/nueva-imagen.jpg",
      "imagePath": "de200089-3929-4802-b072-50843362d2b4/1734002400000-nueva.jpg",
      "clickUrl": "https://kubera.com"
    }]
  }'
```

#### Test 4: Actualizar todo a la vez
```bash
curl -X PATCH http://localhost:3010/ads/admin/de200089-3929-4802-b072-50843362d2b4 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "slotKey": "home_mid",
    "tabs": [{
      "tabKey": "tab1",
      "imageUrl": "https://cdn.example.com/image.jpg",
      "imagePath": "de200089-3929-4802-b072-50843362d2b4/1734002400000-image.jpg",
      "clickUrl": "https://ejemplo.com"
    }],
    "durationMs": 5000,
    "viewProbability": 0.8
  }'
```

---

### Errores Comunes

#### Error 404: Ad not found
```json
{
  "statusCode": 404,
  "message": "Ad not found",
  "error": "Not Found"
}
```
**Solución:** Verifica que el UUID del anuncio es correcto

#### Error 400: Invalid duration
```json
{
  "statusCode": 400,
  "message": "Validation failed"
}
```
**Solución:** Duration debe ser >= 100ms

#### Error 401: Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```
**Solución:** Incluye el token JWT en el header Authorization

#### Error 400: Slot not found
```json
{
  "statusCode": 400,
  "message": "Slot not found"
}
```
**Solución:** Verifica que el slotKey existe (ej: home-banner, home_mid, etc)

---

## ❓ FAQ

### P: ¿Todos los campos del PATCH son obligatorios?
**R:** No, todos son **OPCIONALES**. Puedes actualizar solo lo que necesites.

### P: ¿Se pierden las métricas cuando edito?
**R:** No, las métricas se preservan automáticamente. Las impresiones y clics se mantienen.

### P: ¿Qué pasa con las imágenes antiguas cuando cambio la imagen?
**R:** Se eliminan automáticamente del storage de Supabase. No debes preocuparte.

### P: ¿Puedo cambiar el anuncio si está en estado "rejected"?
**R:** No, solo puedes editar anuncios con status = 'accepted' o 'pending'.

### P: ¿Cuál es el tamaño máximo de imagen?
**R:** 5MB. Soporta JPG, PNG, WebP y GIF.

### P: ¿Se actualiza automáticamente el `updated_at`?
**R:** Sí, se actualiza automáticamente cada vez que haces un PATCH.

### P: ¿Puedo cambiar el `id` o `created_at` de un anuncio?
**R:** No, estos campos no se pueden editar. Son inmutables.

### P: ¿Necesito token JWT para cada endpoint?
**R:** Sí, todos los endpoints excepto GET /ads/render requieren token.

### P: ¿Cómo obtengo el token JWT?
**R:** Del login de Supabase Auth. Incluye el `access_token` en el header Authorization.

### P: ¿Qué es `imagePath` y para qué sirve?
**R:** Es la ruta del archivo en Supabase Storage. Se usa para eliminar la imagen cuando el anuncio se borra.

### P: ¿Debo guardar `imagePath` cuando creo un anuncio?
**R:** Sí, guarda tanto `imageUrl` (para mostrar) como `imagePath` (para limpiar después).

---

## 📊 Estructura de Datos Importante

### Tab (Pestaña del anuncio):
```json
{
  "tab_key": "tab1",
  "image_url": "https://[supabase].supabase.co/storage/v1/object/public/ads-slots/uuid/file.jpg",
  "image_path": "uuid/timestamp-filename.jpg",
  "click_url": "https://ejemplo.com"
}
```

### Ad (Anuncio completo):
```json
{
  "id": "uuid",
  "slot_key": "home-banner",
  "requester_user_id": "uuid or null",
  "tabs": [{ "tab_key": "...", "image_url": "...", "image_path": "...", "click_url": "..." }],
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

## ✅ Checklist para Implementación

### Preparación:
- [ ] Leí esta guía completa
- [ ] Entendí los endpoints principales
- [ ] Tengo el JWT token de Supabase

### Implementación:
- [ ] Creé formulario para crear anuncios
- [ ] Integré POST /ads/upload para subir imágenes
- [ ] Integré POST /ads/admin para crear anuncios
- [ ] Integré GET /ads/admin para listar anuncios
- [ ] Integré PATCH /ads/admin/:id para editar (NUEVO)
- [ ] Integré DELETE /ads/admin/:id para eliminar

### Testing:
- [ ] Probé crear un anuncio
- [ ] Probé listar anuncios
- [ ] Probé editar un anuncio (PATCH)
- [ ] Probé que las imágenes antiguas se borran
- [ ] Probé que las métricas se preservan
- [ ] Probé eliminar un anuncio

### Validación:
- [ ] Los errores se manejan correctamente
- [ ] Los tokens expirados se detectan (401)
- [ ] Los IDs inválidos se rechazan (404)
- [ ] Los datos inválidos se rechazan (400)

---

## 🚀 Status Final

```
✅ Compilación       : 0 ERRORES
✅ Testing           : DOCUMENTADO
✅ Documentación     : COMPLETA
✅ Ejemplos          : INCLUIDOS
✅ Listo para Usar   : SÍ
```

---

## 📞 Resumen Rápido

| Acción | Endpoint | Método |
|--------|----------|--------|
| Subir imagen | `/ads/upload?adId=UUID` | POST |
| Crear anuncio | `/ads/admin` | POST |
| Listar anuncios | `/ads/admin` | GET |
| **Editar anuncio (NUEVO)** | `/ads/admin/:id` | **PATCH** |
| Eliminar anuncio | `/ads/admin/:id` | DELETE |

---

**¡Listo para implementar!** 🎉

Última actualización: 12 de Diciembre de 2025
