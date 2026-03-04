#!/usr/bin/env node

/**
 * Script de prueba para el endpoint de registro
 * Uso: node test-registration.js
 * 
 * Este script prueba todos los casos posibles del endpoint de registro
 */

const API_URL = 'http://localhost:3000/auth/register';

// Colores para consola
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  gray: '\x1b[90m',
};

// Pruebas
const tests = [
  {
    name: '✅ Registro exitoso - Formato simple',
    data: {
      email: `user${Date.now()}@test.com`,
      password: 'TestPassword123!',
      name: 'Juan',
      lastName: 'Pérez',
      location: 'Montevideo',
      phone: '912345678',
    },
    expectedStatus: 201,
  },
  {
    name: '✅ Registro exitoso - Teléfono con código país',
    data: {
      email: `user${Date.now() + 1}@test.com`,
      password: 'TestPassword123!',
      name: 'María',
      lastName: 'García',
      location: 'Canelones',
      phone: '+598912345678',
    },
    expectedStatus: 201,
  },
  {
    name: '✅ Registro exitoso - Teléfono con espacios',
    data: {
      email: `user${Date.now() + 2}@test.com`,
      password: 'TestPassword123!',
      name: 'Carlos',
      lastName: 'López',
      location: 'Salto',
      phone: '+598 9 1234 5678',
    },
    expectedStatus: 201,
  },
  {
    name: '✅ Registro exitoso - Teléfono fijo Montevideo',
    data: {
      email: `user${Date.now() + 3}@test.com`,
      password: 'TestPassword123!',
      name: 'Ana',
      lastName: 'Martínez',
      location: 'Montevideo',
      phone: '227776655',
    },
    expectedStatus: 201,
  },
  {
    name: '❌ Error 400 - Email faltante',
    data: {
      password: 'TestPassword123!',
      name: 'Test',
      lastName: 'User',
      location: 'Montevideo',
      phone: '912345678',
    },
    expectedStatus: 400,
  },
  {
    name: '❌ Error 400 - Email inválido',
    data: {
      email: 'invalidoemail',
      password: 'TestPassword123!',
      name: 'Test',
      lastName: 'User',
      location: 'Montevideo',
      phone: '912345678',
    },
    expectedStatus: 400,
  },
  {
    name: '❌ Error 400 - Contraseña muy corta',
    data: {
      email: `user${Date.now() + 4}@test.com`,
      password: '12345',
      name: 'Test',
      lastName: 'User',
      location: 'Montevideo',
      phone: '912345678',
    },
    expectedStatus: 400,
  },
  {
    name: '❌ Error 400 - Nombre faltante',
    data: {
      email: `user${Date.now() + 5}@test.com`,
      password: 'TestPassword123!',
      lastName: 'User',
      location: 'Montevideo',
      phone: '912345678',
    },
    expectedStatus: 400,
  },
  {
    name: '❌ Error 400 - Apellido faltante',
    data: {
      email: `user${Date.now() + 6}@test.com`,
      password: 'TestPassword123!',
      name: 'Test',
      location: 'Montevideo',
      phone: '912345678',
    },
    expectedStatus: 400,
  },
  {
    name: '❌ Error 400 - Ubicación faltante',
    data: {
      email: `user${Date.now() + 7}@test.com`,
      password: 'TestPassword123!',
      name: 'Test',
      lastName: 'User',
      phone: '912345678',
    },
    expectedStatus: 400,
  },
  {
    name: '❌ Error 400 - Teléfono faltante',
    data: {
      email: `user${Date.now() + 8}@test.com`,
      password: 'TestPassword123!',
      name: 'Test',
      lastName: 'User',
      location: 'Montevideo',
    },
    expectedStatus: 400,
  },
  {
    name: '❌ Error 400 - Teléfono inválido (no es uruguayo)',
    data: {
      email: `user${Date.now() + 9}@test.com`,
      password: 'TestPassword123!',
      name: 'Test',
      lastName: 'User',
      location: 'Montevideo',
      phone: '123456789',
    },
    expectedStatus: 400,
  },
  {
    name: '❌ Error 400 - Teléfono muy corto',
    data: {
      email: `user${Date.now() + 10}@test.com`,
      password: 'TestPassword123!',
      name: 'Test',
      lastName: 'User',
      location: 'Montevideo',
      phone: '91234567',
    },
    expectedStatus: 400,
  },
];

// Ejecutar pruebas
async function runTests() {
  console.log(`\n${colors.blue}════════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.blue}    PRUEBAS DE ENDPOINT DE REGISTRO${colors.reset}`);
  console.log(`${colors.blue}════════════════════════════════════════════════════════${colors.reset}\n`);

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(test.data),
      });

      const data = await response.json();

      const success = response.status === test.expectedStatus;

      if (success) {
        console.log(`${colors.green}✓ PASS${colors.reset} - ${test.name}`);
        if (response.status === 201) {
          console.log(`  ${colors.gray}ID: ${data.authUserId}${colors.reset}`);
          console.log(`  ${colors.gray}Teléfono formateado: ${data.phone}${colors.reset}`);
        } else {
          console.log(`  ${colors.gray}Mensaje: ${Array.isArray(data.message) ? data.message[0] : data.message}${colors.reset}`);
        }
        passed++;
      } else {
        console.log(`${colors.red}✗ FAIL${colors.reset} - ${test.name}`);
        console.log(`  ${colors.gray}Expected: ${test.expectedStatus}, Got: ${response.status}${colors.reset}`);
        failed++;
      }
    } catch (error) {
      console.log(`${colors.red}✗ ERROR${colors.reset} - ${test.name}`);
      console.log(`  ${colors.gray}${error.message}${colors.reset}`);
      failed++;
    }

    console.log('');
  }

  // Resumen
  console.log(`${colors.blue}════════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.green}Pasadas: ${passed}${colors.reset} | ${colors.red}Fallidas: ${failed}${colors.reset}`);
  console.log(`${colors.blue}════════════════════════════════════════════════════════${colors.reset}\n`);

  process.exit(failed > 0 ? 1 : 0);
}

// Verificar que el servidor está corriendo
async function checkServer() {
  try {
    const response = await fetch('http://localhost:3000/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    return true;
  } catch (error) {
    console.log(`${colors.red}✗ ERROR: No se puede conectar con el servidor${colors.reset}`);
    console.log(`${colors.gray}Asegúrate que el servidor esté corriendo en http://localhost:3000${colors.reset}\n`);
    process.exit(1);
  }
}

// Iniciar
(async () => {
  await checkServer();
  await runTests();
})();
