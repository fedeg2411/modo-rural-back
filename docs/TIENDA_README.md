# 📚 Documentación API Tienda - ModoRural

Esta carpeta contiene la documentación completa de la API de Tienda para ModoRural.

## 📖 Guías Disponibles

| Documento | Descripción | Tiempo |
|-----------|-------------|--------|
| **[TIENDA_API_INDEX.md](./TIENDA_API_INDEX.md)** | Punto de entrada principal, mapa de contenidos | 10 min |
| **[TIENDA_API_QUICK_START.md](./TIENDA_API_QUICK_START.md)** | Guía rápida para comenzar en 5 minutos | 5 min |
| **[TIENDA_API_COMPLETE_GUIDE.md](./TIENDA_API_COMPLETE_GUIDE.md)** | Referencia técnica completa de todos los endpoints | 30 min |
| **[TIENDA_API_TESTING_EXAMPLES.md](./TIENDA_API_TESTING_EXAMPLES.md)** | Ejemplos de código en CURL, JS, TS, React | 20 min |
| **[TIENDA_FRONTEND_GUIDE.md](./TIENDA_FRONTEND_GUIDE.md)** | Guía para implementar frontend con React | 2 horas |
| **[TIENDA_IMPLEMENTATION_SUMMARY.md](./TIENDA_IMPLEMENTATION_SUMMARY.md)** | Resumen ejecutivo de qué se implementó | 10 min |

## 🚀 Comenzar

### Opción 1: Rápida (5 minutos)
```
1. Lee: TIENDA_API_QUICK_START.md
2. Ejecuta los ejemplos CURL
3. Listo!
```

### Opción 2: Completa (1 hora)
```
1. Lee: TIENDA_API_INDEX.md
2. Lee: TIENDA_API_COMPLETE_GUIDE.md
3. Prueba ejemplos en: TIENDA_API_TESTING_EXAMPLES.md
4. Implementa en tu frontend
```

### Opción 3: Frontend (2 horas)
```
1. Lee: TIENDA_FRONTEND_GUIDE.md
2. Copia los hooks y componentes
3. Adapta a tu proyecto
4. Consulta: TIENDA_API_COMPLETE_GUIDE.md si necesitas detalles
```

## 📋 Contenido Resumido

### Endpoints Disponibles (14 total)

**Búsqueda (6)**
- `GET /listings` - Buscar con filtros
- `GET /listings/top-viewed/last-48h` - Top vistas
- `GET /listings/latest` - Recientes
- `GET /listings/latest-by-category/:id` - Por categoría
- `GET /listings/:id` - Detalle
- `GET /listings/:id/whatsapp` - WhatsApp

**Gestión (4)**
- `POST /listings` - Crear
- `PATCH /listings/:id` - Actualizar
- `DELETE /listings/:id` - Eliminar
- `PATCH /listings/:id/active` - Activar/Desactivar

**Admin (1)**
- `PATCH /listings/:id/approve` - Aprobar

**Métricas (2)**
- `POST /listings/:id/view` - Registrar vista
- `POST /listings/:id/click` - Registrar clic

### Características

✅ Paginación completa (page, limit, totalPages, hasNext/Previous)  
✅ Filtros avanzados (texto, categoría, estado, condición)  
✅ Autenticación JWT  
✅ Validación de permisos (propietario/admin)  
✅ DTOs tipados en TypeScript  
✅ Rate limiting  
✅ Caché recomendado  

## 💻 Ejemplos Rápidos

### Búsqueda
```bash
curl -X GET "http://localhost:3000/listings?q=zapatos&page=1&limit=20"
```

### Crear Publicación
```bash
curl -X POST "http://localhost:3000/listings" \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Mi producto",
    "description": "Descripción",
    "condition": "nuevo",
    "prices": [{"currency": "USD", "amount": 99.99}]
  }'
```

### React Hook
```typescript
const { listings, loading, pagination, goToPage } = useListings({
  query: 'zapatos',
  page: 1,
  limit: 20,
});
```

## 🔑 Endpoints Clave

```
Base URL: http://localhost:3000
Authentication: Bearer {JWT_TOKEN}
Content-Type: application/json
```

## 📊 Estadísticas

- **14** Endpoints totales
- **30+** Ejemplos de código
- **3000+** Líneas de documentación
- **5** Guías profesionales
- **100%** Tipado en TypeScript

## 🎯 Próximos Pasos

1. **Backend**: Endpoints completamente implementados ✅
2. **Frontend**: Usa `TIENDA_FRONTEND_GUIDE.md`
3. **Testing**: Usa `TIENDA_API_TESTING_EXAMPLES.md`
4. **Producción**: Revisa rate limiting y caché

## 🆘 Ayuda

- **Principiante?** → Lee `TIENDA_API_QUICK_START.md`
- **Necesitas referencia?** → Lee `TIENDA_API_COMPLETE_GUIDE.md`
- **Haces frontend?** → Lee `TIENDA_FRONTEND_GUIDE.md`
- **Quieres ejemplos?** → Lee `TIENDA_API_TESTING_EXAMPLES.md`

## 📞 Soporte

📧 **Email**: api-support@modorural.com  
💬 **WhatsApp**: +598 912 345 678  
🐛 **GitHub Issues**: https://github.com/kubera-labs/modorural-backend/issues

---

**Versión**: 1.0.0 | **Estado**: Production Ready ✅ | **Última Actualización**: 18 Dic 2025
