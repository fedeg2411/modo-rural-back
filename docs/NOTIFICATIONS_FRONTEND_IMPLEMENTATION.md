# Guía de Implementación Frontend - Notificaciones

## Componentes recomendados

### 1. Hook useNotifications (React)

```typescript
// hooks/useNotifications.ts
import { useState, useEffect, useCallback } from 'react';

interface NotificationCounts {
  pendingContactRequests: number;
  acceptedContactRequests: number;
  newContacts: number;
  unreadMessages: number;
  activeConversations: number;
  lastUpdated: Date;
}

export function useNotifications(token: string, pollingIntervalMs = 30000) {
  const [counts, setCounts] = useState<NotificationCounts | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchNotifications = useCallback(async () => {
    try {
      const response = await fetch('/api/notifications/counts', {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const data = await response.json();
      setCounts(data);
      setError(null);
    } catch (err) {
      setError(err as Error);
      console.error('Error fetching notifications:', err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Fetch inicial
  useEffect(() => {
    if (token) {
      fetchNotifications();
    }
  }, [token, fetchNotifications]);

  // Polling
  useEffect(() => {
    if (!token) return;

    const interval = setInterval(fetchNotifications, pollingIntervalMs);
    return () => clearInterval(interval);
  }, [token, pollingIntervalMs, fetchNotifications]);

  return { counts, loading, error, refetch: fetchNotifications };
}
```

### 2. Componente NotificationBadge

```typescript
// components/NotificationBadge.tsx
import React from 'react';

interface NotificationBadgeProps {
  icon: string;
  label: string;
  count: number;
  color?: 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple';
  onClick?: () => void;
}

export function NotificationBadge({
  icon,
  label,
  count,
  color = 'blue',
  onClick,
}: NotificationBadgeProps) {
  const colors = {
    red: 'bg-red-500',
    orange: 'bg-orange-500',
    yellow: 'bg-yellow-500',
    green: 'bg-green-500',
    blue: 'bg-blue-500',
    purple: 'bg-purple-500',
  };

  return (
    <button
      onClick={onClick}
      className="relative inline-flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition"
    >
      <span className="text-xl">{icon}</span>
      <span className="text-sm font-medium">{label}</span>
      {count > 0 && (
        <span
          className={`absolute -top-2 -right-2 ${colors[color]} text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center`}
        >
          {count > 99 ? '99+' : count}
        </span>
      )}
    </button>
  );
}
```

### 3. Componente NotificationPanel (dropdown)

```typescript
// components/NotificationPanel.tsx
import React from 'react';
import { NotificationBadge } from './NotificationBadge';
import { useNotifications } from '../hooks/useNotifications';

interface NotificationPanelProps {
  token: string;
  onNavigate: (section: string) => void;
}

export function NotificationPanel({ token, onNavigate }: NotificationPanelProps) {
  const { counts, loading, refetch } = useNotifications(token, 30000);

  if (loading || !counts) {
    return <div className="p-4">Cargando notificaciones...</div>;
  }

  const hasNotifications =
    counts.pendingContactRequests > 0 ||
    counts.unreadMessages > 0 ||
    counts.newContacts > 0;

  return (
    <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl z-50 border border-gray-200">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Notificaciones</h3>
          <button
            onClick={refetch}
            className="text-xs text-gray-500 hover:text-gray-700"
          >
            🔄 Actualizar
          </button>
        </div>
      </div>

      <div className="p-4 space-y-3">
        {/* Solicitudes de contacto pendientes */}
        <div
          className="flex items-center justify-between p-3 bg-orange-50 rounded-lg cursor-pointer hover:bg-orange-100 transition"
          onClick={() => onNavigate('solicitudes')}
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">📋</span>
            <div>
              <p className="font-medium text-gray-900">Solicitudes pendientes</p>
              <p className="text-sm text-gray-600">
                {counts.pendingContactRequests === 0
                  ? 'No hay solicitudes'
                  : `${counts.pendingContactRequests} solicitud(es)`}
              </p>
            </div>
          </div>
          {counts.pendingContactRequests > 0 && (
            <span className="bg-orange-500 text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center">
              {counts.pendingContactRequests}
            </span>
          )}
        </div>

        {/* Mensajes sin leer */}
        <div
          className="flex items-center justify-between p-3 bg-blue-50 rounded-lg cursor-pointer hover:bg-blue-100 transition"
          onClick={() => onNavigate('mensajes')}
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">💬</span>
            <div>
              <p className="font-medium text-gray-900">Mensajes sin leer</p>
              <p className="text-sm text-gray-600">
                {counts.unreadMessages === 0
                  ? 'Sin mensajes nuevos'
                  : `${counts.unreadMessages} mensaje(s) nuevo(s)`}
              </p>
            </div>
          </div>
          {counts.unreadMessages > 0 && (
            <span className="bg-blue-500 text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center">
              {counts.unreadMessages > 99 ? '99+' : counts.unreadMessages}
            </span>
          )}
        </div>

        {/* Nuevos contactos */}
        <div
          className="flex items-center justify-between p-3 bg-green-50 rounded-lg cursor-pointer hover:bg-green-100 transition"
          onClick={() => onNavigate('contactos')}
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">👥</span>
            <div>
              <p className="font-medium text-gray-900">Nuevos contactos</p>
              <p className="text-sm text-gray-600">
                {counts.newContacts === 0
                  ? 'Sin nuevos contactos'
                  : `${counts.newContacts} nuevo(s) contacto(s)`}
              </p>
            </div>
          </div>
          {counts.newContacts > 0 && (
            <span className="bg-green-500 text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center">
              {counts.newContacts}
            </span>
          )}
        </div>

        {/* Conversaciones activas */}
        <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🔗</span>
            <div>
              <p className="font-medium text-gray-900">Conversaciones activas</p>
              <p className="text-sm text-gray-600">{counts.activeConversations} activa(s)</p>
            </div>
          </div>
        </div>
      </div>

      {!hasNotifications && (
        <div className="p-6 text-center text-gray-500">
          <p>✨ Todo al día</p>
        </div>
      )}

      <div className="p-3 border-t border-gray-200 text-center">
        <p className="text-xs text-gray-500">
          Última actualización: {new Date(counts.lastUpdated).toLocaleTimeString()}
        </p>
      </div>
    </div>
  );
}
```

### 4. Integración en NavBar

```typescript
// components/NavBar.tsx
import React, { useState } from 'react';
import { useNotifications } from '../hooks/useNotifications';
import { NotificationPanel } from './NotificationPanel';

export function NavBar() {
  const [showNotifications, setShowNotifications] = useState(false);
  const token = localStorage.getItem('auth_token') || '';
  const { counts } = useNotifications(token);

  const totalNotifications =
    (counts?.pendingContactRequests || 0) + (counts?.unreadMessages || 0);

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <h1 className="text-xl font-bold text-gray-900">ModoRural</h1>
          </div>

          <div className="flex items-center gap-4">
            {/* Botón de notificaciones */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition"
              >
                <span className="text-2xl">🔔</span>
                {totalNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                    {totalNotifications > 99 ? '99+' : totalNotifications}
                  </span>
                )}
              </button>

              {/* Panel flotante */}
              {showNotifications && (
                <NotificationPanel
                  token={token}
                  onNavigate={(section) => {
                    setShowNotifications(false);
                    // Navegar a la sección
                    window.location.hash = `/mi-cuenta?tab=${section}`;
                  }}
                />
              )}
            </div>

            {/* Otros elementos del navbar... */}
          </div>
        </div>
      </div>
    </nav>
  );
}
```

### 5. Página Mi-Cuenta con Tabs

```typescript
// pages/MiCuenta.tsx
import React, { useState } from 'react';
import { useNotifications } from '../hooks/useNotifications';

const tabs = [
  { id: 'perfil', label: 'Perfil', icon: '👤' },
  { id: 'solicitudes', label: 'Solicitudes', icon: '📋', badge: 'pendingContactRequests' },
  { id: 'mensajes', label: 'Mensajes', icon: '💬', badge: 'unreadMessages' },
  { id: 'contactos', label: 'Contactos', icon: '👥', badge: 'newContacts' },
  { id: 'favoritos', label: 'Favoritos', icon: '❤️' },
];

export function MiCuenta() {
  const [activeTab, setActiveTab] = useState('perfil');
  const token = localStorage.getItem('auth_token') || '';
  const { counts } = useNotifications(token, 30000);

  const getTabLabel = (tab: typeof tabs[0]) => {
    if (!tab.badge || !counts) return tab.label;
    const badgeValue = counts[tab.badge as keyof typeof counts];
    return `${tab.label} ${badgeValue > 0 ? `(${badgeValue})` : ''}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Mi Cuenta</h1>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200 mb-6 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-3 font-medium whitespace-nowrap transition border-b-2 ${
              activeTab === tab.id
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <span className="mr-2">{tab.icon}</span>
            {getTabLabel(tab)}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="bg-white rounded-lg shadow p-6">
        {activeTab === 'perfil' && <ProfileSection />}
        {activeTab === 'solicitudes' && <SolicitudesSection counts={counts} />}
        {activeTab === 'mensajes' && <MessagesSection counts={counts} />}
        {activeTab === 'contactos' && <ContactsSection counts={counts} />}
        {activeTab === 'favoritos' && <FavoritesSection />}
      </div>
    </div>
  );
}

function SolicitudesSection({ counts }: any) {
  if (!counts || counts.pendingContactRequests === 0) {
    return <div className="text-center py-8 text-gray-500">No tienes solicitudes pendientes</div>;
  }

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">
        Solicitudes de contacto ({counts.pendingContactRequests})
      </h2>
      {/* Listado de solicitudes */}
    </div>
  );
}

function MessagesSection({ counts }: any) {
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">
        Mensajes {counts && counts.unreadMessages > 0 && `(${counts.unreadMessages} sin leer)`}
      </h2>
      {/* Chat interface */}
    </div>
  );
}

function ContactsSection({ counts }: any) {
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">
        Contactos {counts && counts.newContacts > 0 && `(${counts.newContacts} nuevos)`}
      </h2>
      {/* Contacts list */}
    </div>
  );
}

// ... resto de componentes de secciones
```

---

## Mejores prácticas

### 1. Frecuencia de polling
- **Crítico (mensajes)**: Cada 10-15 segundos
- **Normal (solicitudes, contactos)**: Cada 30-60 segundos
- **Bajo demanda**: Actualizar manualmente con botón de refresh

### 2. Optimización de requests
```typescript
// Usar diferentes intervals según la sección activa
const pollingInterval = activeTab === 'mensajes' ? 15000 : 60000;
const { counts } = useNotifications(token, pollingInterval);
```

### 3. Manejo de errores
```typescript
if (error) {
  return (
    <div className="bg-red-50 p-4 rounded text-red-700">
      Error cargando notificaciones. 
      <button onClick={refetch} className="ml-2 underline">Reintentar</button>
    </div>
  );
}
```

### 4. Animaciones
```typescript
// Cuando el conteo cambia, mostrar una animación
const [previousCount, setPreviousCount] = useState(0);

useEffect(() => {
  if (counts && counts.unreadMessages > previousCount) {
    // Mostrar animación de nuevo mensaje
    playSound('notification.mp3');
    showToast('Nuevo mensaje recibido');
    setPreviousCount(counts.unreadMessages);
  }
}, [counts]);
```

---

## Testing

```typescript
// __tests__/useNotifications.test.ts
import { renderHook, waitFor } from '@testing-library/react';
import { useNotifications } from '../hooks/useNotifications';

jest.mock('fetch');

describe('useNotifications', () => {
  it('fetches notification counts', async () => {
    const mockData = {
      pendingContactRequests: 3,
      acceptedContactRequests: 1,
      newContacts: 5,
      unreadMessages: 12,
      activeConversations: 8,
      lastUpdated: new Date().toISOString(),
    };

    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockData),
      })
    );

    const { result } = renderHook(() => useNotifications('fake-token'));

    await waitFor(() => {
      expect(result.current.counts).toEqual(mockData);
    });
  });
});
```

