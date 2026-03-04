# Resumen de Cambios - Ads System Migration

## Problemas Resueltos

### 1. **Error: column AdSlot.tabs does not exist**
- **Causa**: La entidad TypeORM `AdSlot` esperaba una columna `tabs` que no existe en la tabla `ad_slots` de la base de datos.
- **Solución**:
  - Modificada la entidad `AdSlot` para marcar `tabs` como `nullable`.
  - Creada migración SQL `20251211_ads_migration_add_ad_ubication_and_ad_slot_ads.sql` que:
    - Agrega columna `ad_ubication` a `ad_slots` (solo metadatos, no data).
    - Crea tabla completa `ad_slot_ads` (nueva tabla para almacenar anuncios reales).
    - Agrega índices de performance.

### 2. **Error: invalid input syntax for type uuid: "admin"**
- **Causa**: Las rutas `/ads/admin/:id/pause` y `/ads/admin/:id/resume` conflictaban con `/ads/admin/requests/:id/review`, causando que `requests` fuera interpretado como `:id`.
- **Solución**:
  - Renombradas las rutas a `/ads/admin/requests/:id/pause` y `/ads/admin/requests/:id/resume`.
  - NestJS maneja primero las rutas más específicas (con `requests`) antes que las genéricas (`:id`).

## Cambios de Código

### Entidades
- **`src/entities/ad-slot.entity.ts`**: `tabs` ahora es `nullable` (columna puede no existir).
- **`src/entities/ad-slot-ad.entity.ts`**: Ya existía, mapea la nueva tabla `ad_slot_ads`.

### Controladores
- **`src/ads/ads.controller.ts`**:
  - `@Post('admin/requests/:id/pause')` (antes: `admin/:id/pause`)
  - `@Post('admin/requests/:id/resume')` (antes: `admin/:id/resume`)

### Documentación de Endpoints
- **`ads-endpoints-detailed.json`**: Actualizado con rutas nuevas y modelo completo de `ad_slot_ads`.
- **`ads-endpoints.json`**: Reescrito completamente con modelo comprimido pero completo.

## Próximos Pasos

### 1. Ejecutar la Migración SQL
Conecta a tu base de datos PostgreSQL y ejecuta:
```sql
\i scripts/sql/20251211_ads_migration_add_ad_ubication_and_ad_slot_ads.sql
```

O usando `psql`:
```bash
psql -h your-host -U your-user -d your-db -f scripts/sql/20251211_ads_migration_add_ad_ubication_and_ad_slot_ads.sql
```

### 2. Reiniciar el Servidor NestJS
```bash
npm run start:dev
```
O si está en ejecución, presionar `Ctrl+C` y ejecutar de nuevo.

### 3. Probar Endpoints
- **Listar slots**: `GET /ad-slots`
- **Crear solicitud**: `POST /ads/requests` (requiere auth)
- **Ver solicitudes propias**: `GET /ads/requests/own` (requiere auth)
- **Admin listar**: `GET /ads/admin/requests?status=pending` (requiere admin)
- **Admin revisar**: `POST /ads/admin/requests/:id/review` (requiere admin)
- **Admin pausar**: `POST /ads/admin/requests/:id/pause` (requiere admin)
- **Admin reanudar**: `POST /ads/admin/requests/:id/resume` (requiere admin)

## Estructura de ad_slot_ads

```typescript
{
  id: uuid,                          // ID único del anuncio
  slot_key: text,                    // Referencia a ad_slots.key
  requester_user_id: uuid,           // Usuario que solicita
  company_id: uuid (opcional),       // Empresa asociada
  listing_id: uuid (opcional),       // Listing asociado
  tabs: JSONB,                       // Array de [{ tab_key, image_url, click_url }]
  duration_ms: integer,              // Duración en ms
  view_probability: integer,         // Probabilidad (100 = siempre)
  status: text,                      // 'pending' | 'accepted' | 'rejected'
  is_active: boolean,                // Si está activo para renderizar
  impressions_count: bigint,         // Contador de impresiones
  clicks_count: bigint,              // Contador de clics
  created_at: timestamptz,
  updated_at: timestamptz
}
```

## Límites por Rol (role_limits)

- `max_ads_requests`: Máximo de solicitudes PENDIENTES por usuario (default: 3)
- `max_ads_active`: Máximo de anuncios ACTIVOS por usuario (default: 5)

El backend valida automáticamente:
- En `POST /ads/requests`: bloquea si `count(status='pending') >= max_ads_requests`
- En `POST /ads/admin/requests/:id/review` (accept): bloquea si `count(status='accepted' AND is_active=true) >= max_ads_active`

## Archivos Modificados

1. `src/ads/ads.controller.ts`
2. `src/entities/ad-slot.entity.ts`
3. `ads-endpoints-detailed.json`
4. `ads-endpoints.json`
5. `scripts/sql/20251211_ads_migration_add_ad_ubication_and_ad_slot_ads.sql` (nuevo)

