# 🎯 Instrucciones: Cómo Recolectar Logs para Debugging

## 📝 Qué Hacer

### 1️⃣ **Inicia el servidor en modo desarrollo**

```bash
npm run start:dev
```

Deberías ver algo como:
```
[Nest] 12345  - 16/12/2025, 9:45:00 p.m.   LOG [NestFactory] Starting Nest application...
[Nest] 12345  - 16/12/2025, 9:45:02 p.m.   LOG [InstanceLoader] AuthModule dependencies initialized
[Nest] 12345  - 16/12/2025, 9:45:02 p.m.   LOG [RoutesResolver] AuthController {/auth}:
[Nest] 12345  - 16/12/2025, 9:45:02 p.m.   LOG [RouterExplorer] Mapped {/auth/forgot-password, POST} route
[Nest] 12345  - 16/12/2025, 9:45:02 p.m.   LOG [RoutesResolver] PasswordRecoveryController {/auth}:
[Nest] 12345  - 16/12/2025, 9:45:02 p.m.   LOG [NestApplication] Nest application successfully started
```

---

### 2️⃣ **Abre otra terminal y ejecuta:**

```bash
curl -X POST http://localhost:3010/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email":"kuberasales2024@gmail.com","redirectTo":"http://localhost:3000/reset-password"}'
```

---

### 3️⃣ **Copia TODO lo que aparezca en la terminal del servidor**

Busca logs que empiecen con:
```
[FORGOT-PASSWORD]
```

Ejemplo de lo que verás:
```
[Nest] 12345  - 16/12/2025, 9:45:15 p.m.   LOG [PasswordRecoveryController] [FORGOT-PASSWORD] Iniciando recuperación para: kuberasales2024@gmail.com
[Nest] 12345  - 16/12/2025, 9:45:15 p.m.   LOG [PasswordRecoveryController] [FORGOT-PASSWORD] URL: https://xxx.supabase.co/auth/v1/recover
[Nest] 12345  - 16/12/2025, 9:45:15 p.m.   LOG [PasswordRecoveryController] [FORGOT-PASSWORD] Redirect URL: http://localhost:3000/reset-password
[Nest] 12345  - 16/12/2025, 9:45:15 p.m.   LOG [PasswordRecoveryController] [FORGOT-PASSWORD] Has API Key: true
[Nest] 12345  - 16/12/2025, 9:45:16 p.m.   LOG [PasswordRecoveryController] [FORGOT-PASSWORD] Response status: 200
[Nest] 12345  - 16/12/2025, 9:45:16 p.m.   LOG [PasswordRecoveryController] [FORGOT-PASSWORD] ✅ Email sent successfully to kuberasales2024@gmail.com
```

---

### 4️⃣ **Si ves ERROR, copia TODO incluyendo:**

```
[Nest] 12345  - 16/12/2025, 9:45:16 p.m.   ERROR [PasswordRecoveryController] [FORGOT-PASSWORD] Error for kuberasales2024@gmail.com:
{
  status: 401,
  statusText: 'Unauthorized',
  error_description: 'Invalid API key provided',
  message: null,
  fullError: '{"error":"invalid_request_id","error_description":"Invalid API key provided"}'
}
```

---

## 🎯 Qué Esperar en Cada Escenario

### ✅ Escenario 1: Éxito Completo

**Logs esperados:**
```
[FORGOT-PASSWORD] Iniciando recuperación para: ...
[FORGOT-PASSWORD] URL: ...
[FORGOT-PASSWORD] Redirect URL: ...
[FORGOT-PASSWORD] Has API Key: true
[FORGOT-PASSWORD] Response status: 200
[FORGOT-PASSWORD] ✅ Email sent successfully to ...
```

**Respuesta HTTP:**
```
200 OK
{
  "message": "Si el email existe en nuestro sistema, recibirás un enlace de recuperación",
  "success": true
}
```

---

### ❌ Escenario 2: Error de Configuración (Falta API Key)

**Logs esperados:**
```
[FORGOT-PASSWORD] Iniciando recuperación para: ...
[FORGOT-PASSWORD] URL: ...
[FORGOT-PASSWORD] Redirect URL: ...
[FORGOT-PASSWORD] Has API Key: false  ← ⚠️ AQUÍ ESTÁ EL PROBLEMA
```

**Lo que pasará:** 
- La solicitud fallará en Supabase
- Verás un error 401

**Solución:**
- Abre `.env`
- Verifica que `SUPABASE_ANON_KEY` esté definido
- Cópialo de tu dashboard de Supabase

---

### ❌ Escenario 3: API Key Inválida

**Logs esperados:**
```
[FORGOT-PASSWORD] Iniciando recuperación para: ...
[FORGOT-PASSWORD] URL: ...
[FORGOT-PASSWORD] Redirect URL: ...
[FORGOT-PASSWORD] Has API Key: true
[FORGOT-PASSWORD] Response status: 401  ← ⚠️ AQUÍ ESTÁ EL PROBLEMA
[ERROR] [FORGOT-PASSWORD] Error for ...:
{
  status: 401,
  statusText: 'Unauthorized',
  error_description: 'Invalid API key provided',
  ...
}
```

**Solución:**
- Ve a Supabase dashboard
- Copia la API Key correcta (anon key, no service role)
- Actualiza `.env`
- Reinicia el servidor

---

### ❌ Escenario 4: URL de Supabase Incorrecta

**Logs esperados:**
```
[FORGOT-PASSWORD] Iniciando recuperación para: ...
[FORGOT-PASSWORD] URL: https://invalid-url.supabase.co/auth/v1/recover  ← ⚠️ INVÁLIDA
[FORGOT-PASSWORD] Redirect URL: ...
[FORGOT-PASSWORD] Has API Key: true
[ERROR] [FORGOT-PASSWORD] 💥 Exception caught:
{
  message: 'getaddrinfo ENOTFOUND invalid-url.supabase.co',
  name: 'Error',
  code: 'ENOTFOUND',
  ...
}
```

**Solución:**
- Verifica `SUPABASE_URL` en `.env`
- Debe ser: `https://xxxxx.supabase.co` (sin slash al final)
- Cópialo del dashboard de Supabase
- Reinicia el servidor

---

### ❌ Escenario 5: Conexión a Internet Fallida

**Logs esperados:**
```
[FORGOT-PASSWORD] Iniciando recuperación para: ...
[FORGOT-PASSWORD] URL: https://xxx.supabase.co/auth/v1/recover
[FORGOT-PASSWORD] Redirect URL: ...
[FORGOT-PASSWORD] Has API Key: true
[ERROR] [FORGOT-PASSWORD] 💥 Exception caught:
{
  message: 'fetch failed',
  code: 'ECONNREFUSED',
  ...
}
```

**Solución:**
- Verifica que tengas conexión a internet
- Verifica que Supabase esté online
- Verifica que el firewall no bloquee conexiones HTTPS

---

## 📋 Checklist de Debugging

Cuando copies los logs, verifica:

- [ ] Email siendo procesado ✓
- [ ] URL de Supabase mostrada ✓
- [ ] Redirect URL mostrada ✓
- [ ] `Has API Key: true` ✓
- [ ] `Response status` mostrado ✓
- [ ] Si hay error, detalles completos mostrados ✓

---

## 🎓 Estructura de Logs

Cada ejecución tendrá 3 secciones:

### 1️⃣ Sección de LOG (inicialización)
```
[LOG] [FORGOT-PASSWORD] Iniciando recuperación para: ...
[LOG] [FORGOT-PASSWORD] URL: ...
[LOG] [FORGOT-PASSWORD] Redirect URL: ...
[LOG] [FORGOT-PASSWORD] Has API Key: ...
```

### 2️⃣ Sección de RESPUESTA
```
[LOG] [FORGOT-PASSWORD] Response status: 200
[DEBUG] [FORGOT-PASSWORD] Response data: { ... }
```

### 3️⃣ Sección de RESULTADO
```
[LOG] [FORGOT-PASSWORD] ✅ Email sent successfully to ...
```

O si hay error:

```
[ERROR] [FORGOT-PASSWORD] Error for ...: { status: ..., ... }
```

O si hay exception:

```
[ERROR] [FORGOT-PASSWORD] 💥 Exception caught: { message: ..., stack: ..., ... }
```

---

## 🚀 Pasos Finales

### 1. Inicia servidor
```bash
npm run start:dev
```

### 2. En otra terminal, ejecuta curl
```bash
curl -X POST http://localhost:3010/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email":"kuberasales2024@gmail.com","redirectTo":"http://localhost:3000/reset-password"}'
```

### 3. Copia TODO de los logs
Desde `[LOG] [FORGOT-PASSWORD]` hasta el final

### 4. Comparte los logs
Pega los logs aquí para saber exactamente qué está fallando

---

## 💡 Pista Rápida

Si ves esto:
```
Has API Key: false
```

**Solución inmediata:**
```bash
# Verifica .env
cat .env | grep SUPABASE_ANON_KEY

# Debe mostrar:
# SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Si está vacío, cópialo de Supabase dashboard.

---

**Ahora ejecuta el forgot-password y comparte los logs. Los detalles te dirán exactamente qué está mal. 🔍**
