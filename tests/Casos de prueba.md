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
