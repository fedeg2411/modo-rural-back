# Guía completa para Frontend: Contacto inmediato (sin aprobaciones)

> Objetivo: al presionar “Contactar”, el usuario debe pasar directo al chat en **un solo paso**, sin aprobaciones ni estados intermedios.

---

## 1) Resumen del nuevo comportamiento
- **Contacto inmediato:** se crea el vínculo y el chat en el mismo request.
- **Sin aprobaciones:** no existe “pendiente / en revisión / aprobada”.
- **Chat listo:** el backend devuelve `conversationId` para abrir la conversación.
- **Contactos mutuos:** ambos usuarios quedan vinculados automáticamente.

---

## 2) Endpoint principal de contacto (nuevo flujo)
### POST /contact-requests
**Requiere autenticación** (token Supabase válido).

### Body (sin cambios)
```json
{
  "listingId": "uuid",
  "requesterName": "opcional",
  "requesterPhone": "string",
  "message": "opcional"
}
```

### Respuesta (200)
```json
{
  "request": {
    "id": "uuid",
    "listingId": "uuid",
    "requesterUserId": "uuid",
    "status": "accepted",
    "actedByUserId": "uuid",
    "actedAt": "ISO",
    "createdAt": "ISO"
  },
  "conversationId": "uuid"
}
```

### Qué hace el backend automáticamente
- Guarda la solicitud como **accepted**.
- Crea **contactos mutuos** entre ambos usuarios.
- Crea o reutiliza una **conversación DM** y devuelve `conversationId`.
- Dispara notificación por email si corresponde (informativo).

---

## 3) Cambios obligatorios en la UI
### 3.1 Botón “Contactar” (flujo único)
1. Enviar `POST /contact-requests`.
2. En la respuesta, usar `conversationId`.
3. Navegar **directo** al chat.

**No debe haber** modal de “esperar aprobación”, ni pantalla de “pendientes”.

### 3.2 Navegación al chat
- Si tu app usa rutas: navegar a `/chat/:conversationId`.
- Si usa tabs/estado interno: abrir la conversación por ID.

### 3.3 Eliminar pantallas antiguas
Eliminar o esconder:
- Bandeja de **solicitudes pendientes**.
- Botones **Aprobar / Rechazar**.
- Badges de “pendientes”.
- Textos como “esperando aprobación”.

---

## 4) Endpoints que ya no se usan
> Si el frontend aún los llama, **romperá** la UX nueva.

- **PATCH** `/contact-requests/:id` → **deshabilitado**.
- UI de **pendientes** → **eliminar completamente**.

---

## 5) Notificaciones / contadores
- `pendingContactRequests` ahora siempre será `0`.
- Si existe un badge “pendientes”, **ocultarlo**.
- Si hay cards de “solicitudes pendientes”, **eliminar**.

---

## 6) Casos borde a contemplar en frontend
### 6.1 Usuario intentando contactarse a sí mismo
- Backend responde error: “No puedes contactarte a ti mismo”.
- UI: mostrar mensaje claro.

### 6.2 Reintento del mismo contacto
- Si ya existe contacto/conversación, el backend devuelve la misma conversación.
- UI: simplemente abrir chat.

### 6.3 Listing no encontrado
- Backend responde 404.
- UI: mostrar error y volver a la vista anterior.

---

## 7) Flujo completo recomendado (UX)
1. Usuario presiona “Contactar”.
2. Frontend muestra loader “Creando chat…”.
3. Backend devuelve `conversationId`.
4. Frontend navega directo a la conversación.
5. Chat abierto con campo de mensaje enfocado.

---

## 8) Recomendaciones de copy/UI
- Botón: **Contactar** → “Contactar y chatear”.
- Mensaje de loading: “Creando conversación…”.
- Sin textos de “pendiente”.

---

## 9) Checklist final
- [ ] El botón “Contactar” usa `POST /contact-requests`.
- [ ] Redirección directa a chat con `conversationId`.
- [ ] Eliminadas pantallas/badges de pendientes.
- [ ] Eliminados botones de aprobar/rechazar.
- [ ] Ajustados contadores de notificaciones.
- [ ] Mensajes de error claros (self-contact, listing inexistente).

---

Si querés, puedo agregar **ejemplos de código** (fetch/axios), o adaptar el flujo a tu framework específico (React/Next/Vue). También puedo revisar el frontend y aplicar los cambios directamente.