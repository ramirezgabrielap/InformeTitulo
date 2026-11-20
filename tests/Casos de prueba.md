# CENCOmpliance – Casos de prueba

Tabla de casos para el informe (Rúbrica C5). Cada caso tiene su prueba en `tests/`, y el nombre de la prueba empieza con su código.

Ejecutar: `npm test`. Cobertura de `server/services/` (meta: 60 %): `npm run test:coverage`.

| Código | Archivo | Entrada | Acción | Resultado esperado |
| --- | --- | --- | --- | --- |
| CP-01 | `database.test.ts` | Base SQLite en memoria | Crear el cliente con `createPrismaClient` | `PRAGMA foreign_keys` = 1 |
