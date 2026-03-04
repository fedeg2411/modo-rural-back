# Compañías y relación Users ↔ Companies

Este documento reúne los endpoints relacionados con `companies` y la relación many-to-many entre compañías y usuarios (`users_companies`). Incluye rutas REST, ejemplos de request/response, PowerShell (Windows) para probar, snippets TypeORM y SQL raw (ambas variantes: columna `user_id` o `auth_user_id`).

## Resumen rápido de headers
- Authorization: `Bearer <SUPABASE_ACCESS_TOKEN>` (token de sesión del usuario)
- Content-Type: `application/json` (o `multipart/form-data` para uploads)

---

## Endpoints CRUD para `companies`

- GET /companies
  - Descripción: listar compañías (público)
  - Response: array de compañías

- GET /companies/:id
  - Descripción: obtener compañía por id
  - Response: company object

- POST /companies
  - Descripción: crear compañía (recomendado: protegido)
  - Body: `{ "name": "...", "tax_id": "...", "website": "...", "phone": "...", "logo_url": "..." }`
  - Response: company creado

- PATCH /companies/:id
  - Descripción: actualizar compañía (recomendado: protegido)
  - Body: campos a actualizar
  - Response: compañía actualizada

- DELETE /companies/:id
  - Descripción: eliminar compañía (recomendado: protegido)
  - Response: 204 No Content

---

## Endpoints relación Users ⇄ Companies

- POST /companies/:companyId/users
  - Descripción: añadir vínculo entre un usuario y una compañía
  - Protected: sí (recomendado)
  - Body: `{ "userId": "<USER_AUTH_UUID>" }`  
    - nota: `userId` corresponde al UUID almacenado en `users.auth_user_id`. Si tu join table usa `auth_user_id` como columna, renombrar la propiedad en el body es opcional.
  - Response: 201

PowerShell (ejemplo):
```powershell
$companyId = 'COMPANY_UUID'
$token = 'TU_SUPABASE_ACCESS_TOKEN'
$body = @{ userId = 'USER_AUTH_UUID' } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri "https://api.example.com/companies/$companyId/users" -Headers @{ Authorization = "Bearer $token" } -Body $body -ContentType "application/json"
```

- DELETE /companies/:companyId/users/:userId
  - Descripción: quitar el vínculo entre usuario y compañía
  - Protected: sí
  - Response: 204 No Content

PowerShell (ejemplo):
```powershell
$companyId = 'COMPANY_UUID'
$userId = 'USER_AUTH_UUID'
$token = 'TU_SUPABASE_ACCESS_TOKEN'
Invoke-RestMethod -Method Delete -Uri "https://api.example.com/companies/$companyId/users/$userId" -Headers @{ Authorization = "Bearer $token" }
```

- GET /companies/:companyId/users
  - Descripción: listar usuarios de una compañía
  - Response: array de usuarios: `{ id, email, name, phone, role, created_at, auth_user_id }`

PowerShell (ejemplo):
```powershell
$companyId = 'COMPANY_UUID'
$token = 'TU_SUPABASE_ACCESS_TOKEN'
Invoke-RestMethod -Method Get -Uri "https://api.example.com/companies/$companyId/users" -Headers @{ Authorization = "Bearer $token" }
```

- GET /users/:userId/companies
  - Descripción: listar compañías a las que pertenece el usuario
  - Response: array de companies

PowerShell (ejemplo):
```powershell
$userId = 'USER_AUTH_UUID'
$token = 'TU_SUPABASE_ACCESS_TOKEN'
Invoke-RestMethod -Method Get -Uri "https://api.example.com/users/$userId/companies" -Headers @{ Authorization = "Bearer $token" }
```

---

## SQL raw para consultas (para usar en Supabase SQL editor)

### Listar usuarios de una compañía
- Si tu join table usa la columna `user_id` (almacena `users.auth_user_id`):
```sql
SELECT u.email, u.name, u.phone, u.role, u.created_at, u.auth_user_id
FROM public.users u
JOIN public.users_companies uc ON uc.user_id = u.auth_user_id
WHERE uc.company_id = 'YOUR_COMPANY_UUID';
```

- Si tu join table usa la columna `auth_user_id` (recomendado por claridad):
```sql
SELECT u.email, u.name, u.phone, u.role, u.created_at, u.auth_user_id
FROM public.users u
JOIN public.users_companies uc ON uc.auth_user_id = u.auth_user_id
WHERE uc.company_id = 'YOUR_COMPANY_UUID';
```

### Listar compañías de un usuario
- Si `user_id`:
```sql
SELECT c.*
FROM public.companies c
JOIN public.users_companies uc ON uc.company_id = c.id
WHERE uc.user_id = 'USER_AUTH_UUID';
```
- Si `auth_user_id`:
```sql
SELECT c.*
FROM public.companies c
JOIN public.users_companies uc ON uc.company_id = c.id
WHERE uc.auth_user_id = 'USER_AUTH_UUID';
```

---

## TypeORM / QueryBuilder snippets

- Obtener usuarios de una compañía (QueryBuilder — raw join):
```ts
const users = await this.userRepository
  .createQueryBuilder('u')
  .innerJoin('users_companies', 'uc', "uc.user_id = u.auth_user_id") // o uc.auth_user_id según tu tabla
  .where('uc.company_id = :companyId', { companyId })
  .select(['u.email','u.name','u.phone','u.role','u.created_at','u.auth_user_id'])
  .getRawMany();
```

- Usando relaciones ManyToMany (si `Company` tiene `users: User[]`):
```ts
const company = await this.companyRepository.findOne({
  where: { id: companyId },
  relations: ['users'],
});
return company?.users ?? [];
```

- Obtener compañías de un usuario (si `User` tiene `companies: Company[]`):
```ts
const user = await this.userRepository.findOne({
  where: { authUserId: userAuthUuid },
  relations: ['companies'],
});
return user?.companies ?? [];
```

---

## Raw SQL para insertar / eliminar relación

- Insert (añadir relación) — evita duplicados con `ON CONFLICT DO NOTHING`:
  - si `user_id`:
  ```sql
  INSERT INTO public.users_companies (company_id, user_id)
  VALUES ('COMPANY_UUID','USER_AUTH_UUID')
  ON CONFLICT DO NOTHING;
  ```
  - si `auth_user_id`:
  ```sql
  INSERT INTO public.users_companies (company_id, auth_user_id)
  VALUES ('COMPANY_UUID','USER_AUTH_UUID')
  ON CONFLICT DO NOTHING;
  ```

- Delete (quitar relación):
  - si `user_id`:
  ```sql
  DELETE FROM public.users_companies WHERE company_id='COMPANY_UUID' AND user_id='USER_AUTH_UUID';
  ```
  - si `auth_user_id`:
  ```sql
  DELETE FROM public.users_companies WHERE company_id='COMPANY_UUID' AND auth_user_id='USER_AUTH_UUID';
  ```

---

## Notas de autorización y RLS

- Recomendación de permisos:
  - Si permites que los usuarios se auto-union/auto-salgan, en RLS crea políticas que permitan INSERT/DELETE cuando `auth.uid() = new.user_id` o `auth.uid() = old.user_id`.
  - Para acciones administrativas (owner de la compañía que agrega otros), valida en el servidor: `actor` debe ser owner o admin.
  - Alternativa segura: todas las mutaciones en `users_companies` las hace tu backend con la clave `service_role` y expone endpoints protegidos por JWT; esto evita exponer lógica RLS compleja al cliente.

- Ejecuta el DDL con un role que soporte crear tablas/constraints (p. ej. role `postgres` o service_role). Luego añade políticas RLS si deseas restringir lecturas/escrituras desde clientes.

---

## Cómo ejecutar el SQL en Supabase (rápido)
1. Abre la consola de Supabase → Database → SQL Editor.
2. Pega el SQL para crear `users_companies` (usa la variante que prefieras: `user_id` o `auth_user_id`).
3. Ejecuta.
4. Verifica:
   - Ejecuta `SELECT * FROM public.users_companies LIMIT 10;`
   - Revisa la pestaña "Table Editor" para ver constraints y FKs.

---

## Recomendaciones y siguientes pasos
- Si quieres menos confusión a futuro, usa la variante `auth_user_id` en la tabla join. Entonces actualiza las entidades `Company` y `User` en el repo para que la `JoinTable` use `auth_user_id` como columna inversa.
- Si quieres, actualizo el repo: 1) `src/entities/company.entity.ts` (JoinTable inverseJoinColumn -> auth_user_id) y 2) `scripts/sql/create-users-companies-table.sql` con la variante `auth_user_id`. Dime si quieres que lo haga ahora.

---

## Contacto rápido
Si quieres que genere el patch (edite las entidades y el script SQL en el repo) dilo y lo aplico.

---

Archivo generado automáticamente: `docs/companies-users-endpoints.md`
