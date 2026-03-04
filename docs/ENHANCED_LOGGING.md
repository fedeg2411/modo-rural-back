# 🔍 Logging Mejorado - Password Recovery

## 📝 Qué Cambió

He mejorado el logging en `src/auth/password-recovery.controller.ts` para capturar **TODOS** los detalles del error.

---

## 🎯 Qué Se Loguea Ahora

### Endpoint: `POST /auth/forgot-password`

#### ✅ Logs Exitosos
```
[FORGOT-PASSWORD] Iniciando recuperación para: kuberasales2024@gmail.com
[FORGOT-PASSWORD] URL: https://xxx.supabase.co/auth/v1/recover
[FORGOT-PASSWORD] Redirect URL: http://localhost:3000/reset-password
[FORGOT-PASSWORD] Has API Key: true
[FORGOT-PASSWORD] Response status: 200
[FORGOT-PASSWORD] ✅ Email sent successfully to kuberasales2024@gmail.com
```

#### ❌ Logs de Error (Detalles Completos)
```
[FORGOT-PASSWORD] Error for kuberasales2024@gmail.com:
{
  "status": 401,
  "statusText": "Unauthorized",
  "error_description": "Invalid API key",
  "message": "...",
  "fullError": "{ ... }"
}
```

#### 💥 Exception Capturada
```
[FORGOT-PASSWORD] 💥 Exception caught:
{
  "message": "fetch failed",
  "stack": "Error: fetch failed...",
  "name": "TypeError",
  "code": "ERR_INVALID_URL",
  "fullError": "{ ... }"
}
```

---

### Endpoint: `POST /auth/reset-password`

#### ✅ Logs Exitosos
```
[RESET-PASSWORD] Iniciando reset de contraseña
[RESET-PASSWORD] Token length: 457
[RESET-PASSWORD] Token first 20 chars: eyJhbGciOiJIUzI1NiIsInR
[RESET-PASSWORD] URL: https://xxx.supabase.co/auth/v1/user
[RESET-PASSWORD] Response status: 200
[RESET-PASSWORD] ✅ Success for user:
{
  "id": "user-uuid-123",
  "email": "kuberasales2024@gmail.com"
}
```

#### ❌ Logs de Error
```
[RESET-PASSWORD] 💥 Error:
{
  "status": 401,
  "statusText": "Unauthorized",
  "error_description": "Token expirado o inválido",
  "message": "...",
  "fullError": "{ ... }"
}
```

#### 💥 Exception
```
[RESET-PASSWORD] 💥 Exception caught:
{
  "message": "Invalid token format",
  "stack": "...",
  "name": "SyntaxError",
  "code": "...",
  "fullError": "{ ... }"
}
```

---

## 🔧 Cómo Leer los Logs

### 1. **Búsqueda Rápida**
Abre la terminal del servidor y busca:
```
[FORGOT-PASSWORD]  o  [RESET-PASSWORD]
```

### 2. **En Consola NestJS**
Los logs aparecerán con emojis y colores:
```
✅ = Éxito
❌ = Error en respuesta
💥 = Excepción/Error técnico
```

### 3. **Detalles Que Se Capturan**

#### Para `forgot-password`:
- ✅ Email siendo procesado
- ✅ URLs siendo usadas
- ✅ Validación de API Key
- ✅ Status HTTP de Supabase
- ✅ Descripción del error (si falla)
- ✅ Stack trace completo (si exception)

#### Para `reset-password`:
- ✅ Token (primeros 20 caracteres)
- ✅ Longitud del token
- ✅ URL de Supabase
- ✅ Status HTTP de respuesta
- ✅ ID del usuario actualizado
- ✅ Descripción del error (si falla)

---

## 📊 Ejemplo Real del Output

### Escenario 1: Email Enviado Exitosamente
```
[Nest] 12345  - 16/12/2025, 9:40:00 p.m.   LOG [PasswordRecoveryController] [FORGOT-PASSWORD] Iniciando recuperación para: kuberasales2024@gmail.com
[Nest] 12345  - 16/12/2025, 9:40:00 p.m.   LOG [PasswordRecoveryController] [FORGOT-PASSWORD] URL: https://xxx.supabase.co/auth/v1/recover
[Nest] 12345  - 16/12/2025, 9:40:00 p.m.   LOG [PasswordRecoveryController] [FORGOT-PASSWORD] Redirect URL: http://localhost:3000/reset-password
[Nest] 12345  - 16/12/2025, 9:40:00 p.m.   LOG [PasswordRecoveryController] [FORGOT-PASSWORD] Has API Key: true
[Nest] 12345  - 16/12/2025, 9:40:01 p.m.   LOG [PasswordRecoveryController] [FORGOT-PASSWORD] Response status: 200
[Nest] 12345  - 16/12/2025, 9:40:01 p.m.   LOG [PasswordRecoveryController] [FORGOT-PASSWORD] ✅ Email sent successfully to kuberasales2024@gmail.com
```

### Escenario 2: Error de API Key
```
[Nest] 12345  - 16/12/2025, 9:40:00 p.m.   LOG [PasswordRecoveryController] [FORGOT-PASSWORD] Iniciando recuperación para: kuberasales2024@gmail.com
[Nest] 12345  - 16/12/2025, 9:40:00 p.m.   LOG [PasswordRecoveryController] [FORGOT-PASSWORD] URL: https://xxx.supabase.co/auth/v1/recover
[Nest] 12345  - 16/12/2025, 9:40:00 p.m.   LOG [PasswordRecoveryController] [FORGOT-PASSWORD] Redirect URL: http://localhost:3000/reset-password
[Nest] 12345  - 16/12/2025, 9:40:00 p.m.   LOG [PasswordRecoveryController] [FORGOT-PASSWORD] Has API Key: false
[Nest] 12345  - 16/12/2025, 9:40:01 p.m.   ERROR [PasswordRecoveryController] [FORGOT-PASSWORD] Error for kuberasales2024@gmail.com:
{
  status: 401,
  statusText: 'Unauthorized',
  error_description: 'Invalid API key provided',
  message: null,
  fullError: '{"error":"invalid_request_id","error_description":"Invalid API key provided"}'
}
```

### Escenario 3: URL Inválida o Conexión Fallida
```
[Nest] 12345  - 16/12/2025, 9:40:00 p.m.   LOG [PasswordRecoveryController] [FORGOT-PASSWORD] Iniciando recuperación para: kuberasales2024@gmail.com
[Nest] 12345  - 16/12/2025, 9:40:00 p.m.   LOG [PasswordRecoveryController] [FORGOT-PASSWORD] URL: https://invalid-url.supabase.co/auth/v1/recover
[Nest] 12345  - 16/12/2025, 9:40:00 p.m.   LOG [PasswordRecoveryController] [FORGOT-PASSWORD] Redirect URL: http://localhost:3000/reset-password
[Nest] 12345  - 16/12/2025, 9:40:00 p.m.   LOG [PasswordRecoveryController] [FORGOT-PASSWORD] Has API Key: true
[Nest] 12345  - 16/12/2025, 9:40:02 p.m.   ERROR [PasswordRecoveryController] [FORGOT-PASSWORD] 💥 Exception caught:
{
  message: 'getaddrinfo ENOTFOUND invalid-url.supabase.co',
  stack: 'Error: getaddrinfo ENOTFOUND invalid-url.supabase.co...',
  name: 'Error',
  code: 'ENOTFOUND',
  fullError: '{...}'
}
```

---

## 🎓 Cómo Interpretar Los Logs

### Si ves `Has API Key: false`
**Problema:** No hay `SUPABASE_ANON_KEY` en `.env`
**Solución:** Verifica que `SUPABASE_ANON_KEY` esté definido en `.env`

### Si ves `status: 401` o `401 Unauthorized`
**Problema:** API Key inválida o expirada
**Solución:** 
- Copia la API Key correcta de Supabase dashboard
- Verifica que no tenga espacios al inicio/final

### Si ves `ENOTFOUND` o `ERR_INVALID_URL`
**Problema:** URL de Supabase inválida
**Solución:**
- Verifica que `SUPABASE_URL` sea correcto
- Formato debe ser: `https://xxxx.supabase.co`
- Sin slash al final

### Si ves `Token expirado` en reset-password
**Problema:** El token tiene más de 1 hora
**Solución:**
- Usuario debe solicitar un nuevo enlace de recuperación
- El token solo es válido 1 hora desde el email

### Si ves `fetch failed` o connection errors
**Problema:** No hay conexión a internet o Supabase está down
**Solución:**
- Verifica conexión a internet
- Verifica que Supabase esté online
- Verifica firewall/proxy

---

## 🚀 Pasos para Debuggear

### 1. **Cuando el error ocurra**
Copia TODA la salida de logs (desde `[FORGOT-PASSWORD]` hasta el final)

### 2. **Busca el primer dato relevante**
```
[FORGOT-PASSWORD] Iniciando recuperación para: ____
[FORGOT-PASSWORD] URL: ____
[FORGOT-PASSWORD] Has API Key: ____
[FORGOT-PASSWORD] Response status: ____
```

### 3. **Verifica el status**
- **200** = Éxito ✅
- **400-499** = Error del cliente (datos inválidos)
- **500-599** = Error del servidor (Supabase)

### 4. **Lee la descripción del error**
```
"error_description": "Esta es la causa del problema"
```

---

## 📋 Código Actualizado

El controller ahora loguea:

### En `forgotPassword`:
```typescript
this.logger.log(`[FORGOT-PASSWORD] Iniciando recuperación para: ${email}`);
this.logger.log(`[FORGOT-PASSWORD] URL: ${process.env.SUPABASE_URL}/auth/v1/recover`);
this.logger.log(`[FORGOT-PASSWORD] Redirect URL: ${redirectUrl}`);
this.logger.log(`[FORGOT-PASSWORD] Has API Key: ${!!process.env.SUPABASE_ANON_KEY}`);
// ... después de la respuesta
this.logger.log(`[FORGOT-PASSWORD] Response status: ${response.status}`);
this.logger.debug(`[FORGOT-PASSWORD] Response data:`, JSON.stringify(data));
// ... si hay error
this.logger.error(`[FORGOT-PASSWORD] Error for ${email}:`, {
  status: response.status,
  statusText: response.statusText,
  error_description: data?.error_description,
  message: data?.message,
  fullError: JSON.stringify(data),
});
// ... si hay exception
this.logger.error(`[FORGOT-PASSWORD] 💥 Exception caught:`, {
  message: error?.message,
  stack: error?.stack,
  name: error?.name,
  code: error?.code,
  fullError: JSON.stringify(error),
});
```

### En `resetPassword`:
```typescript
this.logger.log(`[RESET-PASSWORD] Iniciando reset de contraseña`);
this.logger.log(`[RESET-PASSWORD] Token length: ${dto.token?.length || 0}`);
this.logger.log(`[RESET-PASSWORD] Token first 20 chars: ${dto.token?.substring(0, 20)}`);
this.logger.log(`[RESET-PASSWORD] URL: ${process.env.SUPABASE_URL}/auth/v1/user`);
// ... después de la respuesta
this.logger.log(`[RESET-PASSWORD] Response status: ${response.status}`);
// ... si hay error
this.logger.error(`[RESET-PASSWORD] 💥 Error:`, {
  status: response.status,
  statusText: response.statusText,
  error_description: error?.error_description,
  message: error?.message,
  fullError: JSON.stringify(error),
});
// ... si hay exception
this.logger.error(`[RESET-PASSWORD] 💥 Exception caught:`, {
  message: error?.message,
  stack: error?.stack,
  name: error?.name,
  code: error?.code,
  response: error?.response,
  fullError: JSON.stringify(error),
});
```

---

## ✅ Compilación

```
✅ Build ejecutado
✅ Sin errores TypeScript
✅ Listo para producción
```

---

## 🎯 Próximo Paso

**Intenta de nuevo el forgot-password y copia TODOS los logs aquí:**

Los logs te dirán exactamente qué está fallando. 🔍

---

## 📞 Referencia Rápida

| Error | Causa | Solución |
|-------|-------|----------|
| `Has API Key: false` | Falta variable ENV | Agregar a `.env` |
| `401 Unauthorized` | API Key inválida | Copiar correcta de Supabase |
| `ENOTFOUND` | URL inválida | Verificar `SUPABASE_URL` |
| `Token expirado` | Token >1 hora | Nuevo email de recuperación |
| `fetch failed` | Sin internet | Verificar conexión |
| `Response status: 500` | Error en Supabase | Contactar soporte |

---

**Los logs ahora son mucho más descriptivos. Intenta de nuevo y comparte la salida completa de los logs. 🔍**
