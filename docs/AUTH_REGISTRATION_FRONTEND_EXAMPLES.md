# 💻 Ejemplos de Implementación Frontend - Registro de Usuario

Esta guía contiene ejemplos prácticos para implementar el registro en tu aplicación frontend.

---

## Tabla de Contenidos

1. [React Hooks](#react-hooks)
2. [Vue 3 Composition API](#vue-3-composition-api)
3. [Angular](#angular)
4. [JavaScript Vanilla](#javascript-vanilla)
5. [Manejo de Errores](#manejo-de-errores)
6. [Validación de Teléfono](#validación-de-teléfono)

---

## React Hooks

### Hook Personalizado para Registro

```typescript
import { useState } from 'react';

interface RegisterFormData {
  email: string;
  password: string;
  name: string;
  lastName: string;
  location: string;
  phone: string;
}

interface RegisterResponse {
  authUserId: string;
  email: string;
  name: string;
  lastName: string;
  location: string;
  phone: string;
  role: string;
}

interface RegisterError {
  message: string[] | string;
  statusCode: number;
}

export const useRegister = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<RegisterError | null>(null);

  const register = async (formData: RegisterFormData): Promise<RegisterResponse | null> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:3000/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setError({
          message: data.message || 'Error al registrarse',
          statusCode: response.status,
        });
        return null;
      }

      return data as RegisterResponse;
    } catch (err) {
      setError({
        message: 'Error de conexión. Intenta más tarde.',
        statusCode: 0,
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { register, loading, error };
};
```

### Componente de Formulario de Registro

```typescript
import React, { useState } from 'react';
import { useRegister } from './hooks/useRegister';
import { useNavigate } from 'react-router-dom';

export const RegisterForm: React.FC = () => {
  const navigate = useNavigate();
  const { register, loading, error } = useRegister();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    lastName: '',
    location: '',
    phone: '',
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Limpiar error del campo
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const result = await register(formData);

    if (result) {
      // Registro exitoso
      console.log('Usuario registrado:', result);
      // Redirigir a login o dashboard
      navigate('/login');
    } else if (error) {
      // Mostrar errores
      if (Array.isArray(error.message)) {
        const errors: Record<string, string> = {};
        error.message.forEach((msg) => {
          // Detectar qué campo tiene error
          if (msg.toLowerCase().includes('email')) errors.email = msg;
          if (msg.toLowerCase().includes('contraseña')) errors.password = msg;
          if (msg.toLowerCase().includes('nombre')) errors.name = msg;
          if (msg.toLowerCase().includes('apellido')) errors.lastName = msg;
          if (msg.toLowerCase().includes('ubicación')) errors.location = msg;
          if (msg.toLowerCase().includes('teléfono')) errors.phone = msg;
        });
        setFieldErrors(errors);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="register-form">
      <h2>Crear Cuenta</h2>

      {/* Email */}
      <div className="form-group">
        <label htmlFor="email">Email *</label>
        <input
          id="email"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="usuario@example.com"
          disabled={loading}
        />
        {fieldErrors.email && <span className="error">{fieldErrors.email}</span>}
      </div>

      {/* Contraseña */}
      <div className="form-group">
        <label htmlFor="password">Contraseña *</label>
        <input
          id="password"
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Mínimo 8 caracteres"
          disabled={loading}
        />
        {fieldErrors.password && <span className="error">{fieldErrors.password}</span>}
        <small>Mínimo 8 caracteres, incluye números y caracteres especiales</small>
      </div>

      {/* Nombre */}
      <div className="form-group">
        <label htmlFor="name">Nombre *</label>
        <input
          id="name"
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Juan"
          disabled={loading}
        />
        {fieldErrors.name && <span className="error">{fieldErrors.name}</span>}
      </div>

      {/* Apellido */}
      <div className="form-group">
        <label htmlFor="lastName">Apellido *</label>
        <input
          id="lastName"
          type="text"
          name="lastName"
          value={formData.lastName}
          onChange={handleChange}
          placeholder="Pérez García"
          disabled={loading}
        />
        {fieldErrors.lastName && <span className="error">{fieldErrors.lastName}</span>}
      </div>

      {/* Ubicación */}
      <div className="form-group">
        <label htmlFor="location">Ubicación *</label>
        <input
          id="location"
          type="text"
          name="location"
          value={formData.location}
          onChange={handleChange}
          placeholder="Montevideo"
          disabled={loading}
        />
        {fieldErrors.location && <span className="error">{fieldErrors.location}</span>}
      </div>

      {/* Teléfono */}
      <div className="form-group">
        <label htmlFor="phone">Teléfono *</label>
        <input
          id="phone"
          type="tel"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          placeholder="912345678 o +598 9 1234 5678"
          disabled={loading}
        />
        {fieldErrors.phone && <span className="error">{fieldErrors.phone}</span>}
        <small>
          ✓ 912345678 (celular) ✓ 0912345678 ✓ +598912345678 ✓ +598 9 1234 5678
        </small>
      </div>

      {/* Error general */}
      {error && !Array.isArray(error.message) && (
        <div className="alert alert-error">{error.message}</div>
      )}

      {/* Botón */}
      <button type="submit" disabled={loading}>
        {loading ? 'Registrando...' : 'Crear Cuenta'}
      </button>

      <p className="login-link">
        ¿Ya tienes cuenta? <a href="/login">Inicia sesión aquí</a>
      </p>
    </form>
  );
};
```

---

## Vue 3 Composition API

### Hook Composable

```typescript
import { ref } from 'vue';

interface RegisterFormData {
  email: string;
  password: string;
  name: string;
  lastName: string;
  location: string;
  phone: string;
}

interface RegisterResponse {
  authUserId: string;
  email: string;
  name: string;
  lastName: string;
  location: string;
  phone: string;
  role: string;
}

export const useRegister = () => {
  const loading = ref(false);
  const error = ref<{ message: string[] | string; statusCode: number } | null>(null);

  const register = async (formData: RegisterFormData): Promise<RegisterResponse | null> => {
    loading.value = true;
    error.value = null;

    try {
      const response = await fetch('http://localhost:3000/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        error.value = {
          message: data.message || 'Error al registrarse',
          statusCode: response.status,
        };
        return null;
      }

      return data;
    } catch (err) {
      error.value = {
        message: 'Error de conexión. Intenta más tarde.',
        statusCode: 0,
      };
      return null;
    } finally {
      loading.value = false;
    }
  };

  return { register, loading, error };
};
```

### Componente Vue

```vue
<template>
  <form @submit.prevent="handleSubmit" class="register-form">
    <h2>Crear Cuenta</h2>

    <!-- Email -->
    <div class="form-group">
      <label for="email">Email *</label>
      <input
        id="email"
        v-model="formData.email"
        type="email"
        placeholder="usuario@example.com"
        :disabled="loading"
      />
      <span v-if="fieldErrors.email" class="error">{{ fieldErrors.email }}</span>
    </div>

    <!-- Contraseña -->
    <div class="form-group">
      <label for="password">Contraseña *</label>
      <input
        id="password"
        v-model="formData.password"
        type="password"
        placeholder="Mínimo 8 caracteres"
        :disabled="loading"
      />
      <span v-if="fieldErrors.password" class="error">{{ fieldErrors.password }}</span>
      <small>Mínimo 8 caracteres, incluye números y caracteres especiales</small>
    </div>

    <!-- Nombre -->
    <div class="form-group">
      <label for="name">Nombre *</label>
      <input
        id="name"
        v-model="formData.name"
        type="text"
        placeholder="Juan"
        :disabled="loading"
      />
      <span v-if="fieldErrors.name" class="error">{{ fieldErrors.name }}</span>
    </div>

    <!-- Apellido -->
    <div class="form-group">
      <label for="lastName">Apellido *</label>
      <input
        id="lastName"
        v-model="formData.lastName"
        type="text"
        placeholder="Pérez García"
        :disabled="loading"
      />
      <span v-if="fieldErrors.lastName" class="error">{{ fieldErrors.lastName }}</span>
    </div>

    <!-- Ubicación -->
    <div class="form-group">
      <label for="location">Ubicación *</label>
      <input
        id="location"
        v-model="formData.location"
        type="text"
        placeholder="Montevideo"
        :disabled="loading"
      />
      <span v-if="fieldErrors.location" class="error">{{ fieldErrors.location }}</span>
    </div>

    <!-- Teléfono -->
    <div class="form-group">
      <label for="phone">Teléfono *</label>
      <input
        id="phone"
        v-model="formData.phone"
        type="tel"
        placeholder="912345678 o +598 9 1234 5678"
        :disabled="loading"
      />
      <span v-if="fieldErrors.phone" class="error">{{ fieldErrors.phone }}</span>
      <small>
        ✓ 912345678 (celular) ✓ 0912345678 ✓ +598912345678 ✓ +598 9 1234 5678
      </small>
    </div>

    <!-- Error general -->
    <div v-if="error && !Array.isArray(error.message)" class="alert alert-error">
      {{ error.message }}
    </div>

    <!-- Botón -->
    <button type="submit" :disabled="loading">
      {{ loading ? 'Registrando...' : 'Crear Cuenta' }}
    </button>

    <p class="login-link">
      ¿Ya tienes cuenta? <a href="/login">Inicia sesión aquí</a>
    </p>
  </form>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useRegister } from '@/composables/useRegister';

const router = useRouter();
const { register, loading, error } = useRegister();

const formData = reactive({
  email: '',
  password: '',
  name: '',
  lastName: '',
  location: '',
  phone: '',
});

const fieldErrors = reactive<Record<string, string>>({});

const handleSubmit = async () => {
  const result = await register(formData);

  if (result) {
    console.log('Usuario registrado:', result);
    router.push('/login');
  } else if (error.value) {
    if (Array.isArray(error.value.message)) {
      error.value.message.forEach((msg) => {
        if (msg.toLowerCase().includes('email')) fieldErrors.email = msg;
        if (msg.toLowerCase().includes('contraseña')) fieldErrors.password = msg;
        if (msg.toLowerCase().includes('nombre')) fieldErrors.name = msg;
        if (msg.toLowerCase().includes('apellido')) fieldErrors.lastName = msg;
        if (msg.toLowerCase().includes('ubicación')) fieldErrors.location = msg;
        if (msg.toLowerCase().includes('teléfono')) fieldErrors.phone = msg;
      });
    }
  }
};
</script>

<style scoped>
.register-form {
  max-width: 500px;
  margin: 0 auto;
  padding: 2rem;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
}

.form-group input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.form-group input:disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
}

.form-group small {
  display: block;
  margin-top: 0.5rem;
  font-size: 0.875rem;
  color: #666;
}

.error {
  display: block;
  margin-top: 0.5rem;
  color: #d32f2f;
  font-size: 0.875rem;
}

.alert {
  padding: 1rem;
  margin-bottom: 1rem;
  border-radius: 4px;
}

.alert-error {
  background-color: #ffebee;
  border: 1px solid #ef5350;
  color: #c62828;
}

button {
  width: 100%;
  padding: 0.75rem;
  background-color: #1976d2;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
}

button:disabled {
  background-color: #bdbdbd;
  cursor: not-allowed;
}

button:hover:not(:disabled) {
  background-color: #1565c0;
}

.login-link {
  text-align: center;
  margin-top: 1rem;
  color: #666;
}

.login-link a {
  color: #1976d2;
  text-decoration: none;
}

.login-link a:hover {
  text-decoration: underline;
}
</style>
```

---

## Angular

### Servicio de Autenticación

```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface RegisterFormData {
  email: string;
  password: string;
  name: string;
  lastName: string;
  location: string;
  phone: string;
}

export interface RegisterResponse {
  authUserId: string;
  email: string;
  name: string;
  lastName: string;
  location: string;
  phone: string;
  role: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = 'http://localhost:3000/auth';

  constructor(private http: HttpClient) {}

  register(formData: RegisterFormData): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.apiUrl}/register`, formData);
  }
}
```

### Componente de Registro

```typescript
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css'],
})
export class RegisterComponent {
  form: FormGroup;
  loading = false;
  submitted = false;
  error: string | null = null;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      name: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      location: ['', [Validators.required]],
      phone: ['', [Validators.required]],
    });
  }

  get f() {
    return this.form.controls;
  }

  onSubmit() {
    this.submitted = true;
    this.error = null;

    if (this.form.invalid) {
      return;
    }

    this.loading = true;
    this.authService.register(this.form.value).subscribe(
      (response) => {
        console.log('Usuario registrado:', response);
        this.router.navigate(['/login']);
      },
      (error) => {
        this.loading = false;
        if (error.status === 409) {
          this.error = 'El email ya está registrado. Intenta iniciar sesión.';
        } else if (error.status === 400) {
          this.error = error.error.message;
        } else {
          this.error = 'Error al registrarse. Intenta más tarde.';
        }
      },
    );
  }
}
```

### Template HTML

```html
<form [formGroup]="form" (ngSubmit)="onSubmit()" class="register-form">
  <h2>Crear Cuenta</h2>

  <!-- Email -->
  <div class="form-group">
    <label for="email">Email *</label>
    <input
      id="email"
      type="email"
      formControlName="email"
      placeholder="usuario@example.com"
      [disabled]="loading"
    />
    <span *ngIf="submitted && f['email'].errors" class="error">
      El email es requerido y debe ser válido
    </span>
  </div>

  <!-- Contraseña -->
  <div class="form-group">
    <label for="password">Contraseña *</label>
    <input
      id="password"
      type="password"
      formControlName="password"
      placeholder="Mínimo 8 caracteres"
      [disabled]="loading"
    />
    <span *ngIf="submitted && f['password'].errors" class="error">
      La contraseña debe tener al menos 8 caracteres
    </span>
    <small>Mínimo 8 caracteres, incluye números y caracteres especiales</small>
  </div>

  <!-- Nombre -->
  <div class="form-group">
    <label for="name">Nombre *</label>
    <input
      id="name"
      type="text"
      formControlName="name"
      placeholder="Juan"
      [disabled]="loading"
    />
    <span *ngIf="submitted && f['name'].errors" class="error">
      El nombre es requerido
    </span>
  </div>

  <!-- Apellido -->
  <div class="form-group">
    <label for="lastName">Apellido *</label>
    <input
      id="lastName"
      type="text"
      formControlName="lastName"
      placeholder="Pérez García"
      [disabled]="loading"
    />
    <span *ngIf="submitted && f['lastName'].errors" class="error">
      El apellido es requerido
    </span>
  </div>

  <!-- Ubicación -->
  <div class="form-group">
    <label for="location">Ubicación *</label>
    <input
      id="location"
      type="text"
      formControlName="location"
      placeholder="Montevideo"
      [disabled]="loading"
    />
    <span *ngIf="submitted && f['location'].errors" class="error">
      La ubicación es requerida
    </span>
  </div>

  <!-- Teléfono -->
  <div class="form-group">
    <label for="phone">Teléfono *</label>
    <input
      id="phone"
      type="tel"
      formControlName="phone"
      placeholder="912345678 o +598 9 1234 5678"
      [disabled]="loading"
    />
    <span *ngIf="submitted && f['phone'].errors" class="error">
      El teléfono es requerido
    </span>
    <small>
      ✓ 912345678 (celular) ✓ 0912345678 ✓ +598912345678 ✓ +598 9 1234 5678
    </small>
  </div>

  <!-- Error -->
  <div *ngIf="error" class="alert alert-error">{{ error }}</div>

  <!-- Botón -->
  <button type="submit" [disabled]="loading">
    {{ loading ? 'Registrando...' : 'Crear Cuenta' }}
  </button>

  <p class="login-link">
    ¿Ya tienes cuenta? <a routerLink="/login">Inicia sesión aquí</a>
  </p>
</form>
```

---

## JavaScript Vanilla

```javascript
class RegisterForm {
  constructor() {
    this.form = document.querySelector('.register-form');
    this.submitBtn = this.form.querySelector('button[type="submit"]');
    this.init();
  }

  init() {
    this.form.addEventListener('submit', (e) => this.handleSubmit(e));
  }

  async handleSubmit(e) {
    e.preventDefault();

    const formData = {
      email: this.form.email.value,
      password: this.form.password.value,
      name: this.form.name.value,
      lastName: this.form.lastName.value,
      location: this.form.location.value,
      phone: this.form.phone.value,
    };

    // Validar campos vacíos
    if (!this.validateForm(formData)) {
      return;
    }

    this.submitBtn.disabled = true;
    this.submitBtn.textContent = 'Registrando...';

    try {
      const response = await fetch('http://localhost:3000/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        this.handleError(response.status, data);
        return;
      }

      // Registro exitoso
      console.log('Usuario registrado:', data);
      window.location.href = '/login';
    } catch (error) {
      this.showError('Error de conexión. Intenta más tarde.');
    } finally {
      this.submitBtn.disabled = false;
      this.submitBtn.textContent = 'Crear Cuenta';
    }
  }

  validateForm(formData) {
    const errors = [];

    if (!formData.email) errors.push('email', 'El email es obligatorio');
    if (!formData.password) errors.push('password', 'La contraseña es obligatoria');
    if (formData.password && formData.password.length < 8)
      errors.push('password', 'La contraseña debe tener al menos 8 caracteres');
    if (!formData.name) errors.push('name', 'El nombre es obligatorio');
    if (!formData.lastName) errors.push('lastName', 'El apellido es obligatorio');
    if (!formData.location) errors.push('location', 'La ubicación es obligatoria');
    if (!formData.phone) errors.push('phone', 'El teléfono es obligatorio');

    if (errors.length > 0) {
      this.showFieldErrors(errors);
      return false;
    }

    return true;
  }

  handleError(status, data) {
    if (status === 409) {
      this.showError('El email ya está registrado. Intenta iniciar sesión.');
    } else if (status === 400 && Array.isArray(data.message)) {
      this.showFieldErrors(data.message);
    } else {
      this.showError(data.message || 'Error al registrarse');
    }
  }

  showFieldErrors(errors) {
    // Limpiar errores previos
    document.querySelectorAll('.error-message').forEach((el) => el.remove());

    errors.forEach((error) => {
      const field = this.form.querySelector(`[name="${error}"]`);
      if (field) {
        const errorEl = document.createElement('span');
        errorEl.className = 'error-message';
        errorEl.textContent = error;
        field.parentElement.appendChild(errorEl);
      }
    });
  }

  showError(message) {
    const alertEl = document.createElement('div');
    alertEl.className = 'alert alert-error';
    alertEl.textContent = message;
    this.form.insertBefore(alertEl, this.submitBtn);

    setTimeout(() => alertEl.remove(), 5000);
  }
}

// Inicializar cuando DOM está listo
document.addEventListener('DOMContentLoaded', () => {
  new RegisterForm();
});
```

---

## Manejo de Errores

### Estrategia General

```typescript
const handleRegistrationError = (error: any) => {
  const { status, message } = error;

  switch (status) {
    case 400:
      // Errores de validación
      if (Array.isArray(message)) {
        message.forEach((msg) => {
          console.log('Error de validación:', msg);
        });
      }
      break;

    case 409:
      // Email duplicado
      console.log('Email ya registrado');
      showLoginOption();
      break;

    case 500:
      // Error servidor
      console.log('Error del servidor. Intenta más tarde.');
      break;

    default:
      console.log('Error desconocido');
  }
};
```

---

## Validación de Teléfono

### Función de Validación Cliente (Referencia)

```javascript
// Esta es UNA REFERENCIA de cómo valida el backend
// El backend hace la validación final, pero puedes usar esto para feedback inmediato

function validateUruguayPhone(phone) {
  if (!phone || typeof phone !== 'string') {
    return false;
  }

  // Limpiar el número
  let cleaned = phone.replace(/[\s\-()\.]/g, '');

  if (cleaned.startsWith('+')) {
    cleaned = cleaned.substring(1);
  }

  if (cleaned.startsWith('598')) {
    cleaned = cleaned.substring(3);
  }

  if (cleaned.startsWith('0')) {
    cleaned = cleaned.substring(1);
  }

  // Validar: exactamente 9 dígitos
  if (!/^\d{9}$/.test(cleaned)) {
    return false;
  }

  // Validar: comienza con 2, 4 o 9
  const firstDigit = cleaned.charAt(0);
  return ['2', '4', '9'].includes(firstDigit);
}

// Uso
const phone = '912345678';
if (validateUruguayPhone(phone)) {
  console.log('Teléfono válido');
} else {
  console.log('Teléfono inválido');
}
```

### Indicador de Validación en Tiempo Real

```javascript
const phoneInput = document.querySelector('#phone');

phoneInput.addEventListener('blur', (e) => {
  const isValid = validateUruguayPhone(e.target.value);

  if (isValid) {
    e.target.classList.add('is-valid');
    e.target.classList.remove('is-invalid');
  } else {
    e.target.classList.add('is-invalid');
    e.target.classList.remove('is-valid');
  }
});
```

---

## Mejores Prácticas Implementadas

✅ **Manejo de errores específicos por código HTTP**
✅ **Validación en cliente y servidor**
✅ **Mensaje de carga durante solicitud**
✅ **Deshabilitación de formulario durante envío**
✅ **Limpieza de errores previos**
✅ **Feedback visual claro al usuario**
✅ **Redireccionamiento automático al éxito**

---

**Versión**: 1.0.0 | **Última Actualización**: 26 Dic 2025
