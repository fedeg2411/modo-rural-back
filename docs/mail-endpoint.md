# Endpoint para Solicitud de Publicidad por Email

Este endpoint permite enviar una solicitud de publicidad desde el frontend, enviando un email al equipo correspondiente.

---

## Endpoint

**URL:**  
`POST /email/send`

**Headers:**  
`Authorization: Bearer <token>` (requiere usuario autenticado)

**Body (JSON):**
```json
{
  "target": "ventas",                // Canal SMTP configurado (puede ser "ventas", "notificaciones", etc.)
  "to": "publicidad@tudominio.com",  // Email destino (puedes poner el del equipo de publicidad)
  "subject": "Solicitud de Publicidad",
  "html": "<p>Hola, quiero solicitar publicidad para mi empresa.<br>Nombre: Juan Pérez<br>Email: juan@ejemplo.com<br>Teléfono: 099123456<br>Mensaje: Quiero información sobre los planes de anuncios.</p>"
}
```

---

## Ejemplo en Frontend (fetch)

```typescript
await fetch('/api/email/send', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}` // token JWT del usuario
  },
  body: JSON.stringify({
    target: 'ventas',
    to: 'publicidad@tudominio.com',
    subject: 'Solicitud de Publicidad',
    html: `
      <p>
        Hola, quiero solicitar publicidad para mi empresa.<br>
        Nombre: Juan Pérez<br>
        Email: juan@ejemplo.com<br>
        Teléfono: 099123456<br>
        Mensaje: Quiero información sobre los planes de anuncios.
      </p>
    `
  })
});
```

---

## Respuesta Exitosa

```json
{
  "success": true,
  "messageId": "abc123",
  "target": "ventas",
  "to": "publicidad@tudominio.com"
}
```

---

Puedes personalizar el HTML y los campos según lo que necesites mostrar en el email. El endpoint es flexible y sirve para cualquier tipo de solicitud.
