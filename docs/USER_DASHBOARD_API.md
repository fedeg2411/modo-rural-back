# 👤 USER DASHBOARD & ROLE INFO API

> **Versión:** 1.0  
> **Última Actualización:** 14 de Diciembre de 2025  
> **Estado:** ✅ PRODUCCIÓN

---

## 🎯 Propósito

Dos nuevos endpoints para el usuario autenticado:
1. **Dashboard** - Ver todas sus categorías, publicaciones y estadísticas en una sola llamada
2. **Role Info** - Obtener información de su rol: límites, colores, permisos para el frontend

---

## 📋 Endpoints

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| **GET** | `/users/me/dashboard` | Dashboard completo del usuario | ✅ |
| **GET** | `/users/me/role-info` | Información del rol y configuración | ✅ |

---

## 📊 Dashboard: Información Completa del Usuario

### Request
```http
GET /users/me/dashboard
Authorization: Bearer TOKEN
```

### Response
```json
{
  "user": {
    "id": "user-uuid",
    "authUserId": "user-uuid",
    "email": "usuario@ejemplo.com",
    "name": "Juan",
    "lastName": "Pérez",
    "location": "Buenos Aires",
    "phone": "+54 9 11 1234-5678",
    "role": "usuario",
    "createdAt": "2025-12-01T10:30:00Z"
  },
  "categories": [
    {
      "id": "cat-uuid-1",
      "name": "Tractores",
      "count": 5
    },
    {
      "id": "cat-uuid-2",
      "name": "Maquinaria",
      "count": 3
    }
  ],
  "listings": [
    {
      "id": "listing-uuid",
      "title": "Tractor Massey Ferguson 290",
      "description": "Tractor en perfecto estado...",
      "price": 45000,
      "currency": "USD",
      "discountPercent": 5,
      "imageUrl": "https://...",
      "views": 1250,
      "clicks": 87,
      "isActive": true,
      "isVerified": true,
      "categories": [
        { "id": "cat-1", "name": "Tractores" },
        { "id": "cat-2", "name": "Maquinaria" }
      ]
    }
  ],
  "stats": {
    "totalListings": 8,
    "totalViews": 3250,
    "totalClicks": 215,
    "activeListings": 7,
    "verifiedListings": 8,
    "totalCategories": 3
  }
}
```

### Estructura de Datos

**User:**
- `id`, `authUserId`: ID del usuario
- `email`: Email registrado
- `name`, `lastName`: Nombre y apellido
- `location`: Ubicación
- `phone`: Teléfono
- `role`: Rol actual (usuario, usuario_plus, usuario_diamond, etc.)
- `createdAt`: Fecha de creación

**Categories:**
- `id`: ID de la categoría
- `name`: Nombre de la categoría
- `count`: Cantidad de publicaciones en esa categoría

**Listings:**
- Todas las publicaciones enriquecidas con imagen, precio, categorías
- `isActive`: Si está publicada
- `isVerified`: Si está verificada

**Stats:**
- `totalListings`: Total de publicaciones
- `totalViews`: Total de vistas
- `totalClicks`: Total de clics
- `activeListings`: Publicaciones activas
- `verifiedListings`: Publicaciones verificadas
- `totalCategories`: Total de categorías usadas

---

## 🔐 Role Info: Información del Rol y Configuración

### Request
```http
GET /users/me/role-info
Authorization: Bearer TOKEN
```

### Response
```json
{
  "role": "usuario_plus",
  "limits": {
    "maxListings": 50,
    "maxContactRequests": 100,
    "maxMediaPerListing": 10,
    "maxAdsRequests": 10,
    "maxAdsActive": 20
  },
  "permissions": {
    "canVerifyListings": true,
    "whatsappListening": true,
    "canAccessAdmin": false
  },
  "display": {
    "iconName": "star",
    "primaryColor": "#FFD700",
    "bgGradient": "linear-gradient(135deg, #FFD700, #FFA500)",
    "borderColor": "#FF8C00",
    "depth": 2
  },
  "price": 9.99
}
```

### Estructura de Datos

**Limits:**
- `maxListings`: Publicaciones máximas permitidas
- `maxContactRequests`: Solicitudes de contacto máximas por mes
- `maxMediaPerListing`: Imágenes/videos por publicación
- `maxAdsRequests`: Solicitudes de anuncios máximas
- `maxAdsActive`: Anuncios activos simultáneos

**Permissions:**
- `canVerifyListings`: Puede verificar sus propias publicaciones
- `whatsappListening`: Puede escuchar/recibir mensajes por WhatsApp
- `canAccessAdmin`: Tiene acceso al panel de administrador

**Display (para UI/Frontend):**
- `iconName`: Ícono del rol (star, crown, diamond, etc.)
- `primaryColor`: Color principal del rol (HEX)
- `bgGradient`: Gradiente de fondo CSS
- `borderColor`: Color del borde
- `depth`: Nivel de prestigio (1=básico, 2=plus, 3=diamond)

**Price:**
- `price`: Costo mensual del rol (null si es gratis)

---

## 💡 Uso en Frontend

### Cargar dashboard completo
```javascript
const loadDashboard = async () => {
  const response = await fetch('/users/me/dashboard', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await response.json();
  
  // Usar datos
  console.log('Usuario:', data.user.name);
  console.log('Categorías:', data.categories);
  console.log('Publicaciones:', data.listings);
  console.log('Estadísticas:', data.stats);
};
```

### Cargar información del rol
```javascript
const loadRoleInfo = async () => {
  const response = await fetch('/users/me/role-info', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const roleInfo = await response.json();
  
  // Aplicar estilos del rol
  document.body.style.borderColor = roleInfo.display.borderColor;
  document.body.style.background = roleInfo.display.bgGradient;
  
  // Verificar permisos
  if (roleInfo.permissions.canAccessAdmin) {
    showAdminMenu();
  }
  
  // Mostrar límites
  console.log(`Máximo ${roleInfo.limits.maxListings} publicaciones`);
};
```

### Componente React - Profile Header
```jsx
import { useEffect, useState } from 'react';

function UserProfileHeader() {
  const [user, setUser] = useState(null);
  const [roleInfo, setRoleInfo] = useState(null);
  
  useEffect(() => {
    const load = async () => {
      const dashRes = await fetch('/users/me/dashboard', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const dash = await dashRes.json();
      setUser(dash.user);
      
      const roleRes = await fetch('/users/me/role-info', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const role = await roleRes.json();
      setRoleInfo(role);
    };
    load();
  }, []);
  
  if (!user || !roleInfo) return <div>Cargando...</div>;
  
  return (
    <div style={{
      borderColor: roleInfo.display.borderColor,
      background: roleInfo.display.bgGradient
    }}>
      <img src={`/icons/${roleInfo.display.iconName}.svg`} />
      <h1>{user.name} {user.lastName}</h1>
      <p>{user.location}</p>
      <badge>{roleInfo.role}</badge>
      
      <div className="stats">
        <stat>
          <label>Publicaciones</label>
          <value>{user.stats.totalListings}</value>
        </stat>
        <stat>
          <label>Vistas</label>
          <value>{user.stats.totalViews}</value>
        </stat>
      </div>
    </div>
  );
}

export default UserProfileHeader;
```

### Componente React - Listings Grid
```jsx
function UserListings({ userId }) {
  const [dashboard, setDashboard] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  
  useEffect(() => {
    const load = async () => {
      const res = await fetch('/users/me/dashboard', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setDashboard(data);
    };
    load();
  }, []);
  
  if (!dashboard) return <div>Cargando...</div>;
  
  const filteredListings = selectedCategory
    ? dashboard.listings.filter(l =>
        l.categories.some(c => c.id === selectedCategory)
      )
    : dashboard.listings;
  
  return (
    <div>
      <div className="categories">
        {dashboard.categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={selectedCategory === cat.id ? 'active' : ''}
          >
            {cat.name} ({cat.count})
          </button>
        ))}
      </div>
      
      <div className="listings-grid">
        {filteredListings.map(listing => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
      </div>
    </div>
  );
}

export default UserListings;
```

---

## 📈 Conversión de Datos

El rol puede ser uno de estos:
- `nolog` - No registrado (default)
- `usuario` - Usuario básico
- `usuario_plus` - Usuario Plus (con límites expandidos)
- `usuario_diamond` - Usuario Diamond (límites máximos)
- `compania` - Empresa
- `administrador` - Administrador

---

## ✅ Checklist Rápido

- [ ] Token JWT válido en header
- [ ] Endpoints retornan datos correctos
- [ ] Frontend parsea respuesta JSON
- [ ] Se aplican estilos del rol (color, gradiente)
- [ ] Se validan permisos según rol
- [ ] Se muestran límites correctamente

---

## 🚀 Info Técnica

- **Base URL:** `http://localhost:3010`
- **Autenticación:** Bearer Token (Supabase Auth)
- **Formato:** JSON
- **Auth Guard:** SupabaseAuthGuard (verificación JWT)

---

**¡Listo para usar!** 🎉

