# 🚀 Guía Rápida de Integración - Tienda ModoRural

## ⚡ Quick Start (5 minutos)

### Paso 1: Obtener JWT Token

```bash
# Login en Supabase
curl -X POST "https://your-project.supabase.co/auth/v1/token?grant_type=password" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

Guarda el `access_token` de la respuesta.

### Paso 2: Test rápido de búsqueda

```bash
curl -X GET "http://localhost:3000/listings?q=zapatos&limit=5"
```

### Paso 3: Crear tu primera publicación

```bash
curl -X POST "http://localhost:3000/listings" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Mi primer producto",
    "description": "Descripción...",
    "condition": "nuevo",
    "companyId": "company-123",
    "whatsappNumber": "+598912345678",
    "prices": [
      {"currency": "USD", "amount": 99.99}
    ],
    "listingCategories": [
      {"categoryId": "cat-456"}
    ]
  }'
```

---

## 🔑 Endpoints Principales

### Búsqueda (Público)
```
GET /listings
GET /listings/top-viewed/last-48h
GET /listings/latest
GET /listings/latest-by-category/{id}
GET /listings/{id}
GET /listings/{id}/whatsapp
```

### Gestión (Autenticado)
```
POST /listings
PATCH /listings/{id}
DELETE /listings/{id}
PATCH /listings/{id}/active
```

### Admin (Autenticado + Admin)
```
PATCH /listings/{id}/approve
```

### Métricas (Público)
```
POST /listings/{id}/view
POST /listings/{id}/click
```

---

## 📊 Respuestas Típicas

### Búsqueda exitosa
```json
{
  "items": [
    {
      "id": "uuid-123",
      "title": "Producto",
      "description": "...",
      "prices": [{"currency": "USD", "amount": 99.99}]
    }
  ],
  "total": 50,
  "page": 1,
  "limit": 20,
  "totalPages": 3,
  "hasNextPage": true,
  "hasPreviousPage": false
}
```

### Creación exitosa
```json
{
  "id": "new-uuid",
  "title": "Mi producto",
  "isApproved": false,
  "isActive": true,
  "createdAt": "2025-12-18T10:00:00Z"
}
```

---

## 🎯 Filtros Disponibles

| Parámetro | Ejemplo | Descripción |
|-----------|---------|-------------|
| `q` | `zapatos` | Búsqueda por texto |
| `categoryId` | `cat-456` | Filtrar por categoría |
| `condition` | `nuevo` | Condición: nuevo/usado/seminuevo |
| `companyId` | `company-123` | Filtrar por empresa |
| `page` | `1` | Número de página |
| `limit` | `20` | Items por página (máx: 100) |

---

## ⚙️ Configuración Recomendada

### Frontend
```javascript
// environment.ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000',
  pageSize: 20,
  cacheTimeout: 3600000, // 1 hora
};
```

### Caché
```javascript
// Cachear por 1 hora
- /listings/top-viewed/last-48h
- /listings/latest

// Sin caché (tiempo real)
- GET /listings
- GET /listings/{id}
```

---

## 🔒 Seguridad

1. **Nunca exposes** tokens en URLs públicas
2. **Siempre usa** HTTPS en producción
3. **Valida** datos en frontend ANTES de enviar
4. **Renueva** tokens cada 24 horas
5. **Rate limit**: 1000 requests/hora para búsqueda

---

## 🐛 Troubleshooting

### "401 Unauthorized"
→ Token JWT inválido o expirado
```bash
# Obtén un nuevo token
curl -X POST "https://project.supabase.co/auth/v1/token?grant_type=password" \
  -d '{"email": "...", "password": "..."}'
```

### "403 Forbidden"
→ No tienes permisos (no eres propietario/admin)

### "404 Not Found"
→ Publicación no existe

### "400 Bad Request"
→ Datos inválidos. Revisa que:
- `title` tenga 3+ caracteres
- `prices` tenga amount > 0
- `categoryId` sea válido

---

## 📚 Documentación Completa

Ver: **TIENDA_API_COMPLETE_GUIDE.md**
Ver: **TIENDA_API_TESTING_EXAMPLES.md**

---

## 🆘 Soporte

📧 **Email**: api-support@modorural.com
💬 **Chat**: Via WhatsApp +598 912 345 678
🐛 **Reportar issues**: https://github.com/kubera-labs/modorural-backend/issues

---

**Última Actualización**: 18 Dic 2025
