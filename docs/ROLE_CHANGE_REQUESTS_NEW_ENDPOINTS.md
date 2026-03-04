# Endpoints nuevos: Solicitudes de cambio de rol

Este documento describe los endpoints **agregados** para administración de solicitudes de cambio de rol. Todos requieren autenticación con `SupabaseAuthGuard` y rol **administrador**.

Base path: `/role-change-requests`

---

## 1) Cancelar solicitud y volver al rol `usuario`

**PATCH** `/role-change-requests/:id/cancel`

Cancela la solicitud y **revierte el rol del usuario a `usuario`**.

**Params**
- `id` (UUID) — ID de la solicitud.

**Body**
- No requiere body.

**Respuesta (200)**
Devuelve la solicitud actualizada.

**Errores comunes**
- 404: Solicitud no encontrada.
- 400: La solicitud ya fue cancelada.

---

## 2) Cambiar el rol solicitado (solo pendientes)

**PATCH** `/role-change-requests/:id/change-role`

Permite cambiar el rol solicitado **solo si la solicitud está en `pending`**.

**Params**
- `id` (UUID)

**Body**
```json
{
  "role": "usuario_plus"
}
```

**Respuesta (200)**
Devuelve la solicitud actualizada con `requestedRole` modificado.

**Errores comunes**
- 400: Rol inválido / solicitud ya procesada.
- 404: Solicitud no encontrada.

---

## 3) Definir fecha de expiración (auto-cancelación)

**PATCH** `/role-change-requests/:id/expiration`

Asigna una fecha límite para que la solicitud sea auto-cancelada por un proceso programado.

**Params**
- `id` (UUID)

**Body**
```json
{
  "expiresAt": "2026-02-10T23:59:59.000Z"
}
```

**Respuesta (200)**
Devuelve la solicitud actualizada con `expiresAt`.

**Notas para el front**
- `expiresAt` debe ser un **ISO string** válido y **futuro**.
- Este endpoint **solo guarda** la fecha. La auto-cancelación requiere un job/cron en backend que ejecute la cancelación cuando `expiresAt <= now()`.

**Errores comunes**
- 400: `expiresAt` inválido o no futuro / solicitud ya procesada.
- 404: Solicitud no encontrada.
