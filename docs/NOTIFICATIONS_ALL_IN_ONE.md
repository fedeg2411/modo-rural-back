# 🔔 Notificaciones - Guía Única (Backend + Frontend)

Esta guía resume **todos los endpoints** y lo que necesita el frontend para integrar la funcionalidad de notificaciones y conteos rápidos.

## Endpoints

### 1) GET `/notifications/counts` (recomendado)
Devuelve **todos** los conteos en una sola llamada.

**Headers**
```
Authorization: Bearer {JWT_TOKEN}
```

**Respuesta**
```json
{
  "pendingContactRequests": 3,
  "acceptedContactRequests": 1,
  "newContacts": 5,
  "unreadMessages": 12,
  "activeConversations": 8,
  "totalListings": 4,
  "associatedCompanies": 2,
  "totalContacts": 14,
  "totalFavorites": 6,
  "lastUpdated": "2025-12-16T14:23:45.123Z"
}
```

### 2) GET `/notifications/pending-requests`
Solo solicitudes de contacto pendientes en tus listings.

**Respuesta**
```json
{ "count": 3 }
```

### 3) GET `/notifications/unread-messages`
Solo mensajes sin leer (mensajes enviados por otros en conversaciones donde participas).

**Respuesta**
```json
{ "count": 12 }
```

### 4) GET `/notifications/new-contacts`
Solo contactos nuevos (últimos 7 días, no bloqueados).

**Respuesta**
```json
{ "count": 5 }
```

## Qué representa cada conteo
- `pendingContactRequests`: solicitudes de contacto con estado `pending` en tus listings.
- `acceptedContactRequests`: solicitudes de contacto con estado `accepted` en tus listings.
- `newContacts`: contactos creados en los últimos 7 días (excluye bloqueados).
- `unreadMessages`: mensajes en tus conversaciones enviados por otros usuarios.
- `activeConversations`: conversaciones donde participas y existe al menos un mensaje.
- `totalListings`: publicaciones (listings) creadas por el usuario.
- `associatedCompanies`: empresas vinculadas al usuario (tabla `users_companies`).
- `totalContacts`: contactos totales (no bloqueados) del usuario.
- `totalFavorites`: favoritos guardados por el usuario.
- `lastUpdated`: timestamp de cálculo de conteos.

## Integración Frontend (React)

### Hook rápido
```typescript
import { useEffect, useState } from 'react';

type Counts = {
  pendingContactRequests: number;
  acceptedContactRequests: number;
  newContacts: number;
  unreadMessages: number;
  activeConversations: number;
  totalListings: number;
  associatedCompanies: number;
  totalContacts: number;
  totalFavorites: number;
  lastUpdated: string;
};

export function useNotificationCounts(token: string, intervalMs = 30000) {
  const [counts, setCounts] = useState<Counts | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchCounts = async () => {
    try {
      const res = await fetch('/notifications/counts', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setCounts(data);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) return;
    fetchCounts();
    const id = setInterval(fetchCounts, intervalMs);
    return () => clearInterval(id);
  }, [token, intervalMs]);

  return { counts, loading, error, refetch: fetchCounts };
}
```

### Ejemplo en Navbar
```tsx
function NavNotifications({ token }: { token: string }) {
  const { counts } = useNotificationCounts(token, 30000);
  const total = (counts?.pendingContactRequests || 0) + (counts?.unreadMessages || 0);

  return (
    <button className="relative">
      🔔
      {total > 0 && <span className="badge">{total > 99 ? '99+' : total}</span>}
    </button>
  );
}
```

### Ejemplo en Tabs (Mi Cuenta)
```tsx
function AccountTabs({ token }: { token: string }) {
  const { counts } = useNotificationCounts(token);
  return (
    <Tabs>
      <Tab label={`Publicaciones (${counts?.totalListings ?? 0})`} />
      <Tab label={`Solicitudes (${counts?.pendingContactRequests ?? 0})`} />
      <Tab label={`Mensajes (${counts?.unreadMessages ?? 0})`} />
      <Tab label={`Contactos (${counts?.totalContacts ?? 0})`} />
      <Tab label={`Favoritos (${counts?.totalFavorites ?? 0})`} />
      <Tab label={`Empresas (${counts?.associatedCompanies ?? 0})`} />
    </Tabs>
  );
}
```

## Requisitos de autenticación
- Todos los endpoints requieren header `Authorization: Bearer {JWT_TOKEN}` (Supabase JWT).
- El usuario se obtiene del claim `sub` del token.

## Notas de UX
- Polling recomendado: cada 30-60 segundos (10-15s si se prioriza mensajes).
- Mostrar `lastUpdated` para indicar frescura de datos.
- Para menor carga, usar `/notifications/counts` y evitar múltiples requests.

## Testing rápido (PowerShell)
```powershell
$BASE = "http://localhost:3010"
$TOKEN = "REEMPLAZA_AQUI"
$H = @{ Authorization = "Bearer $TOKEN" }
Invoke-RestMethod -Uri "$BASE/notifications/counts" -Headers $H -Method Get | ConvertTo-Json
```

## Campos / Tablas usados (referencia)
- `contact_requests` (status pending/accepted)
- `messages` + `conversation_participants`
- `user_contacts` (owner_user_id, is_blocked=false)
- `listings` (user_id)
- `users_companies` (auth_user_id, company_id)
- `listing_favorites` (user_id)

## Listo para el frontend
- Usa `/notifications/counts` para poblar badges en navbar, tabs y dropdowns.
- Usa endpoints individuales si necesitas refrescar solo una sección.
- Copia el hook anterior para integrarlo en React.
