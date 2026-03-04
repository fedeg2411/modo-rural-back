# 📱 Guía del Endpoint de Registro - Para Frontend

## 🎯 Lo que Necesitas Saber

Este archivo tiene toda la info que necesita el frontend para implementar el registro de usuarios. Nada más, nada menos.

---

## 🔌 Cómo Llamarlo

### URL
```
POST http://localhost:3000/auth/register
```

### Headers
```
Content-Type: application/json
```

### Body (JSON)
```json
{
  "email": "usuario@example.com",
  "password": "MiPassword123!",
  "name": "Juan",
  "lastName": "Pérez",
  "location": "Montevideo",
  "phone": "912345678"
}
```

---

## 📋 Campos Obligatorios

**TODOS los campos son obligatorios. Si falta uno, error 400.**

| Campo | Tipo | Ejemplo | Validación |
|-------|------|---------|-----------|
| `email` | string | `juan@example.com` | Formato válido, único en la BD |
| `password` | string | `MiPassword123!` | Mínimo 8 caracteres |
| `name` | string | `Juan` | Máx 200 caracteres |
| `lastName` | string | `Pérez García` | Máx 200 caracteres |
| `location` | string | `Montevideo` | Máx 200 caracteres |
| `phone` | string | `912345678` | Número uruguayo válido |

---

## 📱 Teléfono - Muy Importante

### El servidor ACEPTA cualquiera de estos formatos:

```
912345678              ✅
0912345678             ✅
598912345678           ✅
+598912345678          ✅
+598 9 1234 5678       ✅
598-912-345-678        ✅
```

### El servidor DEVUELVE:
```
+598912345678
```

### Números VÁLIDOS:
- Celular: comienzan con **9** (ej: 912345678)
- Fijo Montevideo: comienzan con **2** (ej: 227776655)
- Fijo interior: comienzan con **4** (ej: 474123456)
- Todos: **exactamente 9 dígitos**

### Números INVÁLIDOS:
```
123456789              ❌ (no comienza con 2, 4 o 9)
912345                 ❌ (solo 8 dígitos)
91234567890            ❌ (10 dígitos)
+5489123456            ❌ (faltan dígitos)
+549912345678          ❌ (Argentina, no Uruguay)
```

---

## ✅ Respuesta Exitosa

### Status: `201 Created`

```json
{
  "authUserId": "550e8400-e29b-41d4-a716-446655440000",
  "email": "usuario@example.com",
  "name": "Juan",
  "lastName": "Pérez",
  "location": "Montevideo",
  "phone": "+598912345678",
  "role": "usuario"
}
```

---

## ❌ Errores Posibles

### 400 Bad Request
**El cliente envió datos inválidos**

**Posibles causas:**
- Email falta o formato inválido → `"El email debe ser válido (ej: usuario@example.com)"`
- Contraseña falta → `"La contraseña es obligatoria"`
- Contraseña menos de 8 caracteres → `"La contraseña debe tener al menos 8 caracteres"`
- Nombre falta → `"El nombre es obligatorio"`
- Apellido falta → `"El apellido es obligatorio"`
- Ubicación falta → `"La ubicación es obligatoria"`
- Teléfono falta → `"El teléfono es obligatorio"`
- Teléfono inválido → `"El teléfono debe ser un número uruguayo válido. Formatos aceptados: +598912345678, 912345678, 0912345678, 598 9 1234 5678"`

**Qué hacer en frontend:**
- Mostrar el mensaje de error al usuario
- Dejar que reintente
- Validar en cliente también para feedback rápido

### 409 Conflict
**El email ya existe en la BD**

```json
{
  "statusCode": 409,
  "message": "El email ya está registrado"
}
```

**Qué hacer en frontend:**
- Mostrar: "Este email ya existe. ¿Quieres iniciar sesión o recuperar contraseña?"
- Ofrecer enlaces a login o password recovery

### 500 Internal Server Error
**Error temporal del servidor**

**Qué hacer en frontend:**
- Mostrar: "Algo salió mal. Intenta más tarde."
- Permitir reintentar

---

## 💻 Ejemplo de Implementación Rápida

### JavaScript / Fetch
```javascript
async function registrar(datos) {
  try {
    const response = await fetch('http://localhost:3000/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(datos)
    });

    if (response.status === 201) {
      const usuario = await response.json();
      console.log('¡Registro exitoso!', usuario);
      // Redirigir a login
      return { success: true, usuario };
    } else if (response.status === 409) {
      return { success: false, error: 'Email ya existe' };
    } else if (response.status === 400) {
      const error = await response.json();
      return { success: false, error: error.message };
    }
  } catch (err) {
    return { success: false, error: 'Error de conexión' };
  }
}

// Uso:
const resultado = await registrar({
  email: 'juan@example.com',
  password: 'MiPassword123!',
  name: 'Juan',
  lastName: 'Pérez',
  location: 'Montevideo',
  phone: '912345678'
});
```

### React Hook
```javascript
function useRegistro() {
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  const registrar = async (datos) => {
    setCargando(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:3000/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos)
      });

      if (response.ok) {
        const usuario = await response.json();
        return { success: true, usuario };
      }

      if (response.status === 409) {
        setError('Email ya registrado');
        return { success: false };
      }

      const errorData = await response.json();
      setError(errorData.message);
      return { success: false };
    } catch (err) {
      setError('Error de conexión');
      return { success: false };
    } finally {
      setCargando(false);
    }
  };

  return { registrar, cargando, error };
}
```

---

## 🎬 Flujo del Frontend

```
1. Usuario rellena formulario
   ├─ email
   ├─ password
   ├─ name
   ├─ lastName
   ├─ location
   └─ phone

2. Usuario hace clic en "Registrar"

3. Frontend valida (opcional pero recomendado)
   ├─ email válido?
   ├─ password >= 8 caracteres?
   ├─ todos los campos rellenos?
   └─ teléfono uruguayo válido?

4. Si validación pasa, envía POST /auth/register

5. Backend responde con 201, 400, 409 o 500

6. Frontend maneja respuesta:
   ├─ 201 → redirigir a login
   ├─ 409 → mostrar error de email duplicado
   ├─ 400 → mostrar error específico del campo
   └─ 500 → mostrar error temporal
```

---

## ⚡ Checklist Rápido

- [ ] Tengo 6 campos en el formulario
- [ ] Todos son obligatorios
- [ ] Email: validar formato
- [ ] Password: mínimo 8 caracteres
- [ ] Phone: acepto múltiples formatos de entrada
- [ ] Envío POST a `/auth/register`
- [ ] Manejo error 409 (email duplicado)
- [ ] Manejo error 400 (datos inválidos)
- [ ] Redirigir a login al éxito
- [ ] Muestro mensajes de error al usuario

---

**Listo para implementar. Cualquier duda, revisa el código del backend en `/src/auth/`**
