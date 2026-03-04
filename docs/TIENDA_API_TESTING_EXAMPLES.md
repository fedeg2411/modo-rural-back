# 🧪 Ejemplos de Testing - API Tienda ModoRural

## 📋 Contenido

1. [Ejemplos CURL](#ejemplos-curl)
2. [Ejemplos JavaScript/Fetch](#ejemplos-javascriptfetch)
3. [Ejemplos TypeScript/Axios](#ejemplos-typescriptaxios)
4. [Ejemplos React Hooks](#ejemplos-react-hooks)
5. [Testing Postman](#testing-postman)

---

## Ejemplos CURL

### 1. Buscar Publicaciones

```bash
# Búsqueda simple
curl -X GET "http://localhost:3000/listings?q=zapatos&page=1&limit=10"

# Búsqueda con filtros completos
curl -X GET "http://localhost:3000/listings?q=zapatos&categoryId=cat-456&condition=nuevo&isApproved=true&page=1&limit=20"

# Búsqueda por empresa
curl -X GET "http://localhost:3000/listings?companyId=company-123&page=1&limit=20"
```

### 2. Obtener Top Vistas (Últimas 48h)

```bash
curl -X GET "http://localhost:3000/listings/top-viewed/last-48h?limit=5"
```

### 3. Obtener Publicaciones Recientes

```bash
curl -X GET "http://localhost:3000/listings/latest?limit=8"
```

### 4. Obtener Publicaciones de Categoría

```bash
curl -X GET "http://localhost:3000/listings/latest-by-category/cat-456?limit=8"
```

### 5. Obtener Detalle Completo

```bash
curl -X GET "http://localhost:3000/listings/uuid-123"
```

### 6. Obtener WhatsApp de Publicación

```bash
curl -X GET "http://localhost:3000/listings/uuid-123/whatsapp"
```

### 7. Crear Publicación (Autenticado)

```bash
curl -X POST "http://localhost:3000/listings" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Bicicleta Mountain Bike",
    "description": "Bicicleta nueva, sin usar",
    "condition": "nuevo",
    "companyId": "company-123",
    "whatsappNumber": "+598912345678",
    "prices": [
      {
        "currency": "USD",
        "amount": 450.00
      }
    ],
    "listingCategories": [
      {
        "categoryId": "cat-789"
      }
    ]
  }'
```

### 8. Actualizar Publicación

```bash
curl -X PATCH "http://localhost:3000/listings/uuid-123" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Título actualizado",
    "description": "Nueva descripción",
    "whatsappNumber": "+598987654321"
  }'
```

### 9. Eliminar Publicación

```bash
curl -X DELETE "http://localhost:3000/listings/uuid-123" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 10. Activar Publicación

```bash
curl -X PATCH "http://localhost:3000/listings/uuid-123/active?active=true" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 11. Desactivar Publicación

```bash
curl -X PATCH "http://localhost:3000/listings/uuid-123/active?active=false" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 12. Aprobar Publicación (Admin)

```bash
curl -X PATCH "http://localhost:3000/listings/uuid-123/approve?approved=true" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 13. Registrar Vista

```bash
curl -X POST "http://localhost:3000/listings/uuid-123/view"
```

### 14. Registrar Clic

```bash
curl -X POST "http://localhost:3000/listings/uuid-123/click"
```

---

## Ejemplos JavaScript/Fetch

### 1. Función Genérica de Request

```javascript
/**
 * Helper para hacer requests a la API
 */
async function apiRequest(method, endpoint, data = null, token = null) {
  const url = `http://localhost:3000${endpoint}`;
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  };

  // Agregar token si está disponible
  if (token) {
    options.headers['Authorization'] = `Bearer ${token}`;
  }

  // Agregar body si hay datos
  if (data) {
    options.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(url, options);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error:', error);
    throw error;
  }
}
```

### 2. Búsqueda de Publicaciones

```javascript
async function searchListings(query, page = 1, limit = 20) {
  const params = new URLSearchParams({
    q: query,
    page,
    limit,
    isApproved: 'true',
  });

  return apiRequest('GET', `/listings?${params}`);
}

// Usar
const results = await searchListings('zapatos', 1, 10);
console.log(results);
```

### 3. Búsqueda Avanzada con Filtros

```javascript
async function advancedSearch(filters = {}) {
  const {
    q = '',
    categoryId = null,
    condition = null,
    companyId = null,
    page = 1,
    limit = 20,
  } = filters;

  const params = new URLSearchParams({
    page,
    limit,
    isApproved: 'true',
  });

  if (q) params.append('q', q);
  if (categoryId) params.append('categoryId', categoryId);
  if (condition) params.append('condition', condition);
  if (companyId) params.append('companyId', companyId);

  return apiRequest('GET', `/listings?${params}`);
}

// Usar
const results = await advancedSearch({
  q: 'zapatos',
  categoryId: 'cat-456',
  condition: 'nuevo',
  page: 1,
  limit: 20,
});
```

### 4. Obtener Top Vistas

```javascript
async function getTopViewed(limit = 8) {
  return apiRequest('GET', `/listings/top-viewed/last-48h?limit=${limit}`);
}

// Usar
const topItems = await getTopViewed(5);
```

### 5. Crear Publicación

```javascript
async function createListing(data, token) {
  return apiRequest('POST', '/listings', data, token);
}

// Usar
const newListing = await createListing(
  {
    title: 'Mi nuevo producto',
    description: 'Descripción del producto',
    condition: 'nuevo',
    companyId: 'company-123',
    whatsappNumber: '+598912345678',
    prices: [{ currency: 'USD', amount: 99.99 }],
    listingCategories: [{ categoryId: 'cat-456' }],
  },
  'YOUR_JWT_TOKEN'
);
```

### 6. Actualizar Publicación

```javascript
async function updateListing(id, data, token) {
  return apiRequest('PATCH', `/listings/${id}`, data, token);
}

// Usar
const updated = await updateListing(
  'uuid-123',
  { title: 'Título actualizado', description: 'Nueva descripción' },
  'YOUR_JWT_TOKEN'
);
```

### 7. Registrar Vista

```javascript
async function recordView(listingId) {
  return apiRequest('POST', `/listings/${listingId}/view`);
}

// Usar
await recordView('uuid-123');
```

### 8. Registrar Clic

```javascript
async function recordClick(listingId) {
  return apiRequest('POST', `/listings/${listingId}/click`);
}

// Usar
await recordClick('uuid-123');
```

---

## Ejemplos TypeScript/Axios

### 1. Cliente API Tipado

```typescript
import axios, { AxiosInstance } from 'axios';

interface Listing {
  id: string;
  title: string;
  description: string;
  condition: string;
  isActive: boolean;
  isApproved: boolean;
  prices: Array<{ currency: string; amount: number }>;
  media: any[];
}

interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

class ListingsApiClient {
  private api: AxiosInstance;

  constructor(baseURL = 'http://localhost:3000', token?: string) {
    this.api = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (token) {
      this.api.defaults.headers['Authorization'] = `Bearer ${token}`;
    }
  }

  /**
   * Buscar publicaciones
   */
  async search(
    query?: string,
    page = 1,
    limit = 20
  ): Promise<PaginatedResponse<Listing>> {
    const { data } = await this.api.get('/listings', {
      params: {
        q: query,
        page,
        limit,
        isApproved: true,
      },
    });
    return data;
  }

  /**
   * Búsqueda avanzada
   */
  async advancedSearch(filters: {
    q?: string;
    categoryId?: string;
    condition?: string;
    companyId?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Listing>> {
    const { data } = await this.api.get('/listings', {
      params: {
        ...filters,
        isApproved: true,
      },
    });
    return data;
  }

  /**
   * Obtener top vistas
   */
  async getTopViewed(limit = 8): Promise<Listing[]> {
    const { data } = await this.api.get('/listings/top-viewed/last-48h', {
      params: { limit },
    });
    return data;
  }

  /**
   * Obtener recientes
   */
  async getLatest(limit = 8): Promise<Listing[]> {
    const { data } = await this.api.get('/listings/latest', {
      params: { limit },
    });
    return data;
  }

  /**
   * Obtener detalle
   */
  async getById(id: string): Promise<Listing> {
    const { data } = await this.api.get(`/listings/${id}`);
    return data;
  }

  /**
   * Crear publicación
   */
  async create(listing: Partial<Listing>): Promise<Listing> {
    const { data } = await this.api.post('/listings', listing);
    return data;
  }

  /**
   * Actualizar publicación
   */
  async update(id: string, updates: Partial<Listing>): Promise<Listing> {
    const { data } = await this.api.patch(`/listings/${id}`, updates);
    return data;
  }

  /**
   * Eliminar publicación
   */
  async delete(id: string): Promise<{ message: string }> {
    const { data } = await this.api.delete(`/listings/${id}`);
    return data;
  }

  /**
   * Registrar vista
   */
  async recordView(id: string): Promise<{ id: string; viewCount: number }> {
    const { data } = await this.api.post(`/listings/${id}/view`);
    return data;
  }

  /**
   * Registrar clic
   */
  async recordClick(id: string): Promise<{ id: string; clickCount: number }> {
    const { data } = await this.api.post(`/listings/${id}/click`);
    return data;
  }
}

// Usar
const client = new ListingsApiClient('http://localhost:3000', 'YOUR_JWT_TOKEN');
const results = await client.search('zapatos', 1, 20);
console.log(results);
```

---

## Ejemplos React Hooks

### 1. Hook useListings

```typescript
import { useState, useEffect, useCallback } from 'react';

interface UseListingsParams {
  query?: string;
  categoryId?: string;
  condition?: string;
  page?: number;
  limit?: number;
}

export const useListings = (params: UseListingsParams = {}) => {
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [pagination, setPagination] = useState({
    page: params.page || 1,
    limit: params.limit || 20,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const fetchListings = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const searchParams = new URLSearchParams({
        page: String(pagination.page),
        limit: String(pagination.limit),
        isApproved: 'true',
      });

      if (params.query) searchParams.append('q', params.query);
      if (params.categoryId) searchParams.append('categoryId', params.categoryId);
      if (params.condition) searchParams.append('condition', params.condition);

      const response = await fetch(
        `http://localhost:3000/listings?${searchParams}`
      );

      if (!response.ok) throw new Error('Failed to fetch listings');

      const data = await response.json();
      setListings(data.items);
      setTotal(data.total);
      setPagination({
        page: data.page,
        limit: data.limit,
        totalPages: data.totalPages,
        hasNextPage: data.hasNextPage,
        hasPreviousPage: data.hasPreviousPage,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, params]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const goToPage = useCallback((page: number) => {
    setPagination((prev) => ({ ...prev, page }));
  }, []);

  return {
    listings,
    loading,
    error,
    total,
    pagination,
    goToPage,
    refetch: fetchListings,
  };
};
```

### 2. Componente de Búsqueda

```typescript
import React, { useState } from 'react';
import { useListings } from './hooks/useListings';

export const SearchListings: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('');

  const {
    listings,
    loading,
    error,
    pagination,
    goToPage,
  } = useListings({
    query: searchTerm,
    categoryId: category,
  });

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    goToPage(1); // Reset a página 1
  };

  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <input
        type="text"
        placeholder="Buscar publicaciones..."
        value={searchTerm}
        onChange={handleSearch}
      />

      <div className="listings-grid">
        {loading ? (
          <p>Cargando...</p>
        ) : (
          listings.map((listing) => (
            <div key={listing.id} className="listing-card">
              <h3>{listing.title}</h3>
              <p>{listing.description}</p>
              <span className="price">
                ${listing.prices[0]?.amount}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Paginación */}
      <div className="pagination">
        <button
          disabled={!pagination.hasPreviousPage}
          onClick={() => goToPage(pagination.page - 1)}
        >
          Anterior
        </button>
        <span>
          Página {pagination.page} de {pagination.totalPages}
        </span>
        <button
          disabled={!pagination.hasNextPage}
          onClick={() => goToPage(pagination.page + 1)}
        >
          Siguiente
        </button>
      </div>
    </div>
  );
};
```

### 3. Hook useMetrics

```typescript
export const useMetrics = () => {
  const recordView = async (listingId: string) => {
    try {
      await fetch(`http://localhost:3000/listings/${listingId}/view`, {
        method: 'POST',
      });
    } catch (error) {
      console.error('Error recording view:', error);
    }
  };

  const recordClick = async (listingId: string) => {
    try {
      await fetch(`http://localhost:3000/listings/${listingId}/click`, {
        method: 'POST',
      });
    } catch (error) {
      console.error('Error recording click:', error);
    }
  };

  return { recordView, recordClick };
};
```

---

## Testing Postman

### 1. Importar Collection

```json
{
  "info": {
    "name": "ModoRural Listings API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Búsqueda General",
      "request": {
        "method": "GET",
        "url": {
          "raw": "http://localhost:3000/listings?q=zapatos&page=1&limit=20",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3000",
          "path": ["listings"],
          "query": [
            { "key": "q", "value": "zapatos" },
            { "key": "page", "value": "1" },
            { "key": "limit", "value": "20" }
          ]
        }
      }
    },
    {
      "name": "Top Vistas (48h)",
      "request": {
        "method": "GET",
        "url": {
          "raw": "http://localhost:3000/listings/top-viewed/last-48h?limit=8",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3000",
          "path": ["listings", "top-viewed", "last-48h"],
          "query": [{ "key": "limit", "value": "8" }]
        }
      }
    },
    {
      "name": "Crear Publicación",
      "request": {
        "method": "POST",
        "header": [
          { "key": "Authorization", "value": "Bearer {{JWT_TOKEN}}" },
          { "key": "Content-Type", "value": "application/json" }
        ],
        "url": {
          "raw": "http://localhost:3000/listings",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3000",
          "path": ["listings"]
        },
        "body": {
          "mode": "raw",
          "raw": "{\"title\": \"Test Product\", \"description\": \"Test\", \"condition\": \"nuevo\"}"
        }
      }
    }
  ]
}
```

### 2. Variables de Entorno en Postman

```json
{
  "base_url": "http://localhost:3000",
  "JWT_TOKEN": "your_supabase_jwt_token",
  "listing_id": "uuid-123"
}
```

---

**Versión**: 1.0.0 | **Última Actualización**: 18 Dic 2025
