# 🚀 Endpoint PATCH - Lista de Cambios para Frontend

## ✅ El Backend Ya Está Listo

El endpoint `PATCH /ads/admin/:id` está **100% implementado, testeado y deployable**.

---

## 📌 Lo Que el Frontend Necesita Saber

### Endpoint Nuevo:
```
PATCH /ads/admin/:id
```

### Body:
```json
{
  "slotKey": "home_mid",
  "tabs": [
    {
      "tabKey": "tab1",
      "imageUrl": "https://...",
      "imagePath": "uuid/filename.jpg",
      "clickUrl": "https://..."
    }
  ],
  "durationMs": 5000,
  "viewProbability": 0.5
}
```

**Todos los campos son OPCIONALES** - envía solo los que quieres cambiar.

---

## 🎯 Casos de Uso Principales

### 1️⃣ Cambiar imagen
```javascript
// Subir nueva imagen
const { imageUrl, imagePath } = await uploadImage(file);

// Actualizar anuncio
await fetch(`/ads/admin/${adId}`, {
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    tabs: [{
      tabKey: 'tab1',
      imageUrl: imageUrl,
      imagePath: imagePath,
      clickUrl: 'https://ejemplo.com'
    }]
  })
});
// Las imágenes antiguas se borran automáticamente ✅
```

### 2️⃣ Cambiar URL de destino
```javascript
await fetch(`/ads/admin/${adId}`, {
  method: 'PATCH',
  body: JSON.stringify({
    tabs: [{
      tabKey: 'tab1',
      imageUrl: currentImageUrl,
      imagePath: currentImagePath,
      clickUrl: 'https://nuevo-link.com'
    }]
  })
});
```

### 3️⃣ Cambiar duración
```javascript
await fetch(`/ads/admin/${adId}`, {
  method: 'PATCH',
  body: JSON.stringify({
    durationMs: 8000
  })
});
```

### 4️⃣ Cambiar probabilidad de visualización
```javascript
await fetch(`/ads/admin/${adId}`, {
  method: 'PATCH',
  body: JSON.stringify({
    viewProbability: 0.8  // 80%
  })
});
```

### 5️⃣ Cambiar ubicación (slot)
```javascript
await fetch(`/ads/admin/${adId}`, {
  method: 'PATCH',
  body: JSON.stringify({
    slotKey: 'home_mid'  // o el slot que uses
  })
});
```

---

## ⚡ Ventajas vs Eliminar + Crear

### ❌ Antes (sin PATCH):
```
1. Eliminar anuncio → PERDIDAS LAS MÉTRICAS ❌
2. Crear uno nuevo → Empieza desde 0 impresiones/clics
3. Total: Pérdida de datos históricos
```

### ✅ Ahora (con PATCH):
```
1. Actualizar anuncio → MÉTRICAS PRESERVADAS ✅
2. Cambios aplicados inmediatamente
3. Total: Edición sin perder historial
```

---

## 📊 Respuesta del Endpoint

```json
{
  "id": "de200089-3929-4802-b072-50843362d2b4",
  "slot_key": "home_mid",
  "requester_user_id": null,
  "tabs": [
    {
      "tab_key": "tab1",
      "image_url": "https://cdn.../image.jpg",
      "image_path": "uuid/image.jpg",
      "click_url": "https://example.com"
    }
  ],
  "status": "accepted",
  "is_active": true,
  "duration_ms": 5000,
  "view_probability": 50,
  "impressions_count": 125,    // ← No se resetea ✅
  "clicks_count": 8,            // ← No se resetea ✅
  "created_at": "2025-12-11T...",
  "updated_at": "2025-12-12T11:45:00Z"  // ← Se actualiza automáticamente
}
```

---

## 🔒 Lo Que NO se Puede Cambiar

- ❌ `id` (UUID del anuncio)
- ❌ `requester_user_id` (quién lo creó)
- ❌ `company_id` (empresa asociada)
- ❌ `listing_id` (producto asociado)
- ❌ `created_at` (fecha de creación)

---

## ❌ Errores Posibles

| Error | Significado | Solución |
|-------|-------------|----------|
| 404 | Ad no existe | Verifica el UUID |
| 400 Bad Request | Datos inválidos | Verifica tipos (durationMs >= 100) |
| 400 "Slot not found" | El slot no existe | Usa slotKey válido |
| 401 Unauthorized | Falta token | Incluye Authorization header |

---

## 🎨 Ejemplo Completo en React

```jsx
// Estado para edición
const [editingId, setEditingId] = useState(null);
const [editForm, setEditForm] = useState({});

// Función para editar
const handleUpdate = async () => {
  const response = await fetch(
    `/ads/admin/${editingId}`,
    {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        durationMs: editForm.durationMs,
        viewProbability: editForm.viewProbability,
        // Otros campos según necesites
      })
    }
  );
  
  if (response.ok) {
    const updated = await response.json();
    setAds(ads.map(a => a.id === editingId ? updated : a));
    setEditingId(null);
  }
};

// En el JSX
{editingId ? (
  <div>
    <input
      type="number"
      value={editForm.durationMs}
      onChange={(e) => setEditForm({...editForm, durationMs: e.target.value})}
    />
    <button onClick={handleUpdate}>Guardar</button>
    <button onClick={() => setEditingId(null)}>Cancelar</button>
  </div>
) : (
  <button onClick={() => startEdit(ad)}>Editar</button>
)}
```

---

## 📝 Documentación Completa

- **Detalles técnicos:** `FRONTEND_ADS_IMPLEMENTATION.md`
- **Casos de prueba:** `PATCH_ADS_TESTING_GUIDE.md`
- **Resumen de implementación:** `PATCH_ADS_IMPLEMENTATION_SUMMARY.md`

---

## ✅ Checklist para Integración Frontend

- [ ] Implementar formulario de edición
- [ ] Agregar botón "Editar" en lista de anuncios
- [ ] Integrar `PATCH /ads/admin/:id`
- [ ] Manejar casos de error (400, 401, 404)
- [ ] Mostrar confirmación después de actualizar
- [ ] Refrescar lista de anuncios después de editar
- [ ] Probar con los casos de prueba en PATCH_ADS_TESTING_GUIDE.md

---

**Implementado y listo para usar:** 12 de Diciembre de 2025
**Código:** 0 errores, compilado exitosamente ✅
