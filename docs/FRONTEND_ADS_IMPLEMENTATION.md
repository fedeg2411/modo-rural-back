# 📱 Implementación de Anuncios - Guía para Frontend

## 🎯 Endpoints Disponibles

### 1️⃣ Subir Imagen al Storage

**Endpoint:**
```
POST /ads/upload?adId=<UUID>
```

**Headers:**
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: multipart/form-data
```

**Body:**
- Field name: `file`
- Type: File (imagen)
- Max size: 5MB
- Allowed: JPG, PNG, WebP, GIF

**Ejemplo con JavaScript/Fetch:**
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
// imageUrl: URL pública para mostrar la imagen
// imagePath: Ruta para la base de datos
```

**Respuesta 200:**
```json
{
  "imageUrl": "https://[supabase].supabase.co/storage/v1/object/public/ads-slots/550e8400-e29b-41d4-a716-446655440000/1734002400000-banner.jpg",
  "imagePath": "550e8400-e29b-41d4-a716-446655440000/1734002400000-banner.jpg"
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

### 2️⃣ Crear Anuncio Directo (Admin)

**Endpoint:**
```
POST /ads/admin
```

**Headers:**
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Body:**
```json
{
  "slotKey": "home-banner",
  "tabs": [
    {
      "tabKey": "tab1",
      "imageUrl": "https://[supabase].supabase.co/storage/v1/object/public/ads-slots/550e8400.../image.jpg",
      "imagePath": "550e8400-e29b-41d4-a716-446655440000/1734002400000-banner.jpg",
      "clickUrl": "https://ejemplo.com"
    }
  ],
  "durationMs": 5000,
  "viewProbability": 100
}
```

**Campos:**
| Campo | Tipo | Requerido | Descripción |
|-------|------|-----------|-------------|
| `slotKey` | string | ✅ | Ubicación del anuncio |
| `tabs` | Array | ✅ | Array de pestañas |
| `tabs[].tabKey` | string | ✅ | ID única de pestaña |
| `tabs[].imageUrl` | string | ✅ | URL del upload anterior |
| `tabs[].imagePath` | string | ✅ | Path del upload anterior |
| `tabs[].clickUrl` | string | ✅ | URL de destino |
| `durationMs` | integer | ❌ | Duración en ms (default: 5000) |
| `viewProbability` | integer | ❌ | Probabilidad 0-100 (default: 100) |

**Ejemplo JavaScript:**
```javascript
const createAd = async (imageUrl, imagePath, clickUrl) => {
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
          imagePath: imagePath,
          clickUrl: clickUrl
        }
      ],
      durationMs: 5000,
      viewProbability: 100
    })
  });

  return await response.json();
};
```

**Respuesta 201:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "slot_key": "home-banner",
  "requester_user_id": "admin-uuid",
  "tabs": [
    {
      "tab_key": "tab1",
      "image_url": "https://[supabase].supabase.co/storage/v1/object/public/ads-slots/550e8400.../image.jpg",
      "image_path": "550e8400-e29b-41d4-a716-446655440000/1734002400000-banner.jpg",
      "click_url": "https://ejemplo.com"
    }
  ],
  "status": "accepted",
  "is_active": true,
  "duration_ms": 5000,
  "view_probability": 100,
  "impressions_count": 0,
  "clicks_count": 0,
  "created_at": "2025-12-11T10:30:00Z",
  "updated_at": "2025-12-11T10:30:00Z"
}
```

---

### 3️⃣ Actualizar Anuncio Existente

**Endpoint:**
```
PATCH /ads/admin/:id
```

**Headers:**
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Body (todos los campos opcionales):**
```json
{
  "slotKey": "home_mid",
  "tabs": [
    {
      "tabKey": "tab1",
      "imageUrl": "https://[supabase].supabase.co/storage/v1/object/public/ads-slots/550e8400.../image.jpg",
      "imagePath": "550e8400-e29b-41d4-a716-446655440000/1734002400000-banner.jpg",
      "clickUrl": "https://ejemplo.com"
    }
  ],
  "durationMs": 5000,
  "viewProbability": 0.5
}
```

**Campos (todos opcionales):**
| Campo | Tipo | Descripción |
|-------|------|-------------|
| `slotKey` | string | ✅ Cambiar ubicación |
| `tabs` | Array | ✅ Actualizar pestañas/imágenes |
| `tabs[].tabKey` | string | ✅ ID de pestaña |
| `tabs[].imageUrl` | string | ✅ Nueva URL de imagen |
| `tabs[].imagePath` | string | ✅ Path nuevo de la imagen |
| `tabs[].clickUrl` | string | ✅ Nueva URL de destino |
| `durationMs` | integer | ✅ Nueva duración en ms (mín: 100) |
| `viewProbability` | number | ✅ Nueva probabilidad 0-1 |

**Ejemplo JavaScript:**
```javascript
const updateAd = async (adId, imageUrl, imagePath, clickUrl) => {
  const response = await fetch(`/ads/admin/${adId}`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      tabs: [
        {
          tabKey: 'tab1',
          imageUrl: imageUrl,
          imagePath: imagePath,
          clickUrl: clickUrl
        }
      ],
      durationMs: 5000
    })
  });

  return await response.json();
};
```

**Respuesta 200:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "slot_key": "home_mid",
  "requester_user_id": "admin-uuid",
  "tabs": [
    {
      "tab_key": "tab1",
      "image_url": "https://[supabase].supabase.co/storage/v1/object/public/ads-slots/550e8400.../image.jpg",
      "image_path": "550e8400-e29b-41d4-a716-446655440000/1734002400000-banner.jpg",
      "click_url": "https://ejemplo.com"
    }
  ],
  "status": "accepted",
  "is_active": true,
  "duration_ms": 5000,
  "view_probability": 50,
  "impressions_count": 0,
  "clicks_count": 0,
  "created_at": "2025-12-11T10:30:00Z",
  "updated_at": "2025-12-12T11:45:00Z"
}
```

**⚠️ IMPORTANTE:**
- Si actualizas `tabs` con nuevas imágenes, **las imágenes antiguas se borran automáticamente**
- Solo puedes editar si el anuncio NO está rechazado
- No puedes editar: `id`, `requester_user_id`, `company_id`, `listing_id`, `created_at`
- El `updated_at` se actualiza automáticamente

---

### 4️⃣ Listar Anuncios del Admin

**Endpoint:**
```
GET /ads/admin?status=accepted&slotKey=home-banner&page=1&limit=50
```

**Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Query Parameters (opcionales):**
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `status` | string | `pending`, `accepted`, `rejected` |
| `slotKey` | string | Filtrar por ubicación |
| `page` | integer | Página (default: 1) |
| `limit` | integer | Resultados por página (default: 50) |

**Ejemplo JavaScript:**
```javascript
const listAds = async () => {
  const response = await fetch(
    '/ads/admin?status=accepted&page=1&limit=10',
    {
      headers: { 'Authorization': `Bearer ${token}` }
    }
  );

  const { items, total, page, limit } = await response.json();
  return items; // Array de anuncios
};
```

**Respuesta 200:**
```json
{
  "items": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "slot_key": "home-banner",
      "tabs": [...],
      "status": "accepted",
      "is_active": true,
      "duration_ms": 5000,
      "view_probability": 100,
      "impressions_count": 0,
      "clicks_count": 0,
      "created_at": "2025-12-11T10:30:00Z"
    }
  ],
  "total": 15,
  "page": 1,
  "limit": 50
}
```

---

### 5️⃣ Eliminar Anuncio

**Endpoint:**
```
DELETE /ads/admin/:id
```

**Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Parámetro:**
```
:id = UUID del anuncio
```

**Ejemplo JavaScript:**
```javascript
const deleteAd = async (adId) => {
  const response = await fetch(`/ads/admin/${adId}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` }
  });

  return await response.json();
};
```

**Respuesta 200:**
```json
{
  "message": "Ad deleted successfully",
  "id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**⚠️ IMPORTANTE:** 
- Cuando se elimina un anuncio, **la imagen se borra automáticamente del storage** de Supabase
- No necesitas hacer nada extra en el frontend
- La eliminación es automática y manejada por el backend

---

## 🔄 Flujo Completo de Creación y Edición

### Paso 1: Subir Imagen
```javascript
const file = document.getElementById('imageInput').files[0];
const adId = generateUUID(); // UUID para el anuncio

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
        imageUrl: imageUrl,      // Del paso 1
        imagePath: imagePath,    // Del paso 1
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
// Subir nueva imagen si es necesario
const newImageRes = await fetch(`/ads/upload?adId=${existingAdId}`, {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` },
  body: uploadFormData
});

const { imageUrl: newImageUrl, imagePath: newImagePath } = await newImageRes.json();

// Actualizar anuncio con la nueva imagen
const updateRes = await fetch(`/ads/admin/${existingAdId}`, {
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
          slotKey: editData.slotKey,
          tabs: [{
            tabKey: editData.tabs[0].tab_key,
            imageUrl: imageUrl,
            imagePath: imagePath,
            clickUrl: editData.tabs[0].click_url
          }],
          durationMs: editData.durationMs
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
      <div>
        <h2>Editar Anuncio</h2>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setEditData({ ...editData, newFile: e.target.files[0] })}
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
          value={editData.durationMs}
          onChange={(e) => setEditData({ ...editData, durationMs: parseInt(e.target.value) })}
          placeholder="Duración en ms"
        />
        <button onClick={handleEditSubmit}>Guardar</button>
        <button onClick={() => setEditingId(null)}>Cancelar</button>
      </div>
    );
  }

  return (
    <div>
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
          <li key={ad.id}>
            <img src={ad.tabs[0].image_url} alt="ad" width="200" />
            <p>{ad.slot_key}</p>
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

## ✅ Checklist para Frontend

- [ ] Usar `POST /ads/upload?adId=<UUID>` para subir imagen
- [ ] Guardar `imageUrl` para mostrar en UI
- [ ] Guardar `imagePath` para enviar al crear anuncio
- [ ] Usar `POST /ads/admin` para crear anuncio
- [ ] Usar `PATCH /ads/admin/:id` para actualizar (NEW)
- [ ] Manejar eliminación automática de imágenes antiguas al editar
- [ ] Usar `GET /ads/admin` para listar anuncios
- [ ] Usar `DELETE /ads/admin/:id` para eliminar (imagen se borra automáticamente)
- [ ] Manejar errores 400, 401, 404

---

**Última actualización:** 12 de Diciembre de 2025
