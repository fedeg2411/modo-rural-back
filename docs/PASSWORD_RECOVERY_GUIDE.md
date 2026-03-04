# 🔐 Recuperación de Contraseña - Frontend Integration

## Backend Endpoints

### 1. POST `/auth/forgot-password`
Solicita un email de recuperación.

**Request**
```json
{
  "email": "user@example.com",
  "redirectTo": "https://tudominio.com/reset-password"  // Opcional
}
```

**Response (200)**
```json
{
  "message": "Si el email existe en nuestro sistema, recibirás un enlace de recuperación",
  "success": true
}
```

**Por seguridad:** El endpoint devuelve el mismo mensaje tanto si el email existe como si no.

---

### 2. POST `/auth/reset-password`
Reestablece la contraseña usando el token del email.

**Request**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",  // Del enlace del email
  "newPassword": "NuevaContraseña123!"
}
```

**Response (200)**
```json
{
  "message": "Contraseña reestablecida exitosamente",
  "user": {
    "id": "abc-123-def",
    "email": "user@example.com"
  }
}
```

**Error (400)**
```json
{
  "statusCode": 400,
  "message": "Token expirado o inválido",
  "error": "Bad Request"
}
```

---

## Frontend Implementation

### 1. Formulario de "Olvidé mi contraseña"

```tsx
import { useState } from 'react';

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch('/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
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
    <form onSubmit={handleSubmit} className="form-group">
      <h2>Recuperar Contraseña</h2>

      <div>
        <label>Email:</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={loading}
        />
      </div>

      {error && <div className="error">{error}</div>}
      {message && <div className="success">{message}</div>}

      <button type="submit" disabled={loading}>
        {loading ? 'Enviando...' : 'Enviar enlace de recuperación'}
      </button>
    </form>
  );
}
```

---

### 2. Página de Reseteo de Contraseña

```tsx
import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Extraer token del URL (Supabase lo envía como #access_token=...)
  useEffect(() => {
    const hash = window.location.hash;
    const params = new URLSearchParams(hash.substring(1));
    const accessToken = params.get('access_token');
    
    if (accessToken) {
      setToken(accessToken);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token) {
      setError('Token inválido o expirado. Solicita un nuevo enlace.');
      return;
    }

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
        // Redirigir a login después de 3 segundos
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

  if (!token) {
    return (
      <div className="error-container">
        <p>❌ Enlace inválido o expirado</p>
        <p>
          <a href="/forgot-password">Solicita un nuevo enlace de recuperación</a>
        </p>
      </div>
    );
  }

  if (success) {
    return (
      <div className="success-container">
        <h2>✅ Contraseña reestablecida</h2>
        <p>Tu contraseña ha sido actualizada correctamente.</p>
        <p>Redirigiendo a login...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="form-group">
      <h2>Reestablecer Contraseña</h2>

      <div>
        <label>Nueva contraseña:</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          disabled={loading}
          minLength={8}
        />
      </div>

      <div>
        <label>Confirmar contraseña:</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          disabled={loading}
          minLength={8}
        />
      </div>

      {error && <div className="error">{error}</div>}

      <button type="submit" disabled={loading}>
        {loading ? 'Actualizando...' : 'Cambiar contraseña'}
      </button>
    </form>
  );
}
```

---

### 3. Ruta con React Router

```tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ForgotPasswordForm } from './ForgotPasswordForm';
import { ResetPasswordPage } from './ResetPasswordPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/forgot-password" element={<ForgotPasswordForm />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        {/* otras rutas */}
      </Routes>
    </BrowserRouter>
  );
}
```

---

## Flujo completo

```
Usuario clicks "Olvidé mi contraseña"
    ↓
Ingresa email
    ↓
POST /auth/forgot-password
    ↓
Supabase envía email con link: 
https://tudominio.com/reset-password#access_token=...&type=recovery
    ↓
Usuario hace click en link del email
    ↓
ResetPasswordPage extrae token del URL (#access_token=...)
    ↓
Usuario ingresa nueva contraseña
    ↓
POST /auth/reset-password { token, newPassword }
    ↓
Backend actualiza en Supabase
    ↓
Redirige a login
```

---

## Configuración necesaria en Supabase

1. **Email provider** debe estar configurado en Supabase
2. **Redirect URL** debe estar en la lista blanca de Supabase Auth:
   - Dashboard → Authentication → URL Configuration
   - Agregar: `https://tudominio.com/reset-password`

3. **Email template** (opcional):
   - Supabase → Email Templates
   - Personalizar el template de "Password Recovery"
   - Asegurarse que incluya `{{ .ConfirmationURL }}`

---

## Notas importantes

- El token del email de recuperación **expira en 1 hora**
- La contraseña debe cumplir con los requisitos de Supabase
- Por seguridad, el endpoint de forgot-password devuelve el mismo mensaje sin importar si el email existe
- El token viene en el URL como fragment (`#access_token=...`) para evitar ser enviado al servidor

---

## Troubleshooting

**"No API key found in request"**
- ✅ Solución: Usar los endpoints del backend, no llamar directamente a Supabase

**"Token expirado o inválido"**
- El enlace tiene fecha de vencimiento de 1 hora
- Solicitar un nuevo enlace

**"Email no recibido"**
- Verificar configuración SMTP en Supabase
- Revisar carpeta de spam
- Verificar que el email esté bien escrito

**"No puedo extraer el token del URL"**
- Supabase envía el token como fragment (`#access_token=...`)
- Usar `window.location.hash` para extraerlo
- No aparecerá en `useSearchParams` por que es fragment, no query param

---

## Testing desde backend

### 1. Verificar compilación
```bash
npm run build
```

### 2. Iniciar servidor
```bash
npm run start:dev
```

### 3. Probar endpoint (PowerShell)
```powershell
$body = @{
    email = "test@example.com"
    redirectTo = "http://localhost:3000/reset-contrasena"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3010/auth/forgot-password" `
    -Method POST `
    -Headers @{ 'Content-Type' = 'application/json' } `
    -Body $body
```

**Respuesta esperada:**
```json
{
  "message": "Si el email existe en nuestro sistema, recibirás un enlace de recuperación",
  "success": true
}
```

### 4. Backend Log
Deberías ver en los logs del servidor:
```
[PasswordRecoveryController] Password recovery email sent to test@example.com
```

---

## Flow Diagram

```
┌─────────────────────────────────────┐
│ Frontend: Forgot Password Form       │
└──────────────┬──────────────────────┘
               │
               │ POST /auth/forgot-password
               │ { email, redirectTo }
               ▼
┌──────────────────────────────────────────────┐
│ Backend: PasswordRecoveryController          │
│  1. Fetch to Supabase /auth/v1/recover       │
│  2. Include apikey header (seguro)           │
│  3. Supabase envía email con token           │
└──────────────┬───────────────────────────────┘
               │
               │ Email enviado al usuario
               │ https://dominio.com/reset-password#access_token=...
               ▼
┌──────────────────────────────────────┐
│ User: Abre email → Click en enlace   │
└──────────────┬──────────────────────┘
               │
               │ Frontend: ResetPasswordPage
               │ Extrae token del URL
               │ Usuario ingresa nueva password
               ▼
┌──────────────────────────────────────┐
│ Frontend: POST /auth/reset-password  │
│ { token, newPassword }               │
└──────────────┬──────────────────────┘
               │
               │ Fetch a Backend
               ▼
┌──────────────────────────────────────────────┐
│ Backend: PasswordRecoveryController          │
│  1. Fetch to Supabase /auth/v1/user          │
│  2. Bearer token en Authorization header     │
│  3. PUT con password json body               │
│  4. Supabase actualiza la contraseña         │
└──────────────┬───────────────────────────────┘
               │
               │ 200 OK
               ▼
┌──────────────────────────────────────┐
│ Frontend: Success message            │
│ Redirige a /login después de 3s      │
└──────────────────────────────────────┘
```
