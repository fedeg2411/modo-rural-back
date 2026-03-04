# 📚 Índice Completo - API Tienda ModoRural

## 🎯 Comenzar Aquí

### Para Principiantes
1. **[TIENDA_API_QUICK_START.md](./TIENDA_API_QUICK_START.md)** ⭐
   - 5 minutos para entender lo básico
   - Ejemplos simples y directos
   - Troubleshooting rápido

### Para Desarrolladores Backend
2. **[TIENDA_API_COMPLETE_GUIDE.md](./TIENDA_API_COMPLETE_GUIDE.md)** 📖
   - Documentación técnica completa
   - Todos los endpoints detallados
   - Respuestas y códigos de error
   - Mejores prácticas

3. **[TIENDA_API_TESTING_EXAMPLES.md](./TIENDA_API_TESTING_EXAMPLES.md)** 🧪
   - Ejemplos CURL
   - JavaScript/Fetch
   - TypeScript/Axios
   - React Hooks
   - Postman collection

### Para Desarrolladores Frontend
4. **[TIENDA_FRONTEND_GUIDE.md](./TIENDA_FRONTEND_GUIDE.md)** 🎨
   - Arquitectura recomendada
   - Hooks custom (useListings, useMetrics, useSearch)
   - Componentes React completos
   - Servicio API tipado
   - Caché de respuestas
   - Estilos CSS recomendados

---

## 📋 Estructura de Documentación

```
docs/
├── TIENDA_API_INDEX.md                    ← TÚ ESTÁS AQUÍ
├── TIENDA_API_QUICK_START.md              (5 min)
├── TIENDA_API_COMPLETE_GUIDE.md           (Referencia)
├── TIENDA_API_TESTING_EXAMPLES.md         (Testing)
└── TIENDA_FRONTEND_GUIDE.md               (Frontend)
```

---

## 🗺️ Mapa de Contenidos

### Búsqueda y Exploración
```
GET /listings                    → Búsqueda con paginación
GET /listings/top-viewed/last-48h → Top vistas (últimas 48h)
GET /listings/latest             → Últimas publicaciones
GET /listings/latest-by-category/:categoryId → Por categoría
GET /listings/:id                → Detalle completo
GET /listings/:id/whatsapp       → Número de WhatsApp
```

### Gestión (Propietarios)
```
POST /listings               → Crear publicación
PATCH /listings/:id          → Actualizar
DELETE /listings/:id         → Eliminar
PATCH /listings/:id/active   → Activar/Desactivar
```

### Administración
```
PATCH /listings/:id/approve  → Aprobar/Desaprobar (Admin)
```

### Métricas
```
POST /listings/:id/view      → Registrar vista
POST /listings/:id/click     → Registrar clic
```

---

## 🔍 Búsqueda Rápida por Tema

### Paginación
- **Ubicación**: TIENDA_API_COMPLETE_GUIDE.md → "Paginación y Filtros"
- **Parámetros**: `page`, `limit` (máx 100)
- **Respuesta**: `totalPages`, `hasNextPage`, `hasPreviousPage`

### Filtros
- **Ubicación**: TIENDA_API_COMPLETE_GUIDE.md → "Parámetros de Filtro"
- **Disponibles**: `q`, `categoryId`, `condition`, `companyId`, `isActive`, `isApproved`
- **Ejemplo**: `/listings?q=zapatos&categoryId=cat-456&condition=nuevo`

### Autenticación
- **Ubicación**: TIENDA_API_COMPLETE_GUIDE.md → "Autenticación"
- **Header**: `Authorization: Bearer {token}`
- **Token**: Obtenido de Supabase Auth

### Errores
- **Ubicación**: TIENDA_API_COMPLETE_GUIDE.md → "Códigos de Error"
- **Códigos**: 200, 201, 400, 401, 403, 404, 500

### Rate Limiting
- **Ubicación**: TIENDA_API_COMPLETE_GUIDE.md → "Rate Limiting"
- **Límites**: 1000 GET/hora, 100 POST/PATCH/hora
- **Headers**: `X-RateLimit-Limit`, `X-RateLimit-Remaining`

---

## 💻 Ejemplos de Código

### CURL
```bash
# Búsqueda
curl -X GET "http://localhost:3000/listings?q=zapatos&limit=10"

# Crear
curl -X POST "http://localhost:3000/listings" \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title": "...", ...}'
```

### JavaScript
```javascript
const results = await fetch(
  'http://localhost:3000/listings?q=zapatos'
).then(r => r.json());
```

### TypeScript/Axios
```typescript
const client = new ListingsApiClient(baseURL, token);
const results = await client.search('zapatos', 1, 20);
```

### React
```typescript
const { listings, loading, pagination, goToPage } = useListings({
  query: 'zapatos',
  page: 1,
  limit: 20,
});
```

**Ver ejemplos completos en**: TIENDA_API_TESTING_EXAMPLES.md

---

## 📊 Casos de Uso Comunes

### 1. Página de Inicio (Homepage)
```
1. GET /listings/top-viewed/last-48h?limit=8     (Trending)
2. GET /listings/latest?limit=8                   (Nuevas)
3. GET /listings/latest-by-category/:id?limit=8   (Por categoría)
```

### 2. Página de Búsqueda
```
GET /listings?q={query}&categoryId={id}&page={n}&limit=20
```

### 3. Detalles de Publicación
```
1. GET /listings/:id                (Detalle)
2. GET /listings/:id/whatsapp       (Contacto)
3. POST /listings/:id/view          (Registrar vista)
```

### 4. Mi Panel (Usuario)
```
GET /listings?userId={id}&isApproved=false    (Pendientes)
GET /listings?userId={id}&isActive=true       (Activas)
PATCH /listings/:id/active?active=false       (Desactivar)
```

### 5. Panel Admin
```
GET /listings?isApproved=false&page=1&limit=50  (Por aprobar)
PATCH /listings/:id/approve?approved=true        (Aprobar)
```

---

## ✅ Checklist de Implementación

### Backend (Ya completado)
- ✅ Endpoints de búsqueda y filtrado
- ✅ Paginación completa (totalPages, hasNext, hasPrev)
- ✅ Endpoints de CRUD (Crear, Leer, Actualizar, Eliminar)
- ✅ Endpoints de gestión (Activar, Desactivar)
- ✅ Endpoints de administración (Aprobar)
- ✅ Endpoints de métricas (Vistas, Clics)
- ✅ DTOs tipados
- ✅ Tipos de respuesta

### Frontend (A implementar)
- [ ] Componente de búsqueda
- [ ] Componente de paginación
- [ ] Componente de filtros
- [ ] Página de detalles
- [ ] Panel de usuario (CRUD)
- [ ] Panel de admin (Aprobación)
- [ ] Rastreo de vistas/clics
- [ ] Caché de respuestas

---

## 🔗 Enlaces Útiles

### Documentación
- [NestJS](https://docs.nestjs.com)
- [TypeORM](https://typeorm.io)
- [Supabase Auth](https://supabase.com/docs/guides/auth)

### Herramientas
- [Postman](https://www.postman.com)
- [Insomnia](https://insomnia.rest)
- [VS Code REST Client](https://marketplace.visualstudio.com/items?itemName=humao.rest-client)

### GitHub
- [Backend Repository](https://github.com/kubera-labs/modorural-backend)
- [Issues](https://github.com/kubera-labs/modorural-backend/issues)

---

## 📞 Soporte y Contacto

| Canal | Contacto |
|-------|----------|
| 📧 Email | api-support@modorural.com |
| 💬 WhatsApp | +598 912 345 678 |
| 🐛 Issues | GitHub Issues |
| 📚 Docs | Este archivo |

---

## 📈 Roadmap Futuro

### Q1 2026
- [ ] Búsqueda por geolocalización
- [ ] Filtros avanzados (rango de precio)
- [ ] Recomendaciones personalizadas
- [ ] GraphQL endpoint

### Q2 2026
- [ ] Exportar publicaciones (CSV, PDF)
- [ ] Bulk upload de publicaciones
- [ ] Análisis de vendedor
- [ ] Sistema de reviews

---

## 📝 Notas de Versión

### v1.0.0 (18 Dic 2025)
✅ Release inicial
- Endpoints de búsqueda completos
- Paginación y filtros
- DTOs tipados
- Documentación completa
- Ejemplos de código

---

## 🎓 Guía de Lectura Recomendada

### Para el Primer Vistazo (10 min)
1. Este archivo (TIENDA_API_INDEX.md)
2. TIENDA_API_QUICK_START.md

### Para Desarrollo Completo (1-2 horas)
1. TIENDA_API_COMPLETE_GUIDE.md
2. TIENDA_API_TESTING_EXAMPLES.md
3. TIENDA_FRONTEND_GUIDE.md (si trabajas con React)
4. Código fuente en `src/listings/`

### Para Testing (30 min)
1. TIENDA_API_TESTING_EXAMPLES.md
2. Importar Postman collection
3. Ejecutar ejemplos CURL

### Para Implementar Frontend (2-3 horas)
1. TIENDA_FRONTEND_GUIDE.md
2. TIENDA_API_COMPLETE_GUIDE.md (consultar endpoints)
3. TIENDA_API_TESTING_EXAMPLES.md (ejemplos de código)

---

**Última Actualización**: 18 Dic 2025  
**Versión**: 1.0.0  
**Autor**: ModoRural Development Team
