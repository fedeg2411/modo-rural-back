# 🛍️ Guía de Filtros para Tienda - Endpoints y Implementación

## Resumen Ejecutivo

Flujo actualizado: la página carga **todas las publicaciones paginadas sin filtro**. El usuario **puede** (pero no debe) elegir categoría y luego empresa para refinar. Endpoints clave:

1. **`GET /listings`** - Listado paginado con filtros opcionales (categoría y/o empresa)
2. **`GET /categories`** - Listar categorías disponibles (para el selector inicial)
3. **`GET /companies`** - Listar empresas (dropdown opcional)
4. **`GET /companies/:id/listings-by-category`** - Conteo por categoría solo cuando el usuario eligió una empresa (para mostrar badges con números)

---

## 📍 Endpoint 1: Listar Empresas (Dropdown Opcional)

### `GET /companies` - Obtener Todas las Empresas

Endpoint **público** para cargar un listado de empresas en un dropdown.
---

## 📍 Endpoint 1-bis: Listar Categorías (Selector Inicial)

### `GET /categories` - Obtener categorías disponibles

Endpoint **público** para poblar el selector de categorías sin depender de una empresa.

#### **URL**
```
GET /categories?all=true&limit=200
```

#### **Parámetros Query**

| Parámetro | Tipo | Default | Máx | Descripción |
|-----------|------|---------|-----|-------------|
| `q` | string | - | - | Búsqueda de texto |
| `parentId` | string | - | - | Para traer solo subcategorías |
| `page` | number | 1 | - | Número de página |
| `limit` | number | 20 | 100 | Items por página |
| `all` | boolean | false | - | Si es `true`, devuelve todos los registros ignorando paginación |

#### **Ejemplo de Uso**
```javascript
// Cargar categorías para el sidebar (sin depender de empresa)
const res = await fetch('http://localhost:3010/categories?all=true&limit=200');
const categories = await res.json();
```

#### **Estructura para el selector**

```javascript
const categoriesOptions = categories.items?.map((c) => ({ value: c.id, label: c.name, icon: c.iconUrl })) || categories;
```

> Si `all=true`, la API puede devolver un array simple; si no, usa `items` paginado.

---

## 📍 Endpoint 2: Listar Publicaciones con Filtros y Paginación

### `GET /listings` - Listado de Publicaciones (empresa opcional)

Endpoint **público** para obtener publicaciones filtradas con paginación. **No requiere seleccionar empresa**; puedes filtrar solo por categoría o mostrar todo.

| Parámetro | Tipo | Default | Máx | Descripción |
|-----------|------|---------|-----|-------------|
| `page` | number | 1 | - | Número de página |
| `limit` | number | 20 | 100 | Empresas por página |

#### **Ejemplo de Uso**
```javascript
// Cargar empresas para dropdown
const response = await fetch('http://localhost:3010/companies?page=1&limit=50');
const { items, total, page, limit } = await response.json();
```

#### **Respuesta Exitosa (200)**
```json
{
  "items": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "AGRO S.A",
      "logoUrl": "https://...",
      "bannerUrl": "https://...",
      "website": "https://agro.com.uy",
      "phone": "+59898765432",
      "taxId": "123456789",
      "description": "Empresa líder en maquinaria agrícola",
      "city": "Montevideo",
      "direction": "Av. Principal 1234",
      "isVerified": true
    },
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "name": "PRUEBA S.A",
      "logoUrl": "https://...",
      "bannerUrl": null,
      "website": null,
      "phone": "+59891234567",
      "taxId": "987654321",
      "description": "Pruebas y demostraciones",
      "city": "Canelones",
      "direction": null,
      "isVerified": false
    },
    {
      "id": "550e8400-e29b-41d4-a716-446655440002",
      "name": "SANTI S.A",
      "logoUrl": "https://...",
      "website": "https://santi.com.uy",
      "phone": "+59899999999",
      "taxId": "555666777",
      "description": "Especialistas en herramientas",
      "city": "Salto",
      "direction": "Calle 5 # 100",
      "isVerified": true
    }
  ],
  "total": 42,
  "page": 1,
  "limit": 50
}
```

#### **Estructura para Dropdown**

Usa `id` como valor y `name` como etiqueta:

```javascript
const companies = response.items.map(c => ({
  value: c.id,
  label: c.name,
  logo: c.logoUrl
}));

// Resultado para HTML:
// [
//   { value: "550e8400-...", label: "AGRO S.A", logo: "https://..." },
//   { value: "550e8400-...", label: "PRUEBA S.A", logo: "https://..." },
//   { value: "550e8400-...", label: "SANTI S.A", logo: "https://..." }
// ]
```

---

## 📍 Endpoint 2: Listar Publicaciones con Filtros y Paginación

### `GET /listings` - Listado de Publicaciones por Empresa y Categoría

Endpoint **público** para obtener publicaciones filtradas con paginación completa.

#### **URL (casos frecuentes)**
```
// Carga inicial sin filtros (muestra todo paginado)
GET /listings?page=1&limit=20

// Solo categoría (sin empresa)
GET /listings?categoryId={categoria}&page=1&limit=20

// Categoría + empresa (si el usuario elige ambos)
GET /listings?categoryId={categoria}&companyId={id}&page=1&limit=20
```

#### **Parámetros Query**

| Parámetro | Tipo | Default | Descripción | Ejemplo |
|-----------|------|---------|-------------|---------|
| `categoryId` | string | - | Filtrar por categoría (sin empresa) | `?categoryId=maquinaria` |
| `companyId` | UUID | - | Filtrar por empresa (opcional) | `?companyId=550e8400-e29b-41d4-a716-446655440000` |
| `condition` | string | - | Filtrar por condición (nuevo/usado) | `?condition=usado` |
| `q` | string | - | Búsqueda de texto | `?q=tractor` |
| `isActive` | boolean | true | Solo publicaciones activas | `?isActive=true` |
| `page` | number | 1 | Número de página | `?page=2` |
| `limit` | number | 20 | Items por página (máx: 100) | `?limit=20` |

#### **Casos de Uso**

```javascript
// 1) Carga inicial sin filtros
await fetch('http://localhost:3010/listings?page=1&limit=20');

// 2) Solo categoría (el usuario no eligió empresa)
await fetch('http://localhost:3010/listings?categoryId=maquinaria&page=1&limit=20');

// 3) Categoría + empresa (refinar aún más)
await fetch('http://localhost:3010/listings?categoryId=maquinaria&companyId=550e8400-e29b-41d4-a716-446655440000&page=1&limit=20');
```

#### **Respuesta Exitosa (200)**

```json
{
  "items": [
    {
      "id": "listing-001",
      "userId": "user-123",
      "title": "Tractor John Deere 2020",
      "description": "En excelente estado, poco uso",
      "categoryId": "maquinaria",
      "subcategoryId": "tractores",
      "companyId": "550e8400-e29b-41d4-a716-446655440000",
      "year": 2020,
      "hours": 1500,
      "condition": "usado",
      "locationCity": "Montevideo",
      "locationProvince": "Montevideo",
      "isVerified": true,
      "isActive": true,
      "isApproved": true,
      "whatsappNumber": "+598912345678",
      "views": 245,
      "clicks": 18,
      "createdAt": "2025-12-20T10:30:00Z",
      "updatedAt": "2025-12-27T15:45:00Z"
    },
    {
      "id": "listing-002",
      "title": "Cosechadora Massey Ferguson 2019",
      "description": "Para repuestos o restauración",
      "condition": "usado",
      "year": 2019,
      "hours": 3200,
      "views": 156,
      "clicks": 12,
      // ... más campos
    }
  ],
  "total": 28,
  "page": 1,
  "limit": 20
}
```

---

## 📍 Endpoint 3: Conteo de Publicaciones por Categoría (solo si hay empresa)

### `GET /companies/:id/listings-by-category` - Categorías y Conteos

Útil para mostrar sidebar con categorías y número de publicaciones **solo cuando el usuario eligió una empresa**. Si no hay empresa seleccionada, usa la lista de `GET /categories` sin conteos.

#### **URL**
```
GET /companies/{companyId}/listings-by-category
```

#### **Parámetro Path**

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `companyId` | UUID | ID de la empresa seleccionada |

#### **Ejemplo**
```
GET /companies/550e8400-e29b-41d4-a716-446655440000/listings-by-category
```

#### **Respuesta Exitosa (200)**

```json
[
  {
    "id": "maquinaria",
    "name": "Maquinaria",
    "count": 18
  },
  {
    "id": "herramientas",
    "name": "Herramientas",
    "count": 6
  },
  {
    "id": "repuestos",
    "name": "Repuestos",
    "count": 3
  },
  {
    "id": "cosecha-fina",
    "name": "Cosecha Fina",
    "count": 2
  },
  {
    "id": "fertilizacion",
    "name": "Fertilización",
    "count": 4
  }
]
```

---

## 📋 Endpoint 4: Publicaciones Recientes por Categoría (Sin Paginación)

### `GET /listings/latest-by-category/:categoryId` - Últimas publicaciones de una categoría

Endpoint **público** que devuelve las publicaciones más recientes de una categoría específica (útil para cargar rápido sin paginación).

#### **URL**
```
GET /listings/latest-by-category/{categoryId}?limit=8
```

#### **Parámetros**

| Parámetro | Tipo | Default | Máx | Descripción |
|-----------|------|---------|-----|-------------|
| `categoryId` | string | - | - | ID de la categoría (en path) |
| `limit` | number | 8 | 100 | Número de publicaciones a retornar |

#### **Ejemplo de Uso**
```javascript
// Obtener últimas 8 publicaciones de "maquinaria"
const res = await fetch('http://localhost:3010/listings/latest-by-category/maquinaria?limit=8');
const listings = await res.json();
```

#### **Respuesta Exitosa (200)**
```json
[
  {
    "id": "listing-001",
    "title": "Tractor John Deere 2020",
    "description": "En excelente estado, poco uso",
    "categoryId": "maquinaria",
    "companyId": "550e8400-e29b-41d4-a716-446655440000",
    "year": 2020,
    "condition": "usado",
    "views": 245,
    "clicks": 18,
    "createdAt": "2025-12-20T10:30:00Z"
  },
  {
    "id": "listing-002",
    "title": "Cosechadora Massey Ferguson 2019",
    "description": "Para repuestos o restauración",
    "categoryId": "maquinaria",
    "year": 2019,
    "views": 156,
    "clicks": 12,
    "createdAt": "2025-12-19T14:15:00Z"
  }
]
```

---

## 📋 Endpoint 5: Publicaciones Más Vistas (Últimas 48h)

### `GET /listings/top-viewed/last-48h` - Publicaciones trending

Endpoint **público** que devuelve las publicaciones más vistas en las últimas 48 horas (sin paginación).

#### **URL**
```
GET /listings/top-viewed/last-48h?limit=8
```

#### **Parámetro Query**

| Parámetro | Tipo | Default | Máx | Descripción |
|-----------|------|---------|-----|-------------|
| `limit` | number | 8 | 100 | Número de publicaciones a retornar |

#### **Ejemplo de Uso**
```javascript
// Obtener las 8 publicaciones más vistas en últimas 48h
const res = await fetch('http://localhost:3010/listings/top-viewed/last-48h?limit=8');
const trending = await res.json();
```

---

## 📋 Endpoint 6: Últimas Publicaciones Globales

### `GET /listings/latest` - Últimas publicaciones de todo el sitio

Endpoint **público** que devuelve las publicaciones más recientes sin filtros.

#### **URL**
```
GET /listings/latest?limit=8
```

#### **Parámetro Query**

| Parámetro | Tipo | Default | Máx | Descripción |
|-----------|------|---------|-----|-------------|
| `limit` | number | 8 | 100 | Número de publicaciones a retornar |

#### **Ejemplo de Uso**
```javascript
// Obtener las 8 publicaciones más recientes
const res = await fetch('http://localhost:3010/listings/latest?limit=8');
const latest = await res.json();
```

---

## 🎨 Implementación en Frontend (React)

### Componente Completo de Tienda con Filtros (empresa opcional)

```typescript
'use client';

import { useState, useEffect, useMemo } from 'react';

export function TiendaComponent() {
  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState<string | null>(null);
  const [categories, setCategories] = useState([]); // Categorías globales
  const [companyCategoryCounts, setCompanyCategoryCounts] = useState<Record<string, number>>({});
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [listings, setListings] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  // Carga inicial: empresas, categorías y publicaciones sin filtro
  useEffect(() => {
    fetchCompanies();
    fetchCategories();
    fetchListings();
  }, []);

  // Cuando cambia empresa o categoría, recargar publicaciones y conteos
  useEffect(() => {
    fetchListings();
    if (selectedCompany) {
      fetchCompanyCategoryCounts(selectedCompany);
    } else {
      setCompanyCategoryCounts({});
    }
  }, [selectedCompany, selectedCategory, page]);

  const fetchCompanies = async () => {
    const res = await fetch('/api/companies?page=1&limit=50');
    const data = await res.json();
    setCompanies(data.items || []);
  };

  const fetchCategories = async () => {
    const res = await fetch('/api/categories?all=true&limit=200');
    const data = await res.json();
    setCategories(data.items || data || []);
  };

  const fetchCompanyCategoryCounts = async (companyId: string) => {
    const res = await fetch(`/api/companies/${companyId}/listings-by-category`);
    const data = await res.json();
    const counts: Record<string, number> = {};
    data.forEach((c: any) => {
      counts[c.id] = c.count;
    });
    setCompanyCategoryCounts(counts);
  };

  const fetchListings = async () => {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (selectedCategory) params.set('categoryId', selectedCategory);
    if (selectedCompany) params.set('companyId', selectedCompany);

    const res = await fetch(`/api/listings?${params.toString()}`);
    const data = await res.json();
    setListings(data.items || []);
    setTotal(data.total || 0);
  };

  const handleCompanyChange = (companyId: string) => {
    setSelectedCompany(companyId || null);
    setPage(1);
  };

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory((prev) => (prev === categoryId ? null : categoryId));
    setPage(1);
  };

  const handleNextPage = () => {
    if (page * limit < total) setPage(page + 1);
  };

  const handlePrevPage = () => {
    if (page > 1) setPage(page - 1);
  };

  const categoryList = useMemo(() => {
    return categories.map((c: any) => ({
      ...c,
      count: companyCategoryCounts[c.id] ?? null,
    }));
  }, [categories, companyCategoryCounts]);

  return (
    <div className="flex gap-6 p-6">
      {/* SIDEBAR - FILTROS */}
      <div className="w-80 bg-white rounded-lg border p-4">
        {/* Dropdown de Empresas (opcional) */}
        <div className="mb-6">
          <h3 className="font-bold text-sm mb-3">EMPRESAS DESTACADAS (opcional)</h3>
          <select
            value={selectedCompany || ''}
            onChange={(e) => handleCompanyChange(e.target.value)}
            className="w-full border rounded px-3 py-2"
          >
            <option value="">Todas las empresas</option>
            {companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.name}
              </option>
            ))}
          </select>
        </div>

        {/* Categorías (siempre visibles) */}
        <div>
          <h3 className="font-bold text-sm mb-3">CATEGORÍAS</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {categoryList.map((category: any) => (
              <label
                key={category.id}
                className={`flex items-center p-2 rounded cursor-pointer ${
                  selectedCategory === category.id ? 'bg-green-100' : 'hover:bg-gray-100'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedCategory === category.id}
                  onChange={() => handleCategoryChange(category.id)}
                  className="mr-2"
                />
                <span className="flex-1 text-sm">{category.name}</span>
                {category.count !== null && (
                  <span className="text-xs text-gray-500">{category.count}</span>
                )}
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* CONTENIDO PRINCIPAL */}
      <div className="flex-1">
        <div className="mb-4">
          <h2 className="text-2xl font-bold mb-2">
            {selectedCompany
              ? companies.find((c) => c.id === selectedCompany)?.name
              : 'Todas las Empresas'}
          </h2>
          {selectedCategory && (
            <p className="text-gray-600">
              Categoría: {categories.find((c: any) => c.id === selectedCategory)?.name}
            </p>
          )}
          <p className="text-sm text-gray-500">Total: {total} publicaciones</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {listings.map((listing) => (
            <div key={listing.id} className="border rounded-lg p-4 hover:shadow-lg">
              <h3 className="font-semibold text-sm mb-2">{listing.title}</h3>
              <p className="text-gray-600 text-xs mb-2">
                {listing.description?.substring(0, 100)}...
              </p>
              <div className="flex justify-between text-xs text-gray-500 mb-2">
                <span>👁️ {listing.views} vistas</span>
                <span>📱 {listing.clicks} clicks</span>
              </div>
              <button className="w-full bg-green-600 text-white py-1 rounded text-sm">
                Ver Detalle
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <button
            onClick={handlePrevPage}
            disabled={page === 1}
            className="px-4 py-2 border rounded disabled:opacity-50"
          >
            ← Anterior
          </button>

          <span className="text-sm">
            Página {page} de {Math.max(1, Math.ceil(total / limit))}
          </span>

          <button
            onClick={handleNextPage}
            disabled={page * limit >= total}
            className="px-4 py-2 border rounded disabled:opacity-50"
          >
            Siguiente →
          </button>
        </div>
      </div>
    </div>
  );
}
```

---

## 🔄 Flujo de Interacción (empresa opcional)

```
┌────────────────────────────────────────────────────────┐
│ 1. USUARIO ABRE TIENDA                                 │
│    ↓ GET /listings?page=1&limit=20 (sin filtros)       │
│    ↓ GET /categories?all=true (cargar selector)         │
│    ↓ GET /companies?page=1&limit=50 (dropdown opcional) │
└────────────────────────────────────────────────────────┘
                      ↓
┌────────────────────────────────────────────────────────┐
│ 2. USUARIO ELIGE CATEGORÍA (opcional)                  │
│    ↓ GET /listings?categoryId=...&page=1               │
└────────────────────────────────────────────────────────┘
                      ↓
┌────────────────────────────────────────────────────────┐
│ 3. USUARIO ELIGE EMPRESA (opcional, refina)            │
│    ↓ GET /companies/{id}/listings-by-category (conteos)│
│    ↓ GET /listings?categoryId=...&companyId=...        │
└────────────────────────────────────────────────────────┘
                      ↓
┌────────────────────────────────────────────────────────┐
│ 4. USUARIO NAVEGA PÁGINAS                              │
│    ↓ GET /listings?...&page=2                          │
└────────────────────────────────────────────────────────┘
```

---

## 📊 Resumen de Endpoints Utilizados

| Endpoint | Método | Para Qué |
|----------|--------|----------|
| `/listings` | GET | Carga paginada con filtros opcionales (categoría, empresa) |
| `/listings/latest-by-category/:categoryId` | GET | Últimas publicaciones de una categoría (sin paginación) |
| `/listings/latest` | GET | Últimas publicaciones globales |
| `/listings/top-viewed/last-48h` | GET | Publicaciones trending |
| `/categories` | GET | Listar todas las categorías |
| `/companies` | GET | Cargar dropdown de empresas |
| `/companies/:id/listings-by-category` | GET | Mostrar conteos por categoría de una empresa |

---

## ⚡ Ventajas de Esta Implementación

✅ **Flexible** - Empresa opcional; categoría puede ir primero  
✅ **Paginado** - Maneja cientos de publicaciones eficientemente  
✅ **Últimas & Trending** - Endpoints para carousel/hero sin filtros  
✅ **Sin Endpoints Nuevos** - Usa endpoints existentes del backend  
✅ **Responsive** - Funciona en mobile, tablet, desktop  
✅ **Rendimiento** - Solo carga lo que se necesita  

---

## 🔗 Links Relacionados

- [Guía Completa de Listings API](./LISTINGS_API_GUIDE.md)
- [Documentación de Companies API](./API_DOCUMENTATION.md)

