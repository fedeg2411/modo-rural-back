# 📝 Guía Completa - Endpoint de Registro de Usuario

## 📋 Contenido

1. [Descripción General](#descripción-general)
2. [Endpoint de Registro](#endpoint-de-registro)
3. [Campos Obligatorios](#campos-obligatorios)
4. [Validación de Número Uruguayo](#validación-de-número-uruguayo)
5. [Formato del Número Telefónico](#formato-del-número-telefónico)
6. [Request Completo](#request-completo)
7. [Response Exitoso](#response-exitoso)
8. [Códigos de Error](#códigos-de-error)
9. [Ejemplos Prácticos](#ejemplos-prácticos)
10. [Casos de Uso](#casos-de-uso)

---

## Descripción General

El endpoint de registro permite que nuevos usuarios se creen en la plataforma ModoRural con validación profesional de datos y formateo automático de números telefónicos uruguayos.

**Características principales:**
- ✅ Todos los campos son obligatorios
- ✅ Validación de email único
- ✅ Validación profesional de números uruguayos
- ✅ Formateo automático de teléfono a formato +598
- ✅ Contraseña con mínimo 8 caracteres
- ✅ Integración con Supabase Authentication
- ✅ Mensajes de error claros y descriptivos para el frontend

**Base URL**: `http://localhost:3000/auth`

---

## Endpoint de Registro

```
POST /auth/register
Content-Type: application/json
```

**Descripción**: Crear una nueva cuenta de usuario en la plataforma.

**Status esperado**: `201 Created`

---

## Campos Obligatorios

| Campo | Tipo | Largo Máx | Descripción | Ejemplo |
|-------|------|-----------|-------------|---------|
| `email` | string | 256 | Email válido único | `usuario@example.com` |
| `password` | string | 128 | Mínimo 8 caracteres | `MiPassword123!` |
| `name` | string | 200 | Nombre de pila | `Juan` |
| `lastName` | string | 200 | Apellido | `Pérez` |
| `location` | string | 200 | Ubicación (ciudad/región) | `Montevideo` |
| `phone` | string | - | Número telefónico uruguayo | `912345678` o `+598912345678` |

**Nota**: Aunque `sendEmail` y `emailRedirectTo` son opcionales, se recomienda incluirlos en producción.

---

## Validación de Número Uruguayo

### Reglas de Validación Aplicadas Automáticamente

El sistema valida que el número sea **un número telefónico uruguayo válido**:

1. **Debe tener exactamente 9 dígitos** (después del código de país)
2. **Debe comenzar con un dígito válido**:
   - `9` → Celular (principal)
   - `2` → Teléfono fijo Montevideo
   - `4` → Teléfono fijo interior del país

3. **Formatos aceptados automáticamente**:
   - `912345678` (formato local simple)
   - `0912345678` (con 0 inicial de larga distancia)
   - `598912345678` (código de país sin +)
   - `+598912345678` (código de país con +)
   - `+598 9 1234 5678` (con espacios y formato legible)
   - `598 912 345 678` (variantes con espacios)
   - `(598) 9-1234-5678` (con paréntesis y guiones)

4. **Formateo automático**:
   - El sistema acepta **cualquier formato válido** arriba mencionado
   - Lo normaliza automáticamente a: **`+598XXXXXXXXX`**
   - Ejemplo: `0912345678` → `+598912345678`

### Ejemplos de Validación

✅ **Válidos (se aceptan)**:
```
912345678
0912345678
598912345678
+598912345678
+598 9 1234 5678
(+598) 9-1234-5678
```

❌ **Inválidos (se rechazan)**:
```
123456789      (No comienza con 2, 4 o 9)
91234567       (Solo 8 dígitos)
9123456789     (10 dígitos, demasiados)
+5989123456    (Faltan dígitos)
+549912345678  (Código de país incorrecto, es Argentina)
555123456789   (Código de país incorrecto)
```

---

## Formato del Número Telefónico

### Antes (Input del Cliente)
El cliente puede enviar el número de **cualquier forma válida**:

```json
{
  "phone": "0912345678"
}
```

O:

```json
{
  "phone": "+598 9 1234 5678"
}
```

O:

```json
{
  "phone": "912345678"
}
```

### Después (En la Base de Datos y Response)
El servidor **SIEMPRE devuelve y almacena el número con este formato**:

```
+598912345678
```

---

## Request Completo

### Formato JSON

```json
{
  "email": "usuario@example.com",
  "password": "MiPassword123!",
  "name": "Juan",
  "lastName": "Pérez García",
  "location": "Montevideo",
  "phone": "912345678",
  "sendEmail": false,
  "emailRedirectTo": "https://www.modorural.com/confirm"
}
```

### Descripción de Cada Campo

#### `email` (Obligatorio)
- **Tipo**: string
- **Validación**: Debe ser un email válido con formato `usuario@dominio.com`
- **Regla**: Debe ser único en el sistema
- **Error si falta**: "El email es obligatorio"
- **Error si no es válido**: "El email debe ser válido (ej: usuario@example.com)"

**Ejemplo correcto**:
```
juan@example.com
maria.garcia@modorural.com
```

**Ejemplo incorrecto**:
```
juanexample.com         (falta @)
juan@                   (falta dominio)
juan@.com               (falta dominio)
```

#### `password` (Obligatorio)
- **Tipo**: string
- **Mínimo**: 8 caracteres
- **Máximo**: 128 caracteres
- **Validación**: Debe contener letras, números y caracteres especiales (recomendado)
- **Error si falta**: "La contraseña es obligatoria"
- **Error si es corta**: "La contraseña debe tener al menos 8 caracteres"
- **Error si es muy larga**: "La contraseña no puede exceder 128 caracteres"

**Ejemplos correctos**:
```
MiPassword123!
Seguridad2025@
AbCd1234!Xyz
```

**Ejemplo incorrecto**:
```
123456         (menos de 8 caracteres)
abcdefgh       (sin números ni caracteres especiales)
```

#### `name` (Obligatorio)
- **Tipo**: string
- **Máximo**: 200 caracteres
- **Validación**: Debe ser texto válido (sin caracteres especiales)
- **Error si falta**: "El nombre es obligatorio"

**Ejemplos correctos**:
```
Juan
María
José Luis
Ana Maria
```

**Ejemplo incorrecto** (solo si excede límite):
```
(nombre muy largo que supera 200 caracteres...)
```

#### `lastName` (Obligatorio)
- **Tipo**: string
- **Máximo**: 200 caracteres
- **Aliases**: `last_name` (también se acepta)
- **Validación**: Debe ser texto válido
- **Error si falta**: "El apellido es obligatorio"

**Ejemplos correctos**:
```
Pérez
García López
Martínez Rodríguez
De la Cruz
```

#### `location` (Obligatorio)
- **Tipo**: string
- **Máximo**: 200 caracteres
- **Validación**: Debe ser una ubicación válida
- **Error si falta**: "La ubicación es obligatoria"

**Ejemplos correctos**:
```
Montevideo
Canelones
Salto
Nueva York
Región de Los Ríos
```

#### `phone` (Obligatorio)
- **Tipo**: string
- **Validación**: Número uruguayo válido
- **Formateo automático**: A `+598XXXXXXXXX`
- **Error si falta**: "El teléfono es obligatorio"
- **Error si no es válido**: "El teléfono debe ser un número uruguayo válido. Formatos aceptados: +598912345678, 912345678, 0912345678, 598 9 1234 5678"

**Vea la sección "Validación de Número Uruguayo" para detalles completos**

#### `sendEmail` (Opcional)
- **Tipo**: boolean
- **Valor por defecto**: `false`
- **Descripción**: Si es `true`, se envía email de invitación y el usuario debe confirmar. Si es `false`, la cuenta se activa inmediatamente.

#### `emailRedirectTo` (Opcional)
- **Tipo**: string
- **Descripción**: URL a la que redirigir después de confirmar el email
- **Ejemplo**: `https://www.modorural.com/confirm`

---

## Response Exitoso

### Status: 201 Created

```json
{
  "authUserId": "123e4567-e89b-12d3-a456-426614174000",
  "email": "usuario@example.com",
  "name": "Juan",
  "lastName": "Pérez García",
  "location": "Montevideo",
  "phone": "+598912345678",
  "role": "usuario"
}
```

### Descripción de la Respuesta

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `authUserId` | UUID | ID único del usuario en el sistema (generado por Supabase) |
| `email` | string | Email del usuario registrado |
| `name` | string | Nombre del usuario |
| `lastName` | string | Apellido del usuario |
| `location` | string | Ubicación registrada |
| `phone` | string | Teléfono formateado como `+598...` |
| `role` | string | Rol asignado (siempre `"usuario"` para nuevos registros) |

**Importante**: La contraseña **NUNCA** se devuelve en la respuesta por razones de seguridad.

---

## Códigos de Error

### 1. Error 400: Bad Request - Validación Fallida

**Descripción**: Uno o más campos no cumplen las validaciones requeridas.

**Status**: `400 Bad Request`

**Response**:
```json
{
  "statusCode": 400,
  "message": [
    "El email debe ser válido (ej: usuario@example.com)",
    "La contraseña debe tener al menos 8 caracteres",
    "El nombre es obligatorio"
  ],
  "error": "Bad Request"
}
```

**Casos comunes**:
- Email no válido
- Contraseña muy corta (< 8 caracteres)
- Campos obligatorios faltantes
- Número telefónico inválido
- Número no es uruguayo

### 2. Error 409: Conflict - Email Duplicado

**Descripción**: El email ya existe en el sistema (otra cuenta registrada con ese email).

**Status**: `409 Conflict`

**Response**:
```json
{
  "statusCode": 409,
  "message": "El email ya está registrado. Intenta iniciar sesión o usa el enlace de recuperación de contraseña.",
  "error": "Conflict"
}
```

**Solución para el usuario**:
1. Usa el mismo email para iniciar sesión
2. Si olvidó la contraseña, usa "Recuperar contraseña"
3. Si es un email incorrecto, usa un email diferente

### 3. Error 500: Internal Server Error

**Descripción**: Error interno del servidor (generalmente temporal).

**Status**: `500 Internal Server Error`

**Response**:
```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "error": "Internal Server Error"
}
```

**Solución para el usuario**:
- Reintentar en unos segundos
- Contactar a soporte si persiste

---

## Ejemplos Prácticos

### Ejemplo 1: Registro Básico Simple

**Request**:
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "juan@example.com",
    "password": "MiPassword123!",
    "name": "Juan",
    "lastName": "Pérez",
    "location": "Montevideo",
    "phone": "912345678"
  }'
```

**Response** (201 Created):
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

### Ejemplo 2: Registro con Diferentes Formatos de Teléfono

Los siguientes requests son **EQUIVALENTES** (todos se formatean a `+598912345678`):

**Opción A - Formato local simple**:
```json
{
  "email": "maria@example.com",
  "password": "Contraseña123!",
  "name": "María",
  "lastName": "García",
  "location": "Canelones",
  "phone": "912345678"
}
```

**Opción B - Con 0 inicial**:
```json
{
  "email": "maria@example.com",
  "password": "Contraseña123!",
  "name": "María",
  "lastName": "García",
  "location": "Canelones",
  "phone": "0912345678"
}
```

**Opción C - Con código de país (sin +)**:
```json
{
  "email": "maria@example.com",
  "password": "Contraseña123!",
  "name": "María",
  "lastName": "García",
  "location": "Canelones",
  "phone": "598912345678"
}
```

**Opción D - Con código de país y + (formato internacional)**:
```json
{
  "email": "maria@example.com",
  "password": "Contraseña123!",
  "name": "María",
  "lastName": "García",
  "location": "Canelones",
  "phone": "+598912345678"
}
```

**Opción E - Con espacios legibles**:
```json
{
  "email": "maria@example.com",
  "password": "Contraseña123!",
  "name": "María",
  "lastName": "García",
  "location": "Canelones",
  "phone": "+598 9 1234 5678"
}
```

**Todas las opciones producen la misma respuesta**:
```json
{
  "authUserId": "550e8400-e29b-41d4-a716-446655440001",
  "email": "maria@example.com",
  "name": "María",
  "lastName": "García",
  "location": "Canelones",
  "phone": "+598912345678",
  "role": "usuario"
}
```

---

### Ejemplo 3: Error - Email Inválido

**Request**:
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "emailsinvalidoexample.com",
    "password": "MiPassword123!",
    "name": "Juan",
    "lastName": "Pérez",
    "location": "Montevideo",
    "phone": "912345678"
  }'
```

**Response** (400 Bad Request):
```json
{
  "statusCode": 400,
  "message": [
    "El email debe ser válido (ej: usuario@example.com)"
  ],
  "error": "Bad Request"
}
```

---

### Ejemplo 4: Error - Contraseña Corta

**Request**:
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "juan@example.com",
    "password": "123456",
    "name": "Juan",
    "lastName": "Pérez",
    "location": "Montevideo",
    "phone": "912345678"
  }'
```

**Response** (400 Bad Request):
```json
{
  "statusCode": 400,
  "message": [
    "La contraseña debe tener al menos 8 caracteres"
  ],
  "error": "Bad Request"
}
```

---

### Ejemplo 5: Error - Número Telefónico Inválido

**Request**:
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "juan@example.com",
    "password": "MiPassword123!",
    "name": "Juan",
    "lastName": "Pérez",
    "location": "Montevideo",
    "phone": "1234567890"
  }'
```

**Response** (400 Bad Request):
```json
{
  "statusCode": 400,
  "message": [
    "El teléfono debe ser un número uruguayo válido. Formatos aceptados: +598912345678, 912345678, 0912345678, 598 9 1234 5678"
  ],
  "error": "Bad Request"
}
```

**Razón**: El número debe comenzar con 2, 4 o 9.

---

### Ejemplo 6: Error - Email Duplicado

**Request** (intentando registrar un email que ya existe):
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario.existente@example.com",
    "password": "MiPassword123!",
    "name": "Otro",
    "lastName": "Usuario",
    "location": "Salto",
    "phone": "912345678"
  }'
```

**Response** (409 Conflict):
```json
{
  "statusCode": 409,
  "message": "El email ya está registrado. Intenta iniciar sesión o usa el enlace de recuperación de contraseña.",
  "error": "Conflict"
}
```

---

### Ejemplo 7: Error - Múltiples Validaciones Fallidas

**Request**:
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "invalidoemail",
    "password": "12345",
    "name": "",
    "lastName": "Pérez",
    "location": "Montevideo",
    "phone": "123456789"
  }'
```

**Response** (400 Bad Request):
```json
{
  "statusCode": 400,
  "message": [
    "El email debe ser válido (ej: usuario@example.com)",
    "La contraseña debe tener al menos 8 caracteres",
    "El nombre es obligatorio",
    "El teléfono debe ser un número uruguayo válido. Formatos aceptados: +598912345678, 912345678, 0912345678, 598 9 1234 5678"
  ],
  "error": "Bad Request"
}
```

---

## Casos de Uso

### Caso 1: Usuario Nuevo Registrándose

1. **Usuario ingresa datos en formulario**:
   - Email: `maria@example.com`
   - Contraseña: `MiContraseña2025!`
   - Nombre: `María`
   - Apellido: `García López`
   - Ubicación: `Montevideo`
   - Teléfono: `+598 9 1234 5678` (el usuario lo escribió con espacios)

2. **Frontend envía POST request**

3. **Backend procesa**:
   - Valida todos los campos ✓
   - Formatea el teléfono a `+598912345678` ✓
   - Crea usuario en Supabase Auth ✓
   - Crea registro en base de datos ✓

4. **Frontend recibe respuesta 201**:
```json
{
  "authUserId": "unique-id-here",
  "email": "maria@example.com",
  "name": "María",
  "lastName": "García López",
  "location": "Montevideo",
  "phone": "+598912345678",
  "role": "usuario"
}
```

5. **Frontend redirige al usuario a login o dashboard**

---

### Caso 2: Validación de Teléfono Fijo (No Celular)

El usuario puede registrarse con un **teléfono fijo** (comienza con 2 o 4):

**Request con teléfono fijo Montevideo**:
```json
{
  "email": "empresa@example.com",
  "password": "EmpresaPassword123!",
  "name": "Empresa",
  "lastName": "SA",
  "location": "Montevideo",
  "phone": "2600000"  // Teléfono fijo (primeros dígitos: 2)
}
```

**Response**:
```json
{
  "authUserId": "unique-id-here",
  "email": "empresa@example.com",
  "name": "Empresa",
  "lastName": "SA",
  "location": "Montevideo",
  "phone": "+598260000",
  "role": "usuario"
}
```

---

### Caso 3: Frontend Maneja Error de Email Duplicado

**Flujo**:
1. Usuario intenta registrarse con email ya existente
2. Backend responde con 409 Conflict
3. Frontend detecta error 409
4. Frontend muestra mensaje: "Este email ya está registrado"
5. Frontend ofrece opciones:
   - "Ir a Iniciar Sesión"
   - "¿Olvidaste tu contraseña?"

---

### Caso 4: Diferentes Idiomas/Locales

El endpoint funciona con cualquier idioma en los campos de texto:

**Request en inglés**:
```json
{
  "email": "user@example.com",
  "password": "Password123!",
  "name": "John",
  "lastName": "Smith",
  "location": "Salto",
  "phone": "912345678"
}
```

**Request en portugués**:
```json
{
  "email": "usuario@example.com",
  "password": "Senha123!",
  "name": "João",
  "lastName": "Silva",
  "location": "Canelones",
  "phone": "912345678"
}
```

Ambos funcionan sin problemas.

---

## Guía para Frontend

### Pasos Recomendados para la Implementación

#### 1. **Crear formulario con validación de lado del cliente**

```javascript
// Validar email
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// Validar contraseña (mínimo 8 caracteres)
const isValidPassword = (password) => password.length >= 8;

// Validar teléfono uruguayo (básico, el servidor hace validación completa)
const isValidPhone = (phone) => {
  const cleaned = phone.replace(/[\s\-()\.+]/g, '');
  return cleaned.length >= 9 && cleaned.length <= 15;
};
```

#### 2. **Mostrar instrucciones de formato de teléfono**

```html
<input 
  type="text" 
  placeholder="912345678 o +598912345678" 
  help-text="Ingresa un número de celular (9) o fijo (2 o 4). Ej: 912345678 o +598 9 1234 5678"
/>
```

#### 3. **Manejo de respuestas**

```javascript
async function registerUser(userData) {
  try {
    const response = await fetch('http://localhost:3000/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });

    if (response.status === 201) {
      const user = await response.json();
      console.log('Usuario registrado:', user);
      redirectToLogin();
    } else if (response.status === 409) {
      const error = await response.json();
      showError('Email ya registrado. Intenta iniciar sesión.');
    } else if (response.status === 400) {
      const error = await response.json();
      error.message.forEach(msg => showValidationError(msg));
    }
  } catch (error) {
    showError('Error de conexión. Intenta más tarde.');
  }
}
```

#### 4. **Mostrar errores específicos del teléfono**

```javascript
// Mostrar tooltip con instrucciones si el teléfono falla
if (errorMessage.includes('teléfono')) {
  showTooltip(`
    Formato teléfono uruguayo:
    ✓ 912345678 (celular)
    ✓ 0912345678 (con 0)
    ✓ +598912345678 (internacional)
    ✓ +598 9 1234 5678 (con espacios)
  `);
}
```

---

## Mejores Prácticas

### ✅ Recomendaciones

1. **Validación cliente + servidor**
   - Frontend valida para UX rápida
   - Backend valida para seguridad

2. **Teléfono**: Acepta muchos formatos, el servidor normaliza
   - No rechaces al cliente por espacios o guiones
   - Deja que el servidor formatea

3. **Contraseña**: Sé estricto
   - Mínimo 8 caracteres (obligatorio)
   - Recomienda mayúsculas + números + caracteres especiales
   - Muestra indicador de fuerza

4. **Email**: Verifica unicidad
   - El servidor rechaza duplicados
   - Muestra mensaje claro: "Email ya registrado"

5. **UX para teléfono**:
   - Muestra un ejemplo: `912345678` o `+598 9 1234 5678`
   - Acepta formatos variados
   - Valida que sea uruguayo (comience con 2, 4 o 9)

### ❌ Evitar

1. ❌ No rechaces teléfonos por espacios/guiones
2. ❌ No almacenes el teléfono sin normalizar
3. ❌ No hagas validación de teléfono solo en cliente
4. ❌ No reveles si un email existe (por seguridad)
5. ❌ No almacenes contraseñas en texto plano

---

## Referencia Rápida: Tabla de Validaciones

| Campo | Requerido | Validación | Error |
|-------|-----------|-----------|-------|
| `email` | **SÍ** | Formato válido + Único | "El email es obligatorio" / "El email debe ser válido" / "Email ya registrado" |
| `password` | **SÍ** | Min 8, Max 128 caracteres | "La contraseña es obligatoria" / "Mínimo 8 caracteres" |
| `name` | **SÍ** | Max 200 caracteres | "El nombre es obligatorio" |
| `lastName` | **SÍ** | Max 200 caracteres | "El apellido es obligatorio" |
| `location` | **SÍ** | Max 200 caracteres | "La ubicación es obligatoria" |
| `phone` | **SÍ** | Uruguayo válido (2,4,9) | "El teléfono es obligatorio" / "Número uruguayo inválido" |
| `sendEmail` | NO | Boolean | - |
| `emailRedirectTo` | NO | URL string | - |

---

## Códigos de Error - Referencia Rápida

| Code | Nombre | Causa | Solución |
|------|--------|-------|----------|
| `201` | Created | Registro exitoso | ✓ Redirect a login |
| `400` | Bad Request | Validación fallida | Mostrar errores específicos |
| `409` | Conflict | Email duplicado | Sugerir login o recuperación |
| `500` | Internal Error | Error servidor | Reintentar más tarde |

---

## FAQ

**¿Puedo registrar un teléfono fijo?**
Sí, comenzando con 2 (Montevideo) o 4 (interior). Ej: `227776655`

**¿Qué formato debería usar para el teléfono?**
Cualquiera que sea válido: `912345678`, `+598912345678`, `+598 9 1234 5678`, etc.

**¿Se valida el email?**
Sí, debe ser un email con formato válido y único en el sistema.

**¿Cuánto tiempo dura la contraseña?**
No hay expiración automática, pero es recomendable cambiarla cada 6 meses.

**¿Puedo cambiar los datos después del registro?**
Sí, existe un endpoint de actualización de perfil.

**¿Qué roles pueden tener los usuarios?**
Los nuevos registros siempre comienzan como `"usuario"`. El rol se puede cambiar desde administración.

---

## Soporte Técnico

📧 **Email**: api-support@modorural.com
📱 **WhatsApp**: +598 912 345 678
🐛 **Issues**: https://github.com/kubera-labs/modorural-backend/issues
📚 **Documentación**: https://api.modorural.com/docs

---

**Versión**: 2.0.0 | **Última Actualización**: 26 Dic 2025 | **Estado**: ✅ Producción Listo
