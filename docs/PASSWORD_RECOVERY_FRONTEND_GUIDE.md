# 🔐 Guía Completa - Recuperación de Contraseña (Frontend)

## ⚠️ IMPORTANTE - Nombres de propiedades

El backend acepta **AMBOS** nombres para las propiedades:

| Propiedad | Acepta | Ejemplo |
|-----------|--------|---------|
| Email | `email` o `emailAddress` | `"user@gmail.com"` |
| Redirect | `redirectTo` o `redirectUrl` | `"http://localhost:3000/reset"` |

---

## Paso 1️⃣ - Formulario "Olvidé mi contraseña"

### Estructura HTML básica

```html
<form id="forgotPasswordForm">
  <h2>Recuperar Contraseña</h2>
  
  <div class="form-group">
    <label for="emailInput">Email:</label>
    <input 
      type="email" 
      id="emailInput" 
      placeholder="usuario@gmail.com"
      required 
    />
  </div>

  <div id="messageContainer"></div>
  <div id="errorContainer"></div>

  <button type="submit" id="submitBtn">
    Enviar enlace de recuperación
  </button>
</form>
```

### Lógica en JavaScript

```javascript
document.getElementById('forgotPasswordForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('emailInput').value;
  const messageDiv = document.getElementById('messageContainer');
  const errorDiv = document.getElementById('errorContainer');
  const submitBtn = document.getElementById('submitBtn');

  // Limpiar mensajes previos
  messageDiv.innerHTML = '';
  errorDiv.innerHTML = '';
  submitBtn.disabled = true;
  submitBtn.textContent = 'Enviando...';

  try {
    // ✅ OPCIÓN 1: Usar "email" y "redirectTo"
    const response = await fetch('/auth/forgot-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email,  // ← Enviar como "email"
        redirectTo: `${window.location.origin}/reset-password`,  // ← Usar "redirectTo"
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      errorDiv.innerHTML = `<p style="color: red;">❌ ${data.message || 'Error al enviar el email'}</p>`;
    } else {
      messageDiv.innerHTML = `
        <p style="color: green;">✅ ${data.message}</p>
        <p>Revisa tu bandeja de entrada (y carpeta de spam)</p>
      `;
      document.getElementById('emailInput').value = '';
    }
  } catch (error) {
    errorDiv.innerHTML = `<p style="color: red;">❌ Error de conexión: ${error.message}</p>`;
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Enviar enlace de recuperación';
  }
});
```

### Con React

```jsx
import { useState } from 'react';

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch('/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email,  // ← "email" (no emailAddress)
          redirectTo: `${window.location.origin}/reset-password`,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Error al enviar el email');
      } else {
        setMessage(data.message);
        setEmail('');
      }
    } catch (err) {
      setError('Error de conexión al servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Recuperar Contraseña</h2>

      <div>
        <label>Email:</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="usuario@gmail.com"
          required
          disabled={loading}
        />
      </div>

      {error && <div style={{ color: 'red' }}>❌ {error}</div>}
      {message && <div style={{ color: 'green' }}>✅ {message}</div>}

      <button type="submit" disabled={loading}>
        {loading ? 'Enviando...' : 'Enviar enlace de recuperación'}
      </button>
    </form>
  );
}
```

---

## Paso 2️⃣ - Página de Reseteo de Contraseña

El usuario hará click en el email que recibe. Ese enlace se verá así:

```
https://tudominio.com/reset-password#access_token=eyJhbGc...&type=recovery&expires_in=3600
```

### Estructura HTML

```html
<div id="resetPasswordContainer">
  <h2>Reestablecer Contraseña</h2>

  <form id="resetPasswordForm" style="display: none;">
    <div class="form-group">
      <label for="newPasswordInput">Nueva contraseña:</label>
      <input 
        type="password" 
        id="newPasswordInput"
        placeholder="Mínimo 8 caracteres"
        minlength="8"
        required 
      />
      <small>Debe tener al menos 8 caracteres</small>
    </div>

    <div class="form-group">
      <label for="confirmPasswordInput">Confirmar contraseña:</label>
      <input 
        type="password" 
        id="confirmPasswordInput"
        placeholder="Repite la contraseña"
        minlength="8"
        required 
      />
    </div>

    <div id="messageContainer"></div>
    <div id="errorContainer"></div>

    <button type="submit" id="submitBtn">Cambiar contraseña</button>
  </form>

  <div id="invalidTokenContainer" style="display: none; color: red;">
    <p>❌ Enlace inválido o expirado</p>
    <p><a href="/forgot-password">Solicita un nuevo enlace de recuperación</a></p>
  </div>

  <div id="successContainer" style="display: none; color: green;">
    <h3>✅ Contraseña reestablecida</h3>
    <p>Tu contraseña ha sido actualizada correctamente.</p>
    <p>Redirigiendo a login en <span id="countdown">3</span>s...</p>
  </div>
</div>
```

### Lógica en JavaScript

```javascript
let token = '';

// 1. Extraer token del URL al cargar la página
window.addEventListener('DOMContentLoaded', () => {
  const hash = window.location.hash;
  const params = new URLSearchParams(hash.substring(1));
  token = params.get('access_token');

  console.log('Token encontrado:', !!token);

  if (!token) {
    // Mostrar error si no hay token
    document.getElementById('invalidTokenContainer').style.display = 'block';
    document.getElementById('resetPasswordForm').style.display = 'none';
  } else {
    // Mostrar formulario si hay token
    document.getElementById('resetPasswordForm').style.display = 'block';
    document.getElementById('invalidTokenContainer').style.display = 'none';
  }
});

// 2. Manejar envío del formulario
document.getElementById('resetPasswordForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const password = document.getElementById('newPasswordInput').value;
  const confirmPassword = document.getElementById('confirmPasswordInput').value;
  const messageDiv = document.getElementById('messageContainer');
  const errorDiv = document.getElementById('errorContainer');
  const submitBtn = document.getElementById('submitBtn');

  // Validaciones
  if (password !== confirmPassword) {
    errorDiv.innerHTML = '<p style="color: red;">❌ Las contraseñas no coinciden</p>';
    return;
  }

  if (password.length < 8) {
    errorDiv.innerHTML = '<p style="color: red;">❌ La contraseña debe tener al menos 8 caracteres</p>';
    return;
  }

  messageDiv.innerHTML = '';
  errorDiv.innerHTML = '';
  submitBtn.disabled = true;
  submitBtn.textContent = 'Actualizando...';

  try {
    const response = await fetch('/auth/reset-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        token: token,  // ← Token del URL
        newPassword: password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      errorDiv.innerHTML = `<p style="color: red;">❌ ${data.message || 'Error al cambiar contraseña'}</p>`;
    } else {
      // Mostrar success y redirigir
      document.getElementById('resetPasswordForm').style.display = 'none';
      document.getElementById('successContainer').style.display = 'block';

      // Countdown
      let seconds = 3;
      const interval = setInterval(() => {
        document.getElementById('countdown').textContent = seconds;
        seconds--;
        if (seconds < 0) {
          clearInterval(interval);
          window.location.href = '/login';
        }
      }, 1000);
    }
  } catch (error) {
    errorDiv.innerHTML = `<p style="color: red;">❌ Error: ${error.message}</p>`;
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Cambiar contraseña';
  }
});
```

### Con React

```jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Extraer token del URL
  useEffect(() => {
    const hash = window.location.hash;
    const params = new URLSearchParams(hash.substring(1));
    const accessToken = params.get('access_token');
    
    if (accessToken) {
      setToken(accessToken);
      console.log('Token encontrado:', accessToken.substring(0, 20) + '...');
    } else {
      console.log('No token found in URL');
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validaciones locales
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          newPassword: password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Error al cambiar contraseña');
      } else {
        setSuccess(true);
        // Redirigir después de 3 segundos
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      }
    } catch (err) {
      setError('Error de conexión al servidor');
    } finally {
      setLoading(false);
    }
  };

  // Si no hay token
  if (!token) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <h2>❌ Enlace inválido o expirado</h2>
        <p>
          <a href="/forgot-password">Solicita un nuevo enlace de recuperación</a>
        </p>
      </div>
    );
  }

  // Si fue exitoso
  if (success) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <h2>✅ Contraseña reestablecida</h2>
        <p>Tu contraseña ha sido actualizada correctamente.</p>
        <p>Redirigiendo a login...</p>
      </div>
    );
  }

  // Formulario normal
  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: '400px', margin: '0 auto' }}>
      <h2>Reestablecer Contraseña</h2>

      <div style={{ marginBottom: '1rem' }}>
        <label>Nueva contraseña:</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Mínimo 8 caracteres"
          required
          disabled={loading}
          minLength={8}
        />
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <label>Confirmar contraseña:</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Repite la contraseña"
          required
          disabled={loading}
          minLength={8}
        />
      </div>

      {error && <div style={{ color: 'red', marginBottom: '1rem' }}>❌ {error}</div>}

      <button type="submit" disabled={loading}>
        {loading ? 'Actualizando...' : 'Cambiar contraseña'}
      </button>
    </form>
  );
}
```

---

## Paso 3️⃣ - Configurar Rutas

### Con React Router

```jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ForgotPasswordForm } from './pages/ForgotPasswordForm';
import { ResetPasswordPage } from './pages/ResetPasswordPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/forgot-password" element={<ForgotPasswordForm />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        {/* Otras rutas... */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;
```

### Con Next.js

```typescript
// pages/forgot-password.tsx
import ForgotPasswordForm from '@/components/ForgotPasswordForm';

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}

// pages/reset-password.tsx
import ResetPasswordPage from '@/components/ResetPasswordPage';

export default function ResetPage() {
  return <ResetPasswordPage />;
}
```

---

## Paso 4️⃣ - Integrar en el Login

Agregar link "¿Olvidaste tu contraseña?" en el formulario de login:

```jsx
<div className="forgot-password-link">
  <a href="/forgot-password">
    ¿Olvidaste tu contraseña?
  </a>
</div>
```

---

## 📋 Checklist - Qué enviar a dónde

### ✅ POST /auth/forgot-password

```json
{
  "email": "usuario@gmail.com",
  "redirectTo": "https://tudominio.com/reset-password"
}
```

**O también acepta:**
```json
{
  "emailAddress": "usuario@gmail.com",
  "redirectUrl": "https://tudominio.com/reset-password"
}
```

### ✅ POST /auth/reset-password

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "newPassword": "NuevaPassword123!"
}
```

---

## ⚠️ Errores Comunes y Soluciones

### Error: "property emailAddress should not exist"

**Causa:** Enviaste `emailAddress` pero el servidor espera `email`

**Soluciones:**
```javascript
// ❌ INCORRECTO
{ emailAddress: "user@gmail.com" }

// ✅ CORRECTO - Opción 1
{ email: "user@gmail.com" }

// ✅ TAMBIÉN CORRECTO - Opción 2 (el backend acepta ambos)
{ emailAddress: "user@gmail.com" }
```

### Error: "property redirectUrl should not exist"

**Causa:** Enviaste `redirectUrl` pero espera `redirectTo`

**Soluciones:**
```javascript
// ❌ INCORRECTO
{ redirectUrl: "https://..." }

// ✅ CORRECTO - Opción 1
{ redirectTo: "https://..." }

// ✅ TAMBIÉN CORRECTO - Opción 2
{ redirectUrl: "https://..." }
```

### Error: "Token expirado o inválido"

**Causa:** 
- El token expiró (tienen 1 hora de vida)
- El token es incorrecto
- No se está enviando el token correctamente

**Soluciones:**
```javascript
// ❌ INCORRECTO - El token debe venir del URL
const token = 'hardcoded-token';

// ✅ CORRECTO - Extraer del URL
const hash = window.location.hash;
const params = new URLSearchParams(hash.substring(1));
const token = params.get('access_token');

// Verificar en consola
console.log('Token:', token);  // Debe ser un string largo
```

### Error: "No token found in URL"

**Causa:** El usuario no tiene el token en el URL (no hizo click en el email)

**Solución:**
- Verificar en la consola del navegador que el URL tiene `#access_token=...`
- Si no tiene, el usuario debe hacer click en el enlace del email

```javascript
// Debug
console.log('URL actual:', window.location.href);
console.log('Hash:', window.location.hash);
```

---

## 🔍 Testing Manual

### 1. Probar forgot-password

```bash
# Desde la terminal o Postman
curl -X POST http://localhost:3010/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{
    "email": "tu-email@gmail.com",
    "redirectTo": "http://localhost:3000/reset-password"
  }'
```

### 2. Esperar el email

Deberías recibir un email con un enlace que se ve así:
```
https://tudominio.com/reset-password#access_token=eyJhbGc...&type=recovery&expires_in=3600
```

### 3. Copiar el token

Del URL, copiar el valor de `access_token`:
```javascript
const token = 'eyJhbGc...';  // La parte larga después de #access_token=
```

### 4. Probar reset-password

```bash
curl -X POST http://localhost:3010/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{
    "token": "eyJhbGc...",
    "newPassword": "NuevaPassword123!"
  }'
```

---

## 📊 Flujo Completo Visual

```
┌──────────────────────────────────┐
│ 1. Usuario en Login              │
│    "¿Olvidaste tu contraseña?"  │
└─────────────┬────────────────────┘
              │
              ▼
┌──────────────────────────────────┐
│ 2. Página /forgot-password       │
│    Ingresa: usuario@gmail.com    │
└─────────────┬────────────────────┘
              │
              │ POST /auth/forgot-password
              │ { email, redirectTo }
              ▼
┌──────────────────────────────────┐
│ 3. Backend (NestJS)              │
│    Llama Supabase API            │
│    Envía email                   │
└─────────────┬────────────────────┘
              │
              │ Email recibido con enlace:
              │ /reset-password#access_token=...
              ▼
┌──────────────────────────────────┐
│ 4. Usuario hace click en email   │
│    Ve ResetPasswordPage          │
│    Extrae token del URL          │
└─────────────┬────────────────────┘
              │
              │ Ingresa nueva contraseña
              │ Confirma contraseña
              ▼
┌──────────────────────────────────┐
│ 5. Usuario hace submit           │
│    POST /auth/reset-password     │
│    { token, newPassword }        │
└─────────────┬────────────────────┘
              │
              │ Backend llama Supabase
              │ Actualiza contraseña
              ▼
┌──────────────────────────────────┐
│ 6. ✅ Éxito                      │
│    Muestra mensaje de éxito      │
│    Redirige a /login en 3s       │
└──────────────────────────────────┘
```

---

## 🚀 Código Completo - Ejemplo Mínimo

Si solo quieres copiar y pegar sin pensar:

### forgot-password.html
```html
<!DOCTYPE html>
<html>
<head>
  <title>Recuperar Contraseña</title>
</head>
<body>
  <form id="form">
    <input type="email" id="email" required />
    <button type="submit">Enviar</button>
    <div id="msg"></div>
  </form>

  <script>
    document.getElementById('form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const response = await fetch('/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: document.getElementById('email').value,
          redirectTo: window.location.origin + '/reset-password'
        })
      });
      const data = await response.json();
      document.getElementById('msg').textContent = data.message;
    });
  </script>
</body>
</html>
```

### reset-password.html
```html
<!DOCTYPE html>
<html>
<head>
  <title>Reestablecer Contraseña</title>
</head>
<body>
  <form id="form">
    <input type="password" id="password" minlength="8" required />
    <input type="password" id="confirmPassword" minlength="8" required />
    <button type="submit">Cambiar</button>
    <div id="msg"></div>
  </form>

  <script>
    let token = new URLSearchParams(window.location.hash.substring(1)).get('access_token');
    
    document.getElementById('form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const response = await fetch('/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          newPassword: document.getElementById('password').value
        })
      });
      const data = await response.json();
      document.getElementById('msg').textContent = data.message;
      if (response.ok) setTimeout(() => location.href = '/login', 3000);
    });
  </script>
</body>
</html>
```

---

**¡Listo! Tu frontend debería funcionar ahora. Prueba y avísame si hay problemas.**
