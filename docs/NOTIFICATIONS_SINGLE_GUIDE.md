# 📌 Guía Única de Notificaciones y Contadores (Backend + Frontend)

Esta es la **única** referencia que define cómo calcular y mostrar los contadores en el sidebar para el usuario autenticado. Aplícala tal cual para corregir los badges erróneos (contactos, mensajes, últimos vistos, anuncios).

## 1) Principios
- **Siempre filtra por el usuario autenticado** (`authUserId`). Nada global.
- **Mensajes**: mostrar **solo no leídos** (no el total).
- **Contactos**: contar solo los contactos vigentes (no bloqueados) del usuario.
- **Últimos vistos**: contar solo vistas hechas por el usuario actual.
- **Anuncios**: contar solo publicaciones creadas por el usuario actual.

## 2) Tablas y campos relevantes (nombres reales en DB)
- `user_contacts` → `owner_user_id`, `is_blocked`
- `messages` → `conversation_id`, `sender_user_id`, `created_at`
- `conversation_participants` → `conversation_id`, `user_id`, `read_until` (o campo equivalente de última lectura)
- `listing_views` (o tabla de vistas) → `viewer_user_id` (o equivalente), `created_at`
- `listings` → `user_id`

## 3) Definición de cada contador (backend)
### Contactos (badge "Contactos")
```
countContacts = SELECT COUNT(*)
  FROM user_contacts
 WHERE owner_user_id = :authUserId
   AND is_blocked = false;
```
- Si tienes soft-delete, agrega `deleted_at IS NULL`.

### Mensajes (badge "Mensajes") → **SOLO NO LEÍDOS**
Supuesto: `conversation_participants.read_until` (o `last_read_at`) indica hasta dónde leyó el usuario. Si no existe el campo, úsalo cuando se agregue; mientras tanto, usa la aproximación de "no enviados por el usuario" como fallback.

```
-- Versión correcta con read_until
SELECT COUNT(*)
  FROM messages m
  JOIN conversation_participants cp ON cp.conversation_id = m.conversation_id
 WHERE cp.user_id = :authUserId
   AND m.sender_user_id != :authUserId
   AND (cp.read_until IS NULL OR m.created_at > cp.read_until);
```

```
-- Fallback (si no hay read_until): cuenta mensajes no enviados por el usuario
SELECT COUNT(*)
  FROM messages m
  JOIN conversation_participants cp ON cp.conversation_id = m.conversation_id
 WHERE cp.user_id = :authUserId
   AND m.sender_user_id != :authUserId;
```

### Últimos vistos (badge "Últimos vistos")
```
SELECT COUNT(*)
  FROM listing_views v
 WHERE v.viewer_user_id = :authUserId;
```
- Si tienes una tabla distinta para vistas, ajusta el nombre de columna. Si guardas en Redis, primero sincroniza a DB o expone un endpoint que devuelva el conteo por usuario.

### Anuncios (badge "Anuncios")
```
SELECT COUNT(*)
  FROM listings l
 WHERE l.user_id = :authUserId;
```
- No cuentes global; solo los del usuario autenticado.

## 4) Ajustes en `notifications.service.ts` (TypeORM, sugerido)
- `countTotalContacts` ⇒ filtrar `ownerUserId = userId` y `isBlocked = false` (ya está así, mantener).
- `countUnreadMessages` ⇒ actualizar a la versión con `read_until` cuando el campo esté disponible. Evita contar todos los mensajes, solo los no leídos.
- `countActiveConversations` ⇒ ya corregido el join (usar `conversation_id`). Este conteo puede mantenerse, pero recuerda que el badge de "Mensajes" debe ser **no leídos**, no activos.
- `countUserListings` ⇒ ya filtra por `userId`; úsalo para el badge de "Anuncios".
- Agrega un método `countLastViewed` (si no existe) que cuente las vistas del usuario actual.

## 5) Mapeo Backend → Sidebar (Frontend)
| Badge en UI | Endpoint/dato backend recomendado | Nota |
|-------------|-----------------------------------|------|
| Contactos   | `countTotalContacts(userId)`       | usa ownerUserId + no bloqueados |
| Mensajes    | `countUnreadMessages(userId)`      | **solo no leídos** |
| Últimos vistos | `countLastViewed(userId)`       | vistas hechas por el usuario |
| Anuncios    | `countUserListings(userId)`        | publicaciones creadas por el usuario |

## 6) Recomendación de API de notificaciones (una sola respuesta)
Expón un único endpoint (p.ej. `GET /notifications/counts`) que devuelva:
```json
{
  "contacts": 3,
  "messages": 1,        // solo no leídos
  "recentViews": 4,     // últimos vistos del usuario
  "listings": 11,       // anuncios propios
  "updatedAt": "2025-12-16T23:00:00Z"
}
```
El frontend debe consumir este endpoint con el usuario autenticado (token/JWT) y renderizar los badges con esos valores.

## 7) Checklist para que funcione perfecto
- [ ] Todos los conteos filtran por `authUserId`.
- [ ] Mensajes cuentan **solo no leídos**.
- [ ] Últimos vistos usan la tabla de vistas filtrada por usuario.
- [ ] Anuncios usan `listings.user_id = authUserId` (no global).
- [ ] Endpoint único `/notifications/counts` expuesto y consumido en el sidebar.
- [ ] Probar con un usuario con datos mixtos: contactos > 0, mensajes no leídos, vistas recientes y anuncios propios.

## 8) Ejemplo rápido de implementación (TypeORM, pseudo-código)
```ts
async getSidebarCounts(userId: string) {
  const [contacts, messages, views, listings] = await Promise.all([
    this.userContacts.count({ where: { ownerUserId: userId, isBlocked: false } }),
    this.countUnreadMessages(userId), // implementar con read_until cuando esté
    this.listingViews.count({ where: { viewerUserId: userId } }),
    this.listings.count({ where: { userId } }),
  ]);

  return { contacts, messages, recentViews: views, listings };
}
```

Con esto, los badges del sidebar mostrarán los valores correctos y siempre asociados al usuario logueado.
