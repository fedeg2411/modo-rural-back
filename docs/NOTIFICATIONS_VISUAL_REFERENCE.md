# 🔔 Notificaciones API - Referencia Visual

## 📍 Localización de archivos

```
Backend (NestJS)
└── src/notifications/
    ├── notifications.controller.ts     🟢 GET /notifications/*
    ├── notifications.service.ts        🟡 Lógica de conteos
    ├── notifications.module.ts         🔵 Módulo DI
    └── dto/
        └── notifications-response.dto.ts 📦 Tipos TypeScript

Documentación
└── docs/
    ├── NOTIFICATIONS_API.md                    📄 Referencia API
    ├── NOTIFICATIONS_QUICK_START.md            📄 Guía rápida
    ├── NOTIFICATIONS_FRONTEND_IMPLEMENTATION.md 📄 React + hooks
    └── NOTIFICATIONS_IMPLEMENTATION_SUMMARY.md  📄 Técnico

Testing
└── scripts/
    └── test-notifications-endpoint.ps1         🧪 PowerShell test

Root
└── NOTIFICATIONS_READY.md                      ✅ Resumen final
```

---

## 🔄 Flujo de datos

```
┌─────────────────────────────────────────────────────────┐
│                    USUARIO AUTENTICADO                  │
│                  (Token JWT en Header)                  │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
        ┌────────────────────────────┐
        │  GET /notifications/counts │
        │  (o endpoints individuales)│
        └────────────┬───────────────┘
                     │
        ┌────────────▼──────────────────┐
        │  SupabaseAuthGuard            │
        │  - Verifica JWT              │
        │  - Extrae userId (sub)       │
        └────────────┬──────────────────┘
                     │
        ┌────────────▼──────────────────┐
        │  NotificationsController     │
        │  - Valida user               │
        │  - Llamada al service        │
        └────────────┬──────────────────┘
                     │
        ┌────────────▼──────────────────────────────┐
        │  NotificationsService                    │
        │  ┌──────────────────────────────────────┐│
        │  │ countPendingRequests()             ││
        │  │ countAcceptedRequests()            ││
        │  │ countNewContacts()                 ││
        │  │ countUnreadMessages()              ││
        │  │ countActiveConversations()         ││
        │  └──────────────────────────────────────┘│
        └────────────┬──────────────────────────────┘
                     │
    ┌────────────────┼────────────────┐
    ▼                ▼                ▼
┌──────────┐  ┌──────────┐  ┌──────────┐
│ Contact  │  │ Messages │  │   User   │
│ Requests │  │ & Convos │  │ Contacts │
│   DB     │  │    DB    │  │    DB    │
└────┬─────┘  └────┬─────┘  └────┬─────┘
     │             │             │
     └─────────────┼─────────────┘
                   │
                   ▼
        ┌──────────────────────┐
        │ Respuesta JSON:      │
        │ {                    │
        │   pending: 3,        │
        │   accepted: 1,       │
        │   newContacts: 5,    │
        │   unread: 12,        │
        │   conversations: 8   │
        │ }                    │
        └──────────┬───────────┘
                   │
                   ▼
        ┌──────────────────────┐
        │   Frontend React     │
        │ - Mostrar badges     │
        │ - Actualizar tabs    │
        │ - Dropdowns          │
        └──────────────────────┘
```

---

## 📊 Endpoints disponibles

### Endpoint 1: Todos los conteos (Recomendado)
```
GET /notifications/counts
├─ pendingContactRequests   (number)
├─ acceptedContactRequests  (number)
├─ newContacts              (number)
├─ unreadMessages           (number)
├─ activeConversations      (number)
└─ lastUpdated              (Date)
```

### Endpoints individuales (Optimizados)
```
GET /notifications/pending-requests    → { count: 3 }
GET /notifications/unread-messages     → { count: 12 }
GET /notifications/new-contacts        → { count: 5 }
```

---

## 🔐 Autenticación

```
Todo endpoint requiere:

Header:
  Authorization: Bearer {JWT_TOKEN}

Extrae de token:
  userId = token.sub (claim estándar Supabase)
```

---

## 📈 Queries de base de datos

### 1. Solicitudes pendientes
```sql
SELECT COUNT(*)
FROM contact_requests cr
INNER JOIN listings l ON l.id = cr.listing_id
WHERE l.user_id = $1 AND cr.status = 'pending'
```

### 2. Nuevos contactos
```sql
SELECT COUNT(*)
FROM user_contacts
WHERE owner_user_id = $1
  AND created_at >= NOW() - INTERVAL '7 days'
  AND is_blocked = false
```

### 3. Mensajes sin leer (últimas 24h)
```sql
SELECT COUNT(*)
FROM messages m
WHERE m.conversation_id IN (
  SELECT conversation_id FROM conversation_participants 
  WHERE user_id = $1
)
AND m.sender_user_id != $1
AND m.created_at >= NOW() - INTERVAL '1 day'
```

### 4. Conversaciones activas
```sql
SELECT COUNT(DISTINCT cp.conversation_id)
FROM conversation_participants cp
WHERE cp.user_id = $1
  AND EXISTS (
    SELECT 1 FROM messages m 
    WHERE m.conversation_id = cp.conversation_id
  )
```

---

## 🎯 Casos de uso por componente

```
┌─────────────────────────────────────────────────────┐
│                      NAVBAR                         │
├─────────────────────────────────────────────────────┤
│  🔔 Notificaciones (3)                              │
│     └─ Usa: pendingContactRequests + unreadMessages │
└─────────────────────────────────────────────────────┘

┌──────────────────────────────────────┐
│         DROPDOWN FLOTANTE            │
├──────────────────────────────────────┤
│  📋 Solicitudes       (3)            │
│  💬 Mensajes          (12)           │
│  👥 Contactos         (5)            │
│  🔗 Conversaciones    (8)            │
│                                      │
│  ⌛ Actualizado hace 30s             │
└──────────────────────────────────────┘

┌───────────────────────────────────────────┐
│              MI-CUENTA TABS               │
├───────────────────────────────────────────┤
│ [Perfil]  [📋 Solicitudes (3)]            │
│ [💬 Mensajes (12)]  [👥 Contactos (5)]    │
│ [Favoritos]                               │
└───────────────────────────────────────────┘
```

---

## ⚡ Integración rápida (copy-paste ready)

### React Hook
```typescript
// Paso 1: Copiar en hooks/useNotifications.ts
// (Está en NOTIFICATIONS_FRONTEND_IMPLEMENTATION.md)

// Paso 2: Usar en componente
import { useNotifications } from '../hooks/useNotifications';

const { counts, loading } = useNotifications(token);

// Paso 3: Mostrar
<div>
  {!loading && counts && (
    <>
      <Badge label="Solicitudes" count={counts.pendingContactRequests} />
      <Badge label="Mensajes" count={counts.unreadMessages} />
      <Badge label="Contactos" count={counts.newContacts} />
    </>
  )}
</div>
```

### Polling automático
```javascript
// Actualizar cada 30 segundos
setInterval(async () => {
  const response = await fetch('/notifications/counts', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const counts = await response.json();
  updateUI(counts);
}, 30000);
```

---

## 🔄 Estados posibles

```
✅ SUCCESS (200)
└─ Todos los conteos disponibles

⚠️  UNAUTHORIZED (401)
└─ Token inválido o expirado
   Solución: Obtener nuevo token

❌ ERROR (500)
└─ Error en base de datos
   Solución: Verificar logs del servidor
```

---

## 📊 Ejemplo de respuesta completa

```json
{
  "pendingContactRequests": 3,
  "acceptedContactRequests": 1,
  "newContacts": 5,
  "unreadMessages": 12,
  "activeConversations": 8,
  "lastUpdated": "2025-12-16T14:23:45.123Z"
}
```

**Interpretación:**
- El usuario tiene 3 solicitudes de contacto pendientes en sus listings
- Tiene 1 solicitud que fue aceptada
- Se agregaron 5 contactos nuevos en los últimos 7 días
- Hay 12 mensajes sin leer de las últimas 24 horas
- Participa en 8 conversaciones que tienen al menos 1 mensaje
- Los conteos se calcularon hace pocos segundos

---

## 🧪 Testing manual

### Paso 1: Obtener token JWT
```javascript
// Login en Supabase Auth
const { data } = await supabase.auth.signInWithPassword({
  email: 'test@example.com',
  password: 'password'
});
const token = data.session.access_token;
```

### Paso 2: Llamar endpoint
```bash
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3010/notifications/counts
```

### Paso 3: Verificar respuesta
```json
// Debería devolver JSON con los 5 conteos
```

---

## 📚 Documentación por rol

### Para Frontend Developers
1. Leer: `NOTIFICATIONS_QUICK_START.md` (2 min)
2. Leer: `NOTIFICATIONS_FRONTEND_IMPLEMENTATION.md` (30 min)
3. Copiar: Hook y componentes
4. Integrar: En navbar, tabs, dropdowns

### Para Backend Developers
1. Leer: `NOTIFICATIONS_IMPLEMENTATION_SUMMARY.md` (técnico)
2. Explorar: `src/notifications/` (código)
3. Entender: Queries y lógica de conteos
4. Extender: Agregar más tipos de notificaciones

### Para DevOps/QA
1. Leer: `NOTIFICATIONS_API.md` (referencia)
2. Ejecutar: `scripts/test-notifications-endpoint.ps1`
3. Verificar: Que todos los endpoints funcionan
4. Monitorear: Logs del servidor

---

## ✨ Performance

| Métrica | Valor |
|---------|-------|
| Queries por endpoint | 5 (en paralelo) |
| Tiempo estimado | < 100ms |
| Cache | Sin cache (bajo demanda) |
| Índices | Recomendados para tablas grandes |

---

## 🚀 Deployment checklist

- [ ] Build compila sin errores: `npm run build`
- [ ] Módulo agregado a app.module.ts
- [ ] Servidor inicia correctamente: `npm run start`
- [ ] Autenticación Supabase configurada
- [ ] Base de datos PostgreSQL disponible
- [ ] Endpoints responden con datos correctos
- [ ] Frontend integrado y probado
- [ ] Polling actualiza correctamente

---

**Referencia rápida completada ✅**

