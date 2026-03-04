# ⚡ Quick Reference - Debugging Logs

## 🎯 TL;DR - Versión Rápida

**Cambio realizado:** Se mejoró significativamente el logging en `password-recovery.controller.ts`

**Por qué:** El error "Internal Server Error" era demasiado vago. Ahora capturamos TODOS los detalles.

---

## 📝 Qué Hacer AHORA

```bash
# 1. Reinicia el servidor
npm run start:dev

# 2. En otra terminal, ejecuta
curl -X POST http://localhost:3010/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email":"kuberasales2024@gmail.com","redirectTo":"http://localhost:3000/reset-password"}'

# 3. Copia TODO lo que veas en logs que empiece con [FORGOT-PASSWORD]
# 4. Pégalo aquí para saber qué está fallando
```

---

## 🔍 Logs - Qué Significa Cada Uno

### Si ves esto (✅ ÉXITO)
```
[FORGOT-PASSWORD] Iniciando recuperación para: kuberasales2024@gmail.com
[FORGOT-PASSWORD] URL: https://xxx.supabase.co/auth/v1/recover
[FORGOT-PASSWORD] Redirect URL: http://localhost:3000/reset-password
[FORGOT-PASSWORD] Has API Key: true
[FORGOT-PASSWORD] Response status: 200
[FORGOT-PASSWORD] ✅ Email sent successfully to kuberasales2024@gmail.com
```

**Resultado:** ✅ Todo funciona correctamente

---

### Si ves esto (❌ API KEY FALTANTE)
```
[FORGOT-PASSWORD] Iniciando recuperación para: kuberasales2024@gmail.com
[FORGOT-PASSWORD] URL: https://xxx.supabase.co/auth/v1/recover
[FORGOT-PASSWORD] Redirect URL: http://localhost:3000/reset-password
[FORGOT-PASSWORD] Has API Key: false  ← ❌ PROBLEMA AQUÍ
```

**Solución:**
```bash
# 1. Abre .env
# 2. Busca: SUPABASE_ANON_KEY=
# 3. Si está vacío, cópiala de Supabase dashboard
# 4. Reinicia: npm run start:dev
```

---

### Si ves esto (❌ API KEY INVÁLIDA)
```
[FORGOT-PASSWORD] Response status: 401
[ERROR] [FORGOT-PASSWORD] Error for kuberasales2024@gmail.com:
{
  status: 401,
  statusText: 'Unauthorized',
  error_description: 'Invalid API key provided',
}
```

**Solución:**
```bash
# 1. Ve a Supabase dashboard
# 2. Copia la API Key correcta (anon key, NO service role)
# 3. Actualiza .env: SUPABASE_ANON_KEY=tu-key-aqui
# 4. Reinicia: npm run start:dev
```

---

### Si ves esto (❌ URL INVÁLIDA)
```
[FORGOT-PASSWORD] URL: https://invalid-url.supabase.co/auth/v1/recover
[ERROR] [FORGOT-PASSWORD] 💥 Exception caught:
{
  message: 'getaddrinfo ENOTFOUND invalid-url.supabase.co',
  code: 'ENOTFOUND',
}
```

**Solución:**
```bash
# 1. Abre .env
# 2. Verifica: SUPABASE_URL=https://xxxxx.supabase.co
# 3. NO debe tener slash al final
# 4. Cópiala de Supabase dashboard
# 5. Reinicia: npm run start:dev
```

---

### Si ves esto (❌ SIN CONEXIÓN)
```
[ERROR] [FORGOT-PASSWORD] 💥 Exception caught:
{
  message: 'fetch failed',
  code: 'ECONNREFUSED',
}
```

**Solución:**
- Verifica que tienes internet
- Verifica que Supabase esté online
- Verifica firewall/proxy

---

## 📊 Estados Posibles

| Has API Key | Response Status | Significado |
|-------------|-----------------|-------------|
| false | N/A | Falta SUPABASE_ANON_KEY en .env |
| true | 200 | ✅ Éxito total |
| true | 401 | API Key inválida |
| true | 400 | Email inválido |
| true | ENOTFOUND | URL Supabase incorrecta |
| true | ECONNREFUSED | Sin internet |

---

## 🎯 Plan de Acción

### Paso 1: Verifica .env
```bash
cat .env | grep SUPABASE
```

Debe mostrar:
```
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_POSTGRES_PASSWORD=...
```

Si alguno está vacío → problema encontrado

---

### Paso 2: Reinicia servidor
```bash
npm run start:dev
```

---

### Paso 3: Ejecuta la solicitud
```bash
curl -X POST http://localhost:3010/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email":"kuberasales2024@gmail.com","redirectTo":"http://localhost:3000/reset-password"}'
```

---

### Paso 4: Analiza logs
- ¿`Has API Key: true`? ✅ → Paso 5
- ¿`Has API Key: false`? ❌ → Actualiza .env

---

### Paso 5: Mira Response Status
- ¿`200`? ✅ → ¡Funciona!
- ¿`401`? ❌ → API Key incorrecta
- ¿`ENOTFOUND`? ❌ → URL incorrecta

---

## 🔧 Archivos Modificados

| Archivo | Cambios |
|---------|---------|
| `src/auth/password-recovery.controller.ts` | Logging mejorado |

**Status:** ✅ Compilado sin errores

---

## 📚 Documentación

- `ENHANCED_LOGGING.md` - Guía completa
- `HOW_TO_COLLECT_LOGS.md` - Instrucciones paso a paso
- `LOGGING_CHANGES_SUMMARY.md` - Resumen de cambios

---

## ✨ Ventajas del Nuevo Logging

✅ Vemos qué email se está procesando  
✅ Vemos la URL siendo utilizada  
✅ Vemos si la API Key está configurada  
✅ Vemos el status HTTP de la respuesta  
✅ Vemos la descripción completa del error  
✅ Vemos el stack trace si hay exception  

---

## 🎓 Ejemplo Completo de Sesión

```bash
# Terminal 1: Inicia servidor
$ npm run start:dev
[Nest] 12345  - ... LOG [NestApplication] Nest application successfully started

# Terminal 2: Ejecuta solicitud
$ curl -X POST http://localhost:3010/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email":"test@gmail.com","redirectTo":"http://localhost:3000/reset"}'

# Terminal 1: Verás logs
[Nest] 12345  - ... LOG [PasswordRecoveryController] [FORGOT-PASSWORD] Iniciando recuperación para: test@gmail.com
[Nest] 12345  - ... LOG [PasswordRecoveryController] [FORGOT-PASSWORD] URL: https://xxx.supabase.co/auth/v1/recover
[Nest] 12345  - ... LOG [PasswordRecoveryController] [FORGOT-PASSWORD] Redirect URL: http://localhost:3000/reset
[Nest] 12345  - ... LOG [PasswordRecoveryController] [FORGOT-PASSWORD] Has API Key: true
[Nest] 12345  - ... LOG [PasswordRecoveryController] [FORGOT-PASSWORD] Response status: 200
[Nest] 12345  - ... LOG [PasswordRecoveryController] [FORGOT-PASSWORD] ✅ Email sent successfully to test@gmail.com

# Terminal 2: Respuesta HTTP
{
  "message": "Si el email existe en nuestro sistema, recibirás un enlace de recuperación",
  "success": true
}
```

---

## 🚨 Si Algo Sigue Fallando

1. **Copia TODOS los logs** que ves en Terminal 1
2. **Verifica .env** tiene SUPABASE_URL y SUPABASE_ANON_KEY
3. **Reinicia el servidor** después de cambios en .env
4. **Ejecuta curl de nuevo** y comparte los logs

Los logs ahora dirán exactamente qué está mal. 🔍

---

**Status Actual:**
- ✅ Código compilado sin errores
- ✅ Logging mejorado implementado
- ⏳ Necesitamos ejecutar y analizar logs
