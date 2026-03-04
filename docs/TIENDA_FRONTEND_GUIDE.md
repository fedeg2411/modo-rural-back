# 🎨 Guía Frontend - API Tienda ModoRural

## 🏗️ Arquitectura Recomendada

```
src/
├── components/
│   ├── Listings/
│   │   ├── ListingsGrid.tsx
│   │   ├── ListingCard.tsx
│   │   ├── SearchBar.tsx
│   │   └── FilterPanel.tsx
│   └── Pagination/
│       └── PaginationControls.tsx
├── hooks/
│   ├── useListings.ts
│   ├── useMetrics.ts
│   └── useSearch.ts
├── services/
│   ├── api/
│   │   ├── listingsApi.ts
│   │   └── client.ts
│   └── cache/
│       └── listingCache.ts
├── types/
│   └── listings.ts
└── pages/
    ├── SearchPage.tsx
    ├── HomePage.tsx
    ├── ListingDetail.tsx
    └── UserPanel.tsx
```

---

## 🔧 Configuración del Cliente API

### 1. Environment Configuration

```typescript
// src/config/environment.ts
export const environment = {
  apiUrl: process.env.REACT_APP_API_URL || 'http://localhost:3000',
  supabaseUrl: process.env.REACT_APP_SUPABASE_URL,
  supabaseKey: process.env.REACT_APP_SUPABASE_KEY,
  
  // API Settings
  defaultPageSize: 20,
  maxPageSize: 100,
  
  // Cache Settings
  cacheTimeout: 3600000, // 1 hora
  cacheStrategy: 'memory', // or 'localStorage'
  
  // Feature Flags
  enableMetrics: true,
  enableAutoComplete: true,
  enableGeoLocation: false,
};
```

### 2. API Client Service

```typescript
// src/services/api/listingsApi.ts
import axios, { AxiosInstance } from 'axios';
import { environment } from '../../config/environment';

class ListingsApiService {
  private api: AxiosInstance;
  private token: string | null = null;

  constructor() {
    this.api = axios.create({
      baseURL: environment.apiUrl,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Interceptor para agregar token
    this.api.interceptors.request.use((config) => {
      if (this.token) {
        config.headers.Authorization = `Bearer ${this.token}`;
      }
      return config;
    });

    // Interceptor para manejar errores
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Renovar token
          this.onTokenExpired();
        }
        return Promise.reject(error);
      }
    );
  }

  setToken(token: string) {
    this.token = token;
  }

  private onTokenExpired() {
    // Dispatch evento para renovar token
    window.dispatchEvent(new Event('tokenExpired'));
  }

  // Métodos de la API
  async searchListings(params: SearchParams) {
    const response = await this.api.get('/listings', { params });
    return response.data;
  }

  async getTopViewed(limit = 8) {
    const response = await this.api.get(
      `/listings/top-viewed/last-48h?limit=${limit}`
    );
    return response.data;
  }

  async getLatest(limit = 8) {
    const response = await this.api.get(`/listings/latest?limit=${limit}`);
    return response.data;
  }

  async getLatestByCategory(categoryId: string, limit = 8) {
    const response = await this.api.get(
      `/listings/latest-by-category/${categoryId}?limit=${limit}`
    );
    return response.data;
  }

  async getListingById(id: string) {
    const response = await this.api.get(`/listings/${id}`);
    return response.data;
  }

  async getWhatsapp(id: string) {
    const response = await this.api.get(`/listings/${id}/whatsapp`);
    return response.data;
  }

  async createListing(data: CreateListingDto) {
    const response = await this.api.post('/listings', data);
    return response.data;
  }

  async updateListing(id: string, data: UpdateListingDto) {
    const response = await this.api.patch(`/listings/${id}`, data);
    return response.data;
  }

  async deleteListing(id: string) {
    const response = await this.api.delete(`/listings/${id}`);
    return response.data;
  }

  async toggleActive(id: string, active: boolean) {
    const response = await this.api.patch(
      `/listings/${id}/active?active=${active}`
    );
    return response.data;
  }

  async approveListing(id: string, approved: boolean) {
    const response = await this.api.patch(
      `/listings/${id}/approve?approved=${approved}`
    );
    return response.data;
  }

  async recordView(id: string) {
    await this.api.post(`/listings/${id}/view`);
  }

  async recordClick(id: string) {
    await this.api.post(`/listings/${id}/click`);
  }
}

export const listingsApi = new ListingsApiService();
```

---

## 🪝 Custom Hooks

### 1. useListings Hook

```typescript
// src/hooks/useListings.ts
import { useState, useEffect, useCallback, useRef } from 'react';
import { listingsApi } from '../services/api/listingsApi';

export interface UseListingsOptions {
  query?: string;
  categoryId?: string;
  condition?: string;
  page?: number;
  limit?: number;
  autoFetch?: boolean;
}

export const useListings = (options: UseListingsOptions = {}) => {
  const {
    query = '',
    categoryId = '',
    condition = '',
    page = 1,
    limit = 20,
    autoFetch = true,
  } = options;

  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page,
    limit,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const cacheRef = useRef<Map<string, any>>(new Map());

  const getCacheKey = useCallback(() => {
    return `${query}|${categoryId}|${condition}|${page}|${limit}`;
  }, [query, categoryId, condition, page, limit]);

  const fetchListings = useCallback(async () => {
    const cacheKey = getCacheKey();

    // Verificar caché
    if (cacheRef.current.has(cacheKey)) {
      const cached = cacheRef.current.get(cacheKey);
      setListings(cached.items);
      setPagination({
        ...cached.pagination,
        page,
      });
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await listingsApi.searchListings({
        q: query || undefined,
        categoryId: categoryId || undefined,
        condition: condition || undefined,
        page,
        limit,
      });

      setListings(response.items);
      setPagination({
        page: response.page,
        limit: response.limit,
        total: response.total,
        totalPages: response.totalPages,
        hasNextPage: response.hasNextPage,
        hasPreviousPage: response.hasPreviousPage,
      });

      // Guardar en caché
      cacheRef.current.set(cacheKey, {
        items: response.items,
        pagination: response,
      });

      // Limpiar caché antiguo si es muy grande
      if (cacheRef.current.size > 50) {
        const firstKey = cacheRef.current.keys().next().value;
        cacheRef.current.delete(firstKey);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Error desconocido'
      );
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, [query, categoryId, condition, page, limit, getCacheKey]);

  useEffect(() => {
    if (autoFetch) {
      fetchListings();
    }
  }, [fetchListings, autoFetch]);

  const goToPage = useCallback((newPage: number) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
  }, []);

  const clearCache = useCallback(() => {
    cacheRef.current.clear();
  }, []);

  return {
    listings,
    loading,
    error,
    pagination,
    goToPage,
    refetch: fetchListings,
    clearCache,
  };
};
```

### 2. useMetrics Hook

```typescript
// src/hooks/useMetrics.ts
import { useCallback } from 'react';
import { listingsApi } from '../services/api/listingsApi';

export const useMetrics = () => {
  const recordView = useCallback(async (listingId: string) => {
    try {
      await listingsApi.recordView(listingId);
    } catch (error) {
      console.error('Error recording view:', error);
    }
  }, []);

  const recordClick = useCallback(async (listingId: string) => {
    try {
      await listingsApi.recordClick(listingId);
    } catch (error) {
      console.error('Error recording click:', error);
    }
  }, []);

  return { recordView, recordClick };
};
```

### 3. useSearch Hook (Con Debounce)

```typescript
// src/hooks/useSearch.ts
import { useState, useCallback, useRef } from 'react';

export const useSearch = (onSearch: (query: string) => void) => {
  const [searchTerm, setSearchTerm] = useState('');
  const debounceTimer = useRef<NodeJS.Timeout>();

  const handleSearch = useCallback(
    (value: string) => {
      setSearchTerm(value);

      // Limpiar timer anterior
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }

      // Configurar nuevo timer (300ms debounce)
      debounceTimer.current = setTimeout(() => {
        onSearch(value);
      }, 300);
    },
    [onSearch]
  );

  return { searchTerm, handleSearch };
};
```

---

## 🧩 Componentes React

### 1. SearchBar Component

```typescript
// src/components/Listings/SearchBar.tsx
import React from 'react';
import { useSearch } from '../../hooks/useSearch';
import styles from './SearchBar.module.css';

interface SearchBarProps {
  onSearch: (query: string) => void;
  placeholder?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  placeholder = 'Buscar publicaciones...',
}) => {
  const { searchTerm, handleSearch } = useSearch(onSearch);

  return (
    <div className={styles.searchContainer}>
      <input
        type="text"
        value={searchTerm}
        onChange={(e) => handleSearch(e.target.value)}
        placeholder={placeholder}
        className={styles.input}
      />
      {searchTerm && (
        <button
          onClick={() => handleSearch('')}
          className={styles.clearBtn}
        >
          ✕
        </button>
      )}
    </div>
  );
};
```

### 2. ListingCard Component

```typescript
// src/components/Listings/ListingCard.tsx
import React, { useEffect } from 'react';
import { useMetrics } from '../../hooks/useMetrics';
import styles from './ListingCard.module.css';

interface ListingCardProps {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  price: number;
  currency: string;
  condition: string;
  onClick?: () => void;
}

export const ListingCard: React.FC<ListingCardProps> = ({
  id,
  title,
  description,
  imageUrl,
  price,
  currency,
  condition,
  onClick,
}) => {
  const { recordView, recordClick } = useMetrics();

  // Registrar vista cuando el componente se renderiza
  useEffect(() => {
    recordView(id);
  }, [id, recordView]);

  const handleClick = () => {
    recordClick(id);
    onClick?.();
  };

  return (
    <div className={styles.card} onClick={handleClick}>
      <img src={imageUrl} alt={title} className={styles.image} />
      <div className={styles.content}>
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.description}>{description}</p>
        <div className={styles.footer}>
          <span className={styles.price}>
            {currency} ${price.toFixed(2)}
          </span>
          <span className={styles.condition}>{condition}</span>
        </div>
      </div>
    </div>
  );
};
```

### 3. ListingsGrid Component

```typescript
// src/components/Listings/ListingsGrid.tsx
import React from 'react';
import { ListingCard } from './ListingCard';
import { PaginationControls } from '../Pagination/PaginationControls';
import { useListings } from '../../hooks/useListings';
import styles from './ListingsGrid.module.css';

interface ListingsGridProps {
  query?: string;
  categoryId?: string;
  condition?: string;
}

export const ListingsGrid: React.FC<ListingsGridProps> = ({
  query = '',
  categoryId = '',
  condition = '',
}) => {
  const {
    listings,
    loading,
    error,
    pagination,
    goToPage,
  } = useListings({
    query,
    categoryId,
    condition,
    page: 1,
    limit: 20,
  });

  if (error) {
    return <div className={styles.error}>Error: {error}</div>;
  }

  if (loading && listings.length === 0) {
    return <div className={styles.loading}>Cargando...</div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.grid}>
        {listings.map((listing) => (
          <ListingCard
            key={listing.id}
            id={listing.id}
            title={listing.title}
            description={listing.description}
            imageUrl={listing.media?.[0]?.url || '/placeholder.jpg'}
            price={listing.prices?.[0]?.amount || 0}
            currency={listing.prices?.[0]?.currency || 'USD'}
            condition={listing.condition}
          />
        ))}
      </div>

      {pagination.totalPages > 1 && (
        <PaginationControls
          currentPage={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={goToPage}
        />
      )}
    </div>
  );
};
```

### 4. PaginationControls Component

```typescript
// src/components/Pagination/PaginationControls.tsx
import React from 'react';
import styles from './PaginationControls.module.css';

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const PaginationControls: React.FC<PaginationControlsProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  const canGoPrevious = currentPage > 1;
  const canGoNext = currentPage < totalPages;

  return (
    <div className={styles.pagination}>
      <button
        disabled={!canGoPrevious}
        onClick={() => onPageChange(currentPage - 1)}
        className={styles.btn}
      >
        ← Anterior
      </button>

      <span className={styles.info}>
        Página {currentPage} de {totalPages}
      </span>

      <button
        disabled={!canGoNext}
        onClick={() => onPageChange(currentPage + 1)}
        className={styles.btn}
      >
        Siguiente →
      </button>
    </div>
  );
};
```

---

## 🎨 Estilos CSS Recomendados

### SearchBar.module.css

```css
.searchContainer {
  position: relative;
  width: 100%;
  max-width: 600px;
}

.input {
  width: 100%;
  padding: 12px 40px 12px 16px;
  font-size: 16px;
  border: 1px solid #ddd;
  border-radius: 8px;
  outline: none;
  transition: border-color 0.2s;
}

.input:focus {
  border-color: #4CAF50;
  box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
}

.clearBtn {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #999;
}
```

### ListingCard.module.css

```css
.card {
  border: 1px solid #eee;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.2s;
  cursor: pointer;
}

.card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.image {
  width: 100%;
  height: 200px;
  object-fit: cover;
}

.content {
  padding: 16px;
}

.title {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
}

.description {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #666;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price {
  font-size: 18px;
  font-weight: 700;
  color: #4CAF50;
}

.condition {
  font-size: 12px;
  background: #f0f0f0;
  padding: 4px 8px;
  border-radius: 4px;
}
```

---

## 🚀 Environment Variables (.env)

```
REACT_APP_API_URL=http://localhost:3000
REACT_APP_SUPABASE_URL=https://your-project.supabase.co
REACT_APP_SUPABASE_KEY=your-public-key
REACT_APP_API_TIMEOUT=10000
REACT_APP_ENABLE_METRICS=true
```

---

## 📦 Dependencias Recomendadas

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "axios": "^1.6.0",
    "@supabase/supabase-js": "^2.38.0",
    "zustand": "^4.4.0"
  },
  "devDependencies": {
    "typescript": "^5.3.0",
    "@types/react": "^18.2.0",
    "@testing-library/react": "^14.1.0"
  }
}
```

---

**Versión**: 1.0.0 | **Última Actualización**: 18 Dic 2025
