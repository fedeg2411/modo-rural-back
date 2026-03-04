# 🎯 Resumen Rápido - Password Recovery

## El Problema que Tuviste

Estabas enviando desde frontend:
```json
{
  "emailAddress": "user@gmail.com",     // ❌ Backend espera "email"
  "redirectUrl": "http://localhost..."   // ❌ Backend espera "redirectTo"
}
```

El backend estaba rechazando porque tenía validación estricta.

## La Solución

✅ El backend **ahora acepta ambos nombres**:

| Campo | Acepta |
|-------|--------|
| Email | `email` O `emailAddress` |
| Redirect | `redirectTo` O `redirectUrl` |

---

## Cómo Usarlo - 2 Opciones

### Opción 1: Nombres "Simples" (RECOMENDADO)
```javascript
await fetch('/auth/forgot-password', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: "user@gmail.com",                           // ✅
    redirectTo: "http://localhost:3000/reset-password" // ✅
  })
});
```

### Opción 2: Nombres "Largos" (También funciona)
```javascript
await fetch('/auth/forgot-password', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    emailAddress: "user@gmail.com",                           // ✅
    redirectUrl: "http://localhost:3000/reset-password" // ✅
  })
});
```

### Opción 3: Mix y Match (También funciona)
```javascript
await fetch('/auth/forgot-password', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    emailAddress: "user@gmail.com",        // ✅ Funciona
    redirectTo: "http://localhost:3000/reset-password" // ✅ También
  })
});
```

---

## Guías Disponibles

📄 **PASSWORD_RECOVERY_FRONTEND_GUIDE.md** ← Lee esta
- Código completo para React
- Código HTML puro
- Explicación paso a paso
- Troubleshooting

📄 PASSWORD_RECOVERY_COMPLETE.md
- Explicación técnica del backend
- Arquitectura
- Seguridad

---

## Endpoints

### 1️⃣ Solicitar Recuperación
```
POST /auth/forgot-password
```
**Envía:** email + redirectTo (o emailAddress + redirectUrl)  
**Retorna:** { message: "...", success: true }

### 2️⃣ Resetear Contraseña
```
POST /auth/reset-password
```
**Envía:** token + newPassword  
**Retorna:** { message: "...", success: true, user: {...} }

---

## Flujo Rápido

1. Usuario ingresa email en `/forgot-password`
2. `POST /auth/forgot-password` → Backend envía email
3. Usuario recibe email con enlace
4. Usuario hace click → Va a `/reset-password#access_token=...`
5. ResetPasswordPage extrae token del URL
6. Usuario ingresa nueva password
7. `POST /auth/reset-password` → Backend actualiza en Supabase
8. ✅ Éxito → Redirige a `/login`

---

## Copy-Paste Ready Code

**Para forgot-password (React):**
```jsx
const [email, setEmail] = useState('');
const [loading, setLoading] = useState(false);
const [message, setMessage] = useState('');

const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  
  const response = await fetch('/auth/forgot-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email,
      redirectTo: `${window.location.origin}/reset-password`,
    }),
  });

  const data = await response.json();
  setMessage(data.message);
  setLoading(false);
};

return (
  <form onSubmit={handleSubmit}>
    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
    <button disabled={loading}>{loading ? 'Enviando...' : 'Enviar'}</button>
    <p>{message}</p>
  </form>
);
```

**Para reset-password (React):**
```jsx
const [token, setToken] = useState('');
const [password, setPassword] = useState('');
const navigate = useNavigate();

useEffect(() => {
  const hash = window.location.hash;
  const params = new URLSearchParams(hash.substring(1));
  setToken(params.get('access_token'));
}, []);

const handleSubmit = async (e) => {
  e.preventDefault();

  const response = await fetch('/auth/reset-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      token,
      newPassword: password,
    }),
  });

  if (response.ok) {
    setTimeout(() => navigate('/login'), 3000);
  }
};

return (
  <form onSubmit={handleSubmit}>
    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
    <button>Cambiar</button>
  </form>
);
```

---

## ✅ Checklist

- [ ] Leo `PASSWORD_RECOVERY_FRONTEND_GUIDE.md`
- [ ] Implemento formulario de forgot-password
- [ ] Implemento página de reset-password
- [ ] Agrego rutas en React Router (o tu framework)
- [ ] Pruebo con email real
- [ ] Integro en Login (agregar link "¿Olvidaste tu contraseña?")

---

**¿Dudas? Todo está en PASSWORD_RECOVERY_FRONTEND_GUIDE.md**
