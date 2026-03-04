# 🧪 Ejemplos de Uso - ModoRural API

Colección de ejemplos de requests HTTP para probar los endpoints de la API.

---

## 🔧 Health & Status

### Verificar que el servidor está corriendo
```bash
curl http://localhost:3010
```

### Verificar conexión a base de datos
```bash
curl http://localhost:3010/health/db
```

---

## 📂 CATEGORIES (Categorías)

### 1. Crear categoría raíz
```bash
curl -X POST http://localhost:3010/categories \
  -H "Content-Type: application/json" \
  -d '{
    "slug": "maquinaria",
    "name": "Maquinaria Agrícola",
    "depth": 0
  }'
```

### 2. Crear subcategoría
```bash
curl -X POST http://localhost:3010/categories \
  -H "Content-Type: application/json" \
  -d '{
    "parentId": "<UUID-de-maquinaria>",
    "slug": "tractores",
    "name": "Tractores",
    "depth": 1
  }'
```

### 3. Listar todas las categorías (paginado)
```bash
curl "http://localhost:3010/categories?page=1&limit=20"
```

### 4. Buscar categorías por nombre
```bash
curl "http://localhost:3010/categories?q=tractor"
```

### 5. Filtrar por categoría padre
```bash
curl "http://localhost:3010/categories?parentId=<UUID>"
```

### 6. Obtener detalle de categoría
```bash
curl http://localhost:3010/categories/<UUID>
```

### 7. Actualizar categoría
```bash
curl -X PATCH http://localhost:3010/categories/<UUID> \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Tractores y Cosechadoras"
  }'
```

### 8. Eliminar categoría
```bash
curl -X DELETE http://localhost:3010/categories/<UUID>
```

---

## 📋 LISTINGS (Publicaciones)

### 1. Crear publicación
Primero necesitas tener una empresa (company) creada en la base de datos.

```bash
curl -X POST http://localhost:3010/listings \
  -H "Content-Type: application/json" \
  -d '{
    "companyId": "<UUID-de-empresa>",
    "title": "Tractor John Deere 5075E",
    "description": "Tractor en excelente estado, con 150 horas de uso. Ideal para trabajos medianos.",
    "year": 2023,
    "hours": 150,
    "condition": "Usado",
    "locationCity": "Montevideo",
    "locationProvince": "Montevideo",
    "locationCountryCode": "UY",
    "isVerified": false,
    "isActive": true
  }'
```

### 2. Listar todas las publicaciones
```bash
curl "http://localhost:3010/listings?page=1&limit=20"
```

### 3. Buscar publicaciones por texto
```bash
curl "http://localhost:3010/listings?q=tractor"
```

### 4. Filtrar por empresa
```bash
curl "http://localhost:3010/listings?companyId=<UUID>"
```

### 5. Filtrar por categoría
```bash
curl "http://localhost:3010/listings?categoryId=<UUID>"
```

### 6. Filtrar por condición
```bash
curl "http://localhost:3010/listings?condition=Usado"
```

### 7. Filtrar solo activas
```bash
curl "http://localhost:3010/listings?isActive=true"
```

### 8. Combinar múltiples filtros
```bash
curl "http://localhost:3010/listings?condition=Usado&isActive=true&q=john+deere&page=1&limit=10"
```

### 9. Obtener detalle completo
```bash
curl http://localhost:3010/listings/<UUID>
```

### 10. Actualizar publicación
```bash
curl -X PATCH http://localhost:3010/listings/<UUID> \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Tractor John Deere 5075E - PRECIO REBAJADO",
    "isVerified": true
  }'
```

### 11. Desactivar publicación
```bash
curl -X PATCH http://localhost:3010/listings/<UUID> \
  -H "Content-Type: application/json" \
  -d '{
    "isActive": false
  }'
```

### 12. Eliminar publicación
```bash
curl -X DELETE http://localhost:3010/listings/<UUID>
```

---

## 🧩 Ejemplos con PowerShell (Windows)

Si estás en PowerShell, usa este formato:

### Health check
```powershell
Invoke-WebRequest -Uri "http://localhost:3010/health/db" -Method GET
```

### Crear categoría
```powershell
$body = @{
    slug = "maquinaria"
    name = "Maquinaria Agrícola"
    depth = 0
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3010/categories" `
  -Method POST `
  -ContentType "application/json" `
  -Body $body
```

### Crear listing
```powershell
$body = @{
    companyId = "<UUID-de-empresa>"
    title = "Tractor John Deere 5075E"
    description = "Tractor en excelente estado"
    year = 2023
    hours = 150
    condition = "Usado"
    locationCity = "Montevideo"
    isActive = $true
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3010/listings" `
  -Method POST `
  -ContentType "application/json" `
  -Body $body
```

---

## 🧪 Testing con datos de ejemplo

### Script completo para crear datos de prueba

```bash
#!/bin/bash

# 1. Verificar conexión
curl http://localhost:3010/health/db

# 2. Crear categorías
CAT1=$(curl -X POST http://localhost:3010/categories \
  -H "Content-Type: application/json" \
  -d '{"slug":"maquinaria","name":"Maquinaria Agrícola","depth":0}' \
  -s | jq -r '.id')

echo "Categoría creada: $CAT1"

CAT2=$(curl -X POST http://localhost:3010/categories \
  -H "Content-Type: application/json" \
  -d "{\"parentId\":\"$CAT1\",\"slug\":\"tractores\",\"name\":\"Tractores\",\"depth\":1}" \
  -s | jq -r '.id')

echo "Subcategoría creada: $CAT2"

# 3. Listar categorías
curl "http://localhost:3010/categories" -s | jq .

# 4. Crear listing (necesitas reemplazar <COMPANY_UUID> con un UUID real de tu BD)
# LISTING=$(curl -X POST http://localhost:3010/listings \
#   -H "Content-Type: application/json" \
#   -d '{
#     "companyId":"<COMPANY_UUID>",
#     "title":"Tractor John Deere 5075E",
#     "year":2023,
#     "hours":150,
#     "condition":"Usado",
#     "isActive":true
#   }' \
#   -s | jq -r '.id')
#
# echo "Listing creado: $LISTING"
```

---

## 📊 Respuestas Esperadas

### Éxito (200/201)
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "slug": "maquinaria",
  "name": "Maquinaria Agrícola",
  "depth": 0,
  "parentId": null
}
```

### Lista paginada
```json
{
  "items": [...],
  "total": 42,
  "page": 1,
  "limit": 20
}
```

### Error de validación (400)
```json
{
  "statusCode": 400,
  "message": [
    "slug must be a string",
    "name must be longer than or equal to 1 characters"
  ],
  "error": "Bad Request"
}
```

### No encontrado (404)
```json
{
  "statusCode": 404,
  "message": "Category not found",
  "error": "Not Found"
}
```

---

## 🔍 Tips de Testing

### Usar jq para parsear JSON (Linux/Mac)
```bash
curl http://localhost:3010/categories | jq .
curl http://localhost:3010/categories | jq '.items[].name'
```

### Guardar UUID en variable (bash)
```bash
CATEGORY_ID=$(curl -X POST http://localhost:3010/categories \
  -H "Content-Type: application/json" \
  -d '{"slug":"test","name":"Test"}' \
  -s | jq -r '.id')

echo $CATEGORY_ID
```

### Pretty print en PowerShell
```powershell
(Invoke-WebRequest -Uri "http://localhost:3010/categories").Content | ConvertFrom-Json | ConvertTo-Json -Depth 10
```

---

## ⚠️ Notas Importantes

1. **UUIDs**: Todos los IDs son UUIDs v4. Guarda los IDs que obtienes en las creaciones para usarlos en otros requests.

2. **Validación**: La API valida todos los campos automáticamente:
   - Rechaza campos no declarados
   - Valida tipos y longitudes
   - Convierte query params a números

3. **Relaciones**: Al crear un `listing`, asegúrate de que exista la `company` referenciada.

4. **Filtros**: Puedes combinar múltiples query params con `&`:
   ```
   /listings?condition=Usado&isActive=true&page=2
   ```

5. **Paginación**: Máximo 100 items por página. Default: 20.
