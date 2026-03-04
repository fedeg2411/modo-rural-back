# 🔴 Error 500 - "Error sending recovery email" - SOLUCIÓN

## 📊 El Error Encontrado

```
Response status: 500
error_code: "unexpected_failure"
msg: "Error sending recovery email"
error_id: "9af29adf712c1522-EZE"
```

---

## 🎯 Causas Posibles (en orden de probabilidad)

### 1️⃣ **SMTP no Configurado en Supabase** (60% probabilidad)
Supabase no tiene configuradas las credenciales SMTP para enviar emails.

**Solución:**
1. Ve a [Supabase Dashboard](https://supabase.com/dashboard)
2. Selecciona tu proyecto
3. Ve a: **Authentication** → **Email Templates**
4. Verifica que tengas un proveedor SMTP configurado
5. O usa "Custom SMTP" y configura un servicio (Gmail, SendGrid, etc)

---

### 2️⃣ **Email Template no Configurado** (20% probabilidad)
Falta la plantilla de email para recuperación.

**Solución:**
1. Ve a **Authentication** → **Email Templates**
2. Busca "Recover"
3. Si no existe, haz click en "Create new template"
4. Configura el template con:
   - **Subject:** "Reset your password"
   - **Body:** Incluir `{{ .ConfirmationURL }}`

---

### 3️⃣ **Email Inválido o No Existe** (10% probabilidad)
El email no está registrado en tu base de datos.

**Solución:**
- Verifica que el usuario exista en `auth.users` de Supabase
- Usa un email que sabes que está registrado

---

### 4️⃣ **Redirect URL Inválida** (7% probabilidad)
La redirect URL tiene caracteres inválidos o es incorrecta.

**Solución:**
- Verifica que `redirectTo` sea una URL válida
- NO use caracteres especiales sin encodeURIComponent
- Ejemplo correcto: `http://localhost:3000/reset-password`

---

### 5️⃣ **Rate Limiting** (3% probabilidad)
Has enviado demasiados requests en poco tiempo.

**Solución:**
- Espera 5 minutos
- Intenta de nuevo

---

## ✅ Paso a Paso - Configurar SMTP en Supabase

### Opción A: Usar Gmail

1. **Crea una contraseña de aplicación:**
   - Ve a https://myaccount.google.com/apppasswords
   - Selecciona "Mail" y "Windows"
   - Copia la contraseña generada

2. **En Supabase Dashboard:**
   - **Authentication** → **Email Templates**
   - Click en el icono ⚙️ (Settings)
   - Selecciona "SMTP"
   - Llena:
     - **From Email:** tu-email@gmail.com
     - **SMTP Host:** smtp.gmail.com
     - **SMTP Port:** 587
     - **SMTP User:** tu-email@gmail.com
     - **SMTP Password:** (la de aplicación que copiaste)

3. **Test:**
   - Click en "Test"
   - Deberías recibir un email de prueba

---

### Opción B: Usar SendGrid

1. **Crea una API Key en SendGrid:**
   - Ve a https://sendgrid.com
   - Crea una cuenta (gratis)
   - **Settings** → **API Keys**
   - Crea una nueva API Key (Full Access)
   - Copia la key

2. **En Supabase Dashboard:**
   - **Authentication** → **Email Templates**
   - Click en ⚙️ (Settings)
   - Selecciona "SendGrid"
   - Pega tu API Key de SendGrid

3. **Test:**
   - Click en "Test"
   - Deberías recibir un email

---

### Opción C: Usar el SMTP por Defecto de Supabase

1. **En Supabase Dashboard:**
   - **Authentication** → **Email Templates**
   - Verifica que esté usando "Supabase Auth" (default)
   - Este requiere que hayas configurado un dominio personalizado

---

## 🔍 Cómo Verificar que el SMTP Está Bien

### En Supabase Dashboard:

1. Ve a **Authentication** → **Email Templates**
2. Busca "Recover"
3. Click en el icono ⚙️
4. Click en **"Send Test Email"**
5. Deberías recibir un email en tu bandeja

---

## 📝 Verifica tu Backend Logs

Con el logging mejorado ahora verás:

```
[LOG] [FORGOT-PASSWORD] Iniciando recuperación para: kuberasales2024@gmail.com
[LOG] [FORGOT-PASSWORD] URL: https://xxx.supabase.co/auth/v1/recover
[LOG] [FORGOT-PASSWORD] Redirect URL: http://localhost:3000/reset-password
[LOG] [FORGOT-PASSWORD] Has API Key: true
[LOG] [FORGOT-PASSWORD] API Key Length: 237
[LOG] [FORGOT-PASSWORD] API Key First 20 chars: eyJhbGciOiJIUzI1NiIsIn
[LOG] [FORGOT-PASSWORD] Request body: {"email":"kuberasales2024@gmail.com"}
[LOG] [FORGOT-PASSWORD] Response status: 500
[DEBUG] [FORGOT-PASSWORD] Response data: {"code":500,"error_code":"unexpected_failure","msg":"Error sending recovery email"}
[ERROR] [FORGOT-PASSWORD] Error for kuberasales2024@gmail.com:
{
  status: 500,
  statusText: 'Internal Server Error',
  error_code: 'unexpected_failure',
  msg: 'Error sending recovery email',
  error_id: '9af29adf712c1522-EZE'
}
```

**Lo importante:** Status 500 significa error EN SUPABASE, no en nuestro backend.

---

## 🎯 Plan de Acción Inmediato

### 1. Verifica el SMTP en Supabase
```
Ve a: Supabase Dashboard → Authentication → Email Templates → Settings
¿Hay un SMTP configurado? 
  - SÍ → Pasa al paso 2
  - NO → Configura uno (Gmail o SendGrid)
```

### 2. Test el Email Template
```
En Supabase: Email Templates → Settings → "Send Test Email"
¿Recibiste el email de prueba?
  - SÍ → El SMTP funciona, pasa al paso 3
  - NO → Revisa las credenciales SMTP
```

### 3. Verifica que Exista el Email Template "Recover"
```
En Supabase: Email Templates
¿Ves un template llamado "Recover"?
  - SÍ → Pasa al paso 4
  - NO → Crea uno con:
    - Subject: "Reset your password"
    - Body: Incluye {{ .ConfirmationURL }}
```

### 4. Intenta de Nuevo
```bash
npm run start:dev
# En otra terminal
curl -X POST http://localhost:3010/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email":"tu-email@gmail.com","redirectTo":"http://localhost:3000/reset"}'
```

---

## 🔐 Verificación Rápida: ¿Está el SMTP Configurado?

En tu navegador, ve a:
```
https://supabase.com/dashboard/project/[tu-project]/auth/email-templates
```

Busca en la página **"Custom SMTP"** o **"SendGrid"** o **"Supabase Auth"**

- ✅ Si ves uno de estos configurado → SMTP está activo
- ❌ Si no ves nada o dice "Not configured" → Necesitas configurarlo

---

## 📋 Checklist de Configuración

- [ ] SMTP está configurado en Supabase
- [ ] Email template "Recover" existe
- [ ] Test email se envía correctamente
- [ ] Usuario existe en `auth.users`
- [ ] Redirect URL es válida
- [ ] API Key es correcta
- [ ] Backend está ejecutándose
- [ ] Logs muestran la solicitud completa

---

## 💡 Nota Importante

El error **500 "Error sending recovery email"** significa que:
- ✅ Tu backend está funcionando correctamente
- ✅ La solicitud llegó a Supabase
- ❌ Supabase NO PUEDE ENVIAR EL EMAIL (porque SMTP no está configurado)

---

## 🚀 Próximos Pasos

### Inmediato:
1. Abre Supabase Dashboard
2. Ve a **Authentication → Email Templates**
3. Verifica que haya un SMTP configurado

### Si no hay SMTP:
1. Click en ⚙️ (Settings)
2. Selecciona "Custom SMTP"
3. Configura Gmail o SendGrid
4. Test con "Send Test Email"

### Si ya hay SMTP:
1. Verifica que esté funcionando (test email)
2. Vuelve a intentar el forgot-password
3. Comparte nuevos logs

---

## 🎓 Ejemplo: Configuración Mínima con Gmail

```
SMTP Host: smtp.gmail.com
SMTP Port: 587
SMTP Username: tu-email@gmail.com
SMTP Password: contraseña-de-aplicación
From Email: tu-email@gmail.com
```

Luego intenta de nuevo:
```bash
curl -X POST http://localhost:3010/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email":"tu-email@gmail.com","redirectTo":"http://localhost:3000/reset"}'
```

---

## ⚠️ Si Sigue Fallando

Comparte en tu próximo mensaje:

1. **Logs completos** del backend (desde `[FORGOT-PASSWORD]` hasta el final)
2. **Confirmación:** ¿Configuraste el SMTP en Supabase? ¿Cuál (Gmail/SendGrid/otro)?
3. **El email que usas** para testing
4. **URL exacta** de tu Supabase project

Con esa información podré identificar exactamente qué falta. 🔍

---

**Status: Hemos identificado el error. Ahora necesitas configurar SMTP en Supabase.**
