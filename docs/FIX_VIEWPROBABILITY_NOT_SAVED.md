# 🔧 FIX: viewProbability no se estaba guardando

## Problema
Cuando el frontend enviaba un PATCH request con `durationMs` y `viewProbability`:

```javascript
// Frontend enviaba:
const payload = {
  "durationMs": 6000,
  "viewProbability": 0.7
}

// Backend respondía:
{
  id: 'de220089-3929-4802-b072-5084362d2cb4',
  duration_ms: 6000,
  view_probability: undefined  // ❌ NO SE GUARDÓ
}
```

## Causa
El DTO `UpdateAdRequestDto` (usado por usuarios normales) **no incluía** la validación para `viewProbability`:

```typescript
// ❌ ANTES - BaseAdPayloadDto
export class BaseAdPayloadDto {
  durationMs?: number;
  // ❌ FALTABA: viewProbability?: number;
}
```

Y el método `updateRequest()` en el servicio tampoco procesaba `viewProbability`.

## Solución

### 1. Agregar `viewProbability` al DTO
**Archivo:** `src/ads/dto/create-ad.dto.ts`

```typescript
// ✅ AHORA - BaseAdPayloadDto
export class BaseAdPayloadDto {
  @IsOptional()
  @IsInt()
  @Min(500)
  durationMs?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  viewProbability?: number;  // ✅ AGREGADO
}
```

### 2. Procesar `viewProbability` en el servicio
**Archivo:** `src/ads/ads.service.ts`

```typescript
// ✅ AHORA - updateRequest()
async updateRequest(id: string, dto: UpdateAdRequestDto, userId: string) {
  const ad = await this.findOne(id);
  
  // ... resto del código ...
  
  if (dto.durationMs !== undefined) {
    ad.durationMs = dto.durationMs;
  }
  
  // ✅ AGREGADO: Procesar viewProbability
  if (dto.viewProbability !== undefined) {
    const probability = typeof dto.viewProbability === 'number'
      ? Math.round(dto.viewProbability * 100)
      : dto.viewProbability;
    ad.viewProbability = Math.max(0, Math.min(100, probability));
  }

  return this.repo.save(ad);
}
```

## Cambios Realizados

| Archivo | Cambios |
|---------|---------|
| `src/ads/dto/create-ad.dto.ts` | +3 líneas: imports de `IsNumber` y `Max`, campo `viewProbability` en BaseAdPayloadDto |
| `src/ads/ads.service.ts` | +7 líneas: lógica para procesar y guardar `viewProbability` en `updateRequest()` |

## Status
- ✅ Compilación: 0 errores
- ✅ TypeScript: Todos los tipos validados
- ✅ Ready: El frontend ahora puede actualizar `viewProbability`

## Cómo Probar

### Frontend JavaScript
```javascript
const response = await fetch(`/ads/requests/${adId}`, {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    durationMs: 6000,
    viewProbability: 0.7
  })
});

const result = await response.json();
console.log(result.view_probability); // ✅ Ahora debe mostrar: 70
```

### cURL
```bash
curl -X PATCH http://localhost:3000/ads/requests/de220089-3929-4802-b072-5084362d2cb4 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "durationMs": 6000,
    "viewProbability": 0.7
  }'
```

## Notas
- `viewProbability` en frontend es 0-1 (ej: 0.7 = 70%)
- `view_probability` en backend es 0-100 (ej: 70)
- Se convierte automáticamente multiplicando por 100
- Se valida con Min(0) y Max(1)

---
**Fecha:** 12 de Diciembre de 2025
**Status:** ✅ COMPLETADO
