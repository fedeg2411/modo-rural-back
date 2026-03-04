# ⚡ Resumen Rápido - Registro de Usuario

## 🎯 Lo Más Importante

### Endpoint
```
POST http://localhost:3000/auth/register
```

### Respuesta Exitosa
```
201 Created
```

---

## 📋 Campos Obligatorios (6)

| Campo | Tipo | Validación |
|-------|------|-----------|
| `email` | string | Email válido + único |
| `password` | string | Mínimo 8 caracteres |
| `name` | string | Max 200 caracteres |
| `lastName` | string | Max 200 caracteres |
| `location` | string | Max 200 caracteres |
| `phone` | string | Número uruguayo válido |

---

## 📱 Teléfono - Lo Que Necesitas Saber

### ✅ Formatos Aceptados (Todos equivalentes)
- `912345678` ← Simple
- `0912345678` ← Con 0
- `598912345678` ← Con código país
- `+598912345678` ← Internacional
- `+598 9 1234 5678` ← Con espacios

### ✅ Números Válidos
- Comienza con `9` = Celular ✓
- Comienza con `2` = Fijo Montevideo ✓
- Comienza con `4` = Fijo interior ✓
- Exactamente 9 dígitos ✓

### ❌ Números Inválidos
- `123456789` ← No comienza con 2, 4 o 9
- `912345` ← Muy corto
- `91234567890` ← Muy largo
- `+549912345678` ← Código país incorrecto

### 📤 Respuesta
**Siempre devuelve**: `+598912345678`
- El backend formatea automáticamente
- No importa qué formato envíes

---

## 💾 Request Ejemplo

```json
{
  "email": "juan@example.com",
  "password": "MiPassword123!",
  "name": "Juan",
  "lastName": "Pérez",
  "location": "Montevideo",
  "phone": "912345678"
}
```

---

## 📨 Response Ejemplo

```json
{
  "authUserId": "550e8400-e29b-41d4-a716-446655440000",
  "email": "juan@example.com",
  "name": "Juan",
  "lastName": "Pérez",
  "location": "Montevideo",
  "phone": "+598912345678",
  "role": "usuario"
}
```

---

## ⚠️ Errores Principales

| Error | Causa | Solución |
|-------|-------|----------|
| `400 Bad Request` | Validación fallida | Revisa el mensaje específico |
| `409 Conflict` | Email duplicado | Inicia sesión con ese email |
| `500 Internal Error` | Error servidor | Reintentar más tarde |

### Error 400 - Ejemplo

```json
{
  "statusCode": 400,
  "message": [
    "El email debe ser válido (ej: usuario@example.com)",
    "La contraseña debe tener al menos 8 caracteres"
  ]
}
```

### Error 409 - Ejemplo

```json
{
  "statusCode": 409,
  "message": "El email ya está registrado. Intenta iniciar sesión o usa el enlace de recuperación de contraseña."
}
```

---

## 🎬 Flujo de Registro

```
1. Usuario completa formulario
   ↓
2. Frontend valida campos básicos
   ↓
3. Frontend envía POST a /auth/register
   ↓
4. Backend valida TODO (incluyendo teléfono)
   ↓
5. Backend formatea teléfono → +598...
   ↓
6. Backend crea usuario en Supabase Auth
   ↓
7. Backend crea registro en BD
   ↓
8. Devuelve 201 + datos usuario
   ↓
9. Frontend redirige a login
```

---

## 🚀 Implementación Rápida

### Con cURL
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@example.com",
    "password": "Password123!",
    "name": "Juan",
    "lastName": "Pérez",
    "location": "Montevideo",
    "phone": "912345678"
  }'
```

### Con JavaScript Fetch
```javascript
const response = await fetch('http://localhost:3000/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'usuario@example.com',
    password: 'Password123!',
    name: 'Juan',
    lastName: 'Pérez',
    location: 'Montevideo',
    phone: '912345678'
  })
});

const user = await response.json();
console.log(user);
```

---

## 📚 Documentación Completa

- **`AUTH_REGISTRATION_API.md`** - Guía profesional completa
- **`AUTH_REGISTRATION_FRONTEND_EXAMPLES.md`** - Ejemplos de código (React, Vue, Angular, JS)

---

## ❓ Preguntas Rápidas

**¿Qué pasa si el email ya existe?**
→ Error 409, sugerir login

**¿Qué formatos de teléfono acepta?**
→ Cualquiera, siempre y cuando sea válido (2, 4 o 9 + 8 dígitos más)

**¿Se formatea el teléfono automáticamente?**
→ Sí, siempre a `+598...`

**¿Todos los campos son obligatorios?**
→ Sí, los 6 campos indicados

**¿Cuál es la contraseña mínima?**
→ 8 caracteres

---

**Última actualización**: 26 Dic 2025
