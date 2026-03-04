# Endpoints de Categorías y Publicaciones Aprobadas

Se han implementado y verificado los endpoints para visualizar publicaciones por categoría y el listado general de aprobadas.

## 1. Publicaciones por Categoría

Se ha creado un nuevo endpoint específico en el controlador de categorías para facilitar la navegación.

### `GET /categories/:id/listings`

Obtiene las publicaciones **aprobadas y activas** de una categoría específica.

**URL**
```
GET /categories/maquinaria/listings?page=1&limit=20
```

**Parámetros Query**

| Parámetro | Tipo | Default | Descripción |
|-----------|------|---------|-------------|
| `page` | number | 1 | Número de página |
| `limit` | number | 20 | Items por página |
| `sortBy` | string | - | Ordenar por: `createdAt`, `price`, `year`, `title` |
| `order` | string | DESC | `ASC` o `DESC` |

**Respuesta (200)**
```json
{
  "items": [ ... ],
  "total": 150,
  "page": 1,
  "limit": 20,
  "totalPages": 8
}
```

**Nota**: Este endpoint es un alias conveniente de `GET /listings?categoryId=...&isActive=true&isApproved=true`.

---

## 2. Todas las Publicaciones Aprobadas

Para cargar **todas las publicaciones aprobadas** (el feed principal), se utiliza el endpoint estándar `/listings`.

### `GET /listings`

Por defecto, este endpoint devuelve **solo publicaciones aprobadas y activas** si no se especifican otros filtros.

**URL**
```
GET /listings?page=1&limit=20
```

**Comportamiento por Defecto**
- `isApproved`: `true` (Solo aprobadas)
- `isActive`: `true` (Solo activas, si se configura así en el frontend o backend default, ver nota abajo)

**Nota de Implementación**:
En `ListingsController`, la lógica es:
```typescript
const parsedIsApproved = isApproved === undefined ? true : ...
```
Esto garantiza que si no envías `isApproved=false`, solo verás las aprobadas.

**Ejemplo de Uso en Frontend**
```typescript
// Cargar feed principal
const { items } = await fetch('/api/listings?page=1&limit=20');
```

---

## Resumen de Cambios

1.  **`src/categories/categories.module.ts`**: Importado `ListingsModule` para permitir acceso al servicio de listings.
2.  **`src/categories/categories.controller.ts`**:
    - Inyectado `ListingsService`.
    - Creado endpoint `GET /categories/:id/listings`.

La API está lista para mostrar el catálogo por categorías y el feed general.
