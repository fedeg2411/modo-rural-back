# 🔔 API de Notificaciones

## Descripción

El endpoint de notificaciones devuelve conteos individuales de diferentes tipos de notificaciones para cada usuario autenticado. Permite al frontend mostrar badges, tabs y dropdowns con información clara sobre las notificaciones pendientes.

## Endpoints

### 1. GET `/notifications/counts` - Obtener todos los conteos

Devuelve un objeto con todos los conteos de notificaciones disponibles.

**Headers requeridos:**
```
Authorization: Bearer {JWT_TOKEN}
```

**Response (200 OK):**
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

**Campos:**
- `pendingContactRequests` (number): Solicitudes de contacto con estado "pending" en tus listings
- `acceptedContactRequests` (number): Solicitudes de contacto con estado "accepted" en tus listings
- `newContacts` (number): Contactos añadidos en los últimos 7 días
- `unreadMessages` (number): Mensajes recibidos en las últimas 24 horas que no son del usuario
- `activeConversations` (number): Conversaciones que tienen al menos 1 mensaje y el usuario es participante
- `lastUpdated` (Date): Timestamp de cuándo se generaron estos conteos

---

### 2. GET `/notifications/pending-requests` - Solicitudes pendientes

Devuelve solo el conteo de solicitudes de contacto pendientes.

**Headers requeridos:**
```
Authorization: Bearer {JWT_TOKEN}
```

**Response (200 OK):**
```json
{
  "count": 3
}
```

**Uso en frontend:**
```javascript
// Mostrar en tab de solicitudes
const response = await fetch('/notifications/pending-requests', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const { count } = await response.json();
// Mostrar badge: "Solicitudes (3)"
```

---

### 3. GET `/notifications/unread-messages` - Mensajes sin leer

Devuelve solo el conteo de mensajes sin leer.

**Headers requeridos:**
```
Authorization: Bearer {JWT_TOKEN}
```

**Response (200 OK):**
```json
{
  "count": 12
}
```

**Uso en frontend:**
```javascript
// Mostrar en tab de mensajes o campana de notificaciones
const response = await fetch('/notifications/unread-messages', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const { count } = await response.json();
// Mostrar badge rojo: "12"
```

---

### 4. GET `/notifications/new-contacts` - Nuevos contactos

Devuelve solo el conteo de nuevos contactos (últimos 7 días).

**Headers requeridos:**
```
Authorization: Bearer {JWT_TOKEN}
```

**Response (200 OK):**
```json
{
  "count": 5
}
```

**Uso en frontend:**
```javascript
// Mostrar en sección de contactos
const response = await fetch('/notifications/new-contacts', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const { count } = await response.json();
// Mostrar badge: "Nuevos (5)"
```

---

## Casos de uso en el frontend

### 1. Dashboard principal
```javascript
// Obtener todos los conteos con una sola llamada
const response = await fetch('/notifications/counts', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const notifications = await response.json();

// Mostrar en cards/badges
<div>
  <Badge label="Solicitudes pendientes" count={notifications.pendingContactRequests} />
  <Badge label="Mensajes" count={notifications.unreadMessages} />
  <Badge label="Nuevos contactos" count={notifications.newContacts} />
</div>
```

### 2. Tabs en mi-cuenta
```javascript
// Actualizar conteos en cada tab
<Tabs>
  <Tab label={`Solicitudes (${counts.pendingContactRequests})`} />
  <Tab label={`Mensajes (${counts.unreadMessages})`} />
  <Tab label={`Contactos (${counts.newContacts})`} />
</Tabs>
```

### 3. Dropdown de notificaciones
```javascript
// Mostrar resumen rápido
<NotificationDropdown>
  <Item icon="📋" label="Solicitudes pendientes" badge={counts.pendingContactRequests} />
  <Item icon="💬" label="Mensajes sin leer" badge={counts.unreadMessages} />
  <Item icon="👥" label="Nuevos contactos" badge={counts.newContacts} />
</NotificationDropdown>
```

---

## Detalles técnicos

### Autenticación
Todos los endpoints requieren autenticación con JWT (token Supabase).

### Errores posibles
- **401 Unauthorized**: Token inválido o expirado
- **500 Internal Server Error**: Error en la base de datos

### Performance
- Los conteos se calculan bajo demanda (no están cacheados)
- Para aplicaciones de alto tráfico, considera implementar Redis caching
- Cada conteo hace una query optimizada a la BD

### Lógica de conteos

#### Solicitudes de contacto pendientes/aceptadas
- Busca listings donde `userId = {user}`
- Cuenta ContactRequests con `status = 'pending'` o `'accepted'`

#### Nuevos contactos
- Busca UserContacts donde `ownerUserId = {user}`
- Filtra por `createdAt >= hace 7 días`
- Excluye contactos bloqueados

#### Mensajes sin leer
- Busca conversaciones donde el usuario es participante
- Cuenta mensajes donde:
  - `senderUserId != {user}` (no fue enviado por el usuario)
  - `createdAt >= hace 24 horas` (mensajes recientes)

#### Conversaciones activas
- Cuenta conversaciones donde:
  - El usuario es participante
  - Hay al menos 1 mensaje

---

## Ejemplo de integración completa

```javascript
import { useEffect, useState } from 'react';

export function NotificationBadges() {
  const [counts, setCounts] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchNotifications() {
      try {
        const response = await fetch('/notifications/counts', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
          }
        });
        const data = await response.json();
        setCounts(data);
      } catch (error) {
        console.error('Error fetching notifications:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchNotifications();
    
    // Actualizar cada 30 segundos
    const interval = setInterval(fetchNotifications, 30000);
    
    return () => clearInterval(interval);
  }, []);

  if (loading || !counts) return <div>Cargando...</div>;

  return (
    <div className="notifications">
      <Badge
        icon="📋"
        label="Solicitudes"
        count={counts.pendingContactRequests}
        color="orange"
      />
      <Badge
        icon="💬"
        label="Mensajes"
        count={counts.unreadMessages}
        color="blue"
      />
      <Badge
        icon="👥"
        label="Contactos"
        count={counts.newContacts}
        color="green"
      />
    </div>
  );
}
```

---

## Notas de implementación

- El campo `lastUpdated` permite que el frontend sepa cuándo fueron calculados los conteos
- Se recomienda actualizar los conteos:
  - Al cargar la página (una vez)
  - Cada 30-60 segundos (interval)
  - Al realizar acciones relevantes (enviar mensaje, aceptar solicitud, etc.)
- Para mejor UX, considera un polling más frecuente en secciones críticas (mensajes) y menos frecuente en secciones menos dinámicas (solicitudes)

