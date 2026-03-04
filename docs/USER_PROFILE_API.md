# 👤 API de Perfil de Usuario - Documentación Completa

> **Versión:** 1.0
> **Estado:** ✅ PRODUCCIÓN LISTA
> **Fecha:** 12 de Diciembre de 2025

---

## 📋 Tabla de Contenidos

1. [Resumen](#resumen)
2. [Endpoints](#endpoints)
3. [Ejemplos de Código](#ejemplos-de-código)
4. [Flujos Completos](#flujos-completos)
5. [React Hook & Componentes](#react-hook--componentes)
6. [Ejemplos en cURL](#ejemplos-en-curl)
7. [Errores Comunes](#errores-comunes)
8. [FAQ](#faq)

---

## 📌 Resumen

Nuevos endpoints para obtener información de perfil de usuario y todas sus publicaciones, **similar a los endpoints de empresa pero a nivel usuario**.

### ✨ Lo Nuevo:

- Obtener perfil del usuario
- Ver **todas las publicaciones** de un usuario
- Filtrar publicaciones por categoría
- Ver **solo categorías con publicaciones** (para sidebar)
- Obtener estadísticas de publicaciones

---

## 📡 Endpoints

### 1️⃣ GET /users/:userId
**Obtiene el perfil completo del usuario**

```
GET /users/:userId
```

**Parámetros:**
- `userId` - UUID del usuario (su `auth_user_id`)

**Respuesta 200:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "authUserId": "550e8400-e29b-41d4-a716-446655440000",
  "email": "usuario@ejemplo.com",
  "name": "Juan",
  "lastName": "Pérez",
  "location": "Buenos Aires, Argentina",
  "phone": "+54 9 11 1234-5678",
  "role": "usuario",
  "createdAt": "2025-12-01T10:30:00Z"
}
```

**Respuesta 404:**
```json
{
  "statusCode": 404,
  "message": "Usuario con ID 550e8400-e29b-41d4-a716-446655440000 no encontrado",
  "error": "Not Found"
}
```

---

### 2️⃣ GET /users/me/profile
**Obtiene el perfil del usuario autenticado**

```
GET /users/me/profile
Authorization: Bearer <JWT>
```

**Respuesta 200:** (idéntica al endpoint anterior)

---

### 3️⃣ GET /users/:userId/listings
**Obtiene TODAS las publicaciones del usuario enriquecidas**

Incluye: imagen principal, precio, categorías, estadísticas.

```
GET /users/:userId/listings
```

**Respuesta 200:**
```json
[
  {
    "id": "850e8400-e29b-41d4-a716-446655440001",
    "title": "Tractor Massey Ferguson 290",
    "description": "Tractor en perfecto estado, muy poco uso",
    "year": 2018,
    "hours": 2500,
    "condition": "Excelente",
    "locationCity": "Buenos Aires",
    "locationProvince": "Buenos Aires",
    "locationCountryCode": "AR",
    "isVerified": true,
    "isActive": true,
    "views": 1250,
    "clicks": 87,
    "price": 45000,
    "currency": "USD",
    "discountPercent": 5,
    "imageUrl": "https://supabase-url/listings/image-1.jpg",
    "createdAt": "2025-12-10T14:30:00Z",
    "updatedAt": "2025-12-10T14:30:00Z",
    "categories": [
      { "id": "cat-1", "name": "Tractores" },
      { "id": "cat-2", "name": "Maquinaria Agrícola" }
    ]
  },
  {
    "id": "850e8400-e29b-41d4-a716-446655440002",
    "title": "Sembradora John Deere 1900",
    "description": "Sembradora de precisión con GPS",
    "year": 2020,
    "hours": 1200,
    "condition": "Muy Bueno",
    "locationCity": "Córdoba",
    "locationProvince": "Córdoba",
    "locationCountryCode": "AR",
    "isVerified": true,
    "isActive": true,
    "views": 850,
    "clicks": 62,
    "price": 32000,
    "currency": "USD",
    "discountPercent": 0,
    "imageUrl": "https://supabase-url/listings/image-2.jpg",
    "createdAt": "2025-12-09T09:15:00Z",
    "updatedAt": "2025-12-09T09:15:00Z",
    "categories": [
      { "id": "cat-3", "name": "Sembradoras" }
    ]
  }
]
```

---

### 4️⃣ GET /users/:userId/listings/category/:categoryId
**Obtiene publicaciones filtradas por categoría específica**

```
GET /users/:userId/listings/category/:categoryId
```

**Parámetros:**
- `userId` - UUID del usuario
- `categoryId` - UUID de la categoría

**Respuesta 200:** (Array de publicaciones, igual al anterior)

---

### 5️⃣ GET /users/:userId/listings-by-category
**Obtiene SOLO las categorías que tienen al menos UNA publicación**

Perfecto para sidebars y menús de filtros.

```
GET /users/:userId/listings-by-category
```

**Respuesta 200:**
```json
[
  {
    "id": "cat-1",
    "name": "Tractores",
    "count": 3
  },
  {
    "id": "cat-2",
    "name": "Maquinaria Agrícola",
    "count": 2
  },
  {
    "id": "cat-3",
    "name": "Sembradoras",
    "count": 1
  }
]
```

---

### 6️⃣ GET /users/:userId/listings/stats
**Obtiene estadísticas de publicaciones del usuario**

```
GET /users/:userId/listings/stats
```

**Respuesta 200:**
```json
{
  "totalListings": 5,
  "totalViews": 3250,
  "totalClicks": 215,
  "activeListings": 4,
  "verifiedListings": 5,
  "totalCategories": 3
}
```

---

## 💻 Ejemplos de Código

### JavaScript/TypeScript

#### Obtener perfil de usuario
```javascript
async function getUserProfile(userId) {
  const response = await fetch(`/users/${userId}`);
  return await response.json();
}

// Uso
const profile = await getUserProfile('550e8400-e29b-41d4-a716-446655440000');
console.log(profile.name, profile.email);
```

---

#### Obtener todas las publicaciones
```javascript
async function getUserListings(userId) {
  const response = await fetch(`/users/${userId}/listings`);
  return await response.json();
}

// Uso
const listings = await getUserListings('550e8400-e29b-41d4-a716-446655440000');
listings.forEach(listing => {
  console.log(`${listing.title} - ${listing.price} ${listing.currency}`);
  console.log(`Vistas: ${listing.views} | Clics: ${listing.clicks}`);
});
```

---

#### Obtener categorías con publicaciones
```javascript
async function getUserCategories(userId) {
  const response = await fetch(`/users/${userId}/listings-by-category`);
  return await response.json();
}

// Uso - Para mostrar en sidebar
const categories = await getUserCategories('550e8400-e29b-41d4-a716-446655440000');
categories.forEach(cat => {
  console.log(`${cat.name} (${cat.count} publicaciones)`);
});
```

---

#### Filtrar por categoría
```javascript
async function getListingsByCategory(userId, categoryId) {
  const response = await fetch(`/users/${userId}/listings/category/${categoryId}`);
  return await response.json();
}

// Uso
const listings = await getListingsByCategory(
  '550e8400-e29b-41d4-a716-446655440000',
  'cat-1'
);
```

---

#### Obtener estadísticas
```javascript
async function getListingsStats(userId) {
  const response = await fetch(`/users/${userId}/listings/stats`);
  return await response.json();
}

// Uso
const stats = await getListingsStats('550e8400-e29b-41d4-a716-446655440000');
console.log(`Total publicaciones: ${stats.totalListings}`);
console.log(`Total vistas: ${stats.totalViews}`);
console.log(`CTR: ${((stats.totalClicks / stats.totalViews) * 100).toFixed(2)}%`);
```

---

## 🔄 Flujos Completos

### Flujo 1: Ver Perfil y Publicaciones de un Usuario

```javascript
async function viewUserProfile(userId) {
  try {
    // Paso 1: Obtener perfil
    const profile = await fetch(`/users/${userId}`).then(r => r.json());
    console.log(`Perfil de ${profile.name}`);

    // Paso 2: Obtener estadísticas
    const stats = await fetch(`/users/${userId}/listings/stats`).then(r => r.json());
    console.log(`${stats.totalListings} publicaciones, ${stats.totalViews} vistas`);

    // Paso 3: Obtener categorías
    const categories = await fetch(`/users/${userId}/listings-by-category`).then(r => r.json());
    console.log(`Categorías: ${categories.map(c => c.name).join(', ')}`);

    // Paso 4: Obtener todas las publicaciones
    const listings = await fetch(`/users/${userId}/listings`).then(r => r.json());
    listings.forEach(listing => {
      console.log(`  - ${listing.title} ($${listing.price})`);
    });

  } catch (error) {
    console.error('Error:', error.message);
  }
}

// Uso
await viewUserProfile('550e8400-e29b-41d4-a716-446655440000');
```

---

### Flujo 2: Filtrar Publicaciones por Categoría

```javascript
async function filterByCategory(userId, categoryName) {
  try {
    // Obtener categorías disponibles
    const categories = await fetch(`/users/${userId}/listings-by-category`).then(r => r.json());
    
    // Buscar la categoría
    const category = categories.find(c => c.name === categoryName);
    if (!category) {
      console.log(`Categoría "${categoryName}" no encontrada`);
      return;
    }

    // Obtener publicaciones de esa categoría
    const listings = await fetch(`/users/${userId}/listings/category/${category.id}`)
      .then(r => r.json());
    
    console.log(`Publicaciones en "${categoryName}":`);
    listings.forEach(listing => {
      console.log(`  - ${listing.title}: ${listing.views} vistas, ${listing.clicks} clics`);
    });

  } catch (error) {
    console.error('Error:', error.message);
  }
}

// Uso
await filterByCategory('550e8400-e29b-41d4-a716-446655440000', 'Tractores');
```

---

## ⚛️ React Hook & Componentes

### Hook personalizado: useUserProfile

```jsx
import { useState, useEffect } from 'react';

export function useUserProfile(userId) {
  const [profile, setProfile] = useState(null);
  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, listingsRes, categoriesRes, statsRes] = await Promise.all([
          fetch(`/users/${userId}`),
          fetch(`/users/${userId}/listings`),
          fetch(`/users/${userId}/listings-by-category`),
          fetch(`/users/${userId}/listings/stats`)
        ]);

        setProfile(await profileRes.json());
        setListings(await listingsRes.json());
        setCategories(await categoriesRes.json());
        setStats(await statsRes.json());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (userId) fetchData();
  }, [userId]);

  return { profile, listings, categories, stats, loading, error };
}
```

---

### Componente: ProfileHeader

```jsx
export function ProfileHeader({ profile, stats }) {
  if (!profile || !stats) return <div>Cargando...</div>;

  return (
    <div style={{ padding: '20px', borderBottom: '1px solid #eee' }}>
      <h1>{profile.name} {profile.lastName}</h1>
      <p>{profile.email}</p>
      <p>{profile.location}</p>
      <p>{profile.phone}</p>

      <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
        <div>
          <strong>{stats.totalListings}</strong>
          <p>Publicaciones</p>
        </div>
        <div>
          <strong>{stats.totalViews}</strong>
          <p>Vistas</p>
        </div>
        <div>
          <strong>{stats.totalClicks}</strong>
          <p>Clics</p>
        </div>
        <div>
          <strong>{((stats.totalClicks / (stats.totalViews || 1)) * 100).toFixed(2)}%</strong>
          <p>CTR</p>
        </div>
      </div>
    </div>
  );
}
```

---

### Componente: CategoryFilter

```jsx
export function CategoryFilter({ categories, selectedCategory, onSelectCategory }) {
  return (
    <div style={{ marginBottom: '20px' }}>
      <h3>Filtrar por Categoría</h3>
      <button onClick={() => onSelectCategory(null)}>Todos</button>
      {categories.map(cat => (
        <button
          key={cat.id}
          onClick={() => onSelectCategory(cat.id)}
          style={{
            marginLeft: '10px',
            fontWeight: selectedCategory === cat.id ? 'bold' : 'normal',
            backgroundColor: selectedCategory === cat.id ? '#007bff' : '#f0f0f0',
            color: selectedCategory === cat.id ? 'white' : 'black',
            padding: '8px 12px',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          {cat.name} ({cat.count})
        </button>
      ))}
    </div>
  );
}
```

---

### Componente: ListingsGrid

```jsx
export function ListingsGrid({ listings, userId, selectedCategory }) {
  const filtered = selectedCategory
    ? listings.filter(l => l.categories.some(c => c.id === selectedCategory))
    : listings;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
      {filtered.map(listing => (
        <div key={listing.id} style={{ border: '1px solid #ddd', borderRadius: '8px', overflow: 'hidden' }}>
          <img src={listing.imageUrl} alt={listing.title} style={{ width: '100%', height: '200px', objectFit: 'cover' }} />
          <div style={{ padding: '15px' }}>
            <h3>{listing.title}</h3>
            <p>{listing.description?.substring(0, 100)}...</p>
            <p><strong>${listing.price} {listing.currency}</strong></p>
            {listing.discountPercent > 0 && (
              <p style={{ color: 'red' }}>Descuento: {listing.discountPercent}%</p>
            )}
            <p>
              {listing.locationCity}, {listing.locationProvince}
            </p>
            <p style={{ color: '#666', fontSize: '12px' }}>
              👁️ {listing.views} vistas | 🖱️ {listing.clicks} clics
            </p>
            <div style={{ marginTop: '10px' }}>
              {listing.categories.map(cat => (
                <span key={cat.id} style={{ display: 'inline-block', backgroundColor: '#007bff', color: 'white', padding: '4px 8px', borderRadius: '4px', marginRight: '5px', fontSize: '12px' }}>
                  {cat.name}
                </span>
              ))}
            </div>
            <button style={{ width: '100%', marginTop: '10px', padding: '10px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
              Ver Detalles
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
```

---

### Componente Completo: UserProfilePage

```jsx
import React, { useState } from 'react';
import { useUserProfile } from './hooks/useUserProfile';
import { ProfileHeader } from './components/ProfileHeader';
import { CategoryFilter } from './components/CategoryFilter';
import { ListingsGrid } from './components/ListingsGrid';

export function UserProfilePage({ userId }) {
  const { profile, listings, categories, stats, loading, error } = useUserProfile(userId);
  const [selectedCategory, setSelectedCategory] = useState(null);

  if (loading) return <div style={{ padding: '20px' }}>Cargando perfil...</div>;
  if (error) return <div style={{ padding: '20px', color: 'red' }}>Error: {error}</div>;
  if (!profile) return <div style={{ padding: '20px' }}>Usuario no encontrado</div>;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
      <ProfileHeader profile={profile} stats={stats} />
      
      {categories.length > 0 && (
        <CategoryFilter 
          categories={categories} 
          selectedCategory={selectedCategory} 
          onSelectCategory={setSelectedCategory} 
        />
      )}

      <h2>Publicaciones ({listings.length})</h2>
      {listings.length > 0 ? (
        <ListingsGrid listings={listings} userId={userId} selectedCategory={selectedCategory} />
      ) : (
        <p>Este usuario aún no tiene publicaciones</p>
      )}
    </div>
  );
}
```

---

## 🔧 Ejemplos en cURL

### Obtener perfil
```bash
curl http://localhost:3010/users/550e8400-e29b-41d4-a716-446655440000
```

---

### Obtener todas las publicaciones
```bash
curl http://localhost:3010/users/550e8400-e29b-41d4-a716-446655440000/listings
```

---

### Obtener categorías con publicaciones
```bash
curl http://localhost:3010/users/550e8400-e29b-41d4-a716-446655440000/listings-by-category
```

---

### Filtrar por categoría
```bash
curl http://localhost:3010/users/550e8400-e29b-41d4-a716-446655440000/listings/category/cat-1
```

---

### Obtener estadísticas
```bash
curl http://localhost:3010/users/550e8400-e29b-41d4-a716-446655440000/listings/stats
```

---

### Obtener perfil del usuario autenticado
```bash
curl http://localhost:3010/users/me/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## ❌ Errores Comunes

### Error 404: Usuario no encontrado
```json
{
  "statusCode": 404,
  "message": "Usuario con ID 550e8400-e29b-41d4-a716-446655440000 no encontrado",
  "error": "Not Found"
}
```
**Solución:** Verifica que el UUID del usuario es correcto. Puedes obtenerlo del token JWT (campo `sub`)

---

### Error 401: No autenticado (GET /users/me/profile)
```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```
**Solución:** El endpoint `/users/me/profile` requiere autenticación. Incluye el JWT en el header `Authorization: Bearer <token>`

---

## ❓ FAQ

### P: ¿Cuál es la diferencia entre `/users/:userId/listings` y `/companies/:companyId/listings`?

**R:** Son muy similares. La diferencia es:
- `/users/...` - Publicaciones de un usuario individual
- `/companies/...` - Publicaciones de una empresa

---

### P: ¿Para qué sirve `/users/:userId/listings-by-category`?

**R:** Para obtener SOLO las categorías que tienen al menos UNA publicación. Es perfecto para:
- Sidebars con filtros
- Menús desplegables
- Contadores en categorías

Por ejemplo, si un usuario tiene:
- 3 publicaciones en "Tractores"
- 2 en "Sembradoras"
- 0 en "Cosechadoras"

El endpoint solo devuelve Tractores y Sembradoras (sin contar Cosechadoras).

---

### P: ¿Necesito autenticación para estos endpoints?

**R:** No, excepto para `/users/me/profile` que requiere JWT. Los demás son públicos.

---

### P: ¿Qué formato tiene el `userId`?

**R:** Es un UUID (el `auth_user_id` del usuario). Ejemplo:
```
550e8400-e29b-41d4-a716-446655440000
```

---

### P: ¿Cuántas publicaciones puedo esperar en la respuesta?

**R:** No hay límite. Se devuelven todas las publicaciones activas del usuario. Si el usuario tiene 100 publicaciones, obtendrás 100 resultados.

---

### P: ¿Qué información contiene cada publicación?

**R:** Cada publicación incluye:
- `id`, `title`, `description`
- `price`, `currency`, `discountPercent`
- `year`, `hours`, `condition`
- `location` (city, province, country)
- `imageUrl` (primera imagen)
- `views`, `clicks` (estadísticas)
- `isActive`, `isVerified`
- `categories` (array de categorías)

---

### P: ¿Cómo obtengo el `categoryId` para filtrar?

**R:** Llamando a `/users/:userId/listings-by-category`. Ese endpoint devuelve todos los `id` de categorías.

---

### P: ¿Cuál es la diferencia entre `views` y `clicks`?

**R:**
- **views** - Veces que se mostró la publicación
- **clicks** - Veces que hicieron clic en "Ver detalles"

---

### P: ¿Se pueden filtrar por múltiples categorías?

**R:** No directamente. Deberías:
1. Obtener publicaciones de cada categoría por separado
2. Hacer un merge en el frontend

O simplemente usar `/users/:userId/listings` y filtrar en el cliente.

---

## 📊 Tabla Comparativa: Usuarios vs Empresas

| Aspecto | Usuario (`/users`) | Empresa (`/companies`) |
|--------|-------------------|------------------------|
| Perfil | GET `/users/:userId` | GET `/companies/:id` |
| Publicaciones | GET `/users/:userId/listings` | GET `/companies/:id/listings` |
| Por categoría | GET `/users/:userId/listings/category/:catId` | GET `/companies/:id/listings/category/:catId` |
| Categorías con pubs | GET `/users/:userId/listings-by-category` | GET `/companies/:id/listings-by-category` |
| Estadísticas | GET `/users/:userId/listings/stats` | ❌ No disponible |
| Autenticación | No (excepto me/profile) | No (excepto me) |

---

## ✅ Checklist de Implementación

### Preparación:
- [ ] Leí esta documentación completa
- [ ] Entendí los 6 endpoints disponibles
- [ ] Conozco la estructura de respuestas

### Integración:
- [ ] Integré `/users/:userId` para mostrar perfil
- [ ] Integré `/users/:userId/listings` para listar publicaciones
- [ ] Integré `/users/:userId/listings-by-category` para sidebar
- [ ] Integré `/users/:userId/listings/category/:catId` para filtros
- [ ] Integré `/users/:userId/listings/stats` para estadísticas

### Testing:
- [ ] Probé obtener perfil de usuario
- [ ] Probé listar todas las publicaciones
- [ ] Probé filtrar por categoría
- [ ] Probé obtener categorías disponibles
- [ ] Probé obtener estadísticas

---

## 🚀 Estado Final

```
✅ Endpoints        : 6 IMPLEMENTADOS
✅ Compilación      : 0 ERRORES
✅ Documentación    : COMPLETA
✅ React Ejemplos   : INCLUIDOS
✅ Listo para Usar  : SÍ
```

---

## 📞 Resumen Rápido

| Acción | Endpoint | Método |
|--------|----------|--------|
| Perfil usuario | `/users/:userId` | GET |
| Todas las publicaciones | `/users/:userId/listings` | GET |
| Por categoría | `/users/:userId/listings/category/:catId` | GET |
| Categorías con publicaciones | `/users/:userId/listings-by-category` | GET |
| Estadísticas | `/users/:userId/listings/stats` | GET |
| Mi perfil (autenticado) | `/users/me/profile` | GET |

---

**¡Listo para implementar!** 🎉

Última actualización: 12 de Diciembre de 2025
