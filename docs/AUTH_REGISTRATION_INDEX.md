# 📖 Índice Completo - Endpoint de Registro de Usuario

## 📋 Documentación del Sistema de Registro Profesional

Este índice contiene toda la información necesaria para entender e implementar el endpoint de registro de usuario en ModoRural.

---

## 🎯 Comienza Aquí

### Para Entender Rápidamente
👉 **[AUTH_REGISTRATION_QUICK_START.md](AUTH_REGISTRATION_QUICK_START.md)** ⚡
- Resumen de 5 minutos
- Campos obligatorios
- Ejemplos básicos
- Errores principales

### Para Implementación en Frontend
👉 **[AUTH_REGISTRATION_FRONTEND_EXAMPLES.md](AUTH_REGISTRATION_FRONTEND_EXAMPLES.md)** 💻
- Ejemplos en React, Vue, Angular, JavaScript
- Hooks personalizados
- Componentes completos
- Manejo de errores

### Para Referencia Completa
👉 **[AUTH_REGISTRATION_API.md](AUTH_REGISTRATION_API.md)** 📚
- Documentación profesional exhaustiva
- Todas las validaciones
- Casos de uso
- FAQ

---

## 📁 Estructura de Documentos

```
docs/
├── AUTH_REGISTRATION_QUICK_START.md          ← EMPIEZA AQUÍ
├── AUTH_REGISTRATION_API.md                  ← Referencia completa
├── AUTH_REGISTRATION_FRONTEND_EXAMPLES.md    ← Código de ejemplo
└── AUTH_REGISTRATION_INDEX.md                ← Este archivo
```

---

## 🔑 Características Principales

### ✅ Validación Profesional
- Todos los campos son **obligatorios**
- Validación de email único
- Contraseña mínimo 8 caracteres
- **Validación de número uruguayo** con múltiples formatos

### ✅ Formateo Automático de Teléfono
El sistema acepta cualquier formato válido y lo normaliza automáticamente:

| Input | Output |
|-------|--------|
| `912345678` | `+598912345678` |
| `0912345678` | `+598912345678` |
| `598912345678` | `+598912345678` |
| `+598912345678` | `+598912345678` |
| `+598 9 1234 5678` | `+598912345678` |

### ✅ Números Válidos
- Comienzan con `9` (celular) ✓
- Comienzan con `2` (fijo Montevideo) ✓
- Comienzan con `4` (fijo interior) ✓
- Tienen exactamente 9 dígitos ✓

---

## 🚀 Endpoints

### POST /auth/register
**Crear nueva cuenta de usuario**

```
POST http://localhost:3000/auth/register
Content-Type: application/json
```

**Respuesta exitosa**: `201 Created`

**Request mínimo**:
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

**Response**:
```json
{
  "authUserId": "uuid-aquí",
  "email": "usuario@example.com",
  "name": "Juan",
  "lastName": "Pérez",
  "location": "Montevideo",
  "phone": "+598912345678",
  "role": "usuario"
}
```

---

## 📊 Campos del Formulario

### 1. Email ✉️
- **Tipo**: string
- **Obligatorio**: SÍ
- **Validación**: Formato válido + Único en sistema
- **Ejemplo**: `juan@example.com`
- **Error si falta**: "El email es obligatorio"
- **Error si es inválido**: "El email debe ser válido (ej: usuario@example.com)"

### 2. Contraseña 🔐
- **Tipo**: string
- **Obligatorio**: SÍ
- **Mínimo**: 8 caracteres
- **Máximo**: 128 caracteres
- **Ejemplo**: `MiPassword123!`
- **Error si falta**: "La contraseña es obligatoria"
- **Error si es corta**: "La contraseña debe tener al menos 8 caracteres"

### 3. Nombre 👤
- **Tipo**: string
- **Obligatorio**: SÍ
- **Máximo**: 200 caracteres
- **Ejemplo**: `Juan`
- **Error si falta**: "El nombre es obligatorio"

### 4. Apellido 👥
- **Tipo**: string
- **Obligatorio**: SÍ
- **Máximo**: 200 caracteres
- **Alias**: `last_name` (también se acepta en camelCase)
- **Ejemplo**: `Pérez García`
- **Error si falta**: "El apellido es obligatorio"

### 5. Ubicación 📍
- **Tipo**: string
- **Obligatorio**: SÍ
- **Máximo**: 200 caracteres
- **Ejemplo**: `Montevideo`, `Salto`, `Canelones`
- **Error si falta**: "La ubicación es obligatoria"

### 6. Teléfono 📱
- **Tipo**: string
- **Obligatorio**: SÍ
- **Validación**: Número uruguayo válido
- **Formateo**: Automático a `+598...`
- **Ejemplo**: `912345678` o `+598 9 1234 5678`
- **Error si falta**: "El teléfono es obligatorio"
- **Error si es inválido**: "El teléfono debe ser un número uruguayo válido. Formatos aceptados: +598912345678, 912345678, 0912345678, 598 9 1234 5678"

---

## ⚠️ Códigos de Error

### 201 Created ✅
**Registro exitoso**

### 400 Bad Request ❌
**Uno o más campos fallan validación**

Ejemplos:
- Email inválido
- Contraseña muy corta
- Número telefónico inválido
- Campos obligatorios faltantes

### 409 Conflict ❌
**El email ya está registrado en el sistema**

Solución: Sugerir que inicie sesión o recupere contraseña

### 500 Internal Server Error ❌
**Error temporal del servidor**

Solución: Reintentar más tarde

---

## 🎬 Flujo Típico de Implementación

```
Frontend                          Backend
  │                                 │
  ├─── Mostrar formulario ───►      │
  │                                 │
  ├─ Validar datos cliente ─►       │
  │                                 │
  └──── POST /register ──────►      │
                                    ├─ Validar TODO
                                    ├─ Formatear teléfono
                                    ├─ Crear usuario Auth
                                    ├─ Crear BD
                                    │
  ◄────── 201 + usuario ──────      │
  │                                 │
  └─► Redirigir a login             │
```

---

## 💡 Tips para Implementación

### Frontend
1. **Valida en cliente** para UX rápida
2. **Acepta múltiples formatos de teléfono** (sin espacios, con guiones, etc.)
3. **Muestra instrucciones claras** para el teléfono
4. **Maneja errores específicos** por código HTTP
5. **Deshabilita botón durante envío**

### Teléfono Específicamente
1. El servidor **acepta cualquier formato válido**
2. No rechaces al usuario por espacios o guiones
3. El servidor **normalizará automáticamente**
4. Valida que sea uruguayo (2, 4 o 9 + 8 dígitos)
5. Demuestra formatos al usuario: "912345678 o +598 9 1234 5678"

### Validación
1. **Cliente**: Feedback rápido al usuario
2. **Servidor**: Validación final por seguridad
3. **Base de datos**: Integridad de datos
4. **Auth**: Verificación de email único

---

## 📱 Exemplos de Teléfono Válido/Inválido

### ✅ Válidos

```
Formato simple              912345678
Con 0 de larga distancia    0912345678
Con código país sin +       598912345678
Internacional (recomendado) +598912345678
Con espacios legibles       +598 9 1234 5678
Con guiones                 598-912-345-678
Fijo Montevideo             227776655
Fijo interior               474123456
```

### ❌ Inválidos

```
123456789          (no comienza con 2, 4 o 9)
912345             (solo 8 dígitos)
91234567890        (10 dígitos)
+5489123456        (faltan dígitos)
+549912345678      (código país Argentina)
555123456789       (código país incorrecto)
```

---

## 🔗 Enlaces Relacionados

### Documentación del Backend
- [Controlador Auth](../src/auth/auth.controller.ts)
- [DTO Registro](../src/auth/dto/register.dto.ts)
- [Entidad Usuario](../src/entities/user.entity.ts)

### Documentación Adicional
- [Documentación Tienda](TIENDA_API_COMPLETE_GUIDE.md)
- [Documentación API General](API_COMPLETE_GUIDE.md)

---

## ❓ Preguntas Frecuentes

**¿Cuándo se valida el teléfono?**
→ En el backend, después de recibir el request

**¿Puedo enviar el teléfono con espacios?**
→ Sí, el servidor lo limpia y formatea

**¿Qué pasa si el email ya existe?**
→ Error 409, sugerir login

**¿Se envía confirmación de email?**
→ Opcional con parámetro `sendEmail` (false por defecto)

**¿Cuál es el rol de nuevos usuarios?**
→ Siempre `"usuario"`, modificable por admin

**¿Dónde veo ejemplos de código?**
→ En `AUTH_REGISTRATION_FRONTEND_EXAMPLES.md`

---

## 📞 Soporte

📧 **Email**: api-support@modorural.com
📱 **WhatsApp**: +598 912 345 678
🐛 **Issues**: https://github.com/kubera-labs/modorural-backend/issues

---

## ✅ Checklist de Implementación

- [ ] Leo `AUTH_REGISTRATION_QUICK_START.md`
- [ ] Leo `AUTH_REGISTRATION_API.md`
- [ ] Elijo framework (React, Vue, Angular, JS)
- [ ] Copio ejemplos de `AUTH_REGISTRATION_FRONTEND_EXAMPLES.md`
- [ ] Creo formulario con 6 campos obligatorios
- [ ] Valido en cliente + muestro errores
- [ ] Manejo teléfono con múltiples formatos
- [ ] Implemento manejo de errores (400, 409, 500)
- [ ] Pruebo con diferentes teléfonos
- [ ] Pruebo con email duplicado
- [ ] Redirijo a login al éxito
- [ ] Pruebo en navegador

---

**Versión**: 1.0.0 | **Última Actualización**: 26 Dic 2025 | **Estado**: ✅ Listo para Producción
