# 🔔 Guía Rápida - API de Notificaciones

## ⚡ Start aquí (2 minutos)

### Endpoint principal

```bash
GET /notifications/counts
Header: Authorization: Bearer {TOKEN}
```

### Respuesta

```json
{
  "pendingContactRequests": 3,
  "acceptedContactRequests": 1,
  "newContacts": 5,
  "unreadMessages": 12,
  "activeConversations": 8,
  "lastUpdated": "2025-12-16T10:30:45.123Z"
}
```

---

## 📝 Ejemplos de uso

### 1. JavaScript/Fetch

```javascript
const token = localStorage.getItem('auth_token');

// Opción 1: Obtener todos los conteos
const response = await fetch('/notifications/counts', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const counts = await response.json();
console.log(`Tienes ${counts.unreadMessages} mensajes sin leer`);

// Opción 2: Obtener solo un conteo específico
const msgResponse = await fetch('/notifications/unread-messages', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const { count } = await msgResponse.json();
console.log(`${count} mensajes nuevos`);
```

### 2. React

```typescript
import { useState, useEffect } from 'react';

function NotificationBadges() {
  const [counts, setCounts] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    
    fetch('/notifications/counts', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(setCounts);
  }, []);

  if (!counts) return <div>Cargando...</div>;

  return (
    <div>
      <span>📋 {counts.pendingContactRequests}</span>
      <span>💬 {counts.unreadMessages}</span>
      <span>👥 {counts.newContacts}</span>
    </div>
  );
}
```

### 3. Python

```python
import requests

TOKEN = "your_jwt_token"
headers = {"Authorization": f"Bearer {TOKEN}"}

response = requests.get(
    "http://localhost:3010/notifications/counts",
    headers=headers
)

counts = response.json()
print(f"Mensajes: {counts['unreadMessages']}")
print(f"Solicitudes: {counts['pendingContactRequests']}")
```

### 4. cURL

```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3010/notifications/counts

# Respuesta:
# {"pendingContactRequests":3,"unreadMessages":12,...}
```

---

## 🎯 Casos de uso prácticos

### A. Mostrar en navbar

```html
<button>
  🔔 Notificaciones
  <span class="badge" id="notification-count">0</span>
</button>

<script>
  const totalNotifications = 
    counts.pendingContactRequests + 
    counts.unreadMessages + 
    counts.newContacts;
  
  document.getElementById('notification-count').textContent = 
    totalNotifications;
</script>
```

### B. Actualizar cada 30 segundos

```javascript
async function updateNotifications() {
  const token = localStorage.getItem('auth_token');
  const response = await fetch('/notifications/counts', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const counts = await response.json();
  
  // Actualizar UI
  updateBadges(counts);
  updateTabs(counts);
}

// Ejecutar inmediatamente
updateNotifications();

// Y luego cada 30 segundos
setInterval(updateNotifications, 30000);
```

### C. Mostrar en tabs

```html
<div class="tabs">
  <button>Solicitudes 
    <span>(${counts.pendingContactRequests})</span>
  </button>
  <button>Mensajes 
    <span>(${counts.unreadMessages})</span>
  </button>
  <button>Contactos 
    <span>(${counts.newContacts})</span>
  </button>
</div>
```

### D. Dropdown flotante

```html
<div class="notification-dropdown">
  <div class="item">
    <span>📋 Solicitudes</span>
    <span class="badge">${counts.pendingContactRequests}</span>
  </div>
  <div class="item">
    <span>💬 Mensajes</span>
    <span class="badge">${counts.unreadMessages}</span>
  </div>
  <div class="item">
    <span>👥 Contactos</span>
    <span class="badge">${counts.newContacts}</span>
  </div>
</div>
```

---

## 4️⃣ Endpoints disponibles

| Endpoint | Respuesta |
|----------|-----------|
| `GET /notifications/counts` | Todos los conteos |
| `GET /notifications/pending-requests` | Solo `{ count: 3 }` |
| `GET /notifications/unread-messages` | Solo `{ count: 12 }` |
| `GET /notifications/new-contacts` | Solo `{ count: 5 }` |

---

## 🔒 Autenticación requerida

Todos los endpoints necesitan token JWT en el header:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Sin token → Error 401 Unauthorized

---

## 💡 Tips

1. **Primero usar `/counts`**: Si necesitas varios conteos, usa este endpoint (una sola llamada)
2. **Después usar individuales**: Si necesitas actualizar frecuentemente solo uno (ej: mensajes), usa el endpoint específico
3. **Frecuencia de polling**: 30-60 segundos es ideal (10-15 segundos para mensajes)
4. **Cachear localmente**: Guarda los conteos en state/store para evitar renderizados sin razón

---

## 🐛 Solución de problemas

### Error 401 Unauthorized
```
Token inválido o expirado
→ Obtener nuevo token de Supabase Auth
```

### Error 500 Internal Server Error
```
Error en la base de datos
→ Verificar que PostgreSQL está disponible
→ Verificar logs del servidor
```

### Conteos incorrectos
```
→ Ejecutar: npm run build
→ Reiniciar servidor: npm run start:dev
→ Verificar datos en base de datos
```

---

## 📚 Documentación completa

- **API completa**: Ver `docs/NOTIFICATIONS_API.md`
- **Frontend React**: Ver `docs/NOTIFICATIONS_FRONTEND_IMPLEMENTATION.md`
- **Resumen técnico**: Ver `docs/NOTIFICATIONS_IMPLEMENTATION_SUMMARY.md`

---

**¡Listo para usar! 🚀**

