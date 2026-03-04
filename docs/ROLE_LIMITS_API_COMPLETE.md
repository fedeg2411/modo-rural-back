# Role Limits API - Documentación Completa

## Endpoints de Verificación de Límites

### 1. GET `/role-limits/user/plan` ⭐ NUEVO
**Autenticado: Sí**

Obtiene el plan del usuario autenticado con todos sus límites de media y características. **Este es el endpoint recomendado para usar al crear/editar publicaciones**.

**Response:**
```json
{
  "plan": {
    "role": "premium",
    "name": "Premium",
    "primaryColor": "#667eea",
    "bgGradient": "#667eea,#764ba2",
    "iconName": "Crown",
    "price": 9.99
  },
  "limits": {
    "maxListings": 100,
    "maxMediaPerListing": 10,
    "maxContactRequests": 500,
    "canVerifyListings": true,
    "whatsappListening": true,
    "canAccessAdmin": false
  },
  "features": {
    "canVerifyListings": true,
    "whatsappListening": true,
    "canAccessAdmin": false
  }
}
```

---

### 2. GET `/role-limits/:role/can-upload-media?currentCount=8`
**Autenticado: No**

Valida si un usuario con un rol específico puede subir más imágenes a una publicación.

**Parámetros:**
- `:role` - Nombre del rol (ej: `premium`, `gratuito`)
- `currentCount` (query) - Número de imágenes ya subidas

**Response:**
```json
{
  "canUpload": true,
  "remaining": 7,
  "maxAllowed": 10,
  "currentCount": 3
}
```

---

### 3. GET `/role-limits/:role/can-create-listing?currentCount=5`
**Autenticado: No**

Valida si un usuario puede crear otra publicación según su rol.

**Response:**
```json
{
  "canCreate": true,
  "remaining": 45,
  "maxAllowed": 50,
  "currentCount": 5
}
```

---

### 4. GET `/role-limits/:role/can-send-contact-request?currentCount=12`
**Autenticado: No**

Valida si un usuario puede enviar más solicitudes de contacto.

**Response:**
```json
{
  "canSend": true,
  "remaining": 188,
  "maxAllowed": 200,
  "currentCount": 12
}
```

---

### 5. GET `/role-limits/:role/permissions`
**Autenticado: No**

Obtiene los permisos especiales de un rol.

**Response:**
```json
{
  "canVerifyListings": true,
  "whatsappListening": true,
  "canAccessAdmin": false
}
```

---

### 6. GET `/role-limits/user/status`
**Autenticado: Sí**

Obtiene el estado completo del usuario autenticado con contadores de uso.

**Response:**
```json
{
  "user": {
    "id": "user-id",
    "role": "premium"
  },
  "usage": {
    "pendingContactRequests": {
      "current": 12,
      "limit": 200,
      "remaining": 188
    },
    "establishedContacts": {
      "current": 45
    },
    "listings": {
      "current": 5,
      "limit": 50,
      "remaining": 45
    },
    "mediaPerListing": {
      "limit": 10
    }
  },
  "limits": {
    "maxListings": 50,
    "maxContactRequests": 200,
    "maxMediaPerListing": 10,
    "canVerifyListings": true,
    "whatsappListening": true,
    "canAccessAdmin": false
  }
}
```

---

### 7. GET `/role-limits/:role`
**Autenticado: No**

Obtiene todos los límites y detalles de un rol específico.

**Response:**
```json
{
  "role": "premium",
  "maxListings": 50,
  "maxContactRequests": 200,
  "maxMediaPerListing": 10,
  "canVerifyListings": true,
  "whatsappListening": true,
  "canAccessAdmin": false,
  "primaryColor": "#667eea",
  "bgGradient": "#667eea,#764ba2",
  "iconName": "Crown",
  "price": 9.99,
  "depth": 3,
  "createdAt": "2025-01-15T10:30:00Z",
  "updatedAt": "2025-01-15T10:30:00Z"
}
```

---

## Recomendaciones de Uso

### Para crear/editar una publicación:
1. **Primero** llamar a `GET /role-limits/user/plan` (autenticado)
   - Obtiene el límite de imágenes del usuario
   - Obtiene información del plan para mostrar en UI

2. **Mientras sube imágenes**, validar con el `maxMediaPerListing` recibido
   - No hacer llamadas adicionales, usar el valor recibido del paso 1

### Para validar límites sin autenticación:
Usar `GET /role-limits/:role/can-upload-media?currentCount=X` directamente

---

## Atributos de RoleLimit

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `role` | string | Identificador del rol |
| `maxListings` | int | Máximo de publicaciones |
| `maxContactRequests` | int | Máximo de solicitudes de contacto |
| `maxMediaPerListing` | int | Máximo de imágenes por publicación |
| `canVerifyListings` | boolean | Puede auto-aprobar publicaciones |
| `whatsappListening` | boolean | Puede escuchar WhatsApp |
| `canAccessAdmin` | boolean | Acceso a panel admin |
| `primaryColor` | string | Color hex del plan |
| `bgGradient` | string | Gradiente de fondo |
| `iconName` | string | Nombre del ícono |
| `price` | decimal | Precio del plan (null = gratuito) |
| `depth` | int | Profundidad de categorías permitidas |
