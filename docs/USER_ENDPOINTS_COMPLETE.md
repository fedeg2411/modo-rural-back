# Documentación Completa de Endpoints de Usuario

## Índice
1. [Endpoints de Usuarios (Users)](#endpoints-de-usuarios-users)
2. [Endpoints de Perfil de Usuario (User Profile)](#endpoints-de-perfil-de-usuario-user-profile)
3. [Endpoints de Contactos de Usuario (User Contacts)](#endpoints-de-contactos-de-usuario-user-contacts)

---

## Endpoints de Usuarios (Users)

### 1. Crear Usuario
**POST** `/users`

**Descripción:** Crea un nuevo usuario en el sistema.

**Headers:**
```json
{
  "Content-Type": "application/json"
}
```

**Request Body:**
```json
{
  "email": "usuario@example.com",
  "passwordHash": "hashed_password_here",
  "name": "Juan",
  "lastName": "Pérez",
  "location": "Madrid, España",
  "phone": "+34612345678",
  "role": "usuario"
}
```

**Response (201 Created):**
```json
{
  "authUserId": "uuid-1234-5678-9012",
  "email": "usuario@example.com",
  "name": "Juan",
  "lastName": "Pérez",
  "location": "Madrid, España",
  "phone": "+34612345678",
  "role": "usuario",
  "createdAt": "2025-01-15T10:30:00Z"
}
```

---

### 2. Obtener Todos los Usuarios
**GET** `/users`

**Descripción:** Lista todos los usuarios con paginación y filtros opcionales.

**Query Parameters:**
| Parámetro | Tipo | Default | Descripción |
|-----------|------|---------|-------------|
| `page` | number | 1 | Número de página |
| `limit` | number | 20 | Límite de resultados (máx 100) |
| `search` | string | - | Búsqueda en nombre, email, teléfono, apellido o ubicación |
| `email` | string | - | Filtrar por email exacto |

**Request:**
```
GET /users?page=1&limit=20&search=juan
```

**Response (200 OK):**
```json
{
  "items": [
    {
      "authUserId": "uuid-1234-5678-9012",
      "email": "juan@example.com",
      "name": "Juan",
      "lastName": "Pérez",
      "location": "Madrid",
      "phone": "+34612345678",
      "role": "usuario",
      "createdAt": "2025-01-15T10:30:00Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 20
}
```

---

### 3. Buscar Usuarios (Autocomplete)
**GET** `/users/search`

**Descripción:** Búsqueda ligera para autocompletado de usuarios. Devuelve solo campos mínimos.

**Query Parameters:**
| Parámetro | Tipo | Default | Descripción |
|-----------|------|---------|-------------|
| `q` | string | - | Término de búsqueda |
| `limit` | number | 10 | Máximo de resultados (máx 50) |

**Request:**
```
GET /users/search?q=juan&limit=10
```

**Response (200 OK):**
```json
[
  {
    "id": "uuid-1234-5678-9012",
    "name": "Juan Pérez",
    "email": "juan@example.com"
  },
  {
    "id": "uuid-9876-5432-1098",
    "name": "Juan García",
    "email": "juangarcia@example.com"
  }
]
```

---

### 4. Verificar Estado de Admin
**GET** `/users/admin/check`

**Descripción:** Verifica si el usuario autenticado es administrador.

**Autenticación:** ✅ Requerida (Supabase Auth Guard)

**Headers:**
```json
{
  "Authorization": "Bearer {jwt_token}"
}
```

**Response (200 OK):**
```json
{
  "isAdmin": true
}
```

**Response (200 OK - No es admin):**
```json
{
  "isAdmin": false
}
```

---

### 5. Obtener Usuario por ID
**GET** `/users/:id`

**Descripción:** Obtiene un usuario específico por su ID (auth_user_id).

**Path Parameters:**
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `id` | string | UUID del usuario |

**Request:**
```
GET /users/uuid-1234-5678-9012
```

**Response (200 OK):**
```json
{
  "authUserId": "uuid-1234-5678-9012",
  "email": "usuario@example.com",
  "name": "Juan",
  "lastName": "Pérez",
  "location": "Madrid, España",
  "phone": "+34612345678",
  "role": "usuario",
  "createdAt": "2025-01-15T10:30:00Z"
}
```

**Response (404 Not Found):**
```json
{
  "message": "User not found"
}
```

---

### 6. Obtener Publicaciones del Usuario
**GET** `/users/:id/listings`

**Descripción:** Obtiene todas las publicaciones de un usuario con paginación.

**Autenticación:** ✅ Requerida (Supabase Auth Guard)

**Path Parameters:**
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `id` | string | UUID del usuario propietario |

**Query Parameters:**
| Parámetro | Tipo | Default | Descripción |
|-----------|------|---------|-------------|
| `page` | number | 1 | Número de página |
| `limit` | number | 10 | Límite de resultados (máx 100) |
| `include_inactive` | boolean | false | Mostrar publicaciones inactivas (solo para el propietario) |
| `isActive` | boolean | - | Si es true, solo muestra activas |

**Request:**
```
GET /users/uuid-1234-5678-9012/listings?page=1&limit=10
```

**Response (200 OK):**
```json
{
  "items": [
    {
      "id": "listing-uuid-1",
      "title": "Tractor John Deere",
      "description": "Tractor en excelente estado",
      "year": 2020,
      "hours": 1500,
      "condition": "Excelente",
      "locationCity": "Madrid",
      "locationProvince": "Madrid",
      "locationCountryCode": "ES",
      "isVerified": true,
      "isActive": true,
      "views": 245,
      "clicks": 12,
      "price": 45000,
      "currency": "EUR",
      "discountPercent": 5,
      "imageUrl": "https://cdn.example.com/image.jpg",
      "createdAt": "2025-01-10T09:00:00Z",
      "updatedAt": "2025-01-15T10:30:00Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 10
}
```

---

### 7. Cambiar Estado de Publicación
**PATCH** `/users/:id/listings/:listingId`

**Descripción:** Activar o desactivar una publicación (solo el propietario).

**Autenticación:** ✅ Requerida (Supabase Auth Guard)

**Path Parameters:**
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `id` | string | UUID del usuario propietario |
| `listingId` | string | UUID de la publicación |

**Query Parameters:**
| Parámetro | Tipo | Default | Descripción |
|-----------|------|---------|-------------|
| `active` | boolean | false | true para activar, false para desactivar |

**Request:**
```
PATCH /users/uuid-1234-5678-9012/listings/listing-uuid-1?active=false
```

**Response (200 OK):**
```json
{
  "id": "listing-uuid-1",
  "title": "Tractor John Deere",
  "isActive": false,
  "updatedAt": "2025-01-15T10:35:00Z"
}
```

**Response (403 Forbidden):**
```json
{
  "message": "Solo el propietario puede modificar la publicación"
}
```

---

### 8. Actualizar Usuario
**PATCH** `/users/:id`

**Descripción:** Actualiza los datos de un usuario.

**Path Parameters:**
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `id` | string | UUID del usuario |

**Request Body:**
```json
{
  "name": "Juan Carlos",
  "lastName": "Pérez García",
  "phone": "+34612345679",
  "location": "Barcelona, España"
}
```

**Response (200 OK):**
```json
{
  "authUserId": "uuid-1234-5678-9012",
  "email": "usuario@example.com",
  "name": "Juan Carlos",
  "lastName": "Pérez García",
  "location": "Barcelona, España",
  "phone": "+34612345679",
  "role": "usuario",
  "createdAt": "2025-01-15T10:30:00Z"
}
```

---

### 9. Cambiar Rol de Usuario
**PATCH** `/users/:id/role`

**Descripción:** Cambiar el rol de un usuario (solo administradores).

**Autenticación:** ✅ Requerida (Supabase Auth Guard)

**Path Parameters:**
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `id` | string | UUID del usuario a modificar |

**Request Body:**
```json
{
  "role": "usuario_plus"
}
```

**Roles válidos:** `usuario`, `usuario_plus`, `usuario_diamond`, `compania`, `administrador`

**Response (200 OK):**
```json
{
  "authUserId": "uuid-1234-5678-9012",
  "email": "usuario@example.com",
  "name": "Juan",
  "role": "usuario_plus",
  "updatedAt": "2025-01-15T10:40:00Z"
}
```

**Response (403 Forbidden):**
```json
{
  "message": "No tienes permiso para cambiar roles"
}
```

---

### 10. Eliminar Usuario
**DELETE** `/users/:id`

**Descripción:** Elimina un usuario del sistema.

**Path Parameters:**
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `id` | string | UUID del usuario |

**Request:**
```
DELETE /users/uuid-1234-5678-9012
```

**Response (200 OK):**
```json
{
  "message": "Usuario eliminado exitosamente"
}
```

---

## Endpoints de Perfil de Usuario (User Profile)

### 1. Obtener Perfil de Usuario
**GET** `/users/:userId`

**Descripción:** Obtiene la información completa del perfil de un usuario.

**Path Parameters:**
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `userId` | string | UUID del usuario |

**Request:**
```
GET /users/uuid-1234-5678-9012
```

**Response (200 OK):**
```json
{
  "id": "uuid-1234-5678-9012",
  "authUserId": "uuid-1234-5678-9012",
  "email": "usuario@example.com",
  "name": "Juan",
  "lastName": "Pérez",
  "location": "Madrid, España",
  "phone": "+34612345678",
  "role": "usuario",
  "createdAt": "2025-01-15T10:30:00Z"
}
```

---

### 2. Obtener Mi Perfil (Usuario Autenticado)
**GET** `/users/me/profile`

**Descripción:** Obtiene el perfil del usuario actualmente autenticado.

**Autenticación:** ✅ Requerida (Supabase Auth Guard)

**Headers:**
```json
{
  "Authorization": "Bearer {jwt_token}"
}
```

**Response (200 OK):**
```json
{
  "id": "uuid-1234-5678-9012",
  "authUserId": "uuid-1234-5678-9012",
  "email": "usuario@example.com",
  "name": "Juan",
  "lastName": "Pérez",
  "location": "Madrid, España",
  "phone": "+34612345678",
  "role": "usuario",
  "createdAt": "2025-01-15T10:30:00Z"
}
```

---

### 3. Obtener Todas las Publicaciones del Usuario
**GET** `/users/:userId/listings`

**Descripción:** Obtiene TODAS las publicaciones de un usuario enriquecidas con imagen, precio y categorías.

**Path Parameters:**
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `userId` | string | UUID del usuario |

**Request:**
```
GET /users/uuid-1234-5678-9012/listings
```

**Response (200 OK):**
```json
[
  {
    "id": "listing-uuid-1",
    "title": "Tractor John Deere",
    "description": "Tractor en excelente estado, 1500 horas de uso",
    "year": 2020,
    "hours": 1500,
    "condition": "Excelente",
    "locationCity": "Madrid",
    "locationProvince": "Madrid",
    "locationCountryCode": "ES",
    "isVerified": true,
    "isActive": true,
    "views": 245,
    "clicks": 12,
    "price": 45000,
    "currency": "EUR",
    "discountPercent": 5,
    "imageUrl": "https://cdn.example.com/images/listing-1.jpg",
    "createdAt": "2025-01-10T09:00:00Z",
    "updatedAt": "2025-01-15T10:30:00Z",
    "categories": [
      {
        "id": "cat-uuid-1",
        "name": "Tractores"
      },
      {
        "id": "cat-uuid-2",
        "name": "Maquinaria Agrícola"
      }
    ]
  },
  {
    "id": "listing-uuid-2",
    "title": "Cosechadora",
    "description": "Cosechadora de última generación",
    "year": 2021,
    "hours": 800,
    "condition": "Como nueva",
    "locationCity": "Barcelona",
    "locationProvince": "Barcelona",
    "locationCountryCode": "ES",
    "isVerified": true,
    "isActive": true,
    "views": 189,
    "clicks": 8,
    "price": 65000,
    "currency": "EUR",
    "discountPercent": null,
    "imageUrl": "https://cdn.example.com/images/listing-2.jpg",
    "createdAt": "2025-01-12T14:20:00Z",
    "updatedAt": "2025-01-15T09:15:00Z",
    "categories": [
      {
        "id": "cat-uuid-1",
        "name": "Cosechadoras"
      }
    ]
  }
]
```

---

### 4. Obtener Publicaciones por Categoría
**GET** `/users/:userId/listings/category/:categoryId`

**Descripción:** Obtiene publicaciones de un usuario filtradas por una categoría específica.

**Path Parameters:**
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `userId` | string | UUID del usuario |
| `categoryId` | string | UUID de la categoría |

**Request:**
```
GET /users/uuid-1234-5678-9012/listings/category/cat-uuid-1
```

**Response (200 OK):**
```json
[
  {
    "id": "listing-uuid-1",
    "title": "Tractor John Deere",
    "description": "Tractor en excelente estado, 1500 horas de uso",
    "year": 2020,
    "hours": 1500,
    "condition": "Excelente",
    "locationCity": "Madrid",
    "locationProvince": "Madrid",
    "locationCountryCode": "ES",
    "isVerified": true,
    "isActive": true,
    "views": 245,
    "clicks": 12,
    "price": 45000,
    "currency": "EUR",
    "discountPercent": 5,
    "imageUrl": "https://cdn.example.com/images/listing-1.jpg",
    "createdAt": "2025-01-10T09:00:00Z",
    "updatedAt": "2025-01-15T10:30:00Z",
    "categories": [
      {
        "id": "cat-uuid-1",
        "name": "Tractores"
      },
      {
        "id": "cat-uuid-2",
        "name": "Maquinaria Agrícola"
      }
    ]
  }
]
```

---

### 5. Obtener Categorías con Publicaciones
**GET** `/users/:userId/listings-by-category`

**Descripción:** Obtiene SOLO las categorías que tienen al menos UNA publicación. Útil para menús de filtros.

**Path Parameters:**
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `userId` | string | UUID del usuario |

**Request:**
```
GET /users/uuid-1234-5678-9012/listings-by-category
```

**Response (200 OK):**
```json
[
  {
    "id": "cat-uuid-1",
    "name": "Tractores",
    "count": 5
  },
  {
    "id": "cat-uuid-2",
    "name": "Maquinaria Agrícola",
    "count": 8
  },
  {
    "id": "cat-uuid-3",
    "name": "Cosechadoras",
    "count": 2
  }
]
```

---

### 6. Obtener Estadísticas de Publicaciones
**GET** `/users/:userId/listings/stats`

**Descripción:** Obtiene estadísticas generales de las publicaciones del usuario.

**Path Parameters:**
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `userId` | string | UUID del usuario |

**Request:**
```
GET /users/uuid-1234-5678-9012/listings/stats
```

**Response (200 OK):**
```json
{
  "totalListings": 15,
  "totalViews": 3250,
  "totalClicks": 128,
  "activeListings": 12,
  "verifiedListings": 10,
  "totalCategories": 6
}
```

---

### 7. Obtener Dashboard del Usuario
**GET** `/users/me/dashboard`

**Descripción:** Dashboard completo del usuario autenticado con perfil, categorías, publicaciones y estadísticas.

**Autenticación:** ✅ Requerida (Supabase Auth Guard)

**Headers:**
```json
{
  "Authorization": "Bearer {jwt_token}"
}
```

**Request:**
```
GET /users/me/dashboard
```

**Response (200 OK):**
```json
{
  "user": {
    "id": "uuid-1234-5678-9012",
    "authUserId": "uuid-1234-5678-9012",
    "email": "usuario@example.com",
    "name": "Juan",
    "lastName": "Pérez",
    "location": "Madrid, España",
    "phone": "+34612345678",
    "role": "usuario",
    "createdAt": "2025-01-15T10:30:00Z"
  },
  "categories": [
    {
      "id": "cat-uuid-1",
      "name": "Tractores",
      "count": 5
    },
    {
      "id": "cat-uuid-2",
      "name": "Maquinaria Agrícola",
      "count": 8
    }
  ],
  "listings": [
    {
      "id": "listing-uuid-1",
      "title": "Tractor John Deere",
      "description": "Tractor en excelente estado, 1500 horas de uso",
      "year": 2020,
      "hours": 1500,
      "condition": "Excelente",
      "locationCity": "Madrid",
      "locationProvince": "Madrid",
      "locationCountryCode": "ES",
      "isVerified": true,
      "isActive": true,
      "views": 245,
      "clicks": 12,
      "price": 45000,
      "currency": "EUR",
      "discountPercent": 5,
      "imageUrl": "https://cdn.example.com/images/listing-1.jpg",
      "createdAt": "2025-01-10T09:00:00Z",
      "updatedAt": "2025-01-15T10:30:00Z",
      "categories": [
        {
          "id": "cat-uuid-1",
          "name": "Tractores"
        },
        {
          "id": "cat-uuid-2",
          "name": "Maquinaria Agrícola"
        }
      ]
    }
  ],
  "stats": {
    "totalListings": 15,
    "totalViews": 3250,
    "totalClicks": 128,
    "activeListings": 12,
    "verifiedListings": 10,
    "totalCategories": 6
  }
}
```

---

### 8. Obtener Información del Rol
**GET** `/users/me/role-info`

**Descripción:** Obtiene información completa del rol del usuario autenticado: límites, permisos y colores.

**Autenticación:** ✅ Requerida (Supabase Auth Guard)

**Headers:**
```json
{
  "Authorization": "Bearer {jwt_token}"
}
```

**Request:**
```
GET /users/me/role-info
```

**Response (200 OK):**
```json
{
  "role": "usuario",
  "limits": {
    "maxListings": 10,
    "maxContactRequests": 50,
    "maxMediaPerListing": 10,
    "maxAdsRequests": 5,
    "maxAdsActive": 2
  },
  "permissions": {
    "canVerifyListings": false,
    "whatsappListening": false,
    "canAccessAdmin": false
  },
  "display": {
    "iconName": "user",
    "primaryColor": "#3B82F6",
    "bgGradient": "from-blue-50 to-blue-100",
    "borderColor": "#2563EB",
    "depth": 1
  },
  "price": 0
}
```

**Response para usuario_plus (200 OK):**
```json
{
  "role": "usuario_plus",
  "limits": {
    "maxListings": 50,
    "maxContactRequests": 200,
    "maxMediaPerListing": 15,
    "maxAdsRequests": 20,
    "maxAdsActive": 5
  },
  "permissions": {
    "canVerifyListings": false,
    "whatsappListening": true,
    "canAccessAdmin": false
  },
  "display": {
    "iconName": "star",
    "primaryColor": "#F59E0B",
    "bgGradient": "from-amber-50 to-amber-100",
    "borderColor": "#D97706",
    "depth": 2
  },
  "price": 9.99
}
```

---

## Endpoints de Contactos de Usuario (User Contacts)

### 1. Listar Contactos del Usuario
**GET** `/users/:ownerUserId/contacts`

**Descripción:** Lista todos los contactos guardados por el usuario. Requiere ser el propietario.

**Autenticación:** ✅ Requerida (Supabase Auth Guard)

**Path Parameters:**
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `ownerUserId` | string | UUID del propietario de los contactos |

**Query Parameters:**
| Parámetro | Tipo | Default | Descripción |
|-----------|------|---------|-------------|
| `include_blocked` | boolean | false | Incluir contactos bloqueados |
| `page` | number | 1 | Número de página |
| `limit` | number | 50 | Límite de resultados |

**Request:**
```
GET /users/uuid-1234-5678-9012/contacts?page=1&limit=50&include_blocked=false
```

**Headers:**
```json
{
  "Authorization": "Bearer {jwt_token}"
}
```

**Response (200 OK):**
```json
{
  "items": [
    {
      "id": "contact-uuid-1",
      "ownerUserId": "uuid-1234-5678-9012",
      "contactUserId": "uuid-9876-5432-1098",
      "name": "Carlos García",
      "email": "carlos@example.com",
      "phone": "+34987654321",
      "notes": "Interesado en tractores",
      "isBlocked": false,
      "createdAt": "2025-01-10T14:30:00Z",
      "updatedAt": "2025-01-15T10:30:00Z"
    },
    {
      "id": "contact-uuid-2",
      "ownerUserId": "uuid-1234-5678-9012",
      "contactUserId": "uuid-5555-6666-7777",
      "name": "María López",
      "email": "maria@example.com",
      "phone": "+34654321098",
      "notes": "Proveedor de repuestos",
      "isBlocked": false,
      "createdAt": "2025-01-08T09:15:00Z",
      "updatedAt": "2025-01-14T16:45:00Z"
    }
  ],
  "total": 2,
  "page": 1,
  "limit": 50
}
```

**Response (403 Forbidden):**
```json
{
  "message": "No tienes permiso para acceder a estos contactos"
}
```

---

### 2. Crear/Actualizar Contacto
**POST** `/users/:ownerUserId/contacts`

**Descripción:** Crea un nuevo contacto o actualiza uno existente. Solo el propietario.

**Autenticación:** ✅ Requerida (Supabase Auth Guard)

**Path Parameters:**
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `ownerUserId` | string | UUID del propietario |

**Request Body:**
```json
{
  "contactUserId": "uuid-9876-5432-1098",
  "name": "Carlos García",
  "email": "carlos@example.com",
  "phone": "+34987654321",
  "notes": "Interesado en tractores"
}
```

**Response (201 Created / 200 OK):**
```json
{
  "id": "contact-uuid-1",
  "ownerUserId": "uuid-1234-5678-9012",
  "contactUserId": "uuid-9876-5432-1098",
  "name": "Carlos García",
  "email": "carlos@example.com",
  "phone": "+34987654321",
  "notes": "Interesado en tractores",
  "isBlocked": false,
  "createdAt": "2025-01-10T14:30:00Z",
  "updatedAt": "2025-01-15T10:30:00Z"
}
```

---

### 3. Actualizar Contacto
**PATCH** `/users/:ownerUserId/contacts/:contactUserId`

**Descripción:** Actualiza un contacto específico.

**Autenticación:** ✅ Requerida (Supabase Auth Guard)

**Path Parameters:**
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `ownerUserId` | string | UUID del propietario |
| `contactUserId` | string | UUID del contacto a actualizar |

**Request Body:**
```json
{
  "name": "Carlos García López",
  "phone": "+34987654322",
  "notes": "Interesado en tractores y cosechadoras"
}
```

**Response (200 OK):**
```json
{
  "id": "contact-uuid-1",
  "ownerUserId": "uuid-1234-5678-9012",
  "contactUserId": "uuid-9876-5432-1098",
  "name": "Carlos García López",
  "email": "carlos@example.com",
  "phone": "+34987654322",
  "notes": "Interesado en tractores y cosechadoras",
  "isBlocked": false,
  "createdAt": "2025-01-10T14:30:00Z",
  "updatedAt": "2025-01-15T10:35:00Z"
}
```

---

### 4. Eliminar Contacto
**DELETE** `/users/:ownerUserId/contacts/:contactUserId`

**Descripción:** Elimina un contacto del usuario.

**Autenticación:** ✅ Requerida (Supabase Auth Guard)

**Path Parameters:**
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `ownerUserId` | string | UUID del propietario |
| `contactUserId` | string | UUID del contacto a eliminar |

**Request:**
```
DELETE /users/uuid-1234-5678-9012/contacts/uuid-9876-5432-1098
```

**Headers:**
```json
{
  "Authorization": "Bearer {jwt_token}"
}
```

**Response (200 OK):**
```json
{
  "message": "Contacto eliminado exitosamente"
}
```

**Response (403 Forbidden):**
```json
{
  "message": "No tienes permiso para eliminar este contacto"
}
```

---

## Tabla Comparativa de Endpoints

| Método | Endpoint | Autenticación | Descripción |
|--------|----------|--------------|------------|
| POST | `/users` | ❌ | Crear usuario |
| GET | `/users` | ❌ | Listar usuarios |
| GET | `/users/search` | ❌ | Búsqueda autocomplete |
| GET | `/users/admin/check` | ✅ | Verificar admin |
| GET | `/users/:id` | ❌ | Obtener usuario |
| GET | `/users/:id/listings` | ✅ | Publicaciones con paginación |
| PATCH | `/users/:id/listings/:listingId` | ✅ | Cambiar estado publicación |
| PATCH | `/users/:id` | ❌ | Actualizar usuario |
| PATCH | `/users/:id/role` | ✅ | Cambiar rol |
| DELETE | `/users/:id` | ❌ | Eliminar usuario |
| GET | `/users/me/profile` | ✅ | Mi perfil |
| GET | `/users/:userId/listings` | ❌ | Todas las publicaciones |
| GET | `/users/:userId/listings/category/:categoryId` | ❌ | Publicaciones por categoría |
| GET | `/users/:userId/listings-by-category` | ❌ | Categorías disponibles |
| GET | `/users/:userId/listings/stats` | ❌ | Estadísticas |
| GET | `/users/me/dashboard` | ✅ | Dashboard completo |
| GET | `/users/me/role-info` | ✅ | Información del rol |
| GET | `/users/:ownerUserId/contacts` | ✅ | Listar contactos |
| POST | `/users/:ownerUserId/contacts` | ✅ | Crear contacto |
| PATCH | `/users/:ownerUserId/contacts/:contactUserId` | ✅ | Actualizar contacto |
| DELETE | `/users/:ownerUserId/contacts/:contactUserId` | ✅ | Eliminar contacto |

---

## Códigos de Respuesta HTTP

| Código | Significado |
|--------|------------|
| 200 | OK - Solicitud exitosa |
| 201 | Created - Recurso creado exitosamente |
| 400 | Bad Request - Datos inválidos en la solicitud |
| 403 | Forbidden - No tienes permiso para acceder |
| 404 | Not Found - Recurso no encontrado |
| 500 | Internal Server Error - Error del servidor |

---

## Tipos de Rol y Sus Límites

| Rol | Max Publicaciones | Max Contactos | Max Medios | Max Anuncios | Verificar | WhatsApp | Admin | Precio |
|-----|------------------|---------------|-----------|-------------|-----------|----------|-------|--------|
| `usuario` | 10 | 50 | 10 | 5 | ❌ | ❌ | ❌ | $0 |
| `usuario_plus` | 50 | 200 | 15 | 20 | ❌ | ✅ | ❌ | $9.99 |
| `usuario_diamond` | 200 | 500 | 20 | 50 | ❌ | ✅ | ❌ | $19.99 |
| `compania` | 500 | 1000 | 30 | 100 | ❌ | ✅ | ❌ | $49.99 |
| `administrador` | ∞ | ∞ | ∞ | ∞ | ✅ | ✅ | ✅ | $0 |

---

## Notas Importantes

1. **UUIDs**: Todos los IDs son UUID v4 (ej: `550e8400-e29b-41d4-a716-446655440000`)
2. **Timestamps**: Todos los timestamps están en formato ISO 8601 con zona horaria UTC
3. **Paginación**: Por defecto comienza en página 1, limite máximo es 100
4. **Autenticación**: Los endpoints protegidos requieren un JWT válido de Supabase en el header `Authorization: Bearer {token}`
5. **Búsqueda**: Las búsquedas son case-insensitive y buscan en múltiples campos
6. **Restricciones**: Solo el propietario puede ver/modificar sus propias publicaciones inactivas

