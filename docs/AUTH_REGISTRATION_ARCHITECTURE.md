# 🏗️ Arquitectura de Validación - Endpoint de Registro

## Diagrama de Flujo de Validación

```
┌──────────────────────────────────────────────────────────────────────────┐
│                    CLIENTE (NAVEGADOR)                                   │
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    FORMULARIO HTML                              │   │
│  │                                                                 │   │
│  │  Email: [____________@____________]                            │   │
│  │  Pass:  [*******************]                                  │   │
│  │  Name:  [___________________]                                  │   │
│  │  LName: [___________________]                                  │   │
│  │  Loc:   [___________________]                                  │   │
│  │  Phone: [___________________]                                  │   │
│  │                                                                 │   │
│  │  [  CREAR CUENTA  ]                                            │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│           ↓                                                             │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │     VALIDACIÓN DE CLIENTE (UX - FEEDBACK RÁPIDO)                │   │
│  │                                                                 │   │
│  │  ✓ Email no vacío                                              │   │
│  │  ✓ Email formato válido (@)                                    │   │
│  │  ✓ Contraseña >= 8 caracteres                                  │   │
│  │  ✓ Campos no vacíos                                            │   │
│  │  ✓ Teléfono: básicamente válido                                │   │
│  │                                                                 │   │
│  │  Si pasa → Mostrar ✓ verde                                     │   │
│  │  Si falla → Mostrar ❌ rojo + mensaje                           │   │
│  │  Botón: Habilitado solo si todo está bien                      │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│           ↓ (Si pasa cliente)                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  POST /auth/register                                             │   │
│  │  Content-Type: application/json                                 │   │
│  │                                                                 │   │
│  │  {                                                              │   │
│  │    "email": "juan@example.com",                                 │   │
│  │    "password": "MyPass123!",                                    │   │
│  │    "name": "Juan",                                              │   │
│  │    "lastName": "Pérez",                                         │   │
│  │    "location": "Montevideo",                                    │   │
│  │    "phone": "912345678"                                         │   │
│  │  }                                                              │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────────────┘
             ↓
             │ (Request HTTP)
             │
             ↓
┌──────────────────────────────────────────────────────────────────────────┐
│                    SERVIDOR (NESTJS)                                     │
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  AuthController @Post('register')                              │   │
│  │                                                                 │   │
│  │  Recibe: RegisterDto                                           │   │
│  │  Ejecuta: ValidationPipe                                       │   │
│  └──────────────────────────┬──────────────────────────────────────┘   │
│                             ↓                                           │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  VALIDACIÓN #1 - CLASS VALIDATOR (register.dto.ts)             │   │
│  │                                                                 │   │
│  │  @IsEmail()  → Valida formato email                            │   │
│  │  @IsNotEmpty() → Email no vacío                                │   │
│  │  ❌ Si falla → Error 400                                        │   │
│  │                                                                 │   │
│  │  @IsString(), @MinLength(8), @MaxLength(128) → Password        │   │
│  │  @IsNotEmpty() → Contraseña no vacía                           │   │
│  │  ❌ Si falla → Error 400                                        │   │
│  │                                                                 │   │
│  │  @IsString(), @MaxLength(200) → Name                           │   │
│  │  @IsNotEmpty() → Nombre no vacío                               │   │
│  │  ❌ Si falla → Error 400                                        │   │
│  │                                                                 │   │
│  │  @IsString(), @MaxLength(200) → LastName                       │   │
│  │  @IsNotEmpty() → Apellido no vacío                             │   │
│  │  ❌ Si falla → Error 400                                        │   │
│  │                                                                 │   │
│  │  @IsString(), @MaxLength(200) → Location                       │   │
│  │  @IsNotEmpty() → Ubicación no vacía                            │   │
│  │  ❌ Si falla → Error 400                                        │   │
│  └──────────────────────────┬──────────────────────────────────────┘   │
│                             ↓                                           │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  VALIDACIÓN #2 - TELÉFONO URUGUAYO                             │   │
│  │  (register.dto.ts - ValidateIf + Custom Decorator)             │   │
│  │                                                                 │   │
│  │  Función: validateUruguayPhone()                               │   │
│  │    1. Limpia espacios, guiones, paréntesis                     │   │
│  │       "0912345678" → "912345678"                               │   │
│  │                                                                 │   │
│  │    2. Elimina código país si está                              │   │
│  │       "598912345678" → "912345678"                             │   │
│  │       "+598912345678" → "912345678"                            │   │
│  │                                                                 │   │
│  │    3. Elimina 0 de larga distancia                             │   │
│  │       "0912345678" → "912345678"                               │   │
│  │                                                                 │   │
│  │    4. Valida exactamente 9 dígitos                             │   │
│  │       Regex: /^\d{9}$/                                         │   │
│  │       ✓ "912345678" (9 dígitos)                                │   │
│  │       ❌ "91234567" (8 dígitos)                                │   │
│  │       ❌ "9123456789" (10 dígitos)                             │   │
│  │                                                                 │   │
│  │    5. Valida primer dígito válido                              │   │
│  │       ✓ 2 (fijo Montevideo)                                    │   │
│  │       ✓ 4 (fijo interior)                                      │   │
│  │       ✓ 9 (celular)                                            │   │
│  │       ❌ 0,1,3,5,6,7,8 (inválido)                              │   │
│  │                                                                 │   │
│  │  ❌ Si falla → Error 400 con mensaje específico                │   │
│  │  ✅ Si pasa → Sigue a Transform                                │   │
│  └──────────────────────────┬──────────────────────────────────────┘   │
│                             ↓                                           │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  TRANSFORMACIÓN - FORMATEO AUTOMÁTICO                           │   │
│  │  (register.dto.ts - @Transform())                              │   │
│  │                                                                 │   │
│  │  Función: formatUruguayPhoneNumber()                           │   │
│  │                                                                 │   │
│  │  Entrada: "912345678"                                          │   │
│  │           "0912345678"                                         │   │
│  │           "598912345678"                                       │   │
│  │           "+598912345678"                                      │   │
│  │           "+598 9 1234 5678"                                   │   │
│  │                                                                 │   │
│  │           → TODAS RESULTAN EN → "+598912345678"                │   │
│  │                                                                 │   │
│  │  El TransformPipe lo aplica automáticamente                    │   │
│  └──────────────────────────┬──────────────────────────────────────┘   │
│                             ↓                                           │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  VALIDACIÓN #3 - SUPABASE AUTH                                 │   │
│  │                                                                 │   │
│  │  1. Verificar email único en Supabase Auth                     │   │
│  │     SELECT * FROM auth.users WHERE email = ...                │   │
│  │                                                                 │   │
│  │     ✅ No existe → Continuar                                   │   │
│  │     ❌ Existe → Error 409 Conflict                             │   │
│  │        Mensaje: "El email ya está registrado..."               │   │
│  │                                                                 │   │
│  │  2. Crear usuario en Supabase Auth                             │   │
│  │     auth.admin.createUser({                                   │   │
│  │       email: dto.email,                                        │   │
│  │       password: dto.password,                                  │   │
│  │       user_metadata: {                                         │   │
│  │         name: dto.name,                                        │   │
│  │         last_name: dto.lastName,                               │   │
│  │         location: dto.location,                                │   │
│  │         phone: dto.phone,  // FORMATO: +598912345678           │   │
│  │       }                                                        │   │
│  │     })                                                         │   │
│  │                                                                 │   │
│  │     ✅ Éxito → Obtener authUserId                              │   │
│  │     ❌ Error → Throw BadRequestException                       │   │
│  └──────────────────────────┬──────────────────────────────────────┘   │
│                             ↓                                           │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  VALIDACIÓN #4 - BASE DE DATOS                                 │   │
│  │                                                                 │   │
│  │  1. Verificar email único en tabla users                       │   │
│  │     SELECT * FROM users WHERE email = ...                      │   │
│  │                                                                 │   │
│  │  2. Crear/Actualizar usuario en BD                             │   │
│  │     INSERT INTO users (                                        │   │
│  │       auth_user_id: authUserId,                                │   │
│  │       email: dto.email,                                        │   │
│  │       name: dto.name,                                          │   │
│  │       last_name: dto.lastName,                                 │   │
│  │       location: dto.location,                                  │   │
│  │       phone: "+598912345678",  // FORMATEADO                   │   │
│  │       role: "usuario",                                         │   │
│  │       created_at: NOW()                                        │   │
│  │     )                                                          │   │
│  │                                                                 │   │
│  │     ✅ Éxito → Retornar datos usuario                          │   │
│  │     ❌ Error → Throw InternalServerErrorException              │   │
│  └──────────────────────────┬──────────────────────────────────────┘   │
│                             ↓                                           │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  RESPUESTA EXITOSA (201 Created)                               │   │
│  │                                                                 │   │
│  │  {                                                              │   │
│  │    "authUserId": "550e8400-...",                               │   │
│  │    "email": "juan@example.com",                                │   │
│  │    "name": "Juan",                                             │   │
│  │    "lastName": "Pérez",                                        │   │
│  │    "location": "Montevideo",                                   │   │
│  │    "phone": "+598912345678",    <-- SIEMPRE FORMATEADO        │   │
│  │    "role": "usuario"                                           │   │
│  │  }                                                              │   │
│  └──────────────────────────┬──────────────────────────────────────┘   │
└──────────────────────────────┼──────────────────────────────────────────┘
                               ↓ (Response HTTP 201)
                               │
                               ↓
┌──────────────────────────────────────────────────────────────────────────┐
│                    CLIENTE (NAVEGADOR)                                   │
│                                                                          │
│  ✅ Registro exitoso                                                     │
│  Usuario: juan@example.com                                              │
│  Teléfono: +598912345678 (formateado automáticamente)                   │
│                                                                          │
│  → Redirigir a /login                                                   │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## Capas de Validación

### 1️⃣ Cliente (JavaScript/Framework)
```
Validación ligera para UX
- No vacío
- Formato básico
- Feedback visual inmediato
- NO es validación de seguridad
```

### 2️⃣ NestJS Pipes + Class-Validator
```
Validación de tipo y formato
- Email: @IsEmail()
- Contraseña: @MinLength(8)
- Campos obligatorios: @IsNotEmpty()
- Phone: @ValidateIf() + custom
```

### 3️⃣ Transformación de Datos
```
Normalización automática
- Limpia espacios/caracteres especiales
- Convierte formatos
- Aplica reglas de negocio
- Transform() de class-transformer
```

### 4️⃣ Lógica de Negocio
```
Validación Uruguaya específica
- formatUruguayPhoneNumber()
- validateUruguayPhone()
- Verifica código país correcto
- Verifica dígitos válidos
```

### 5️⃣ Supabase Auth
```
Validación externa
- Email único en Auth
- Creación de usuario
- Generación de token
- Metadata de usuario
```

### 6️⃣ Base de Datos
```
Validación persistencia
- Unicidad de email
- Integridad referencial
- Constraints
- Auditoría (created_at)
```

---

## Ejemplo: Flujo de un Teléfono

```
Input: "+598 9 1234 5678"
│
├─ Cliente: Muestra preview "+598912345678" (sin validar completamente)
│
├─ Server: ValidationPipe
│
├─ validateUruguayPhone()
│  ├─ Limpia: "+598 9 1234 5678" → "5989123456​78"
│  ├─ Elimina +: "5989123456​78" → "5989123456​78"
│  ├─ Elimina 598: "5989123456​78" → "912345678"
│  ├─ Verifica 9 dígitos: ✅ "912345678" (9 dígitos)
│  ├─ Verifica primer dígito: ✅ "9" es válido
│  └─ Resultado: VÁLIDO ✅
│
├─ formatUruguayPhoneNumber()
│  ├─ Limpia: "+598 9 1234 5678" → "598912345678"
│  ├─ Elimina 598: "912345678"
│  └─ Resultado: "912345678"
│
├─ Transform applica
│  └─ Retorna: "+598912345678"
│
├─ DTO registro.dto.phone = "+598912345678"
│
├─ Controller recibe DTO
│  └─ dto.phone = "+598912345678"
│
├─ Supabase Auth
│  └─ Guarda en user_metadata.phone = "+598912345678"
│
└─ Base de Datos
   └─ users.phone = "+598912345678"
```

---

## Códigos de Error en Validación

```
Punto de Validación      Error Code    HTTP Status    Causa
─────────────────────────────────────────────────────────────
Cliente                  N/A           (local)        UX
Server ValidationPipe    400           400            Tipo/Formato
Custom Validator         400           400            Teléfono inválido
Supabase Auth            409           409            Email duplicado
Supabase Auth            400           400            Error creation
BD Insert                500           500            Constraints
```

---

## Flujo de Decisión

```
┌─ ¿Email vacío?
│  YES → 400 "El email es obligatorio"
│  NO ↓
│
├─ ¿Email válido?
│  NO → 400 "El email debe ser válido"
│  YES ↓
│
├─ ¿Contraseña vacía?
│  YES → 400 "La contraseña es obligatoria"
│  NO ↓
│
├─ ¿Contraseña >= 8?
│  NO → 400 "Mínimo 8 caracteres"
│  YES ↓
│
├─ ¿Nombre vacío?
│  YES → 400 "El nombre es obligatorio"
│  NO ↓
│
├─ ¿Apellido vacío?
│  YES → 400 "El apellido es obligatorio"
│  NO ↓
│
├─ ¿Ubicación vacía?
│  YES → 400 "La ubicación es obligatoria"
│  NO ↓
│
├─ ¿Teléfono vacío?
│  YES → 400 "El teléfono es obligatorio"
│  NO ↓
│
├─ ¿Teléfono uruguayo válido?
│  NO → 400 "El teléfono debe ser un número uruguayo válido..."
│  YES ↓
│
├─ ¿Email existe en Supabase?
│  YES → 409 "El email ya está registrado"
│  NO ↓
│
└─ ✅ 201 CREATED
   Usuario registrado exitosamente
   phone: "+598912345678" (formateado)
```

---

## Performance de Validación

```
Operación                    Tiempo Aprox    Donde
─────────────────────────────────────────────────────
Email @IsEmail()             < 1ms          Pipe
Password @MinLength()        < 1ms          Pipe
validateUruguayPhone()       < 1ms          Decorator
formatUruguayPhoneNumber()   < 1ms          Transform
Supabase Auth lookup         50-200ms       Red
BD Insert                    10-50ms        BD

Total estimado: 60-250ms
```

---

## Seguridad en Validación

```
Layer                        Security Aspect
─────────────────────────────────────────────────
Cliente (JS)                 UX (no es seguridad)
NestJS Pipes                 Inyección, tipo
Custom Validators            Lógica negocio
Supabase Auth                Autenticación
BD Constraints               Integridad datos
```

### Importante
**La validación de cliente NO es seguridad. El servidor SIEMPRE valida todo.**

---

**Versión**: 1.0.0 | **Última Actualización**: 26 Dic 2025
