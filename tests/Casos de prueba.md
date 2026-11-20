# CENCOmpliance – Casos de prueba

Tabla de casos para el informe (Rúbrica C5). Cada caso tiene su prueba en `tests/`, y el nombre de la prueba empieza con su código.

Ejecutar: `npm test`. Cobertura de `server/services/` (meta: 60 %): `npm run test:coverage`.

| Código | Archivo | Entrada | Acción | Resultado esperado |
| --- | --- | --- | --- | --- |
| CP-01 | `database.test.ts` | Base SQLite en memoria | Crear el cliente con `createPrismaClient` | `PRAGMA foreign_keys` = 1 |
| CP-02 | `authService.test.ts` | Usuaria registrada; correo y contraseña correctos | `authenticate` | Devuelve id, nombre, correo e `isAdmin`, sin la contraseña |
| CP-03 | `authService.test.ts` | Usuaria registrada; contraseña incorrecta | `authenticate` | `null` (no autentica) |
| CP-04 | `authService.test.ts` | Correo que no está registrado | `authenticate` | `null` (no autentica) |
| CP-05 | `loginSchema.test.ts` | Correo `"  Usuaria@Example.COM "` | Validar con `loginSchema` | Correo `usuaria@example.com` |
| CP-06 | `loginSchema.test.ts` | Correo y contraseña vacíos | Validar con `loginSchema` | Mensajes "Ingresa tu correo." e "Ingresa tu contraseña." |
| CP-07 | `loginSchema.test.ts` | Correo `usuaria@` | Validar con `loginSchema` | Mensaje "Ingresa un correo válido." |
| CP-08 | `userService.test.ts` | Nombre, correo nuevo y contraseña válida | `createUser` | Crea un usuario básico (`isAdmin` = false) con la contraseña guardada en hash |
| CP-09 | `userService.test.ts` | Correo de un usuario que ya existe | `createUser` | Error `emailInUse`; no crea el usuario |
| CP-10 | `userService.test.ts` | Usuario básico; nombre, correo y contraseña nuevos | `updateUser` | Guarda los cambios y la contraseña nueva |
| CP-11 | `userService.test.ts` | Usuario básico; sin contraseña nueva | `updateUser` | Mantiene la contraseña actual |
| CP-12 | `userService.test.ts` | Administrador | `updateUser` | Error `protected`; no lo edita |
| CP-13 | `userService.test.ts` | Usuario básico con el correo de otro usuario | `updateUser` | Error `emailInUse` |
| CP-14 | `userService.test.ts` | Id que no existe | `updateUser` | Error `notFound` |
| CP-15 | `userService.test.ts` | Usuario básico | `deleteUser` | Lo elimina |
| CP-16 | `userService.test.ts` | Administrador | `deleteUser` | Error `protected`; sigue existiendo |
| CP-17 | `userSchema.test.ts` | Contraseña `abc123` | Validar con `createUserSchema` | "Debe tener al menos 8 caracteres." |
| CP-18 | `userSchema.test.ts` | Contraseña `solotexto` | Validar con `createUserSchema` | "Debe tener al menos un número." |
| CP-19 | `userSchema.test.ts` | Contraseña `12345678` | Validar con `createUserSchema` | "Debe tener al menos una letra." |
| CP-20 | `userSchema.test.ts` | Confirmación distinta de la contraseña | Validar con `createUserSchema` | "Las contraseñas no coinciden." |
| CP-21 | `userSchema.test.ts` | Solo nombre y correo, sin contraseña | Validar con `updateUserSchema` | Válido |
| CP-22 | `formatPersonName.test.ts` | Nombre `juan dinamarca` | `formatPersonName` | `Juan Dinamarca` |
| CP-23 | `formatPersonName.test.ts` | Nombre `  ÁLVARO   ñuñez  ` | `formatPersonName` | `Álvaro Ñuñez` |
| CP-24 | `formatPersonName.test.ts` | `maría DE LA fuente y del río` y `de la cruz` | `formatPersonName` | `María de la Fuente y del Río` y `De la Cruz` |
| CP-25 | `formatPersonName.test.ts` | Usuario nuevo con nombre `juan dinamarca` | Validar con `createUserSchema` | Nombre guardado `Juan Dinamarca` |
| CP-26 | `userService.test.ts` | Usuarios `Zoe Paz`, `Álvaro Soto`, `beatriz Ruiz`, `Admin`, `Básica` | `getUsers` | Orden alfabético en español: Admin, Álvaro Soto, Básica, beatriz Ruiz, Zoe Paz |
