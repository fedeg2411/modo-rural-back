# 🎨 Guía Visual - Validación y Flujo del Registro

## Diagrama de Flujo del Registro

```
┌─────────────────────────────────────────────────────────────────┐
│                   REGISTRO DE USUARIO                           │
└─────────────────────────────────────────────────────────────────┘

        ┌──────────────────────────────────────┐
        │  Usuario abre formulario de registro  │
        └────────────┬─────────────────────────┘
                     │
                     ▼
        ┌──────────────────────────────────────┐
        │   Completa 6 campos obligatorios:    │
        │   • Email                            │
        │   • Contraseña                       │
        │   • Nombre                           │
        │   • Apellido                         │
        │   • Ubicación                        │
        │   • Teléfono                         │
        └────────────┬─────────────────────────┘
                     │
                     ▼
        ┌──────────────────────────────────────┐
        │   Frontend valida cliente:           │
        │   ✓ No campos vacíos                 │
        │   ✓ Email formato válido             │
        │   ✓ Contraseña >= 8 caracteres       │
        │   ✓ Teléfono básicamente válido      │
        └────────────┬─────────────────────────┘
                     │
        ┌────────────▼─────────────────┐
        │ ¿Pasa validación cliente?    │
        └────────────┬─────────────────┘
                     │
          ┌──────────┴──────────┐
          │                     │
      ❌ NO                   ✅ SÍ
          │                     │
          ▼                     ▼
    Mostrar errores      POST /register
    específicos          (enviar datos)
                              │
                              ▼
                     ┌──────────────────────────┐
                     │  Backend valida TODO:    │
                     │  ✓ Email válido + único  │
                     │  ✓ Contraseña >= 8       │
                     │  ✓ Teléfono uruguayo     │
                     │  ✓ Formatea: +598...     │
                     │  ✓ Crea usuario Auth     │
                     │  ✓ Crea en BD            │
                     └──────────┬───────────────┘
                                │
                    ┌───────────┴───────────┐
                    │                       │
            ❌ Error (400)          ✅ Éxito (201)
                    │                       │
                    ▼                       ▼
        Mostrar mensaje de error   Guardar datos usuario
                    │                       │
                    │                       ▼
                    │            Redirigir a /login
                    │                       │
                    └───────────┬───────────┘
                                │
                                ▼
                        Fin del flujo
```

---

## Estadísticas de Validación de Teléfono

```
Input del Usuario        Validación          Almacenamiento
─────────────────────────────────────────────────────────────

912345678        ──────► ✓ Válido    ──────► +598912345678
0912345678       ──────► ✓ Válido    ──────► +598912345678
598912345678     ──────► ✓ Válido    ──────► +598912345678
+598912345678    ──────► ✓ Válido    ──────► +598912345678
+598 9 1234 5678 ──────► ✓ Válido    ──────► +598912345678
(598) 912 345678 ──────► ✓ Válido    ──────► +598912345678
227776655        ──────► ✓ Válido    ──────► +598227776655
474123456        ──────► ✓ Válido    ──────► +598474123456
123456789        ──────► ❌ Inválido
91234567         ──────► ❌ Inválido
9123456789       ──────► ❌ Inválido
+549912345678    ──────► ❌ Inválido (Argentina)
```

---

## Mensajes de Error por Campo

```
┌─────────────────────────────────────────────────────────────┐
│                      CAMPO: EMAIL                           │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Error: Email Vacío                                        │
│  Mensaje: "El email es obligatorio"                        │
│  Color: 🔴 Rojo                                            │
│                                                             │
│  Error: Email Inválido                                     │
│  Mensaje: "El email debe ser válido (ej: usuario@...)      │
│  Color: 🔴 Rojo                                            │
│                                                             │
│  Error: Email Duplicado (409)                              │
│  Mensaje: "El email ya está registrado. Intenta            │
│            iniciar sesión o usa recuperación"              │
│  Color: 🔴 Rojo                                            │
│                                                             │
│  Éxito: Email Válido                                       │
│  Indicador: ✓ Check verde                                  │
│  Color: 🟢 Verde                                           │
│                                                             │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                   CAMPO: CONTRASEÑA                         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Error: Vacía                                              │
│  Mensaje: "La contraseña es obligatoria"                   │
│  Color: 🔴 Rojo                                            │
│                                                             │
│  Error: Muy Corta (< 8 caracteres)                         │
│  Mensaje: "La contraseña debe tener al menos               │
│            8 caracteres"                                   │
│  Color: 🔴 Rojo                                            │
│  Indicador: "Caracteres: 5/8" (en rojo)                   │
│                                                             │
│  Advertencia: Débil (< 12 caracteres)                      │
│  Indicador: "Contraseña débil" (barra amarilla)            │
│  Color: 🟡 Amarillo                                        │
│                                                             │
│  Advertencia: Media (12-16 caracteres)                     │
│  Indicador: "Contraseña media" (barra naranja)             │
│  Color: 🟠 Naranja                                         │
│                                                             │
│  Éxito: Fuerte (> 16 caracteres)                           │
│  Indicador: "Contraseña fuerte" (barra verde)              │
│  Color: 🟢 Verde                                           │
│                                                             │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                   CAMPO: TELÉFONO                           │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Error: Vacío                                              │
│  Mensaje: "El teléfono es obligatorio"                     │
│  Color: 🔴 Rojo                                            │
│                                                             │
│  Error: No es Uruguayo                                     │
│  Mensaje: "El teléfono debe ser un número uruguayo         │
│            válido. Formatos aceptados:                     │
│            +598912345678, 912345678,                       │
│            0912345678, 598 9 1234 5678"                    │
│  Color: 🔴 Rojo                                            │
│                                                             │
│  Advertencia: Formato No Estándar                          │
│  Mensaje: "✓ Se formateará como: +598912345678"            │
│  Color: 🟡 Amarillo                                        │
│                                                             │
│  Éxito: Teléfono Válido                                    │
│  Indicador: ✓ Check verde + "Número válido"                │
│  Mostrar: "Se guardará como: +598912345678"                │
│  Color: 🟢 Verde                                           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Estados Visuales del Formulario

### Estado: Vacío
```
┌─────────────────────────────────────────┐
│  CREAR CUENTA                          │
├─────────────────────────────────────────┤
│                                        │
│  Email *                               │
│  [_________________________________]   │
│                                        │
│  Contraseña *                          │
│  [_________________________________]   │
│                                        │
│  Nombre *                              │
│  [_________________________________]   │
│                                        │
│  Apellido *                            │
│  [_________________________________]   │
│                                        │
│  Ubicación *                           │
│  [_________________________________]   │
│                                        │
│  Teléfono *                            │
│  [_________________________________]   │
│  💡 Ejemplos: 912345678 o +598 9 1234  │
│                                        │
│  [      CREAR CUENTA       ]           │
│  (botón habilitado)                    │
│                                        │
│  ¿Ya tienes cuenta? Inicia sesión aquí │
│                                        │
└─────────────────────────────────────────┘
```

### Estado: Completando (Con Errores)
```
┌─────────────────────────────────────────┐
│  CREAR CUENTA                          │
├─────────────────────────────────────────┤
│                                        │
│  Email *                               │
│  [juan@example.com____________]        │
│  ✓ Email válido                        │
│                                        │
│  Contraseña *                          │
│  [****] ⚠️ Muy corta (5/8)              │
│  ❌ La contraseña debe tener al menos   │
│     8 caracteres                       │
│                                        │
│  Nombre *                              │
│  [Juan_____________________]           │
│  ✓ Campo completado                    │
│                                        │
│  Apellido *                            │
│  [________________________]             │
│  ❌ El apellido es obligatorio          │
│                                        │
│  Ubicación *                           │
│  [Montevideo_______________]           │
│  ✓ Campo completado                    │
│                                        │
│  Teléfono *                            │
│  [912345678________________]           │
│  💡 Se guardará como: +598912345678     │
│                                        │
│  [    CREAR CUENTA (DESHABILITADO)]    │
│  (porque hay errores)                  │
│                                        │
└─────────────────────────────────────────┘
```

### Estado: Enviando
```
┌─────────────────────────────────────────┐
│  CREAR CUENTA                          │
├─────────────────────────────────────────┤
│                                        │
│  Email *                               │
│  [juan@example.com____________] 🔒     │
│  ✓ Email válido                        │
│                                        │
│  Contraseña *                          │
│  [**********] 🔒                       │
│  ✓ Contraseña fuerte                   │
│                                        │
│  Nombre *                              │
│  [Juan_____________________] 🔒        │
│  ✓ Campo completado                    │
│                                        │
│  Apellido *                            │
│  [Pérez_____________________] 🔒       │
│  ✓ Campo completado                    │
│                                        │
│  Ubicación *                           │
│  [Montevideo_______________] 🔒        │
│  ✓ Campo completado                    │
│                                        │
│  Teléfono *                            │
│  [912345678________________] 🔒        │
│  ✓ Teléfono válido                     │
│                                        │
│  ⏳  REGISTRANDO...                     │
│      (Spinner/Loading)                  │
│                                        │
│  ¿Ya tienes cuenta? Inicia sesión aquí │
│                                        │
└─────────────────────────────────────────┘
```

### Estado: Éxito (Registro Completado)
```
┌─────────────────────────────────────────┐
│  ✅ REGISTRO EXITOSO                    │
├─────────────────────────────────────────┤
│                                        │
│         ✓ ¡Bienvenido, Juan!           │
│                                        │
│  Se envió un email de confirmación a:  │
│  juan@example.com                      │
│                                        │
│  Redirigiendo a inicio de sesión...    │
│                                        │
│  [ ▓▓▓▓▓░░░░░░░░ ] 50%                  │
│                                        │
└─────────────────────────────────────────┘
```

---

## Matriz de Validación de Teléfono

```
Primer Dígito  Tipo Teléfono          Válido?  Ejemplo
─────────────────────────────────────────────────────────
0              Formato Local (0)      ⚠️       0912345678
2              Fijo Montevideo        ✅       227776655
3              Futuro                 ❌       312345678
4              Fijo Interior           ✅       474123456
5              Futuro                 ❌       512345678
6              Futuro                 ❌       612345678
7              Futuro                 ❌       712345678
8              Futuro                 ❌       812345678
9              Celular                ✅       912345678
1              Futuro/Invalid          ❌       112345678
```

---

## Guía de Estilos para Mensajes

```css
/* Error - Campo requerido */
.error-required {
  color: #d32f2f;        /* Rojo oscuro */
  background: #ffebee;   /* Rojo muy claro */
  border-left: 4px solid #d32f2f;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 14px;
  margin-top: 8px;
}
/* Ej: "El email es obligatorio" */

/* Error - Validación fallida */
.error-validation {
  color: #c62828;        /* Rojo más oscuro */
  background: #ffcdd2;   /* Rojo más claro */
  border-left: 4px solid #c62828;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 14px;
  margin-top: 8px;
}
/* Ej: "El email debe ser válido" */

/* Error - Conflicto (Email duplicado) */
.error-conflict {
  color: #b71c1c;        /* Rojo muy oscuro */
  background: #ffcdd2;   /* Rojo más claro */
  border-left: 4px solid #b71c1c;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 14px;
  margin-top: 8px;
}
/* Ej: "El email ya está registrado" */

/* Éxito - Campo válido */
.success {
  color: #388e3c;        /* Verde oscuro */
  background: #e8f5e9;   /* Verde muy claro */
  border-left: 4px solid #388e3c;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 14px;
  margin-top: 8px;
}
/* Ej: "✓ Email válido" */

/* Advertencia - Información útil */
.warning {
  color: #f57f17;        /* Naranja oscuro */
  background: #fff3e0;   /* Naranja muy claro */
  border-left: 4px solid #f57f17;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 14px;
  margin-top: 8px;
}
/* Ej: "Se formateará como: +598912345678" */

/* Info - Instrucción */
.info {
  color: #1976d2;        /* Azul */
  background: #e3f2fd;   /* Azul muy claro */
  border-left: 4px solid #1976d2;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 14px;
  margin-top: 8px;
}
/* Ej: "Ejemplo: 912345678 o +598 9 1234 5678" */
```

---

## Comportamiento Esperado por Campo

### Email
```
Mientras escribe:
• Valida formato de email
• Muestra ✓ si es válido
• Muestra ❌ si es inválido

Al dejar el campo (blur):
• Verifica si el email ya existe (consultando servidor)
• Si existe: Muestra "Email ya registrado"
• Si no existe: Muestra "✓ Email disponible"

Al enviar:
• Backend verifica nuevamente por seguridad
• Si falla: Error 409 Conflict
```

### Teléfono
```
Mientras escribe:
• Detecta automáticamente formato
• Limpia espacios/guiones mentalmente
• Muestra preview del formato final

Ejemplo:
Entrada: "598  912  345  678"
Visualización: "Se guardará como: +598912345678"

Al dejar el campo (blur):
• Valida que sea número uruguayo
• Si falla: Muestra "Número uruguayo inválido"
• Si válida: Muestra "✓ Teléfono válido"

Al enviar:
• Backend formatea definitivamente
• En BD se guarda: +598912345678
```

---

## Checklist Visual para Desarrollador

```
☐ Campo Email
  ☐ Muestra error si está vacío
  ☐ Muestra error si formato es inválido
  ☐ Muestra error si email ya existe (409)
  ☐ Muestra ✓ si es válido

☐ Campo Contraseña
  ☐ Muestra error si está vacío
  ☐ Muestra contador de caracteres
  ☐ Muestra indicador de fuerza (débil/media/fuerte)
  ☐ Muestra error si < 8 caracteres

☐ Campo Nombre
  ☐ Muestra error si está vacío
  ☐ Muestra ✓ si está completo

☐ Campo Apellido
  ☐ Muestra error si está vacío
  ☐ Muestra ✓ si está completo

☐ Campo Ubicación
  ☐ Muestra error si está vacío
  ☐ Muestra ✓ si está completo

☐ Campo Teléfono
  ☐ Muestra error si está vacío
  ☐ Muestra error si no es uruguayo
  ☐ Muestra preview del formato (+598...)
  ☐ Acepta múltiples formatos de entrada
  ☐ Muestra ✓ si es válido

☐ Botón Envío
  ☐ Deshabilitado si hay errores
  ☐ Habilitado si todos los campos son válidos
  ☐ Muestra "Registrando..." durante envío
  ☐ Deshabilita campos durante envío

☐ Manejo de Errores
  ☐ Muestra errores específicos del servidor
  ☐ Maneja 400 (validación fallida)
  ☐ Maneja 409 (email duplicado)
  ☐ Maneja 500 (error servidor)
  ☐ Permite reintentar

☐ Éxito
  ☐ Redirige a login automáticamente
  ☐ Muestra mensaje de confirmación
  ☐ Limpia formulario
```

---

**Versión**: 1.0.0 | **Última Actualización**: 26 Dic 2025
